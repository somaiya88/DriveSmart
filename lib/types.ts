// User authentication types
export interface UserSession {
  id: string
  fullName: string
  phone: string
  role: string
  token: string
  createdAt: number
}

// Learning module types
export interface VideoTopic {
  id: string
  title: string
  youtubeUrl: string
  completed: boolean
  completedAt?: number
}

export interface TrafficSign {
  id: string
  name: string
  description: string
  icon: string
}

export interface MCQQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

// Practice simulator types
export interface PracticeLevel {
  id: number
  name: string
  description: string
  unlocked: boolean
  sessions: PracticeSession[]
}

export interface PracticeSession {
  id: string
  levelId: number
  sessionNumber: number
  score: number
  totalQuestions: number
  timeSpent: number
  completedAt?: number
  feedbackReport?: FeedbackReport
}

export interface FeedbackReport {
  passed: boolean
  score: number
  totalScore: number
  breakdown: {
    category: string
    score: number
    totalScore: number
  }[]
  recommendations: string[]
  nextSteps: string
}

// Final test types
export interface FinalTestAttempt {
  id: string
  timestamp: number
  score: number
  totalScore: number
  passed: boolean
  scoreMatrix: ScoreMatrix
}

export interface ScoreMatrix {
  basicControls: number
  trafficLaws: number
  hazardPerception: number
  emergencyHandling: number
  totalScore: number
}

// Admin panel types
export interface StudentRecord {
  id: string
  fullName: string
  videoTopicsCompleted: number
  currentActiveLevel: number
  lastSessionScore: number
  finalTestResult: number | null
  joinedAt: number
  lastActivityAt: number
}

// Global app state
export interface AppState {
  // Auth
  isAuthenticated: boolean
  currentUser: UserSession | null

  // Navigation
  currentScreen: 'auth' | 'dashboard' | 'learning' | 'practice' | 'final-test' | 'admin' | 'history'

  // User progress
  totalXP: number
  videoTopicsCompleted: number
  learningModules: VideoTopic[]
  practiceData: {
    levels: PracticeLevel[]
    currentLevelId: number | null
    sessions: PracticeSession[]
  }

  // Testing
  finalTestAttempts: FinalTestAttempt[]
  lastFinalTestScore: number | null

  // Gamepad
  gamepadConnected: boolean
  gamepadStatus: string

  // Admin
  allStudents: StudentRecord[]

  // Localization
  language: 'en' | 'bn'
}
