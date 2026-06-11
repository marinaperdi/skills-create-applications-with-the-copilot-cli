#!/usr/bin/env node

// Node.js CLI Calculator
// Supported operations:
// - addition
// - subtraction
// - multiplication
// - division
// - modulo
// - exponentiation (power)
// - square root

const args = process.argv.slice(2);

function showHelp() {
  console.log(`Usage:
  node src/calculator.js add 2 3        # addition (5)
  node src/calculator.js subtract 5 2   # subtraction (3)
  node src/calculator.js multiply 3 4   # multiplication (12)
  node src/calculator.js divide 8 2     # division (4)
  node src/calculator.js mod 10 3       # modulo (1)
  node src/calculator.js pow 2 8        # exponentiation (256)
  node src/calculator.js sqrt 9         # square root (3)
  node src/calculator.js "2+3*4"       # evaluate simple expression

Supported operations: addition, subtraction, multiplication, division, modulo, power, square root
`);
}

function isNumber(n) {
  return !isNaN(n) && isFinite(n);
}

function squareRoot(n) {
  n = Number(n);
  if (!isNumber(n)) {
    console.error('Error: operand must be a valid number.');
    process.exit(2);
  }
  if (n < 0) {
    console.error('Error: square root of negative number is not supported for real results.');
    process.exit(3);
  }
  return Math.sqrt(n);
}

function computeSubcommand(op, a, b) {
  a = Number(a);
  b = Number(b);
  if (!isNumber(a) || !isNumber(b)) {
    console.error('Error: both operands must be valid numbers.');
    process.exit(2);
  }

  switch (op) {
    case 'add':
      return a + b;
    case 'subtract':
      return a - b;
    case 'multiply':
      return a * b;
    case 'divide':
      if (b === 0) {
        console.error('Error: Division by zero is not allowed.');
        process.exit(3);
      }
      return a / b;
    case 'mod':
      if (b === 0) {
        console.error('Error: Modulo by zero is not allowed.');
        process.exit(3);
      }
      return a % b;
    case 'pow':
      return Math.pow(a, b);
    default:
      console.error('Unknown operation:', op);
      process.exit(2);
  }
}

function evalExpression(expr) {
  // Very small safety check: allow only digits, whitespace, parentheses, dots and +-*/ operators
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
    console.error('Expression contains invalid characters. Allowed: digits, spaces, parentheses, and + - * /.');
    process.exit(2);
  }

  try {
    // Use Function to evaluate the sanitized math expression
    // Note: this is intentionally minimal for a simple CLI tool — avoid passing untrusted input in other contexts.
    // Handle division by zero detection after evaluation if denominator is literal 0 in simple a/b forms isn't trivial here,
    // so instead detect common `/ 0` patterns before evaluating.
    if (/\/\s*0(\D|$)/.test(expr)) {
      console.error('Error: Division by zero detected in expression.');
      process.exit(3);
    }
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr});`);
    const result = fn();
    if (!isNumber(result)) {
      console.error('Expression did not evaluate to a finite number.');
      process.exit(2);
    }
    return result;
  } catch (err) {
    console.error('Failed to evaluate expression:', err.message);
    process.exit(2);
  }
}

if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  showHelp();
  process.exit(0);
}

const sub = args[0].toLowerCase();
const subcommands = ['add', 'subtract', 'multiply', 'divide', 'mod', 'pow', 'sqrt'];

if (subcommands.includes(sub)) {
  if (sub === 'sqrt') {
    if (args.length < 2) {
      console.error('Error: one numeric operand is required for sqrt.');
      showHelp();
      process.exit(2);
    }
    const result = squareRoot(args[1]);
    console.log(result);
    process.exit(0);
  }

  if (args.length < 3) {
    console.error('Error: two numeric operands are required for the subcommand.');
    showHelp();
    process.exit(2);
  }
  const result = computeSubcommand(sub, args[1], args[2]);
  console.log(result);
  process.exit(0);
}

// Otherwise treat the provided arguments as a single expression to evaluate
const expr = args.join(' ');
const result = evalExpression(expr);
console.log(result);
