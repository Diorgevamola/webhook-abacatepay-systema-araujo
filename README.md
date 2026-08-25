# Webhook AbacatePay — 54 Dias Mais Preparado (Systema Araújo)

Recebe o webhook de pagamento aprovado da AbacatePay (checkout de `cards.html`)
e entrega o PDF dos 54 cards por e-mail via SMTP de `suporte@portaldpa.com`.

```
AbacatePay (pagamento pago) → POST /webhook/abacatepay → verifica secret + HMAC
                                                       → envia e-mail com o link do Drive
                                                       → registra para não enviar duas vezes
```

Réplica da arquitetura já validada em produção em `ro2d/cards_proteção_familiar/webhook-kiwify`
(mesmo padrão para os outros produtos do Portal DPA) — só a config de produto muda.

## Rotas

| Rota | Método | Função |
|---|---|---|
| `/webhook/abacatepay` | POST | Endpoint a cadastrar na AbacatePay |
| `/health` | GET | Healthcheck e total de entregas |
| `/debug/ultimo` | GET | Formato do último webhook recebido (sem dados pessoais) |
| `/` | GET | Identificação do serviço |

## Decisões de projeto (herdadas do padrão validado)

**Responde 200 antes de enviar o e-mail.** A AbacatePay reenvia quando não recebe
resposta rápida; segurar a conexão esperando o SMTP geraria retry e e-mail duplicado.

**Falha de envio não marca como entregue.** Assim o retry da AbacatePay tenta de
novo, em vez de o comprador ficar sem o produto silenciosamente.

**A barreira real é o secret da URL, não a assinatura HMAC.** A chave HMAC da
AbacatePay é pública (documentação); o `webhookSecret` da query é o que
realmente impede requisição forjada. As duas camadas são exigidas juntas.

**Só `checkout.completed` e `transparent.completed` entregam.** Reembolso e
disputa são registrados e ignorados.

## Variáveis de ambiente

Ver `.env.example`. As indispensáveis:

| Variável | Para quê |
|---|---|
| `ABACATEPAY_WEBHOOK_SECRET` | validar o webhook (mesmo valor cadastrado no painel) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | envio via suporte@portaldpa.com |
| `MAIL_FROM_EMAIL` | remetente (suporte@portaldpa.com) |
| `DELIVERY_URL` | link do Google Drive com o PDF dos 54 cards |
| `PUBLIC_URL` | URL do serviço no EasyPanel |

O serviço sobe mesmo com configuração faltando, mas registra no log exatamente
o que falta e por quê. Confira o log após o primeiro deploy.

## Cadastro no painel da AbacatePay

Em **Integração → Webhook**, cadastre a URL com o secret na query string:

```
https://SEU-DOMINIO/webhook/abacatepay?webhookSecret=SEU_SECRET
```

## Persistência

O controle de duplicidade fica em `DATA_DIR` (padrão `/data`), uma linha JSON
por entrega. **Monte um volume nesse caminho no EasyPanel.**

## Desenvolvimento

```bash
npm install
npm run build
node dist/selftest.js   # testes de verificação, parse e idempotência
node dist/server.js
```

## Pendências antes do primeiro deploy

1. **Credenciais SMTP de `suporte@portaldpa.com`** (host, porta, usuário, senha) —
   preencher em `.env` / nas envs do EasyPanel.
2. **`DELIVERY_URL`** — link do Google Drive com o PDF dos 54 cards, com
   permissão "qualquer pessoa com o link" habilitada.
3. **`ABACATEPAY_WEBHOOK_SECRET`** — criado no painel AbacatePay ao cadastrar
   este webhook; use o mesmo valor nos dois lados.
4. Opcional: **`ABACATEPAY_PRODUCT_ID`** (`prod_...`) para filtrar só este produto,
   caso a mesma conta AbacatePay do CNPJ Portal DPA venda outros itens.
