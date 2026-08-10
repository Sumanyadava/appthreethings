# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

---

# Project Context: Bento Focus V1

**Bento Focus** is a minimal, offline-first focus dashboard mobile application built with **React Native (v0.81.5)**, **Expo (v54.0.35)**, and **Expo Router (v6.0.24)**.

---

## Key Problems Faced & Solutions

### 1. Task Completion Screen Blackout Bug (RESOLVED)
- **Problem**: Upon finishing a focus task or pressing the complete button in `app/focus.tsx`, `completeCurrentTask()` in `BentoContext.tsx` set `activeSession` to `null` and `showCelebration` to `true`. On re-render, `focus.tsx` evaluated `if (!activeSession) return null;`, unmounting the screen before the celebration card could render. This left users staring at a **100% pitch-black screen**.
- **Solution**: 
  - Updated `app/focus.tsx` to preserve session info in `lastSessionRef`.
  - Updated early return guard to `if (!sessionToDisplay && !showCelebration) return null;` so the background cover wallpaper and glass overlay stay rendered while celebrating.
  - Rebuilt [`components/CelebrationModal.tsx`](file:///c:/Users/reflx/Documents/coding/thrething/components/CelebrationModal.tsx) and added [`components/ConfettiEffect.tsx`](file:///c:/Users/reflx/Documents/coding/thrething/components/ConfettiEffect.tsx) for particle bursts, completion stats, and task switching.

### 2. Android Native Status Bar Flicker (RESOLVED)
- **Problem**: On Android devices, bringing the app back to the foreground or navigating between full-screen modals reset native system UI flags, causing the status bar to un-hide and flicker.
- **Solution**: Added an `AppState` listener in [`app/_layout.tsx`](file:///c:/Users/reflx/Documents/coding/thrething/app/_layout.tsx) that calls `setStatusBarHidden(true, 'none')` whenever the app transitions back to the `'active'` state.

### 3. Cross-Platform Glassmorphism Blur (RESOLVED)
- **Problem**: `expo-blur`'s `BlurView` behaves differently on iOS vs Android (where GPU blur intensity can render as solid opacity or distort UI layouts).
- **Solution**: Created a reusable `GlassCard` wrapper with platform checks (`Platform.OS === 'ios' ? <BlurView ... /> : <View style={styles.glassCardAndroid} />`) utilizing fallback background transparency and elevation shadows on Android.

### 4. Background Timer Drift & Re-renders (RESOLVED)
- **Problem**: Relying solely on `setInterval` decrementing a state counter caused timer drift when device went to sleep or app was backgrounded.
- **Solution**: Timers calculate `remainingSeconds` dynamically using absolute timestamp calculations (`endTime - Date.now()`). When restoring state, `activeSession` validates elapsed real-world time.

### 5. Daily Task Reset & Archiving Logic (RESOLVED)
- **Problem**: Managing daily history without a backend while allowing users to define custom reset boundaries.
- **Solution**: Implemented `getLogicalDateString()` and `shouldPerformReset()` in [`utils/date.ts`](file:///c:/Users/reflx/Documents/coding/thrething/utils/date.ts) based on a configurable `resetHour` (e.g. 20:00). At boundary transitions, completed tasks archive to history, incomplete tasks carry forward, and monthly grid metrics update automatically.

---

## Code Architecture & File Map

- **`context/BentoContext.tsx`**: Core global state store powering task CRUD (max 3 daily tasks), active session timer control, streak calculations, notes, history persistence, and celebration state (`showCelebration`, `lastCompletedTaskInfo`).
- **`app/_layout.tsx`**: Root stack navigator setup with custom dark theme, status bar re-hide handler, and global `BentoProvider`.
- **`app/focus.tsx`**: Full-screen focus timer UI featuring radial SVG countdown ring, breathing ambient glow, glass controls, and celebration overlay.
- **`app/(tabs)/index.tsx`**: Bento-style dashboard displaying date header, streak badge, task completion progress, task cards, and floating notes FAB.
- **`components/CelebrationModal.tsx`**: Full-screen celebration modal displaying SVG confetti burst, trophy/flame badge, task duration, focus stats, and action buttons (*"START NEXT TASK"*, *"BACK TO DASHBOARD"*).
- **`components/ConfettiEffect.tsx`**: Animated particle component generating 36 SVG particles with randomized trajectory, scaling, rotation, and opacity decay.
- **`components/TaskCard.tsx`**: Neubrutalist task card component with completion checkboxes, active session indicators, and haptic feedback.
- **`utils/storage.ts`**: Offline local storage wrapper utilizing `@react-native-async-storage/async-storage`.

---

## Guidelines for Future Agents

1. **Expo SDK 54 Standards**: Always verify Expo 54 component and hook signatures before writing imports (e.g., use `expo-status-bar` and `expo-haptics` standard APIs).
2. **Never Break Timer Guard**: In `app/focus.tsx`, maintain `sessionToDisplay` fallback logic so closing timers or completing sessions never causes an unmounted screen blackout.
3. **Offline First**: All storage operations must remain local using `AsyncStorage`. Do not add remote authentication or external API calls unless explicitly requested.
4. **Haptic Feedback**: Retain `Haptics.impactAsync` / `Haptics.notificationAsync` on user actions for high-quality tactile feedback.
5. **Type Safety**: Keep TypeScript definitions strict in `types/focus.ts`.
