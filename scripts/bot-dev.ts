import { getTelegramBot } from "../src/lib/telegram/bot";

if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch {
    // .env may be absent if variables are provided by the environment
  }
}

async function main() {
  const bot = getTelegramBot();
  if (!bot) {
    console.error("TELEGRAM_BOT_TOKEN is not set in .env");
    process.exit(1);
  }

  await bot.api.deleteWebhook({ drop_pending_updates: false });
  await bot.start({
    onStart: (me) => {
      console.log(`Telegram bot started in polling mode: @${me.username}`);
    },
  });
}

main().catch((err) => {
  console.error("Bot startup error:", err);
  process.exit(1);
});
