# 📚 StudyFlow AI - Smart Adaptive Study Planner

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-6366f1?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

### 🧠 AI-Powered Study Planning with Cognitive Load Management

*Generate personalized study schedules based on subject difficulty, deadlines, learning pace, and mental fatigue prevention*

---

<img src="https://raw.githubusercontent.com/sahilgala1234/studyplanner/main/preview.png" alt="StudyFlow AI Preview" width="800">

</div>

---

A sophisticated, AI-powered study planning system that generates personalized study schedules based on subject difficulty, deadlines, learning pace, and cognitive load management.

## 🌟 Features

### Core Planning Logic
- **Urgency-Based Scheduling**: Automatically prioritizes subjects based on deadline proximity and remaining work
- **Smart Session Distribution**: Allocates study time proportionally across subjects
- **Deadline-Aware Planning**: Ensures all subjects receive adequate attention before their deadlines

### Adaptability
- **Dynamic Recalculation**: Schedule adapts as you complete sessions and add new subjects
- **Learning Pace Presets**: Slow, Moderate, Fast, and Intensive modes
- **Customizable Session Lengths**: From 25min Pomodoro to 90min deep work sessions

### Cognitive Load Management
- **Difficulty Alternation**: Automatically alternates between hard and easy subjects to prevent mental fatigue
- **Daily Load Limits**: Configurable maximum cognitive load per day
- **Break Scheduling**: Built-in break periods between study sessions
- **Fatigue Detection**: Monitors cumulative difficulty and suggests rest when needed

### Engineering Quality
- **Clean Architecture**: Modular, well-organized codebase with separation of concerns
- **Persistent Storage**: All data saved to localStorage for session continuity
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI/UX**: Premium dark theme with glassmorphism effects and smooth animations

## 📁 Project Structure

```
study-planner/
├── index.html      # Main HTML structure with all views
├── styles.css      # Complete CSS design system
├── planner.js      # Core application logic and algorithms
└── README.md       # This documentation
```

## 🚀 Getting Started

### Quick Start
1. Open `index.html` in any modern web browser
2. Add your subjects with difficulty levels, priorities, and deadlines
3. Click "Generate Schedule" to create an optimized study plan
4. Accept the schedule and start studying!

### Adding Subjects
1. Click "Add Subject" button
2. Fill in the subject details:
   - **Name**: Subject or course name
   - **Difficulty** (1-5): How challenging the subject is
   - **Priority**: Low, Medium, High, or Critical
   - **Deadline**: When you need to complete studying
   - **Estimated Hours**: Total hours needed to master the subject
   - **Color**: Visual identifier for the subject
   - **Topics**: Optional breakdown of chapters/topics

### Configuring Settings
Navigate to the Settings tab to customize:
- Study session length
- Break duration
- Daily study goals
- Available study hours (start/end time)
- Cognitive load preferences
- Notification settings

## 🧠 Scheduling Algorithm

The scheduling engine uses a sophisticated multi-factor algorithm:

### 1. Priority Scoring
```
Score = (UrgencyScore × PriorityMultiplier) + DifficultyWeight

Where:
- UrgencyScore = Based on (hours remaining / days until deadline)
- PriorityMultiplier = { critical: 2.0, high: 1.5, medium: 1.0, low: 0.7 }
- DifficultyWeight = difficulty × 0.2
```

### 2. Cognitive Load Balancing
- Tracks cumulative cognitive load throughout each day
- Alternates between high-difficulty and low-difficulty subjects
- Respects maximum daily cognitive load setting
- Inserts breaks automatically between sessions

### 3. Session Distribution
- Sessions are scheduled within user-defined study hours
- Higher-priority subjects receive more frequent sessions
- Weighted random selection ensures variety while respecting priorities

## 📊 Analytics & Tracking

### Dashboard Metrics
- **Active Subjects**: Number of subjects being studied
- **Study Hours Today**: Time spent studying today
- **Tasks Completed**: Number of sessions completed
- **Cognitive Load**: Current mental load level

### Analytics View
- **Total Study Hours**: Cumulative study time
- **Average Session Length**: Mean duration of sessions
- **Completion Rate**: Percentage of scheduled sessions completed
- **Day Streak**: Consecutive days with study activity
- **Productivity Heatmap**: Visual representation of study patterns
- **Difficulty Analysis**: Per-subject difficulty breakdown

## 🎨 Design Philosophy

### Visual Design
- **Dark Theme**: Reduces eye strain during long study sessions
- **Glassmorphism**: Modern frosted glass effects for depth
- **Gradient Accents**: Vibrant gradients for visual interest
- **Micro-animations**: Smooth transitions for delightful UX

### Color Palette
| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#6366f1` | Buttons, accents, primary actions |
| Purple | `#8b5cf6` | Subject colors, gradients |
| Green | `#22c55e` | Success states, progress |
| Orange | `#f97316` | Warnings, medium priority |
| Red | `#f43f5e` | Errors, critical priority |

## 💾 Data Persistence

All data is stored in browser localStorage:
- `studyflow_subjects`: Array of subject objects
- `studyflow_schedule`: Array of scheduled sessions
- `studyflow_history`: Array of completed study records
- `studyflow_settings`: User preferences object

### Data Schema

#### Subject Object
```javascript
{
    id: string,          // Unique identifier
    name: string,        // Subject name
    difficulty: number,  // 1-5 scale
    priority: string,    // low|medium|high|critical
    deadline: string,    // ISO date string
    estimatedHours: number,
    completedHours: number,
    color: string,       // Hex color code
    topics: string[],    // Optional topic list
    notes: string,       // Optional notes
    createdAt: string,   // ISO datetime
    updatedAt: string    // ISO datetime
}
```

#### Session Object
```javascript
{
    id: string,
    subjectId: string,
    subjectName: string,
    date: string,        // YYYY-MM-DD
    startTime: string,   // HH:MM
    endTime: string,     // HH:MM
    duration: number,    // minutes
    difficulty: number,
    color: string,
    topic: string|null,
    completed: boolean
}
```

## 🔧 Customization

### Modifying Default Settings
In `planner.js`, find the `loadSettings()` function to change defaults:
```javascript
return {
    name: 'Student',
    learningPace: 'moderate',
    sessionLength: 45,
    breakDuration: 10,
    dailyGoal: 4,
    startTime: '09:00',
    endTime: '21:00',
    smartSchedule: true,
    fatigueDetection: true,
    spacedRepetition: true,
    maxLoad: 7,
    reminders: true,
    deadlineAlerts: true
};
```

### Adding New Color Options
In `index.html`, find the color picker section and add new color buttons:
```html
<button type="button" class="color-option" data-color="#YOUR_COLOR" style="background:#YOUR_COLOR"></button>
```

## 🌐 Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 License

MIT License - Feel free to use, modify, and distribute.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

---

Built with ❤️ for effective learning
