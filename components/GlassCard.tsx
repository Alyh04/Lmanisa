import { BlurView } from 'expo-blur';
import { MotiView } from 'moti';
import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';

interface GlassCardProps {
    children: React.ReactNode;
    style?: ViewStyle | ViewStyle[];
    intensity?: number;
    noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style, intensity = 20, noPadding = false }) => {
    return (
        <MotiView
            from={{ opacity: 0, scale: 0.95, translateY: 10 }}
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 400 }}
            style={[styles.container, style]}
        >
            <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={[styles.inner, noPadding && { padding: 0 }]}>
                {children}
            </View>
        </MotiView>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.01)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        marginVertical: 8,
        // Add a slight luminous effect
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    inner: {
        padding: 20,
    },
});
