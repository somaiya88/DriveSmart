import { VideoTopic, PracticeLevel, MCQQuestion, TrafficSign } from './types'

// Complete driving syllabus curriculum
export const SYLLABUS_CURRICULUM = {
  BASIC: {
    level: 1,
    name: 'Basic Level',
    description: 'Master fundamental driving concepts and vehicle controls',
    topics: [
      { id: 'traffic-signs', title: 'Traffic Signs', description: 'Learn and identify all major traffic signs and their meanings' },
      { id: 'traffic-signals', title: 'Traffic Signals', description: 'Understand traffic lights and signal meanings' },
      { id: 'cockpit-controls', title: 'Cockpit Controls', description: 'Master steering, gear, and clutch operations' },
    ],
  },
  MEDIUM: {
    level: 2,
    name: 'Medium Level',
    description: 'Develop intermediate road skills and maneuvers',
    topics: [
      { id: 'lane-discipline', title: 'Lane Discipline & Road Markings', description: 'Navigate lanes properly and understand road markings' },
      { id: 'overtaking', title: 'Safe Overtaking', description: 'Execute safe and legal overtaking procedures' },
      { id: 'hill-start', title: 'Hill Start', description: 'Practice starting vehicles on inclines' },
      { id: 'parking', title: 'Parallel & Reverse Parking', description: 'Master advanced parking techniques' },
      { id: 'one-way', title: 'One-Way Rules', description: 'Navigate one-way streets and traffic flow' },
    ],
  },
  ADVANCED: {
    level: 3,
    name: 'Advanced Level',
    description: 'Handle complex road scenarios and emergency situations',
    topics: [
      { id: 'roundabouts', title: 'Roundabouts', description: 'Navigate roundabouts with confidence' },
      { id: 'zebra-crossings', title: 'Zebra Crossings', description: 'Handle pedestrian interactions safely' },
      { id: 'highway-merging', title: 'Highway Merging', description: 'Execute safe highway entry and merging' },
      { id: 'blind-spot', title: 'Blind Spot Check', description: 'Master blind spot awareness and checking techniques' },
      { id: 'emergency-vehicles', title: 'Emergency Vehicles Yield', description: 'Respond correctly to emergency vehicles' },
    ],
  },
  EMERGENCY: {
    level: 4,
    name: 'Emergency Situations',
    description: 'Master critical emergency and adverse weather scenarios',
    topics: [
      { id: 'rain-driving', title: 'Rain Driving', description: 'Learn wiper activation and wet weather driving', emphasis: 'Wiper activation check' },
      { id: 'night-driving', title: 'Night Driving', description: 'Master headlights and low-light navigation', emphasis: 'Headlights check' },
      { id: 'fog-visibility', title: 'Fog & Visibility', description: 'Navigate in reduced visibility conditions' },
      { id: 'emergency-braking', title: 'Emergency Braking', description: 'Execute emergency stop procedures' },
      { id: 'construction', title: 'Construction Zones', description: 'Navigate around construction with safety awareness' },
    ],
  },
}

// Video topics with YouTube URLs
export const VIDEO_TOPICS: VideoTopic[] = [
  // Basic Level Videos
  {
    id: 'traffic-signs',
    title: 'Understanding Traffic Signs',
    youtubeUrl: 'https://www.youtube.com/embed/KOzxD4scJAY',
    completed: false,
  },
  {
    id: 'traffic-signals',
    title: 'Reading Traffic Signals',
    youtubeUrl: 'https://www.youtube.com/embed/T8rY8NF8agA',
    completed: false,
  },
  {
    id: 'cockpit-controls',
    title: 'Mastering Vehicle Controls',
    youtubeUrl: 'https://www.youtube.com/embed/n6-hAFJrYnw',
    completed: false,
  },
  // Medium Level Videos
  {
    id: 'lane-discipline',
    title: 'Lane Discipline & Road Markings',
    youtubeUrl: 'https://www.youtube.com/embed/c4rKB7xGwEA',
    completed: false,
  },
  {
    id: 'overtaking',
    title: 'Safe Overtaking Procedures',
    youtubeUrl: 'https://www.youtube.com/embed/s3r-rMkj1cU',
    completed: false,
  },
  {
    id: 'hill-start',
    title: 'Hill Start Techniques',
    youtubeUrl: 'https://www.youtube.com/embed/S2yq-zs-RKM',
    completed: false,
  },
  {
    id: 'parking',
    title: 'Advanced Parking Maneuvers',
    youtubeUrl: 'https://www.youtube.com/embed/Y32g1NJL6DY',
    completed: false,
  },
  {
    id: 'one-way',
    title: 'One-Way Rules & Traffic Flow',
    youtubeUrl: 'https://www.youtube.com/embed/nv4fkc0WFZg',
    completed: false,
  },
  // Advanced Level Videos
  {
    id: 'roundabouts',
    title: 'Mastering Roundabouts',
    youtubeUrl: 'https://www.youtube.com/embed/i-qDW-vhKgY',
    completed: false,
  },
  {
    id: 'zebra-crossings',
    title: 'Pedestrian Safety at Crossings',
    youtubeUrl: 'https://www.youtube.com/embed/m9P8jtq3LdY',
    completed: false,
  },
  {
    id: 'highway-merging',
    title: 'Highway Merging & Speed',
    youtubeUrl: 'https://www.youtube.com/embed/kxfPlSKRcAA',
    completed: false,
  },
  {
    id: 'blind-spot',
    title: 'Blind Spot Awareness',
    youtubeUrl: 'https://www.youtube.com/embed/h-7C7vXqFHI',
    completed: false,
  },
  {
    id: 'emergency-vehicles',
    title: 'Emergency Vehicle Response',
    youtubeUrl: 'https://www.youtube.com/embed/KcBGYpA7bVU',
    completed: false,
  },
  // Emergency Level Videos
  {
    id: 'rain-driving',
    title: 'Driving in Rain & Wet Conditions',
    youtubeUrl: 'https://www.youtube.com/embed/s8z5jX3x4_0',
    completed: false,
  },
  {
    id: 'night-driving',
    title: 'Night Driving Techniques',
    youtubeUrl: 'https://www.youtube.com/embed/YZZsYY7ubVY',
    completed: false,
  },
  {
    id: 'fog-visibility',
    title: 'Driving in Fog & Low Visibility',
    youtubeUrl: 'https://www.youtube.com/embed/xO8SaT3Ygz8',
    completed: false,
  },
  {
    id: 'emergency-braking',
    title: 'Emergency Braking & Control Loss',
    youtubeUrl: 'https://www.youtube.com/embed/eQE0W-d90Ec',
    completed: false,
  },
  {
    id: 'construction',
    title: 'Construction Zone Navigation',
    youtubeUrl: 'https://www.youtube.com/embed/rYn7p8lw1Bc',
    completed: false,
  },
]

// MCQ Questions organized by topic
export const MCQ_QUESTIONS: MCQQuestion[] = [
  // Traffic Signs
  {
    id: 'qs-1',
    question: 'What does a red octagon with white text mean?',
    options: ['Yield sign', 'Stop sign', 'One-way sign', 'Speed limit'],
    correctAnswer: 1,
    explanation: 'A red octagon is the international standard for a STOP sign requiring complete halt.',
  },
  {
    id: 'qs-2',
    question: 'What does a triangular yellow sign with a black symbol mean?',
    options: ['Speed limit', 'Warning sign', 'Mandatory sign', 'Prohibition sign'],
    correctAnswer: 1,
    explanation: 'Yellow triangular signs indicate warnings of potential hazards ahead.',
  },
  // Traffic Signals
  {
    id: 'qs-3',
    question: 'What does a green arrow in a traffic signal mean?',
    options: ['Proceed with caution', 'Protected turn allowed', 'Speed up', 'Slow down'],
    correctAnswer: 1,
    explanation: 'A green arrow indicates a protected left or right turn with no opposing traffic.',
  },
  {
    id: 'qs-4',
    question: 'What should you do when facing a yellow light?',
    options: ['Speed up', 'Stop if possible', 'Continue at same speed', 'Ignore it'],
    correctAnswer: 1,
    explanation: 'Yellow means prepare to stop; proceed only if stopping would be unsafe.',
  },
  // Lane Discipline
  {
    id: 'qs-5',
    question: 'What does a solid white line mean?',
    options: ['You may cross', 'Do not cross', 'Use caution', 'Speed limit changes'],
    correctAnswer: 1,
    explanation: 'Solid white lines prohibit lane changes; dashed white lines permit them.',
  },
  {
    id: 'qs-6',
    question: 'What is the proper following distance in normal conditions?',
    options: ['1 second', '2-3 seconds', '5 seconds', 'No specific distance'],
    correctAnswer: 1,
    explanation: 'A 2-3 second gap allows adequate stopping time in normal conditions.',
  },
  // Parking
  {
    id: 'qs-7',
    question: 'When parallel parking, what is the first step?',
    options: ['Pull alongside vehicle', 'Reverse immediately', 'Check mirrors and blind spots', 'Signal your intent'],
    correctAnswer: 2,
    explanation: 'Safety checks and signaling are the first steps before any parking maneuver.',
  },
  {
    id: 'qs-8',
    question: 'What angle should your vehicle be at when backing into a parallel spot?',
    options: ['45 degrees', '90 degrees', '30 degrees', '60 degrees'],
    correctAnswer: 0,
    explanation: 'A 45-degree angle provides the best approach angle for parallel parking.',
  },
  // Overtaking
  {
    id: 'qs-9',
    question: 'Before overtaking, what is most important?',
    options: ['Speed up', 'Check mirrors and blind spots', 'Sound the horn', 'Flash lights'],
    correctAnswer: 1,
    explanation: 'Checking visibility in all directions is critical before any overtaking maneuver.',
  },
  {
    id: 'qs-10',
    question: 'When is it legal to overtake on a two-way road?',
    options: ['Whenever you want', 'Only with dashed white lines', 'Always on the left', 'Never'],
    correctAnswer: 1,
    explanation: 'Dashed lines indicate it is legal to cross; solid lines prohibit crossing.',
  },
  // Roundabouts
  {
    id: 'qs-11',
    question: 'In a roundabout, which vehicles have priority?',
    options: ['Entering vehicles', 'Vehicles already in roundabout', 'Largest vehicles', 'Fastest vehicles'],
    correctAnswer: 1,
    explanation: 'Vehicles already in the roundabout have right of way over entering traffic.',
  },
  {
    id: 'qs-12',
    question: 'What gear should you be in while in a roundabout?',
    options: ['Neutral', 'First gear', 'Third gear', 'Reverse'],
    correctAnswer: 1,
    explanation: 'Stay in first gear for better control and ability to accelerate if needed.',
  },
  // Pedestrians
  {
    id: 'qs-13',
    question: 'At a zebra crossing without traffic signals, what must you do?',
    options: ['Ignore pedestrians', 'Give way to pedestrians', 'Sound horn first', 'Speed through'],
    correctAnswer: 1,
    explanation: 'Pedestrians always have right of way at unmarked and marked crossings.',
  },
  {
    id: 'qs-14',
    question: 'What does a pedestrian traffic signal showing a red hand mean?',
    options: ['Walk quickly', 'Prepare to cross', 'Do not cross', 'Walk slowly'],
    correctAnswer: 2,
    explanation: 'A red hand signal means pedestrians must not enter the crossing.',
  },
  // Hill Start
  {
    id: 'qs-15',
    question: 'For a hill start on an incline, what should you do first?',
    options: ['Release the handbrake', 'Press the accelerator', 'Hold the clutch', 'Apply the handbrake fully'],
    correctAnswer: 3,
    explanation: 'Apply the handbrake to prevent rolling backward before starting.',
  },
  {
    id: 'qs-16',
    question: 'After a successful hill start, when do you release the handbrake?',
    options: ['Immediately', 'When moving uphill', 'After full acceleration', 'Never'],
    correctAnswer: 1,
    explanation: 'Release when the vehicle is clearly moving uphill to prevent rollback.',
  },
  // Emergency Vehicles
  {
    id: 'qs-17',
    question: 'When an emergency vehicle approaches, what should you do?',
    options: ['Continue normally', 'Pull to side and give way', 'Speed up', 'Stay in middle of road'],
    correctAnswer: 1,
    explanation: 'Always pull over to the side and yield the right of way to emergency vehicles.',
  },
  {
    id: 'qs-18',
    question: 'What is the safe speed in a construction zone?',
    options: ['Same as normal', 'Posted construction speed', 'Very slow', 'As fast as possible'],
    correctAnswer: 1,
    explanation: 'Always obey posted speed limits in construction zones; they are for safety.',
  },
  // Night Driving
  {
    id: 'qs-19',
    question: 'What should you do when meeting an oncoming vehicle with high beams?',
    options: ['Flash back', 'Lower to low beams', 'Speed up', 'Ignore it'],
    correctAnswer: 1,
    explanation: 'Lower your beams when meeting oncoming traffic to prevent blinding.',
  },
  {
    id: 'qs-20',
    question: 'How should you adjust speed in rain or fog?',
    options: ['Increase speed', 'Maintain speed', 'Reduce speed significantly', 'No adjustment needed'],
    correctAnswer: 2,
    explanation: 'Reduce speed in poor visibility and wet conditions to maintain control.',
  },
  // Blind Spots
  {
    id: 'qs-21',
    question: 'Where are the primary blind spots in a vehicle?',
    options: ['Front corners', 'Rear corners', 'Hood area', 'Windshield'],
    correctAnswer: 1,
    explanation: 'Blind spots are primarily at the rear corners of the vehicle.',
  },
  {
    id: 'qs-22',
    question: 'How often should you check blind spots when changing lanes?',
    options: ['Once before moving', 'Never', 'Continuously while moving', 'Only if no traffic'],
    correctAnswer: 2,
    explanation: 'Check blind spots continuously during the entire lane change maneuver.',
  },
  // Emergency Braking
  {
    id: 'qs-23',
    question: 'What is ABS (Anti-lock Braking System) designed to do?',
    options: ['Stop faster', 'Prevent wheel lockup', 'Improve comfort', 'Reduce fuel use'],
    correctAnswer: 1,
    explanation: 'ABS prevents wheels from locking to maintain steering control during emergency braking.',
  },
  {
    id: 'qs-24',
    question: 'If brakes fail, what should you do?',
    options: ['Steer into traffic', 'Use handbrake and downshift', 'Jump out', 'Accelerate'],
    correctAnswer: 1,
    explanation: 'Use the handbrake gradually and downshift to slow the vehicle safely.',
  },
]

// Practice level configurations
export const PRACTICE_LEVELS: PracticeLevel[] = [
  {
    id: 1,
    name: 'Level 1: Basic Fundamentals',
    description: 'Master Traffic Signs, Traffic Signals, and Cockpit Controls',
    unlocked: true,
    sessions: [
      {
        id: 'session-1-1',
        levelId: 1,
        sessionNumber: 1,
        score: 0,
        totalQuestions: 10,
        timeSpent: 0,
      },
      {
        id: 'session-1-2',
        levelId: 1,
        sessionNumber: 2,
        score: 0,
        totalQuestions: 10,
        timeSpent: 0,
      },
      {
        id: 'session-1-3',
        levelId: 1,
        sessionNumber: 3,
        score: 0,
        totalQuestions: 10,
        timeSpent: 0,
      },
    ],
  },
  {
    id: 2,
    name: 'Level 2: Road Mastery',
    description: 'Lane Discipline, Safe Overtaking, Hill Start, Parking, One-Way Rules',
    unlocked: false,
    sessions: [
      {
        id: 'session-2-1',
        levelId: 2,
        sessionNumber: 1,
        score: 0,
        totalQuestions: 12,
        timeSpent: 0,
      },
      {
        id: 'session-2-2',
        levelId: 2,
        sessionNumber: 2,
        score: 0,
        totalQuestions: 12,
        timeSpent: 0,
      },
      {
        id: 'session-2-3',
        levelId: 2,
        sessionNumber: 3,
        score: 0,
        totalQuestions: 12,
        timeSpent: 0,
      },
    ],
  },
  {
    id: 3,
    name: 'Level 3: Advanced Scenarios',
    description: 'Roundabouts, Pedestrians, Highway Merging, Blind Spots, Emergency Vehicles',
    unlocked: false,
    sessions: [
      {
        id: 'session-3-1',
        levelId: 3,
        sessionNumber: 1,
        score: 0,
        totalQuestions: 14,
        timeSpent: 0,
      },
      {
        id: 'session-3-2',
        levelId: 3,
        sessionNumber: 2,
        score: 0,
        totalQuestions: 14,
        timeSpent: 0,
      },
      {
        id: 'session-3-3',
        levelId: 3,
        sessionNumber: 3,
        score: 0,
        totalQuestions: 14,
        timeSpent: 0,
      },
    ],
  },
]

// Emergency situations for Final Test
export const EMERGENCY_SCENARIOS = [
  {
    id: 'rain-test',
    title: 'Rain Driving Test',
    description: 'Wiper activation check and wet weather handling',
    type: 'weather',
    duration: 180,
  },
  {
    id: 'night-test',
    title: 'Night Driving Test',
    description: 'Headlights check and low-light navigation',
    type: 'weather',
    duration: 180,
  },
  {
    id: 'fog-test',
    title: 'Fog & Visibility Test',
    description: 'Navigate reduced visibility conditions',
    type: 'weather',
    duration: 120,
  },
  {
    id: 'emergency-brake-test',
    title: 'Emergency Braking Test',
    description: 'Execute emergency stop and control recovery',
    type: 'emergency',
    duration: 90,
  },
  {
    id: 'construction-test',
    title: 'Construction Zone Test',
    description: 'Navigate construction zones safely',
    type: 'obstacle',
    duration: 150,
  },
]

// Performance criteria for final test
export const FINAL_TEST_CRITERIA = {
  basicControls: {
    name: 'Basic Vehicle Controls',
    weight: 20,
    topics: ['Traffic Signals', 'Cockpit Controls', 'Lane Discipline'],
  },
  trafficLaws: {
    name: 'Traffic Laws & Rules',
    weight: 20,
    topics: ['Traffic Signs', 'One-Way Rules', 'Parking Regulations'],
  },
  hazardPerception: {
    name: 'Hazard Perception',
    weight: 30,
    topics: ['Pedestrians', 'Emergency Vehicles', 'Blind Spots', 'Construction Zones'],
  },
  emergencyHandling: {
    name: 'Emergency & Adverse Conditions',
    weight: 30,
    topics: ['Rain Driving', 'Night Driving', 'Emergency Braking', 'Fog Navigation'],
  },
}

// Passing criteria
export const PASSING_CRITERIA = {
  minimumScore: 75,
  categoryMinimums: {
    basicControls: 60,
    trafficLaws: 60,
    hazardPerception: 70,
    emergencyHandling: 70,
  },
}
