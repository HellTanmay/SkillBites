const base = process.env.REACT_APP_API_URL || "";
let refreshing;
const publicPaths = new Set([
  "/login",
  "/signup",
  "/verifyemail",
  "/resend-otp",
  "/logout",
  "/contact",
]);

function request(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("X-SkillBites", "1");
  return fetch(base + path, { ...options, headers, credentials: "include" });
}

async function renew() {
  const response = await request("/refresh", { method: "POST" });
  if (response.status === 401) return false;
  if (!response.ok || !(await response.json()).success)
    throw new Error("Session refresh failed");
  return true;
}

export async function fetchWithAuth(path, options = {}) {
  let response = await request(path, options);
  if (
    options.signal?.aborted ||
    response.status !== 401 ||
    publicPaths.has(path.toLowerCase())
  )
    return response;
  if (!refreshing) {
    const pending = navigator.locks
      ? navigator.locks.request("skillbites-session", renew)
      : renew();
    refreshing = pending.finally(() => {
      refreshing = null;
    });
  }
  const renewed = await refreshing;
  if (options.signal?.aborted) return response;
  if (renewed) response = await request(path, options);
  if (response.status === 401)
    window.dispatchEvent(new Event("session-expired"));
  return response;
}
