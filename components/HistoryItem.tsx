import { Calendar, CheckCircle2, Circle, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { HistoryEntry } from '../services/storageService';
import { CustomAlert } from './CustomAlert';
import { ThemedText } from './themed-text';

interface HistoryItemProps {
    entry: HistoryEntry;
    onDelete?: (id: string) => void;
    isSelected?: boolean;
    onToggle?: (id: string) => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({
    entry,
    onDelete,
    isSelected = false,
    onToggle
}) => {
    const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
    const date = new Date(entry.timestamp);

    const renderRightActions = () => {
        if (!onDelete) return null;
        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsDeleteAlertVisible(true)}
                style={styles.deleteAction}
            >
                <Trash2 size={24} color="#fff" />
            </TouchableOpacity>
        );
    };

    const handleDelete = () => {
        setIsDeleteAlertVisible(false);
        onDelete?.(entry.id);
    };

    return (
        <>
            <Swipeable renderRightActions={renderRightActions}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onToggle?.(entry.id)}
                    onLongPress={() => setIsDeleteAlertVisible(true)}
                    delayLongPress={500}
                    style={[styles.container, isSelected && styles.containerSelected]}
                >
                    <View style={styles.selectionIndicator}>
                        {isSelected ? (
                            <CheckCircle2 size={22} color="#60a5fa" />
                        ) : (
                            <Circle size={22} color="rgba(255,255,255,0.2)" />
                        )}
                    </View>

                    <View style={styles.info}>
                        <View style={styles.header}>
                            <Calendar size={14} color="rgba(255,255,255,0.5)" />
                            <ThemedText style={styles.dateText}>
                                {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </ThemedText>
                        </View>
                        <ThemedText style={styles.titleText}>{entry.title || 'Sans titre'}</ThemedText>
                        <ThemedText style={styles.totalText}>Total: {entry.totalValue}</ThemedText>
                    </View>
                </TouchableOpacity>
            </Swipeable>

            <CustomAlert
                visible={isDeleteAlertVisible}
                title="Supprimer la session"
                message={`Voulez-vous vraiment supprimer "${entry.title || 'Sans titre'}" ?`}
                onConfirm={handleDelete}
                onCancel={() => setIsDeleteAlertVisible(false)}
                confirmLabel="Supprimer"
                isDestructive
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: '#1e293b', // Match modal background
    },
    containerSelected: {
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        borderBottomColor: 'rgba(96, 165, 250, 0.3)',
    },
    selectionIndicator: {
        marginRight: 16,
        justifyContent: 'center',
    },
    info: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 4,
    },
    dateText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
    },
    titleText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    totalText: {
        fontSize: 14,
        color: '#60a5fa',
        fontWeight: '600',
    },
    restoreBtn: {
        alignItems: 'center',
        padding: 8,
        gap: 4,
    },
    restoreLabel: {
        fontSize: 10,
        color: '#60a5fa',
    },
    deleteAction: {
        backgroundColor: '#ef4444',
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
    },
});
