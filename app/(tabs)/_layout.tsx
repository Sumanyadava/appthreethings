import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { House, ChartNoAxesColumnIncreasing } from 'lucide-react-native';
import { NeubrutalismColors } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: NeubrutalismColors.black,
        tabBarInactiveTintColor: '#71717A',
        tabBarBackground: () => <View style={styles.tabBarBg} />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.iconBoxActiveIndex]}>
              <House size={22} color={NeubrutalismColors.black} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconBox, focused && styles.iconBoxActiveExplore]}>
              <ChartNoAxesColumnIncreasing size={22} color={NeubrutalismColors.black} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    borderTopWidth: 3.5,
    borderTopColor: NeubrutalismColors.black,
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingBottom: 0,
    elevation: 8,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 0,
    
  },
  tabBarBg: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  iconBox: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  iconBoxActiveIndex: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  iconBoxActiveExplore: {
    backgroundColor: NeubrutalismColors.tertiary, // Blue
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
});

