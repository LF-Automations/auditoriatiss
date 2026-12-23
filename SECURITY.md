# Segurança e privacidade

O AuditoriaTISS v0.1.0 é uma demonstração acadêmica. Não está autorizado para tratamento de dados reais de pacientes ou documentos contratuais confidenciais.

- A conta `turma / guia123` é pública e apenas simula o fluxo de entrada. Não oferece controle de acesso.
- Os arquivos são lidos pelo navegador; a aplicação não possui servidor de processamento, cadastro de usuários ou API de IA. O PDF.js é servido localmente junto ao site. O histórico documental guarda texto e regras confirmadas no localStorage; qualquer pessoa com acesso ao perfil do navegador pode consultá-lo. As regras de reajuste ficam na memória da página.
- O XML original é somente leitura. A exportação CSV contém os dados analisados e a fonte da regra. Revise antes de compartilhar.
- Para apagar a sessão e o histórico, use **Sair** e limpe os dados do site nas configurações do navegador. Sair sozinho não apaga o localStorage.
- Os limites de arquivo, rejeição de DTD/entidades e verificações de contexto são controles demonstrativos, não uma auditoria de segurança. Não abra arquivos desconhecidos ou reais.

## Como relatar um problema

Não abra uma issue contendo dados identificáveis, contratos, XMLs reais, segredos ou chaves. Para um problema que envolva segurança ou acesso indevido, contate o autor de forma privada pelo [LinkedIn](https://www.linkedin.com/in/luiz-felipe-229772368/), descrevendo-o com exemplos sintéticos. Issues públicas podem conter apenas reprodução segura.

Antes de um piloto operacional: validar exportações reais em ambiente autorizado, determinar base e finalidade do tratamento, definir retenção, segregação, autenticação e permissões efetivas, testar segurança e dependências, e estabelecer responsabilidade e suporte. Processamento local não constitui conformidade automática com a LGPD.
