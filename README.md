# Fluxo Pronto · Laboratório n8n

Projeto de aula em português sobre como escolher, importar, adaptar e verificar modelos de automação. O laboratório recebe uma área e um objetivo fictício e sugere um modelo do catálogo. A área determina a sugestão, e o objetivo volta no JSON para demonstrar como os dados passam entre os nós.

## Avançado · Execute a integração completa

Você precisa de **Node.js 22 ou superior** e **Docker com Compose**. Execute na raiz do projeto.

```sh
docker compose up -d
node server.mjs
```

1. Abra [o editor do n8n](http://localhost:5678) e configure o usuário local no primeiro acesso.
2. Crie um workflow. No menu do editor, escolha **Import from File** e selecione `site/workflows/trilhas.json`. Salve e clique em **Publish**. Em versões anteriores, o comando equivalente aparece como ativação.
3. Abra [o laboratório](http://localhost:3000). Deixe **Executar no n8n** marcado, escolha uma área e use um objetivo fictício com 10 a 240 caracteres.
4. Abra **Inspecionar JSON** no site. No n8n, localize a execução na aba **Executions** e compare os dados de entrada e saída dos três nós.

```text
Navegador → POST /api/trilhas → Webhook do n8n → Code → Respond to Webhook
```

O servidor Node mantém navegador e API na mesma origem. O endereço padrão do webhook é `http://127.0.0.1:5678/webhook/aula-trilhas`. Se o n8n estiver em outro endereço, defina a variável `N8N_WEBHOOK` no ambiente do servidor com a URL completa. Use apenas dados fictícios no laboratório.

Teste um envio válido e depois um objetivo curto. A primeira resposta deve ser HTTP 200 e a segunda HTTP 400.

```sh
curl -i http://localhost:3000/api/trilhas \
  -H 'Content-Type: application/json' \
  -d '{"area":"marketing","objective":"Organizar contatos de uma campanha."}'

curl -i http://localhost:3000/api/trilhas \
  -H 'Content-Type: application/json' \
  -d '{"area":"marketing","objective":"curto"}'
```

Se o n8n responder que o webhook não existe, confira se o fluxo está publicado. A URL que contém `/webhook-test/` só funciona enquanto o editor está escutando um evento de teste. Use a URL de produção `/webhook/` para o laboratório. Para encerrar, pressione Ctrl+C no servidor Node e execute `docker compose down`. O volume mantém a configuração para a próxima aula.

## Intermediário · Adapte um modelo

1. No [catálogo do n8n](https://n8n.io/workflows/), procure por uma tarefa ou por um aplicativo.
2. Abra a página do modelo e identifique o gatilho, as entradas, a saída esperada e as integrações. Alguns modelos usam serviços que exigem conta, credenciais ou plano pago.
3. Importe uma cópia, configure as credenciais no editor quando forem exigidas e teste com dados fictícios. O workflow deste projeto funciona sem credenciais externas.
4. Experimente trocar o título da trilha de marketing no nó **Validar e sugerir trilha**. Publique a revisão, envie o formulário novamente e compare a resposta. Para refletir a revisão no modo simulado, altere o título correspondente em `site/trilhas.mjs`.

## Básico · Entenda os termos

| Conceito | No laboratório |
| --- | --- |
| Workflow | Conjunto de etapas que executam a automação |
| Nó | Uma etapa, como receber, validar ou responder |
| Gatilho | Evento que inicia o fluxo. Aqui é uma requisição HTTP |
| Webhook | Endereço que recebe essa requisição |
| JSON | Formato dos dados enviados e recebidos |
| Credencial | Configuração que autoriza acesso a um serviço externo |

## GitHub e GitHub Pages

Crie um repositório no GitHub. Envie os arquivos desta pasta, incluindo `.github/workflows/pages.yml`, para a branch `main`. Em **Settings → Pages → Build and deployment**, escolha **GitHub Actions**. Em **Actions**, execute o workflow **Publicar laboratório no GitHub Pages** caso o primeiro envio tenha ocorrido antes de habilitar Pages. A URL gerada fica em **Settings → Pages** e na execução do workflow.

O GitHub Pages hospeda a versão estática com o **modo simulado**. Para executar de verdade, rode o servidor Node e o n8n conforme o roteiro acima. Para compartilhar a integração real pela internet, hospede também o servidor e o n8n em infraestrutura própria, com controle de acesso.

## Materiais

- [Catálogo de templates do n8n](https://n8n.io/workflows/)
- [Documentação de importação e exportação](https://docs.n8n.io/workflows/export-import/)
- [Documentação do Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)
- [Canal oficial do n8n no YouTube](https://www.youtube.com/@n8n-io)
- [Canal de Renato Asse no YouTube](https://www.youtube.com/@RenatoAsse)
- [Curso de n8n de Renato Asse, em português](https://www.youtube.com/watch?v=grm-bzUJ1is)
