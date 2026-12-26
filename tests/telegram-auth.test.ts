import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { verifyTelegramInitData } from "@/lib/telegram-auth";

describe("verifyTelegramInitData", () => {
  const botToken = "123456:TEST-TOKEN";

  function buildSignedInitData(userObj: object): string {
    const params = new URLSearchParams();
    params.set("auth_date", "1700000000");
    params.set("user", JSON.stringify(userObj));
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");
    const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
    const hash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
    params.set("hash", hash);
    return params.toString();
  }

  it("принимает валидную подпись HMAC-SHA256", () => {
    const initData = buildSignedInitData({ id: 42, first_name: "Азиз" });
    const result = verifyTelegramInitData(initData, botToken);
    expect(result.valid).toBe(true);
    expect(result.user?.id).toBe(42);
    expect(result.user?.first_name).toBe("Азиз");
  });

  it("отклоняет подделанный initData", () => {
    const initData = buildSignedInitData({ id: 42, first_name: "Азиз" });
    const params = new URLSearchParams(initData);
    params.set("user", JSON.stringify({ id: 42, first_name: "Хакер" }));
    const result = verifyTelegramInitData(params.toString(), botToken);
    expect(result.valid).toBe(false);
  });
});
