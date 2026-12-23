"""Regressão da demonstração estática. Executa apenas com dados sintéticos."""
import csv
import io
import os
from collections import Counter
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = os.getenv("AUDITORIATISS_SCREENSHOTS")


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def main():
    if SCREENSHOTS:
        (ROOT / "documentacao/imagens").mkdir(parents=True, exist_ok=True)
    # Sirva pelo diretório pai para reproduzir o subcaminho do GitHub Pages.
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietServer, directory=str(ROOT.parent))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}"
        base = f"{origin}/{ROOT.name}/"
        try:
            with sync_playwright() as pw:
                executable = os.environ.get("CHROMIUM_BIN")
                browser = pw.chromium.launch(executable_path=executable)
                try:
                    test_browser(browser, base, origin)
                finally:
                    browser.close()
        finally:
            server.shutdown()


def test_browser(browser, base, origin):
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, accept_downloads=True)
    page.set_default_timeout(10000)
    errors, failures, external = [], [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: failures.append(r.url) if r.status >= 400 else None)

    def permit_local(route):
        if route.request.url.startswith(origin + "/") or route.request.url.startswith(("blob:", "data:")):
            route.continue_()
        else:
            external.append(route.request.url)
            route.abort()

    page.route("**/*", permit_local)
    page.goto(base)
    expect(page.locator("h1")).to_contain_text("vigência")
    page.locator('[data-date="nov"]').click()
    expect(page.locator("#verdict")).to_have_text("Cobrança compatível")
    page.locator('[data-date="dez"]').click()
    expect(page.locator("#verdict")).to_have_text("Revisar cobrança")
    if SCREENSHOTS:
        page.screenshot(path=str(ROOT / "documentacao/imagens/inicio.png"), full_page=False)

    page.goto(base + "documentacao/piloto.html")
    expect(page.locator("h1")).to_contain_text("Conferência de reajuste")
    page.goto(base + "prototipo.html")
    expect(page.locator("#demoLogin")).to_be_visible()
    page.locator("#loginUser").fill("turma")
    page.locator("#loginPass").fill("incorreta")
    page.locator("#loginForm button").click()
    expect(page.locator("#loginError")).to_contain_text("Confira")
    page.locator("#loginPass").fill("guia123")
    page.locator("#loginForm button").click()
    expect(page.locator("#toolShell")).to_be_visible()
    page.locator("#run").click()
    expect(page.locator("#panel2")).to_be_visible()
    assert page.evaluate("() => [issueCount(validate(SAMPLE_BAD)), issueCount(validate(SAMPLE_GOOD))]") == [5, 0]
    page.locator("#goReport").click()
    expect(page.locator("#reportStatus")).to_contain_text("5 inconsistência")
    page.locator("#goAfter").click()
    page.locator("#demoAfter").click()
    expect(page.locator("#afterStatus")).to_contain_text("5 alerta(s) antes e 0 depois")
    expect(page.locator("#afterStatus")).to_contain_text("identidade ambígua")
    assert page.locator("#compareSelect option").count() == 3
    print("OK: entrada fictícia, guia visual, relatório e comparação por identidade")

    page.locator("#tab5").click()
    for name in ("C-001", "C-002"):
        if name == "C-002":
            page.locator("#docInput").set_input_files(ROOT / "exemplos/C-002.pdf")
            expect(page.locator("#reviewStatus")).to_contain_text("Documento selecionado: C-002.pdf")
        page.locator("#extractRule").click()
        expect(page.locator("#draftBox")).to_be_visible()
        expect(page.locator("#approveRule")).to_be_disabled()
        page.locator("#confirmRule").check()
        page.locator("#approveRule").click()
        expect(page.locator("#reviewStatus")).to_contain_text(name + " aprovado")
    page.reload()
    page.locator("#tab5").click()
    assert page.locator("#ruleHistory .mem-timeline").count() == 2
    page.locator("#auditMem").click()
    expect(page.locator("#guideHeading")).to_contain_text("M-02")
    expect(page.locator("#guideIssues")).to_contain_text("C-002")
    page.locator("#guideList button").nth(0).click()
    expect(page.locator("#guideIssues")).to_contain_text("C-001")
    page.locator("#guideList button").nth(2).click()
    expect(page.locator("#guideIssues")).to_contain_text("Sem regra")
    page.locator("#goReport").click()
    page.locator("#onlyBad").click()
    expect(page.locator("#reportRows")).to_contain_text("Sem regra aplicável")
    page.locator("#tab5").click()
    page.locator("#newDoc").click()
    page.locator("#extractRule").click()
    page.locator("#confirmRule").check()
    page.locator("#approveRule").click()
    expect(page.locator("#reviewStatus")).to_contain_text("já foi aprovado")
    print("OK: PDF/TXT, aprovação humana, vigência, rejeição de duplicata e pendência")

    corpus = ROOT / "exemplos/ensaio-30"
    with (corpus / "gabarito.csv").open(encoding="utf-8", newline="") as f:
        gold = list(csv.DictReader(f))
    counts = Counter()
    files = sorted(corpus.glob("*.xml"))
    assert len(files) == 30
    for file in files:
        checks = page.evaluate("(xml) => validate(xml)", file.read_text())
        assert not checks["blocked"]
        actual = {(r["id"] + 1, r["rule"]): r for r in checks["rows"] if r["id"] is not None}
        expected = [r for r in gold if r["arquivo"] == file.name]
        assert expected, file.name
        for row in expected:
            result = actual.get((int(row["posicao"]), row["regra"]), {})
            if row["esperado"] == "nao_avaliavel":
                assert result.get("pending") or row["regra"] == "ADM-05"
                counts["NA"] += 1
            else:
                assert not result.get("pending")
                exp, got = row["esperado"] == "alerta", result.get("bad", False)
                counts[{(True, True): "VP", (False, True): "FP",
                        (True, False): "FN", (False, False): "VN"}[exp, got]] += 1
    assert sum(counts.values()) == len(gold)
    assert counts["FP"] == counts["FN"] == 0, counts
    print("OK: corpus de 30 XMLs didáticos", dict(sorted(counts.items())))

    page.locator("#tab6").click()
    page.locator("#priceDemo").click()
    expect(page.locator("#priceCounts")).to_have_text("Compatível: 1  ·  Revisar: 1  ·  Sem conclusão: 1")
    expect(page.locator("#priceRows")).to_contain_text("DEMO-A03")
    if SCREENSHOTS:
        page.screenshot(path=str(ROOT / "documentacao/imagens/reajustes.png"), full_page=True)
    with page.expect_download() as download:
        page.locator("#priceCsv").click()
    raw = download.value.path().read_text(encoding="utf-8-sig")
    rows = list(csv.DictReader(io.StringIO(raw), delimiter=";"))
    assert len(rows) == 3
    by_guide = {r["Guia"]: r for r in rows}
    assert by_guide["2002"]["Estado"] == "Revisar"
    assert "10,00" in by_guide["2002"]["Diferença unitária"]
    assert by_guide["2003"]["Estado"] == "Sem conclusão"
    page.locator("#priceCompareDemo").click()
    expect(page.locator("#priceChanges")).to_contain_text("Guia 2002 · Item 1 · Revisar → Compatível")
    original = (ROOT / "piloto/original.xml").read_text()
    revised = (ROOT / "piloto/revisado.xml").read_text()
    assert page.evaluate("([a,b]) => priceSamples[0] === a && priceSamples[1] === b", [original, revised])
    page.locator("#priceFile").set_input_files(ROOT / "piloto/original.xml")
    expect(page.locator("#priceMsg")).to_contain_text("Leitura concluída")
    expect(page.locator("#priceCounts")).to_contain_text("Sem conclusão: 3")
    page.locator("#priceContract").fill("CL-07")
    page.get_by_text("Cadastrar preço e fonte documental").click()
    data = {"ans": "123456", "provider": "123", "table": "22", "code": "10101012",
            "price": "110,00", "start": "2026-12-01", "end": "2026-12-31",
            "source": "Aditivo sintético A-003 p. 1", "quote": "Valor fictício R$ 110,00"}
    for key, value in data.items():
        page.locator(f'#priceForm [name="{key}"]').fill(value)
    page.locator('#priceForm [type="checkbox"]').check()
    page.locator("#priceForm button").click()
    expect(page.locator("#priceMsg")).to_contain_text("Regra confirmada")
    expect(page.locator("#priceCounts")).to_have_text("Compatível: 0  ·  Revisar: 1  ·  Sem conclusão: 2")
    page.locator("#priceAfter").set_input_files(ROOT / "piloto/revisado.xml")
    expect(page.locator("#priceChanges")).to_contain_text("Guia 2002 · Item 1 · Revisar → Compatível")

    result = page.evaluate("""xml => {
      const rows=Precos.parse(xml);
      const rules=[{ans:'123456',provider:'123',contract:'CL-07',table:'22',code:'10101012',
        start:'2026-12-01',end:'2026-12-31',price:11000}];
      let rejected=0;
      for (const bad of ['<broken>', '<!DOCTYPE foo><foo/>', xml.replace('4.03.00','4.01.00')]) {
        try {Precos.parse(bad);}catch{rejected++;}
      }
      const r=rows[1];
      const flags=[
        Precos.review([r],rules,'CL-08')[0].state,
        Precos.review([r],[...rules,...rules],'CL-07')[0].state,
        Precos.review([r,r],rules,'CL-07')[0].state,
        Precos.review([{...r,amount:0}],rules,'CL-07')[0].state,
        Precos.review([{...r,factor:'0.50'}],rules,'CL-07')[0].state,
        Precos.review([{...r,expense:true}],rules,'CL-07')[0].state
      ];
      return [rejected,flags];
    }""", original)
    assert result == [3, ["Sem conclusão"] * 6], result
    print("OK: SP/SADT sintético, CSV, reexportação reordenada, regra manual e casos inconclusivos")

    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#tab6").click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "overflow móvel"
    page.locator("#demoLogout").click()
    expect(page.locator("#demoLogin")).to_be_visible()
    assert not errors, errors
    assert not failures, failures
    assert not external, external
    print("OK: viewport móvel, saída simulada e ausência de chamadas externas no roteiro")
    page.close()


if __name__ == "__main__":
    main()
