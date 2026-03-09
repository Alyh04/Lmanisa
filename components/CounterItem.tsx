import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { MotiView } from 'moti';
import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { LinearTransition } from 'react-native-reanimated';
import { PressableScale } from './PressableScale';

interface CounterItemProps {
    id: string;
    label: string;
    value: number;
    onUpdate: (id: string, delta: number) => void;
    onLabelChange: (id: string, label: string) => void;
    onDelete: (id: string) => void;
}

export const CounterItem: React.FC<CounterItemProps> = ({
    id,
    label,
    value,
    onUpdate,
    onLabelChange,
    onDelete,
}) => {
    return (
        <MotiView
            layout={LinearTransition.springify()}
            from={{ opacity: 0, translateX: -20 }}
            animate={{ opacity: 1, translateX: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={styles.container}
        >
            <View style={styles.header}>
                <TextInput
                    style={styles.input}
                    value={label}
                    onChangeText={(text) => onLabelChange(id, text)}
                    placeholder="Nom du compteur..."
                    placeholderTextColor="rgba(255,255,255,0.4)"
                />
                <PressableScale onPress={() => onDelete(id)} style={styles.deleteBtn}>
                    <Trash2 size={18} color="#f87171" />
                </PressableScale>
            </View>

            <View style={styles.controls}>
                <PressableScale
                    onPress={() => onUpdate(id, -1)}
                    style={[styles.btn, styles.minusBtn]}
                >
                    <Minus size={24} color="#fff" />
                </PressableScale>

                <View style={styles.valueContainer}>
                    <TextInput
                        style={styles.valueInput}
                        value={value.toString()}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9]/g, '');
                            const val = parseInt(cleaned || '0', 10);
                            onUpdate(id, val - value);
                        }}
                        keyboardType="number-pad"
                    />
                </View>

                <PressableScale
                    onPress={() => onUpdate(id, 1)}
                    style={[styles.btn, styles.plusBtn]}
                >
                    <Plus size={24} color="#fff" />
                </PressableScale>
            </View>
        </MotiView>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    input: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        paddingVertical: 4,
    },
    deleteBtn: {
        padding: 4,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
    },
    btn: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    minusBtn: {
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
    },
    plusBtn: {
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
    },
    valueContainer: {
        minWidth: 80,
        height: 50,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    valueInput: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        width: '100%',
    },
    valueText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
});
