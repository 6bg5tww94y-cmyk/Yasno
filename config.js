// Публичные параметры проекта. Личный ключ администратора сюда не добавлять.
const scopePath = location.pathname.replace(/(index|admin)\.html$/, "");
let serverURL = "https://nqrqptjubtajwvufntkw.supabase.co",
  publishable = "sb_publishable_nJGRMvC_fv5C8zdXSk9wrw_1Ti472hq";
function configure(url, key) {
  const host = String(url).trim().replace(/\/$/, "");
  if (
    !/^https:\/\/[a-z0-9]{10,40}\.supabase\.co$/.test(host) ||
    !/^sb_publishable_[a-zA-Z0-9_-]{10,256}$/.test(key)
  )
    throw Error("config");
  if (host !== serverURL || key !== publishable) throw Error("config");
}
function packInvite(code) {
  return code;
}
function unpackInvite(content) {
  const code = content.trim();
  if (!/^[a-f0-9]{64}$/.test(code)) throw Error("config");
  return code;
}
async function api(action, token, body = {}) {
  if (!serverURL || !publishable) throw Error("config");
  const ctrl = new AbortController(),
    timeout = setTimeout(() => ctrl.abort(), 16000);
  try {
    const res = await fetch(serverURL + "/rest/v1/rpc/yasno_v3", {
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", apikey: publishable },
      body: JSON.stringify({ op: action, credential: token, payload: body }),
    });
    if (!res.ok) throw Error("http" + res.status);
    const result = await res.json();
    if (result.error)
      throw Error(result.error === "denied" ? "403" : result.error);
    return result;
  } finally {
    clearTimeout(timeout);
  }
}
