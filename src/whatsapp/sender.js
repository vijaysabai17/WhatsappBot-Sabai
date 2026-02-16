import { getSocket, isConnected } from './client.js';
import config from '../config.js';
import logger from '../utils/logger.js';

export async function sendReportToGroup(formattedMessage) {
  if (!isConnected()) {
    throw new Error('WhatsApp not connected. Cannot send message.');
  }

  const sock = getSocket();
  const groupJid = config.WHATSAPP_GROUP_JID;

  if (!groupJid || !groupJid.endsWith('@g.us')) {
    throw new Error(`Invalid group JID: ${groupJid}. Must end with @g.us`);
  }

  await sock.sendMessage(groupJid, { text: formattedMessage });
  logger.info(`Report sent to WhatsApp group ${groupJid}`);
}

export async function reactToMessage(msgKey) {
  if (!isConnected()) return;

  const sock = getSocket();
  await sock.sendMessage(msgKey.remoteJid, {
    react: { text: '\u2705', key: msgKey },
  });
}

export async function listGroups() {
  const sock = getSocket();
  const groups = await sock.groupFetchAllParticipating();
  return Object.entries(groups).map(([jid, meta]) => ({
    jid,
    name: meta.subject,
    participants: meta.participants.length,
  }));
}
