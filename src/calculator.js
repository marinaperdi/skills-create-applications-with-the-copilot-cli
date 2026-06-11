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
    const err = new Error('Error: operand must be a valid number.');
    err.exitCode = 2;
    throw err;
  }
  if (n < 0) {
    const err = new Error('Error: square root of negative number is not supported for real results.');
    err.exitCode = 3;
    throw err;
  }
  return Math.sqrt(n);
}

function computeSubcommand(op, a, b) {
  a = Number(a);
  b = Number(b);
  if (!isNumber(a) || !isNumber(b)) {
    const err = new Error('Error: both operands must be valid numbers.');
    err.exitCode = 2;
    throw err;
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
        const err = new Error('Error: Division by zero is not allowed.');
        err.exitCode = 3;
        throw err;
      }
      return a / b;
    case 'mod':
      if (b === 0) {
        const err = new Error('Error: Modulo by zero is not allowed.');
        err.exitCode = 3;
        throw err;
      }
      return a % b;
    case 'pow':
      return Math.pow(a, b);
    default:
      const err = new Error('Unknown operation: ' + op);
      err.exitCode = 2;
      throw err;
  }
}

function evalExpression(expr) {
  // Very small safety check: allow only digits, whitespace, parentheses, dots and +-*/ operators
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
    const err = new Error('Expression contains invalid characters. Allowed: digits, spaces, parentheses, and + - * /.');
    err.exitCode = 2;
    throw err;
  }

  try {
    // Use Function to evaluate the sanitized math expression
    // Note: this is intentionally minimal for a simple CLI tool — avoid passing untrusted input in other contexts.
    // Handle division by zero detection after evaluation if denominator is literal 0 in simple a/b forms isn't trivial here,
    // so instead detect common `/ 0` patterns before evaluating.
    if (/\/\s*0(\D|$)/.test(expr)) {
      const err = new Error('Error: Division by zero detected in expression.');
      err.exitCode = 3;
      throw err;
    }
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr});`);
    const result = fn();
    if (!isNumber(result)) {
      const err = new Error('Expression did not evaluate to a finite number.');
      err.exitCode = 2;
      throw err;
    }
    return result;
  } catch (err) {
    if (err && typeof err.exitCode === 'number') {
      // preserve exit code for known errors
      throw err;
    }
    const e = new Error('Failed to evaluate expression: ' + (err && err.message ? err.message : err));
    e.exitCode = 2;
    throw e;
  }
}

function main(argv) {
  const localArgs = argv || process.argv.slice(2);
  if (localArgs.length === 0 || localArgs.includes('-h') || localArgs.includes('--help')) {
    showHelp();
    process.exit(0);
  }

  const sub = localArgs[0].toLowerCase();
  const subcommands = ['add', 'subtract', 'multiply', 'divide', 'mod', 'pow', 'sqrt'];

  if (subcommands.includes(sub)) {
    if (sub === 'sqrt') {
      if (localArgs.length < 2) {
        console.error('Error: one numeric operand is required for sqrt.');
        showHelp();
        process.exit(2);
      }
      const result = squareRoot(localArgs[1]);
      console.log(result);
      process.exit(0);
    }

    if (localArgs.length < 3) {
      console.error('Error: two numeric operands are required for the subcommand.');
      showHelp();
      process.exit(2);
    }
    const result = computeSubcommand(sub, localArgs[1], localArgs[2]);
    console.log(result);
    process.exit(0);
  }

  // Otherwise treat the provided arguments as a single expression to evaluate
  const expr = localArgs.join(' ');
  const result = evalExpression(expr);
  console.log(result);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    if (err && typeof err.exitCode === 'number') {
      console.error(err.message);
      process.exit(err.exitCode);
    }
    console.error('Unexpected error:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

module.exports = {
  isNumber,
  squareRoot,
  computeSubcommand,
  evalExpression,
};
