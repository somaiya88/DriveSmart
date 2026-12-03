'use client'

import React from 'react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { BookOpen, Gamepad2, Award, LogOut, Settings, History, Car, Sparkles, ArrowRight } from 'lucide-react'

export const Dashboard = () => {
  const { currentUser, navigateTo, logout, totalXP, videoTopicsCompleted, practiceData } = useApp()

  const handleFeatureClick = (screen: 'learning' | 'practice' | 'final-test') => {
    navigateTo(screen)
  }

  const progress = Math.min((videoTopicsCompleted / 5) * 100, 100)
  const levelsUnlocked = practiceData.levels.filter((l) => l.unlocked).length

  const secondaryCards = [
    {
      id: 'learn',
      title: 'Learn',
      subtitle: 'Lessons & Traffic Rules',
      description: 'Master traffic laws and driving techniques through structured video lessons.',
      icon: BookOpen,
      screen: 'learning' as const,
    },
    {
      id: 'test',
      title: 'Final Test',
      subtitle: 'Licensing Exam',
      description: 'Put everything together in a graded, licensing-style examination.',
      icon: Award,
      screen: 'final-test' as const,
    },
  ]

  return (
    <div className="min-h-screen bg-background grid-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-border backdrop-blur-sm sticky top-0 z-40 bg-background/90">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Car className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground leading-none">DriveSmart</h1>
              <p className="text-xs text-muted-foreground">Driver Education Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-foreground">{currentUser?.fullName}</p>
              <p className="text-xs text-muted-foreground">ID: {currentUser?.id.slice(0, 8)}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateTo('history')}
              className="text-muted-foreground hover:text-primary"
              title="History"
            >
              <History className="w-5 h-5" />
            </Button>
            {currentUser?.role === 'admin' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigateTo('admin')}
                className="text-muted-foreground hover:text-primary"
                title="Admin Panel"
              >
                <Settings className="w-5 h-5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="text-muted-foreground hover:text-accent"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
            Welcome back, {currentUser?.fullName?.split(' ')[0] || 'Driver'}
          </h2>
          <p className="text-muted-foreground mt-1">Pick up right where you left off.</p>
        </div>

        {/* Stats section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Total XP Card */}
          <div className="cyber-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Total Experience Points</p>
            <p className="text-4xl font-bold text-primary mb-2">{totalXP}</p>
            <p className="text-xs text-muted-foreground">Level {Math.floor(totalXP / 1000) + 1}</p>
          </div>

          {/* Progress Card */}
          <div className="cyber-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Learning Progress</p>
            <div className="cyber-progress mb-2">
              <div className="cyber-progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="text-sm text-foreground">
              {videoTopicsCompleted} / 5 Topics Completed
            </p>
          </div>

          {/* Current Level Card */}
          <div className="cyber-card">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Practice Levels</p>
            <p className="text-4xl font-bold text-accent mb-2">{levelsUnlocked}</p>
            <p className="text-xs text-muted-foreground">Levels Unlocked</p>
          </div>
        </div>

        {/* Featured: 3D Practice Simulator */}
        <button
          onClick={() => handleFeatureClick('practice')}
          className="group relative w-full overflow-hidden rounded-2xl mb-8 text-left border border-border hover:border-primary/60 transition-all duration-300"
        >
          {/* Video background */}
          <video
            className="absolute inset-0 w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-700"
            src="/road_safety.mp4"
            autoPlay
            muted
            loop
            playsInline
          />
          {/* Overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          <div className="relative z-10 flex flex-col justify-end min-h-[280px] sm:min-h-[320px] p-6 sm:p-10">
            <span className="inline-flex items-center gap-1.5 self-start text-xs font-bold uppercase tracking-widest text-accent-foreground bg-accent rounded-full px-3 py-1 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Most Popular
            </span>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                <Gamepad2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">3D Practice Simulator</h3>
            </div>
            <p className="text-white/80 max-w-xl mb-6 text-sm sm:text-base">
              Get behind the wheel in a realistic driving environment. Progressive difficulty
              levels, steering wheel support, and instant feedback on every session — no real car required.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 bg-white text-black font-semibold text-sm px-5 py-2.5 rounded-xl group-hover:gap-3 transition-all">
                Enter Simulator
                <ArrowRight className="w-4 h-4" />
              </span>
              <span className="text-white/70 text-xs">
                {levelsUnlocked} of {practiceData.levels.length} training levels unlocked
              </span>
            </div>
          </div>
        </button>

        {/* Secondary Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {secondaryCards.map((card) => {
            const Icon = card.icon
            return (
              <button
                key={card.id}
                onClick={() => handleFeatureClick(card.screen)}
                className="relative group overflow-hidden rounded-2xl p-8 text-left bg-card border border-border hover:border-primary/60 transition-all duration-300"
              >
                <div className="relative z-10 flex flex-col">
                  <div className="mb-4 w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">{card.title}</h3>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">{card.subtitle}</p>
                  <p className="text-sm text-muted-foreground mb-6">{card.description}</p>

                  <div className="text-sm text-primary font-semibold inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Footer message */}
        <div className="mt-12 p-6 border border-border rounded-2xl bg-secondary/40 text-center">
          <p className="text-sm text-muted-foreground">
            Complete all learning modules to unlock the Final License Test. Your progress is automatically saved.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        <p>DriveSmart · Driver Education Platform</p>
      </footer>
    </div>
  )
}
