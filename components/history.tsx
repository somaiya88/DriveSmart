'use client'

import React, { useEffect, useState } from 'react'
import { useApp } from '@/lib/context'
import { getResultsRequest, SessionResultRecord, ApiError } from '@/lib/api'
import { CheckCircle, XCircle, Clock, Gauge, AlertTriangle, Loader2 } from 'lucide-react'

export const HistoryPage = () => {
  const { navigateTo } = useApp()
  const [results, setResults] = useState<SessionResultRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'practice' | 'final_test'>('all')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    getResultsRequest(filter === 'all' ? undefined : filter)
      .then((data) => {
        if (!cancelled) setResults(data)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Could not load history')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [filter])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s}s`
  }

  return (
    <div className="min-h-screen bg-background grid-bg scanlines flex flex-col">
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-primary tracking-wider mb-1">HISTORY</h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-6">
          Your past Practice sessions and Final Test attempts
        </p>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(['all', 'practice', 'final_test'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/20 text-muted-foreground hover:bg-muted/40'
              }`}
            >
              {f === 'all' ? 'All' : f === 'practice' ? 'Practice' : 'Final Test'}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading...
          </div>
        )}

        {!loading && error && (
          <div className="cyber-card text-center py-10">
            <p className="text-sm text-destructive mb-1">{error}</p>
            <p className="text-xs text-muted-foreground">
              Make sure the backend server is running and you're logged in.
            </p>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="cyber-card text-center py-10">
            <p className="text-sm text-muted-foreground">
              No sessions yet. Finish a Practice session or the Final Test to see it here.
            </p>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.id} className="cyber-card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-bold text-foreground uppercase tracking-wide">
                      {r.session_type === 'final_test'
                        ? 'Final License Test'
                        : `Practice — Level ${r.level_id}, Session ${r.session_number}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.passed ? (
                      <CheckCircle className="w-5 h-5 text-primary" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    <span className="text-xl font-bold text-foreground">{r.score}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {formatTime(r.time_spent_seconds)}
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Gauge className="w-3.5 h-3.5" />
                    Max {r.max_speed_kmh} · Avg {r.avg_speed_kmh} km/h
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {r.violations_count} violation{r.violations_count === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => navigateTo('dashboard')}
          className="mt-8 text-xs text-primary uppercase tracking-wider hover:underline"
        >
          ← Back to Dashboard
        </button>
      </main>
    </div>
  )
}
