# SystemaOps Workflow Watchdog

A lightweight Micro-POC for a centralized real-time monitoring dashboard.

This project demonstrates how an AI/Automation agency could monitor client systems like N8N, Odoo, and custom AI deployments from one place. When a webhook alert reports a critical failure, the affected client card updates instantly and flashes red on the dashboard.

## Demo Goal

Prove a simple but valuable internal infrastructure workflow:

1. A client workflow fails.
2. The system receives a webhook alert.
3. The backend updates in-memory client status.
4. Socket.IO broadcasts the change.
5. The dashboard reacts in real time.

## Tech Stack

- Node.js
- Express.js
- Socket.IO
- Vanilla HTML, CSS, and JavaScript

## Project Structure

```text
Micro_POC/
├── public/
│   └── index.html
├── server.js
├── simulate_error.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Getting Started

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

Open the dashboard:

```text
http://localhost:3000
```

## Simulate a Failure

In a second terminal, run:

```bash
node simulate_error.js
```

By default, this sends a critical alert for `Atlas Retail` and the dashboard card should immediately pulse red.

You can target a specific client:

```bash
node simulate_error.js client-odoo-002 critical "Odoo invoice sync failed with timeout."
```

You can also simulate recovery:

```bash
node simulate_error.js client-n8n-001 healthy "Workflow recovered and responding normally."
```

## Webhook Endpoint

```http
POST /webhook/alert
Content-Type: application/json
```

Example payload:

```json
{
  "clientId": "client-n8n-001",
  "status": "critical",
  "message": "Webhook failure: N8N production workflow returned HTTP 500."
}
```

Allowed statuses:

- `healthy`
- `warning`
- `critical`

## Why This Matters

For a 50-person AI/Automation agency, client systems can span many tools and environments. This POC shows a practical path toward a centralized watchdog that helps developers catch failures quickly, reduce manual checking, and respond before clients notice.
