import { MotiView } from 'moti';
import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';

interface PressableScaleProps {
    children: React.ReactNode;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
    disabled?: boolean;
}

export const PressableScale: React.FC<PressableScaleProps> = ({
    children,
    onPress,
    style,
    disabled
}) => {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [
                { opacity: pressed ? 0.9 : 1 },
                style as any
            ]}
        >
            {({ pressed }) => (
                <MotiView
                    animate={{
                        scale: pressed ? 0.92 : 1,
                    }}
                    transition={{
                        type: 'spring',
                        damping: 15,
                        stiffness: 150,
                    }}
                >
                    {children}
                </MotiView>
            )}
        </Pressable>
    );
};
