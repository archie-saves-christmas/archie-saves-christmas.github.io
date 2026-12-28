import { lazy, Suspense, useEffect, useState } from 'react'
import { RefereeOverlay } from '../components/RefereeOverlay'
import { SettingsDialog } from '../components/SettingsDialog'
import { ReplayDialog } from '../components/ReplayDialog'
import { CHALLENGES, chapterModules } from '../chapters'
import type { ChapterId } from '../config/campaign'
import { useNow } from '../hooks/useNow'
import { isAvailable } from '../lib/dateLogic'
import { currentTime } from '../lib/testClock'
import { Snow } from './Snow'
import { GameProvider, useGame } from './game'
import { Home } from './Home'

const NotReady = lazy(() => import('../chapters/NotReady'))

function Game() {
  const { t, play, save, revealLocked } = useGame()
  const now = useNow()
  const [open, setOpen] = useState<ChapterId | null>(null)
  const [challenge, setChallenge] = useState(false)
  const [replay, setReplay] = useState<ChapterId | null>(null)
  const [refused, setRefused] = useState<ChapterId | null>(null)
  const [settings, setSettings] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [open])

  const start = (chapter: ChapterId, hard: boolean) => {
    setReplay(null)
    setChallenge(hard)
    setOpen(chapter)
  }
  const openChapter = (chapter: ChapterId) => {
    if (isAvailable(chapter, currentTime())) {
      play('tap')
      if (CHALLENGES.includes(chapter) && save.completedChapters.includes(chapter)) setReplay(chapter)
      else start(chapter, false)
    } else {
      setRefused(chapter)
    }
  }
  const closeReferee = () => {
    if (refused) revealLocked(refused)
    setRefused(null)
  }
  const Chapter = open ? (chapterModules[open] ?? NotReady) : null

  return (
    <div className="app">
      <Snow />
      <nav className="bar">
        {open ? <button className="round" onClick={() => setOpen(null)} aria-label={t('back')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12L15 20" /></svg></button> : <span />}
        <button className="round" onClick={() => setSettings(true)} aria-label={t('settings')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7H21M3 17H21" /><circle cx="9" cy="7" r="3" /><circle cx="16" cy="17" r="3" /></svg>
        </button>
      </nav>
      {Chapter ? (
        <Suspense fallback={<main className="chapter" />}>
          <Chapter challenge={challenge} onExit={() => setOpen(null)} />
        </Suspense>
      ) : (
        <Home now={now} onOpen={openChapter} />
      )}
      {replay && <ReplayDialog chapter={replay} onPlay={(hard) => start(replay, hard)} onClose={() => setReplay(null)} />}
      {refused && <RefereeOverlay chapter={refused} onClose={closeReferee} />}
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  )
}

export function App() {
  return <GameProvider><Game /></GameProvider>
}
