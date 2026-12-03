'use client'

import React, { useEffect, useState } from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { EmbeddedDrivingSimulator, preloadDrivingSimulator } from '@/components/embedded-driving-simulator'
import { AlertTriangle, CheckCircle, Clock, Cloud, Moon, AlertCircle, Zap } from 'lucide-react'
import { EMERGENCY_SCENARIOS } from '@/lib/syllabus'
import { sessionManager } from '@/components/drive-simulator/simulator/gameplay/sessionManager'
import { saveResultRequest } from '@/lib/api'

export const FinalTest = () => {
  const { navigateTo, submitFinalTest } = useApp()
  const [stage, setStage] = useState<'warning' | 'testing' | 'results'>('warning')
  const [testScore, setTestScore] = useState<number | null>(null)

  // Warm the simulator's JS chunk + 3D assets as soon as the warning/rules
  // screen is shown, so by the time the person clicks "Begin Final
  // Examination" the Canvas mounts with everything already cached instead
  // of fetching cold.
  useEffect(() => {
    preloadDrivingSimulator()
  }, [])

  const handleStartTest = () => {
    setStage('testing')
    setTestScore(null)
  }

  const handleFinishTest = () => {
    // Read the actual score from the live test-mode session
    const rawScore = sessionManager.score !== undefined ? sessionManager.score : 0
    const score = Math.max(0, Math.min(100, rawScore))
    const stats = sessionManager.getSessionStats()
    const passed = score >= 80

    setTestScore(score)
    submitFinalTest(score, 100, passed)
    setStage('results')

    // Save to backend for history/progress page (non-blocking).
    saveResultRequest({
      sessionType: 'final_test',
      score,
      passed,
      timeSpentSeconds: stats.timeSpentSeconds,
      maxSpeedKmh: stats.maxSpeedKmh,
      avgSpeedKmh: stats.avgSpeedKmh,
      violationsCount: stats.violationsCount,
      violationTypes: stats.violationTypes,
    }).catch((err) => console.error('Failed to save final test result:', err.message))
  }

  const handleReturnToDashboard = () => {
    navigateTo('dashboard')
  }

  return (
    <div className="min-h-screen bg-background grid-bg scanlines flex flex-col">
      {/* Main content */}
      <main className="flex-1 flex items-center justify-center p-4">
        {stage === 'warning' && (
          /* Warning/Ultimatum Screen */
          <div className="w-full max-w-2xl">
            <div className="mb-8 text-center">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-accent/20 rounded-full mb-6">
                <AlertTriangle className="w-12 h-12 text-accent" />
              </div>
              <h2 className="text-4xl font-bold text-foreground mb-4 uppercase tracking-wider">
                Final Examination
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                This is your official driving license test. You must achieve a score of 80 or higher to pass.
              </p>
            </div>

            <div className="space-y-6 mb-12">
              {/* Warning cards */}
              <div className="cyber-card border-2 border-accent bg-accent/5">
                <div className="flex gap-4">
                  <AlertTriangle className="w-6 h-6 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-foreground mb-1">This is the Real Test</h3>
                    <p className="text-sm text-muted-foreground">
                      Your score will be permanently recorded and stored in your profile. This cannot be undone.
                    </p>
                  </div>
                </div>
              </div>

              {/* Test details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="cyber-card">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Duration</p>
                  <p className="text-2xl font-bold text-primary flex items-center gap-2">
                    <Clock className="w-6 h-6" />
                    30 min
                  </p>
                </div>

                <div className="cyber-card">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Total Questions</p>
                  <p className="text-2xl font-bold text-primary">100</p>
                </div>

                <div className="cyber-card">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Passing Score</p>
                  <p className="text-2xl font-bold text-primary">80+</p>
                </div>
              </div>

              {/* Exam rules */}
              <div className="cyber-card">
                <h3 className="font-bold text-foreground mb-4">Examination Rules</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Drive through the test track following all traffic rules</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Maintain safe speeds and stop at red lights and stop signs</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Your score must be 80 or above to pass</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Click "Finish Session" when you complete your driving test</span>
                  </li>
                </ul>
              </div>

              {/* Emergency Scenarios Covered */}
              <div className="cyber-card border-2 border-primary/50">
                <h3 className="font-bold text-foreground mb-4 uppercase tracking-wider">Test Scenarios Included</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EMERGENCY_SCENARIOS.map((scenario) => (
                    <div key={scenario.id} className="flex items-start gap-3 p-3 bg-primary/5 rounded border border-primary/20">
                      {scenario.type === 'weather' && scenario.title.includes('Rain') && (
                        <Cloud className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      )}
                      {scenario.type === 'weather' && scenario.title.includes('Night') && (
                        <Moon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      )}
                      {scenario.type === 'weather' && !scenario.title.includes('Rain') && !scenario.title.includes('Night') && (
                        <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      )}
                      {scenario.type === 'emergency' && (
                        <Zap className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      )}
                      {scenario.type === 'obstacle' && (
                        <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold text-sm text-foreground">{scenario.title}</p>
                        <p className="text-xs text-muted-foreground">{scenario.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Confirmation and action */}
            <div className="p-6 bg-primary/10 border-2 border-primary rounded-lg mb-8 text-center">
              <p className="text-foreground font-semibold mb-4">
                Do you understand the rules and are ready to begin the examination?
              </p>
              <p className="text-sm text-muted-foreground">
                Click the button below to proceed. This action cannot be reversed.
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => navigateTo('dashboard')}
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10"
              >
                Cancel & Go Back
              </Button>
              <Button
                onClick={handleStartTest}
                className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90 font-bold text-lg py-6"
              >
                Begin Final Examination
              </Button>
            </div>
          </div>
        )}

        {stage === 'testing' && (
          /* Real Embedded 3D Simulator Screen — TEST MODE */
          <div className="w-full max-w-6xl py-4">
            <EmbeddedDrivingSimulator
              levelId={3}
              sessionNumber={3}
              isTestMode={true}
              onFinish={handleFinishTest}
            />
          </div>
        )}

        {stage === 'results' && testScore !== null && (
          /* Results Screen */
          <div className="w-full max-w-2xl">
            <div className="cyber-card mb-6">
              <div className="text-center mb-8">
                <div
                  className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
                    testScore >= 80 ? 'bg-primary/20' : 'bg-accent/20'
                  }`}
                >
                  <CheckCircle
                    className={`w-12 h-12 ${testScore >= 80 ? 'text-primary' : 'text-accent'}`}
                  />
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-2 uppercase tracking-wider">
                  {testScore >= 80 ? 'Congratulations!' : 'Test Complete'}
                </h2>
                <p
                  className={`text-lg font-bold mb-4 ${testScore >= 80 ? 'text-primary' : 'text-accent'}`}
                >
                  {testScore >= 80 ? 'You Have Passed' : 'You Did Not Pass'}
                </p>
              </div>

              {/* Score display */}
              <div
                className={`mb-8 p-8 rounded-lg text-center ${
                  testScore >= 80 ? 'bg-primary/20 border-2 border-primary' : 'bg-accent/20 border-2 border-accent'
                }`}
              >
                <p className="text-6xl font-bold text-foreground mb-2">{testScore}</p>
                <p className={`text-lg font-semibold ${testScore >= 80 ? 'text-primary' : 'text-accent'}`}>
                  {testScore >= 80 ? 'PASS' : 'FAIL'} • Out of 100
                </p>
              </div>

              {/* Score breakdown */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider">Performance Matrix</h3>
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
                        <td className="px-4 py-3 text-muted-foreground">Basic Controls</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(testScore * 0.2)}/20
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Traffic Laws</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(testScore * 0.25)}/25
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Hazard Perception</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(testScore * 0.25)}/25
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/5">
                        <td className="px-4 py-3 text-muted-foreground">Emergency Handling</td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {Math.floor(testScore * 0.3)}/30
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Message */}
              <div className={`p-6 rounded-lg mb-8 text-center ${testScore >= 80 ? 'bg-primary/10' : 'bg-accent/10'}`}>
                <p className="text-foreground font-semibold mb-2">
                  {testScore >= 80
                    ? 'Your driving license has been issued.'
                    : 'You may retake the test after reviewing the material.'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {testScore >= 80
                    ? 'Your score has been permanently recorded.'
                    : 'Focus on the areas where you need improvement.'}
                </p>
              </div>

              {/* Action button */}
              <Button
                onClick={handleReturnToDashboard}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-6 font-bold text-lg"
              >
                Return to Dashboard
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
