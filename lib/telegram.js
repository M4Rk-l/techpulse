// Calls the Telegram Bot API. The token is part of the address, so the address
// must never be logged.
export async function callTelegram(method, body = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");

  let data;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    data = await res.json();
  } catch {
    throw new Error(`telegram ${method}: request failed`);
  }

  if (!data.ok) throw new Error(`telegram ${method} failed (${data.error_code})`);
  return data.result;
}
