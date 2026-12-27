import { lazy, type ComponentType } from 'react'
import type { ChapterId } from '../config/campaign'

export interface ChapterProps {
  onExit: () => void
}

/** Chapters that are finished. A chapter that is not listed here shows a friendly "not ready" page. */
export const chapterModules: Partial<Record<ChapterId, ComponentType<ChapterProps>>> = {
  1: lazy(() => import('./Chapter1')),
  2: lazy(() => import('./Chapter2')),
}
