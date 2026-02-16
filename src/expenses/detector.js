const CURRENCY_SYMBOLS = {
  '$': 'USD',
  '\u20B9': 'INR',
  '\u20AC': 'EUR',
  '\u00A3': 'GBP',
};

const CURRENCY_CODES = ['USD', 'INR', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD', 'JPY', 'CNY'];
const SYMBOL_CHARS = '$\u20B9\u20AC\u00A3';

/**
 * Detects if a message contains an expense and extracts amount, currency, description.
 * Very permissive — catches ANY message that mentions a money amount alongside text.
 *
 * Examples that WILL match:
 *   "spent $50 on lunch"
 *   "chai 20"
 *   "$300 electricity bill"
 *   "groceries - 1500"
 *   "uber ₹250"
 *   "paid 200 for hosting"
 *   "bought shoes 3000"
 *   "rent 15000"
 *   "petrol 500"
 *   "movie tickets $40"
 *   "team dinner 2500"
 *
 * Examples that will NOT match:
 *   "hello everyone"          (no number)
 *   "42"                       (just a number, no description)
 *   "check https://link.com"  (contains URL)
 *   "meeting at 3pm"          (time, not money — too short number context)
 *
 * Returns { amount, currency, description } or null.
 */
export function detectExpense(text) {
  if (!text || typeof text !== 'string') return null;

  const trimmed = text.trim();

  // --- Hard filters to skip non-expense messages ---

  // Too short (single word)
  if (trimmed.split(/\s+/).length < 2) return null;

  // Just a number with no text
  if (/^[\d,.\s]+$/.test(trimmed)) return null;

  // Contains URL — likely a link share, not an expense
  if (/https?:\/\/|www\./i.test(trimmed)) return null;

  // Looks like a time reference (e.g., "meeting at 3pm", "call at 10:30")
  if (/\b\d{1,2}:\d{2}\b/.test(trimmed) && !hasMoneySignal(trimmed)) return null;

  // --- Try patterns in order: most specific first ---

  let result = null;

  result = result || tryKeywordWithAmount(trimmed);
  result = result || tryCurrencySymbolAmount(trimmed);
  result = result || tryAmountWithCurrencyCode(trimmed);
  result = result || tryAmountFirstThenText(trimmed);
  result = result || tryTextThenAmount(trimmed);

  if (result && result.amount > 0) {
    return {
      amount: result.amount,
      currency: result.currency || 'INR',
      description: cleanDescription(result.description),
    };
  }

  return null;
}

/**
 * Check if text has a money signal (currency symbol, spending word, etc.)
 */
function hasMoneySignal(text) {
  const symbolRegex = new RegExp(`[${SYMBOL_CHARS}]`);
  if (symbolRegex.test(text)) return true;
  if (/\b(spent|paid|bought|purchased|cost|expense|bill|rent|fare|fee|charge)\b/i.test(text)) return true;
  return false;
}

/**
 * Pattern 1: Spending keywords + amount
 * "spent 50 on lunch", "paid 200 for hosting", "bought shoes for 3000"
 * "spent $50 lunch", "paid ₹200 hosting"
 */
function tryKeywordWithAmount(text) {
  // keyword <amount> [on/for] <description>
  const m1 = text.match(
    new RegExp(`(?:spent|paid|bought|purchased|cost|expense[ds]?)\\s+([${SYMBOL_CHARS}]?\\s*\\d[\\d,]*\\.?\\d*)\\s*(?:on|for)?\\s+(.+)`, 'i')
  );
  if (m1) {
    const { amount, currency } = parseAmount(m1[1]);
    return { amount, currency, description: m1[2] };
  }

  // keyword <description> [for/at/@] <amount>
  const m2 = text.match(
    new RegExp(`(?:spent|paid|bought|purchased)\\s+(.+?)\\s+(?:for|at|@|=|:)\\s*([${SYMBOL_CHARS}]?\\s*\\d[\\d,]*\\.?\\d*)`, 'i')
  );
  if (m2) {
    const { amount, currency } = parseAmount(m2[2]);
    return { amount, currency, description: m2[1] };
  }

  // keyword <amount> (no preposition, just keyword + amount at end)
  const m3 = text.match(
    new RegExp(`(?:spent|paid|bought|purchased)\\s+([${SYMBOL_CHARS}]?\\s*\\d[\\d,]*\\.?\\d*)\\s*$`, 'i')
  );
  if (m3) {
    const { amount, currency } = parseAmount(m3[1]);
    const desc = text.replace(m3[0], '').trim() || 'expense';
    return { amount, currency, description: desc };
  }

  return null;
}

/**
 * Pattern 2: Currency symbol directly attached to amount
 * "$50 lunch", "₹1500 groceries", "€30 for coffee", "$200"
 */
function tryCurrencySymbolAmount(text) {
  const match = text.match(
    new RegExp(`([${SYMBOL_CHARS}])\\s*(\\d[\\d,]*\\.?\\d*)(?:\\s+(?:for|on)?\\s*(.*))?`, 'i')
  );
  if (match) {
    const currency = CURRENCY_SYMBOLS[match[1]] || 'INR';
    const amount = parseNumber(match[2]);
    let description = (match[3] || '').trim();

    // If description is empty, try to get text before the symbol
    if (!description) {
      const beforeSymbol = text.substring(0, text.indexOf(match[1])).trim();
      description = beforeSymbol || 'expense';
    }

    // Only match if there's either a description or explicit currency symbol
    if (description && description !== 'expense') {
      return { amount, currency, description };
    }
    // Even with just a symbol + amount, if the whole message is short, accept it
    if (text.trim().length < 30) {
      return { amount, currency, description: description || 'expense' };
    }
  }

  return null;
}

/**
 * Pattern 3: Amount + currency code
 * "200 USD groceries", "1500 INR rent", "50 EUR software"
 */
function tryAmountWithCurrencyCode(text) {
  const codePattern = CURRENCY_CODES.join('|');
  const match = text.match(
    new RegExp(`(\\d[\\d,]*\\.?\\d*)\\s+(${codePattern})\\s+(.+)`, 'i')
  );
  if (match) {
    return {
      amount: parseNumber(match[1]),
      currency: match[2].toUpperCase(),
      description: match[3],
    };
  }

  // description + amount + code: "groceries 200 USD"
  const match2 = text.match(
    new RegExp(`(.+?)\\s+(\\d[\\d,]*\\.?\\d*)\\s+(${codePattern})\\s*$`, 'i')
  );
  if (match2 && /[a-zA-Z]/.test(match2[1])) {
    return {
      amount: parseNumber(match2[2]),
      currency: match2[3].toUpperCase(),
      description: match2[1],
    };
  }

  return null;
}

/**
 * Pattern 4: Amount at the start, then text
 * "500 petrol", "1500 groceries", "50 coffee"
 */
function tryAmountFirstThenText(text) {
  const match = text.match(
    /^(\d[\d,]*\.?\d*)\s+(?:on\s+|for\s+)?(.+)$/i
  );
  if (match) {
    const desc = match[2].trim();
    // Must have at least 1 letter in description
    if (!/[a-zA-Z]/.test(desc)) return null;
    // Avoid matching things like "10 minutes" or "5 people"
    if (/^(minutes?|hours?|days?|people|persons?|times?|pm|am|kg|km|mb|gb)\b/i.test(desc)) return null;
    const amount = parseNumber(match[1]);
    return { amount, currency: 'INR', description: desc };
  }
  return null;
}

/**
 * Pattern 5: Text first, then amount at the end
 * "lunch 50", "groceries 1500", "uber ride 250", "rent - 15000", "movie tickets 400"
 */
function tryTextThenAmount(text) {
  const match = text.match(
    /^(.+?)[\s\-\u2013=:]+(\d[\d,]*\.?\d*)\s*$/i
  );
  if (match) {
    const desc = match[1].trim();
    // Must have at least 1 letter
    if (!/[a-zA-Z]/.test(desc)) return null;
    const amount = parseNumber(match[2]);
    return { amount, currency: 'INR', description: desc };
  }
  return null;
}

function parseAmount(str) {
  const cleaned = str.trim();
  let currency = 'INR';

  for (const [symbol, code] of Object.entries(CURRENCY_SYMBOLS)) {
    if (cleaned.includes(symbol)) {
      currency = code;
      break;
    }
  }

  const amount = parseNumber(cleaned);
  return { amount, currency };
}

function parseNumber(str) {
  const numStr = str.replace(/[^0-9.,]/g, '').replace(/,/g, '');
  return parseFloat(numStr) || 0;
}

function cleanDescription(desc) {
  return desc
    .trim()
    .replace(/[\s\-\u2013=:.!]+$/, '')  // Remove trailing dashes, dots, colons, etc.
    .substring(0, 200);
}
