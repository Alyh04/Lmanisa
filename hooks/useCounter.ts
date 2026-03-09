import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useState } from 'react';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { CounterDetail, HistoryEntry, storageService } from '../services/storageService';

export const useCounter = () => {
    const [mainCount, setMainCount] = useState<number>(0);
    const [fields, setFields] = useState<{ id: string, value: string }[]>([]);
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Memoized total calculation
    const totalValue = useMemo(() => {
        const fieldsSum = fields.reduce((sum, f) => {
            const val = parseInt(f.value || '0', 10);
            return sum + (isNaN(val) ? 0 : val);
        }, 0);
        return mainCount + fieldsSum;
    }, [mainCount, fields]);

    // Load history and active session on mount
    useEffect(() => {
        const init = async () => {
            await refreshHistory();
            const active = await storageService.getActiveSession();
            if (active) {
                setMainCount(active.mainCount);
                setFields(active.fields);
            }
        };
        init();
    }, []);

    // Auto-save active session
    useEffect(() => {
        storageService.saveActiveSession({ mainCount, fields });
    }, [mainCount, fields]);

    const refreshHistory = async () => {
        const data = await storageService.getHistory();
        setHistory(data);
    };

    const updateMainCount = useCallback((delta: number) => {
        setMainCount(prev => {
            const newValue = Math.max(0, prev + delta);
            if (delta > 0) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            return newValue;
        });
    }, []);

    const addField = useCallback(() => {
        setFields(prev => [
            ...prev,
            { id: uuidv4(), value: '' }
        ]);
    }, []);

    const removeLastField = useCallback(() => {
        setFields(prev => prev.slice(0, -1));
    }, []);

    const updateFieldValue = useCallback((id: string, value: string) => {
        // Only allow numbers
        const cleanValue = value.replace(/[^0-9]/g, '');
        setFields(prev => prev.map(f => f.id === id ? { ...f, value: cleanValue } : f));
    }, []);

    const resetCounters = useCallback(() => {
        setMainCount(0);
        setFields([]);
        storageService.clearActiveSession();
    }, []);

    const saveCurrentSession = async (title?: string) => {
        setIsLoading(true);
        try {
            // Reconstruct CounterDetail array for storage to ensure backwards compatibility
            const details: CounterDetail[] = [
                { id: 'main', label: 'Compteur Principal', value: mainCount }
            ];

            fields.forEach((f, index) => {
                const val = parseInt(f.value || '0', 10);
                if (val > 0 || f.value !== '') {
                    details.push({
                        id: f.id,
                        label: `Champ ${index + 1}`,
                        value: isNaN(val) ? 0 : val
                    });
                }
            });

            const entry: HistoryEntry = {
                id: uuidv4(),
                title,
                totalValue,
                details,
                timestamp: Date.now(),
            };
            await storageService.saveHistoryEntry(entry);
            await refreshHistory();
            return true;
        } catch (error) {
            console.error('Save failed:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const restoreFromHistory = useCallback((entry: HistoryEntry) => {
        const mainDetail = entry.details.find(d => d.id === 'main' || d.label === 'Compteur Principal' || d.label === 'Compteur 1');
        const otherDetails = entry.details.filter(d => d !== mainDetail);

        setMainCount(mainDetail ? mainDetail.value : 0);
        setFields(otherDetails.map(d => ({ id: d.id, value: d.value.toString() })));
    }, []);

    const deleteHistoryEntry = useCallback(async (id: string) => {
        await storageService.deleteHistoryEntry(id);
        await refreshHistory();
    }, []);

    return {
        mainCount,
        fields,
        totalValue,
        history,
        isLoading,
        updateMainCount,
        addField,
        removeLastField,
        updateFieldValue,
        resetCounters,
        saveCurrentSession,
        restoreFromHistory,
        deleteHistoryEntry,
        refreshHistory,
    };
};
