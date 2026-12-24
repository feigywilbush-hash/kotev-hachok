import { StepVideo } from "./StepVideo";

/**
 * The lesson video inside a step's stage. Until a video is supplied the stage stays the
 * plain grey placeholder from the design.
 */
export function LessonVideo({ src, poster, title }: { src?: string; poster?: string; title: string }) {
  if (!src) return <span className="sr-only">{title}: הסרטון יתווסף בקרוב</span>;
  return <StepVideo src={src} poster={poster} aria-label={title} />;
}
