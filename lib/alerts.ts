import "server-only";

/**
 * Sends the developer a Telegram message. Used for master-key sign-ins. Needs
 * TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID; without them it does nothing.
 */
export async function telegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    // An alert failing must never block sign-in.
  }
}
