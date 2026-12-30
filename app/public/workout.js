// Endless practice questions, made on the spot, each with its working. Wrong answers come from common mistakes.
// Every maker takes r, a source of whole numbers r(low, high), and gives [question, answer, wrong answers, working].
import { drill } from './desk.js';
import { ELEMENTS } from './deskdata.js';
import { CAPITALS, DE, ES, FR, IT, MINUS, PLUS, ROOTS, STATES } from './facts.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const pick = (r, list) => list[r(0, list.length - 1)];
const not0 = (r, a, b) => { let n; do n = r(a, b); while (n === 0); return n; };
const num = (n) => String(Math.round(n * 1000) / 1000);
const paren = (n) => (n < 0 ? `(${n})` : `${n}`);
const plus = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const frac = (a, b) => { const g = gcd(a, b) * (b < 0 ? -1 : 1), [x, y] = [a / g, b / g]; return y === 1 ? `${x}` : `${x < 0 ? '-' : ''}\\frac{${Math.abs(x)}}{${y}}`; };
const times = (n, v) => (n === 1 ? v : n === -1 ? `-${v}` : `${n}${v}`);
const pow = (v, n) => (n === 0 ? '' : n === 1 ? v : `${v}^{${n}}`);
const term = (c, v, n) => (n === 0 ? `${c}` : times(c, pow(v, n)));
const m = (s) => `$${s}$`;

// Shuffles a copy, so that wrong answers differ each time.
const mixed = (r, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const small = (n) => (n === 1 ? '' : [...String(n)].map((d) => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''));
export const compound = ([, a, , groupA], [, b, , groupB], na, nb) => (groupA && na > 1 ? `(${a})` : a) + small(na) + (groupB && nb > 1 ? `(${b})` : b) + small(nb);
const town = (list, what) => (r) => { const [place, right, trap] = pick(r, list), others = mixed(r, list.filter((x) => x[1] !== right)).map((x) => x[1]).slice(0, 4); return [`What is the capital of ${place === 'Philippines' ? 'the Philippines' : place}?`, right, trap ? [trap, ...others] : others, `${right} is the capital of ${place === 'Philippines' ? 'the Philippines' : place}${trap ? `. ${trap} is better known, but it is not the ${what}` : ''}.`]; };
// Meanings too close to stand side by side as different answers.
const CLOSE = [['say', 'speak'], ['look', 'see'], ['under', 'under, too little'], ['between', 'within'], ['far', 'across'], ['carry', 'lead']];
const verb = (lang, regular, ending) => (r) => { const odd = r(0, 2) === 0, at = r(0, lang.who.length - 1), [name, means, ...forms] = pick(r, odd ? lang.odd : lang.verbs), all = odd ? forms : regular(name), who = lang === FR && at === 0 && /^[aeéêiouh]/.test(all[0]) ? 'j’' : lang.who[at];
  return [`${name} (${means}): ${who}${who.endsWith('’') ? '' : ' '}___`, all[at], mixed(r, all.filter((f) => f !== all[at])), `${odd ? `${name} is irregular, so learn it whole` : ending(name, at)}: ${who}${who.endsWith('’') ? '' : ' '}${all[at]}.`]; };

// If p, then q, with the opposite of each. In every pair q can also come about in some other way.
const IFS = [['it is raining', 'the street is wet', 'it is not raining', 'the street is not wet'], ['a shape is a square', 'it has four sides', 'the shape is not a square', 'it does not have four sides'], ['an animal is a dog', 'it is a mammal', 'the animal is not a dog', 'it is not a mammal'], ['a number ends in 0', 'it can be divided by 5', 'the number does not end in 0', 'it cannot be divided by 5'], ['the power is out', 'the lamp is off', 'the power is not out', 'the lamp is not off'], ['Mia is in Paris', 'she is in France', 'Mia is not in Paris', 'she is not in France'], ['the store is closed', 'you cannot buy milk there', 'the store is not closed', 'you can buy milk there']];

export const TOPICS = [
  { id: 'signed', group: 'Number skills', title: 'Positive and negative numbers', make(r) {
    const a = not0(r, -12, 12), b = not0(r, -12, 12), op = pick(r, ['+', '-', '\\times']), x = op === '+' ? a + b : op === '-' ? a - b : a * b;
    return [`What is ${m(`${a} ${op} ${paren(b)}`)}?`, m(x), [-x, op === '\\times' ? a + b : op === '+' ? a - b : a + b, x + 2, x - 1].map(m), op === '-' ? `Subtracting is adding the opposite: ${m(`${a} + ${paren(-b)} = ${x}`)}.` : op === '\\times' ? `${(a < 0) === (b < 0) ? 'Same signs give a positive answer' : 'Different signs give a negative answer'}: ${m(x)}.` : `Start at ${m(a)} and move ${Math.abs(b)} to the ${b > 0 ? 'right' : 'left'}: ${m(x)}.`];
  } },
  { id: 'order', group: 'Number skills', title: 'Order of operations', make(r) {
    const a = r(2, 12), b = r(2, 9), c = r(2, 5), d = r(1, 4), x = a + b * (c + d);
    return [`What is ${m(`${a} + ${b}(${c} + ${d})`)}?`, m(x), [(a + b) * (c + d), a + b * c + d, x + b, x - a].map(m), `Parentheses first: ${m(`${c} + ${d} = ${c + d}`)}. Then multiply: ${m(`${b} \\times ${c + d} = ${b * (c + d)}`)}. Then add ${a}: ${m(x)}.`];
  } },
  { id: 'fractions', group: 'Number skills', title: 'Adding fractions', make(r) {
    const b = r(2, 9); let d; do d = r(2, 9); while (d === b); const a = r(1, b - 1), c = r(1, d - 1), n = a * d + c * b;
    return [`What is ${m(`\\frac{${a}}{${b}} + \\frac{${c}}{${d}}`)}?`, m(frac(n, b * d)), [frac(a + c, b + d), frac(a + c, b * d), frac(n + 1, b * d), frac(n - 1, b * d), frac(n, b + d)].map(m), `Use the bottom number ${b * d}: ${m(`\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = \\frac{${n}}{${b * d}}`)}${gcd(n, b * d) > 1 ? `, which is ${m(frac(n, b * d))}` : ''}.`];
  } },
  { id: 'percent', group: 'Number skills', title: 'Percents', make(r) {
    const p = pick(r, [5, 10, 15, 20, 25, 30, 40, 60, 75]), n = r(2, 20) * 20, part = p * n / 100;
    return r(0, 1) ? [`What is ${p}% of ${n}?`, num(part), [num(n - part), num(part * 10), num(part / 2), num(part + 10)], `${m(`${p / 100} \\times ${n} = ${num(part)}`)}.`]
      : [`A $${n} jacket is ${p}% off. What does it cost?`, `$${num(n - part)}`, [part, n - p, n + part, n - part + 10].filter((x) => x > 0).map((x) => `$${num(x)}`), `${p}% of ${n} is ${num(part)}. Take it off: ${m(`${n} - ${num(part)} = ${num(n - part)}`)}.`];
  } },
  { id: 'equations', group: 'Algebra', title: 'Linear equations', make(r) {
    const x = not0(r, -9, 9), a = r(3, 9), c = r(1, a - 1), b = not0(r, -12, 12), d = a * x + b - c * x;
    return [`Solve ${m(`${a}x ${plus(b)} = ${term(c, 'x', 1)} ${plus(d)}`.replace(/ \+ 0$/, ''))}.`, m(`x = ${x}`), [-x, x + 1, x - 2, d + b].map((v) => m(`x = ${v}`)), `Take ${m(term(c, 'x', 1))} from both sides: ${m(`${term(a - c, 'x', 1)} ${plus(b)} = ${d}`)}. Then ${m(`${term(a - c, 'x', 1)} = ${d - b}`)}, so ${m(`x = ${x}`)}.`];
  } },
  { id: 'slope', group: 'Algebra', title: 'Slope of a line', make(r) {
    const x1 = r(-5, 4), y1 = r(-6, 6), run = r(1, 5), rise = not0(r, -8, 8);
    return [`What is the slope of the line through ${m(`(${x1}, ${y1})`)} and ${m(`(${x1 + run}, ${y1 + rise})`)}?`, m(frac(rise, run)), [frac(run, rise), frac(-rise, run), frac(-run, rise), frac(rise + run, run)].map(m), `Rise over run: ${m(`\\frac{${y1 + rise} - ${paren(y1)}}{${x1 + run} - ${paren(x1)}} = ${rise % run || run === 1 ? '' : `\\frac{${rise}}{${run}} = `}${frac(rise, run)}`)}.`];
  } },
  { id: 'exponents', group: 'Algebra', title: 'Rules of exponents', make(r) {
    const a = r(3, 9), b = r(2, a - 1), [q, x, w, why] = pick(r, [[`x^{${a}} \\cdot x^{${b}}`, a + b, [a * b, a - b, a + b + 1], 'To multiply powers of the same base, add the exponents'], [`\\frac{x^{${a}}}{x^{${b}}}`, a - b, [a + b, a * b, a - b + 1], 'To divide powers of the same base, subtract the exponents'], [`(x^{${a}})^{${b}}`, a * b, [a + b, a - b, a * b + 1], 'For a power of a power, multiply the exponents']]);
    return [`Simplify ${m(q)}.`, m(pow('x', x)), w.map((n) => m(pow('x', n))), `${why}: ${m(pow('x', x))}.`];
  } },
  { id: 'factoring', group: 'Algebra', title: 'Factoring quadratics', make(r) {
    const p = not0(r, -8, 8); let q; do q = not0(r, -8, 8); while (q === -p); const f = (a, b) => { const [x, y] = [a, b].sort((i, j) => i - j); return m(`(x ${plus(x)})(x ${plus(y)})`); };
    return [`Factor ${m(`x^2 ${p + q < 0 ? '-' : '+'} ${times(Math.abs(p + q), 'x')} ${plus(p * q)}`)}.`, f(p, q), [f(-p, -q), f(p, -q), f(-p, q), f(p + 1, q), f(p, q === 8 ? q - 1 : q + 1 || 2)], `Find two numbers that multiply to ${m(p * q)} and add to ${m(p + q)}: they are ${m(p)} and ${m(q)}.`];
  } },
  { id: 'pythagoras', group: 'Geometry', title: 'The Pythagorean theorem', make(r) {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = r(1, c < 14 ? 4 : 2), [x, y, z] = [a * k, b * k, c * k];
    return r(0, 1) ? [`The short sides of a right triangle are ${x} and ${y}. How long is the longest side?`, `${z}`, [x + y, z + 1, z - 1, y - x].map(String), `${m(`${x}^2 + ${y}^2 = ${x * x + y * y}`)}, and ${m(`\\sqrt{${z * z}} = ${z}`)}.`]
      : [`The longest side of a right triangle is ${z}, and another side is ${x}. How long is the third side?`, `${y}`, [z - x, z + x, y + 1, y - 2].map(String), `${m(`${z}^2 - ${x}^2 = ${y * y}`)}, and ${m(`\\sqrt{${y * y}} = ${y}`)}.`];
  } },
  { id: 'circles', group: 'Geometry', title: 'Circles', make(r) {
    const n = r(2, 12), area = r(0, 1), x = area ? n * n : 2 * n;
    return [`A circle has a radius of ${n}. What is its ${area ? 'area' : 'circumference'}?`, m(`${x}\\pi`), [area ? 2 * n : n * n, 4 * x, n, x + n].map((v) => m(`${v === 1 ? '' : v}\\pi`)), area ? `${m(`A = \\pi r^2 = \\pi \\cdot ${n}^2 = ${x}\\pi`)}.` : `${m(`C = 2\\pi r = 2 \\cdot \\pi \\cdot ${n} = ${x}\\pi`)}.`];
  } },
  { id: 'angles', group: 'Geometry', title: 'Angles in triangles', make(r) {
    const a = r(25, 85), b = r(25, 85), c = 180 - a - b;
    return [`Two angles of a triangle are ${a}° and ${b}°. What is the third?`, `${c}°`, [360 - a - b, a + b, c + 10, Math.abs(90 - a) || 90, c + 2].map((v) => `${v}°`), `The angles add to 180°: ${m(`180 - ${a} - ${b} = ${c}`)}.`];
  } },
  { id: 'trig', group: 'Geometry', title: 'Exact trig values', make(r) {
    const T = { 0: ['0', '1', '0'], 30: ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{3}}{3}'], 45: ['\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{2}}{2}', '1'], 60: ['\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '\\sqrt{3}'], 90: ['1', '0', null] }, i = r(0, 2), d = pick(r, i === 2 ? [0, 30, 45, 60] : [0, 30, 45, 60, 90]), f = ['sin', 'cos', 'tan'][i], x = T[d][i];
    return [`What is ${m(`\\${f} ${d}^\\circ`)}?`, m(x), ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{2}}{2}', '1', '0', '\\sqrt{3}'].filter((v) => v !== x).sort(() => r(0, 1) - 0.5).map(m), i === 2 ? `Tangent is sine over cosine: ${m(`\\tan ${d}^\\circ = ${x}`)}.` : `On the unit circle, ${f === 'sin' ? 'sine is the height' : 'cosine is the distance across'} at ${d}°, which is ${m(x)}.`];
  } },
  { id: 'averages', group: 'Statistics and calculus', title: 'Mean and median', make(r) {
    const four = Array.from({ length: 4 }, () => r(2, 20)), sum = four.reduce((a, b) => a + b), last = 5 - (sum % 5) + 5 * r(0, 3), all = [...four, last], mean = (sum + last) / 5, sorted = [...all].sort((a, b) => a - b), med = sorted[2], isMean = r(0, 1), x = isMean ? mean : med;
    return [`What is the ${isMean ? 'mean' : 'median'} of ${all.join(', ')}?`, `${x}`, [isMean ? med : mean, isMean ? sum + last : all[2], x + 1, x - 1, x + 2, sorted[4] - sorted[0]].map(String), isMean ? `Add them to get ${sum + last}, then divide by 5: ${mean}.` : `In order: ${sorted.join(', ')}. The middle one is ${med}.`];
  } },
  { id: 'derivatives', group: 'Statistics and calculus', title: 'Derivatives: the power rule', make(r) {
    const a = r(2, 9), n = r(2, 6), b = r(2, 12), d = (c, k) => m(`${term(c, 'x', k)} + ${b}`);
    return [`What is the derivative of ${m(`${term(a, 'x', n)} + ${b}x`)}?`, d(a * n, n - 1), [d(a * n, n), d(a, n - 1), m(`${term(a * n, 'x', n - 1)} + ${b}x`), m(term(a * n, 'x', n - 1)), d(a * (n - 1), n - 1)], `Bring each power down and lower it by one: ${m(`${a} \\cdot ${n} = ${a * n}`)}, so ${m(term(a, 'x', n))} becomes ${m(term(a * n, 'x', n - 1))}, and ${m(`${b}x`)} becomes ${b}.`];
  } },
  { id: 'integrals', group: 'Statistics and calculus', title: 'Integrals: the reverse power rule', make(r) {
    const n = r(1, 5), k = r(1, 6), a = k * (n + 1), g = (c, p) => m(`${term(c, 'x', p)} + C`);
    return [`What is ${m(`\\int ${term(a, 'x', n)} \\, dx`)}?`, g(k, n + 1), [g(a, n + 1), g(a * n, n - 1), g(k, n), g(a * (n + 1), n + 1), g(k + 1, n + 1)], `Raise the power by one and divide by the new power: ${m(`${a} \\div ${n + 1} = ${k}`)}. Check by taking the derivative.`];
  } },
  { id: 'motion', group: 'Science', title: 'Speed, distance and time', make(r) {
    const v = r(3, 30) * 2, t = r(2, 9), d = v * t, k = r(0, 2);
    return k === 0 ? [`A train covers ${d} km in ${t} hours at a steady speed. How fast is it going?`, `${v} km/h`, [d * t, d - t, v + t, v - 2].map((n) => `${n} km/h`), `Speed is distance over time: ${m(`${d} \\div ${t} = ${v}`)}.`]
      : k === 1 ? [`A cyclist rides at ${v} m/s for ${t} s. How far is that?`, `${d} m`, [v + t, d + v, num(v / t), d - t].map((n) => `${n} m`), `Distance is speed times time: ${m(`${v} \\times ${t} = ${d}`)}.`]
        : [`How long does it take to go ${d} m at ${v} m/s?`, `${t} s`, [t + 1, t + 3, d - v, d + v].map((n) => `${n} s`), `Time is distance over speed: ${m(`${d} \\div ${v} = ${t}`)}.`];
  } },
  { id: 'force', group: 'Science', title: 'Force, mass and acceleration', make(r) {
    const kg = r(2, 20), a = r(2, 9), f = kg * a, k = r(0, 2);
    return k === 0 ? [`What force gives a ${kg} kg cart an acceleration of ${a} m/s²?`, `${f} N`, [kg + a, num(kg / a), f + kg, f * 10].map((n) => `${n} N`), `${m(`F = ma = ${kg} \\times ${a} = ${f}`)} N.`]
      : k === 1 ? [`A force of ${f} N pushes a ${kg} kg box with no friction. What is its acceleration?`, `${a} m/s²`, [f * kg, f - kg, a + 1, a + 3].map((n) => `${n} m/s²`), `${m(`a = \\frac{F}{m} = \\frac{${f}}{${kg}} = ${a}`)} m/s².`]
        : [`A force of ${f} N gives an object an acceleration of ${a} m/s². What is its mass?`, `${kg} kg`, [f * a, f - a, kg + 1, kg + 4].map((n) => `${n} kg`), `${m(`m = \\frac{F}{a} = \\frac{${f}}{${a}} = ${kg}`)} kg.`];
  } },
  { id: 'density', group: 'Science', title: 'Density', make(r) {
    const v = r(2, 12) * 5, d = r(2, 20) / 2, g = v * d;
    return r(0, 1) ? [`A rock has a mass of ${num(g)} g and a volume of ${v} cm³. What is its density?`, `${num(d)} g/cm³`, [num(v / g), num(g - v), num(d + 1), num(d * 10)].map((n) => `${n} g/cm³`), `Density is mass over volume: ${m(`${num(g)} \\div ${v} = ${num(d)}`)}.`]
      : [`A liquid has a density of ${num(d)} g/cm³. What is the mass of ${v} cm³?`, `${num(g)} g`, [num(v / d), num(v + d), num(g + v), num(g / 10)].map((n) => `${n} g`), `Mass is density times volume: ${m(`${num(d)} \\times ${v} = ${num(g)}`)}.`];
  } },
  { id: 'circuits', group: 'Science', title: 'Voltage, current and resistance', make(r) {
    const i = r(1, 8), o = r(2, 15), v = i * o, k = r(0, 2);
    return k === 0 ? [`A current of ${i} A flows through a ${o} Ω resistor. What is the voltage?`, `${v} V`, [i + o, num(o / i), v + o, v * 2].map((n) => `${n} V`), `Ohm’s law: ${m(`V = IR = ${i} \\times ${o} = ${v}`)} V.`]
      : k === 1 ? [`A ${v} V battery is connected to a ${o} Ω resistor. What is the current?`, `${i} A`, [v * o, i + 1, v - o, i + 3].map((n) => `${n} A`), `${m(`I = \\frac{V}{R} = \\frac{${v}}{${o}} = ${i}`)} A.`]
        : [`A lamp on a ${v} V supply draws ${i} A. What is its resistance?`, `${o} Ω`, [v * i, v - i, o + 2, o + 5].map((n) => `${n} Ω`), `${m(`R = \\frac{V}{I} = \\frac{${v}}{${i}} = ${o}`)} Ω.`];
  } },
  { id: 'molar', group: 'Science', title: 'Molar mass and moles', make(r) {
    const [name, f, g, wrong] = pick(r, [['water', 'H₂O', 18, [10, 17, 20]], ['carbon dioxide', 'CO₂', 44, [28, 40, 32]], ['methane', 'CH₄', 16, [13, 12, 20]], ['ammonia', 'NH₃', 17, [15, 14, 20]], ['oxygen gas', 'O₂', 32, [16, 8, 34]], ['glucose', 'C₆H₁₂O₆', 180, [96, 29, 160]], ['sodium hydroxide', 'NaOH', 40, [39, 23, 42]], ['calcium carbonate', 'CaCO₃', 100, [68, 60, 52]]]), n = r(2, 6);
    return r(0, 1) ? [`About what is the molar mass of ${name}, ${f}?`, `${g} g/mol`, wrong.map((x) => `${x} g/mol`), `Add the mass of every atom in ${f}, counting each one: about ${g} g/mol. Use H 1, C 12, N 14, O 16, Na 23 and Ca 40.`]
      : [`How many moles are in ${n * g} g of ${name}, ${f} (${g} g/mol)?`, `${n} mol`, [n * g * g, n + 1, n + 3, n * 10].map((x) => `${x} mol`), `Divide the mass by the molar mass: ${m(`${n * g} \\div ${g} = ${n}`)}.`];
  } },
  { id: 'systems', group: 'Algebra', title: 'Systems of equations', make(r) {
    const x = r(1, 9), y = r(1, 9), a = r(2, 5), s = x + y, t = a * x - y;
    return [`Solve ${m(`x + y = ${s}`)} and ${m(`${a}x - y = ${t}`)}.`, m(`x = ${x}, \\; y = ${y}`), [[y, x], [x + 1, y - 1], [x - 1, y + 1], [x, y + 1]].map(([p, q]) => m(`x = ${p}, \\; y = ${q}`)), `Add the equations and ${m('y')} drops out: ${m(`${a + 1}x = ${s + t}`)}, so ${m(`x = ${x}`)}. Then ${m(`y = ${s} - ${x} = ${y}`)}.`];
  } },
  { id: 'sequences', group: 'Algebra', title: 'Sequences', make(r) {
    const a = r(1, 9), n = r(8, 15);
    if (r(0, 1)) { const d = r(2, 9), x = a + (n - 1) * d; return [`What is term ${n} of ${m(`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, \\ldots`)}?`, `${x}`, [a + n * d, a + (n - 2) * d, n * d, x + 1].map(String), `It goes up by ${d} each time. From term 1 to term ${n} there are ${n - 1} steps: ${m(`${a} + ${n - 1} \\times ${d} = ${x}`)}.`]; }
    const q = r(2, 4), x = a * q ** 4; return [`What comes next in ${m(`${a}, ${a * q}, ${a * q * q}, ${a * q ** 3}, \\ldots`)}?`, `${x}`, [a * q ** 3 + a * q * (q - 1), a * q ** 3 * (q + 1), a * q ** 5, x - a].map(String), `Each term is ${q} times the one before: ${m(`${a * q ** 3} \\times ${q} = ${x}`)}.`];
  } },
  { id: 'logs', group: 'Algebra', title: 'Logarithms', make(r) {
    const b = pick(r, [2, 2, 3, 5, 10]), n = r(2, b === 2 ? 7 : b === 3 ? 4 : 3), v = b ** n;
    return [`What is ${m(`\\log_{${b}} ${v}`)}?`, `${n}`, [num(v / b), n + 1, n - 1, b, n * b].map(String), `Ask what power of ${b} gives ${v}. Since ${m(`${b}^{${n}} = ${v}`)}, the answer is ${n}.`];
  } },
  { id: 'distance', group: 'Geometry', title: 'Distance and midpoint', make(r) {
    const [dx, dy, d] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), x = r(-6, 4), y = r(-6, 4), ends = `${m(`(${x}, ${y})`)} and ${m(`(${x + dx}, ${y + dy})`)}`;
    if (r(0, 1)) return [`How far apart are ${ends}?`, `${d}`, [dx + dy, d + 1, Math.abs(dx - dy), d - 1].map(String), `They are ${dx} apart across and ${dy} up: ${m(`\\sqrt{${dx}^2 + ${dy}^2} = ${d}`)}.`];
    const at = (p, q) => m(`(${num(p)}, ${num(q)})`); return [`What is the midpoint of ${ends}?`, at(x + dx / 2, y + dy / 2), [at(2 * x + dx, 2 * y + dy), at(dx / 2, dy / 2), at(x + dx / 2, y + dy), at(y + dy / 2, x + dx / 2)], `Average each coordinate: ${m(`\\frac{${x} + ${paren(x + dx)}}{2} = ${num(x + dx / 2)}`)} and ${m(`\\frac{${y} + ${paren(y + dy)}}{2} = ${num(y + dy / 2)}`)}.`];
  } },
  { id: 'probability', group: 'Statistics', title: 'Probability', make(r) {
    const red = r(2, 7), blue = r(2, 7), all = red + blue;
    return r(0, 1) ? [`A bag holds ${red} red and ${blue} blue marbles. You take one without looking. What is the chance that it is red?`, m(frac(red, all)), [frac(red, blue), frac(blue, all), frac(1, red), frac(1, all)].map(m), `There are ${all} marbles and ${red} are red: ${m(frac(red, all))}.`]
      : [`A bag holds ${red} red and ${blue} blue marbles. You take one, keep it, and take another. What is the chance that both are red?`, m(frac(red * (red - 1), all * (all - 1))), [frac(red * red, all * all), frac(red, all), frac(2 * red - 1, 2 * all - 1), frac(red * (red - 1), all * all)].map(m), `After one red is gone, ${red - 1} of ${all - 1} are red: ${m(`\\frac{${red}}{${all}} \\times \\frac{${red - 1}}{${all - 1}} = ${frac(red * (red - 1), all * (all - 1))}`)}.`];
  } },
  { id: 'counting', group: 'Statistics', title: 'Permutations and combinations', make(r) {
    const n = r(5, 9), order = r(0, 1), k = r(2, 3), p = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), c = p / (k === 2 ? 2 : 6);
    return [order ? `In how many ways can ${n} runners take the first ${k} places?` : `In how many ways can you pick a team of ${k} from ${n} people?`, `${order ? p : c}`, [order ? c : p, n * k, n ** k, (order ? p : c) + n].map(String), order ? `Order matters: ${m(`${Array.from({ length: k }, (_, i) => n - i).join(' \\times ')} = ${p}`)}.` : `Order does not matter, so divide the ${p} ordered picks by ${k === 2 ? 2 : 6}: ${m(`${p} \\div ${k === 2 ? 2 : 6} = ${c}`)}.`];
  } },
  { id: 'energy', group: 'Science', title: 'Energy', make(r) {
    const M = r(1, 10) * 2, v = r(2, 9), h = r(2, 9), high = r(0, 1), x = high ? M * 10 * h : M * v * v / 2;
    return high ? [`How much potential energy does ${[8, 18].includes(M) ? 'an' : 'a'} ${M} kg box gain when you lift it ${h} m? Use ${m('g = 10')} m/s².`, `${x} J`, [M * h, x / 2, M * 10 + h, x + 10 * M].map((e) => `${num(e)} J`), `${m(`mgh = ${M} \\times 10 \\times ${h} = ${x}`)} joules.`]
      : [`What is the kinetic energy of ${[8, 18].includes(M) ? 'an' : 'a'} ${M} kg cart moving at ${v} m/s?`, `${x} J`, [M * v * v, M * v, M * v / 2, x + M].map((e) => `${num(e)} J`), `${m(`\\frac{1}{2}mv^2 = \\frac{1}{2} \\times ${M} \\times ${v}^2 = ${x}`)} joules. Square the speed first.`];
  } },
  { id: 'waves', group: 'Science', title: 'Waves', make(r) {
    const f = r(2, 20) * 10, l = r(2, 9), v = f * l;
    return r(0, 1) ? [`A wave has a frequency of ${f} Hz and a wavelength of ${l} m. How fast does it travel?`, `${v} m/s`, [f / l, f + l, v * 10, v / 2].map((x) => `${num(x)} m/s`), `Speed is frequency times wavelength: ${m(`${f} \\times ${l} = ${v}`)}.`]
      : [`A wave travels at ${v} m/s with a frequency of ${f} Hz. What is its wavelength?`, `${l} m`, [v * f, f / l, l * 10, l + 1].map((x) => `${num(x)} m`), `Wavelength is speed divided by frequency: ${m(`${v} \\div ${f} = ${l}`)}.`];
  } },
  { id: 'half-life', group: 'Science', title: 'Half-life', make(r) {
    const n = r(2, 5), t = pick(r, [5, 6, 8, 10, 12, 30]), left = pick(r, [1, 2, 3, 5]), start = left * 2 ** n;
    return [`A sample of ${start} g has a half-life of ${t} days. How much is left after ${n * t} days?`, `${left} g`, [start / n, start / 2, 0, left * 2, start - n * t].filter((x) => x >= 0).map((x) => `${num(x)} g`), `${n * t} days is ${n} half-lives. Halve ${start} that many times: ${m(Array.from({ length: n + 1 }, (_, i) => start / 2 ** i).join(' \\to '))}.`];
  } },
  { id: 'punnett', group: 'Science', title: 'Punnett squares', make(r) {
    const [a, b, dom] = pick(r, [['Bb', 'Bb', 75], ['Bb', 'bb', 50], ['BB', 'bb', 100], ['BB', 'Bb', 100], ['bb', 'bb', 0]]), show = r(0, 1), x = show ? dom : 100 - dom, cells = [a[0] + b[0], a[0] + b[1], a[1] + b[0], a[1] + b[1]].map((c) => (c === 'bB' ? 'Bb' : c));
    return [`Brown fur (B) is dominant over white (b). Parents ${a} and ${b} have young. What percent should be ${show ? 'brown' : 'white'}?`, `${x}%`, [0, 25, 50, 75, 100].filter((p) => p !== x).sort((p, q) => Math.abs(p - (100 - x)) - Math.abs(q - (100 - x))).map((p) => `${p}%`), `The four boxes are ${cells.join(', ')}. Any B gives brown fur, so ${cells.filter((c) => c.includes('B')).length} of 4 are brown.`];
  } },
  { id: 'elements', group: 'Science', title: 'Element symbols', make(r) {
    const common = ELEMENTS.slice(0, 56).concat(ELEMENTS.filter((e) => ['Au', 'Hg', 'Pb', 'W', 'Pt', 'U', 'Rn', 'Bi', 'Os', 'Ra'].includes(e.sym))), e = pick(r, common), near = mixed(r, common.filter((x) => x !== e && x.sym[0] === e.sym[0])), rest = mixed(r, common.filter((x) => x !== e && x.sym[0] !== e.sym[0])), wrong = [...near.slice(0, 2), ...rest.slice(0, 3)];
    return r(0, 1) ? [`What is the symbol for ${e.name.toLowerCase()}?`, e.sym, wrong.map((x) => x.sym), `${e.name} is ${e.sym}, element number ${e.n}.`] : [`Which element has the symbol ${e.sym}?`, e.name, wrong.map((x) => x.name), `${e.sym} is ${e.name.toLowerCase()}, element number ${e.n}.`];
  } },
  { id: 'formulas', group: 'Science', title: 'Formulas of compounds', make(r) {
    const a = pick(r, PLUS), b = pick(r, MINUS), g = gcd(a[2], b[2]), x = b[2] / g, y = a[2] / g;
    return [`What is the formula of ${a[0]} ${b[0]}?`, compound(a, b, x, y), [[y, x], [1, 1], [a[2], b[2]], [x + 1, y], [x, y + 1], [2, 2]].map(([p, q]) => compound(a, b, p, q)), `${a[1]} has a charge of ${a[2]}+ and ${b[1]} of ${b[2]}−. They must cancel: ${x} × ${a[2]} = ${y} × ${b[2]}.`];
  } },
  { id: 'es-present', group: 'Languages', title: 'Spanish: present tense', make: verb(ES, (v) => ES.present[v.slice(-2)].map((e) => v.slice(0, -2) + e), (v, i) => `Drop -${v.slice(-2)} and add -${ES.present[v.slice(-2)][i]}`) },
  { id: 'es-past', group: 'Languages', title: 'Spanish: preterite', make(r) {
    const [v, means] = pick(r, ES.verbs), i = r(0, 4), stem = v.slice(0, -2), forms = ES.past[v.slice(-2)].map((e) => stem + e);
    return [`Ayer (yesterday), ${ES.who[i]} ___. (${v}, ${means})`, forms[i], mixed(r, [...forms, stem + ES.present[v.slice(-2)][i]].filter((f) => f !== forms[i])), `For the preterite, drop -${v.slice(-2)} and add -${ES.past[v.slice(-2)][i]}: ${ES.who[i]} ${forms[i]}.`];
  } },
  { id: 'ser-estar', group: 'Languages', title: 'Spanish: ser or estar', make(r) {
    const [s, right, why] = pick(r, ES.be), up = /^[A-Z]/.test(right), low = right.toLowerCase(), i = ['ser', 'estar'].map((n) => ES.odd.find((o) => o[0] === n).slice(2)), at = Math.max(i[0].indexOf(low), i[1].indexOf(low)), other = i.map((f) => f[at]).find((f) => f !== low), more = i.flat().filter((f) => f !== low && f !== other), cap = (x) => (up ? x[0].toUpperCase() + x.slice(1) : x);
    return [`Fill the gap: ${s}`, right, [other, ...mixed(r, more)].map(cap), `${s.replace('___', right)} Here ${why}.`];
  } },
  { id: 'fr-present', group: 'Languages', title: 'French: present tense', make: verb(FR, (v) => FR.ends.map((e) => v.slice(0, -2) + e), (v, i) => `Drop -er and add -${FR.ends[i]}`) },
  { id: 'de-present', group: 'Languages', title: 'German: present tense', make: verb(DE, (v) => DE.ends.map((e) => v.slice(0, -2) + e), (v, i) => `Drop -en and add -${DE.ends[i]}`) },
  { id: 'it-present', group: 'Languages', title: 'Italian: present tense', make: verb(IT, (v) => IT.ends[IT.isc.includes(v) ? 'isc' : v.slice(-3)].map((e) => v.slice(0, -3) + e), (v, i) => `Drop -${v.slice(-3)} and add -${IT.ends[IT.isc.includes(v) ? 'isc' : v.slice(-3)][i]}`) },
  { id: 'if-then', group: 'Logic and computers', title: 'If and then', make(r) {
    const [p, q, notP, notQ] = pick(r, IFS), k = r(0, 3), given = [p, notQ, q, notP][k], none = 'Nothing follows for certain', right = [q, notP, none, none][k], cap = (x) => x[0].toUpperCase() + x.slice(1) + '.', all = [cap(p), cap(q), cap(notP), cap(notQ), none];
    return [`If ${p}, then ${q}. You learn that ${given}. What follows?`, right === none ? none : cap(right), all.filter((x) => x !== cap(given)), [`The "if" part holds, so the "then" part must hold too.`, `The "then" part fails, so the "if" part must fail too. This is the contrapositive.`, `The "then" part can be true for another reason, so you cannot go back to the "if" part.`, `The "if" part is one way to get there, but there may be others.`][k]];
  } },
  { id: 'binary', group: 'Logic and computers', title: 'Binary numbers', make(r) {
    const n = r(3, 63), two = n.toString(2), parts = [...two].map((d, i) => (d === '1' ? 2 ** (two.length - 1 - i) : 0)).filter(Boolean).join(' + '), near = [n + 1, n - 1, n + 2, n ^ 4].filter((x) => x > 0 && x !== n);
    return r(0, 1) ? [`What is binary ${two} as an everyday number?`, String(n), near.map(String), `Each place is worth twice the one to its right: ${parts} = ${n}.`] : [`How do you write ${n} in binary?`, two, near.map((x) => x.toString(2)), `Build it from powers of two: ${n} = ${parts}, so ${two}.`];
  } },
  { id: 'break-even', group: 'Money', title: 'Breaking even', make(r) {
    const cost = r(2, 9), gain = r(2, 9), price = cost + gain, n = r(5, 40), fixed = gain * n;
    return [`A stand costs ${fixed} dollars to set up. Each item costs ${cost} dollars to make and sells for ${price} dollars. How many must you sell to break even?`, String(n), [Math.ceil(fixed / price), Math.ceil(fixed / cost), n + 1, n - 2, Math.ceil(fixed / (price + cost))].map(String), `Each sale leaves ${price} - ${cost} = ${gain} dollars. Then ${fixed} ÷ ${gain} = ${n}.`];
  } },
  { id: 'interest', group: 'Money', title: 'Compound interest', make(r) {
    const start = r(2, 20) * 100, rate = pick(r, [5, 10, 20]), years = r(2, 3), end = start * (1 + rate / 100) ** years, d = (x) => `${(Math.round(x * 100) / 100).toFixed(2)} dollars`, simple = start * (1 + rate * years / 100);
    return [`You save ${start} dollars at ${rate} percent a year, and the interest stays in. How much is there after ${years} years?`, d(end), [d(simple), d(start * (1 + rate / 100)), d(end + start * rate / 100), d(start * (1 + rate / 100) ** (years + 1))], `Multiply by ${1 + rate / 100} once for each year: ${start} × ${Array(years).fill(1 + rate / 100).join(' × ')} = ${d(end)}. Interest earns interest, so it beats ${d(simple)}.`];
  } },
  { id: 'photons', group: 'Science', title: 'Photons and metals', make(r) {
    const [metal, holds] = pick(r, [['potassium', 2.3], ['zinc', 4.3], ['copper', 4.7], ['calcium', 2.9]]), extra = r(-15, 30) / 10 || 0.4, e = Math.round((holds + extra) * 10) / 10, out = Math.round((e - holds) * 10) / 10, v = (x) => `${(Math.round(x * 10) / 10).toFixed(1)} eV`, none = 'No electron comes out';
    return [`A photon with ${v(e)} hits ${metal}, which holds its electrons with ${v(holds)}. What is the most energy an electron can keep?`, out > 0 ? v(out) : none, [v(e + holds), v(e), v(holds), out > 0 ? none : v(-out)], out > 0 ? `One photon frees one electron. What is left is ${v(e)} - ${v(holds)} = ${v(out)}.` : `The photon brings less than ${v(holds)}, so nothing comes out, however bright the light is.`];
  } },
  { id: 'ph', group: 'Science', title: 'pH steps', make(r) {
    const a = r(1, 9), gap = r(1, 4), b = a + gap, x = 10 ** gap; return [`How many times more H⁺ does a liquid at pH ${a} have than one at pH ${b}?`, x.toLocaleString('en-US'), [gap, gap * 10, x * 10, gap * 2, x / 10 > 1 ? x / 10 : 2].map((n) => n.toLocaleString('en-US')), `Each step of pH is ten times. ${gap} ${gap === 1 ? 'step makes 10' : `steps make ${Array(gap).fill(10).join(' × ')} = ${x.toLocaleString('en-US')}`}.`];
  } },
  { id: 'capitals', group: 'Places and words', title: 'World capitals', make: town(CAPITALS, 'capital') },
  { id: 'states', group: 'Places and words', title: 'US state capitals', make: town(STATES, 'capital') },
  { id: 'roots', group: 'Places and words', title: 'Word roots', make(r) {
    const [root, means, like] = pick(r, ROOTS); return [`What does “${root}” mean, as in ${like.split(', ')[0]}?`, means, mixed(r, ROOTS.filter((x) => x[1] !== means && !CLOSE.some((c) => c.includes(x[1]) && c.includes(means)))).map((x) => x[1]).slice(0, 5), `“${root}” means ${means}, as in ${like.replace(', ', ' and ')}.`];
  } },
];

const chance = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
// One question in the shape the drill uses. Tries again if chance gave fewer than three different wrong answers.
export function question(topic, r = chance) {
  for (let i = 0; i < 50; i++) { const [f, b, wrong, why] = topic.make(r), w = [...new Set(wrong)].filter((x) => x !== b).slice(0, 3); if (w.length === 3) return { f, b, w, why, from: topic.title }; }
  throw new Error(`No question for ${topic.id}`);
}
export const round = (topics, n = 10, r = chance) => { const out = []; for (let i = 0, tries = 0; out.length < n && tries < 200; tries++) { const q = question(topics[i % topics.length], r); if (out.some((x) => x.f === q.f)) continue; out.push(q); i++; } return out; };

// Which questions suit which textbook.
const FOR = { 'middle-eastern-history': 'capitals', electronics: 'binary', linguistics: 'roots', economics: 'break-even percent interest', python: 'binary', 'computer-science': 'binary if-then', spanish: 'es-present ser-estar', 'spanish-2': 'es-past es-present ser-estar', french: 'fr-present', german: 'de-present', latin: 'roots', writing: 'roots', literature: 'roots', 'human-geography': 'capitals', 'world-history': 'capitals', 'latin-american-history': 'capitals', 'us-history': 'states', government: 'states', microbiology: 'roots', geology: 'half-life density', 'african-history': 'capitals', 'asian-history': 'capitals', entrepreneurship: 'break-even percent interest', 'public-health': 'percent probability averages', architecture: 'pythagoras angles circles force', italian: 'it-present', 'critical-thinking': 'if-then probability percent', 'modern-physics': 'photons half-life energy waves', 'differential-equations': 'derivatives integrals', algebra: 'signed order fractions percent equations slope systems exponents factoring', 'algebra-2': 'systems sequences logs exponents factoring probability', geometry: 'pythagoras distance circles angles trig', precalculus: 'exponents logs sequences factoring trig', calculus: 'derivatives integrals slope exponents', statistics: 'averages probability counting percent', 'data-science': 'averages probability percent slope', physics: 'photons motion force energy waves circuits density', chemistry: 'ph elements formulas molar density half-life', 'test-prep': 'signed order fractions percent equations slope exponents factoring pythagoras circles angles averages systems probability roots', 'discrete-math': 'if-then binary counting probability sequences', biology: 'punnett', genetics: 'punnett probability', 'earth-science': 'density half-life waves', astronomy: 'half-life waves motion', engineering: 'force energy density circuits',  'personal-finance': 'interest percent', business: 'break-even percent interest' };
export const suits = (book) => (FOR[book.replace(/-honors$/, '')] ?? '').split(' ').filter(Boolean).map((id) => TOPICS.find((t) => t.id === id));
export const GROUPS = [...new Set(TOPICS.map((t) => t.group))];

// The practice page: choose a topic, a whole group, or the questions for one textbook.
export function gym(kit, find) {
  const { h, link } = kit, all = [['all', 'Everything', TOPICS], ...GROUPS.map((g, i) => [`group${i}`, `All ${g.toLowerCase()}`, TOPICS.filter((t) => t.group === g)])];
  const index = () => h('div', { class: 'desk' }, h('div', { class: 'gym-mix' }, all.slice(0, 1).map(([id]) => h('a', { class: 'btn go', href: link(id) }, 'Mix everything'))),
    GROUPS.map((g, i) => h('section', { class: 'desk' }, h('h2', {}, g), h('div', { class: 'pills' }, h('a', { class: 'pill-btn', href: link(`group${i}`) }, 'Mix these'), TOPICS.filter((t) => t.group === g).map((t) => h('a', { class: 'pill-btn', href: link(t.id) }, t.title))))));
  const page = (id) => {
    const t = TOPICS.find((x) => x.id === id), g = all.find((x) => x[0] === id), b = id.startsWith('for-') && find(id.slice(4)), set = t ? [t] : g ? g[2] : b ? suits(b.id) : [];
    return set.length ? { title: t ? t.title : g ? g[1] : b.title, body: h('div', { class: 'desk' }, drill(kit, () => round(set), { again: 'Ten more' })) } : null;
  };
  return { index, page };
}
