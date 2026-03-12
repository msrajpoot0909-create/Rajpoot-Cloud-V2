const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const TelegramBot = require('node-telegram-bot-api');
const pino = require("pino");

// 🛡️ CONFIGURATION
const token = '8782848450:AAGua2RqJWp-OI4WlPuYVKpRjZwUqZPawWk'; 
const myTelegramID = 8281342450; // Aapki asli ID
const adminPass = "RANA_RAJPOOT100@";
const adminNumber = "03266577367";
const adminName = "N.RAJPOOT";

const bot = new TelegramBot(token, {polling: true});

// 📋 DATABASE (Memory mein)
let allowedUsers = [myTelegramID]; 
let adminSession = {}; // Password verify karne ke liye

const line = "╼━━━━━━━◥◣◆◢◤━━━━━━━╾";

// --- START COMMAND ---
bot.onText(/\/start/, (msg) => {
    const isAllowed = allowedUsers.includes(msg.from.id);
    const welcomeMsg = `
${line}
      ⚡ *${adminName} CONTROL CENTER* ⚡
${line}
👤 *User:* ${msg.from.first_name}
🆔 *ID:* \`${msg.from.id}\`
💎 *Status:* ${isAllowed ? "AUTHORIZED ✅" : "UNAUTHORIZED ❌"}

*--- MAIN MENU ---*
🚀 /pair [number] - Link WhatsApp
👑 /admin - Admin Login (For Master Only)
📞 /support - Contact Admin

${line}`;
    bot.sendMessage(msg.chat.id, welcomeMsg, { parse_mode: 'Markdown' });
});

// --- ADMIN LOGIN & PASSWORD SYSTEM ---
bot.onText(/\/admin/, (msg) => {
    if (msg.from.id !== myTelegramID) {
        return bot.sendMessage(msg.chat.id, "🚫 *ACCESS DENIED!* Only the Master can access the Admin Panel.");
    }
    adminSession[msg.from.id] = "AWAITING_PASSWORD";
    bot.sendMessage(msg.chat.id, "🛡️ *ENTER ADMIN PASSWORD:*");
});

// --- PASSWORD & ADD MEMBER LOGIC ---
bot.on('message', (msg) => {
    const userId = msg.from.id;
    const text = msg.text;

    // Password Check
    if (adminSession[userId] === "AWAITING_PASSWORD") {
        if (text === adminPass) {
            adminSession[userId] = "LOGGED_IN";
            bot.sendMessage(userId, `✅ *ACCESS GRANTED MASTER RAJPOOT*\n\nAb aap kisi bhi member ki ID bhej sakte hain usay approve karne ke liye.\n\n*Example:* Just send the ID number.`);
        } else {
            adminSession[userId] = null;
            bot.sendMessage(userId, "❌ *WRONG PASSWORD!* Login aborted.");
        }
        return;
    }

    // Adding Member after Login
    if (adminSession[userId] === "LOGGED_IN" && !text.startsWith('/')) {
        const newId = parseInt(text);
        if (!isNaN(newId)) {
            allowedUsers.push(newId);
            bot.sendMessage(userId, `👤 *USER AUTHORIZED*\nID: \`${newId}\` has been added to the whitelist.`);
        } else {
            bot.sendMessage(userId, "⚠️ Please send a valid numeric Chat ID.");
        }
    }
});

// --- PAIRING WITH WHITELIST CHECK ---
bot.onText(/\/pair (.+)/, async (msg, match) => {
    const userId = msg.from.id;

    if (!allowedUsers.includes(userId)) {
        return bot.sendMessage(msg.chat.id, `❌ *YOU ARE NOT A PREMIUM USER*\n\nTo get the premium access contact Admin:\n👤 *${adminName}*\n📞 *${adminNumber}*`, {parse_mode: 'Markdown'});
    }

    const phoneNumber = match[1].replace(/[^0-9]/g, '');
    bot.sendMessage(msg.chat.id, "🔄 *INITIALIZING BYPASS ENGINE...*");

    const { state, saveCreds } = await useMultiFileAuthState(`session_${userId}`);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: "silent" }),
        browser: ["Ubuntu", "Chrome", "20.0.04"]
    });

    try {
        let code = await sock.requestPairingCode(phoneNumber);
        bot.sendMessage(msg.chat.id, `🔓 *BYPASS SUCCESSFUL*\n\n🔢 CODE: \`${code}\`\n\nEnter this in WhatsApp Linked Devices.`, {parse_mode: 'Markdown'});
    } catch (e) {
        bot.sendMessage(msg.chat.id, "❌ *ERROR:* Connection failed.");
    }
    sock.ev.on("creds.update", saveCreds);
});