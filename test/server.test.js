const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');
const { parsePlanIds, loadPlanIds } = require('../src/config');

async function requestJson(server, method, path, body, headers = {}) {
  const payload = body === undefined ? '' : JSON.stringify(body);
  const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...headers
    },
    body: method === 'GET' ? undefined : payload
  });

  return {
    status: response.status,
    body: await response.json()
  };
}

test('parsePlanIds handles valid and invalid JSON', () => {
  assert.deepEqual(parsePlanIds('{"basic":"P-123"}'), { basic: 'P-123' });
  assert.throws(() => parsePlanIds('{"basic":1}'), /Invalid PAYPAL_PLAN_IDS_JSON/);
});

test('loadPlanIds supports PAYPAL_PLAN_ID_* fallback', () => {
  const env = {
    PAYPAL_PLAN_ID_BASIC: 'P-AAA',
    PAYPAL_PLAN_ID_PRO: 'P-BBB'
  };

  assert.deepEqual(loadPlanIds(env), {
    basic: 'P-AAA',
    pro: 'P-BBB'
  });
});

test('subscription endpoint returns planId by planKey', async () => {
  const app = createApp({
    getPlanIds: () => ({ basic: 'P-AAA' })
  });

  await new Promise((resolve) => app.listen(0, resolve));

  try {
    const ok = await requestJson(app, 'POST', '/api/subscriptions/create', { planKey: 'basic' });
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body, { planId: 'P-AAA', planKey: 'basic' });

    const bad = await requestJson(app, 'POST', '/api/subscriptions/create', { planKey: 'unknown' });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error, 'Unknown planKey');
  } finally {
    app.close();
  }
});

test('webhook endpoint validates paypal header', async () => {
  const app = createApp();
  await new Promise((resolve) => app.listen(0, resolve));

  try {
    const missingHeader = await requestJson(app, 'POST', '/api/webhooks/paypal', { event_type: 'BILLING.SUBSCRIPTION.ACTIVATED' });
    assert.equal(missingHeader.status, 400);

    const ok = await requestJson(
      app,
      'POST',
      '/api/webhooks/paypal',
      { event_type: 'BILLING.SUBSCRIPTION.ACTIVATED' },
      { 'paypal-transmission-id': 'test-id' }
    );

    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body, {
      received: true,
      eventType: 'BILLING.SUBSCRIPTION.ACTIVATED'
    });
  } finally {
    app.close();
  }
});
