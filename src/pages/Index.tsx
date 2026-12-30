import { useEffect, useRef, useState } from "react";

import { DistanceDriveGame } from "@/components/kotev/games/DistanceDriveGame";
import { HierarchyDriveGame } from "@/components/kotev/games/HierarchyDriveGame";
import { MergeDriveGame } from "@/components/kotev/games/MergeDriveGame";
import { NoEntryDriveGame } from "@/components/kotev/games/NoEntryDriveGame";
import { KotevLayout } from "@/components/kotev/KotevLayout";
import { ForumBanner, ForumPage } from "@/components/kotev/pages/ForumPage";
import { FORUM_HASH, isForumHash } from "@/forum/forumData";
import { AccountBanner, AccountPage, savedChildName } from "@/components/kotev/pages/AccountPage";
import { HomeBanner, HomePage, type HomeLesson } from "@/components/kotev/pages/HomePage";
import { LessonsBanner, LessonsPage, type Lesson } from "@/components/kotev/pages/LessonsPage";
import { accessFor, loadEarned, loadMember, loadProgress, saveEarned, saveMember, saveVisit } from "@/lib/progress";
import { SalesPage } from "@/components/kotev/pages/SalesPage";
import { HomePracticeStep } from "@/components/kotev/steps/HomePracticeStep";
import { IntroStep } from "@/components/kotev/steps/IntroStep";
import { NoEntryVideo } from "@/components/kotev/steps/NoEntryVideo";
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
const UPCOMING_LESSONS: Record<number, Pick<Lesson, "title"> & Partial<Pick<Lesson, "image">>> = {
  5: {
    title: "ניהול שיחה",
    image: { src: "./assets/lesson-5e.webp", alt: "שני ילדים יושבים על ספסל בפארק, אחד מדבר והשני, עם כובע כחול-לבן וחולצה צהובה, מקשיב ומחכה לתורו" },
  },
  6: {
    title: "בקשת סליחה",
    image: { src: "./assets/lesson-6f.webp", alt: "ילד מבקש סליחה מחבר שלו על הגלידה שנפלה, והחבר עם הכובע הכחול-לבן והחולצה המשובצת מושיט לו יד ומחייך" },
  },
  7: {
    title: "התחשבות באחר",
    image: { src: "./assets/lesson-7f.webp", alt: "ילד עם כובע כחול-לבן בונה בשקט מגדל קוביות ושם אצבע על הפה, כי אחיו התינוק ישן בעריסה, ואבא שלו מחייך מהדלת" },
  },
  8: {
    title: "התמודדות עם הפסד",
    image: { src: "./assets/lesson-8d.webp", alt: "שני ילדים בפארק לוחצים ידיים אחרי משחק קופסה, והילד עם הכובע הכחול-לבן שהפסיד מחייך ומברך את המנצח" },
  },
  9: {
    title: "עירנות לרגשות",
    image: { src: "./assets/lesson-9e.webp", alt: "ילד עצוב יושב לבד על ספסל בחצר בית הספר, והילד עם הכובע הכחול-לבן שם לב, מתכופף לידו ומזמין אותו לשחק" },
  },
  10: {
    title: "נימוסי שולחן",
    image: { src: "./assets/lesson-10f.webp", alt: "ילד עם כובע כחול-לבן וילדה עם שתי קוקיות יושבים ליד שולחן האוכל ואוכלים יפה במזלג" },
  },
  11: {
    title: "שמירת נקיון",
    image: { src: "./assets/lesson-11e.webp", alt: "ילד עם כובע כחול-לבן וחולצה כתומה שוטף ידיים עם סבון בברזייה ברחוב, וחבר שלו מחכה עם מגבת" },
  },
  12: {
    title: "עוצמת קול",
    image: { src: "./assets/lesson-12e.webp", alt: "שני ילדים באוטובוס, והילד עם הכובע הכחול-לבן לוחש לחבר שלו כדי לא להפריע לנוסעים" },
  },
  13: {
    title: "למה מתכוונים?",
    image: { src: "./assets/lesson-13d.webp", alt: "מורה מסביר משהו בכיתה, ולילד עם הכובע הכחול-לבן יש בועת מחשבה שבה סימן שאלה הופך לנורה דולקת" },
  },
  14: {
    title: "הבנת הומור",
    image: { src: "./assets/lesson-14d.webp", alt: "שלושה ילדים יושבים על ספסל בחצר בית הספר, אחד מספר בדיחה והילד עם הכובע הכחול-לבן וחבר נוסף צוחקים" },
  },
  15: {
    title: "אמירת תודה",
    image: { src: "./assets/lesson-15g.webp", alt: "אמא מגישה לילד עם הכובע הכחול-לבן כריך במטבח, והוא אומר לה תודה בחיוך ויד על הלב" },
  },
  16: {
    title: "יוזמה",
    image: { src: "./assets/lesson-16d.webp", alt: "ילד עם כובע כחול-לבן זורק בקבוק לפח בפארק, וחבר שלו מתחיל לאסוף גם הוא" },
  },
  17: {
    title: "פתרון בעיות",
    image: { src: "./assets/lesson-17e.webp", alt: "כדור נתקע על עץ בפארק. החבר מודאג, והילד עם הכובע הכחול-לבן מקבל רעיון ומוריד את הכדור עם מטאטא ארוך" },
  },
  18: {
    title: "מתן זכות קדימה",
    image: { src: "./assets/lesson-18d.webp", alt: "ילד עם כובע כחול-לבן מחזיק את דלת המכולת ונותן לסבא עם מקל לעבור ראשון" },
  },
  19: {
    title: "גמישות",
    image: { src: "./assets/lesson-19d.webp", alt: "התחיל לרדת גשם, ושני ילדים משחקים בשמחה במשחק קופסה ליד החלון, והכדור מונח לידם" },
  },
  20: {
    title: "נתינה ופרגון",
    image: { src: "./assets/lesson-20d.webp", alt: "חבר מראה בגאווה ציור שצייר, והילד עם הכובע הכחול-לבן מפרגן לו באגודל ומציע לו טושים" },
  },
};

/** Built laws open from their card; the rest keep an empty picture frame and a placeholder name until they're written. */
const LESSONS: Lesson[] = Array.from({ length: LESSON_COUNT }, (_, i) => {
  const lesson = BUILT_LESSONS[i];
  return lesson
    ? { number: lesson.number, title: lesson.title, image: lesson.cardImage, href: stepHash(lesson.number, 0) }
    : { number: i + 1, ...(UPCOMING_LESSONS[i + 1] ?? { title: "בקרוב..." }) };
});

/** The home page lists the same laws, with each built law's sheet to print. */
const HOME_LESSONS: HomeLesson[] = LESSONS.map((l, i) => {
  const built = BUILT_LESSONS[i];
  if (!built) return l;
  const firstVideo = built.video ?? built.socialParts?.[0]?.video;
  return {
    ...l,
    sheet: { href: built.home.downloadHref, name: built.home.downloadName, image: built.home.sheet },
    week: { rule: built.intro.socialText, video: firstVideo && { src: firstVideo.src, poster: firstVideo.poster, title: firstVideo.title } },
  };
});

/**
 * When the child signed up (null = not signed up: only law 1 is open). Until there are real accounts,
 * the demo child "דניאל" signed up 10 days ago, so laws 1-3 are open and law 4 opens in 4 days.
 */
const DEMO_SIGNED_UP_AT: number = Date.now() - 10 * 86_400_000;

const HOME_HASH = "#home";
/** The site opens on the home page (no address, or #home). */
const isHomePage = () => window.location.hash === "" || window.location.hash === "#" || window.location.hash === HOME_HASH;

const ACCOUNT_HASH = "#account";
const isAccountPage = () => window.location.hash === ACCOUNT_HASH;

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
  const [showHome, setShowHome] = useState(isHomePage);
  const [showAccount, setShowAccount] = useState(isAccountPage);
  const [childName, setChildName] = useState(() => savedChildName("דניאל"));
  // Bought access or not. Visitors see the sales page as the home page and can try law 1 only.
  const [member, setMember] = useState(loadMember);
  const [joinOpen, setJoinOpen] = useState(false);
  const signedUpAt = member ? DEMO_SIGNED_UP_AT : null;
  const access = accessFor(signedUpAt, LESSON_COUNT);
  const login = () => {
    saveMember(true);
    setMember(true);
    setJoinOpen(false);
    window.location.hash = HOME_HASH;
    window.scrollTo({ top: 0 });
  };
  const logout = () => {
    saveMember(false);
    setMember(false);
    window.location.hash = HOME_HASH;
    window.scrollTo({ top: 0 });
  };

  // Snail points: one for each step finished and each success inside a step (and each day of the home challenge).
  // Each success counts once (keyed), so replaying the game or revisiting a step doesn't add more.
  // The keys are kept in the browser, so the snails are still there next time.
  const earned = useRef(new Set<string>(loadEarned()));
  const [points, setPoints] = useState(() => earned.current.size);
  const earn = (key: string) => {
    if (earned.current.has(key)) return;
    earned.current.add(key);
    saveEarned([...earned.current]);
    setPoints(earned.current.size);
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
      setShowHome(isHomePage());
      setShowAccount(isAccountPage());
      setPlace(placeFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Remember the step the child is on, for "ממשיכים מאיפה שעצרת" on the home page.
  const inLesson = !showHome && !showLessons && !showForum && !showAccount;
  // Laws after the first are for children who bought access: visitors go to the price on the sales page.
  const lockedLesson = inLesson && !member && lesson.number > 1;
  useEffect(() => {
    if (inLesson && !lockedLesson) saveVisit(lesson.number, step);
  }, [inLesson, lockedLesson, lesson.number, step]);
  useEffect(() => {
    if (!lockedLesson) return;
    window.location.replace(HOME_HASH);
    window.setTimeout(() => document.querySelector("#sales-price")?.scrollIntoView({ block: "start" }), 120);
  }, [lockedLesson]);

  // Points are keyed by law too, so finishing the same step in another law still counts.
  const earnHere = (key: string) => earn(`${lesson.number}-${key}`);
  const nextLesson = BUILT_LESSONS[place.lesson + 1];

  const shared = { lawNumber: lesson.number, title: lesson.title, step: step + 1, totalSteps: LESSON_STEPS.length, onNext: () => {
      earnHere(`step-${step}`);
      goTo(step + 1);
    },
  };

  if (showAccount) {
    return (
      <KotevLayout user={{ name: childName, points }} banner={<AccountBanner userName={childName} />} activeHref={ACCOUNT_HASH}>
        <AccountPage
          childName={childName}
          points={points}
          lessons={LESSONS}
          progress={loadProgress()}
          access={access}
          signedUpAt={signedUpAt}
          onNameChange={(name) => setChildName(name || "דניאל")}
          onLogout={member ? logout : undefined}
        />
      </KotevLayout>
    );
  }

  if (showHome || lockedLesson) {
    if (!member) {
      return (
        <SalesPage
          lessons={LESSONS}
          trialHref={stepHash(1, 0)}
          joinOpen={joinOpen}
          onJoinOpenChange={setJoinOpen}
          onDemoLogin={login}
        />
      );
    }
    return (
      <KotevLayout user={{ name: childName, points }} banner={<HomeBanner userName={childName} />} activeHref={HOME_HASH}>
        <HomePage
          points={points}
          lessons={HOME_LESSONS}
          steps={LESSON_STEPS}
          progress={loadProgress()}
          access={access}
          stepHref={stepHash}
          onEarn={earn}
        />
      </KotevLayout>
    );
  }

  if (showForum) {
    return (
      <KotevLayout user={{ name: childName, points }} banner={<ForumBanner />} activeHref={FORUM_HASH}>
        <ForumPage userName={childName} onEarn={earn} />
      </KotevLayout>
    );
  }

  if (showLessons) {
    return (
      <KotevLayout user={{ name: childName, points }} banner={<LessonsBanner />} activeHref={LESSONS_HASH}>
        {/* Visitors can open law 1; the other built laws lead to the sales page. */}
        <LessonsPage lessons={member ? LESSONS : LESSONS.map((l) => (l.number > 1 && l.href ? { ...l, href: HOME_HASH } : l))} />
      </KotevLayout>
    );
  }

  return (
    <KotevLayout
      user={{ name: childName, points }}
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
          comics={lesson.pyramid.comics}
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const current = videos[index];
  const isLast = index === videos.length - 1;
  return (
    <StageStep
      {...shared}
      instruction={current.instruction}
      layout="video"
      nextLabel={isLast ? undefined : "לסרטון הבא"}
      onNext={isLast ? shared.onNext : () => setIndex((i) => i + 1)}
      feedback={"noEntryMoments" in current && current.noEntryMoments ? feedback : undefined}
    >
      {"noEntryMoments" in current && current.noEntryMoments ? (
        <NoEntryVideo key={current.src} title={current.title} src={current.src} poster={current.poster} moments={current.noEntryMoments} onFeedback={setFeedback} />
      ) : (
        <LessonVideo key={current.src} title={current.title} src={current.src} poster={current.poster} />
      )}
    </StageStep>
  );
}
