'use client'

import React, { useState, useEffect } from 'react'
import { AppProvider, useApp } from '@/lib/context'
import { AuthGate } from '@/components/auth-gate'
import { Dashboard } from '@/components/dashboard'
import { LearningModule } from '@/components/learning-module'
import { PracticeSimulator } from '@/components/practice-simulator'
import { FinalTest } from '@/components/final-test'
import { AdminPanel } from '@/components/admin-panel'
import { HistoryPage } from '@/components/history'
import { ArrowLeft } from 'lucide-react'
import { UI_STRINGS } from '@/lib/localization'

function AppContent() {
  const { currentScreen, isAuthenticated, language, setLanguage, navigateTo } = useApp()
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  if (!isHydrated) {
    return null
  }

  if (!isAuthenticated) {
    return <AuthGate />
  }

  const strings = UI_STRINGS[language as 'en' | 'bn']

  // Determine if back button should be visible
  // Hide on dashboard, show on learning, practice, test, quiz
  const isSubScreen = ['learning', 'practice', 'final-test', 'history'].includes(currentScreen)

  // Global Navigation Header
  const renderGlobalHeader = () => (
    <header className="sticky top-0 z-[9999] border-b border-border/50 backdrop-blur-sm bg-background/95">
      <div className="px-4 py-3 flex items-center justify-between">
        {/* Left: Smart Conditional Back Button */}
        <div className="w-32">
          {isSubScreen && (
            <button
              onClick={() => navigateTo('dashboard')}
              className="flex items-center gap-2 px-3 py-2 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/50 rounded-lg transition-all font-semibold text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              {language === 'en' ? 'Go Back' : 'পেছনে যান'}
            </button>
          )}
        </div>

        {/* Right: Language Toggle */}
        <div className="flex items-center gap-2 bg-secondary/10 border border-border rounded-lg p-2 backdrop-blur-sm">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all ${language === 'en' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted/20 text-foreground hover:bg-muted/40'}`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('bn')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all ${language === 'bn' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted/20 text-foreground hover:bg-muted/40'}`}
          >
            বাং
          </button>
        </div>
      </div>
    </header>
  )

  const currentComponent = (() => {
    switch (currentScreen) {
      case 'auth':
        return <AuthGate />
      case 'dashboard':
        return <Dashboard />
      case 'learning':
        return <LearningModule />
      case 'practice':
        return <PracticeSimulator />
      case 'final-test':
        return <FinalTest />
      case 'admin':
        return <AdminPanel />
      case 'history':
        return <HistoryPage />
      default:
        return <Dashboard />
    }
  })()

  return (
    <>
      {isAuthenticated && renderGlobalHeader()}
      {currentComponent}
    </>
  )
}

export default function Home() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
