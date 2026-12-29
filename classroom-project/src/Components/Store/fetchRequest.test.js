import { afterEach, expect, test, vi } from "vitest";
import { fetchWithAuth } from "./fetchRequest";

afterEach(() => vi.unstubAllGlobals());

test("concurrent requests share a refresh and retry with credentials", async () => {
  let count = 0;
  let refreshed = false;
  vi.stubGlobal("fetch", vi.fn(async (url, options) => {
    expect(options.credentials).toBe("include");
    expect(options.headers.get("X-SkillBites")).toBe("1");
    if (url.endsWith("/refresh")) {
      count++;
      await Promise.resolve();
      refreshed = true;
      return Response.json({ success: true });
    }
    return new Response(null, { status: refreshed ? 200 : 401 });
  }));
  const responses = await Promise.all(["/profile", "/myOrders"].map(path => fetchWithAuth(path)));
  expect(responses.map(r => r.status)).toEqual([200, 200]);
  expect(count).toBe(1);
});

test("a denied refresh never repeats a mutation or refreshes login", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: false }, { status: 401 })));
  await fetchWithAuth("/Login", { method: "POST" });
  expect(fetch).toHaveBeenCalledTimes(1);
  await fetchWithAuth("/profile/edit", { method: "PUT" });
  expect(fetch).toHaveBeenCalledTimes(3);
});
