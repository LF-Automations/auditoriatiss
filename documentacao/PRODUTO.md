# Visão de produto

## Origem e hipótese

A ideia surgiu na disciplina de Inovação e Difusão do Conhecimento do IFBA. O autor também possui experiência com rotinas de faturamento de clínicas. A investigação documental apontou que verificações estruturais não esgotam a conferência administrativa e contratual.

A [Nota Técnica nº 18/2018 da ANS](https://www.gov.br/ans/pt-br/centrais-de-conteudo/nota-tecnica-18-pdf#page=3), baseada na Pesquisa de Contratualização de 2017, registrou que 30,89% dos prestadores participantes mencionaram erros de preenchimento/envio de documentação entre motivos frequentes de glosa. A amostra histórica e de respostas múltiplas tem representatividade limitada. O percentual não é a distribuição nacional de glosas nem a fração evitável por software. Essa evidência contextualiza o problema geral, mas não valida o recorte de reajustes.

**Hipótese:** depois de uma mudança de contrato, profissionais que ainda comparam manualmente as tabelas e o lote exportado podem se beneficiar de uma conferência independente, explicável e por item.

Não se afirma que clínicas pagariam pelo software. Sem compreender o processo do cliente, é possível que seu sistema de gestão já resolva o problema.

## Alternativas e diferenciação hipotética

- [Validador TISS](https://www.validadortiss.com.br/recursos/) — validação e conferência XML.
- [iClinic](https://suporte.iclinic.com.br/) e [Feegow](https://ajuda.feegow.com/) — funcionalidades integradas a sistemas de gestão.
- [Clinz](https://clinz.com.br/manual) — referência de auditoria e revisão de guias.
- [pytiss](https://pypi.org/project/pytiss/1.0.0/) — referência técnica open source para XML e amostras.

A solução proposta combina processamento local, conferência externa ao ERP, contexto contratual confirmado, vigência e fonte documental. Essas características não são alegadas como inéditas. Os sistemas atuais podem tornar a segunda conferência redundante.

## Próximos passos, condicionados à descoberta

| Etapa | Evidência buscada |
|---|---|
| Descoberta | Identificar quem confere os valores, quando, de que forma, quanto tempo consome e o que o sistema existente já faz |
| Escolha do recorte | Uma divergência recorrente cuja identificação possa ser feita com os campos exportados e uma regra confirmada |
| Avaliação sintética | Demonstrar a regra, resultado e localização no ERP sem compartilhar dados de pacientes |
| Validação comercial | Verificar aceitação explícita da entrega e eventual pagamento; não confundir visualizações, interesse ou elogios com vendas |
| Evolução privada | Somente quando houver justificativa: segurança, testes de integração, controle de acesso, escopo de suporte e requisitos de tratamento de dados |

O público inicial hipotético são escritórios pequenos que faturam para diferentes prestadores e clínicas que ainda fazem a conferência manual. O modelo comercial, preço, tamanho do mercado alcançável e disposição para pagar estão em aberto. A versão pública permanece como prova de conceito acadêmica; nenhuma promessa de versão futura ou suporte operacional é feita aqui.

## Parcerias e avaliação

O projeto busca feedback técnico e conhecimento de rotinas de faturamento, além de possíveis parcerias de inovação. Para conversar sobre essas possibilidades, use o contato do autor no README. Não envie dados de pacientes, lotes de produção ou contratos confidenciais.
