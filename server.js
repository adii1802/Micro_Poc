const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 3000;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const clients = [
  {
    id: "client-n8n-001",
    name: "Atlas Retail",
    system: "N8N",
    workflow: "Order Fulfillment Automation",
    status: "healthy",
    lastMessage: "All workflows are running normally.",
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "client-odoo-002",
    name: "Northstar Finance",
    system: "Odoo",
    workflow: "Invoice Sync",
    status: "healthy",
    lastMessage: "ERP sync completed successfully.",
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "client-ai-003",
    name: "Helio Support",
    system: "AI Agent",
    workflow: "Customer Ticket Triage",
    status: "healthy",
    lastMessage: "AI deployment is responding.",
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "client-n8n-004",
    name: "BluePeak Logistics",
    system: "N8N",
    workflow: "Shipment Alert Router",
    status: "warning",
    lastMessage: "One workflow retry detected.",
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "client-odoo-005",
    name: "Crescent Clinics",
    system: "Odoo",
    workflow: "Patient Billing Bridge",
    status: "healthy",
    lastMessage: "Odoo integration is stable.",
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "client-ai-006",
    name: "Nova Legal",
    system: "AI Agent",
    workflow: "Document Intake Classifier",
    status: "healthy",
    lastMessage: "Model endpoint latency is normal.",
    lastUpdated: new Date().toISOString(),
  },
];

function publishClients() {
  io.emit("clients:update", clients);
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, clients: clients.length });
});

app.get("/api/clients", (_req, res) => {
  res.json(clients);
});

app.post("/webhook/alert", (req, res) => {
  const { clientId, status, message } = req.body;
  const allowedStatuses = ["healthy", "warning", "critical"];

  if (!clientId || !allowedStatuses.includes(status)) {
    return res.status(400).json({
      error: "Expected JSON body with clientId and status: healthy, warning, or critical.",
    });
  }

  const client = clients.find((item) => item.id === clientId);

  if (!client) {
    return res.status(404).json({ error: `No client found for id: ${clientId}` });
  }

  client.status = status;
  client.lastMessage = message || `Status changed to ${status}.`;
  client.lastUpdated = new Date().toISOString();

  io.emit("client:alert", client);
  publishClients();

  console.log(
    `[watchdog] ${client.name} (${client.system}) -> ${status.toUpperCase()}: ${client.lastMessage}`
  );

  return res.json({ ok: true, client });
});

io.on("connection", (socket) => {
  console.log(`[socket] dashboard connected: ${socket.id}`);
  socket.emit("clients:update", clients);

  socket.on("disconnect", () => {
    console.log(`[socket] dashboard disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`SystemaOps Workflow Watchdog running at http://localhost:${PORT}`);
  console.log("Webhook endpoint: POST /webhook/alert");
});
