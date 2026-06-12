const endpoint = process.env.WEBHOOK_URL || "http://localhost:3000/webhook/alert";

const clientId = process.argv[2] || "client-n8n-001";
const status = process.argv[3] || "critical";
const message =
  process.argv.slice(4).join(" ") ||
  "Webhook failure: N8N production workflow returned HTTP 500.";

const payload = {
  clientId,
  status,
  message,
};

async function sendAlert() {
  console.log(`Sending ${status.toUpperCase()} alert to ${endpoint}`);
  console.log(payload);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  console.log(`Alert accepted for ${data.client.name}. Watch the dashboard flash.`);
}

sendAlert().catch((error) => {
  console.error("Simulation failed:", error.message);
  process.exit(1);
});
