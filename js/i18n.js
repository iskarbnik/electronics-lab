// Two languages, one table. t(key, vars) for UI strings, L({he,en}) for lesson content.
import * as store from './store.js';

const S = {
  'app.name': ['Electronics Lab', 'מעבדת אלקטרוניקה'],
  'lang.switch': ['Language', 'שפה'],
  'home.tagline': ['Learn electronics by building real circuits on a live breadboard.', 'לומדים אלקטרוניקה בבניית מעגלים אמיתיים על לוח ניסויים חי.'],
  'home.progress': ['{n} of {m} lessons done', '{n} מתוך {m} שיעורים הושלמו'],
  'home.unit1': ['Unit 1: The basics', 'יחידה 1: היסודות'],
  'home.continue': ['Continue', 'המשך'],
  'home.done': ['Done', 'הושלם'],
  'home.lesson': ['Lesson {n}', 'שיעור {n}'],
  'home.unit4': ['Arduino', 'Arduino'],
  'home.arduino': ['Write code for an Arduino Uno and watch it drive real circuits.', 'כותבים קוד ל-Arduino Uno ורואים אותו מפעיל מעגלים אמיתיים.'],
  'home.esp32': ['ESP32', 'ESP32'],
  'home.arduinoLessons': ['Guided Arduino lessons', 'שיעורי Arduino מודרכים'],
  'ard.title': ['Arduino and ESP32 lab', 'מעבדת Arduino ו-ESP32'],
  'ard.title32': ['ESP32 lab', 'מעבדת ESP32'],
  'ard.pinhelp32': ['The ESP32 plugs into the bottom row of the board (row j, columns 6 to 28). Each pin is a labelled tag (G18 means GPIO 18): wire from any hole in its column. Its pins give 3.3 V, not 5 V. The starter kit has:', 'ה-ESP32 מחובר לשורה התחתונה של הלוח (שורה j, עמודות 6 עד 28). כל פין הוא תווית (G18 הוא GPIO 18): מחברים בחוט מכל חור בעמודה שלו. הפינים נותנים 3.3 V ולא 5 V. בערכת ההתחלה יש:'],
  'ard.p.e21': ['green LED with a 100 Ω resistor (PWM with ledcWrite)', 'נורית ירוקה עם נגד 100 Ω (PWM עם ledcWrite)'],
  'ard.p.e34': ['potentiometer between 3.3 V and ground (12 bit ADC)', 'פוטנציומטר בין 3.3 V לאדמה (ADC של 12 ביט)'],
  'ard.sub': ['Code, run, and see the circuit react', 'כותבים, מריצים, ורואים את המעגל מגיב'],
  'ard.pins': ['How the Uno is connected', 'איך ה-Uno מחובר'],
  'ard.pinhelp': ['The Uno plugs into the bottom row of the board (row j, columns 6 to 25). Each pin is a labelled tag: wire from any hole in its column. The starter kit has:', 'ה-Uno מחובר לשורה התחתונה של הלוח (שורה j, עמודות 6 עד 25). כל פין הוא תווית: מחברים בחוט מכל חור בעמודה שלו. בערכת ההתחלה יש:'],
  'ard.guided': ['Guided Arduino lesson', 'שיעור Arduino מודרך'],
  'ard.tool.select': ['Select', 'בחירה'],
  'ard.hint.select': ['Tap a part to edit or remove it, or pick a tool to add parts.', 'הקישו על רכיב כדי לערוך או להסיר אותו, או בחרו כלי כדי להוסיף רכיבים.'],
  'ard.hint.first': ['Tap the first hole.', 'הקישו על החור הראשון.'],
  'ard.hint.second': ['Now tap the second hole.', 'עכשיו הקישו על החור השני.'],
  'ard.hint.pot': ['Tap a hole. The potentiometer takes three holes in a row.', 'הקישו על חור. הפוטנציומטר תופס שלושה חורים ברצף.'],
  'ard.hint.same': ['Both holes are on the same strip, so the part would be shorted. Pick another hole.', 'שני החורים באותו פס, והרכיב היה מקוצר. בחרו חור אחר.'],
  'ard.hint.occupied': ['That hole is already taken. Pick another one.', 'החור הזה תפוס. בחרו חור אחר.'],
  'ard.hint.potSpace': ['The potentiometer needs three free holes in a row in the top or bottom half.', 'הפוטנציומטר צריך שלושה חורים פנויים ברצף בחצי העליון או התחתון.'],
  'ard.loadKit': ['Load starter kit', 'טעינת ערכת התחלה'],
  'ard.clearBoard': ['Clear board', 'ניקוי הלוח'],
  'ard.send': ['Send', 'שליחה'],
  'ard.newline': ['Newline', 'שורה חדשה'],
  'ard.sendph': ['Type to send to the Uno', 'הקלידו כדי לשלוח ל-Uno'],
  'ard.g.code': ['Run the code and follow the instructions above.', 'הריצו את הקוד ופעלו לפי ההוראות למעלה.'],
  'ard.g.build': ['Build it on the board. This step finishes by itself.', 'בנו את זה על הלוח. השלב יסתיים מעצמו.'],
  'ard.scope': ['Oscilloscope', 'אוסילוסקופ'],
  'scope.ch1': ['Channel 1', 'ערוץ 1'], 'scope.ch2': ['Channel 2', 'ערוץ 2'], 'scope.off': ['Off', 'כבוי'],
  'scope.tdiv': ['Time per division', 'זמן לשנתון'], 'scope.freeze': ['Freeze', 'הקפאה'], 'scope.run': ['Resume', 'המשך'],
  'home.tools': ['Tools', 'כלים'],
  'tools.title': ['Calculators', 'מחשבונים'],
  'tools.sum': ['Ohm\'s law, LED resistor, voltage divider, RC time and resistor colours.', 'חוק אוהם, נגד לנורית, מחלק מתח, זמן RC וצבעי נגד.'],
  'parts.title': ['Parts encyclopedia', 'אנציקלופדיית רכיבים'],
  'parts.sum': ['What each part does, its numbers and its symbol.', 'מה כל רכיב עושה, המספרים שלו והסמל שלו.'],
  'parts.search': ['Search parts', 'חיפוש רכיבים'],
  'parts.none': ['No part matches.', 'אין רכיב שמתאים.'],
  'parts.tip': ['Tip:', 'טיפ:'],
  'home.build': ['Build and test yourself', 'בונים ובודקים'],
  'inst.meter': ['Multimeter', 'רב-מודד'],
  'inst.meter.sum': ['Measure the voltage between any two points of a ready circuit.', 'מדדו מתח בין כל שתי נקודות במעגל מוכן.'],
  'inst.meter.help': ['The red probe is on the point between the two resistors, and the black probe is on the - rail. To move them, tap a hole for the red probe and then a hole for the black one. The reading is the voltage at the red probe minus the voltage at the black one. You can also change the parts and see the reading change.', 'הגשוש האדום נמצא בנקודה שבין שני הנגדים, והגשוש השחור על פס ה--. כדי להזיז אותם, הקישו על חור לגשוש האדום ואחר כך על חור לגשוש השחור. הקריאה היא המתח בגשוש האדום פחות המתח בגשוש השחור. אפשר גם לשנות רכיבים ולראות את הקריאה משתנה.'],
  'inst.scope': ['Oscilloscope', 'אוסילוסקופ'],
  'inst.scope.sum': ['Watch a voltage change over time.', 'צפו במתח שמשתנה לאורך זמן.'],
  'inst.scope.help': ['Press and hold the button: the capacitor charges and the line climbs. Let go: the capacitor empties through the resistor and the line falls. The screen shows the last few seconds of the voltage between the two probes. You can move the probes and change the parts.', 'לחצו על הלחצן והחזיקו: הקבל נטען והקו עולה. עזבו: הקבל מתרוקן דרך הנגד והקו יורד. המסך מראה את השניות האחרונות של המתח בין שני הגשושים. אפשר להזיז את הגשושים ולשנות רכיבים.'],
  'sb.title': ['Sandbox', 'ארגז חול'],
  'sb.sum': ['Build anything with all the parts, save your circuits, and test the tutor.', 'בנו מה שרוצים עם כל הרכיבים, שמרו מעגלים ושאלו את המורה.'],
  'sb.sub': ['Free build', 'בנייה חופשית'],
  'sb.battery': ['Battery voltage', 'מתח הסוללה'],
  'sb.meter': ['Multimeter', 'רב-מודד'],
  'sb.clear': ['Clear board', 'ניקוי הלוח'],
  'sb.examples': ['Examples', 'דוגמאות'],
  'sb.save': ['Save', 'שמירה'],
  'sb.load': ['Load', 'טעינה'],
  'sb.slot': ['Slot {n}', 'חריץ {n}'],
  'sb.empty': ['empty', 'ריק'],
  'sb.saved': ['Saved.', 'נשמר.'],
  'sb.loaded': ['Loaded.', 'נטען.'],
  'sb.gate': ['Gate type', 'סוג שער'],
  'sb.scope': ['Scope on the probes', 'אוסילוסקופ על הגשושים'],
  'sb.ex.led': ['LED and resistor', 'נורית ונגד'],
  'sb.ex.div': ['Voltage divider', 'מחלק מתח'],
  'sb.ex.rc': ['RC charger', 'מטען RC'],
  'sb.ex.tr': ['Transistor switch', 'מתג טרנזיסטור'],
  'sb.ex.and': ['AND gate', 'שער AND'],
  'sb.goal': ['Goal', 'המטרה'],
  'sb.solved': ['Solved! Well done.', 'נפתר! כל הכבוד.'],
  'sb.hint': ['Show hint', 'הצגת רמז'],
  'sb.nextch': ['Next challenge', 'האתגר הבא'],
  'sb.allch': ['All challenges', 'כל האתגרים'],
  'ch.title': ['Challenges', 'אתגרים'],
  'ch.sum': ['Open puzzles with a goal. The app checks your circuit.', 'חידות פתוחות עם מטרה. האפליקציה בודקת את המעגל.'],
  'tutor.btn': ['Tutor', 'מורה'],
  'tutor.title': ['Tutor', 'מורה פרטי'],
  'tutor.check': ['What I see in your circuit', 'מה אני רואה במעגל שלך'],
  'tutor.ask': ['Ask a question', 'שאלו שאלה'],
  'tutor.ph': ['For example: why does an LED need a resistor?', 'למשל: למה נורית צריכה נגד?'],
  'tutor.send': ['Ask', 'שאל'],
  'tutor.none': ['I do not know that one. Try the parts encyclopedia or the calculators.', 'אין לי תשובה לזה. נסו את אנציקלופדיית הרכיבים או את המחשבונים.'],
  'tutor.ai.title': ['Get answers from Claude (optional)', 'תשובות מ-Claude (לא חובה)'],
  'tutor.ai.help': ["Paste your own Claude API key to get full answers from Claude, an AI model made by Anthropic. Each question uses your account and costs a little money.", 'הדביקו מפתח API משלכם של Claude כדי לקבל תשובות מלאות מ-Claude, מודל בינה מלאכותית של Anthropic. כל שאלה משתמשת בחשבון שלכם ועולה מעט כסף.'],
  'tutor.ai.link': ['How to get a key', 'איך משיגים מפתח'],
  'tutor.ai.privacy': ['The key is saved only in this browser and is sent only to Anthropic. Anyone who uses this browser can use it, so do not save it on a shared computer.', 'המפתח נשמר רק בדפדפן הזה ונשלח רק ל-Anthropic. כל מי שמשתמש בדפדפן הזה יכול להשתמש בו, לכן אל תשמרו אותו במחשב משותף.'],
  'tutor.ai.ph': ['Claude API key', 'מפתח API של Claude'],
  'tutor.ai.save': ['Save key', 'שמירת המפתח'],
  'tutor.ai.on': ['Claude is on: your questions go to Claude', 'Claude פעיל: השאלות שלכם נשלחות ל-Claude'],
  'tutor.ai.remove': ['Remove key', 'הסרת המפתח'],
  'tutor.ai.wait': ['Asking Claude...', 'שואלים את Claude...'],
  'tutor.ai.from': ['Answer from Claude', 'תשובה מ-Claude'],
  'tutor.noteAi': ['Questions go to Claude, an AI model, and its answers can contain mistakes. The circuit check above works offline from rules.', 'השאלות נשלחות ל-Claude, מודל בינה מלאכותית, והתשובות שלו עלולות לכלול טעויות. בדיקת המעגל למעלה עובדת בלי אינטרנט לפי כללים.'],
  'tutor.err.nokey': ['There is no API key saved.', 'לא נשמר מפתח API.'],
  'tutor.err.auth': ['Claude did not accept the key. Check it, or remove it and paste it again.', 'Claude לא קיבל את המפתח. בדקו אותו, או הסירו אותו והדביקו שוב.'],
  'tutor.err.rate': ['Too many questions in a short time. Wait a minute and ask again.', 'יותר מדי שאלות בזמן קצר. חכו דקה ושאלו שוב.'],
  'tutor.err.overloaded': ['Claude is busy right now. Try again in a moment.', 'Claude עמוס כרגע. נסו שוב בעוד רגע.'],
  'tutor.err.network': ['Could not reach Claude. Check your internet connection.', 'לא הצלחנו להגיע ל-Claude. בדקו את החיבור לאינטרנט.'],
  'tutor.err.refusal': ['Claude did not answer this question.', 'Claude לא ענה על השאלה הזו.'],
  'tutor.err.empty': ['Claude sent an empty answer. Try asking again.', 'Claude שלח תשובה ריקה. נסו לשאול שוב.'],
  'tutor.err.http': ['Something went wrong (code {status}). Try again.', 'משהו השתבש (קוד {status}). נסו שוב.'],
  'tutor.err.offline': ['Here is the offline answer instead:', 'במקום זה, הנה התשובה שעובדת בלי אינטרנט:'],
  'tutor.note': ['The tutor works offline from rules and a glossary. It is not an AI model.', 'המורה עובד בלי אינטרנט לפי כללים ומילון מונחים. הוא לא מודל בינה מלאכותית.'],
  'quiz.title': ['Quiz', 'חידון'],
  'quiz.sum': ['Ten random questions from all the lessons.', 'עשר שאלות אקראיות מכל השיעורים.'],
  'quiz.q': ['Question {n} of {m}', 'שאלה {n} מתוך {m}'],
  'quiz.start': ['Start the quiz', 'התחלת החידון'],
  'quiz.result': ['You got {r} of {m} right ({p})', 'ענית נכון על {r} מתוך {m} ({p})'],
  'quiz.best': ['Best score: {p}', 'התוצאה הטובה ביותר: {p}'],
  'quiz.again': ['Try again', 'עוד פעם'],
  'badges.title': ['Badges', 'תגים'],
  'badges.sum': ['{n} of {m} earned', '{n} מתוך {m} הושגו'],
  'badges.locked': ['Locked', 'נעול'],
  'home.reset.badges': ['Reset progress and badges', 'איפוס התקדמות ותגים'],
  'ard.free': ['Free lab', 'מעבדה חופשית'],
  'ard.freeSum': ['Wire your own circuit to an Uno and write any sketch.', 'חברו מעגל משלכם ל-Uno וכתבו כל תוכנית.'],
  'color.red': ['Red', 'אדום'], 'color.black': ['Black', 'שחור'], 'color.blue': ['Blue', 'כחול'], 'color.green': ['Green', 'ירוק'],
  'color.yellow': ['Yellow', 'צהוב'], 'color.orange': ['Orange', 'כתום'], 'color.white': ['White', 'לבן'],
  'ard.p.d13': ['red LED with a resistor (220 Ω on the Uno, 100 Ω on the ESP32)', 'נורית אדומה עם נגד (220 Ω ב-Uno, 100 Ω ב-ESP32)'],
  'ard.p.d8': ['yellow LED with a resistor', 'נורית צהובה עם נגד'],
  'ard.p.d9': ['green LED with a 220 Ω resistor (PWM, use analogWrite)', 'נורית ירוקה עם נגד 220 Ω (PWM, אפשר analogWrite)'],
  'ard.p.d2': ['push button to ground (use INPUT_PULLUP)', 'לחצן לאדמה (השתמשו ב-INPUT_PULLUP)'],
  'ard.p.a0': ['potentiometer between 5 V and ground', 'פוטנציומטר בין 5 V לאדמה'],
  'ard.pot': ['Turn the potentiometer', 'סובבו את הפוטנציומטר'],
  'ard.examples': ['Examples', 'דוגמאות'],
  'ard.run': ['Run', 'הרצה'],
  'ard.stop': ['Stop', 'עצירה'],
  'ard.reset': ['Reset board', 'איפוס הלוח'],
  'ard.code': ['Arduino code', 'קוד Arduino'],
  'ard.serial': ['Serial monitor', 'מוניטור סריאלי'],
  'ard.clear': ['Clear', 'ניקוי'],
  'ard.st.idle': ['Ready. Press Run.', 'מוכן. לחצו על הרצה.'],
  'ard.st.running': ['Running', 'רץ'],
  'ard.st.stopped': ['Stopped', 'נעצר'],
  'ard.st.done': ['The program finished.', 'התוכנית הסתיימה.'],
  'ard.err.line': ['Line {n}:', 'שורה {n}:'],
  'ard.err.generic': ['Something is wrong with the code.', 'יש בעיה בקוד.'],
  'ard.err.unexpected': ['Unexpected {name}. Check the code around here.', 'הופיע {name} במקום לא צפוי. בדקו את הקוד באזור הזה.'],
  'ard.err.expected': ['Expected {name} here.', 'חסר כאן {name}.'],
  'ard.err.eof': ['The code ended too early. A closing bracket may be missing.', 'הקוד נגמר מוקדם מדי. אולי חסר סוגר.'],
  'ard.err.char': ['Unknown character {name}.', 'תו לא מוכר {name}.'],
  'ard.err.string': ['A quote is not closed.', 'מרכאות לא נסגרו.'],
  'ard.err.lvalue': ['Cannot assign to that.', 'אי אפשר לשים ערך בזה.'],
  'ard.err.nosetup': ['The program needs a setup() function.', 'לתוכנית חסרה הפונקציה setup().'],
  'ard.err.noloop': ['The program needs a loop() function.', 'לתוכנית חסרה הפונקציה loop().'],
  'ard.err.undef': ['{name} is not declared.', 'המשתנה {name} לא הוגדר.'],
  'ard.err.undefFn': ['There is no function called {name}.', 'אין פונקציה בשם {name}.'],
  'ard.err.argc': ['Wrong number of arguments for {name}.', 'מספר הארגומנטים של {name} שגוי.'],
  'ard.err.index': ['{name} was used outside its size.', 'פנייה אל {name} מחוץ לגודל המערך.'],
  'ard.err.array': ['{name} is an array. Use it with an index like {name}[0].', '{name} הוא מערך. פנו אליו עם אינדקס, למשל {name}[0].'],
  'ard.err.stack': ['{name} called itself too many times.', 'הפונקציה {name} קראה לעצמה יותר מדי פעמים.'],
  'ard.err.type': ['That operation does not work on text.', 'הפעולה הזאת לא עובדת על טקסט.'],
  'ard.burned': ['An LED burned out. Press Reset board to replace it, and use a resistor.', 'נורית נשרפה. לחצו על איפוס הלוח כדי להחליף אותה, והשתמשו בנגד.'],
  'ard.overload': ['Pin {pin} is delivering more than 40 mA, which is more than an Arduino pin can take.', 'פין {pin} מספק יותר מ-40 mA, יותר ממה שפין של Arduino מסוגל לתת.'],
  'home.reset': ['Reset progress', 'איפוס התקדמות'],
  'reset.confirm': ['Erase all progress? This cannot be undone.', 'למחוק את כל ההתקדמות? אי אפשר לבטל את הפעולה.'],
  'reset.yes': ['Erase', 'מחיקה'],
  'reset.no': ['Cancel', 'ביטול'],
  'lesson.home': ['Home', 'בית'],
  'lesson.homeAria': ['Back to the lesson list', 'חזרה לרשימת השיעורים'],
  'lesson.step': ['Step {n} of {m}', 'שלב {n} מתוך {m}'],
  'lesson.meter': ['Multimeter', 'רב-מודד'],
  'lesson.fit': ['Fit board', 'כל הלוח'],
  'lesson.fitAria': ['Show the whole board', 'הצגת כל הלוח'],
  'lesson.notFound': ['Lesson not found.', 'השיעור לא נמצא.'],
  'lesson.loadError': ['Could not load the lessons.', 'לא הצלחנו לטעון את השיעורים.'],
  'board.title': ['Breadboard', 'לוח ניסויים'],
  'schem.title': ['Schematic', 'סכמה'],
  'schem.toggle': ['Show or hide the schematic', 'הצגה או הסתרה של הסכמה'],
  'nav.back': ['Back', 'הקודם'],
  'nav.next': ['Next', 'הבא'],
  'nav.finish': ['Finish', 'סיום'],
  'hint.tapFirst': ['Tap a hole on a highlighted strip.', 'הקישו על חור בפס המסומן.'],
  'hint.tapSecond': ['Now tap the second hole.', 'עכשיו הקישו על החור השני.'],
  'hint.wrongStrip': ['That hole is on the wrong strip. Use a highlighted one.', 'החור הזה לא בפס הנכון. בחרו בפס מסומן.'],
  'hint.occupied': ['That hole is already taken. Pick another one.', 'החור הזה תפוס. בחרו חור אחר.'],
  'hint.potSpace': ['The potentiometer needs three free holes in a row. Pick another spot.', 'הפוטנציומטר צריך שלושה חורים פנויים ברצף. בחרו מקום אחר.'],
  'hint.placed': ['Placed!', 'הרכיב במקומו!'],
  'hint.exploreCol': ['Tap any hole in the middle of the board.', 'הקישו על חור כלשהו באמצע הלוח.'],
  'hint.exploreRail': ['Tap a hole on one of the long rails.', 'הקישו על חור באחד הפסים הארוכים.'],
  'hint.exploreWrong': ['Not that kind of strip. Try the highlighted idea above.', 'זה לא סוג הפס המתאים. נסו לפי ההוראה למעלה.'],
  'hint.measureRed': ['Tap the hole for the red probe (highlighted).', 'הקישו על החור של הגשוש האדום (מסומן).'],
  'hint.measureBlack': ['Now tap the hole for the black probe (highlighted).', 'עכשיו הקישו על החור של הגשוש השחור (מסומן).'],
  'hint.measureWrong': ['Move the probes to the highlighted strips.', 'העבירו את הגשושים לפסים המסומנים.'],
  'hint.do.select': ['Tap the part to select it.', 'הקישו על הרכיב כדי לבחור בו.'],
  'hint.do.flip': ['Select the part and press Flip.', 'בחרו ברכיב ולחצו על ״הפוך״.'],
  'hint.do.remove': ['Select the part and press Remove.', 'בחרו ברכיב ולחצו על ״הסר״.'],
  'hint.do.replace': ['Select the burned LED and press Replace.', 'בחרו בנורית השרופה ולחצו על ״החלף״.'],
  'hint.do.set': ['Select the resistor and pick a value.', 'בחרו בנגד ובחרו ערך.'],
  'hint.do.wait': ['Keep going and watch the part card or the meter.', 'המשיכו וצפו בכרטיס הרכיב או ברב-מודד.'],
  'hint.do.toggle': ['Tap the switch to flip it.', 'הקישו על המתג כדי להפוך אותו.'],
  'hint.do.press': ['Press and hold the button.', 'לחצו והחזיקו את הלחצן.'],
  'hint.do.turn': ['Select the potentiometer and move the slider.', 'בחרו בפוטנציומטר והזיזו את המחוון.'],
  'step.done': ['Done!', 'בוצע!'],
  'quiz.wrong': ['Not quite. Try again.', 'לא בדיוק. נסו שוב.'],
  'quiz.right': ['Correct!', 'נכון!'],
  'meter.title': ['Voltmeter', 'מד מתח'],
  'meter.hint': ['Tap two holes: red first, then black.', 'הקישו על שני חורים: קודם אדום ואז שחור.'],
  'meter.one': ['Tap a second hole for the black probe.', 'הקישו על חור שני עבור הגשוש השחור.'],
  'card.close': ['Close', 'סגירה'],
  'card.v': ['Voltage', 'מתח'],
  'card.i': ['Current', 'זרם'],
  'card.p': ['Power', 'הספק'],
  'card.value': ['Value', 'ערך'],
  'card.flip': ['Flip', 'הפוך'],
  'card.replace': ['Replace', 'החלף'],
  'card.remove': ['Remove', 'הסר'],
  'card.pressed': ['Pressed', 'לחוץ'],
  'card.released': ['Released', 'לא לחוץ'],
  'card.hot': ['Over its 1/4 W rating! It is overheating.', 'מעל ההספק המותר של <bdi dir="ltr">1/4 W</bdi>! הנגד מתחמם יתר על המידה.'],
  'card.burned': ['Burned out', 'שרופה'],
  'card.lit': ['Lit', 'דולקת'],
  'card.off': ['Off', 'כבויה'],
  'card.slider': ['Resistance, 0 Ω to 10 kΩ', 'התנגדות, מ-0 Ω עד 10 kΩ'],
  'card.rA': ['Wiper to A', 'מהמגלשה ל-A'],
  'part.battery': ['9 V battery', 'סוללת 9 וולט'],
  'part.wire': ['Wire', 'חוט'],
  'part.resistor': ['Resistor', 'נגד'],
  'part.led': ['LED', 'נורית LED'],
  'part.button': ['Push button', 'לחצן'],
  'part.pot': ['Potentiometer', 'פוטנציומטר'],
  'part.transistor': ['NPN transistor', 'טרנזיסטור NPN'],
  'part.gate': ['Logic gate', 'שער לוגי'],
  'part.switch': ['Switch', 'מתג'],
  'card.high': ['Output HIGH', 'יציאה גבוהה'],
  'card.low': ['Output LOW', 'יציאה נמוכה'],
  'card.on': ['Up: connected to +', 'למעלה: מחובר ל-+'],
  'card.offsw': ['Down: connected to -', 'למטה: מחובר ל--'],
  'card.tr.off': ['Off: no base current', 'כבוי: אין זרם בסיס'],
  'card.tr.act': ['Amplifying: collector current is the gain times the base current', 'מגביר: זרם הקולט הוא ההגבר כפול זרם הבסיס'],
  'card.tr.sat': ['Fully on (saturated)', 'פתוח לגמרי (רוויה)'],
  'part.diode': ['Diode', 'דיודה'],
  'part.capacitor': ['Capacitor', 'קבל'],
  'card.conducting': ['Conducting', 'מוליכה'],
  'card.blocking': ['Blocking', 'חוסמת'],
  'card.charge': ['Stored voltage', 'מתח אגור'],
  'toast.burn': ['The LED burned out! {i} is far above the 20 mA it can take.', 'הנורית נשרפה! {i} זה הרבה מעל 20 mA שהיא מסוגלת לעמוד בהם.'],
  'banner.short': ['Short circuit! The battery is pushing {i} through almost no resistance. Check your wires.', 'קצר חשמלי! הסוללה דוחפת {i} כמעט בלי התנגדות. בדקו את החוטים.'],
  'complete.title': ['Lesson complete!', 'השיעור הושלם!'],
  'complete.next': ['Next lesson', 'השיעור הבא'],
  'complete.home': ['Home', 'בית'],
  'complete.last': ['That was the last lesson in this unit. More is on the way.', 'זה היה השיעור האחרון ביחידה. עוד תוכן בדרך.'],
};

export const STRINGS = S;
const listeners = new Set();
let lang = 'en';

export function detect() {
  const saved = store.getLang();
  if (saved === 'he' || saved === 'en') return saved;
  const nav = globalThis.navigator?.language || '';
  return /^he\b/i.test(nav) || /^iw\b/i.test(nav) ? 'he' : 'en';
}

function apply() {
  const d = globalThis.document?.documentElement;
  if (!d) return;
  d.setAttribute('lang', lang);
  d.setAttribute('dir', lang === 'he' ? 'rtl' : 'ltr');
}

export function setLang(l, persist = true) {
  lang = l === 'he' ? 'he' : 'en';
  if (persist) store.setLang(lang);
  apply();
  for (const fn of listeners) fn(lang);
}
export const getLang = () => lang;
export const initLang = () => { lang = detect(); apply(); return lang; };
export const onLang = fn => { listeners.add(fn); return () => listeners.delete(fn); };

export function t(key, vars) {
  const e = S[key];
  let s = e ? e[lang === 'he' ? 1 : 0] : key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

export const L = o => (o ? (o[lang] ?? o.en ?? o.he ?? '') : '');

// A value with units that must read left to right inside Hebrew text.
export const ltr = s => `<bdi dir="ltr">${s}</bdi>`;

// Wraps every number+unit run ("819 mA", "4.7 kΩ", "1/4 W") in an isolated LTR <bdi>, so it keeps its
// order inside Hebrew text. Leaves HTML tags, <code> and existing <bdi> content untouched.
const UNIT_RUN = /((?:(?<![\p{L}\d.\/-])-)?(?<![\w.\/])\d+(?:[.,]\d+)?(?:\/\d+)?)(\s?)(µA|mA|A|µV|mV|V|kΩ|MΩ|Ω|mW|W|µF|mF|F|s)(?![A-Za-z0-9µΩ])/gu;
export function bidi(html) {
  if (!html) return html;
  let skip = 0;
  return String(html).split(/(<[^>]*>)/).map(part => {
    if (part.startsWith('<') && part.endsWith('>')) {
      const m = /^<(\/?)(code|bdi)\b/i.exec(part);
      if (m) skip = Math.max(0, skip + (m[1] ? -1 : 1));
      return part;
    }
    return skip ? part : part.replace(UNIT_RUN, (_, n, sp, u) => `<bdi dir="ltr">${n}${sp}${u}</bdi>`);
  }).join('');
}
