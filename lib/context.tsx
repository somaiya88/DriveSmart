'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { AppState, UserSession, PracticeLevel, FinalTestAttempt, StudentRecord } from './types'
import { VIDEO_TOPICS, PRACTICE_LEVELS } from './syllabus'
import { getLearningProgressRequest } from './api'

interface AppContextType extends AppState {
  // Auth methods
  login: (user: UserSession) => void
  logout: () => void

  // Navigation methods
  navigateTo: (screen: AppState['currentScreen']) => void

  // Progress methods
  addXP: (amount: number) => void
  completeVideoTopic: (topicId: string) => void
  unlockPracticeLevel: (levelId: number) => void
  addPracticeSession: (levelId: number, sessionNumber: number, score: number, totalQuestions: number, timeSpent: number) => void

  // Test methods
  submitFinalTest: (score: number, totalScore: number, passed: boolean) => void

  // Gamepad methods
  updateGamepadStatus: (connected: boolean, status: string) => void

  // Admin methods
  hardResetAllData: () => void
  exportStudentData: () => StudentRecord[]

  // Utility
  saveState: () => void
  loadState: () => void

  // Localization
  setLanguage: (lang: 'en' | 'bn') => void
}

const defaultAppState: AppState = {
  isAuthenticated: false,
  currentUser: null,
  currentScreen: 'auth',
  totalXP: 0,
  videoTopicsCompleted: 0,
  learningModules: VIDEO_TOPICS.map(topic => ({
    id: topic.id,
    title: topic.title,
    youtubeUrl: topic.youtubeUrl,
    completed: false,
  })),
  practiceData: {
    levels: PRACTICE_LEVELS.map(level => ({
      ...level,
      sessions: level.sessions.map(session => ({
        ...session,
        score: 0,
      })),
    })),
    currentLevelId: null,
    sessions: [],
  },
  finalTestAttempts: [],
  lastFinalTestScore: null,
  gamepadConnected: false,
  gamepadStatus: 'No gamepad detected',
  allStudents: [],
  language: 'en',
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(defaultAppState)
  const [isLoaded, setIsLoaded] = useState(false)

  // Initialize state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('driving-test-app-state')
    if (savedState) {
      try {
        setState(JSON.parse(savedState))
      } catch (error) {
        console.error('[v0] Failed to load state from localStorage:', error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('driving-test-app-state', JSON.stringify(state))
    }
  }, [state, isLoaded])

  // Pull Learning progress from the backend once logged in, so a topic
  // completed on another device/browser still shows as done here even
  // if this browser's localStorage doesn't have it yet. Merges rather
  // than overwrites, so it never un-completes anything already local.
  useEffect(() => {
    if (!isLoaded || !state.isAuthenticated) return

    getLearningProgressRequest()
      .then(({ completedTopics }) => {
        if (!completedTopics || completedTopics.length === 0) return

        setState((prev) => {
          const idSet = new Set(completedTopics)
          const learningModules = prev.learningModules.map((module) =>
            idSet.has(module.id) && !module.completed
              ? { ...module, completed: true, completedAt: Date.now() }
              : module
          )
          const videoTopicsCompleted = learningModules.filter((m) => m.completed).length

          return { ...prev, learningModules, videoTopicsCompleted }
        })
      })
      .catch((err) => console.error('Failed to sync learning progress:', err.message))
  }, [isLoaded, state.isAuthenticated])

  const login = (user: UserSession) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('driving-test-auth-token', user.token)
    }

    setState((prev) => {
      const alreadyKnown = prev.allStudents.some((student) => student.id === user.id)

      const studentRecord: StudentRecord = {
        id: user.id,
        fullName: user.fullName,
        videoTopicsCompleted: 0,
        currentActiveLevel: 1,
        lastSessionScore: 0,
        finalTestResult: null,
        joinedAt: Date.now(),
        lastActivityAt: Date.now(),
      }

      return {
        ...prev,
        isAuthenticated: true,
        currentUser: user,
        currentScreen: 'dashboard',
        allStudents: alreadyKnown ? prev.allStudents : [...prev.allStudents, studentRecord],
      }
    })
  }

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('driving-test-auth-token')
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      currentUser: null,
      currentScreen: 'auth',
    }))
  }

  const navigateTo = (screen: AppState['currentScreen']) => {
    setState((prev) => ({
      ...prev,
      currentScreen: screen,
    }))
  }

  const addXP = (amount: number) => {
    setState((prev) => ({
      ...prev,
      totalXP: prev.totalXP + amount,
    }))
  }

  const completeVideoTopic = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      learningModules: prev.learningModules.map((module) =>
        module.id === topicId
          ? { ...module, completed: true, completedAt: Date.now() }
          : module
      ),
      videoTopicsCompleted: prev.videoTopicsCompleted + 1,
    }))
  }

  const unlockPracticeLevel = (levelId: number) => {
    setState((prev) => ({
      ...prev,
      practiceData: {
        ...prev.practiceData,
        levels: prev.practiceData.levels.map((level) =>
          level.id === levelId ? { ...level, unlocked: true } : level
        ),
      },
    }))
  }

  const addPracticeSession = (
    levelId: number,
    sessionNumber: number,
    score: number,
    totalQuestions: number,
    timeSpent: number
  ) => {
    const sessionId = `session_${Date.now()}`
    const newSession = {
      id: sessionId,
      levelId,
      sessionNumber,
      score,
      totalQuestions,
      timeSpent,
      completedAt: Date.now(),
      feedbackReport: {
        passed: score >= (totalQuestions * 0.7),
        score,
        totalScore: totalQuestions,
        breakdown: [
          { category: 'Vehicle Control', score: Math.floor(score * 0.3), totalScore: Math.floor(totalQuestions * 0.3) },
          { category: 'Road Awareness', score: Math.floor(score * 0.4), totalScore: Math.floor(totalQuestions * 0.4) },
          { category: 'Safety Practices', score: Math.floor(score * 0.3), totalScore: Math.floor(totalQuestions * 0.3) },
        ],
        recommendations: [
          'Practice highway merging techniques',
          'Review traffic sign meanings',
          'Improve reaction time to hazards',
        ],
        nextSteps: score >= (totalQuestions * 0.7) ? 'Ready for next level' : 'Review and retry',
      },
    }

    setState((prev) => ({
      ...prev,
      practiceData: {
        ...prev.practiceData,
        sessions: [...prev.practiceData.sessions, newSession],
      },
      addXP: prev.totalXP + (score * 10),
    }))

    // Update student record
    if (state.currentUser) {
      setState((prev) => ({
        ...prev,
        allStudents: prev.allStudents.map((student) =>
          student.id === state.currentUser?.id
            ? {
                ...student,
                lastSessionScore: score,
                currentActiveLevel: levelId,
                lastActivityAt: Date.now(),
              }
            : student
        ),
      }))
    }
  }

  const submitFinalTest = (score: number, totalScore: number, passed: boolean) => {
    const attempt: FinalTestAttempt = {
      id: `test_${Date.now()}`,
      timestamp: Date.now(),
      score,
      totalScore,
      passed,
      scoreMatrix: {
        basicControls: Math.floor(score * 0.2),
        trafficLaws: Math.floor(score * 0.25),
        hazardPerception: Math.floor(score * 0.25),
        emergencyHandling: Math.floor(score * 0.3),
        totalScore: score,
      },
    }

    setState((prev) => ({
      ...prev,
      finalTestAttempts: [...prev.finalTestAttempts, attempt],
      lastFinalTestScore: score,
    }))

    // Update student record
    if (state.currentUser) {
      setState((prev) => ({
        ...prev,
        allStudents: prev.allStudents.map((student) =>
          student.id === state.currentUser?.id
            ? {
                ...student,
                finalTestResult: score,
                lastActivityAt: Date.now(),
              }
            : student
        ),
      }))
    }
  }

  const updateGamepadStatus = (connected: boolean, status: string) => {
    setState((prev) => ({
      ...prev,
      gamepadConnected: connected,
      gamepadStatus: status,
    }))
  }

  const hardResetAllData = () => {
    localStorage.removeItem('driving-test-app-state')
    setState(defaultAppState)
  }

  const exportStudentData = (): StudentRecord[] => {
    return state.allStudents
  }

  const setLanguage = (lang: 'en' | 'bn') => {
    setState((prev) => ({
      ...prev,
      language: lang,
    }))
  }

  const value: AppContextType = {
    ...state,
    login,
    logout,
    navigateTo,
    addXP,
    completeVideoTopic,
    unlockPracticeLevel,
    addPracticeSession,
    submitFinalTest,
    updateGamepadStatus,
    hardResetAllData,
    exportStudentData,
    saveState: () => localStorage.setItem('driving-test-app-state', JSON.stringify(state)),
    loadState: () => {
      const saved = localStorage.getItem('driving-test-app-state')
      if (saved) setState(JSON.parse(saved))
    },
    setLanguage,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
