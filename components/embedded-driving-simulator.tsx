'use client'

import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'

// A single shared import() reference for the simulator's JS chunk (and, by
// extension, everything it pulls in — Car/CarModel/BuildingModel/etc, whose
// modules call useGLTF.preload(...) as a side effect of just being loaded).
// Calling this once, ahead of time, warms Next's chunk cache *and* kicks
// off the .glb fetches in the background so that by the time the person
// actually opens the simulator, the code and the 3D assets are already
// downloaded/cached instead of starting cold on click.
const loadDrivingGame = () => import('@/components/drive-simulator/simulator/Game')

export const preloadDrivingSimulator = () => {
  // No-op on the server / if called before the browser is ready.
  if (typeof window === 'undefined') return
  loadDrivingGame().catch(() => {
    // Ignore — a failed prefetch just means the normal lazy-load path
    // (dynamic() below) will fetch it when the simulator actually mounts.
  })
}

const DrivingGame = dynamic(loadDrivingGame, {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-black text-primary">
      <div className="text-center">
        <div className="mb-3 text-lg font-bold uppercase tracking-widest animate-pulse">
          Loading 3D Driving Simulator...
        </div>
        <p className="text-xs text-muted-foreground">Initializing map, physics & models</p>
      </div>
    </div>
  ),
})

interface EmbeddedDrivingSimulatorProps {
  levelId: number
  sessionNumber: number
  onFinish: () => void
  isTestMode?: boolean
  // Whether this instance is the one currently visible on screen. Lets a
  // caller keep the simulator mounted (and its 3D assets/WebGL context
  // warm) in the background between sessions while telling the render
  // loop to pause instead of rendering frames nobody can see.
  active?: boolean
}

export const EmbeddedDrivingSimulator = ({
  levelId,
  sessionNumber,
  onFinish,
  isTestMode = false,
  active = true,
}: EmbeddedDrivingSimulatorProps) => {
  // Laid out as a full-height flex column (header / canvas / key legend)
  // so it fills whatever full-viewport box the caller gives it (see
  // practice-simulator.tsx's `fixed inset-0` wrapper) with the canvas
  // itself taking all the leftover space via flex-1 — no fixed pixel
  // height, so there's nothing here that can overflow into a scrollbar.
  return (
    <section className="flex h-full w-full flex-col bg-background">
      <div className="flex flex-col gap-2 border-b border-primary/30 bg-background/95 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            {isTestMode ? '3D Test Simulator' : '3D Practice Simulator'}
          </p>
          <h2 className="text-base font-bold leading-tight text-foreground">
            {isTestMode
              ? 'Official Driving Assessment'
              : `Level ${levelId} · Session ${sessionNumber}`}
          </h2>
        </div>
        <Button
          type="button"
          onClick={onFinish}
          size="sm"
          className={
            isTestMode
              ? 'bg-red-600 text-white hover:bg-red-500'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          }
        >
          {isTestMode ? 'Abandon Test' : 'Finish Session'}
        </Button>
      </div>

      <div className="relative w-full flex-1 overflow-hidden bg-black">
        <DrivingGame
          height="100%"
          levelId={levelId}
          sessionNumber={sessionNumber}
          isTestMode={isTestMode}
          onFinish={onFinish}
          active={active}
        />
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-primary/20 bg-background/95 px-4 py-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>W / ↑ Accelerate</span>
        <span>S / ↓ Brake</span>
        <span>A / ← Steer Left</span>
        <span>D / → Steer Right</span>
        <span>Space Hand Brake</span>
        <span>R Reverse</span>
      </div>
    </section>
  )
}
