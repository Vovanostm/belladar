# Deployment Guide

## Vercel Deployment

### 1. Install Vercel CLI

```bash
pnpm add -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Add Environment Variables

Vercel dashboard → your project → Settings → Environment Variables

Add:
- `BITRIX24_WEBHOOK_URL`
- `BITRIX24_WEBHOOK_SECRET`
- `REDIS_URL` (e.g. Upstash Redis, Railway Redis, or self-hosted)
  - Note: Vercel KV requires code changes (uses REST API instead of Redis protocol)
- `BITRIX24_RATE_LIMIT_MS`

### 4. Deploy

```bash
cd app
vercel --prod
```

### 5. Configure Bitrix24 Webhook

1. Bitrix24 admin → Настройки → Исходящие вебхуки
2. Add URL: `https://your-domain.vercel.app/api/webhooks/bitrix`
3. Add header: `X-Webhook-Secret: {your_secret}`
4. Select events: `CATALOG.*`

### 6. Test

```bash
# Test products endpoint
curl https://your-domain.vercel.app/api/bitrix/products

# Test webhook
curl -X POST https://your-domain.vercel.app/api/webhooks/bitrix \
  -H "X-Webhook-Secret: YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"event":"CATALOG.PRODUCT.UPDATE","data":{"ID":"123"}}'
```

## Monitoring

- **Vercel Dashboard**: Check function logs
- **Redis**: Monitor connection count, cache hit rate
- **Bitrix24**: Check webhook history in admin panel
