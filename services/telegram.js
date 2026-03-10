const https = require('https');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.TELEGRAM_ADMIN_CHAT_ID;

async function sendTelegram(message) {
  if (!BOT_TOKEN || !ADMIN_CHAT_ID) {
    console.log('⚠️ Telegram sozlanmagan, xabar yuborilmadi');
    return;
  }

  const body = JSON.stringify({
    chat_id: ADMIN_CHAT_ID,
    text: message,
    parse_mode: 'HTML'
  });

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.telegram.org',
      path: `/bot${BOT_TOKEN}/sendMessage`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const parsed = JSON.parse(data);
        if (parsed.ok) {
          console.log('✅ Telegram xabar yuborildi');
          resolve(parsed);
        } else {
          console.error('❌ Telegram xato:', parsed.description);
          reject(new Error(parsed.description));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function notifyNewComplaint(complaint) {
  const statusEmoji = {
    "Yo'l muammosi": '🛣️',
    'Chiroq': '💡',
    'Axlat': '🗑️',
    'Suv': '💧',
    "Bog'-park": '🌳',
    'Boshqa': '📌'
  };

  const emoji = statusEmoji[complaint.category] || '📌';

  const message = `
🆕 <b>Yangi murojaat keldi!</b>

${emoji} <b>Muammo:</b> ${complaint.title}
📂 <b>Toifa:</b> ${complaint.category}
📍 <b>Joylashuv:</b> ${complaint.location}
👤 <b>Fuqaro:</b> ${complaint.name}
📝 <b>Tavsif:</b> ${complaint.description}
📅 <b>Sana:</b> ${new Date().toLocaleString('uz-UZ')}

⏳ <b>Status:</b> Yangi
  `.trim();

  return sendTelegram(message);
}

module.exports = { sendTelegram, notifyNewComplaint };
