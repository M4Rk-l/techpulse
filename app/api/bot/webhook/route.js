// Telegram sends every message for the bot to this address.
import { timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { callTelegram } from "@/lib/telegram";

export const maxDuration = 60; // seconds

const HELP = "Send /news to get the latest big tech news.";
const ok = () => new Response("OK");

function sameSecret(given, expected) {
  const a = Buffer.from(given || "");
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Marks the update as taken, in one statement, so a repeated copy is ignored.
// "Different from the last one", because Telegram's numbering can restart.
async function claimUpdate(updateId) {
  const { data, error } = await getSupabase()
    .from("bot_state")
    .update({ last_update_id: updateId })
    .eq("id", "me")
    .or(`last_update_id.is.null,last_update_id.neq.${updateId}`)
    .select("id");
  if (error) throw new Error(`claiming update: ${error.message}`);
  return data.length === 1;
}

async function answer(chatId) {
  try {
    await callTelegram("sendMessage", { chat_id: chatId, text: HELP });
  } catch (error) {
    console.error(`bot: ${error.message}`);
  }
}

export async function POST(request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const allowedUserId = process.env.TELEGRAM_ALLOWED_USER_ID;

  // 1. Is it really Telegram? With a key missing, nobody gets in.
  if (
    !secret ||
    !allowedUserId ||
    !process.env.TELEGRAM_BOT_TOKEN ||
    !sameSecret(request.headers.get("x-telegram-bot-api-secret-token"), secret)
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  const update = await request.json().catch(() => null);
  const message = update?.message;

  // 2. Is it the owner, writing text in a private chat? Others get nothing.
  // Still answer 200, or Telegram would keep sending the same message.
  if (
    typeof message?.text !== "string" ||
    message.chat?.type !== "private" ||
    String(message.from?.id) !== allowedUserId ||
    !Number.isSafeInteger(update.update_id)
  ) {
    return ok();
  }

  // 3. Has this message been handled already?
  try {
    if (!(await claimUpdate(update.update_id))) return ok();
  } catch (error) {
    console.error(`bot: ${error.message}`);
    return new Response("Try again", { status: 500 }); // Telegram will resend it
  }

  // Reply to Telegram right away, then do the work.
  after(() => answer(message.chat.id));
  return ok();
}
