import { lazy, type ComponentType } from 'react'
import type { ChapterId } from '../config/campaign'

export interface ChapterProps {
  onExit: () => void
  /** The hard version, without the story. Only for the chapters in CHALLENGES. */
  challenge?: boolean
}

/** Chapters with a challenge, which opens once the chapter is solved. */
export const CHALLENGES: ChapterId[] = [1, 2, 3, 4, 5, 6, 7]

/** Chapters that are finished. A chapter that is not listed here shows a friendly "not ready" page. */
export const chapterModules: Partial<Record<ChapterId, ComponentType<ChapterProps>>> = {
  1: lazy(() => import('./Chapter1')),
  2: lazy(() => import('./Chapter2')),
  3: lazy(() => import('./Chapter3')),
  4: lazy(() => import('./Chapter4')),
  5: lazy(() => import('./Chapter5')),
  6: lazy(() => import('./Chapter6')),
  7: lazy(() => import('./Chapter7')),
}
