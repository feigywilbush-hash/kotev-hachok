import type { ReactNode } from "react";

import type { PyramidRound } from "@/components/kotev/steps/PyramidStep";
import type { SortRound } from "@/components/kotev/steps/RuleSortGame";
import type { ComicRound } from "@/components/kotev/steps/ComicFixGame";
import type { QuizQuestion } from "@/components/kotev/steps/QuizStep";
import type { TopicRound, WriteRound } from "@/components/kotev/steps/TopicBubbleStep";
import type { SpaceRound } from "@/components/kotev/steps/SpaceChoiceStep";
import type { DeskRound } from "@/components/kotev/steps/DeskShareGame";
import type { TouchRound } from "@/components/kotev/steps/TouchGame";
import type { SocialPart } from "@/components/kotev/steps/SocialVideosStep";

/** `phoneSrc`: an optional landscape version shown on phones instead of cropping `src`. */
type Picture = { src: string; alt: string; phoneSrc?: string };

/** Everything that changes from one law to the next; the five steps themselves are shared. */
export type LessonContent = {
  number: number;
  title: string;
  /** The picture on the law's card in the lessons page. */
  cardImage: Picture;
  intro: { image: Picture; trafficText: ReactNode; trafficWarning?: string; wideTraffic?: boolean; compactCards?: boolean; smallText?: boolean; socialText: ReactNode };
  /**
   * `title` replaces the law's name on this step only, e.g. a shorter one that fits beside the game.
   * `game` picks the driving game; the no-entry one when left out.
   */
  drive: { instruction: ReactNode; title?: string; game?: "no-entry" | "hierarchy" | "merge" | "distance" };
  /**
   * The "בכביש החברתי" video; left out when `socialParts` replaces it. `next` adds more videos to the
   * same step: the button under the video reads "לסרטון הבא" until the last one.
   */
  video?: {
    instruction: string;
    title: string;
    src: string;
    poster: string;
    next?: {
      instruction: ReactNode;
      title: string;
      src: string;
      poster: string;
      /** Seconds where pressing the "אין כניסה" button on the video is right; shows the button when set. */
      noEntryMoments?: { start: number; end: number }[];
    }[];
  };
  /** When set, the "בכביש החברתי" step is these short videos, each followed by an activity, instead of the one video. */
  socialParts?: SocialPart[];
  /** The "משחק ותרגול" quiz; left out when one of the games below replaces it. */
  quiz?: QuizQuestion[];
  /** When set, the "משחק ותרגול" step is the pyramid game instead of the quiz. */
  pyramid?: { instruction: ReactNode; rounds: PyramidRound[]; comics?: { instruction: ReactNode; rounds: ComicRound[] }; sort?: SortRound };
  /** When set, the "משחק ותרגול" step is the speech-bubble topic game (law 3). */
  topicGame?: { instruction: ReactNode; scene: Picture; wideScene?: Picture; bubble: string; rounds: TopicRound[]; writeRounds?: WriteRound[] };
  /** When set, the "משחק ותרגול" step is the pick-the-right-picture personal-space game (law 4). */
  spaceGame?: { instruction: ReactNode; rounds: SpaceRound[]; desk?: DeskRound; touch?: TouchRound[] };
  home: { text: ReactNode; sheet: Picture; downloadHref: string; downloadName: string };
};
