# Gateways de Pagamento — Stripe e PayPal

Objetivo: detalhar fluxos, webhooks, segurança, reconciliação, modo TEST/sandbox, variáveis de ambiente e exemplos de requests/responses, com links oficiais.

---

## 1) Stripe — Payment Intents

### Fluxo (Payment Intents)
- Criar um Payment Intent no backend com valor, moeda e método.
- No frontend, coletar método de pagamento (ex.: cartão) e confirmar o Payment Intent.
- Estados comuns: `requires_payment_method`, `requires_confirmation`, `processing`, `succeeded`, `requires_action`.
- Test Mode: usar chaves de teste e cartões de teste (ex.: 4242 4242 4242 4242).

Exemplo — Criar Payment Intent (backend):
Request (POST):
```
POST https://api.stripe.com/v1/payment_intents
Authorization: Bearer STRIPE_SECRET_KEY
Content-Type: application/x-www-form-urlencoded
```
Body (form-encoded):
```
amount=4999&currency=usd&automatic_payment_methods[enabled]=true
```
Response (200):
```json
{
  "id": "pi_3Pxxxx",
  "client_secret": "pi_3Pxxxx_secret_abc",
  "status": "requires_payment_method",
  "amount": 4999,
  "currency": "usd"
}
```

### Webhooks
- Endpoint: receber eventos (ex.: `payment_intent.succeeded`, `payment_intent.payment_failed`).
- Segurança: validar assinatura via `Stripe-Signature` usando `STRIPE_WEBHOOK_SECRET`.
- Idempotência: usar header `Idempotency-Key` em requisições sensíveis para evitar duplicidades.

Exemplo (Node/TS — validação de webhook):
```ts
// Pseudocode
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!);
if (event.type === 'payment_intent.succeeded') { /* reconcile */ }
```

### Reconciliação
- Persistir Payment Intent ID, status e relacionamento com nosso `order_id`.
- Atualizar pedido ao receber `succeeded` e registrar auditoria.

### Variáveis de Ambiente (necessárias)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

### Segurança
- Não armazenar dados de cartão (PCI compliance).
- Usar SDKs oficiais e HTTPS.
- Rate limiting e auditoria no backend.

### Referência oficial (links)
- Payment Intents: https://stripe.com/docs/payments/payment-intents
- Webhooks: https://stripe.com/docs/webhooks
- Test mode: https://stripe.com/docs/testing

---

## 2) PayPal — Orders v2

### Fluxo (Orders API)
- Criar uma Order (status `CREATED`) e redirecionar o usuário para aprovação.
- Após aprovação, capturar a Order (status `COMPLETED`).
- Modo Sandbox: usar credenciais de sandbox; aprovação via URL de teste.

Exemplo — Criar Order:
Request (POST):
```
POST https://api-m.sandbox.paypal.com/v2/checkout/orders
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
```
Body:
```json
{
  "intent": "CAPTURE",
  "purchase_units": [
    {
      "amount": { "currency_code": "USD", "value": "79.99" },
      "reference_id": "ORDER-1001"
    }
  ]
}
```
Response (201):
```json
{
  "id": "5O190127TN364715T",
  "status": "CREATED",
  "links": [
    { "rel": "approve", "href": "https://www.sandbox.paypal.com/checkoutnow?token=5O190127TN364715T" }
  ]
}
```

Exemplo — Capturar Order:
```
POST https://api-m.sandbox.paypal.com/v2/checkout/orders/5O190127TN364715T/capture
Authorization: Bearer ACCESS_TOKEN
```
Response (201):
```json
{
  "id": "5O190127TN364715T",
  "status": "COMPLETED"
}
```

### Webhooks
- Eventos relevantes: `CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`.
- Segurança: validar assinatura (cert-based); armazenar `transmission_id`, `timestamp`, `cert_url`, `auth_algo`, `transmission_sig`.

### Reconciliação
- Persistir PayPal `order.id`, `capture.id`, estado e relação com nosso `order_id`.
- Atualizar status e auditoria em cada evento.

### Variáveis de Ambiente
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_API_BASE` (ex.: `https://api-m.sandbox.paypal.com` em sandbox)

### Segurança
- OAuth 2.0 para obter `access_token`.
- TLS, validação de webhook, idempotência (usar `PayPal-Request-Id`).

### Referência oficial (links)
- Orders v2: https://developer.paypal.com/docs/api/orders/v2/
- Webhooks: https://developer.paypal.com/docs/api/webhooks/v1/
- Sandbox: https://developer.paypal.com/tools/sandbox/

---