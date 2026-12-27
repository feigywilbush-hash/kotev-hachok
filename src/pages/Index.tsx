import { useEffect, useRef, useState } from "react";

import { DistanceDriveGame } from "@/components/kotev/games/DistanceDriveGame";
import { HierarchyDriveGame } from "@/components/kotev/games/HierarchyDriveGame";
import { MergeDriveGame } from "@/components/kotev/games/MergeDriveGame";
import { NoEntryDriveGame } from "@/components/kotev/games/NoEntryDriveGame";
import { KotevLayout } from "@/components/kotev/KotevLayout";
import { ForumBanner, ForumPage } from "@/components/kotev/pages/ForumPage";
import { FORUM_HASH, isForumHash } from "@/forum/forumData";
import { LessonsBanner, LessonsPage, type Lesson } from "@/components/kotev/pages/LessonsPage";
import { HomePracticeStep } from "@/components/kotev/steps/HomePracticeStep";
import { IntroStep } from "@/components/kotev/steps/IntroStep";
import { LessonVideo } from "@/components/kotev/steps/LessonVideo";
import { PyramidStep } from "@/components/kotev/steps/PyramidStep";
import { QuizStep } from "@/components/kotev/steps/QuizStep";
import { SocialVideosStep } from "@/components/kotev/steps/SocialVideosStep";
import { StageStep } from "@/components/kotev/steps/StageStep";
import { SpaceChoiceStep } from "@/components/kotev/steps/SpaceChoiceStep";
import { TopicBubbleStep } from "@/components/kotev/steps/TopicBubbleStep";
import { lesson1 } from "@/lessons/lesson1";
import { lesson2 } from "@/lessons/lesson2";
import { lesson3 } from "@/lessons/lesson3";
import { lesson4 } from "@/lessons/lesson4";
import type { LessonContent } from "@/lessons/types";

const LESSON_STEPS = ["הקדמה", "בכביש התנועה", "בכביש החברתי", "משחק ותרגול", "יישום בבית"];
const BUILT_STEPS = 5;
/** How far the coral line reaches past the current step, per step (from the Figma frames). */
const STEP_PROGRESS = [0.18, 0.16, 0.066, 0.122, 0];

const LESSON_COUNT = 20;

/** The laws that are built, in order (index = law number - 1). */
const BUILT_LESSONS: LessonContent[] = [lesson1, lesson2, lesson3, lesson4];

/** Laws that have a name and a picture but aren't built yet: their card shows them and doesn't open. */
const UPCOMING_LESSONS: Record<number, Pick<Lesson, "title" | "image">> = {
  5: {
    title: "ניהול שיחה",
    image: { src: "./assets/lesson-5.webp", alt: "שני ילדים עם כובעים יושבים על ספסל בפארק, אחד מדבר והשני מקשיב ומחכה לתורו" },
  },
  6: {
    title: "קבלת ביקורת",
    image: { src: "./assets/lesson-6.webp", alt: "ילד בכיתה מקשיב ברוגע להערה של המורה על הציור שלו" },
  },
  7: {
    title: "בקשת סליחה",
    image: { src: "./assets/lesson-7.webp", alt: "ילד מבקש סליחה מחבר שלו על הגלידה שנפלה, והחבר מושיט לו יד ומחייך" },
  },
  8: {
    title: "בדיחות בכביש",
    image: { src: "./assets/lesson-8.webp", alt: "שלושה ילדים עם כובעים יושבים בתחנת אוטובוס וצוחקים מבדיחה, רחוק משפת הכביש" },
  },
  9: {
    title: "קשר עין",
    image: { src: "./assets/lesson-9.webp", alt: "ילד מדבר עם אבא שלו בסלון, ושניהם מסתכלים זה לזה בעיניים" },
  },
  10: {
    title: "נקיון אישי",
    image: { src: "./assets/lesson-10.webp", alt: "ילד שוטף ידיים עם סבון בברזייה ברחוב, וחבר שלו מחכה לו עם מגבת" },
  },
  11: {
    title: "עצור",
    image: { src: "./assets/lesson-11.webp", alt: "ילד ואחיו הגדול עוצרים ליד תמרור עצור ומחכים לפני שחוצים את הכביש" },
  },
  12: {
    title: "הבט סביב",
    image: { src: "./assets/lesson-12.webp", alt: "ילד ואבא שלו עוצרים בחניון ליד הסופר ומסתכלים לשני הצדדים לפני שהם עוברים" },
  },
  13: {
    title: "מהירות מותרת",
    image: { src: "./assets/lesson-13.webp", alt: "ילד עם קסדה רוכב לאט על אופניים בשביל ליד הנהר, ושוטר על אופניים מעודד אותו" },
  },
  14: {
    title: "זכות קדימה",
    image: { src: "./assets/lesson-14.webp", alt: "ילד מחזיק את הדלת של המכולת ונותן לסבא עם מקל לעבור ראשון" },
  },
  15: {
    title: "עצמת קול",
    image: { src: "./assets/lesson-15.webp", alt: "שני ילדים באוטובוס מדברים בלחש כדי לא להפריע לנוסעים" },
  },
  16: {
    title: "אמירת תודה",
    image: { src: "./assets/lesson-16.webp", alt: "ילד מקבל מאבא שלו כריך במטבח ואומר לו תודה בחיוך" },
  },
  17: {
    title: "אהיה חכם",
    image: { src: "./assets/lesson-17.webp", alt: "כדור התגלגל לכביש, וילד עוצר על המדרכה וחושב, ואבא שלו בא לעזור" },
  },
  18: {
    title: "סע רגוע!",
    image: { src: "./assets/lesson-18.webp", alt: "שני ילדים עם כובעים יושבים רגועים וחגורים במושב האחורי של המכונית" },
  },
  19: {
    title: "בזמן הארוחה",
    image: { src: "./assets/lesson-19.webp", alt: "שני ילדים יושבים יפה ליד שולחן האוכל בבית ואוכלים במזלג, וסבא מחייך אליהם" },
  },
  20: {
    title: "זיהוי קשב",
    image: { src: "./assets/lesson-20.webp", alt: "שני ילדים עם כובעים יושבים על הטיילת ליד הים, ואחד שם לב שהחבר שלו מפהק ומסתכל על עפיפון" },
  },
};

/** Built laws open from their card; the rest keep an empty picture frame and a placeholder name until they're written. */
const LESSONS: Lesson[] = Array.from({ length: LESSON_COUNT }, (_, i) => {
  const lesson = BUILT_LESSONS[i];
  return lesson
    ? { number: lesson.number, title: lesson.title, image: lesson.cardImage, href: stepHash(lesson.number, 0) }
    : { number: i + 1, ...(UPCOMING_LESSONS[i + 1] ?? { title: "בקרוב..." }) };
});

const LESSONS_HASH = "#lessons";
const isLessonsPage = () => window.location.hash === LESSONS_HASH;
const isForumPage = () => isForumHash(window.location.hash);

/** Law 1 keeps its short address (#step-2); later laws add their number (#lesson-2-step-2). */
function stepHash(lesson: number, step: number) {
  return lesson === 1 ? `#step-${step + 1}` : `#lesson-${lesson}-step-${step + 1}`;
}

/** The law and step to open, from the address. */
const placeFromHash = () => {
  const match = window.location.hash.match(/^#(?:lesson-(\d+)-)?step-(\d+)$/);
  const lesson = Number(match?.[1] ?? 1) - 1;
  const step = Number(match?.[2]) - 1;
  return {
    lesson: lesson >= 0 && lesson < BUILT_LESSONS.length ? lesson : 0,
    step: step >= 0 && step < BUILT_STEPS ? step : 0,
  };
};

const Index = () => {
  const [place, setPlace] = useState(placeFromHash);
  const { step } = place;
  const lesson = BUILT_LESSONS[place.lesson];
  const [showLessons, setShowLessons] = useState(isLessonsPage);
  const [showForum, setShowForum] = useState(isForumPage);

  // Snail points: start at 0, one for each step finished and each success inside a step.
  // Each success counts once (keyed), so replaying the game or revisiting a step doesn't add more.
  const [points, setPoints] = useState(0);
  const earned = useRef(new Set<string>());
  const earn = (key: string) => {
    if (earned.current.has(key)) return;
    earned.current.add(key);
    setPoints((p) => p + 1);
  };

  const goTo = (index: number) => {
    if (index < 0 || index >= BUILT_STEPS) return;
    setPlace({ lesson: place.lesson, step: index });
    window.history.replaceState(null, "", stepHash(lesson.number, index));
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onHash = () => {
      setShowLessons(isLessonsPage());
      setShowForum(isForumPage());
      setPlace(placeFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Points are keyed by law too, so finishing the same step in another law still counts.
  const earnHere = (key: string) => earn(`${lesson.number}-${key}`);
  const nextLesson = BUILT_LESSONS[place.lesson + 1];

  const shared = { lawNumber: lesson.number, title: lesson.title, step: step + 1, totalSteps: LESSON_STEPS.length, onNext: () => {
      earnHere(`step-${step}`);
      goTo(step + 1);
    },
  };

  if (showForum) {
    return (
      <KotevLayout user={{ name: "דניאל", points }} banner={<ForumBanner />} activeHref={FORUM_HASH}>
        <ForumPage userName="דניאל" onEarn={earn} />
      </KotevLayout>
    );
  }

  if (showLessons) {
    return (
      <KotevLayout user={{ name: "דניאל", points }} banner={<LessonsBanner />} activeHref={LESSONS_HASH}>
        <LessonsPage lessons={LESSONS} />
      </KotevLayout>
    );
  }

  return (
    <KotevLayout
      user={{ name: "דניאל", points }}
      steps={LESSON_STEPS}
      currentStep={step}
      stepProgress={STEP_PROGRESS[step]}
      onStepSelect={goTo}
    >
      {step === 0 && (
        <IntroStep
          key={`intro-${lesson.number}`}
          {...shared}
          image={{ ...lesson.intro.image, phoneSrc: lesson.cardImage.src }}
          trafficText={lesson.intro.trafficText}
          trafficWarning={lesson.intro.trafficWarning}
          wideTraffic={lesson.intro.wideTraffic}
          compactCards={lesson.intro.compactCards}
          smallText={lesson.intro.smallText}
          socialText={lesson.intro.socialText}
        />
      )}
      {step === 1 && (
        <StageStep
          key={`traffic-${lesson.number}`}
          {...shared}
          title={lesson.drive.title ?? lesson.title}
          instruction={lesson.drive.instruction}
        >
          {lesson.drive.game === "hierarchy" ? (
            <HierarchyDriveGame onScore={(i) => earnHere(`drive-${i}`)} />
          ) : lesson.drive.game === "distance" ? (
            <DistanceDriveGame onScore={(i) => earnHere(`drive-${i}`)} />
          ) : lesson.drive.game === "merge" ? (
            <MergeDriveGame onScore={(i) => earnHere(`drive-${i}`)} />
          ) : (
            <NoEntryDriveGame onScore={(i) => earnHere(`drive-${i}`)} />
          )}
        </StageStep>
      )}
      {step === 2 && lesson.socialParts && (
        <SocialVideosStep
          key={`social-${lesson.number}`}
          {...shared}
          parts={lesson.socialParts}
          onSolve={(i) => earnHere(`social-${i}`)}
        />
      )}
      {step === 2 && !lesson.socialParts && lesson.video && (
        <VideosStep key={`social-${lesson.number}`} shared={shared} video={lesson.video} />
      )}
      {step === 3 && lesson.spaceGame && (
        <SpaceChoiceStep
          key={`space-${lesson.number}`}
          lawNumber={shared.lawNumber}
          title={shared.title}
          instruction={lesson.spaceGame.instruction}
          rounds={lesson.spaceGame.rounds}
          desk={lesson.spaceGame.desk}
          touch={lesson.spaceGame.touch}
          step={shared.step}
          totalSteps={shared.totalSteps}
          onNext={shared.onNext}
          onSolve={(i) => earnHere(`space-${i}`)}
        />
      )}
      {step === 3 && !lesson.spaceGame && lesson.topicGame && (
        <TopicBubbleStep
          key={`topic-${lesson.number}`}
          lawNumber={shared.lawNumber}
          title={shared.title}
          instruction={lesson.topicGame.instruction}
          scene={lesson.topicGame.scene}
          wideScene={lesson.topicGame.wideScene}
          bubble={lesson.topicGame.bubble}
          rounds={lesson.topicGame.rounds}
          writeRounds={lesson.topicGame.writeRounds}
          step={shared.step}
          totalSteps={shared.totalSteps}
          onNext={shared.onNext}
          onSolve={(i) => earnHere(`topic-${i}`)}
        />
      )}
      {step === 3 && !lesson.spaceGame && !lesson.topicGame && lesson.pyramid && (
        <PyramidStep
          key={`pyramid-${lesson.number}`}
          lawNumber={shared.lawNumber}
          title={shared.title}
          instruction={lesson.pyramid.instruction}
          rounds={lesson.pyramid.rounds}
          sort={lesson.pyramid.sort}
          step={shared.step}
          totalSteps={shared.totalSteps}
          onNext={shared.onNext}
          onSolve={(i) => earnHere(`pyramid-${i}`)}
        />
      )}
      {step === 3 && !lesson.spaceGame && !lesson.topicGame && !lesson.pyramid && lesson.quiz && (
        <QuizStep
          key={`quiz-${lesson.number}`}
          lawNumber={shared.lawNumber}
          title={shared.title}
          questions={lesson.quiz}
          step={shared.step}
          totalSteps={shared.totalSteps}
          onFinish={shared.onNext}
          onSolve={(i) => earnHere(`quiz-${i}`)}
        />
      )}
      {step === 4 && (
        <HomePracticeStep
          key={`home-${lesson.number}`}
          lawNumber={shared.lawNumber}
          title={shared.title}
          text={lesson.home.text}
          sheet={lesson.home.sheet}
          downloadHref={lesson.home.downloadHref}
          downloadName={lesson.home.downloadName}
          onNextLaw={() => {
            earnHere(`step-${step}`);
            if (nextLesson) window.location.hash = stepHash(nextLesson.number, 0);
          }}
        />
      )}
    </KotevLayout>
  );
};

export default Index;

/** The "בכביש החברתי" step with one video or several in a row: "לסרטון הבא" until the last one. */
function VideosStep({
  shared,
  video,
}: {
  shared: { lawNumber: number; title: string; step: number; totalSteps: number; onNext: () => void };
  video: NonNullable<LessonContent["video"]>;
}) {
  const videos = [video, ...(video.next ?? [])];
  const [index, setIndex] = useState(0);
  const current = videos[index];
  const isLast = index === videos.length - 1;
  return (
    <StageStep
      {...shared}
      instruction={current.instruction}
      layout="video"
      nextLabel={isLast ? undefined : "לסרטון הבא"}
      onNext={isLast ? shared.onNext : () => setIndex((i) => i + 1)}
    >
      <LessonVideo key={current.src} title={current.title} src={current.src} poster={current.poster} />
    </StageStep>
  );
}
