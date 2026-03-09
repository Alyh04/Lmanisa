import { BlurView } from 'expo-blur';
import { AnimatePresence, MotiView } from 'moti';
import React from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from './themed-text';

interface CustomAlertProps {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
    isDestructive?: boolean;
    thirdButtonLabel?: string;
    onThirdButtonConfirm?: () => void;
    isThirdButtonDestructive?: boolean;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
    visible,
    title,
    message,
    onConfirm,
    onCancel,
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler',
    isDestructive = false,
    thirdButtonLabel,
    onThirdButtonConfirm,
    isThirdButtonDestructive = false,
}) => {
    const hasThreeButtons = !!thirdButtonLabel;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                <AnimatePresence>
                    {visible && (
                        <MotiView
                            from={{ opacity: 0, scale: 1.1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            transition={{ type: 'timing', duration: 250 }}
                            style={styles.container}
                        >
                            <BlurView intensity={70} tint="dark" style={styles.blur}>
                                <View style={styles.content}>
                                    <ThemedText style={styles.title}>{title}</ThemedText>
                                    <ThemedText style={styles.message}>{message}</ThemedText>
                                </View>

                                <View style={[styles.actions, hasThreeButtons && styles.actionsVertical]}>
                                    {hasThreeButtons && (
                                        <>
                                            <TouchableOpacity onPress={onThirdButtonConfirm} style={styles.btnVertical}>
                                                <ThemedText style={[styles.confirmText, isThirdButtonDestructive && styles.destructiveText]}>
                                                    {thirdButtonLabel}
                                                </ThemedText>
                                            </TouchableOpacity>
                                            <View style={styles.dividerHorizontal} />
                                        </>
                                    )}

                                    <TouchableOpacity onPress={onConfirm} style={hasThreeButtons ? styles.btnVertical : styles.btn}>
                                        <ThemedText style={[styles.confirmText, isDestructive && styles.destructiveText]}>
                                            {confirmLabel}
                                        </ThemedText>
                                    </TouchableOpacity>

                                    {!hasThreeButtons && <View style={styles.divider} />}
                                    {hasThreeButtons && <View style={styles.dividerHorizontal} />}

                                    <TouchableOpacity onPress={onCancel} style={hasThreeButtons ? styles.btnVertical : styles.btn}>
                                        <ThemedText style={styles.cancelText}>{cancelLabel}</ThemedText>
                                    </TouchableOpacity>
                                </View>
                            </BlurView>
                        </MotiView>
                    )}
                </AnimatePresence>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    container: {
        width: '100%',
        maxWidth: 280,
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    blur: {
        width: '100%',
    },
    content: {
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 4,
    },
    message: {
        fontSize: 13,
        color: '#fff',
        textAlign: 'center',
        lineHeight: 18,
    },
    actions: {
        flexDirection: 'row',
        borderTopWidth: 0.5,
        borderTopColor: 'rgba(255,255,255,0.2)',
        height: 44,
    },
    actionsVertical: {
        flexDirection: 'column',
        height: 'auto',
    },
    btn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnVertical: {
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    divider: {
        width: 0.5,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    dividerHorizontal: {
        height: 0.5,
        backgroundColor: 'rgba(255,255,255,0.2)',
        width: '100%',
    },
    cancelText: {
        color: '#007AFF', // Classic iOS Blue
        fontSize: 17,
        fontWeight: '400',
    },
    confirmText: {
        color: '#007AFF',
        fontSize: 17,
        fontWeight: '600',
    },
    destructiveText: {
        color: '#FF3B30', // iOS Red
    },
});
