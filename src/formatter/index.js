import { format } from 'date-fns';

const PLATFORM_EMOJI = {
  fiverr: '\uD83C\uDFAF',
  upwork: '\uD83D\uDCBC',
  dribbble: '\uD83C\uDFC0',
  teachable: '\uD83D\uDCDA',
  shopify: '\uD83D\uDED2',
};

export function formatReport({ income, expenses, reportDate, sheetError, duration }) {
  const dateStr = format(reportDate, 'EEEE, dd MMM yyyy');
  const shortDate = format(reportDate, 'dd MMM');

  let msg = '';
  msg += `*Daily Report \u2014 ${dateStr}*\n`;
  msg += '\u2550'.repeat(30) + '\n\n';

  // === INCOME SECTION ===
  msg += '\uD83D\uDCB0 *INCOME*\n';
  msg += '\u2500'.repeat(30) + '\n\n';

  if (income.length === 0 && !sheetError) {
    msg += `_No income recorded for ${shortDate}_\n\n`;
  } else if (sheetError) {
    msg += `\u26A0\uFE0F _Failed to fetch sheet: ${sheetError}_\n\n`;
  } else {
    // Group by platform
    const byPlatform = {};
    for (const tx of income) {
      const key = tx.platform;
      if (!byPlatform[key]) byPlatform[key] = [];
      byPlatform[key].push(tx);
    }

    let totalIncome = 0;

    for (const [platform, txns] of Object.entries(byPlatform)) {
      const emoji = PLATFORM_EMOJI[platform] || '\uD83D\uDCB0';
      const platformName = platform.charAt(0).toUpperCase() + platform.slice(1);
      const count = txns.length;
      const subtotal = txns.reduce((sum, t) => sum + t.amount, 0);
      totalIncome += subtotal;

      msg += `${emoji} *${platformName}* (${count} transaction${count > 1 ? 's' : ''})\n`;

      for (const tx of txns) {
        const note = tx.notes ? ` \u2013 ${tx.notes}` : '';
        msg += `  \u2022 ${tx.name} \u2013 $${tx.amount.toFixed(2)} ${tx.currency}${note}\n`;
      }

      msg += `  _Subtotal: $${subtotal.toFixed(2)}_\n\n`;
    }

    msg += `*Total Income: $${totalIncome.toFixed(2)}*\n\n`;
  }

  // === EXPENSES SECTION ===
  msg += '\u2500'.repeat(30) + '\n';
  msg += `\uD83D\uDCE4 *EXPENSES* (${shortDate})\n`;
  msg += '\u2500'.repeat(30) + '\n\n';

  if (expenses.length === 0) {
    msg += `_No expenses recorded for ${shortDate}_\n\n`;
  } else {
    let totalExpenses = 0;

    for (const exp of expenses) {
      totalExpenses += exp.amount;
      msg += `  \u2022 ${exp.sender_name} \u2013 $${exp.amount.toFixed(2)} ${exp.currency} \u2013 ${exp.description}\n`;
    }

    msg += `\n*Total Expenses: $${totalExpenses.toFixed(2)}*\n\n`;
  }

  // === SUMMARY ===
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const net = totalIncome - totalExpenses;
  const netSign = net >= 0 ? '+' : '';

  msg += '\u2550'.repeat(30) + '\n';
  msg += '\uD83D\uDCCA *SUMMARY*\n';
  msg += `  Income:    +$${totalIncome.toFixed(2)}\n`;
  msg += `  Expenses:  -$${totalExpenses.toFixed(2)}\n`;
  msg += `  *Net:      ${netSign}$${net.toFixed(2)}*\n`;
  msg += '\u2550'.repeat(30) + '\n\n';

  msg += `_Source: Google Sheet + Group Chat_`;

  return msg;
}
