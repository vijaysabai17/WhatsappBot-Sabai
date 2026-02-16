import { detectExpense } from '../src/expenses/detector.js';

const tests = [
  // Should match - various expense types
  ['spent $50 on lunch', true],
  ['paid 200 for hosting', true],
  ['bought office supplies for $35', true],
  ['$150 domain renewal', true],
  ['$50 lunch', true],
  ['lunch $50', true],
  ['hosting renewal - $200', true],
  ['chai 20', true],
  ['petrol 500', true],
  ['rent 15000', true],
  ['groceries 1500', true],
  ['uber ride 250', true],
  ['movie tickets 400', true],
  ['team dinner 2500', true],
  ['bought shoes 3000', true],
  ['electricity bill 800', true],
  ['coffee 150', true],
  ['gym membership 2000', true],
  ['medicines 350', true],
  ['parking 100', true],
  ['snacks 80', true],
  ['1500 groceries', true],
  ['500 petrol', true],
  ['200 EUR office supplies', true],

  // Should NOT match
  ['hello how are you', false],
  ['42', false],
  ['https://google.com check this', false],
  ['good morning everyone', false],
  ['meeting at 3pm tomorrow', false],
  ['10 minutes left', false],
  ['5 people coming', false],
];

let pass = 0;
let fail = 0;

for (const [msg, shouldMatch] of tests) {
  const r = detectExpense(msg);
  const matched = r !== null;
  const ok = matched === shouldMatch;
  if (!ok) fail++;
  else pass++;

  const icon = ok ? 'PASS' : 'FAIL';
  const expect = shouldMatch ? 'MATCH' : 'SKIP ';
  const result = r ? `-> $${r.amount} ${r.currency} (${r.description})` : '-> null';
  console.log(`${icon} | ${expect} | ${msg.padEnd(40)} ${result}`);
}

console.log(`\n${pass} passed, ${fail} failed out of ${tests.length}`);
