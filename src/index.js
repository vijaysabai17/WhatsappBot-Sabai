import config from './config.js';
import { initDb, closeDb } from './db/init.js';
import { initWhatsApp } from './whatsapp/client.js';
import { startExpenseListener } from './expenses/listener.js';
import { startScheduler } from './scheduler/index.js';
import logger from './utils/logger.js';

async function main() {
  logger.info('=== Payment Report Bot Starting ===');

  // 1. Initialize database
  logger.info('Initializing database...');
  await initDb();
  logger.info('Database ready.');

  // 2. Connect to WhatsApp
  logger.info('Connecting to WhatsApp...');
  await initWhatsApp();

  // 3. Start expense listener (watches group messages)
  startExpenseListener();

  // 4. Start the daily report scheduler
  startScheduler();

  logger.info('Bot is running.');
  logger.info(`Schedule: ${config.CRON_SCHEDULE} (${config.TIMEZONE})`);
  logger.info(`Group: ${config.WHATSAPP_GROUP_JID}`);
  logger.info('Listening for expense messages in group chat...');
}

main().catch(err => {
  logger.error(`Fatal startup error: ${err.message}`, { stack: err.stack });
  process.exit(1);
});

process.on('SIGINT', () => {
  logger.info('Shutting down...');
  closeDb();
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Shutting down (SIGTERM)...');
  closeDb();
  process.exit(0);
});
