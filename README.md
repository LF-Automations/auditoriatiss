# AuditoriaTISS

**Conferência preventiva de faturamento médico, independente do sistema de gestão.**

Projeto individual de Luiz Felipe, estudante de Sistemas de Informação do IFBA — campus Feira de Santana, desenvolvido no contexto da disciplina de Inovação e Difusão do Conhecimento e da iniciativa LF-Automations.

**Estado:** protótipo acadêmico v0.1.0 · dados sintéticos · em fase de descoberta do problema.

[Experimente a demonstração no GitHub Pages](https://lf-automations.github.io/auditoriatiss/) (após a publicação) · [Demonstração acadêmica anterior](https://auditoriatiss-lf-automations.mutedhoopoe32.chatgpt.site/) · [Escopo do piloto](documentacao/piloto.html) · [Contato com o autor](https://www.linkedin.com/in/luiz-felipe-229772368/)

## O problema

Uma clínica pode exportar um XML estruturalmente correto e, ainda assim, precisar revisar a cobrança por causa de condições contratuais: mudanças de preços, composição de pacotes, vigências e exigências administrativas. A proposta é oferecer uma segunda conferência que explique as divergências antes do envio à operadora.

O público investigado são pequenas clínicas, faturistas e escritórios de faturamento terceirizado. Não se pretende substituir o ERP, interpretar qualquer contrato automaticamente ou garantir que uma cobrança será paga. A necessidade específica e a disposição para pagar ainda serão avaliadas junto a profissionais do setor.

## Experimente em dois minutos

1. Abra a ferramenta e entre com a conta de demonstração: usuário **turma**, senha **guia123**.
2. Acesse **Reajustes** e selecione **Experimentar o reajuste fictício**.
3. Confira os resultados por item e consulte o aditivo de exemplo.
4. Use **Comparar exemplo corrigido** para observar o resultado após a reexportação e, se desejar, exporte o CSV.

Exemplo fornecido (todos os valores são fictícios):

| Guia | Data de execução | Valor apresentado | Preço de referência | Resultado |
|---|---|---:|---:|---|
| 2001 | 30/11/2026 | R$ 100,00 | R$ 100,00 | Compatível |
| 2002 | 01/12/2026 | R$ 100,00 | R$ 110,00 | Revisar |
| 2003 | 02/12/2026 | R$ 90,00 | Sem regra confirmada | Sem conclusão |

A diferença unitária observada na guia 2002 é R$ 10,00 para conferência humana, não uma perda financeira comprovada.

## O que a versão demonstra

| Módulo | Escopo atual |
|---|---|
| Importação e guia visual | XML didático próprio, representação ilustrativa SP/SADT, alertas de preenchimento |
| Comparação antes/depois | Correspondência por número de guia único; identidades ambíguas são sinalizadas |
| Memória de regras | Comunicado fictício TXT/PDF com texto, extração determinística, aprovação humana, vigência e fonte |
| Reajustes | Leitura de subconjunto SP/SADT 04.03.00, regra de preço fixo por procedimento e contexto contratual, conferência por item e CSV |
| Entrada simulada | Conta fictícia e estado de sessão no navegador, sem autenticação efetiva |

### Fluxo de conferência contratual

```mermaid
flowchart TD
  A["Lote XML sintético exportado"] --> C["Motor de conferência local"]
  B["Regra contratual confirmada"] --> C
  C --> D["Resultado por item e fundamento"]
  D --> E["Revisão humana na origem"]
  E --> F["Nova exportação para comparação"]
```

## Execução local

A aplicação usa **HTML, CSS e JavaScript**, sem backend, banco de dados, API paga, Docker ou instalação de dependências para funcionar. O PDF.js distribuído junto ao projeto permite leitura de documentos sintéticos com texto selecionável. Para usar os módulos JavaScript de PDF, abra pelo servidor HTTP local:

```bash
git clone https://github.com/LF-Automations/auditoriatiss.git
cd auditoriatiss
python3 -m http.server 8000 --bind 127.0.0.1
```

Acesse [http://127.0.0.1:8000/](http://127.0.0.1:8000/) no navegador. Se você baixou o ZIP em vez de clonar o repositório, extraia e execute o último comando dentro da pasta extraída. Encerre o servidor com Ctrl+C.

## Documentação e testes

- [Arquitetura e funcionamento](documentacao/ARQUITETURA.md)
- [Guia de avaliação e resultados reproduzíveis](documentacao/VALIDACAO.md)
- [Visão de produto e próximos passos](documentacao/PRODUTO.md)
- [Política de segurança e privacidade](SECURITY.md)
- [Histórico de versões](CHANGELOG.md)
- [Avisos de autoria e licenças de terceiros](NOTICE.md)

Teste a lógica com Node.js e Python 3:

```bash
node --test testes/*.test.cjs
```

Na preparação desta publicação, os **16 testes de lógica** passaram. O corpus didático contém 30 XMLs e um gabarito explícito. Os testes de navegador foram adicionados à automação do GitHub Actions, mas não puderam ser executados nesta revisão por indisponibilidade do binário Chromium no ambiente. Nenhum teste com exportações de produção, ensaio manual de tempo ou validação comercial foi realizado.

## Limites e uso responsável

**Use apenas dados sintéticos.** A aplicação não possui autenticação real, não homologa arquivos XML, não executa validação completa contra XSD, não altera ou envia cobranças e não garante redução de glosas. O histórico de comunicados fica no armazenamento local do navegador; a aba Reajustes mantém as regras na memória da página. Não envie informações de pacientes, contratos confidenciais ou arquivos de produção.

A extração documental utiliza uma gramática restrita, não IA autônoma. O motor de preço exige contexto e referência previamente confirmados pelo faturista. Ausência de regra ou ambiguidade não significa compatibilidade.

## Contato e evolução

A versão pública tem finalidade acadêmica, de portfólio e avaliação técnica. O próximo passo do projeto é conversar com profissionais que revisam faturamentos para compreender o que ainda exige conferência manual mesmo com um ERP configurado.

Sugestões com dados fictícios são bem-vindas via Issues. Para parcerias acadêmicas, avaliação profissional, apoio à inovação ou interesse em um futuro piloto, entre em contato com [Luiz Felipe no LinkedIn](https://www.linkedin.com/in/luiz-felipe-229772368/).

Código próprio disponibilizado para avaliação, **sem licença aberta** nesta versão. Os componentes de terceiros preservam suas licenças; consulte [NOTICE.md](NOTICE.md). Projeto independente, sem vínculo com a ANS, operadoras ou sistemas de gestão.
