import { saveExpense, getExpensesByDate } from '../db/expenses.js';
import { format } from 'date-fns';

export function recordExpense({ wa_message_id, sender_jid, sender_name, amount, currency, description, original_message }) {
  const expenseDate = format(new Date(), 'yyyy-MM-dd');

  return saveExpense({
    wa_message_id,
    sender_jid,
    sender_name,
    amount,
    currency,
    description,
    original_message,
    expense_date: expenseDate,
  });
}

export function getExpensesForDate(dateStr) {
  return getExpensesByDate(dateStr);
}
