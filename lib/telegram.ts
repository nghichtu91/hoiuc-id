export async function sendTelegramMessage(
  chatId: string | number,
  message: string,
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN!;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: message }),
  });

  if (!res.ok) {
    console.error('[Telegram Error]', await res.json());
    return false;
  }

  return true;
}
