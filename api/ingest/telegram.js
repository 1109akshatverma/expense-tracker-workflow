import {
  checkRateLimit,
  dbDelete,
  dbGetJson,
  dbSetJson,
  resolveUserByToken
} from '../_lib/store.js';
import { getTodayIstIso, parseExpenseText } from '../_lib/parseExpense.js';

const MAX_PENDING_ITEMS = 200;

function formatInr(val) {
  const num = Number(val) || 0;
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

async function sendTelegramMessage(chatId, text) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true
      })
    });
  } catch {
    // Do not throw so Telegram always receives 200 OK
  }
}

async function resolveTelegramUser(chatId) {
  const link = await dbGetJson(`wf:tg:${chatId}`);
  if (!link || !link.username || !link.tokenHash) return null;
  const userTokenMeta = await dbGetJson(`wf:user-token:${link.username}`);
  if (!userTokenMeta || userTokenMeta.hash !== link.tokenHash) {
    // Token was revoked or regenerated in WealthFlow — clean up stale link
    await dbDelete(`wf:tg:${chatId}`);
    return null;
  }
  return { username: link.username, link, userTokenMeta };
}

async function connectChat(chatId, rawToken, fromName) {
  const cleanToken = String(rawToken || '').trim();
  if (!cleanToken) {
    await sendTelegramMessage(
      chatId,
      'Send your WealthFlow token like:\n/connect wf_your_token_here\n\nGenerate it inside WealthFlow → Automate.'
    );
    return;
  }

  const auth = await resolveUserByToken(cleanToken);
  if (!auth) {
    await sendTelegramMessage(
      chatId,
      'That token is invalid or revoked. Open WealthFlow → Automate → Generate Token and try again.'
    );
    return;
  }

  const { username, hash } = auth;
  const nowIso = new Date().toISOString();

  // If this user previously linked a different chat, remove the old mapping
  const prevLink = await dbGetJson(`wf:user-tg:${username}`);
  if (prevLink && prevLink.chatId && String(prevLink.chatId) !== String(chatId)) {
    await dbDelete(`wf:tg:${prevLink.chatId}`);
  }

  await dbSetJson(`wf:tg:${chatId}`, {
    username,
    tokenHash: hash,
    firstName: String(fromName || '').slice(0, 60),
    connectedAt: nowIso
  });
  await dbSetJson(`wf:user-tg:${username}`, {
    chatId: String(chatId),
    firstName: String(fromName || '').slice(0, 60),
    connectedAt: nowIso
  });

  await sendTelegramMessage(
    chatId,
    `Connected to WealthFlow (@${username})!\n\nJust send any expense message like:\n• Spent 450 on Swiggy\n• Petrol 1.2k yesterday\n• Auto 80\n\nEntries land in your Pending Review inbox first.`
  );
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Optional secret header check set via Telegram setWebhook secret_token
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (expectedSecret) {
    const providedSecret = String(req.headers['x-telegram-bot-api-secret-token'] || '');
    if (providedSecret !== expectedSecret) {
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }
  }

  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const message = update.message;
    if (!message || !message.chat || !message.chat.id) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const chatId = message.chat.id;
    const fromName = message.from?.first_name || message.from?.username || '';
    const text = String(message.text || '').trim();

    if (!text) {
      await sendTelegramMessage(
        chatId,
        'Please send a text message like "Spent 450 on Swiggy" (tip: use your keyboard mic for voice-to-text).'
      );
      return res.status(200).json({ ok: true });
    }

    // Handle /start (also supports deep-link "/start wf_...")
    if (/^\/start(@\w+)?(\s+.*)?$/i.test(text)) {
      const arg = text.replace(/^\/start(@\w+)?\s*/i, '').trim();
      if (arg && arg.startsWith('wf_')) {
        await connectChat(chatId, arg, fromName);
      } else {
        await sendTelegramMessage(
          chatId,
          'Welcome to WealthFlow Bot!\n\n1. Open WealthFlow → Automate → Generate Token\n2. Send: /connect <your-token>\n\nAfter that, text any expense (e.g. "Spent 450 on Swiggy") and it goes straight to your Pending Review inbox.'
        );
      }
      return res.status(200).json({ ok: true });
    }

    // Handle /connect <token>
    if (/^\/connect(@\w+)?(\s+.*)?$/i.test(text)) {
      const arg = text.replace(/^\/connect(@\w+)?\s*/i, '').trim();
      await connectChat(chatId, arg, fromName);
      return res.status(200).json({ ok: true });
    }

    // Handle /help
    if (/^\/help(@\w+)?$/i.test(text)) {
      await sendTelegramMessage(
        chatId,
        'Examples:\n• Spent 450 on Swiggy\n• Petrol 1.2k yesterday\n• Auto 80\n• Paid 1250 electricity bill\n\nCommands:\n/connect <token> — link your account\n/pending — view Pending Review items\n/status — check connection\n/disconnect — unlink this chat'
      );
      return res.status(200).json({ ok: true });
    }

    // Handle /disconnect
    if (/^\/disconnect(@\w+)?$/i.test(text)) {
      const existing = await dbGetJson(`wf:tg:${chatId}`);
      if (existing && existing.username) {
        await dbDelete(`wf:user-tg:${existing.username}`);
      }
      await dbDelete(`wf:tg:${chatId}`);
      await sendTelegramMessage(chatId, 'Disconnected from WealthFlow. Send /connect <token> anytime to reconnect.');
      return res.status(200).json({ ok: true });
    }

    // All remaining commands & expense messages require an active linked account
    const linked = await resolveTelegramUser(chatId);
    if (!linked) {
      await sendTelegramMessage(
        chatId,
        'Your Telegram chat is not connected to WealthFlow.\n\nOpen WealthFlow → Automate → Generate Token, then send:\n/connect <your-token>'
      );
      return res.status(200).json({ ok: true });
    }

    const { username, userTokenMeta } = linked;

    // Handle /status
    if (/^\/status(@\w+)?$/i.test(text)) {
      const pending = (await dbGetJson(`wf:pending:${username}`)) || [];
      const count = Array.isArray(pending) ? pending.length : 0;
      await sendTelegramMessage(
        chatId,
        `Connected to WealthFlow (@${username}).\nPending Review inbox: ${count} item${count === 1 ? '' : 's'}.`
      );
      return res.status(200).json({ ok: true });
    }

    // Handle /pending
    if (/^\/pending(@\w+)?$/i.test(text)) {
      const pending = (await dbGetJson(`wf:pending:${username}`)) || [];
      const list = Array.isArray(pending) ? pending : [];
      if (list.length === 0) {
        await sendTelegramMessage(chatId, 'Your Pending Review inbox is empty.');
      } else {
        const preview = list.slice(0, 5).map(
          (p, i) => `${i + 1}. ${p.title} — ${formatInr(p.amount)} (${p.category}, ${p.date})`
        );
        const more = list.length > 5 ? `\n…and ${list.length - 5} more in WealthFlow.` : '';
        await sendTelegramMessage(
          chatId,
          `Pending Review (${list.length}):\n${preview.join('\n')}${more}`
        );
      }
      return res.status(200).json({ ok: true });
    }

    // Ignore unknown slash commands
    if (text.startsWith('/')) {
      await sendTelegramMessage(chatId, 'Unknown command. Send /help for examples, or just text an expense like "450 Swiggy".');
      return res.status(200).json({ ok: true });
    }

    // Rate limit per chat (30/min)
    const rl = await checkRateLimit(`wf:rl:tg:${chatId}`, 30, 60);
    if (!rl.allowed) {
      await sendTelegramMessage(chatId, 'Too many messages right now. Please wait a minute and try again.');
      return res.status(200).json({ ok: true });
    }

    // Parse natural language expense using our shared parser
    const parsed = parseExpenseText(text);
    if (!parsed || !parsed.ok) {
      await sendTelegramMessage(
        chatId,
        parsed?.error || "I didn't catch an amount. Try: Spent 450 on Swiggy"
      );
      return res.status(200).json({ ok: true });
    }

    const pendingKey = `wf:pending:${username}`;
    const existing = (await dbGetJson(pendingKey)) || [];
    const list = Array.isArray(existing) ? existing : [];

    // 60-second duplicate guard
    const nowMs = Date.now();
    const isDuplicate = list.some(prev => {
      if (!prev || !prev.createdAt) return false;
      const ageMs = nowMs - Date.parse(prev.createdAt);
      if (ageMs < 0 || ageMs > 60_000) return false;
      return (
        Number(prev.amount) === Number(parsed.amount) &&
        String(prev.rawText || '').toLowerCase() === String(parsed.rawText || '').toLowerCase()
      );
    });

    if (isDuplicate) {
      await sendTelegramMessage(
        chatId,
        `Already saved ${formatInr(parsed.amount)} for ${parsed.title} in Pending Review.`
      );
      return res.status(200).json({ ok: true, duplicate: true });
    }

    const nowIso = new Date(nowMs).toISOString();
    const entry = {
      id: `p-${nowMs}-${Math.floor(Math.random() * 1000)}`,
      title: parsed.title,
      amount: parsed.amount,
      category: parsed.category,
      date: parsed.date,
      rawText: parsed.rawText,
      source: 'telegram',
      createdAt: nowIso
    };

    const nextList = [entry, ...list].slice(0, MAX_PENDING_ITEMS);
    await dbSetJson(pendingKey, nextList);
    await dbSetJson(`wf:user-token:${username}`, { ...userTokenMeta, lastUsedAt: nowIso });

    const dateNote = parsed.date === getTodayIstIso() ? '' : ` • ${parsed.date}`;
    await sendTelegramMessage(
      chatId,
      `Added ${formatInr(parsed.amount)} for ${parsed.title} (${parsed.category}${dateNote}) to Pending Review.\n${nextList.length} item${nextList.length === 1 ? '' : 's'} waiting for review.`
    );

    return res.status(200).json({ ok: true, item: entry });
  } catch {
    // Always return 200 to Telegram so webhook doesn't retry endlessly
    return res.status(200).json({ ok: true });
  }
}
