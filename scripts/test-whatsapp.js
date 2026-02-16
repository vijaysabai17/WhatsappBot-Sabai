import dotenv from 'dotenv';
dotenv.config();

import { initWhatsApp, isConnected } from '../src/whatsapp/client.js';
import { listGroups, sendReportToGroup } from '../src/whatsapp/sender.js';

async function main() {
  console.log('Testing WhatsApp connection...');
  console.log('A QR code will appear below if this is first run. Scan it with WhatsApp.\n');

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

  console.log('\nConnected! Listing groups...\n');

  const groups = await listGroups();
  console.table(groups.map(g => ({ name: g.name, jid: g.jid, members: g.participants })));

  const groupJid = process.env.WHATSAPP_GROUP_JID;
  if (groupJid) {
    console.log(`\nSending test message to group: ${groupJid}`);
    await sendReportToGroup('🤖 Payment Report Bot is connected and working!');
    console.log('Test message sent successfully!');
  } else {
    console.log('\nNo WHATSAPP_GROUP_JID set in .env');
    console.log('Copy the JID of your target group from the table above and add it to .env');
  }

  console.log('\nWhatsApp test complete. Press Ctrl+C to exit.');
}

main().catch(err => {
  console.error('WhatsApp test failed:', err.message);
  process.exit(1);
});
