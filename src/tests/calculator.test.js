const { computeSubcommand, squareRoot, evalExpression } = require('../calculator');

describe('calculator extended operations', () => {
  test('modulo: 10 % 3 = 1', () => {
    expect(computeSubcommand('mod', 10, 3)).toBe(1);
  });

  test('power: 2 ** 8 = 256', () => {
    expect(computeSubcommand('pow', 2, 8)).toBe(256);
  });

  test('squareRoot: sqrt(9) = 3', () => {
    expect(squareRoot(9)).toBe(3);
  });

  test('squareRoot: sqrt(2) ~ 1.4142', () => {
    expect(Math.abs(squareRoot(2) - 1.4142135)).toBeLessThan(1e-6);
  });

  test('modulo by zero should throw with exitCode 3', () => {
    expect(() => computeSubcommand('mod', 5, 0)).toThrow();
    try {
      computeSubcommand('mod', 5, 0);
    } catch (e) {
      expect(e.exitCode).toBe(3);
    }
  });

  test('squareRoot of negative number should throw with exitCode 3', () => {
    expect(() => squareRoot(-4)).toThrow();
    try {
      squareRoot(-4);
    } catch (e) {
      expect(e.exitCode).toBe(3);
    }
  });

  test('evalExpression handles basic expression 2+3*4 = 14', () => {
    expect(evalExpression('2+3*4')).toBe(14);
  });

  test('evalExpression detects division by zero', () => {
    expect(() => evalExpression('4/0')).toThrow();
    try {
      evalExpression('4/0');
    } catch (e) {
      expect(e.exitCode).toBe(3);
    }
  });
});
