import { Redirect } from 'expo-router';

// Break screen removed in V1.1 — focus is per-task, no break phase needed.
export default function BreakScreen() {
  return <Redirect href="/(tabs)" />;
}
