import type { LessonContent } from "./types";

/** Law 2: for now a copy of law 1, to be adjusted. */
export const lesson2: LessonContent = {
  number: 2,
  title: "קבלת סמכות",
  cardImage: { src: "./assets/lesson-2.webp", alt: "שוטר מסביר משהו לילד עם תיק על הגב ליד הכביש" },
  intro: {
    image: { src: "./assets/intro-lesson-2.webp", alt: "שוטר מסביר משהו לילד שמקשיב לו ליד הכביש" },
    trafficText: (
      <>
        בכביש יש סדר ברור, אולי ברור מדי. לסדר הזה קוראים "היררכיה", וזה בעצם אומר מי אמור לציית למי ומתי.
        <span className="mt-[1.4em] block">
          אם אתה הנהג עליך להקשיב לשוטר, אם השוטר לא נמצא עליך להקשיב לרמזור ואם גם רמזור אין עליך להקשיב לתמרור.
        </span>
      </>
    ),
    wideTraffic: true,
    compactCards: true,
    socialText: (
      <p>
        בכל מקום בו אנו נמצאים יש את האנשים "בעלי הסמכות" המקבלים את ההחלטות.
        <br />
        <br />
        עלינו לזהות מי הם ומה הם הכללים החשובים להם כדי שנדע מה ההתנהגות המצופה מאתנו!
      </p>
    ),
  },
  drive: {
    title: "היררכיות",
    game: "hierarchy",
    instruction: (
      <>
        בוא נצא לנסיעה! בכל צומת בחר למי מקשיבים: <br className="max-lg:hidden" />
        <span className="lg:whitespace-nowrap">קודם לשוטר, אחר כך לרמזור ואחר כך לתמרור&nbsp;👮</span>
      </>
    ),
  },
  video: {
    instruction:
      "צפה בסרטון שבו כותב החוק מגלה מי מחליט בבית, בבית הספר ובחנות. תבין למה כדאי להקשיב לכללים של המקום שבו אתה נמצא.",
    title: "כותב החוק מסביר: מי מחליט?",
    src: "./assets/who-decides.mp4",
    poster: "./assets/who-decides-poster.jpg",
    next: [
      {
        instruction:
          "צפה בסרטון שבו כותב החוק מדמיין איך העולם היה נראה בלי חוקים והיררכיות: בכיתה, בכביש ובבית.",
        title: "כותב החוק מדמיין: עולם בלי חוקים",
        src: "./assets/world-without-rules.mp4",
        poster: "./assets/world-without-rules-poster.jpg",
      },
    ],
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
    comics: {
      instruction: "מה מוזר בסיטואציה? גררו את בועת הדיבור למי שצריך לדבר, וכתבו בה מה נכון לומר במקרה הזה!",
      rounds: [
        {
          id: "teacher",
          image: { src: "./assets/comic-hierarchy-teacher.webp", alt: "בכיתה: תלמיד צוחק עם תיק על הגב מנופף לשלום באמצע השיעור, והמורה עומדת נבוכה" },
          speech: "אני הולך הביתה, למדתי מספיק להיום!",
          bubble: { cx: 920, cy: 140, rx: 228, ry: 115.5 },
          speakers: [{ x: 745, y: 335 }, { x: 540, y: 318 }],
          example: "המורה, מתי נגמר השיעור?",
          praise: "נכון! בכיתה המורה מחליטה מתי השיעור נגמר, לא התלמיד.",
        },
        {
          id: "dad",
          image: { src: "./assets/comic-hierarchy-dad.webp", alt: "בבית: ילד חוסם בידיו את דלת הבית בחיוך שובב, ואבא עם כובע, תיק ומפתחות מסתכל עליו מופתע" },
          speech: "אבא, אני לא מרשה לך לצאת מהבית היום!",
          bubble: { cx: 940, cy: 140, rx: 260, ry: 110 },
          speakers: [{ x: 800, y: 398 }, { x: 452, y: 245 }],
          example: "אבא, אני יכול לבוא איתך?",
          praise: "נכון! בבית ההורים מחליטים, והילד מבקש רשות.",
        },
        {
          id: "bus",
          image: { src: "./assets/comic-hierarchy-bus.webp", alt: "באוטובוס: נער עם מפה מצביע קדימה בחיוך ואומר לנהג לאן לנסוע, והנהג המום" },
          speech: "נהג, תפנה פה ימינה! היום אני קובע את המסלול!",
          bubble: { cx: 417, cy: 154, rx: 324, ry: 138 },
          speakers: [{ x: 600, y: 330 }, { x: 1065, y: 400 }],
          example: "נהג, תוכל לעצור לי בתחנה הבאה, בבקשה?",
          praise: "נכון! באוטובוס הנהג קובע את המסלול, והנוסע יורד בתחנה שלו.",
        },
        {
          id: "homework",
          image: { src: "./assets/comic-hierarchy-homework.webp", alt: "בחצר: ילד עומד על ספסל ומחלק לחברים שלו דפי שיעורי בית, והם מסתכלים עליו בפליאה" },
          speech: "קבלו שיעורי בית לכל החופש! אחרי החופש אני בודק!",
          bubble: { cx: 610, cy: 130, rx: 260, ry: 110 },
          speakers: [{ x: 945, y: 268 }, { x: 630, y: 300 }, { x: 440, y: 300 }, { x: 250, y: 308 }],
          example: "בואו נשחק ביחד בחופש!",
          praise: "נכון! רק המורה נותנת שיעורי בית. חברים משחקים ביחד.",
        },
        {
          id: "store",
          image: { src: "./assets/comic-hierarchy-store.webp", alt: "בחנות: לקוח מדביק מחירים משלו על המוצרים בעגלה, והקופאי מחזיק את הראש בהלם" },
          speech: "החלב יעלה שקל אחד, והשוקולד בחינם!",
          bubble: { cx: 710, cy: 137.5, rx: 310, ry: 129.5 },
          speakers: [{ x: 455, y: 305 }, { x: 1010, y: 335 }],
          example: "סליחה, כמה עולה החלב?",
          praise: "נכון! בחנות המנהל קובע את המחירים, והלקוח משלם.",
        },
      ],
    },
    sort: {
      instruction: "קרא כל מקרה והחלט: האם כאן צריך לזרום עם הכללים, או שאפשר ללכת עם הרצון שלי? גרור כל מקרה לתיבה המתאימה.",
      bins: [
        { id: "rules", label: "לזרום עם הכללים" },
        { id: "mine", label: "ללכת עם הרצון שלי" },
      ],
      statements: [
        {
          id: "teacher-sit",
          text: "המורה ביקשה מכולם לשבת בשקט, ואני רוצה לקום ולספר משהו לחבר",
          bin: "rules",
          hint: "רגע! בכיתה המורה היא בעלת הסמכות. כשהיא מבקשת לשבת בשקט, זורמים עם הכללים.",
        },
        {
          id: "recess-game",
          text: "בהפסקה אני צריך להחליט באיזה משחק לשחק",
          bin: "mine",
          hint: "רגע! בהפסקה אף אחד לא קבע כלל באיזה משחק לשחק, אז כאן אפשר ללכת עם הרצון שלך.",
        },
        {
          id: "dinner",
          text: "אמא קוראת לבוא לאכול ארוחת ערב, ואני באמצע משחק",
          bin: "rules",
          hint: "רגע! בבית ההורים הם בעלי הסמכות. כשאמא קוראת, זורמים עם הכללים.",
        },
        {
          id: "candy",
          text: "אבא אמר שמותר לבחור ממתק אחד בסופר, ואני צריך להחליט איזה",
          bin: "mine",
          hint: "רגע! אבא כבר נתן לך לבחור, אז את הממתק אפשר לבחור לפי הרצון שלך.",
        },
        {
          id: "seatbelt",
          text: "במטוס הדיילת מבקשת מכולם לחגור חגורה, ולי לא נוח",
          bin: "rules",
          hint: "רגע! במטוס מקשיבים לדיילת, גם כשלא נוח. כאן זורמים עם הכללים.",
        },
        {
          id: "book",
          text: "בזמן החופשי בבית אני צריך להחליט איזה ספר לקרוא",
          bin: "mine",
          hint: "רגע! בזמן החופשי אין כלל איזה ספר לקרוא, אז כאן אפשר ללכת עם הרצון שלך.",
        },
      ],
      praise: "כל הכבוד! אתה יודע מתי זורמים עם הכללים",
    },
  },
  home: {
    text: (
      <>
        <p>
          מצורפת חוברת צביעה של היררכיות.
          <br />
          בכל עמוד יש היררכיה של מקום אחר: בבית, בבית הספר, בביקור אצל חבר, במטוס, בסופר ובכביש.
        </p>
        <p className="mt-[1.5em] font-bold">
          צבעו את הדמויות, ובכל פירמידה שימו לב: מי נמצא למעלה ומחליט, ומי מקשיב?
          {" "}
          בעמוד היררכיה נוספת רשמו היררכיה של מקום נוסף מהחיים שלכם.
        </p>
        <p>את העמוד האחרון, עם כל ההיררכיות, תלו במקום בולט בבית!</p>
      </>
    ),
    sheet: { src: "./assets/hierarchies-sheet.webp", alt: "דף עם שש פירמידות היררכיה לצביעה: בבית, בבית הספר, בביקור אצל חבר, במטוס, בסופר ובכביש" },
    downloadHref: "./files/hierarchies-coloring-book.pdf",
    downloadName: "hierarchies-coloring-book.pdf",
  },
};
