# repasse-web-client

[![CI](https://github.com/jpedrofv/repasse-web-client/actions/workflows/ci.yml/badge.svg)](https://github.com/jpedrofv/repasse-web-client/actions/workflows/ci.yml)

Interface web do Repasse, um ecossistema de pagamentos para demonstração: uma pessoa cria a conta, entra e envia pagamentos para outras pessoas cadastradas.

**Tecnologias:** React, TypeScript, Vite e nginx.

| Entrar | Pagamentos recebidos |
| --- | --- |
| ![Tela de login](docs/entrar.jpg) | ![Lista de pagamentos recebidos com o total](docs/recebidos.jpg) |

## Responsabilidade

- Cadastro de usuário e login.
- Lista de pagamentos recebidos e enviados, com atualização automática.
- Novo pagamento para outro usuário, com acompanhamento até a fila processar.
- Alteração de nome, e-mail e senha.
- Encaminhar `/api` para os BFFs pelo nginx, para o navegador falar com um endereço só.

O front conversa **somente** com os dois BFFs. Os pagamentos trazem apenas ids, e é aqui que eles são combinados com os nomes vindos do domínio de usuários.

## Arquitetura do ecossistema

```mermaid
flowchart LR
  web["Web Client<br/>React"]

  subgraph users["Domínio de usuários"]
    bffu["BFF Users<br/>NestJS"] --> us["Users Service<br/>Java 17 + Spring Boot"] --> udb[("H2")]
  end

  subgraph payments["Domínio de pagamentos"]
    bffp["BFF Payments<br/>NestJS"] -->|consulta| ps["Payments Service<br/>Java 17 + Spring Boot"]
    bffp -->|novo pagamento| sol["Payment Solicitation Service<br/>NestJS"]
    sol -->|publica| q[["payments.queue<br/>RabbitMQ"]]
    q -->|consome| ps
    ps --> pdb[("H2")]
  end

  web --> bffu
  web --> bffp
```

## Como rodar o ecossistema completo

Requer Docker, Git e Node 22.

```bash
git clone https://github.com/jpedrofv/repasse-web-client.git
cd repasse-web-client
node scripts/ecosystem.mjs up
```

O script clona os outros cinco repositórios ao lado deste (se ainda não existirem), cria a rede Docker `repasse` e sobe tudo na ordem certa.

- Aplicação: http://localhost:8080
- Painel do RabbitMQ: http://localhost:15672 (usuário e senha `repasse`)

Para ver um pagamento chegando, crie duas contas e abra uma delas em janela anônima. Para parar tudo, use `node scripts/ecosystem.mjs down`. Os dados continuam nos volumes do Docker.

## Como rodar só o front

Com os BFFs no ar em `localhost:3001` e `localhost:3002`:

```bash
npm ci
npm run dev
```

O front abre em http://localhost:5173, e o Vite encaminha `/api` para os BFFs.

## Testes

```bash
npm test
```

Com o ecossistema no ar, o teste de ponta a ponta percorre cadastro, login, pagamento pela fila e alteração de dados:

```bash
node scripts/smoke-test.mjs
```

O [CI](.github/workflows/ci.yml) deste repositório também sobe os seis componentes e roda esse teste.

## Ecossistema Repasse

O Repasse é um ecossistema de pagamentos para demonstração. Cada componente tem o próprio repositório:

| Repositório | Responsabilidade |
| --- | --- |
| **repasse-web-client** (este) | Interface web em React |
| [repasse-bff-users](https://github.com/jpedrofv/repasse-bff-users) | BFF do domínio de usuários: cadastro, login e perfil |
| [repasse-users-service](https://github.com/jpedrofv/repasse-users-service) | CRUD de usuários e contas, com banco H2 |
| [repasse-bff-payments](https://github.com/jpedrofv/repasse-bff-payments) | BFF do domínio de pagamentos: consulta e solicitação |
| [repasse-payment-solicitation-service](https://github.com/jpedrofv/repasse-payment-solicitation-service) | Publica as solicitações de pagamento na fila |
| [repasse-payments-service](https://github.com/jpedrofv/repasse-payments-service) | Consome a fila e guarda os pagamentos, com banco H2 e RabbitMQ |

> Projeto de estudo. Não movimenta dinheiro real e não controla saldo.
