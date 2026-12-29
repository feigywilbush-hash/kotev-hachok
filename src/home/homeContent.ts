/*
 * Texts for the home page: this week's challenge for each built law, and the daily tip.
 * (Draft copy, to be replaced by Faigy's own wording.)
 */

/** One small thing to do at home every day of the week, by law number. */
export const CHALLENGES: Record<number, string> = {
  1: "השבוע אני דופק בדלת ומחכה לתשובה לפני שאני נכנס לחדר של מישהו אחר.",
  2: "השבוע אני עושה מה שההורים או המורה מבקשים כבר בפעם הראשונה.",
  3: "השבוע כשאני רוצה להצטרף למשחק, אני מחכה להפסקה קטנה ושואל: אפשר להצטרף?",
  4: "השבוע אני שומר מרחק של יד כשאני מדבר עם מישהו, ושואל לפני שאני נוגע.",
};

/** A short tip from כותב החוק; a different one every day. */
export const TIPS: string[] = [
  "לפני שנכנסים, דופקים. דלת סגורה היא כמו תמרור 'אין כניסה'.",
  "חבר שותק ונראה עצוב? אפשר פשוט לשבת לידו ולשאול: הכול בסדר?",
  "כשמישהו מדבר, מחכים שיסיים. גם בשיחה יש רמזור.",
  "מילה אחת קטנה עושה למישהו את היום: תודה.",
  "רוצים להצטרף למשחק? מחכים לרגע מתאים ושואלים יפה.",
  "טעיתי? זה קורה לכולם. אומרים סליחה ומנסים לתקן.",
  "לכל אחד יש בועה משלו. שומרים מרחק של יד.",
  "הפסדתי במשחק? לוחצים יד למנצח. בפעם הבאה אולי זה אני.",
  "בטלפון של מישהו אחר לא מסתכלים בלי רשות.",
  "באוטובוס ובספרייה מדברים בשקט, כדי לא להפריע לאחרים.",
];

/** The same tip all day, a new one tomorrow. */
export function tipOfTheDay(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
  return TIPS[day % TIPS.length];
}

export const WEEK_DAYS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
