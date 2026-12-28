import { useEffect, useState } from 'react'
import { Archie } from '../art/Archie'
import { CardPicture } from '../art/CardPicture'
import { QuickPetting } from '../art/Petting'
import { PawShape, STAR_PATH } from '../art/shapes'
import { CHALLENGES } from '../chapters'
import { CHAPTERS, type ChapterId } from '../config/campaign'
import type { TextKey } from '../i18n/en'
import { isAvailable } from '../lib/dateLogic'
import { useGame } from './game'

export function Home({ now, onOpen }: { now: number; onOpen: (chapter: ChapterId) => void }) {
  const { t, date, save } = useGame()
  return (
    <main className="home">
      <header className="home-head">
        <h1>{t('title')}</h1>
        <HomeArchie />
        <div className="speech">
          <p className="speech-lead">{t('greeting')}</p>
          <p>{t('homeIntro')}</p>
        </div>
      </header>
      <ol className="cards">
        {CHAPTERS.map((chapter) => {
          const available = isAvailable(chapter, now)
          const locked = !available && save.revealedLockedChapters.includes(chapter)
          const done = available && save.completedChapters.includes(chapter)
          const mastered = done && save.completedChallenges.includes(chapter)
          const challenge = done && !mastered && CHALLENGES.includes(chapter)
          return (
            <li key={chapter} className={chapter === 7 ? 'wide' : undefined}>
              <button className={`card${locked ? ' is-locked' : ''}${done ? ' is-done' : ''}`} data-chapter={chapter} onClick={() => onOpen(chapter)}>
                <span className="card-picture"><CardPicture chapter={chapter} /></span>
                <span className="card-day">{date(chapter)}</span>
                <span className="card-title">{t(`c${chapter}` as TextKey)}</span>
                {locked && <span className="badge"><Lock />{t('locked', { date: date(chapter) })}</span>}
                {done && <span className={`badge done${challenge ? ' challenge' : ''}`}>{challenge || mastered ? <Star /> : <Paw />}{t(challenge ? 'challenge' : mastered ? 'mastered' : 'done')}</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </main>
  )
}

// As long as the hand needs to reach in, stroke and leave (.reach in art.css).
const PETTING = 4200

/** Archie sits on the main screen and likes to be stroked. */
function HomeArchie() {
  const { t, play } = useGame()
  const [petting, setPetting] = useState(false)
  useEffect(() => {
    if (!petting) return
    const timer = window.setTimeout(() => setPetting(false), PETTING)
    return () => window.clearTimeout(timer)
  }, [petting])
  const pet = () => {
    if (petting) return
    play('found')
    setPetting(true)
  }
  return (
    <button className="home-archie" aria-label={t('petArchie')} onClick={pet}>
      <Archie pose={petting ? 'petted' : 'sit'}>{petting && <QuickPetting />}</Archie>
    </button>
  )
}

function Lock() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" /><rect x="3.5" y="9" width="13" height="9" rx="2" fill="currentColor" /></svg>
}

function Star() {
  return <svg viewBox="-105 -105 210 210" aria-hidden="true" fill="currentColor"><path d={STAR_PATH} /></svg>
}

function Paw() {
  return <svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><PawShape /></svg>
}
