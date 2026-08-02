function parsePlanIds(raw) {
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('PAYPAL_PLAN_IDS_JSON must be a JSON object');
    }

    const entries = Object.entries(parsed);
    if (entries.some(([, value]) => typeof value !== 'string' || !value.trim())) {
      throw new Error('each plan id must be a non-empty string');
    }

    return Object.fromEntries(entries.map(([key, value]) => [key, value.trim()]));
  } catch (error) {
    throw new Error(`Invalid PAYPAL_PLAN_IDS_JSON: ${error.message}`);
  }
}

function loadPlanIds(env = process.env) {
  const fromJson = parsePlanIds(env.PAYPAL_PLAN_IDS_JSON);

  if (Object.keys(fromJson).length > 0) {
    return fromJson;
  }

  return Object.fromEntries(
    Object.entries(env)
      .filter(([key, value]) => key.startsWith('PAYPAL_PLAN_ID_') && typeof value === 'string' && value.trim())
      .map(([key, value]) => [key.slice('PAYPAL_PLAN_ID_'.length).toLowerCase(), value.trim()])
  );
}

module.exports = {
  loadPlanIds,
  parsePlanIds
};
