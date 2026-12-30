// Turns stories into the message text. Plain text, so nothing needs escaping.
const TELEGRAM_LIMIT = 4096; // characters in one Telegram message

export const NOTHING_BIG = "Nothing big since your last request.";

export function formatReply(stories, header = "") {
  if (stories.length === 0) return NOTHING_BIG;

  let text = header;
  stories.forEach((story, i) => {
    const lines = [`${i + 1}. ${story.title.slice(0, 200)}`];
    if (story.summary) lines.push(story.summary.slice(0, 400));
    lines.push(story.url);

    const block = (text ? "\n\n" : "") + lines.join("\n");
    // A story that does not fit is left out whole, never cut in half.
    if (text.length + block.length <= TELEGRAM_LIMIT) text += block;
  });
  return text;
}
