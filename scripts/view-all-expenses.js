import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

(async () => {
  try {
    const SQL = await initSqlJs();
    const dbPath = path.join(__dirname, '../data/bot.db');

    if (!fs.existsSync(dbPath)) {
      console.log('❌ No database found');
      return;
    }

    const dbBuffer = fs.readFileSync(dbPath);
    const db = new SQL.Database(dbBuffer);

    const result = db.exec('SELECT id, sender_name, amount, currency, description, expense_date, created_at FROM expenses ORDER BY expense_date DESC, id DESC');

    if (result.length === 0 || result[0].values.length === 0) {
      console.log('📭 No expenses recorded yet');
      db.close();
      return;
    }

    console.log('='.repeat(80));
    console.log('💰 ALL RECORDED EXPENSES');
    console.log('='.repeat(80));
    console.log('');

    const rows = result[0].values;
    let total = 0;
    const byCurrency = {};

    rows.forEach((row, index) => {
      const [id, sender_name, amount, currency, description, expense_date, created_at] = row;
      total += amount;

      if (!byCurrency[currency]) {
        byCurrency[currency] = 0;
      }
      byCurrency[currency] += amount;

      console.log(`${index + 1}. ${expense_date}`);
      console.log(`   Person: ${sender_name}`);
      console.log(`   Amount: ${currency} ${amount.toFixed(2)}`);
      if (description) console.log(`   Description: ${description}`);
      console.log(`   Recorded: ${created_at}`);
      console.log('');
    });

    console.log('='.repeat(80));
    console.log('📊 TOTALS BY CURRENCY:');
    Object.entries(byCurrency).forEach(([curr, amt]) => {
      console.log(`   ${curr}: ${amt.toFixed(2)}`);
    });
    console.log(`📈 Number of Transactions: ${rows.length}`);
    console.log('='.repeat(80));

    db.close();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
