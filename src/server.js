const http = require('http');
const { loadPlanIds } = require('./config');

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });

    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  const content = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(content)
  });
  res.end(content);
}

function createApp(options = {}) {
  const getPlanIds = options.getPlanIds || (() => loadPlanIds(process.env));

  return http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && req.url === '/api/subscriptions/create') {
      try {
        const body = await readJsonBody(req);
        const planKey = typeof body.planKey === 'string' ? body.planKey.trim().toLowerCase() : '';
        const planIds = getPlanIds();

        if (!planKey || !planIds[planKey]) {
          sendJson(res, 400, {
            error: 'Unknown planKey',
            availablePlanKeys: Object.keys(planIds)
          });
          return;
        }

        sendJson(res, 200, {
          planId: planIds[planKey],
          planKey
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (req.method === 'POST' && req.url === '/api/webhooks/paypal') {
      try {
        const event = await readJsonBody(req);
        const eventType = typeof event.event_type === 'string' ? event.event_type : null;
        const transmissionId = req.headers['paypal-transmission-id'];

        if (!transmissionId) {
          sendJson(res, 400, { error: 'Missing paypal-transmission-id header' });
          return;
        }

        sendJson(res, 200, {
          received: true,
          eventType
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    sendJson(res, 404, { error: 'Not Found' });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const app = createApp();
  app.listen(port, () => {
    console.log(`paypal-subscriptions server listening on port ${port}`);
  });
}

module.exports = {
  createApp,
  readJsonBody,
  sendJson
};
