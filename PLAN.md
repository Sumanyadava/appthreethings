# Build Bento Focus V1

You are an autonomous senior mobile developer.

Build **Bento Focus V1**, a minimal offline-first focus/timer app.

The goal is to deliver a working MVP quickly. **Do not over-engineer. Do not add features that are not explicitly requested.**

---

## 1. TECH STACK

Use the existing project stack.

If this is an Expo React Native project, use:

* React Native
* Expo
* JavaScript/TypeScript based on the existing project
* AsyncStorage for local persistence
* React Native Animated API for simple animations
* Expo AV / Expo Audio for notification sounds if already available

Do NOT introduce a backend.

Do NOT add Firebase.

Do NOT add Supabase.

Do NOT add authentication.

Everything must work offline.

---

# 2. CORE PRODUCT

The app has one simple loop:

```text
Create 3 tasks
      ↓
Start Focus
      ↓
Work Timer
      ↓
Completion
      ↓
Break Timer
      ↓
Next Task
      ↓
Finish all tasks
      ↓
Save progress locally
```

The app should feel like a **Bento-style focus dashboard**.

Design inspiration:

* Bento grid
* Minimal
* Premium
* Calm
* Modern
* Dark-first
* Large rounded cards
* Soft gradients
* Subtle animations
* Strong typography
* Minimal UI

Do not make the UI complicated.

---

# 3. REQUIRED SCREENS

Build only these screens:

1. Home
2. Task Editor
3. Focus
4. Break

Do not create additional screens unless required for navigation.

---

# 4. HOME SCREEN

Create a beautiful Bento-style dashboard.

Layout:

```text
BENTO FOCUS

Sunday, August 9

┌─────────────────────────────┐
│ TODAY'S FOCUS               │
│                             │
│ ○ Task 1                    │
│ ○ Task 2                    │
│ ○ Task 3                    │
│                             │
│       ▶ START FOCUS         │
└─────────────────────────────┘

┌──────────────┐ ┌────────────┐
│ 3 / 30       │ │ 🔥 3       │
│ This Month   │ │ Streak     │
└──────────────┘ └────────────┘
```

Requirements:

* Show today's date.
* Show maximum 3 tasks.
* Show task completion state.
* Show Start Focus button.
* Show monthly progress.
* Show current streak.
* Add/edit task button.
* If no tasks exist, show a clean empty state.

The Start Focus button should be disabled if there are no tasks.

---

# 5. TASK MANAGEMENT

The user can create up to 3 tasks.

Each task must have:

```js
{
  id: string,
  title: string,
  completed: boolean
}
```

Required operations:

* Add task
* Edit task
* Delete task
* Mark task complete

Do not build categories, tags, priorities, notes, due dates, etc.

Maximum:

```text
3 tasks
```

If the user already has 3 tasks, hide or disable Add Task.

---

# 6. TASK EDITOR

Create a simple screen/modal.

Example:

```text
Today's Focus

[ Finish landing page ]

[ Save ]

[ Delete ]
```

Requirements:

* Text input
* Save button
* Delete button when editing
* Prevent empty task names
* Trim whitespace
* Maximum 3 tasks

Keep this screen extremely simple.

---

# 7. FOCUS SCREEN

This is the most important screen.

When the user presses:

```text
START FOCUS
```

navigate to Focus screen.

Show:

```text
FOCUS

Finish landing page


00:59


Task 1 / 3
```

Requirements:

* Display current task.
* Display countdown timer.
* Display task number.
* Work timer defaults to **1 minute**.
* Timer must count down every second.
* Timer must survive normal React re-renders.
* When timer reaches zero, transition to Break screen.
* Play a subtle completion sound if audio support is available.
* Trigger a local notification only if easy to support with the existing Expo setup. Do not spend significant time configuring notification infrastructure for V1.

IMPORTANT:

For development/testing, keep the default timer at:

```text
Work = 1 minute
Break = 1 minute
```

Do not make users configure timers in V1 unless this is already trivial to implement.

---

# 8. BREAK SCREEN

After completing a work session, show:

```text
BREAK

Nice work 🎉

00:59

Take a short break.

Task 1 / 3
```

Requirements:

* Break timer defaults to 1 minute.
* Count down every second.
* Show current task/session.
* Play subtle sound when break ends.
* After break ends:

  * If more tasks remain, go back to Focus for the next task.
  * If all tasks are complete, finish the session.

---

# 9. TASK COMPLETION

When a work timer finishes:

```text
currentTask.completed = true
```

Then start the break.

After the break:

```text
if more tasks exist:
    start next task

else:
    finish session
```

When all 3 tasks are completed:

Return to Home.

Show a small celebration:

```text
🎉

All done!

3 tasks completed
```

Use a simple animation.

Do NOT build a complex celebration system.

---

# 10. LOCAL STORAGE

The application MUST work offline.

Use AsyncStorage.

Create a single persisted state object.

Suggested structure:

```js
{
  tasks: [
    {
      id: "1",
      title: "Finish landing page",
      completed: false
    }
  ],

  settings: {
    workSeconds: 60,
    breakSeconds: 60
  },

  history: [
    {
      date: "2026-08-09",
      completedTasks: 3
    }
  ]
}
```

Persist:

* Tasks
* Timer settings
* Daily completion history

Load state when the app starts.

Save state whenever tasks or history change.

---

# 11. MONTHLY PROGRESS

On Home show:

```text
3 / 30
This Month
```

For V1:

A day counts as completed if the user finishes all 3 tasks.

Store:

```js
{
  date: "YYYY-MM-DD",
  completedTasks: 3
}
```

Only count unique dates.

For the current month:

```text
completedDays / numberOfDaysInCurrentMonth
```

Example:

```text
3 / 31
```

Do not hardcode 30.

Calculate the actual number of days in the current month.

---

# 12. STREAK

Implement a simple current streak.

A day counts if all 3 tasks were completed.

Example:

```text
Aug 7 ✓
Aug 8 ✓
Aug 9 ✓

Current streak = 3
```

If yesterday was incomplete, streak resets.

Do not build complicated analytics.

---

# 13. BENTO UI

Create reusable cards.

Suggested components:

```text
BentoCard
TaskItem
PrimaryButton
Timer
ProgressCard
StreakCard
```

Visual requirements:

* Rounded corners around 20-28px.
* Dark background.
* High contrast text.
* Large timer typography.
* Comfortable spacing.
* Minimal borders.
* Subtle shadows.
* Subtle press animations.
* Avoid excessive gradients.
* Avoid excessive icons.
* Avoid clutter.

The app should feel premium without requiring complex graphics.

---

# 14. COLORS

Use a simple design system.

Background:

```text
#0D1117
```

Card:

```text
#161B22
```

Primary:

```text
#FFFFFF
```

Secondary:

```text
#8B949E
```

Accent:

```text
#8B5CF6
```

Success:

```text
#22C55E
```

Warning:

```text
#F59E0B
```

You may slightly adjust colors if necessary for accessibility.

---

# 15. ANIMATIONS

Only add simple animations.

Required:

* Button press animation
* Timer transition
* Task completion animation
* Small completion celebration

Use React Native Animated or the project's existing animation library.

Do not spend time creating elaborate animations.

---

# 16. NAVIGATION

Use the navigation system already present in the project.

If no navigation exists, implement the simplest appropriate Expo navigation solution.

Required routes/screens:

```text
Home
TaskEditor
Focus
Break
```

Do not create unnecessary navigation complexity.

---

# 17. INTERRUPTION BEHAVIOR

Do NOT attempt to implement impossible OS-level restrictions in V1.

Do not try to:

* Prevent app closing
* Prevent force quitting
* Disable Android system navigation
* Completely prevent multitasking
* Lock the phone
* Claim the user cannot cheat

For V1, if the app leaves the foreground:

* Preserve the timer state.
* When the app returns, calculate elapsed time using timestamps rather than simply continuing from the old counter.

Example:

```js
endTime = Date.now() + remainingSeconds * 1000
```

When returning:

```js
remaining = Math.max(
  0,
  Math.ceil((endTime - Date.now()) / 1000)
)
```

This prevents the timer from being cheated simply by backgrounding the app.

---

# 18. TIMER IMPLEMENTATION

Do NOT rely only on:

```js
setInterval(() => {
  setTime(time - 1)
}, 1000)
```

Use an absolute end timestamp.

Example concept:

```js
const endTime = Date.now() + duration * 1000;
```

Then calculate remaining time from:

```js
endTime - Date.now()
```

This makes the timer more reliable when the app is backgrounded.

---

# 19. EDGE CASES

Handle these cases:

### No tasks

Show:

```text
Create your first focus task.
```

Disable Start Focus.

### One task

Allow focus with one task.

### Two tasks

Allow focus with two tasks.

### Three tasks

Allow focus with three tasks.

### Empty task

Do not save it.

### App closes during timer

Persist enough state to restore the current session if practical.

At minimum, do not corrupt task/history data.

### App backgrounds

Timer must use timestamps.

### Timer reaches zero

Never allow negative timer values.

---

# 20. DO NOT BUILD

Explicitly do NOT implement:

* Authentication
* Backend
* Cloud sync
* Firebase
* Supabase
* Upcoming Bucket
* Celebration gallery
* Advanced analytics
* Calendar history
* Yearly statistics
* Push notification infrastructure
* Social features
* User profiles
* Leaderboards
* Subscription/payment
* AI features
* Anti-cheat system
* Forced fullscreen
* App locking
* Complex settings
* Onboarding

These belong to future versions.

---

# 21. FILE STRUCTURE

Keep the architecture simple.

Use something similar to:

```text
app/
  index
  tasks
  focus
  break

components/
  BentoCard
  TaskItem
  Timer
  PrimaryButton

store/
  storage

utils/
  date
  timer
```

Adapt this to the existing project structure instead of unnecessarily restructuring the entire application.

---

# 22. DEVELOPMENT PRIORITY

Build in this exact order:

### Phase 1

Home UI

### Phase 2

Task CRUD

### Phase 3

Focus timer

### Phase 4

Break timer

### Phase 5

Task progression

### Phase 6

AsyncStorage

### Phase 7

History + streak

### Phase 8

UI polish

Do not polish the UI before the core timer loop works.

---

# 23. ACCEPTANCE TEST

The implementation is complete only when this entire flow works:

```text
Launch app
↓
Create Task 1
↓
Create Task 2
↓
Create Task 3
↓
Tasks persist after app restart
↓
Press START FOCUS
↓
Focus screen appears
↓
1 minute countdown
↓
Timer reaches 0
↓
Task becomes completed
↓
Break screen appears
↓
1 minute countdown
↓
Next task starts
↓
Repeat
↓
All tasks complete
↓
Celebration appears
↓
Return Home
↓
Monthly progress increases
↓
Streak updates
↓
Close app
↓
Reopen app
↓
Progress still exists
```

If this works, **V1 is finished.**

---

# 24. IMPORTANT AUTONOMOUS AGENT RULE

Do not ask me unnecessary questions.

Inspect the existing project first.

Reuse existing dependencies and architecture whenever possible.

If something is missing, choose the simplest stable solution.

Do not install large libraries for small features.

Do not rewrite working code unnecessarily.

Do not build future features.

After implementation:

1. Run the project.
2. Check for TypeScript/JavaScript errors.
3. Check for lint errors if configured.
4. Fix runtime errors.
5. Verify the complete acceptance test.
6. Give me a concise summary of:

   * Files changed
   * Features implemented
   * Commands used to test
   * Any remaining limitation

The objective is a **working V1, not a perfect product**.
