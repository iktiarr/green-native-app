import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface IntroScreenProps {
  onFinish: () => void;
}

export default function IntroScreen({ onFinish }: IntroScreenProps) {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.4)).current;
  const translateYAnim = useRef(new Animated.Value(30)).current;
  
  const glowScale = useRef(new Animated.Value(0.8)).current;
  const glowOpacity = useRef(new Animated.Value(0.15)).current;
  
  const buttonFadeAnim = useRef(new Animated.Value(0)).current;
  const screenFadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Ambient glowing pulse loop
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(glowScale, {
            toValue: 1.4,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(glowScale, {
            toValue: 0.8,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(glowOpacity, {
            toValue: 0.4,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.15,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Main entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 30,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Fade in the Get Started button
      Animated.timing(buttonFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();

      // Auto transition after 5 seconds of idle time
      const timer = setTimeout(() => {
        handleStart();
      }, 5000);
      return () => clearTimeout(timer);
    });
  }, []);

  const handleStart = () => {
    // Fade out the entire screen then trigger callback
    Animated.timing(screenFadeAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => {
      onFinish();
    });
  };

  return (
    <Animated.View style={[styles.container, { opacity: screenFadeAnim }]}>
      <LinearGradient
        colors={['#0c0914', '#151124', '#0d0917']}
        style={styles.gradient}
      >
        {/* Animated ambient glow ring in the background */}
        <Animated.View
          style={[
            styles.glowRing,
            {
              transform: [{ scale: glowScale }],
              opacity: glowOpacity,
            },
          ]}
        />

        {/* Content container */}
        <View style={styles.content}>
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
              },
            ]}
          >
            {/* Minimal glowing icon shape */}
            <View style={styles.logoIcon}>
              <LinearGradient
                colors={['#8a2be2', '#4a00e0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logoIconGradient}
              >
                <Text style={styles.logoLetter}>M</Text>
              </LinearGradient>
            </View>

            {/* Glowing Text Title */}
            <Text style={styles.title}>masdan</Text>
            
            {/* Subtitle */}
            <Text style={styles.subtitle}>Premium Dashboard & Analytics</Text>
          </Animated.View>
        </View>

        {/* Bottom Button Action */}
        <Animated.View style={[styles.footer, { opacity: buttonFadeAnim }]}>
          <TouchableOpacity style={styles.button} onPress={handleStart} activeOpacity={0.8}>
            <LinearGradient
              colors={['#9d4edd', '#7b2cbf']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>Mulai Sekarang</Text>
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.versionText}>v1.0.0</Text>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: (width * 0.8) / 2,
    borderWidth: 2,
    borderColor: '#9d4edd',
    backgroundColor: 'rgba(157, 78, 221, 0.03)',
    shadowColor: '#9d4edd',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoIcon: {
    width: 90,
    height: 90,
    borderRadius: 28,
    padding: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 20,
    shadowColor: '#8a2be2',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  logoIconGradient: {
    flex: 1,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLetter: {
    color: '#ffffff',
    fontSize: 42,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
    textTransform: 'lowercase',
    textShadowColor: 'rgba(157, 78, 221, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0aec0',
    marginTop: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  footer: {
    width: '100%',
    paddingHorizontal: 40,
    paddingBottom: 50,
    alignItems: 'center',
    zIndex: 2,
  },
  button: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#9d4edd',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  versionText: {
    color: '#4a5568',
    fontSize: 12,
    marginTop: 15,
    letterSpacing: 1,
  },
});
