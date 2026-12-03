'use client'

import React, { useEffect, useState } from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { EmbeddedDrivingSimulator, preloadDrivingSimulator } from '@/components/embedded-driving-simulator'
import { ArrowLeft, Play, Lock, CheckCircle, AlertCircle } from 'lucide-react'

import { sessionManager } from "@/components/drive-simulator/simulator/gameplay/sessionManager"
import { saveResultRequest } from "@/lib/api"

export const PracticeSimulator = () => {
  const { navigateTo, practiceData, addPracticeSession, unlockPracticeLevel, addXP } = useApp()
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null)
  const [selectedSessionNumber, setSelectedSessionNumber] = useState<number | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationProgress, setSimulationProgress] = useState(0)
  const [sessionScore, setSessionScore] = useState<number | null>(null)

  // Once the 3D simulator has been mounted for the first time, it's kept
  // mounted (just hidden) for the rest of this screen's lifetime instead of
  // being torn down and rebuilt for every session — see the render section
  // below. `activeSession` holds the last levelId/sessionNumber it should
  // show, since selectedLevelId/selectedSessionNumber get cleared as soon
  // as the person backs out to the level/session picker.
  const [simulatorMounted, setSimulatorMounted] = useState(false)
  const [activeSession, setActiveSession] = useState<{ levelId: number; sessionNumber: number } | null>(null)

  // Start fetching the simulator's JS chunk and 3D assets (car/building/
  // tree/etc glb files) as soon as this screen opens, well before the
  // person has picked a level/session or clicked "Start Simulation" — so
  // those are already warm in the browser cache by the time the Canvas
  // actually mounts.
  useEffect(() => {
    preloadDrivingSimulator()
  }, [])

  // While the 3D simulator is the active view, lock the page's own scroll.
  // The simulator now renders as a fixed full-viewport overlay (see the
  // render section below), so nothing behind it should be scrollable —
  // this is belt-and-suspenders alongside the Controls.js preventDefault()
  // fix, in case scrolling is ever triggered by something other than the
  // driving keys (e.g. a trackpad/mouse wheel).
  useEffect(() => {
    if (!isSimulating) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isSimulating])

  const handleLevelSelect = (levelId: number) => {
    setSelectedLevelId(levelId)
    setSelectedSessionNumber(null)
    setSessionScore(null)
  }

  const handleStartSimulation = (levelId: number, sessionNumber: number) => {
    setSelectedLevelId(levelId)
    setSelectedSessionNumber(sessionNumber)
    setActiveSession({ levelId, sessionNumber })
    setSimulatorMounted(true)
    setIsSimulating(true)
    setSimulationProgress(0)
    setSessionScore(null)
  }

  const handleFinishSimulation = () => {
    if (selectedLevelId === null || selectedSessionNumber === null) return

    // Get actual score achieved in 3D simulator
    const simScore = sessionManager.score !== undefined ? sessionManager.score : 85
    const score = Math.max(0, Math.min(100, simScore))
    const stats = sessionManager.getSessionStats()

    setSessionScore(score)
    setIsSimulating(false)
    setSimulationProgress(100)

    addPracticeSession(
      selectedLevelId,
      selectedSessionNumber,
      score,
      100,
      stats.timeSpentSeconds
    )
    addXP(score * 2)

    if (score >= 75 && selectedLevelId < 3) {
      unlockPracticeLevel(selectedLevelId + 1)
    }

    // Save to backend for history/progress page. Local progress already
    // works via localStorage above, so a failed save here just gets logged
    // rather than interrupting the user.
    saveResultRequest({
      sessionType: 'practice',
      levelId: selectedLevelId,
      sessionNumber: selectedSessionNumber,
      score,
      passed: score >= 75,
      timeSpentSeconds: stats.timeSpentSeconds,
      maxSpeedKmh: stats.maxSpeedKmh,
      avgSpeedKmh: stats.avgSpeedKmh,
      violationsCount: stats.violationsCount,
      violationTypes: stats.violationTypes,
    }).catch((err) => console.error('Failed to save practice result:', err.message))
  }

  const handleResetSession = () => {
    setSelectedSessionNumber(null)
    setSessionScore(null)
    setIsSimulating(false)
    setSimulationProgress(0)
  }

  const currentLevel = practiceData.levels.find((l) => l.id === selectedLevelId)
  const level1 = practiceData.levels[0]
  const level2 = practiceData.levels[1]
  const level3 = practiceData.levels[2]

  return (
    <div className="min-h-screen bg-background grid-bg scanlines flex flex-col">

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {!selectedLevelId ? (
          /* Level Selection */
          <>
            <div className="mb-8">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1 mb-3">
                3D Practice Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Select Your Training Level</h2>
              <p className="text-muted-foreground mt-1 text-sm">Progress through realistic driving scenarios to sharpen your skills.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[level1, level2, level3].map((level) => (
                <button
                  key={level.id}
                  onClick={() => level.unlocked && handleLevelSelect(level.id)}
                  disabled={!level.unlocked}
                  className={`group relative overflow-hidden rounded-lg p-8 transition-all ${
                    level.unlocked
                      ? 'bg-card border-2 border-transparent hover:border-primary glow-cyan cursor-pointer'
                      : 'bg-card border-2 border-border/30 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {/* Gradient */}
                  <div
                    className={`absolute inset-0 opacity-10 ${
                      level.id === 1
                        ? 'bg-gradient-to-br from-primary'
                        : level.id === 2
                          ? 'bg-gradient-to-br from-accent'
                          : 'bg-gradient-to-br from-purple-500'
                    } group-hover:opacity-20 transition-opacity`}
                  ></div>

                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className={`mb-4 text-4xl font-bold ${level.unlocked ? 'text-primary' : 'text-muted-foreground'}`}>
                      {level.id}
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-2">{level.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{level.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {level.sessions.length} sessions completed
                    </p>
                    {!level.unlocked && (
                      <div className="mt-4 text-xs text-accent font-semibold flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Locked
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : !selectedSessionNumber ? (
          /* Session Selection */
          <>
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => setSelectedLevelId(null)}
                className="text-muted-foreground hover:text-primary mb-4"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Levels
              </Button>
              <h2 className="text-2xl font-bold text-foreground uppercase tracking-wider">{currentLevel?.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{currentLevel?.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((sessionNumber) => {
                const session = currentLevel?.sessions.find((s) => s.sessionNumber === sessionNumber)
                return (
                  <button
                    key={sessionNumber}
                    onClick={() => handleStartSimulation(selectedLevelId!, sessionNumber)}
                    disabled={isSimulating}
                    className="group relative overflow-hidden rounded-lg p-8 bg-card border-2 border-transparent hover:border-primary glow-cyan transition-all"
                  >
                    <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-primary group-hover:opacity-20 transition-opacity"></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="mb-4 text-4xl font-bold text-primary">
                        Session {sessionNumber}
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">Model Test Session</p>
                      {session ? (
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 text-primary justify-center">
                            <CheckCircle className="w-4 h-4" />
                            <span className="text-sm font-semibold">Completed</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Score: {session.score}/{session.totalQuestions}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-accent font-semibold">Ready to start</p>
                      )}
                      <div className="mt-4 text-xs text-primary font-semibold group-hover:translate-y-1 transition-transform">
                        <Play className="w-4 h-4 inline mr-1" />
                        Start Simulation
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        ) : isSimulating ? null : sessionScore !== null ? (
          /* Feedback Report */
          <div className="max-w-2xl mx-auto">
            <div className="cyber-card mb-6">
              <h2 className="text-2xl font-bold text-primary mb-6 uppercase tracking-wider">Session Feedback Report</h2>

              {/* Score */}
              <div className={`mb-8 p-6 rounded-lg ${sessionScore >= 75 ? 'bg-primary/20 border-2 border-primary' : 'bg-accent/20 border-2 border-accent'}`}>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Final Score</p>
                <p className="text-5xl font-bold text-foreground mb-2">{sessionScore}</p>
                <p className={`text-sm font-semibold ${sessionScore >= 75 ? 'text-primary' : 'text-accent'}`}>
                  {sessionScore >= 75 ? 'Passed - Good Performance' : 'Needs Improvement'}
                </p>
              </div>

              {/* Breakdown Table */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider">Performance Breakdown</h3>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-primary/10 border-b border-border">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Category</th>
                        <th className="px-4 py-3 text-right font-semibold text-foreground">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Vehicle Control</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(sessionScore * 0.3)}/30
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Road Awareness</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(sessionScore * 0.4)}/40
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Safety Practices</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(sessionScore * 0.3)}/30
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recommendations */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider">Recommendations</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground text-sm">Practice highway merging techniques</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground text-sm">Review traffic sign meanings</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground text-sm">Improve reaction time to hazards</span>
                  </li>
                </ul>
              </div>

              {/* Next Steps */}
              <div className="p-4 bg-secondary/10 rounded-lg border border-border mb-6">
                <p className="text-sm text-foreground">
                  <span className="font-bold">Next Steps:</span>{' '}
                  {sessionScore >= 75
                    ? `Excellent work! You've unlocked the next level.`
                    : 'Review the learning materials and try the session again.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={handleResetSession}
                  variant="outline"
                  className="flex-1 border-primary text-primary hover:bg-primary/10"
                >
                  Try Another Session
                </Button>
                <Button
                  onClick={() => {
                    navigateTo('dashboard')
                    setSelectedLevelId(null)
                    setSelectedSessionNumber(null)
                  }}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Return to Dashboard
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Embedded 3D Simulator — mounted once (on the first "Start
            Simulation" click) and then kept mounted for the rest of this
            screen's lifetime, just hidden via CSS when not the active view.
            This is what lets a session finish and the next one start
            without rebuilding the WebGL context / reloading & re-cloning
            every 3D model from scratch each time; sessionManager.initSession
            (triggered inside Car.jsx whenever levelId/sessionNumber change)
            already fully resets scoring/position/engine state for the new
            session, so nothing here is stale between runs. */}
        {simulatorMounted && activeSession && (
          // `fixed inset-0` takes the simulator out of this page's normal
          // scrollable flow entirely and pins it to the full viewport —
          // it's no longer boxed inside the max-w-7xl/py-8 <main> above,
          // so there's nothing above or below it on screen to scroll to.
          <div className={isSimulating ? 'fixed inset-0 z-50 bg-black' : 'hidden'}>
            <EmbeddedDrivingSimulator
              levelId={activeSession.levelId}
              sessionNumber={activeSession.sessionNumber}
              onFinish={handleFinishSimulation}
              active={isSimulating}
            />
          </div>
        )}
      </main>
    </div>
  )
}
