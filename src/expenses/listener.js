import config from '../config.js';
import logger from '../utils/logger.js';
import { detectExpense } from './detector.js';
import { recordExpense } from './store.js';
import { onMessage } from '../whatsapp/client.js';

export function startExpenseListener() {
  logger.info('Expense listener started. Watching for expense messages...');

  onMessage(async (msg, sock) => {
    // Only process messages from the target group
    if (msg.key.remoteJid !== config.WHATSAPP_GROUP_JID) return;

    // Skip bot's own messages
    if (msg.key.fromMe) return;

    // Extract text from message
    const text = msg.message?.conversation
      || msg.message?.extendedTextMessage?.text;

    if (!text) return;

    const detected = detectExpense(text);
    if (!detected) return;

    const senderJid = msg.key.participant || msg.key.remoteJid;
    const senderName = msg.pushName || 'Unknown';

    const saved = recordExpense({
      wa_message_id: msg.key.id,
      sender_jid: senderJid,
      sender_name: senderName,
      amount: detected.amount,
      currency: detected.currency,
      description: detected.description,
      original_message: text,
    });

    if (saved) {
      logger.info(`Expense recorded: ${senderName} - ${detected.currency} ${detected.amount} - ${detected.description}`);

      // React with ✅
      try {
        await sock.sendMessage(msg.key.remoteJid, {
          react: { text: '\u2705', key: msg.key },
        });
      } catch (err) {
        logger.error(`Failed to react to message: ${err.message}`);
      }
    } else {
      logger.debug(`Duplicate expense message ignored: ${msg.key.id}`);
    }
  });
}
