// model_service_adapter.mjs · a COPY, not served and not wired (Sovereign 2026-12-15: «Prepara un adaptador en copia
// para un futuro servicio público con operaciones explícitas y limitadas, detrás de la frontera que ya use
// PreceptorOS»). The frontier the site already declares is https://api.preceptoros.org (worker/security_headers.js,
// connect-src). This adapter names the only operations a future public model service may offer, and fails closed
// today: no node is authorized, so every call answers NO_DATA with its cause and opens no connection.
//
// Operations (explicit and limited): card(id) reads a public model card; demo(id, version, input) asks an authorized
// node for one answer on one published task. Nothing else exists: no training, no telemetry, no rack, no wallet, no
// file, no shell. Results must carry the same contract as /models/catalog.json (id, version, task, eval_version,
// receipt) so Business and Community keep showing one truth.
export const FRONTIER = 'https://api.preceptoros.org/api/v1';
export const OPERATIONS = Object.freeze(['card', 'demo']);
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/, VERSION = /^[0-9A-Za-z._-]{1,40}$/;
export function createAdapter({ authorized = false, fetchImpl = null } = {}) {
  const refuse = (cause) => ({ status: 'NO_DATA', cause });
  return {
    operations: OPERATIONS,
    async call(op, args = {}) {
      if (!OPERATIONS.includes(op)) { return refuse('operation_not_offered'); }
      if (!ID.test(String(args.id || ''))) { return refuse('bad_model_id'); }
      if (op === 'demo' && !VERSION.test(String(args.version || ''))) { return refuse('bad_version'); }
      if (op === 'demo' && (typeof args.input !== 'string' || args.input.length > 512)) { return refuse('bad_input'); }
      if (!authorized || typeof fetchImpl !== 'function') { return refuse('no_authorized_public_node'); }
      const path = op === 'card' ? '/models/' + args.id : '/models/' + args.id + '/' + args.version + '/demo';
      const res = await fetchImpl(FRONTIER + path, op === 'card' ? { method: 'GET', credentials: 'omit' }
        : { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: args.input }) });
      if (!res || !res.ok) { return refuse('service_http_' + (res ? res.status : 'none')); }
      const body = await res.json();
      for (const k of ['id', 'version', 'task', 'eval_version', 'receipt']) { if (!body || !body[k]) { return refuse('contract_missing_' + k); } }
      return { status: 'OK', body };
    },
  };
}
