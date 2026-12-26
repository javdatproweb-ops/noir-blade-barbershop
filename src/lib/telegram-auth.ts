import crypto from "crypto";

export interface TelegramInitUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

/**
 * Проверка подлинности Telegram Mini App initData (HMAC-SHA256).
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyTelegramInitData(
  initData: string,
  botToken = process.env.TELEGRAM_BOT_TOKEN
): { valid: boolean; user?: TelegramInitUser; error?: string } {
  if (!initData || !botToken) {
    return { valid: false, error: "Missing initData or bot token" };
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return { valid: false, error: "Missing hash" };
    params.delete("hash");

    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");

    const secretKey = crypto
      .createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();

    const calculatedHash = crypto
      .createHmac("sha256", secretKey)
      .update(dataCheckString)
      .digest("hex");

    const hashBuf = Buffer.from(hash, "hex");
    const calcBuf = Buffer.from(calculatedHash, "hex");
    if (hashBuf.length !== calcBuf.length || !crypto.timingSafeEqual(hashBuf, calcBuf)) {
      return { valid: false, error: "Invalid signature" };
    }

    const userRaw = params.get("user");
    const user = userRaw ? (JSON.parse(userRaw) as TelegramInitUser) : undefined;
    return { valid: true, user };
  } catch {
    return { valid: false, error: "Malformed initData" };
  }
}
