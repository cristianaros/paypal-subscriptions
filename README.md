# paypal-subscriptions

API mínima de suscripciones de PayPal con:

- **Webhooks** en `POST /api/webhooks/paypal`
- **Plan IDs en la nube** usando variables de entorno

## Configuración de Plan IDs

Puedes cargar los planes desde una sola variable JSON:

```bash
export PAYPAL_PLAN_IDS_JSON='{"basic":"P-XXXX","pro":"P-YYYY"}'
```

O usando variables por plan:

```bash
export PAYPAL_PLAN_ID_BASIC='P-XXXX'
export PAYPAL_PLAN_ID_PRO='P-YYYY'
```

## Endpoints

- `GET /health`
- `POST /api/subscriptions/create` con body `{ "planKey": "basic" }`
- `POST /api/webhooks/paypal` (requiere header `paypal-transmission-id`)

## Ejecutar

```bash
npm start
```

## Tests

```bash
npm test
```
