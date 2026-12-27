import type { LessonContent } from "./types";

/** Law 3: joining a group. */
export const lesson3: LessonContent = {
  number: 3,
  title: "הצטרפות לקבוצה",
  cardImage: { src: "./assets/lesson-3.webp", alt: "שני ילדים משוחחים על ספסל בפארק וילד שלישי עומד לידם וחושב" },
  intro: {
    image: { src: "./assets/intro-lesson-3.webp", alt: "שני ילדים משוחחים על ספסל, וילד שלישי עומד לידם ומתבונן וחושב איך להצטרף" },
    trafficText: (
      <>
        רכב העומד בצד הכביש ורוצה להשתלב בדרך חייב לבדוק קודם את מצב הכביש: עד כמה הוא עמוס? מה קצב הנסיעה? האם הרכבים נוסעים לאט או מהר?
        <span className="block">
          לאחר שבדק, עליו לאותת לנהגים שהוא רוצה להשתלב בנתיב ורק אז להצטרף ולהתאים את עצמו לקצב הנסיעה. על הנהג לתת זכות קדימה לרכבים
          הנוסעים, רק אחרי שיעברו והכביש יתפנה הוא יוכל להתחיל בנסיעתו ולהצטרף לנתיב.
        </span>
      </>
    ),
    wideTraffic: true,
    compactCards: true,
    smallText: true,
    socialText: (
      <p>
        כשאנחנו רוצים להצטרף למשחק או לקבוצה, חשוב להתבונן, להבין את המצב ולבדוק אם מתאים לאחרים שנצטרף.
        <span className="mt-[0.9em] block">
          עלינו לכבד את המשתתפים, להכיר את כללי המשחק ולמצוא את הדרך הנכונה להשתלב.
        </span>
      </p>
    ),
  },
  drive: {
    game: "merge",
    instruction: (
      <>
        הרכב שלך עומד בצד הכביש ורוצה להצטרף לנסיעה. בדוק אם הכביש עמוס ואם המכוניות נוסעות מהר, אותת, וצא לנתיב רק כשיש
        רווח גדול&nbsp;🚗
      </>
    ),
  },
  socialParts: [
    {
      label: "עומד בצד",
      instruction: "צפו בסרטון: הילד רוצה להצטרף לשיחה של החברים. מה הוא עושה?",
      video: { src: "./assets/join-1.mp4", poster: "./assets/join-1-poster.jpg", title: "סרטון 1: הילד עומד בצד ולא מצטרף לשיחה" },
      activities: [
        {
          kind: "choice",
          question: "אני רוצה להצטרף למשחק של יוני ודני, מה כדאי לי לעשות? 🤔",
          answers: [
            { image: "./assets/join-answer-wait.webp", imageFocus: "78% center", text: "אני אמשיך לחכות. אם ירצו, הם יזמינו אותי." },
            { image: "./assets/join-answer-leave.webp", imageFocus: "55% center", text: "אני אלך משם. אם לא הזמינו אותי, הם בטח לא רוצים אותי." },
            { image: "./assets/join-answer-join.webp", imageFocus: "72% center", text: "אני אתקרב והראה להם שאני רוצה להצטרף. הם פשוט עסוקים בשיחה שלהם." },
          ],
          correct: 2,
          explain: "אם לא מזמינים אותנו, זה לא אומר שלא רוצים בנו. החברים פשוט עסוקים \"בנסיעה\" שלהם, ומי שרוצה להצטרף צריך לאותת ולהצטרף.",
        },
      ],
    },
    {
      label: "מצטרף, אבל לא בדיוק",
      instruction: "צפו בסרטון: הפעם הילד מצטרף לשיחה. שימו לב על מה החברים מדברים, ועל מה הוא מדבר.",
      video: { src: "./assets/join-2.mp4", poster: "./assets/join-2-poster.jpg", title: "סרטון 2: הילד מצטרף לשיחה ומדבר על נושא אחר" },
      activities: [
        {
          kind: "choice",
          question: "על מה החברים דיברו?",
          answers: [
            { image: "./assets/join-topic-animals.webp", imageFit: "contain", text: "על בעלי חיים" },
            { image: "./assets/join-topic-gift.webp", imageFit: "contain", text: "על מתנות" },
            { image: "./assets/join-topic-ball.webp", imageFit: "contain", text: "על כדורגל" },
          ],
          correct: 0,
          explain: "החברים דיברו על בעלי חיים, והילד דיבר על מתנה.",
        },
        {
          kind: "choice",
          question: "ניסיתי לספר לחברים משהו, אבל הם לא התעניינו. למה זה קרה? 🤔",
          answers: [
            { image: "./assets/join-answer-unloved.webp", imageFocus: "62% center", text: "אולי הם לא אוהבים אותי." },
            { image: "./assets/join-answer-offtopic.webp", imageFocus: "65% center", text: "אולי דיברתי על משהו שלא קשור לשיחה שלהם." },
            { image: "./assets/join-answer-quiet.webp", imageFocus: "70% center", text: "אולי דיברתי בשקט מדי." },
          ],
          correct: 1,
          explain: "לפני שמצטרפים בודקים על מה מדברים, ומצטרפים עם משהו שקשור לנושא.",
        },
      ],
    },
    {
      label: "מצטרף נכון",
      instruction: "צפו בסרטון: עכשיו הילד מצטרף לשיחה בדיוק כמו שצריך. שימו לב מה הוא עושה, שלב אחרי שלב.",
      video: { src: "./assets/join-3.mp4", poster: "./assets/join-3-poster.jpg", title: "סרטון 3: הילד מצטרף נכון לשיחה" },
      activities: [
        {
          kind: "choice",
          question: "מה עשיתי הפעם, ולמה החברים שמחו שהצטרפתי?",
          answers: [
            { image: "./assets/join-answer-offtopic.webp", imageFocus: "65% center", text: "סיפרתי על המתנה שקיבלתי, כי זה הכי מעניין." },
            { image: "./assets/join-answer-snake.webp", imageFocus: "65% center", text: "הקשבתי, הבנתי שמדברים על בעלי חיים, וסיפרתי על נחש. זה התאים לשיחה." },
            { image: "./assets/join-answer-loud.webp", imageFocus: "70% center", text: "דיברתי הכי חזק, כדי שכולם ישמעו אותי." },
          ],
          correct: 1,
          explain: "הוא התאים את עצמו לשיחה, כמו רכב שמתאים את עצמו לקצב הנסיעה.",
        },
      ],
    },
    {
      label: "השלבים להצטרפות",
      instruction: "צפו בסרטון: כותב החוק מסביר איך מצטרפים לשיחה, שלב אחרי שלב.",
      video: { src: "./assets/join-4.mp4", poster: "./assets/join-4-poster.jpg", title: "סרטון 4: השלבים להצטרפות לשיחה" },
      activities: [
        {
          kind: "choice",
          question: "הצטרפתי לשיחה, אבל אף אחד לא מקשיב לי. מה לעשות? 🤔",
          answers: [
            { image: "./assets/join-answer-repeat.webp", imageFocus: "70% center", text: "לחזור שוב ושוב על אותו דבר עד שישמעו אותי." },
            { image: "./assets/join-answer-keep-talking.webp", imageFocus: "65% center", text: "להמשיך לדבר למרות שלא מקשיבים לי." },
            { image: "./assets/join-answer-pause.webp", imageFocus: "72% center", text: "לעצור ולנסות שוב עוד מעט. אסתכל על אחד הילדים, כדי שישים לב שאני רוצה לדבר." },
          ],
          correct: 2,
          explain: "כשלא מקשיבים לנו, עוצרים לרגע ומנסים שוב. מבט אל אחד החברים מראה לו שאנחנו רוצים לדבר.",
        },
      ],
    },
  ],
  topicGame: {
    instruction: "החברים מדברים על נושא מסוים. גררו לבועה של הילד שרוצה להצטרף תמונה שקשורה למה שהם מדברים עליו!",
    scene: { src: "./assets/game-scene.webp", alt: "שני ילדים יושבים על ספסל ומדברים, וילד שלישי עומד לידם ורוצה להצטרף" },
    wideScene: { src: "./assets/game-scene-wide.webp", alt: "" },
    bubble: "./assets/game-bubble.webp",
    rounds: [
      {
        topic: { src: "./assets/game-topic-animals.webp", alt: "החברים מדברים על בעלי חיים: אריה, פיל וארנב" },
        options: [
          { id: "snake", image: { src: "./assets/game-snake.webp", alt: "נחש ירוק" } },
          { id: "slide", image: { src: "./assets/game-slide.webp", alt: "מגלשה" } },
          { id: "car", image: { src: "./assets/game-car.webp", alt: "מכונית אדומה" } },
        ],
        correct: "snake",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על בעלי חיים, ונחש מתאים לשיחה.",
      },
      {
        topic: { src: "./assets/game-topic-ferris.webp", alt: "החברים מדברים על גלגל ענק בלונה פארק" },
        options: [
          { id: "carousel", image: { src: "./assets/game-carousel.webp", alt: "קרוסלת סוסים" } },
          { id: "cake", image: { src: "./assets/game-cake.webp", alt: "עוגת יום הולדת עם בלונים" } },
          { id: "ball", image: { src: "./assets/game-ball.webp", alt: "כדורגל" } },
        ],
        correct: "carousel",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על לונה פארק, וקרוסלה מתאימה לשיחה.",
      },
      {
        topic: { src: "./assets/game-topic-crash.webp", alt: "החברים מדברים על תאונה בין שתי מכוניות" },
        options: [
          { id: "carousel", image: { src: "./assets/game-carousel.webp", alt: "קרוסלת סוסים" } },
          { id: "police", image: { src: "./assets/game-police.webp", alt: "שוטר" } },
          { id: "ball", image: { src: "./assets/game-ball.webp", alt: "כדורגל" } },
        ],
        correct: "police",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על תאונה, ושוטר מתאים לשיחה.",
      },
      {
        topic: { src: "./assets/game-topic-rain.webp", alt: "החברים מדברים על גשם: ענן עם טיפות גשם ושלולית" },
        options: [
          { id: "cake", image: { src: "./assets/game-cake.webp", alt: "עוגת יום הולדת עם בלונים" } },
          { id: "umbrella", image: { src: "./assets/game-umbrella.webp", alt: "מטרייה פתוחה" } },
          { id: "slide", image: { src: "./assets/game-slide.webp", alt: "מגלשה" } },
        ],
        correct: "umbrella",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על גשם, ומטרייה מתאימה לשיחה.",
      },
      {
        topic: { src: "./assets/game-topic-beach.webp", alt: "החברים מדברים על הים: חוף עם גלים, עץ דקל ושמש" },
        options: [
          { id: "car", image: { src: "./assets/game-car.webp", alt: "מכונית אדומה" } },
          { id: "police", image: { src: "./assets/game-police.webp", alt: "שוטר" } },
          { id: "sandcastle", image: { src: "./assets/game-sandcastle.webp", alt: "ארמון חול עם דלי ואת" } },
        ],
        correct: "sandcastle",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על הים, וארמון חול מתאים לשיחה.",
      },
      {
        topic: { src: "./assets/game-topic-space.webp", alt: "החברים מדברים על החלל: חללית, כוכב לכת וכוכבים" },
        options: [
          { id: "helmet", image: { src: "./assets/game-helmet.webp", alt: "קסדה של אסטרונאוט" } },
          { id: "snake", image: { src: "./assets/game-snake.webp", alt: "נחש ירוק" } },
          { id: "ball", image: { src: "./assets/game-ball.webp", alt: "כדורגל" } },
        ],
        correct: "helmet",
        hint: "זה לא קשור לשיחה. על מה החברים מדברים? נסו שוב!",
        praise: "נכון! הם מדברים על החלל, וקסדת אסטרונאוט מתאימה לשיחה.",
      },
    ],
    writeRounds: [
      {
        topic: "בחופש נסענו לצפון וטיילנו בנחל עם מים! 🏞️",
        instruction: "החברים מדברים על חופשה. כתבו בשדה מה הילד יכול להגיד כדי להצטרף לשיחה, משהו שקשור למה שהם מספרים!",
        praise: "יופי! הצטרפת לשיחה על החופשה. אפשר גם לשאול: \"איפה הכי נהניתם?\"",
      },
      {
        topic: "כשאהיה גדול אני רוצה להיות טייס ולטוס לכל העולם! ✈️",
        instruction: "החברים מדברים על חלומות: מה הם רוצים להיות כשיהיו גדולים. כתבו מה הילד יכול להגיד כדי להצטרף לשיחה!",
        praise: "מצוין! הצטרפת לשיחה על החלומות. אפשר גם לספר מה אתם רוצים להיות כשתהיו גדולים.",
      },
      {
        topic: "היום היה מבחן ממש קשה בחשבון, ולא הספקתי לסיים! 😩",
        instruction: "החברים מתלוננים על בית הספר. כתבו מה הילד יכול להגיד כדי להצטרף לשיחה, ולהראות שהוא מבין אותם!",
        praise: "כל הכבוד! הצטרפת לשיחה והראית שאתה מבין אותם. אפשר גם לשאול: \"איזו שאלה הייתה הכי קשה?\"",
      },
    ],
  },
  home: {
    text: (
      <>
        <p>מצורף קובץ סיכום להצטרפות לקבוצה.</p>
        <p className="mt-[1.5em] font-bold">
          תלו את הדפים במקום בולט בבית, ונסו להיזכר בכללים בפעם הבאה שתרצו להצטרף למשחק או לשיחה.
        </p>
      </>
    ),
    sheet: { src: "./assets/joining-road-sheet.webp", alt: "דף \"אז איך מצטרפים לקבוצה?\": כביש עם שש תחנות, מבדיקת הקצב ועד ההצטרפות" },
    downloadHref: "./files/joining-road-v3.pdf",
    downloadName: "joining-road.pdf",
  },
};
