// Safe recursive-descent expression evaluator. No eval / Function.
//
// Grammar (lowest to highest precedence):
//   expr    := term (('+' | '-') term)*
//   term    := unary (('*' | '/' | '%') unary)*   (also implicit multiplication)
//   unary   := ('-' | '+') unary | power
//   power   := postfix ('^' unary)?               (right-associative, so -2^2 = -4, 2^-1 ok)
//   postfix := primary ('!')*
//   primary := number | const | func '(' expr ')' | '(' expr ')'

export type AngleMode = 'deg' | 'rad';

export interface EvalContext {
  angle: AngleMode;
  ans: number;
  mem: number;
}

type Tok =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: string };

const FUNCS = new Set([
  'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh',
  'ln', 'log', 'exp', 'abs', 'fact',
]);

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
    } else if (/[0-9.]/.test(c)) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (!m) throw new Error(`Invalid number near "${src.slice(i, i + 5)}"`);
      out.push({ t: 'num', v: Number(m[0]) });
      i += m[0].length;
    } else if (/[A-Za-zπ√]/.test(c)) {
      const m = /^[A-Za-zπ√]+/.exec(src.slice(i));
      out.push({ t: 'id', v: m![0].toLowerCase() });
      i += m![0].length;
    } else if ('+-*/^%()!×÷'.includes(c)) {
      out.push({ t: 'op', v: c === '×' ? '*' : c === '÷' ? '/' : c });
      i++;
    } else {
      throw new Error(`Unexpected character "${c}"`);
    }
  }
  return out;
}

export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new Error('Factorial needs a non-negative integer');
  if (n > 170) throw new Error('Factorial too large (max 170!)');
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

export function evaluate(src: string, ctx: EvalContext): number {
  const toks = tokenize(src);
  if (toks.length === 0) throw new Error('Empty expression');
  let pos = 0;
  const peek = () => toks[pos];
  const isOp = (v: string) => peek()?.t === 'op' && (peek() as { v: string }).v === v;

  const toRad = (x: number) => (ctx.angle === 'deg' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (ctx.angle === 'deg' ? (x * 180) / Math.PI : x);
  // Snap float noise like sin(180deg) = 1.2e-16 to 0.
  const clean = (x: number) => (Math.abs(x) < 1e-14 ? 0 : x);

  function callFn(name: string, x: number): number {
    switch (name) {
      case 'sqrt':
        if (x < 0) throw new Error('Square root of a negative number');
        return Math.sqrt(x);
      case 'cbrt': return Math.cbrt(x);
      case 'sin': return clean(Math.sin(toRad(x)));
      case 'cos': return clean(Math.cos(toRad(x)));
      case 'tan': {
        const c = Math.cos(toRad(x));
        if (Math.abs(c) < 1e-14) throw new Error('tan is undefined here');
        return clean(Math.tan(toRad(x)));
      }
      case 'asin':
        if (x < -1 || x > 1) throw new Error('asin domain is [-1, 1]');
        return fromRad(Math.asin(x));
      case 'acos':
        if (x < -1 || x > 1) throw new Error('acos domain is [-1, 1]');
        return fromRad(Math.acos(x));
      case 'atan': return fromRad(Math.atan(x));
      case 'sinh': return Math.sinh(x);
      case 'cosh': return Math.cosh(x);
      case 'tanh': return Math.tanh(x);
      case 'ln':
        if (x <= 0) throw new Error('ln needs a positive number');
        return Math.log(x);
      case 'log':
        if (x <= 0) throw new Error('log needs a positive number');
        return Math.log10(x);
      case 'exp': return Math.exp(x);
      case 'abs': return Math.abs(x);
      case 'fact': return factorial(x);
      default: throw new Error(`Unknown function "${name}"`);
    }
  }

  function expr(): number {
    let v = term();
    while (isOp('+') || isOp('-')) {
      const op = (toks[pos++] as { v: string }).v;
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }

  function startsOperand(): boolean {
    const p = peek();
    return !!p && (p.t === 'num' || p.t === 'id' || (p.t === 'op' && p.v === '('));
  }

  function term(): number {
    let v = unary();
    for (;;) {
      if (isOp('*') || isOp('/') || isOp('%')) {
        const op = (toks[pos++] as { v: string }).v;
        const r = unary();
        if (op === '*') v *= r;
        else if (r === 0) throw new Error(op === '/' ? 'Division by zero' : 'Modulo by zero');
        else v = op === '/' ? v / r : v % r;
      } else if (startsOperand()) {
        v *= unary(); // implicit multiplication: 2pi, 3(4+1)
      } else {
        return v;
      }
    }
  }

  function unary(): number {
    if (isOp('-')) {
      pos++;
      return -unary();
    }
    if (isOp('+')) {
      pos++;
      return unary();
    }
    return power();
  }

  function power(): number {
    const base = postfix();
    if (isOp('^')) {
      pos++;
      const e = unary();
      if (base === 0 && e < 0) throw new Error('Division by zero');
      const r = Math.pow(base, e);
      if (Number.isNaN(r)) throw new Error('Result is not a real number');
      return r;
    }
    return base;
  }

  function postfix(): number {
    let v = primary();
    while (isOp('!')) {
      pos++;
      v = factorial(v);
    }
    return v;
  }

  function primary(): number {
    const p = peek();
    if (!p) throw new Error('Unexpected end of expression');
    if (p.t === 'num') {
      pos++;
      return p.v;
    }
    if (p.t === 'op' && p.v === '(') {
      pos++;
      const v = expr();
      if (!isOp(')')) throw new Error('Missing closing parenthesis');
      pos++;
      return v;
    }
    if (p.t === 'id') {
      pos++;
      const name = p.v === '√' ? 'sqrt' : p.v;
      if (name === 'pi' || name === 'π') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'ans') return ctx.ans;
      if (name === 'm' || name === 'mem') return ctx.mem;
      const base = name.startsWith('arc') ? 'a' + name.slice(3) : name;
      if (FUNCS.has(base)) {
        let arg: number;
        if (isOp('(')) {
          pos++;
          arg = expr();
          if (!isOp(')')) throw new Error('Missing closing parenthesis');
          pos++;
        } else if (startsOperand() || isOp('-')) {
          arg = unary();
        } else {
          throw new Error(`${base} needs an argument`);
        }
        return callFn(base, arg);
      }
      throw new Error(`Unknown name "${p.v}"`);
    }
    throw new Error(`Unexpected "${p.v}"`);
  }

  const result = expr();
  if (pos < toks.length) {
    const p = toks[pos];
    throw new Error(`Unexpected "${p.t === 'num' ? p.v : p.v}"`);
  }
  if (!Number.isFinite(result)) throw new Error('Result is not finite');
  return result;
}

export function formatResult(n: number): string {
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
  return String(Number(n.toPrecision(12)));
}
