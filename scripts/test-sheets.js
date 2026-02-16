import dotenv from 'dotenv';
dotenv.config();

import { fetchPaymentsForDate } from '../src/sheets/fetcher.js';
import { subDays } from 'date-fns';

async function main() {
  console.log('Testing Google Sheets connection...\n');

  const yesterday = subDays(new Date(), 1);
  const today = new Date();

  console.log(`Fetching payments for yesterday...`);
  const yesterdayPayments = await fetchPaymentsForDate(yesterday);
  console.log(`Found ${yesterdayPayments.length} payments for yesterday:`);
  console.table(yesterdayPayments);

  console.log(`\nFetching payments for today...`);
  const todayPayments = await fetchPaymentsForDate(today);
  console.log(`Found ${todayPayments.length} payments for today:`);
  console.table(todayPayments);

  console.log('\nGoogle Sheets connection successful!');
}

main().catch(err => {
  console.error('Google Sheets test failed:', err.message);
  process.exit(1);
});
