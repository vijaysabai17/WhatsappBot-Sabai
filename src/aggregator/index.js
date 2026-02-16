import { fetchPaymentsForDate } from '../sheets/fetcher.js';
import { getExpensesByDate } from '../db/expenses.js';
import { logRun } from '../db/expenses.js';
import { formatReport } from '../formatter/index.js';
import { sendReportToGroup } from '../whatsapp/sender.js';
import logger from '../utils/logger.js';
import { subDays, format } from 'date-fns';

export async function runReportCycle(triggerType = 'manual') {
  const startTime = Date.now();
  logger.info(`=== Report cycle starting (${triggerType}) ===`);

  // Report covers yesterday's data
  const yesterday = subDays(new Date(), 1);
  const dateStr = format(yesterday, 'yyyy-MM-dd');

  let income = [];
  let expenses = [];
  let sheetError = null;

  // Fetch income from Google Sheet
  try {
    income = await fetchPaymentsForDate(yesterday);
    logger.info(`Fetched ${income.length} income entries from sheet`);
  } catch (err) {
    sheetError = err.message;
    logger.error(`Failed to fetch Google Sheet: ${err.message}`);
  }

  // Fetch expenses from SQLite
  try {
    expenses = getExpensesByDate(dateStr);
    logger.info(`Found ${expenses.length} expenses from group chat`);
  } catch (err) {
    logger.error(`Failed to fetch expenses: ${err.message}`);
  }

  // Build the report
  const report = formatReport({
    income,
    expenses,
    reportDate: yesterday,
    sheetError,
    duration: Date.now() - startTime,
  });

  // Send to WhatsApp
  let messageSent = false;
  try {
    await sendReportToGroup(report);
    messageSent = true;
    logger.info('Report sent to WhatsApp group');
  } catch (err) {
    logger.error(`Failed to send report: ${err.message}`);
  }

  // Log the run
  logRun({
    triggerType,
    incomeCount: income.length,
    expenseCount: expenses.length,
    messageSent,
    errorMessage: sheetError,
  });

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  logger.info(`=== Report cycle complete in ${duration}s | Income: ${income.length} | Expenses: ${expenses.length} | Sent: ${messageSent} ===`);

  return { income, expenses, messageSent, sheetError };
}
