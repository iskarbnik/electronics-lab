// Ready-made instrument pages (#/bench/<id>): a small circuit, where the probes start, and what to try.
// All text is { he, en }. The same circuit opens in the sandbox with "Open in sandbox".
import { newCircuit, addComp } from './sim/circuit.js';

const T = (he, en) => ({ he, en });
const make = (parts) => {
  const c = newCircuit(9);
  addComp(c, { id: 'WP', type: 'wire', pins: ['BAT+', 'p+1'], props: { color: 'red' } });
  addComp(c, { id: 'WN', type: 'wire', pins: ['BAT-', 'p-1'], props: { color: 'black' } });
  for (const [id, type, pins, props] of parts) addComp(c, { id, type, pins, props: props || {} });
  return c;
};

export const INSTRUMENTS = [
  {
    id: 'meter', icon: 'V', order: ['meter', 'scope', 'gen'],
    title: T('רב-מודד', 'Multimeter'),
    summary: T('מודדים מתח, זרם והתנגדות על מעגל מוכן.', 'Measure voltage, current and resistance on a ready circuit.'),
    text: T('משמאל מחלק מתח (שני נגדים). מימין נורית עם נגד, ובין הנגד לנורית יש רווח: המעגל פתוח, עד שהמודד סוגר אותו.',
      'On the left is a voltage divider (two resistors). On the right is an LED with a resistor, with a gap between them: the circuit is open until the meter closes it.'),
    tips: [
      T('<b>מתח (V):</b> הגשושים כבר מחוברים לאמצע המחלק ולמינוס. העבירו את הגשוש האדום לחור אחר ובדקו כמה מתח יש שם.', '<b>Voltage (V):</b> the probes already touch the middle of the divider and minus. Move the red probe to another hole and see the voltage there.'),
      T('<b>זרם (A):</b> בחרו A, שימו את האדום על e19 ואת השחור על e21. הזרם עובר דרך המודד והנורית נדלקת.', '<b>Current (A):</b> pick A, put red on e19 and black on e21. The current flows through the meter and the LED lights.'),
      T('<b>התנגדות (Ω):</b> בחרו Ω ושימו את הגשושים משני צידי נגד. המודד מודד כשהמתח מנותק.', '<b>Resistance (Ω):</b> pick Ω and put the probes on the two ends of a resistor. The meter measures with the power off.'),
    ],
    circuit: () => make([
      ['W1', 'wire', ['p+3', 'a3'], { color: 'red' }], ['R1', 'resistor', ['c3', 'c7'], { r: 1000 }], ['R2', 'resistor', ['b7', 'b11'], { r: 2000 }], ['W2', 'wire', ['a11', 'p-11'], { color: 'black' }],
      ['W3', 'wire', ['p+15', 'a15'], { color: 'red' }], ['R3', 'resistor', ['c15', 'c19'], { r: 470 }], ['D1', 'led', ['c21', 'c22'], { color: 'green' }], ['W4', 'wire', ['a22', 'p-22'], { color: 'black' }],
    ]),
    bench: { meter: { mode: 'V', red: 'e7', black: 'p-9' }, scope: { tdiv: 0.2, vdiv: 2 } },
  },
  {
    id: 'scope', icon: '∿', order: ['scope', 'gen', 'meter'],
    title: T('אוסילוסקופ', 'Oscilloscope'),
    summary: T('רואים מתח משתנה בזמן: קבל נטען ומתרוקן.', 'See voltage change over time: a capacitor charging and emptying.'),
    text: T('מחולל האותות נותן גל ריבועי: 5 V, אחר כך 0 V, פעם בשנייה. הוא טוען קבל דרך נגד. ערוץ 1 (צהוב) מראה את המחולל, ערוץ 2 (כחול) את הקבל.',
      'The signal generator gives a square wave: 5 V, then 0 V, once a second. It charges a capacitor through a resistor. Channel 1 (yellow) shows the generator, channel 2 (blue) the capacitor.'),
    tips: [
      T('הקבל לא קופץ מיד: הוא עולה בעקומה. כמה זמן לוקח לו להגיע לחצי הדרך?', 'The capacitor does not jump: it rises in a curve. How long does it take to get halfway?'),
      T('שנו את הזמן לחלוקה (זמן לכל משבצת) כדי לראות יותר או פחות מחזורים.', 'Change the time per division (time per square) to see more or fewer cycles.'),
      T('העלו את התדר ל-10 Hz: לקבל אין זמן להיטען, והגל שלו נעשה קטן.', 'Raise the frequency to 10 Hz: the capacitor has no time to charge, and its wave gets small.'),
    ],
    circuit: () => make([
      ['G1', 'siggen', ['b3', 'b7'], { wave: 'square', f: 1, vpp: 5, offset: 2.5 }], ['W1', 'wire', ['a7', 'p-7'], { color: 'black' }],
      ['R1', 'resistor', ['d3', 'd10'], { r: 1000 }], ['C1', 'capacitor', ['c10', 'c13'], { c: 4.7e-4 }], ['W2', 'wire', ['a13', 'p-13'], { color: 'black' }],
    ]),
    bench: { meter: { mode: 'V' }, scope: { a: 'e3', b: 'e10', tdiv: 0.2, vdiv: 2 } },
  },
  {
    id: 'gen', icon: '~', order: ['gen', 'scope', 'meter'],
    title: T('מחולל אותות', 'Signal generator'),
    summary: T('מכשיר שנותן מתח משתנה: ריבועי, סינוס או משולש.', 'A tool that gives a changing voltage: square, sine or triangle.'),
    text: T('המחולל מזין נורית דרך נגד. בגל ריבועי של 1 Hz הנורית מהבהבת פעם בשנייה. האוסילוסקופ מראה את הגל.',
      'The generator feeds an LED through a resistor. With a 1 Hz square wave the LED blinks once a second. The scope shows the wave.'),
    tips: [
      T('בחרו סינוס: הנורית נדלקת רק כשהמתח עובר בערך 2 V, ולכן היא דולקת פחות מחצי מהזמן.', 'Pick sine: the LED lights only when the voltage is above about 2 V, so it is on for less than half the time.'),
      T('העלו ל-100 Hz: העין לא רואה הבהוב כל כך מהיר, והנורית נראית דולקת כל הזמן.', 'Go up to 100 Hz: the eye cannot see such fast blinking, and the LED looks on all the time.'),
      T('המחולל נותן גם מתח שלילי (היסט 0 V). בכיוון הזה הנורית חוסמת זרם.', 'The generator can give negative voltage too (offset 0 V). In that direction the LED blocks the current.'),
    ],
    circuit: () => make([
      ['G1', 'siggen', ['b3', 'b7'], { wave: 'square', f: 1, vpp: 5, offset: 2.5 }], ['W1', 'wire', ['a7', 'p-7'], { color: 'black' }],
      ['R1', 'resistor', ['d3', 'd10'], { r: 330 }], ['D1', 'led', ['c10', 'c12'], { color: 'red' }], ['W2', 'wire', ['a12', 'p-12'], { color: 'black' }],
    ]),
    bench: { meter: { mode: 'V' }, scope: { a: 'e3', b: 'e10', tdiv: 0.2, vdiv: 2 } },
  },
];
