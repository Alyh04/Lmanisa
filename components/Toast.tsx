import { BlurView } from 'expo-blur';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { AnimatePresence, MotiView } from 'moti';
import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastRef {
    show: (message: string, type?: ToastType) => void;
}

export const Toast = forwardRef<ToastRef>((props, ref) => {
    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [type, setType] = useState<ToastType>('info');

    useImperativeHandle(ref, () => ({
        show: (msg, t = 'info') => {
            setMessage(msg);
            setType(t);
            setVisible(true);
            setTimeout(() => setVisible(false), 3000);
        },
    }));

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle2 size={18} color="#4ade80" />;
            case 'error': return <AlertCircle size={18} color="#f87171" />;
            default: return <Info size={18} color="#60a5fa" />;
        }
    };

    return (
        <AnimatePresence>
            {visible && (
                <MotiView
                    from={{ opacity: 0, translateY: -50, scale: 0.9 }}
                    animate={{ opacity: 1, translateY: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, translateY: -20 }}
                    style={styles.container}
                >
                    <BlurView intensity={80} tint="dark" style={styles.blur}>
                        {getIcon()}
                        <ThemedText style={styles.text}>{message}</ThemedText>
                    </BlurView>
                </MotiView>
            )}
        </AnimatePresence>
    );
});

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        zIndex: 9999,
        alignItems: 'center',
    },
    blur: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        gap: 10,
        overflow: 'hidden',
    },
    text: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
