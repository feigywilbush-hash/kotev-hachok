import type { LessonContent } from "./types";

/** Law 4: for now a copy of law 2, to be adjusted. */
export const lesson4: LessonContent = {
  number: 4,
  title: "מרחב אישי",
  cardImage: { src: "./assets/lesson-4.webp", alt: "ילד עם תיק על הגב עומד ליד הכביש ופורש את ידיו לצדדים מתחת לחץ אדום כפול" },
  intro: {
    image: { src: "./assets/intro-lesson-4.webp", alt: "ילד עם תיק על הגב עומד על הכביש ופורש את ידיו לצדדים, ומעליו חץ אדום כפול שמראה את המרחב סביבו" },
    trafficText: (
      <>
        חובה לשמור על מרחק עצירה בטוח מהרכב שמלפנים.
        <span className="mt-[1.4em] block">
          איך יודע הנהג מהו המרחק הבטוח? עליו להגיע למקום בו עמד הנהג שלפניו 2 שניות אחריו.
        </span>
      </>
    ),
    compactCards: true,
    smallText: true,
    socialText: (
      <p>
        על האדם לשמור ולכבד את המרחב האישי של האחר, יש לשמור על מרחק של בערך חצי מטר מהאדם אתו אנו מדברים.
        <span className="mt-[0.9em] block">איך אדע אם האדם שמולי רוצה שאתרחק קצת?</span>
        <span className="block">
          אם הוא זז אחורה, מתרחק מעט ולעתים גם מסתכל על משהו אחר ייתכן שהוא רוצה מעט מרחב אישי, לעצמו.
        </span>
      </p>
    ),
  },
  drive: {
    title: "שמירת מרחב",
    game: "distance",
    instruction: (
      <>
        נוסעים מאחורי רכב אחר ושומרים מרחק! הישאר תמיד מאחורי הקו של 2 השניות: האט כשהרכב שלפניך מאט, ואל תיצמד אליו&nbsp;🚗
      </>
    ),
  },
  video: {
    instruction:
      "צפה בסרטון שבו כותב החוק מסביר מהו מרחב אישי, איך יודעים שמישהו רוצה שנתרחק קצת, ומה עושים כשמתקרבים אלינו יותר מדי.",
    title: "כותב החוק מסביר: שמירת מרחב",
    src: "./assets/personal-space.mp4",
    poster: "./assets/personal-space-poster.jpg",
  },
  pyramid: {
    instruction: (
      <>
        מקמו את הדמויות למטה על גבי הפירמידה -
        <br />
        איך נראית פירמידה בבית? איך נראית בחנות? נסו לחשוב ולמקם!
      </>
    ),
    rounds: [
      {
        cards: [
          { id: "parents", image: { src: "./assets/pyramid-parents.webp", alt: "אבא ואמא" }, rank: 0 },
          { id: "children", image: { src: "./assets/pyramid-children.webp", alt: "שלושה ילדים: בן, בת ותינוק" }, rank: 1 },
        ],
        hint: "רגע! בבית ההורים נמצאים מעל הילדים בפירמידה.",
        praise: "כל הכבוד! בבית ההורים מעל הילדים",
      },
      {
        cards: [
          { id: "principal", image: { src: "./assets/pyramid-principal.webp", alt: "מנהל בית הספר ליד שולחנו" }, rank: 0 },
          { id: "students", image: { src: "./assets/pyramid-students.webp", alt: "שני תלמידים כותבים בכיתה" }, rank: 2 },
          { id: "teacher", image: { src: "./assets/pyramid-teacher.webp", alt: "מורה מלמדת ליד הלוח" }, rank: 1 },
        ],
        hint: "רגע! בבית הספר המנהל למעלה, מתחתיו המורה, ומתחתיה התלמידים.",
        praise: "כל הכבוד! בבית הספר המנהל, אחריו המורה ואז התלמידים",
      },
      {
        cards: [
          { id: "host", image: { src: "./assets/pyramid-host.webp", alt: "ילד מארח מוזג מים לכוסות" }, rank: 0 },
          { id: "guest", image: { src: "./assets/pyramid-guest.webp", alt: "ילד אורח עם תיק נכנס בדלת" }, rank: 1 },
        ],
        hint: "רגע! כשבאים לבקר, המארח הוא בעל הבית, ולכן הוא מעל האורח.",
        praise: "כל הכבוד! המארח מעל האורח",
      },
      {
        cards: [
          { id: "passengers", image: { src: "./assets/pyramid-passengers.webp", alt: "נוסעים עם מזוודות בשדה התעופה" }, rank: 2 },
          { id: "attendant", image: { src: "./assets/pyramid-attendant.webp", alt: "דיילת במטוס" }, rank: 1 },
          { id: "pilot", image: { src: "./assets/pyramid-pilot.webp", alt: "טייס בתא הטייס" }, rank: 0 },
        ],
        hint: "רגע! במטוס הטייס למעלה, מתחתיו הדיילת, ומתחתיה הנוסעים.",
        praise: "כל הכבוד! במטוס הטייס, אחריו הדיילת ואז הנוסעים",
      },
      {
        cards: [
          { id: "customer", image: { src: "./assets/pyramid-customer.webp", alt: "צרכן עם עגלת קניות" }, rank: 2 },
          { id: "manager", image: { src: "./assets/pyramid-manager.webp", alt: "מנהל הסופר בחליפה" }, rank: 0 },
          { id: "cashier", image: { src: "./assets/pyramid-cashier.webp", alt: "קופאי סורק מוצרים בקופה" }, rank: 1 },
        ],
        hint: "רגע! בסופר המנהל למעלה, מתחתיו הקופאי, ומתחתיו הצרכן.",
        praise: "כל הכבוד! בסופר המנהל, אחריו הקופאי ואז הצרכן",
      },
      {
        cards: [
          { id: "sign", image: { src: "./assets/pyramid-sign.webp", alt: "תמרור אסור לפנות פניית פרסה" }, rank: 2 },
          { id: "police", image: { src: "./assets/pyramid-police.webp", alt: "שוטר מסמן עצור ביד" }, rank: 0 },
          { id: "traffic-light", image: { src: "./assets/pyramid-traffic-light.webp", alt: "רמזור" }, rank: 1 },
          { id: "driver", image: { src: "./assets/pyramid-driver.webp", alt: "נהג ברכב" }, rank: 3 },
        ],
        hint: "רגע! בכביש השוטר למעלה, מתחתיו הרמזור, אחריו התמרור, ולמטה הנהג.",
        praise: "כל הכבוד! בכביש השוטר, אחריו הרמזור, התמרור ואז הנהג",
      },
    ],
  },
  spaceGame: {
    instruction: "באיזו תמונה הילדים שומרים על מרחב אישי? לחץ על התמונה הנכונה.",
    rounds: [
      {
        options: [
          { src: "./assets/space-close-1.webp", alt: "ילד נצמד לחבר שלו בפארק, והחבר נרתע לאחור ומרים את הידיים" },
          { src: "./assets/space-good-1.webp", alt: "שני ילדים משוחחים בפארק ועומדים במרחק נוח זה מזה" },
        ],
        correct: 1,
        hint: "בתמונה הזאת הילד קרוב מדי, והחבר שלו זז אחורה. נסה את התמונה השנייה!",
        praise: "נכון! הם עומדים במרחק של בערך חצי מטר זה מזה",
      },
      {
        options: [
          { src: "./assets/space-far-2.webp", alt: "ילד צועק לחבר שלו שעומד רחוק מאוד בקצה השביל בפארק" },
          { src: "./assets/space-good-2.webp", alt: "שני ילדים משוחחים בפארק ועומדים במרחק נוח זה מזה" },
        ],
        correct: 1,
        hint: "בתמונה הזאת הם רחוקים מדי וצריך לצעוק. גם זה לא נוח! נסה את התמונה השנייה.",
        praise: "נכון! לא קרוב מדי ולא רחוק מדי, בערך חצי מטר",
      },
      {
        options: [
          { src: "./assets/space-close-3.webp", alt: "ילדים עומדים בתור לגלידה, וילד אחד נצמד לחבר שלפניו שנרתע ממנו" },
          { src: "./assets/space-good-3.webp", alt: "ילדים עומדים בתור לגלידה עם רווח קטן בין אחד לשני" },
        ],
        correct: 1,
        hint: "בתמונה הזאת הילד נצמד לחבר שלפניו בתור, והחבר מרגיש לא נוח. נסה את התמונה השנייה!",
        praise: "נכון! גם בתור שומרים רווח קטן מהילד שלפנינו",
      },
      {
        options: [
          { src: "./assets/space-good-4.webp", alt: "שני ילדים יושבים ליד שולחן בכיתה, כל אחד בכיסא שלו, ומשוחחים" },
          { src: "./assets/space-close-4.webp", alt: "ילד בכיתה נצמד לחבר שיושב לידו, והחבר מתרחק ממנו" },
        ],
        correct: 0,
        hint: "בתמונה הזאת הילד נדחק אל החבר שלו, והחבר מתרחק ממנו. נסה את התמונה השנייה!",
        praise: "נכון! כל אחד יושב במקום שלו ונשאר מרווח ביניהם",
      },
    ],
    desk: {
      instruction: "השולחן משותף לך ולחבר שלך. איפה המקום של המחברת והקלמר שלך?",
      scene: { src: "./assets/desk-game.webp", alt: "שני ילדים יושבים ליד שולחן משותף בכיתה. בצד השמאלי של השולחן מחברת וקלמר של הילד בחולצה הירוקה, והצד הימני ריק" },
      items: [
        { id: "notebook", src: "./assets/desk-notebook.webp", alt: "המחברת שלי", width: 0.14 },
        { id: "pencil-case", src: "./assets/desk-pencil-case.webp", alt: "הקלמר שלי", width: 0.15 },
        { id: "pencil", src: "./assets/desk-pencil.webp", alt: "העיפרון שלי", width: 0.1 },
        { id: "crayons", src: "./assets/desk-crayons.webp", alt: "קופסת הצבעים שלי", width: 0.11 },
      ],
      hints: {
        middle: "אופס! הנחת באמצע השולחן, וזה כבר נכנס למקום של החבר. נסה שוב בצד שלך!",
        friend: "אופס! זה הצד של החבר שלך. הנח את הדברים שלך בצד שלך בשולחן.",
        off: "הנח את הדברים על השולחן, בצד שלך.",
      },
      praise: "כל הכבוד! הדברים שלך בצד שלך, והחבר נשאר עם המקום שלו",
    },
    touch: [
      {
        name: "חיבוק",
        instruction: "חיבוק הוא מגע קרוב מאוד. האם הוא נעים? ועם מי הוא מתאים?",
        image: { src: "./assets/touch-hug-v2.webp", alt: "אבא עם כובע שמש כורע ומחבק באהבה את הבן שלו בסלון, ושניהם מחייכים" },
        pleasant: true,
        pleasantHint: "חיבוק מאבא או מאמא הוא מגע חם ונעים. נסה שוב!",
        people: [
          { name: "אבא", fits: true },
          { name: "אמא", fits: true },
          { name: "חבר מהכיתה", fits: false, warning: "חיבוק הוא מגע קרוב ששומרים למשפחה. עם חבר מספיק כיף או לחיצת יד, וכך שומרים על המרחב של שנינו." },
          { name: "אדם זר", fits: false },
        ],
        warning: "מגע עם אדם זר לא מתאים! אם מישהו שאתה לא מכיר מנסה לגעת בך, אמור \"לא!\" בקול, התרחק ממנו וספר מיד להורים.",
        praise: "כל הכבוד! חיבוק מתאים רק לאנשים הכי קרובים, למשפחה",
      },
      {
        name: "לחיצת יד",
        instruction: "לחיצת יד היא מגע קצר ומנומס. האם היא נעימה? ועם מי היא מתאימה?",
        image: { src: "./assets/touch-handshake.webp", alt: "שני ילדים לוחצים ידיים בחצר בית הספר ומחייכים" },
        pleasant: true,
        pleasantHint: "לחיצת יד היא מגע מנומס ונעים. נסה שוב!",
        people: [
          { name: "חבר מהכיתה", fits: true },
          { name: "המלמד", fits: true },
          { name: "סבא", fits: true },
          { name: "אדם זר ברחוב", fits: false },
        ],
        warning: "מגע עם אדם זר לא מתאים! אם מישהו שאתה לא מכיר מנסה לגעת בך, אמור \"לא!\" בקול, התרחק ממנו וספר מיד להורים.",
        praise: "נכון! לחיצת יד מתאימה למי שאנחנו מכירים, לא לאדם זר",
      },
      {
        name: "כיף",
        instruction: "כיף הוא מגע שמח ומהיר. האם הוא נעים? ועם מי הוא מתאים?",
        image: { src: "./assets/touch-highfive.webp", alt: "שני ילדים שמחים נותנים כיף בפארק" },
        pleasant: true,
        pleasantHint: "כיף הוא מגע שמח ונעים, כשגם החבר רוצה. נסה שוב!",
        people: [
          { name: "חבר מהכיתה", fits: true },
          { name: "אח שלי", fits: true },
          { name: "אבא", fits: true },
          { name: "אדם זר", fits: false },
        ],
        warning: "מגע עם אדם זר לא מתאים! אם מישהו שאתה לא מכיר מנסה לגעת בך, אמור \"לא!\" בקול, התרחק ממנו וספר מיד להורים.",
        praise: "כל הכבוד! כיף מתאים לחברים ולמשפחה",
      },
      {
        name: "החזקת יד",
        instruction: "כשמחזיקים יד, הולכים יחד בבטחה. האם זה נעים? ועם מי זה מתאים?",
        image: { src: "./assets/touch-hand-v2.webp", alt: "אבא עם כובע שמש מחזיק את היד של הבן שלו והם הולכים על המדרכה ליד מעבר חציה" },
        pleasant: true,
        pleasantHint: "כשאבא מחזיק לי את היד, אני מרגיש בטוח. זה נעים! נסה שוב.",
        people: [
          { name: "אבא", fits: true },
          { name: "אמא", fits: true },
          { name: "אח קטן", fits: true },
          { name: "אדם זר", fits: false, warning: "אסור ללכת יד ביד עם אדם זר! גם אם הוא נחמד או מציע ממתק, אמור \"לא!\", התרחק וספר מיד להורים." },
        ],
        warning: "מגע עם אדם זר לא מתאים! אם מישהו שאתה לא מכיר מנסה לגעת בך, אמור \"לא!\" בקול, התרחק ממנו וספר מיד להורים.",
        praise: "נכון! מחזיקים יד רק עם המשפחה, ואף פעם לא הולכים עם אדם זר",
      },
      {
        name: "דחיפה",
        instruction: "דחיפה היא מגע חזק שמבהיל ומכאיב. האם היא נעימה? ועם מי היא מתאימה?",
        image: { src: "./assets/touch-push.webp", alt: "ילד דוחף חבר בחצר בית הספר, והחבר נרתע לאחור ונראה עצוב ונפגע" },
        pleasant: false,
        pleasantHint: "תסתכל על הילד שנדחף. הוא מרגיש נפגע. דחיפה לא נעימה! נסה שוב.",
        people: [
          { name: "חבר מהכיתה", fits: false },
          { name: "אח שלי", fits: false },
          { name: "ילד שמפריע לי", fits: false },
          { name: "אדם זר", fits: false },
        ],
        warning: "דחיפה לא מתאימה לאף אחד! היא מכאיבה ומבהילה. ואם מישהו דוחף או מכאיב לך, אמור \"די!\" וספר למבוגר שאתה סומך עליו.",
        praise: "כל הכבוד! מגע לא נעים לא מתאים לאף אחד",
      },
    ],
  },
  home: {
    text: (
      <>
        <p>מצורף קובץ סיכום לשמירת מרחב אישי.</p>
        <p className="mt-[1.5em] font-bold">
          תלו את הדף במקום בולט בבית,
          <br />
          וזכרו לשמור על המרחב האישי שלכם ושל האחרים.
        </p>
      </>
    ),
    sheet: { src: "./assets/personal-space-sheet-v3.webp", alt: "דף \"מרחב אישי\": שלושה כללים וילד עם חישוק, הקו המרכזי, החלל שבין החישוק לגוף וכפות הידיים" },
    downloadHref: "./files/personal-space-v3.pdf",
    downloadName: "personal-space.pdf",
  },
};
