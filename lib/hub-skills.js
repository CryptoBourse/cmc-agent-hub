// Skills du Skill Hub CoinMarketCap exécutables depuis l'agent.
// Pour en ajouter un : copier son uniqueName (outil find_skill) et respecter son inputSchema.
// metrics : [libellé, chemin dans la réponse, format]

const symbolInput = (def, options) => ({
  key: 'symbol', label: 'Crypto', default: def, ...(options ? { options } : {}),
});
const preview = { preview: true };

export const HUB_SKILLS = {
  daily_market_overview: {
    label: 'Daily Market Overview',
    description: 'Brief quotidien : macro, liquidité, ETF, dérivés et candidats à surveiller.',
    fixed: preview,
    metrics: [
      ['Régime', 'market_read.regime', 'text'],
      ['Biais de risque', 'market_read.risk_bias', 'text'],
      ['Score composite', 'market_read.composite_score', 'num'],
      ['Posture', 'market_read.risk_budget.stance', 'text'],
    ],
  },
  btc_deep_analysis: {
    label: 'BTC Deep Analysis',
    description: 'Bitcoin en détail : structure, ETF, dérivés, macro et niveaux clés.',
    fixed: preview,
    metrics: [
      ['Régime', 'market_regime', 'text'],
      ['Risque BTC', 'btc_risk_state', 'text'],
      ['Support', 'key_levels.decision.support.price', 'usd'],
      ['Résistance', 'key_levels.decision.resistance.price', 'usd'],
    ],
  },
  majors_deep_analysis: {
    label: 'Majors Deep Analysis (ETH, SOL, HYPE)',
    description: 'Fiche complète ETH, SOL ou HYPE : moteurs, conflits, déclencheurs.',
    inputs: [symbolInput('ETH', ['ETH', 'SOL', 'HYPE'])],
    metrics: [
      ['Prix', 'card.price', 'usd'],
      ['Variation 24h', 'card.percent_change_24h', 'pct'],
      ['Structure', 'card.headline', 'text'],
      ['vs MA200', 'analysis_context.technical_price_relations.price_vs_ma200', 'text'],
    ],
  },
  altcoin_deep_analysis: {
    label: 'Altcoin Deep Analysis',
    description: 'Un altcoin en détail : technique, dérivés, CVD (hors BTC, ETH, SOL, HYPE).',
    inputs: [symbolInput('NEAR')],
    metrics: [
      ['Prix', 'evidence.asset.price_usd', 'usd'],
      ['Variation 24h', 'evidence.asset.change_24h_pct', 'pct'],
      ['RSI 14 (1j)', 'evidence.technical.daily.rsi_14', 'num'],
      ['Open Interest', 'evidence.derivatives.open_interest.value_usd', 'usd'],
    ],
  },
  altcoin_breakout_scanner_spot: {
    label: 'Altcoin Breakout Scanner (2000 coins)',
    description: 'Scan élargi des cassures spot avec analyse rédigée. Environ 1 minute.',
    fixed: preview,
    metrics: [['Biais', 'action_guidance.bias', 'text']],
  },
  crypto_sector_rotation_snapshot: {
    label: 'Sector Rotation',
    description: 'Narratifs les plus forts et les plus faibles sur 7 ou 30 jours.',
    inputs: [{ key: 'time_window', label: 'Période', default: '7d', options: ['7d', '30d'] }],
    metrics: [
      ['Narratif leader', 'evidence.strongest_narratives.0.narrative', 'text'],
      ['Performance leader', 'evidence.strongest_narratives.0.change_pct', 'pct'],
      ['Narratif le plus faible', 'evidence.weakest_narratives.0.narrative', 'text'],
      ['Narratifs en hausse (%)', 'evidence.breadth.positive_breadth_pct', 'num'],
    ],
  },
  btc_etf_institutional_demand: {
    label: 'BTC ETF Demand',
    description: 'Flux des ETF Bitcoin sur 3 et 5 séances et confirmation spot.',
    fixed: preview,
    metrics: [['Biais', 'action_guidance.bias', 'text']],
  },
  crypto_derivatives_crowding: {
    label: 'BTC Derivatives Crowding',
    description: 'Funding, open interest et liquidations BTC.',
    fixed: preview,
    metrics: [
      ['Funding', 'evidence.funding.crowding_state', 'text'],
      ['Open Interest', 'evidence.open_interest.latest_usd', 'usd'],
      ['OI 7j', 'evidence.open_interest.change_7d_pct', 'pct'],
      ['Liquidations 24h', 'evidence.liquidations.total_usd', 'usd'],
    ],
  },
  monitor_market_sentiment_shift: {
    label: 'Sentiment Shift (7j)',
    description: 'Évolution du sentiment : Fear & Greed, funding, liquidations, altseason.',
    metrics: [
      ['Fear & Greed', 'evidence.fear_greed.value', 'num'],
      ['Variation 7j (pts)', 'evidence.fear_greed.change_7d_points', 'num'],
      ['Régime', 'evidence.sentiment_regime', 'text'],
      ['Altseason', 'evidence.altseason.index', 'num'],
    ],
  },
  review_support_resistance_confluence: {
    label: 'Support / Resistance Confluence',
    description: 'Niveaux clés d’une crypto et force de chaque zone.',
    inputs: [
      { ...symbolInput('BTC'), param: 'token_id_or_symbol' },
      { key: 'timeframe', label: 'Unité de temps', default: '4h', options: ['1h', '4h', '1d'] },
    ],
    metrics: [
      ['Prix', 'report.current_price', 'usd'],
      ['Support', 'report.key_levels.nearest_support.price', 'usd'],
      ['Résistance', 'report.key_levels.nearest_resistance.price', 'usd'],
      ['Tendance', 'report.current_position.trend', 'text'],
    ],
  },
  crypto_upcoming_event_calendar: {
    label: 'Event Calendar (14 jours)',
    description: 'Événements à venir pour une crypto, en français.',
    inputs: [symbolInput('BTC')],
    fixed: { language: 'fr' },
    metrics: [['Crypto', 'asset.name', 'text'], ['Événements', 'events.length', 'num']],
  },
};

export const HUB_STEPS = [
  { id: 1, tool: 'skill_hub_session', label: 'Connect to Skill Hub' },
  { id: 2, tool: 'execute_skill', label: 'Run CMC Skill' },
  { id: 3, tool: 'evidence_pack', label: 'Evidence Pack Output' },
];

/** Valide les entrées utilisateur et construit les paramètres attendus par CMC. */
export function buildHubParams(skill, input = {}) {
  const params = { ...(skill.fixed || {}) };
  for (const def of skill.inputs || []) {
    let value = String(input[def.key] ?? def.default).trim();
    if (def.key === 'symbol') value = value.toUpperCase();
    if (def.options ? !def.options.includes(value) : !/^[A-Z0-9]{1,20}$/.test(value)) {
      throw new Error(`Valeur invalide pour « ${def.label} » : ${value || '(vide)'}`);
    }
    params[def.param || def.key] = value;
  }
  return params;
}

const at = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);

// Métadonnées sans intérêt à l'écran
const HIDDEN = new Set([
  'status', 'confidence', 'summary', 'source_attribution', 'brand_attribution', 'schema_version',
  'use_case', 'missing_or_stale_inputs', 'decision_report', 'diagnostics',
]);

export function buildHubReport(skill, data) {
  const decision = data.decision_report || {};
  const prose = typeof data.report === 'string' ? data.report.replace(/\\n/g, '\n') : '';
  const details = Object.fromEntries(
    Object.entries(data).filter(([k, v]) => !HIDDEN.has(k) && !(k === 'report' && typeof v === 'string')),
  );
  return {
    title: skill.label,
    status: data.status,
    confidence: data.confidence?.level ?? data.confidence,
    summary: data.summary || decision.conclusion || '',
    analysis: decision.analysis || prose,
    gaps: data.missing_or_stale_inputs || [],
    metrics: skill.metrics
      .map(([label, path, format]) => ({ label, format, value: at(data, path) }))
      .filter((m) => m.value != null),
    details,
    generatedAt: new Date().toISOString(),
  };
}
