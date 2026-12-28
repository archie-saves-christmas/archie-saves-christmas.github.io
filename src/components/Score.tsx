import { useGame } from '../app/game'
import { SHOOTERS } from '../lib/hockey'

const count = (shots: boolean[]) => shots.filter(Boolean).length

/** The scoreboard above the ice. True is a goal. */
export function Score({ sokol, khimik }: { sokol: boolean[]; khimik: boolean[] }) {
  const { t } = useGame()
  return (
    <div className="score" role="status" aria-label={`${t('hSokol')} ${count(sokol)} : ${count(khimik)} ${t('hKhimik')}`}>
      <Tally name={t('hSokol')} shots={sokol} />
      <b>{count(sokol)} : {count(khimik)}</b>
      <Tally name={t('hKhimik')} shots={khimik} />
    </div>
  )
}

/** A dot for each shooter: blue for a goal, red for a miss. After five shooters each it shows the last five. */
function Tally({ name, shots }: { name: string; shots: boolean[] }) {
  const last = shots.slice(-SHOOTERS)
  return <span>{name}<i aria-hidden="true">{Array.from({ length: SHOOTERS }, (_, i) => <i key={i} className={last[i] === undefined ? '' : last[i] ? 'goal' : 'miss'} />)}</i></span>
}
