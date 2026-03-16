# Redis Installation Guide

## macOS (Homebrew)

```bash
# Install
brew install redis

# Start as background service
brew services start redis

# Verify
redis-cli ping  # Should return PONG
```

## Cache Management

```bash
cd app && node scripts/utils/cache-clear.mjs
```

## Configuration

Add to `app/.env`:
```
REDIS_URL=redis://localhost:6379
```

## Testing

```bash
# Test connection
redis-cli ping

# Test caching
curl http://localhost:5674/api/bitrix/categories
# Second call should be faster (cached)
```

## Monitoring

```bash
# Monitor Redis activity
redis-cli MONITOR

# Check memory usage
redis-cli INFO memory
```

## Troubleshooting

**Connection refused:**
```bash
brew services restart redis
```

**Port already in use:**
```bash
lsof -ti:6379  # Find process using port
```
