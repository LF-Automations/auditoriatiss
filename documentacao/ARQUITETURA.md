# Arquitetura da demonstração

## Componentes

| Caminho | Função |
|---|---|
| `index.html` | Página inicial e exemplo interativo de vigência |
| `prototipo.html` | Interface de seis abas; motor didático de XML, comparação, visualização e relatório |
| `assets/memoria.js` | Extração e avaliação determinística do comunicado fictício; regras e persistência local |
| `assets/revisao.js` | Interface de revisão, aprovação, histórico e leitura de comunicado |
| `assets/login.js` | Entrada e saída demonstrativas (sessionStorage) |
| `assets/pdf-reader.mjs`, `assets/pdfjs/` | Leitura de texto de PDFs localmente |
| `piloto/motor.js` | Parser SP/SADT restrito, comparação de preço em centavos, avaliação e identificação de itens |
| `piloto/tela.js` | Cadastro manual de preço, seleção de contexto contratual, resultados e CSV |
| `exemplos/` | Comunicados fictícios, lotes didáticos e corpus de 30 casos |
| `piloto/` | Lotes SP/SADT sintéticos e aditivo de referência |
| `testes/` | Testes de lógica e roteiro de navegador |

O projeto é servido como arquivos estáticos, por HTTP local ou GitHub Pages. Não há chamadas a serviços de IA nem backend de aplicação. A opção de JSON externo somente aceita uma proposta que coincide com a gramática local do comunicado; não é uma integração com modelo de IA.

## Dois formatos de entrada distintos

**XML didático (`loteDemonstrativo`, demo-1.0).** O motor verifica a sintaxe XML e a estrutura do formato próprio, número, código, data, valor positivo e duplicidade de guia. A regra documental DOC-01 consulta a memória aprovada. O formulário visual é uma representação ilustrativa, não uma guia oficial. Valor positivo é regra do formato de demonstração, não uma exigência universal de faturamento TISS.

**SP/SADT 04.03.00 (aba Reajustes).** O motor lê o namespace TISS, o tipo de mensagem, versão, lote e guias SP/SADT; extrai campos de identificação do executante e da operadora, data de execução, código/tabela, sequencial, fator e valor unitário. A leitura é restrita a esse cenário. Não substitui validação completa XSD, TUSS, epílogo/hash, autorização nem verificação clínica.

## Representação das regras de reajuste

O usuário informa o contrato de referência, registro ANS, código do executante, tabela/código do procedimento, preço unitário em centavos, intervalo de vigência inclusivo, documento/versão/página e trecho. A vigência usa data de execução; a confirmação humana declara que o preço é fixo, sem exceções e vigente por essa data.

O leitor exige contexto de identificação suficiente e destino coerente. A regra selecionada deve ser única. Ausência de referência, vigências sobrepostas, repetição/ambiguidade de identidade, zero ou fator diferente de 1 levam a **Sem conclusão**. Quando única e aplicável, calcula-se `valor unitário apresentado - valor de referência`, em centavos inteiros.

O contrato não é inferido do XML: o usuário deve confirmar o contexto. Despesas e outras formas de precificação ficam fora do escopo. Uma diferença negativa não demonstra que o prestador perdeu dinheiro; uma positiva não demonstra cobrança indevida.

A comparação entre lotes pressupõe reexportação da mesma cobrança. Identidade: registro ANS, código do executante, número da guia e item. O número do lote é exibido no resultado, mas não compõe a chave de comparação, pois pode mudar na reexportação. Mudanças essenciais de item/código/data ou duplicatas devem ser revistas.

## Memória e isolamento dos dados

- XMLs e relatórios são tratados no navegador. O arquivo original não é escrito.
- A memória de comunicados mantém documentos completos e regras aprovadas no localStorage. Não há autenticação, criptografia de dados em repouso ou isolamento por clínica.
- A aba Reajustes guarda regras e resultados apenas em memória de página; atualizar/sair perde esse estado.
- A exportação local não é uma trilha de auditoria imutável nem um histórico clínico.
- A estrutura do XML oficial pode variar; não houve homologação com operadores ou exportações reais nesta versão.

Referência técnica: [Padrão TISS — ANS](https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss). A versão-alvo é 04.03.00 em um recorte experimental, e não uma declaração de cobertura da versão vigente em todo o mercado.
