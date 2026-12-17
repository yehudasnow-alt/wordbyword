// אוצר המילים. כל שורה:
// מילה | תרגום | אימוג'י | חלקי איות (מופרדים ב-.) | משפט עם {} במקום המילה | תרגום המשפט | 3 מסיחים
// כדי להוסיף או לתקן מילה - עורכים רק את הקובץ הזה.
const G8 = `
age|גיל|🎂|a.g.e|We are the same {}. We are both 14.|אנחנו באותו גיל. שנינו בני 14.|street,meat,honey
buy|לקנות|🛒|b.u.y|I want to {} milk at the shop.|אני רוצה לקנות חלב בחנות.|grow,wear,watch
cheese|גבינה|🧀|ch.ee.s.e|I eat bread and {} for breakfast.|אני אוכל לחם וגבינה לארוחת בוקר.|street,money,clothes
children|ילדים|🧒|ch.i.l.d.r.e.n|The {} play in the park.|הילדים משחקים בפארק.|cheese,clothes,potato
clothes|בגדים|👕|c.l.o.th.e.s|I wash my {} in the washing machine.|אני מכבס את הבגדים שלי במכונת הכביסה.|street,year,country
color|צבע|🎨|c.o.l.o.r|Blue is a nice {}.|כחול הוא צבע יפה.|potato,market,money
country|מדינה|🌍|c.ou.n.t.r.y|Israel is a small {}.|ישראל היא מדינה קטנה.|color,potato,honey
different|שונה|🔀|d.i.ff.e.r.e.n.t|The two pictures are not the same. They are {}.|שתי התמונות לא אותו דבר. הן שונות.|hungry,half,money
family|משפחה|🏡|f.a.m.i.l.y|There are six people in my {}.|יש שש נפשות במשפחה שלי.|potato,color,cheese
favorite|הכי אהוב|⭐|f.a.v.o.r.i.t.e|Pizza is my {} food. I love it!|פיצה היא האוכל הכי אהוב עליי. אני מת על זה!|hungry,half,ready
find out|לגלות|🔍|f.i.n.d._.ou.t|I want to {} who won the game.|אני רוצה לגלות מי ניצח במשחק.|wear,grow,buy
grow|לגדול|🌱|g.r.o.w|Flowers {} in the garden.|פרחים גדלים בגינה.|buy,watch,wear
half|חצי|🌓|h.a.l.f|You eat one {} of the pizza, and I eat the other.|אתה אוכל חצי אחד של הפיצה, ואני אוכל את השני.|street,year,age
hard|קשה|🪨|h.a.r.d|This test is not easy. It is {}.|המבחן הזה לא קל. הוא קשה.|hungry,honey,money
honey|דבש|🍯|h.o.n.e.y|Bees make {}.|דבורים מייצרות דבש.|potato,clothes,money
hungry|רעב|😋|h.u.n.g.r.y|I am {}. I want to eat.|אני רעב. אני רוצה לאכול.|favorite,year,street
market|שוק|🏪|m.a.r.k.e.t|We buy fruit and vegetables at the {}.|אנחנו קונים פירות וירקות בשוק.|age,color,problem
meat|בשר|🥩|m.ea.t|A hamburger is made of {}.|המבורגר עשוי מבשר.|honey,money,clothes
money|כסף|💵|m.o.n.e.y|I need {} to buy a new phone.|אני צריך כסף כדי לקנות טלפון חדש.|meat,street,cheese
own|משלי|🔑|o.w.n|I don't share a room. I have my {} room.|אני לא חולק חדר. יש לי חדר משלי.|hungry,year,meat
pick|לבחור|👉|p.i.ck|Please {} one card from my hand.|בבקשה תבחר קלף אחד מהיד שלי.|grow,wear,street
picture|תמונה|🖼️|p.i.c.t.u.r.e|I took a {} with my phone.|צילמתי תמונה עם הטלפון שלי.|potato,street,age
piece|חתיכה|🍰|p.ie.c.e|Can I have a {} of cake?|אפשר לקבל חתיכת עוגה?|year,street,problem
place|מקום|📍|p.l.a.c.e|The beach is a good {} to swim.|הים הוא מקום טוב לשחות בו.|potato,color,meat
potato|תפוח אדמה|🥔|p.o.t.a.t.o|You can make chips from a {}.|אפשר להכין צ'יפס מתפוח אדמה.|street,color,picture
problem|בעיה|⚠️|p.r.o.b.l.e.m|My phone doesn't work. I have a {}.|הטלפון שלי לא עובד. יש לי בעיה.|potato,color,street
ready|מוכן|✅|r.ea.d.y|Are you {} to go? Yes, let's go!|אתה מוכן לצאת? כן, יאללה!|half,favorite,meat
street|רחוב|🚦|s.t.r.ee.t|Look left and right before you cross the {}.|תסתכל ימינה ושמאלה לפני שאתה חוצה את הרחוב.|honey,age,potato
watch|לצפות|👀|w.a.t.ch|I like to {} soccer games.|אני אוהב לצפות במשחקי כדורגל.|wear,grow,honey
wear|ללבוש|🧥|w.ea.r|It is cold today. I will {} a coat.|קר היום. אני אלבש מעיל.|grow,watch,find out
year|שנה|📅|y.ea.r|There are 12 months in a {}.|יש 12 חודשים בשנה.|street,market,age
everything|הכול|📦|e.v.er.y.th.ing|He was so hungry, he ate {} on the table.|הוא היה כל כך רעב שהוא אכל את הכול מהשולחן.|street,year,favorite
nuts|אגוזים|🥜|n.u.t.s|Almonds are my favorite {}.|שקדים הם האגוזים הכי אהובים עליי.|clothes,children,money
`;
const G9 = `
adventure|הרפתקה|🧭|a.d.v.e.n.t.u.r.e|Our trip to the jungle was a big {}.|הטיול שלנו לג'ונגל היה הרפתקה גדולה.|dessert,teaspoon,flour
album|אלבום|📔|a.l.b.u.m|I keep all my photos in this {}.|אני שומר את כל התמונות שלי באלבום הזה.|flight,heart,degree
amazing|מדהים|🤩|a.m.a.z.ing|Wow! The view from here is {}!|וואו! הנוף מכאן מדהים!|in half,job,degree
business|עסק|💼|b.u.s.i.n.e.ss|My uncle has a small {}. He sells shoes.|לדוד שלי יש עסק קטן. הוא מוכר נעליים.|flour,heart,degree
change|שינוי|🔄|ch.a.n.g.e|We made a small {} in the plan.|עשינו שינוי קטן בתוכנית.|dessert,flour,photographer
check|לבדוק|☑️|ch.e.ck|Please {} your answers before you finish.|בבקשה תבדוק את התשובות שלך לפני שאתה מסיים.|land,worry,taste
communicate|לתקשר|💬|c.o.mm.u.n.i.c.a.t.e|We {} with friends by phone and email.|אנחנו מתקשרים עם חברים בטלפון ובמייל.|land,taste,check
degree|מעלה (חום)|🌡️|d.e.g.r.ee|It is one {} warmer today than yesterday.|היום חם במעלה אחת יותר מאתמול.|job,heart,teaspoon
dessert|קינוח|🍨|d.e.ss.er.t|After dinner we eat ice cream for {}.|אחרי ארוחת הערב אנחנו אוכלים גלידה לקינוח.|flour,equipment,flight
equipment|ציוד|🎒|e.q.u.i.p.m.e.n.t|You need special {} to climb a mountain.|צריך ציוד מיוחד כדי לטפס על הר.|heart,dessert,flour
exciting|מרגש|🎢|e.x.c.i.t.ing|The last minute of the game was very {}!|הדקה האחרונה של המשחק הייתה מאוד מרגשת!|tiny,in half,job
feel|להרגיש|😊|f.ee.l|I {} happy when I am with my friends.|אני מרגיש שמח כשאני עם החברים שלי.|land,check,taste
flat|שטוח|🫓|f.l.a.t|Pita bread is round and {}.|פיתה היא עגולה ושטוחה.|job,landing,flight
flight|טיסה|✈️|f.l.igh.t|Our {} to London takes five hours.|הטיסה שלנו ללונדון לוקחת חמש שעות.|flour,heart,dessert
flour|קמח|🌾|f.l.ou.r|You need {}, water and salt to make bread.|צריך קמח, מים ומלח כדי להכין לחם.|flight,degree,album
hard|קשה|🪨|h.a.r.d|This bread is old and {}. I can't bite it!|הלחם הזה ישן וקשה. אני לא מצליח לנגוס בו!|job,landing,degree
heart|לב|❤️|h.ea.r.t|My {} beats fast when I run.|הלב שלי דופק מהר כשאני רץ.|flour,album,flight
in half|לחצי|✂️|i.n._.h.a.l.f|Cut the sandwich {} so we can share it.|תחתוך את הכריך לחצי כדי שנוכל להתחלק.|worry,degree,passenger
in the end|בסוף|🏁|in._.the._.e.n.d|We were lost for hours, but {} we found the way.|הלכנו לאיבוד במשך שעות, אבל בסוף מצאנו את הדרך.|in half,teaspoon,part of
job|עבודה|👷|j.o.b|My brother has a new {} in a restaurant.|לאח שלי יש עבודה חדשה במסעדה.|flight,degree,landing
land|לנחות|🛬|l.a.n.d|The plane will {} in ten minutes.|המטוס ינחת בעוד עשר דקות.|taste,worry,check
landing|נחיתה|🪂|l.a.n.d.ing|The pilot made a soft {}, and everybody clapped.|הטייס עשה נחיתה רכה, וכולם מחאו כפיים.|album,heart,degree
make sure|לוודא|🔒|m.a.k.e._.s.u.r.e|Please {} that the door is locked.|בבקשה תוודא שהדלת נעולה.|land,taste,would love to
of course|כמובן|👍|o.f._.c.ou.r.s.e|Can you help me? Yes, {}!|אתה יכול לעזור לי? כן, כמובן!|in half,part of,tiny
part of|חלק מ...|🧩|p.a.r.t._.o.f|The wing is {} the plane.|הכנף היא חלק מהמטוס.|in half,would love to,worry
passenger|נוסע|🧳|p.a.ss.e.n.g.er|Every {} on the plane must sit down now.|כל נוסע במטוס חייב לשבת עכשיו.|degree,teaspoon,dessert
photographer|צלם|📸|ph.o.t.o.g.r.a.ph.er|The {} took beautiful pictures of the mountains.|הצלם צילם תמונות יפות של ההרים.|flour,degree,equipment
safe|בטוח|🛡️|s.a.f.e|Wear a helmet to stay {}.|חבוש קסדה כדי להישאר בטוח.|flour,job,in half
taste|לטעום|👅|t.a.s.t.e|Do you want to {} my soup?|אתה רוצה לטעום את המרק שלי?|land,worry,communicate
teaspoon|כפית|🥄|t.ea.s.p.oo.n|I put one {} of sugar in my tea.|אני שם כפית אחת של סוכר בתה שלי.|passenger,degree,flight
the air|האוויר|💨|the._.a.i.r|The balloon is high up in {}.|הבלון גבוה למעלה באוויר.|the same,would love to,amazing
the same|אותו דבר|🟰|the._.s.a.m.e|We have {} phone. Both are black.|יש לנו אותו טלפון. שניהם שחורים.|the air,in half,of course
tiny|זעיר|🐜|t.i.n.y|An ant is a {} animal.|נמלה היא חיה זעירה.|flour,job,landing
What's it like?|איך זה?|🤔|What's._.it._.like.?|- I live in Eilat. - {} - It is hot and fun!|- אני גר באילת. - איך זה? - חם וכיף!|in half,tiny,the air
worry|לדאוג|😟|w.o.rr.y|Don't {}, we have a lot of time.|אל תדאג, יש לנו הרבה זמן.|land,taste,communicate
would love to|הייתי שמח ל...|🙌|w.ou.l.d._.love._.to|I {} visit New York one day.|הייתי שמח לבקר בניו יורק יום אחד.|the same,part of,in half
`;
const parse = t => t.trim().split('\n').map((l, i) => {
  const [en, he, pic, parts, gap, heGap, x] = l.split('|');
  return { i, en, he, pic, parts: parts.split('.').map(p => p === '_' ? ' ' : p), gap, heGap, x: x.split(',') };
});
export const CLASSES = {
  8: { id: 8, name: "כיתה ח׳", title: 'עמק הביצים', words: parse(G8) },
  9: { id: 9, name: "כיתה ט׳", title: 'ממלכת הדמדומים', words: parse(G9) },
};
// תשובות נוספות שמתקבלות כשכותבים את הפירוש בעברית
export const ALT = { clothes: 'בגד,לבוש', country: 'ארץ', different: 'אחר,שונים', favorite: 'אהוב,מועדף', 'find out': 'לברר,למצוא', grow: 'לצמוח,גדל', half: 'מחצית', own: 'שלי,עצמי,של עצמי,בעצמו', pick: 'לקטוף,לבחור', picture: 'ציור,צילום', piece: 'פיסה,חלק', potato: 'תפוד,תפוחי אדמה', watch: 'לראות,להסתכל', wear: 'לובש', everything: 'כל דבר,כולם', nuts: 'אגוז', amazing: 'נהדר,מופלא', business: 'עסקים', change: 'להחליף,לשנות', check: 'בדיקה', degree: 'מעלה,חום,תואר', exciting: 'מלהיב,מותח', feel: 'מרגיש', flat: 'ישר', 'in half': 'חצי,בחצי', 'in the end': 'לבסוף,בסופו של דבר', job: 'משרה', land: 'נוחת', landing: 'נחיתות', 'make sure': 'להבטיח,לבדוק', 'of course': 'ברור,בטח,בוודאי', 'part of': 'חלק,חלק מ', photographer: 'צלמת', safe: 'מוגן', teaspoon: 'כפית קטנה', 'the air': 'אוויר', 'the same': 'אותו,זהה,אותו הדבר', tiny: 'קטנטן,פצפון,קטן מאוד', "What's it like?": 'איך זה,איך שם', worry: 'דאגה', 'would love to': 'הייתי שמח,הייתי רוצה,אשמח', passenger: 'נוסעים', children: 'ילד', hard: 'קשה' };
