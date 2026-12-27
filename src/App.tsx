import { useState } from 'react'
import { GoalScreen } from './components/GoalScreen'
import { GameScreen } from './components/GameScreen'
import { HowToPlay } from './components/HowToPlay'
import { TitleScreen } from './components/TitleScreen'
import { buildGoalReport, createGame } from './game/engine'
import { saveResult } from './game/storage'
import type { GameState, ModeId, Screen } from './types'

export default function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [game, setGame] = useState<GameState | null>(null)
  const [lastMode, setLastMode] = useState<ModeId>('steady')

  function start(mode: ModeId) {
    setLastMode(mode)
    setGame(createGame(mode))
    setScreen('play')
  }

  function finish(next: GameState) {
    const report = buildGoalReport(next)
    saveResult({
      mode: next.mode,
      total: report.total,
      rank: report.rank,
      dividendAnnual: report.dividendAnnual,
      turns: next.turn,
      typeName: report.typeName,
    })
    setGame(next)
    setScreen('goal')
  }

  return (
    <div className="min-h-screen">
      {screen === 'title' ? <TitleScreen onStart={start} onHowTo={() => setScreen('howto')} /> : null}
      {screen === 'howto' ? <HowToPlay onBack={() => setScreen('title')} /> : null}
      {screen === 'play' && game ? (
        <GameScreen state={game} onChange={setGame} onGoal={finish} />
      ) : null}
      {screen === 'goal' && game ? (
        <GoalScreen state={game} onReplay={() => start(lastMode)} onTitle={() => setScreen('title')} />
      ) : null}
    </div>
  )
}
