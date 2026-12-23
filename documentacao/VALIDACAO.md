# Avaliação da demonstração

## Roteiro para docentes e profissionais

1. Abra o site e faça o acesso de teste: `turma / guia123`.
2. Na aba **Importar XML**, execute o exemplo com erros. Observe as cinco inconsistências previstas, as guias destacadas e o relatório.
3. Abra **Guia corrigida / depois** e carregue a versão corrigida demonstrativa. A comparação só pareia números de guia únicos; identidades duplicadas/ausentes não são alinhadas automaticamente.
4. Na aba **Memória de regras**, extraia e confirme C-001 e C-002. Abra o lote com três guias. A vigência define a cláusula para CL-07, e CL-08 fica sem regra aplicável.
5. Na aba **Reajustes**, experimente o primeiro lote após o reajuste. Observe uma guia compatível, uma para revisão e uma sem conclusão. Exporte o CSV e compare o exemplo corrigido.
6. Para avaliar um cenário alternativo, utilize os XMLs sintéticos de `piloto/`, confirme o contrato e cadastre um preço por procedimento, intervalo e referência documental. Nunca use dados reais.

## Testes de regressão

```bash
node --test testes/*.test.cjs
```

Requisitos exclusivos dos testes: Node.js 22+ e Python 3. O teste sem navegador adapta as árvores XML com a biblioteca padrão do Python para exercitar a lógica JavaScript. Ele não testa a API DOM real, a renderização, a extração PDF ou o download do CSV.

Resultado executado em 23/12/2026: **16 testes de lógica aprovados, 0 falhas**. Entre eles: limites de vigência, contrato diferente, conflito, rejeição de dados fora do recorte, correspondência por identidade, amostras embutidas e verificação do gabarito do corpus didático.

| Corpus didático | Resultado observado |
|---|---:|
| XMLs sintéticos | 30 |
| Verdadeiros positivos (VP) | 20 |
| Verdadeiros negativos (VN) | 331 |
| Falsos positivos (FP) | 0 |
| Falsos negativos (FN) | 0 |
| Não avaliáveis (NA) | 9 |

Unidade: verificação individual por guia, segundo o gabarito de `exemplos/ensaio-30/gabarito.csv`. O corpus foi construído para o protótipo e testa regras conhecidas. Nessa regressão interna, excluídos os NA, recall = 20/20 e precisão = 20/20; a taxa FP/(FP+VN) = 0/331. Esses resultados não medem desempenho em clínicas e não são validação independente de mercado ou de redução de glosas.

### Testes do navegador

O roteiro usa Playwright com Chromium. Em GitHub, o workflow `.github/workflows/testes.yml` instala o navegador em uma máquina hospedada e executa os testes. Isso evita exigir essa instalação no notebook do autor.

Opcionalmente, para executar localmente (requer espaço para downloads):

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r testes/requirements.txt
python -m playwright install chromium
python testes/navegador.py
```

Se já houver Chromium compatível, é possível informar seu executável: `CHROMIUM_BIN=/caminho/do/chromium python testes/navegador.py`.

Nesta revisão pública, o teste de navegador não foi concluído: o executável Chromium do ambiente não estava disponível. O roteiro inclui login simulado, PDF, persistência, interface de relatórios, comparação, importação de regra manual, CSV e viewport móvel. Não se declara aprovação desses testes antes de a execução no navegador ser confirmada.

## Experimento proposto (ainda não realizado)

Comparar conferência humana e automatizada sobre os mesmos 30 arquivos e as mesmas verificações aplicáveis, com gabarito prévio oculto, ordem aleatorizada e registro do tempo completo (inclui carregar e ler o relatório). Propor: recall ≥ 90%, precisão ≥ 95%, FP/(FP+VN) ≤ 5% e redução de tempo ≥ 30%, calculada como (tempo manual − tempo automatizado)/tempo manual. A regressão interna acima não substitui essa comparação.

Para a hipótese de preço contratual, o próximo ensaio deve reproduzir uma necessidade confirmada por um profissional, com dados sintéticos. Medir se o usuário consegue localizar, explicar e revisar a diferença, e se a conferência adicional economiza tempo líquido. Nenhuma entrevista própria, homologação de operadora ou compra foi comprovada nesta etapa.
