import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Rect, Polygon } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PARTICLE_COUNT = 36;

const COLORS = [
  '#FFD700', // Gold
  '#34D399', // Emerald
  '#F472B6', // Pink
  '#38BDF8', // Cyan
  '#A3E635', // Lime
  '#FBBF24', // Amber
  '#C084FC', // Purple
];

interface ParticleData {
  id: number;
  color: string;
  shape: 'circle' | 'rect' | 'poly';
  size: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  rotationEnd: number;
  delay: number;
  duration: number;
}

export const ConfettiEffect: React.FC = () => {
  const particles = useRef<ParticleData[]>([]);
  const animValues = useRef<Animated.Value[]>([]);

  if (particles.current.length === 0) {
    const items: ParticleData[] = [];
    const anims: Animated.Value[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 260;
      const shapeType: ('circle' | 'rect' | 'poly')[] = ['circle', 'rect', 'poly'];
      const shape = shapeType[Math.floor(Math.random() * shapeType.length)];

      items.push({
        id: i,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape,
        size: 8 + Math.random() * 10,
        startX: SCREEN_WIDTH / 2 + (Math.random() * 40 - 20),
        startY: SCREEN_HEIGHT / 3,
        targetX: SCREEN_WIDTH / 2 + Math.cos(angle) * speed * 1.2,
        targetY: SCREEN_HEIGHT / 3 + Math.sin(angle) * speed + (180 + Math.random() * 250),
        rotationEnd: (Math.random() > 0.5 ? 360 : -360) * (1 + Math.random() * 3),
        delay: Math.random() * 120,
        duration: 2200 + Math.random() * 1000,
      });

      anims.push(new Animated.Value(0));
    }

    particles.current = items;
    animValues.current = anims;
  }

  useEffect(() => {
    const animations = animValues.current.map((anim, index) => {
      const particle = particles.current[index];
      return Animated.sequence([
        Animated.delay(particle.delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: particle.duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
    });

    Animated.parallel(animations).start();
  }, []);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {particles.current.map((p, index) => {
        const anim = animValues.current[index];

        const translateX = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [p.startX, p.targetX],
        });

        const translateY = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [p.startY, p.targetY],
        });

        const rotate = anim.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${p.rotationEnd}deg`],
        });

        const scale = anim.interpolate({
          inputRange: [0, 0.2, 0.8, 1],
          outputRange: [0, 1.2, 1, 0],
        });

        const opacity = anim.interpolate({
          inputRange: [0, 0.1, 0.75, 1],
          outputRange: [0, 1, 1, 0],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              styles.particle,
              {
                width: p.size,
                height: p.size,
                transform: [{ translateX }, { translateY }, { rotate }, { scale }],
                opacity,
              },
            ]}>
            <Svg width={p.size} height={p.size} viewBox="0 0 20 20">
              {p.shape === 'circle' && <Circle cx="10" cy="10" r="9" fill={p.color} />}
              {p.shape === 'rect' && <Rect x="2" y="2" width="16" height="16" rx="3" fill={p.color} />}
              {p.shape === 'poly' && <Polygon points="10,1 19,19 1,19" fill={p.color} />}
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
