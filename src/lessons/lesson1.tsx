import type { LessonContent } from "./types";

/** Law 1: no entry. */
export const lesson1: LessonContent = {
  number: 1,
  title: "אין כניסה!",
  cardImage: { src: "./assets/lesson-1.webp", alt: "ילד עם תיק על הגב מביט בשלט אין כניסה" },
  intro: {
    image: { src: "./assets/intro-no-entry.webp", phoneSrc: "./assets/intro-no-entry-phone.webp", alt: "ילד עומד ליד שלט אין כניסה ומביט בו" },
    trafficText: "שלט ‘אין כניסה’ אוסר על הנהג להכנס לשטח מסוים. כניסה לשטח זה מהווה סכנה.",
    trafficWarning: "על נהג הנכנס בשלט אין כניסה לשלם קנס של כ - 500 ש”ח.",
    socialText: (
      <p>
        לא נגע בחפצים פרטיים של אדם אחר.
        <br />
        לא נכנס לשטח או לחדר של אדם אחר ללא רשות.
        <br />
        ולא נשאל שאלות בנושאים שהאחר לא רוצה לדבר עליהם.
      </p>
    ),
  },
  drive: {
    instruction: (
      <>
        בוא נצא לנסיעה! סע בכביש, שים לב לתמרורים <br className="max-lg:hidden" />
        <span className="lg:whitespace-nowrap">ובחר לאן לפנות. שים לב לא להיכנס ל״אין כניסה״&nbsp;🚫</span>
      </>
    ),
  },
  video: {
    instruction:
      "צפה בסרטון שבו כותב החוק מסביר מה זה “אין כניסה” גם במצבים חברתיים. תגלה איך לזהות מצבים כאלה ומה כדאי לעשות בהם.",
    title: "כותב החוק מסביר: אין כניסה במצבים חברתיים",
    src: "./assets/social-road.mp4",
    poster: "./assets/social-road-poster.jpg",
  },
  quiz: [
    {
      kind: "pictures",
      question: "קבעתי עם יוני שאבוא אליו אחר הצהריים. אני מגיע לבית שלו והדלת סגורה.\nאם קבענו, זה אומר שאפשר פשוט לפתוח ולהיכנס? 🤔",
      answers: [
        { image: "./assets/door-answer-open.webp", phoneImage: "./assets/door-answer-open-phone.webp", text: "אני אפתח את הדלת ואכנס לבד. יוני הזמין אותי, אז בטח אפשר להיכנס גם בלי לדפוק." },
        { image: "./assets/door-answer-walk-in.webp", phoneImage: "./assets/door-answer-walk-in-phone.webp", text: "לא פותחים דלת בלי לדפוק, אבל אם הדלת פתוחה אני פשוט אכנס." },
        { image: "./assets/door-answer-knock.webp", phoneImage: "./assets/door-answer-knock-phone.webp", text: "זה לא הבית שלי, אז אני אדפוק בדלת ואחכה שיפתחו לי ויזמינו אותי להיכנס." },
      ],
      correct: 2,
    },
    {
      kind: "knock",
      question: "יוני עוד לא פתח לי את הדלת אז אדפוק ואחכה בסבלנות שיפתחו לי 😊\nאבל רגע… איך דופקים בצורה נעימה ומקובלת?",
      instruction:
        "נסו לדפוק על הדלת בעזרת הכפתורים. שימו לב לעוצמה ולקצב:\nלא חזק מדי, לא מהר מדי ולא בלי הפסקה. דפיקות נעימות עוזרות לאנשים להרגיש בנוח לפתוח את הדלת.",
      image: { src: "./assets/quiz-knock-door.webp", alt: "דלת כניסה סגורה של בית" },
    },
    {
      kind: "pictures",
      question: "בבית של יוני אני רואה יומן שכתוב עליו: \"היומן האישי שלי\".\nהאם מותר להציץ ביומן של מישהו אחר? 🤔",
      answers: [
        { image: "./assets/diary-answer-open.webp", phoneImage: "./assets/diary-answer-open-phone.webp", text: "יוני חבר ממש טוב שלי, לכן אני חושב שמותר לי לפתוח ולהסתכל ביומן שלו." },
        { image: "./assets/diary-answer-no-touch.webp", phoneImage: "./assets/diary-answer-no-touch-phone.webp", text: "היומן שייך ליוני, וזה חפץ אישי שלו, ולכן אני לא נוגע ולא מסתכל בו." },
        { image: "./assets/diary-answer-peek.webp", phoneImage: "./assets/diary-answer-peek-phone.webp", text: "ליד יוני אני לא אסתכל כדי שלא יכעס, אבל כשלא יראה אני אציץ קצת." },
      ],
      correct: 1,
    },
    {
      kind: "pictures",
      question: "רציתי לשאול את יוני כמה הוא קיבל במבחן בחשבון.\nאבל שמתי לב שיוני לא מעוניין לדבר על זה. האם עדיין מתאים לשאול אותו? 🤔",
      answers: [
        { image: "./assets/test-answer-sensitive.webp", text: "כיוון שיוני לא מעוניין לדבר על המבחן אני אהיה רגיש ולא אשאל אותו כמה קיבל." },
        { image: "./assets/test-answer-told-mine.webp", text: "אני אשאל אותו, כי אני כבר סיפרתי לו כמה אני קיבלתי, אז גם הוא צריך לספר לי." },
        { image: "./assets/test-answer-convince.webp", text: "כיוון שיוני לא מעוניין לספר זה נעשה מעניין יותר ולכן אני אשכנע אותו לספר לי." },
      ],
      correct: 0,
    },
    {
      kind: "comic",
      question: "תסתכלו על הקומיקס ותחליטו:\nהאם מתאים לשאול את השאלה הזו? 🤔",
      image: "./assets/comic-recess.webp",
      alt: "שני ילדים בחצר בית הספר, אחד מחזיק כדור והשני שואל אותו שאלה",
      speech: "איזה משחק אתה הכי אוהב לשחק בהפסקה?",
      bubble: { left: 5, top: 4, width: 35, height: 21 },
      fits: true,
      explain: "זו שאלה נעימה שלא נוגעת בדברים פרטיים. ככה מכירים חבר טוב יותר 😊",
    },
    {
      kind: "comic",
      question: "תסתכלו על הקומיקס ותחליטו:\nהאם מתאים לשאול את השאלה הזו? 🤔",
      image: "./assets/comic-classroom.webp",
      alt: "שני ילדים בכיתה, אחד שואל והשני נראה לא בנוח",
      speech: "כמה כסף ההורים שלך מרוויחים?",
      bubble: { left: 5, top: 4, width: 35, height: 21 },
      fits: false,
      explain: "כסף של המשפחה הוא נושא פרטי. לא שואלים על זה 🚫",
    },
    {
      kind: "comic",
      question: "תסתכלו על הקומיקס ותחליטו:\nהאם מתאים לשאול את השאלה הזו? 🤔",
      image: "./assets/comic-library.webp",
      alt: "שני ילדים בספרייה, אחד קורא ספר והשני מתעניין",
      speech: "איזה ספר אתה קורא? הוא נראה מעניין!",
      bubble: { left: 5, top: 4, width: 35, height: 21 },
      fits: true,
      explain: "להתעניין במה שחבר אוהב זו שאלה חברית ומתאימה 📚",
    },
    {
      kind: "comic",
      question: "תסתכלו על הקומיקס ותחליטו:\nהאם מתאים לשאול את השאלה הזו? 🤔",
      image: "./assets/comic-shoes.webp",
      alt: "ילד שואל חבר על הנעליים החדשות שלו",
      speech: "כמה עלו הנעליים החדשות שלך?",
      bubble: { left: 5, top: 4, width: 35, height: 21 },
      fits: false,
      explain: "מחיר של דברים שקנו למישהו הוא עניין פרטי. אפשר פשוט להגיד שהנעליים יפות 👟",
    },
    {
      kind: "comic",
      question: "תסתכלו על הקומיקס ותחליטו:\nהאם מתאים לשאול את השאלה הזו? 🤔",
      image: "./assets/comic-note.webp",
      alt: "ילד שואל חבר שמחזיק מכתב מהמורה",
      speech: "מה המורה כתבה עליך במכתב להורים?",
      bubble: { left: 5, top: 4, width: 35, height: 21 },
      fits: false,
      explain: "מכתב מהמורה הוא בין הילד להורים שלו. אם ירצה, הוא יספר לבד ✉️",
    },
  ],
  home: {
    text: (
      <>
        <p>
          מצורף קובץ תמרורי אין כניסה.
          <br />
          גזרו אותם והדביקו במקומות המתאימים ברחבי הבית או הכיתה.
        </p>
        <p className="mt-[1.5em] font-bold">
          חשבו: אילו חפצים / ארונות / חדרים נחשבים פרטיים לאדם אחר? חבר או אח?
          <br />
          הדביקו עליהם מדבקת אין כניסה.
        </p>
        <p>אבל רגע, זכרו לשאול את רשותם לפני ההדבקה - הסבירו להם מדוע אתם מדביקים תמרור זה!</p>
      </>
    ),
    sheet: { src: "./files/no-entry-cutouts.svg", alt: "דף עם 12 תמרורי אין כניסה לגזירה" },
    downloadHref: "./files/no-entry-signs.pdf",
    downloadName: "no-entry-signs.pdf",
  },
};
