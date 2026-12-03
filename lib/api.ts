// Base URL of the Express/MySQL backend (see /backend folder).
// Change this in .env.local if your backend runs on a different host/port.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export interface BackendUser {
  id: number | string
  name: string
  phone: string
  role: string
}

export interface AuthResponse {
  message: string
  token: string
  user: BackendUser
}

export class ApiError extends Error {}

async function handleResponse(res: Response): Promise<AuthResponse> {
  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore - no JSON body
  }

  if (!res.ok) {
    throw new ApiError(data?.message || 'Something went wrong. Please try again.')
  }

  return data as AuthResponse
}

export async function registerRequest(name: string, phone: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, password }),
  })
  return handleResponse(res)
}

export async function loginRequest(phone: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  })
  return handleResponse(res)
}

// ── Session results (Practice + Final Test history) ──────────────────────

export interface SessionResultPayload {
  sessionType: 'practice' | 'final_test'
  levelId?: number | null
  sessionNumber?: number | null
  score: number
  passed: boolean
  timeSpentSeconds?: number
  maxSpeedKmh?: number
  avgSpeedKmh?: number
  violationsCount?: number
  violationTypes?: string[]
}

export interface SessionResultRecord extends SessionResultPayload {
  id: number
  user_id: number
  session_type: 'practice' | 'final_test'
  level_id: number | null
  session_number: number | null
  time_spent_seconds: number
  max_speed_kmh: number
  avg_speed_kmh: number
  violations_count: number
  violation_types: string[]
  created_at: string
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('driving-test-auth-token')
}

// Fire-and-forget style save: throws ApiError on failure so callers can
// decide whether to surface it or just log it (local progress already
// works via localStorage, so a failed save here shouldn't block the UI).
export async function saveResultRequest(payload: SessionResultPayload) {
  const token = getAuthToken()
  if (!token) throw new ApiError('Not logged in')

  const res = await fetch(`${API_BASE_URL}/results`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore
  }
  if (!res.ok) {
    throw new ApiError(data?.message || 'Could not save result')
  }
  return data as { message: string; id: number }
}

export async function getResultsRequest(sessionType?: 'practice' | 'final_test') {
  const token = getAuthToken()
  if (!token) throw new ApiError('Not logged in')

  const url = sessionType
    ? `${API_BASE_URL}/results?type=${sessionType}`
    : `${API_BASE_URL}/results`

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore
  }
  if (!res.ok) {
    throw new ApiError(data?.message || 'Could not fetch results')
  }
  return data.results as SessionResultRecord[]
}

// ── Learning progress ─────────────────────────────────────────────────────

export interface LearningProgressEntry {
  topicId: string
  quizScore: number | null
  quizTotal: number | null
  completedAt: string
}

// Fire-and-forget style save, same as saveResultRequest: local progress
// already works via localStorage, so a failed save here shouldn't block
// the UI, only get logged. quizScore/quizTotal are optional — omit them
// for a topic that has no quiz.
export async function saveLearningProgressRequest(
  topicId: string,
  quizScore?: number,
  quizTotal?: number
) {
  const token = getAuthToken()
  if (!token) throw new ApiError('Not logged in')

  const res = await fetch(`${API_BASE_URL}/learning`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ topicId, quizScore, quizTotal }),
  })

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore
  }
  if (!res.ok) {
    throw new ApiError(data?.message || 'Could not save learning progress')
  }
  return data as { message: string }
}

export async function getLearningProgressRequest() {
  const token = getAuthToken()
  if (!token) throw new ApiError('Not logged in')

  const res = await fetch(`${API_BASE_URL}/learning`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore
  }
  if (!res.ok) {
    throw new ApiError(data?.message || 'Could not fetch learning progress')
  }
  // completedTopics: plain list of ids (used by context.tsx's merge-on-login).
  // progress: full detail per topic including quiz score, for any screen
  // that wants to display it (e.g. a Learning history/summary view).
  return {
    completedTopics: data.completedTopics as string[],
    progress: data.progress as LearningProgressEntry[],
  }
}
