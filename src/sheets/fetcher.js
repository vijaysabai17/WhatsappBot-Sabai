import { getSheetsClient } from './auth.js';
import config from '../config.js';
import logger from '../utils/logger.js';
import { format } from 'date-fns';

const VALID_PLATFORMS = ['fiverr', 'upwork', 'dribbble', 'teachable', 'shopify'];

export async function fetchPaymentsForDate(targetDate) {
  const sheets = getSheetsClient();
  const dateStr = format(targetDate, 'yyyy-MM-dd');

  logger.info(`Fetching payments from Google Sheet for date: ${dateStr}`);

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.GOOGLE_SHEET_ID,
    range: 'Sheet1!A:F',
  });

  const rows = response.data.values || [];
  if (rows.length <= 1) {
    logger.info('Sheet is empty or has only headers');
    return [];
  }

  const payments = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 4) continue;

    const [date, platform, name, amount, currency, notes] = row;

    if (!date || date.trim() !== dateStr) continue;

    const platformLower = (platform || '').trim().toLowerCase();
    if (!VALID_PLATFORMS.includes(platformLower)) {
      logger.warn(`Row ${i + 1}: Unknown platform "${platform}", skipping`);
      continue;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      logger.warn(`Row ${i + 1}: Invalid amount "${amount}", skipping`);
      continue;
    }

    payments.push({
      date: date.trim(),
      platform: platformLower,
      name: (name || 'Unknown').trim(),
      amount: parsedAmount,
      currency: (currency || 'USD').trim().toUpperCase(),
      notes: (notes || '').trim(),
      rowNumber: i + 1,
    });
  }

  logger.info(`Found ${payments.length} payments for ${dateStr}`);
  return payments;
}
