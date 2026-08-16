# Divert Tasks

Express **Todo API** for testing `insider-node` against your Insider **DELL** org.

Sibling of the Python demo `linear-tasks`. Backend only.

## Setup

```bash
cd "/home/candace/Documents/INSIDER TEST PROJECTS/divert-tasks"
npm install
cp .env.example .env
# Paste DELL project DSN into .env
npm start
```

Port **3001** by default (Insider `:8000`, linear-tasks `:8001`).

Health: http://127.0.0.1:3001/health

## Insider

Local file dependency → `django-insider/project insider/sdk/node`.

```bash
INSIDER_DSN=https://<beacon_token>@127.0.0.1:8000/<project_uuid>
INSIDER_ENVIRONMENT=development
INSIDER_DEBUG=true
```

## Todos

```bash
curl -s -X POST http://127.0.0.1:3001/api/v1/todos \
  -H 'Content-Type: application/json' \
  -d '{"title":"Ship insider-node","priority":"high"}'

curl -s 'http://127.0.0.1:3001/api/v1/todos?priority=high'
```

## Beam demos

```bash
curl -s -i http://127.0.0.1:3001/api/v1/demo/boom
curl -s http://127.0.0.1:3001/api/v1/demo/notice
```

## Playbook fixtures (DEBUG)

| Method | Path | Status |
|--------|------|--------|
| POST | `/api/v1/demo/playbook/signups` | 201 |
| POST | `/api/v1/demo/playbook/orders` | 201 |
| POST | `/api/v1/demo/playbook/orders/:id/fulfill` | 200 |
| POST | `/api/v1/demo/playbook/payments/fail` | 402 |
| POST | `/api/v1/demo/playbook/kyc/submit` | 200 |
| GET | `/api/v1/demo/playbook/ping` | 200 |
