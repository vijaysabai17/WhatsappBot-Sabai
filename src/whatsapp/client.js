import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from 'baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import path from 'path';
import { fileURLToPath } from 'url';
import qrcode from 'qrcode-terminal';
import logger from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.resolve(__dirname, '../../auth_info_baileys');

let sock = null;
let connectionReady = false;
let messageHandler = null;

export function isConnected() {
  return connectionReady;
}

export function onMessage(handler) {
  messageHandler = handler;
}

export async function initWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })),
    },
    // QR handled manually via connection.update event
    logger: pino({ level: 'silent' }),
    generateHighQualityLinkPreview: false,
    markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      logger.info('Scan this QR code with WhatsApp (Linked Devices → Link a Device):');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      connectionReady = false;
      const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;

      if (reason === DisconnectReason.loggedOut) {
        logger.error('WhatsApp logged out. Delete auth_info_baileys/ folder and restart to re-scan QR.');
      } else {
        logger.warn(`WhatsApp disconnected (reason: ${reason}). Reconnecting in 5s...`);
        setTimeout(() => initWhatsApp(), 5000);
      }
    }

    if (connection === 'open') {
      connectionReady = true;
      logger.info('WhatsApp connection established.');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    if (messageHandler) {
      for (const msg of messages) {
        try {
          await messageHandler(msg, sock);
        } catch (err) {
          logger.error(`Error handling message: ${err.message}`);
        }
      }
    }
  });

  return sock;
}

export function getSocket() {
  if (!sock) throw new Error('WhatsApp not initialized. Call initWhatsApp() first.');
  return sock;
}
