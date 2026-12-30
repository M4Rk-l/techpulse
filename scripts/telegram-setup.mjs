// Connects your bot to Telegram. Never prints the token.
//
//   npm run telegram -- id                 shows your user ID (before the webhook)
//   npm run telegram -- webhook <address>  tells Telegram where to send messages
//   npm run telegram -- info               shows the current webhook state
//   npm run telegram -- commands           adds /news to the bot's menu
import { callTelegram } from "../lib/telegram.js";

const [command, address] = process.argv.slice(2);

async function showId() {
  const updates = await callTelegram("getUpdates", { allowed_updates: ["message"] });
  const people = new Map();
  for (const { message } of updates) {
    if (message?.chat?.type === "private") people.set(message.from.id, message.from.first_name);
  }
  if (people.size === 0) {
    console.log("No messages found. Send /start to your bot in Telegram, then run this again.");
  }
  for (const [id, name] of people) {
    console.log(`${name}: TELEGRAM_ALLOWED_USER_ID=${id}`);
  }
}

async function setWebhook() {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !/^[A-Za-z0-9_-]{32,256}$/.test(secret)) {
    throw new Error("TELEGRAM_WEBHOOK_SECRET must be 32 to 256 letters, digits, _ or -");
  }
  if (!address?.startsWith("https://")) throw new Error("give your site address, starting with https://");

  const url = `${new URL(address).origin}/api/bot/webhook`;
  await callTelegram("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message"],
    drop_pending_updates: true,
  });
  console.log(`Webhook set to ${url}`);
}

async function showInfo() {
  const info = await callTelegram("getWebhookInfo");
  console.log("Webhook address:", info.url || "(not set)");
  console.log("Messages waiting:", info.pending_update_count);
  console.log("Last delivery error:", info.last_error_message || "none");
}

async function setMenu() {
  await callTelegram("setMyCommands", {
    commands: [{ command: "news", description: "The latest big tech news" }],
  });
  console.log("Menu set: /news");
}

const commands = { id: showId, webhook: setWebhook, info: showInfo, commands: setMenu };

try {
  if (!commands[command]) throw new Error("use: id, webhook <address>, info or commands");
  await commands[command]();
} catch (error) {
  console.error(error.message);
  if (command === "id" && error.message.includes("409")) {
    console.error("A webhook is already set, so the ID cannot be read this way.");
  }
  process.exitCode = 1;
}
