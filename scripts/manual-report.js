import dotenv from 'dotenv';
dotenv.config();

import { initDb } from '../src/db/init.js';
import { initWhatsApp, isConnected } from '../src/whatsapp/client.js';
import { runReportCycle } from '../src/aggregator/index.js';

async function main() {
  console.log('Manual report trigger...\n');

  // Initialize DB
  await initDb();

  // Connect to WhatsApp
  console.log('Connecting to WhatsApp...');
  await initWhatsApp();

  // Wait for connection
  await new Promise((resolve) => {
    const check = setInterval(() => {
      if (isConnected()) {
        clearInterval(check);
        resolve();
      }
    }, 1000);
  });

  console.log('Connected! Running report cycle...\n');

  const result = await runReportCycle('manual');

  console.log('\n--- Result ---');
  console.log(`Income entries: ${result.income.length}`);
  console.log(`Expense entries: ${result.expenses.length}`);
  console.log(`Message sent: ${result.messageSent}`);
  if (result.sheetError) {
    console.log(`Sheet error: ${result.sheetError}`);
  }

  console.log('\nDone. Press Ctrl+C to exit.');
}

main().catch(err => {
  console.error('Manual report failed:', err.message);
  process.exit(1);
});
