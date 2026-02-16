import { getDb, saveDb } from './init.js';

export function saveExpense(expense) {
  const db = getDb();
  try {
    db.run(
      `INSERT OR IGNORE INTO expenses
        (wa_message_id, sender_jid, sender_name, amount, currency, description, original_message, expense_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        expense.wa_message_id,
        expense.sender_jid,
        expense.sender_name,
        expense.amount,
        expense.currency,
        expense.description,
        expense.original_message,
        expense.expense_date,
      ]
    );
    const changes = db.getRowsModified();
    if (changes > 0) saveDb();
    return changes > 0;
  } catch (err) {
    // UNIQUE constraint = duplicate, not a real error
    if (err.message.includes('UNIQUE')) return false;
    throw err;
  }
}

export function getExpensesByDate(dateStr) {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT * FROM expenses WHERE expense_date = ? ORDER BY created_at ASC`
  );
  stmt.bind([dateStr]);

  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function getTotalExpensesByDate(dateStr) {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE expense_date = ?`
  );
  stmt.bind([dateStr]);
  stmt.step();
  const row = stmt.getAsObject();
  stmt.free();
  return row.total;
}

export function logRun({ triggerType, incomeCount, expenseCount, messageSent, errorMessage }) {
  const db = getDb();
  db.run(
    `INSERT INTO run_logs (trigger_type, income_count, expense_count, message_sent, error_message)
    VALUES (?, ?, ?, ?, ?)`,
    [triggerType, incomeCount, expenseCount, messageSent ? 1 : 0, errorMessage || null]
  );
  saveDb();
}
