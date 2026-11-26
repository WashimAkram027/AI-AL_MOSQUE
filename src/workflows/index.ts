import type { Chapter, ChapterId } from '../engine/types';
import { monFamilyNight } from './monFamilyNight';
import { wedSalahChange } from './wedSalahChange';
import { thuSponsorDinner } from './thuSponsorDinner';
import { satRecap } from './satRecap';
import { janazah } from './janazah';

/** Story chapters in timeline order (Mon → Wed → Thu → Sat). */
export const STORY_CHAPTERS: Chapter[] = [monFamilyNight, wedSalahChange, thuSponsorDinner, satRecap];
export const ALL_CHAPTERS: Chapter[] = [...STORY_CHAPTERS, janazah];

export const chapterById = (id: ChapterId): Chapter => {
  const c = ALL_CHAPTERS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown chapter ${id}`);
  return c;
};

/**
 * Route free text (typed or "spoken") to a chapter.
 * Janazah wins first (urgent), then the current chapter if it matches, then story order.
 */
export function matchChapter(text: string, current?: ChapterId | null): Chapter | null {
  if (janazah.match.some((r) => r.test(text))) return janazah;
  const cur = current ? ALL_CHAPTERS.find((c) => c.id === current) : undefined;
  if (cur && cur.match.some((r) => r.test(text))) return cur;
  return STORY_CHAPTERS.find((c) => c.match.some((r) => r.test(text))) ?? null;
}

export { monFamilyNight, wedSalahChange, thuSponsorDinner, satRecap, janazah };
