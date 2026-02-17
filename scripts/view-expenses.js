import { getDb } from '../src/db/init.js';
import { initDb } from '../src/db/init.js';
import { format, subDays } from 'date-fns';

async function viewExpenses() {
  // Initialize database
  await initDb();

  // Get yesterday's date
  const yesterday = subDays(new Date(), 1);
  const dateStr = format(yesterday, 'yyyy-MM-dd');

  console.log(`\n📊 Expenses for ${dateStr}:\n`);
  console.log('=' .repeat(60));

  const db = getDb();
  const stmt = db.prepare(`
    SELECT * FROM expenses
    WHERE expense_date = ?
    ORDER BY created_at ASC
  `);
  stmt.bind([dateStr]);

  const expenses = [];
  while (stmt.step()) {
    expenses.push(stmt.getAsObject());
  }
  stmt.free();

  if (expenses.length === 0) {
    console.log('No expenses recorded for this date.');
  } else {
    let total = 0;
    expenses.forEach((exp, index) => {
      console.log(`${index + 1}. ${exp.sender_name} - ${exp.currency} ${exp.amount.toFixed(2)} - ${exp.description}`);
      console.log(`   Time: ${exp.created_at}`);
      console.log('');
      total += exp.amount;
    });
    console.log('=' .repeat(60));
    console.log(`Total: ${expenses[0].currency} ${total.toFixed(2)}`);
  }

  console.log('\n');
  process.exit(0);
}

viewExpenses().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
