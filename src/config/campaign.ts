/** The one place to change for another year. */
export const CAMPAIGN_YEAR = 2027

export const CHAPTERS = [1, 2, 3, 4, 5, 6, 7] as const
export type ChapterId = (typeof CHAPTERS)[number]
