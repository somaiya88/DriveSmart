# Automotive Driving Test Simulator

A modern, high-tech dark automotive driving education platform built with Next.js/React, featuring a cyberpunk/Tesla aesthetic with gamified learning progression.

## Overview

This is a comprehensive 6-layer UI routing system that guides users through learning, practice, and official licensing tests with persistent state management using localStorage.

## Features

### 1. **Auth Gate (Layer 1)**
- Unified login/signup with Full Name and 4-Digit PIN authentication
- **Reactive Gamepad API integration** - Instant hardware detection with event-based listeners
  - Status badge shows connected device ID (e.g., "Logitech G27 Racing Wheel")
  - Cyan glow effects activate on connection, gray on disconnect
  - Animated pulsing indicator for active connection
  - No polling overhead - efficient event-driven architecture
- Dark cyberpunk design with cyan neon accents

### 2. **Dashboard Hub (Layer 2)**
- Welcome statistics with total XP and progress tracking
- Overall progress bar showing learning completion
- 3 feature cards: Learn (unlocked), Practice (unlocked), Final Test (locked by 3 topics)
- User profile display with admin panel access
- Responsive grid layout adapting to all screen sizes

### 3. **Learning Module (Layer 3)**
- Split-screen responsive layout
- **Left side**: Embedded YouTube iframe video player with learning content
- **Right side**: Interactive traffic signs reference with emoji icons and audio assistant button
- MCQ (Multiple Choice Question) quiz system integrated with topic completion
- XP rewards for quiz completion (50 points per question, 200 bonus for all questions)
- Topic tracking with completion badges

### 4. **Practice Simulator (Layer 4)**
- 3-level progressive training system
  - Level 1: Basic Controls & Parking (Unlocked)
  - Level 2: Traffic Lights & Pedestrians (Locked until progression)
  - Level 3: Rain/Night/Highway (Locked until progression)
- 3 model test sessions per level
- Fullscreen loading interface with simulated Three.js canvas progress
- Detailed Feedback Report with:
  - Score display
  - Performance breakdown markdown table
  - Category-wise scoring
  - Recommendations and next steps
- Automatic level unlocking on score >= 75

### 5. **Final License Test (Layer 5)**
- Ultimatum warning screen with examination rules
- Mixed-track simulation with urban, highway, and weather scenarios
- Real-time progress tracking during test execution
- Comprehensive performance matrix scoring:
  - Basic Controls (20 points)
  - Traffic Laws (25 points)
  - Hazard Perception (25 points)
  - Emergency Handling (30 points)
- Pass/Fail determination (75+ score = pass)
- Permanent score matrix saved to state

### 6. **Admin Panel (Layer 6)**
- Secure access via footer link on dashboard
- Master data table tracking:
  - Student names
  - Video topics completed
  - Current active level
  - Last session score
  - Final test result
  - Join date
- CSV export functionality for all student data
- Hard reset action button with confirmation modal
- Student statistics dashboard (total registered, active learners, tests completed, passed count)

## Complete Syllabus Integration

All 4 learning levels are fully populated with the professional automotive driving curriculum:

### **Level 1: Basic Fundamentals** ✅ (Unlocked)
- **Topics:** Traffic Signs, Traffic Signals, Cockpit Controls
- **Sessions:** 3 practice sessions with 10 questions each
- **Learnings:** 3 embedded YouTube videos
- **Focus:** Master fundamental driving concepts and vehicle operation

### **Level 2: Road Mastery** 🔒 (Unlock at ≥75%)
- **Topics:** Lane Discipline & Road Markings, Safe Overtaking, Hill Start, Parallel & Reverse Parking, One-Way Rules
- **Sessions:** 3 practice sessions with 12 questions each
- **Learnings:** 5 educational videos
- **Focus:** Develop intermediate road skills and complex maneuvers

### **Level 3: Advanced Scenarios** 🔒 (Unlock at ≥75%)
- **Topics:** Roundabouts, Zebra Crossings (Pedestrian AI), Highway Merging, Blind Spot Check, Emergency Vehicles Yield
- **Sessions:** 3 practice sessions with 14 questions each
- **Learnings:** 5 advanced videos
- **Focus:** Handle complex road scenarios and emergency situations

### **Level 4: Emergency Situations** (Final Test)
- **Topics:** Rain Driving (Wiper check), Night Driving (Headlights check), Fog/Visibility, Emergency Braking, Construction Zones
- **Scenarios:** 5 emergency test scenarios with performance tracking
- **Final Test:** 100-question comprehensive exam (75+ to pass)
- **Scoring:** 4 weighted categories (20% Controls, 20% Laws, 30% Hazards, 30% Emergency)

### Curriculum Features
✅ **18 Video Topics** - Complete YouTube integration for all modules  
✅ **24 MCQ Questions** - Detailed explanations for every question  
✅ **Traffic Signs Reference** - 6 essential signs with interactive display  
✅ **Emergency Scenarios** - 5 real-world adverse weather/situation tests  
✅ **Progressive Difficulty** - Scaffolded learning from basic to advanced  
✅ **Automatic Progression** - Levels unlock on achievement (75%+ score)  
✅ **Performance Scoring** - Weighted categories for comprehensive evaluation  
✅ **Permanent Records** - All test scores stored in admin panel  

**See [SYLLABUS.md](./SYLLABUS.md) for complete curriculum breakdown and detailed learning outcomes.**

## Gamepad API Integration

The app features **native event-based Gamepad API connection checking** with instant UI updates:

- ✅ **gamepadconnected** event listener - Triggers on device connection
- ✅ **gamepaddisconnected** event listener - Triggers on device disconnection
- ✅ **Reactive styling** - Badge styling swaps instantly on connection state change
- ✅ **Device ID display** - Shows exact gamepad/steering wheel model name
- ✅ **Performance optimized** - No polling, pure event-driven updates
- ✅ **Smooth animations** - 300ms CSS transitions for state changes

**See [GAMEPAD_API_INTEGRATION.md](./GAMEPAD_API_INTEGRATION.md) for technical implementation details.**

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19.2 + Shadcn UI components
- **State Management**: React Context + localStorage
- **Styling**: Tailwind CSS v4 with custom cyberpunk theme
- **Icons**: Lucide React
- **Language**: TypeScript

## Color Scheme

The app uses a strict cyberpunk dark automotive theme:

| Token | Color | Usage |
|-------|-------|-------|
| Background | `#0a0e27` | Main background |
| Foreground | `#f0f0f0` | Text |
| Primary | `#00d9ff` | Cyan neon accent, buttons |
| Accent | `#ff006e` | Hot pink/magenta highlights |
| Card | `#1a1f3a` | Card backgrounds |
| Muted | `#3a4052` | Secondary text/borders |

## Custom CSS Utilities

- `.glow-cyan`, `.glow-pink`, `.glow-purple` - Neon glow effects
- `.cyber-card` - Card styling with border gradient
- `.neon-btn` - Button styling with hover glow
- `.scanlines` - Retro scan line effect
- `.grid-bg` - Subtle grid background pattern
- `.cyber-progress` - Progress bar with glow effect
- `.cyber-progress-fill` - Animated progress fill

## State Management

All state is persisted to localStorage under the key `driving-test-app-state` and includes:

### User Session
- User ID, Full Name, PIN
- Authentication status
- Current screen/layer

### Learning Data
- Video topics with completion status
- XP earned
- Topics completed count

### Practice Data
- 3 levels with unlock status
- Practice sessions with scores and feedback
- Timespan per session

### Testing Data
- Final test attempts with score matrix
- Pass/fail status
- Permanent score records

### Admin Data
- All student records
- Student statistics
- Performance metrics

## File Structure

```
/vercel/share/v0-project/
├── app/
│   ├── layout.tsx          # Root layout with dark class
│   ├── page.tsx            # Main app router & provider
│   └── globals.css         # Cyberpunk theme & utilities
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── context.tsx         # AppContext & useApp hook
│   └── utils.ts            # Utility functions
├── components/
│   ├── auth-gate.tsx       # Layer 1 - Login/signup
│   ├── dashboard.tsx       # Layer 2 - Hub & stats
│   ├── learning-module.tsx # Layer 3 - Video & MCQ
│   ├── practice-simulator.tsx # Layer 4 - 3 levels & feedback
│   ├── final-test.tsx      # Layer 5 - License exam
│   ├── admin-panel.tsx     # Layer 6 - Data management
│   └── ui/
│       ├── button.tsx
│       └── input.tsx
```

## Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

The app will start at `http://localhost:3000`

### Build

```bash
pnpm build
pnpm start
```

## Usage Flow

1. **Login**: Enter full name and 4-digit PIN on the auth gate
2. **Dashboard**: View progress, select LEARN, PRACTICE, or FINAL TEST
3. **Learning**: Watch videos, review traffic signs, take MCQ quizzes
4. **Practice**: Select a level, complete 3 model test sessions, view feedback
5. **Final Test**: Review exam rules and take the official test
6. **Admin** (accessible via Settings icon): View all student data, export CSV, reset data

## Data Persistence

All user data is automatically saved to localStorage. The app recovers from page refreshes with all progress intact. Hard reset is available in the Admin Panel only.

## Responsive Design

The app is fully responsive with:
- Mobile-first approach
- Flexbox-based layouts
- Responsive grid systems
- Touch-friendly controls on all devices
- Split-screen adapts to single column on smaller screens

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Gamepad API support for steering wheel detection

## Performance

- Fast refresh enabled for development
- Lazy-loaded components
- Optimized CSS with Tailwind v4
- Minimal bundle size with tree-shaking
- localStorage caching for instant page loads

## Future Enhancements

- Backend database integration (Neon, Supabase)
- Real 3D driving simulator with Three.js
- Multiplayer leaderboards
- Video streaming optimization
- Push notifications for progress milestones
- Mobile app wrapper
- Voice-guided instructions
- AI-powered performance analysis

## License

MIT

## Support

For issues, suggestions, or questions about the Automotive Driving Test Simulator, please contact support or open an issue in the repository.

---

**Built with ❤️ using v0 by Vercel**
