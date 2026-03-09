import { PressableScale } from '@/components/PressableScale';
import { Toast, ToastRef } from '@/components/Toast';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
    FileText,
    History,
    Minus,
    Plus,
    RotateCcw,
    Save,
    Search,
    X
} from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    Vibration,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CustomAlert } from '@/components/CustomAlert';
import { HistoryItem } from '@/components/HistoryItem';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { usePreferences } from '@/contexts/PreferencesContext';
import { useCounter } from '@/hooks/useCounter';
import { storageService } from '@/services/storageService';


export default function CompteurScreen() {
    const { theme } = usePreferences();
    const {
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
    } = useCounter();

    const [isHistoryVisible, setIsHistoryVisible] = useState(false);
    const [isResetAlertVisible, setIsResetAlertVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sessionTitle, setSessionTitle] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const toastRef = useRef<ToastRef>(null);
    const lastMinusTap = useRef<number>(0);

    const handleMinusPress = () => {
        // Immediate haptic feedback for every click
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        Vibration.vibrate(Platform.OS === 'android' ? 50 : 30);

        const now = Date.now();
        if (now - lastMinusTap.current < 400) { // Slightly wider window for UX
            updateMainCount(-1);
            lastMinusTap.current = 0;
        } else {
            lastMinusTap.current = now;
        }
    };

    const handlePlusPress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Vibration.vibrate(Platform.OS === 'android' ? 50 : 30);
        updateMainCount(1);
    };

    const toggleSelection = (id: string) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleSave = async () => {
        if (totalValue === 0) {
            toastRef.current?.show('Aucune donnée à enregistrer', 'info');
            return;
        }
        const success = await saveCurrentSession(sessionTitle || `Session du ${new Date().toLocaleDateString()}`);
        if (success) {
            setSessionTitle('');
            resetCounters();
            toastRef.current?.show('Session sauvegardée et remise à zéro !', 'success');
        } else {
            toastRef.current?.show('Erreur de sauvegarde', 'error');
        }
    };

    const handleExportPDF = async () => {
        try {
            const entriesToExport = selectedIds.size > 0
                ? history.filter(e => selectedIds.has(e.id))
                : history;

            if (entriesToExport.length === 0) {
                toastRef.current?.show('Aucune donnée à exporter', 'info');
                return;
            }

            const html = storageService.generateHTMLForPDF(entriesToExport);
            const { uri } = await Print.printToFileAsync({ html });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
            } else {
                toastRef.current?.show('Partage non disponible', 'error');
            }
        } catch (error) {
            console.error('PDF Export failed:', error);
            toastRef.current?.show('Échec de l\'exportation PDF', 'error');
        }
    };

    const filteredHistory = history.filter(entry =>
        (entry.title || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={theme === 'dark' ? ['#0f172a', '#1e293b'] : ['#f8fafc', '#e2e8f0']}
                style={StyleSheet.absoluteFill}
            />

            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <View>
                        <ThemedText style={styles.greeting}>Tableau de bord</ThemedText>
                        <ThemedText type="title" style={styles.appName}>Fanisana</ThemedText>
                    </View>
                    <View style={styles.headerRight}>
                        <PressableScale onPress={() => setIsResetAlertVisible(true)} style={styles.iconBtn}>
                            <RotateCcw color={theme === 'dark' ? "#fff" : "#1e293b"} size={22} />
                        </PressableScale>
                        <PressableScale
                            onPress={handleSave}
                            style={[styles.iconBtn, totalValue === 0 && { opacity: 0.5 }]}
                            disabled={totalValue === 0}
                        >
                            <Save color={theme === 'dark' ? "#fff" : "#1e293b"} size={22} />
                        </PressableScale>
                        <PressableScale onPress={() => setIsHistoryVisible(true)} style={styles.iconBtn}>
                            <History color={theme === 'dark' ? "#fff" : "#1e293b"} size={22} />
                        </PressableScale>
                    </View>
                </View>

                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 70}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Top Info Pills */}
                        <View style={styles.infoPillsContainer}>
                            <View style={[styles.infoPill, theme === 'dark' ? styles.infoPillDark : styles.infoPillLight]}>
                                <ThemedText style={[styles.infoPillLabel, { color: Colors[theme].tint }]}>Compteur</ThemedText>
                                <ThemedText style={[styles.infoPillValue, { color: Colors[theme].tint }]}>{mainCount}</ThemedText>
                            </View>
                            <View style={[styles.infoPill, theme === 'dark' ? styles.infoPillDark : styles.infoPillLight]}>
                                <ThemedText style={[styles.infoPillLabel, { color: Colors[theme].tint }]}>Total</ThemedText>
                                <ThemedText style={[styles.infoPillValue, { color: Colors[theme].tint }]}>{totalValue}</ThemedText>
                            </View>
                        </View>

                        {/* Main Counter Controls */}
                        <View style={styles.mainControlsContainer}>
                            <PressableScale
                                onPress={handleMinusPress}
                                style={[styles.mainBtn, { backgroundColor: Colors[theme].tint }]}
                            >
                                <Minus size={40} color="#fff" />
                            </PressableScale>

                            <PressableScale
                                onPress={handlePlusPress}
                                style={[styles.mainBtn, { backgroundColor: Colors[theme].tint }]}
                            >
                                <Plus size={40} color="#fff" />
                            </PressableScale>
                        </View>

                        {/* Champs Section */}
                        <View style={styles.champsSection}>
                            <ThemedText style={[styles.champsTitle, { color: Colors[theme].tint }]}>Champs</ThemedText>

                            {fields.map((field, index) => (
                                <View key={field.id} style={[styles.fieldContainer, theme === 'dark' ? styles.fieldContainerDark : styles.fieldContainerLight]}>
                                    <TextInput
                                        style={[styles.fieldInput, theme === 'dark' ? styles.fieldInputDark : styles.fieldInputLight]}
                                        value={field.value.toString()}
                                        onChangeText={(val) => updateFieldValue(field.id, val)}
                                        placeholder={`Valeur ${index + 1}`}
                                        placeholderTextColor={theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'}
                                        keyboardType="number-pad"
                                    />
                                </View>
                            ))}

                            <View style={styles.champsActionRow}>
                                <PressableScale
                                    onPress={removeLastField}
                                    style={[styles.champBtn, { backgroundColor: Colors[theme].tint }]}
                                >
                                    <ThemedText style={styles.champBtnText}>- Enlever</ThemedText>
                                </PressableScale>
                                <PressableScale
                                    onPress={addField}
                                    style={[styles.champBtn, { backgroundColor: Colors[theme].tint }]}
                                >
                                    <ThemedText style={styles.champBtnText}>+ Ajouter</ThemedText>
                                </PressableScale>
                            </View>
                        </View>

                        <View style={styles.footerSpacer} />
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>

            <Toast ref={toastRef} />

            {/* History Modal */}
            <Modal
                visible={isHistoryVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsHistoryVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <ThemedText style={styles.modalTitle}>Historique & Sauvegardes</ThemedText>
                            <PressableScale onPress={() => setIsHistoryVisible(false)}>
                                <X color="#fff" size={24} />
                            </PressableScale>
                        </View>

                        <View style={styles.searchBar}>
                            <Search color="rgba(255,255,255,0.4)" size={20} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Rechercher une session..."
                                placeholderTextColor="rgba(255,255,255,0.4)"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>

                        <ScrollView style={styles.historyList}>
                            {filteredHistory.length > 0 ? (
                                filteredHistory.map((entry) => (
                                    <HistoryItem
                                        key={entry.id}
                                        entry={entry}
                                        onDelete={deleteHistoryEntry}
                                        isSelected={selectedIds.has(entry.id)}
                                        onToggle={toggleSelection}
                                    />
                                ))
                            ) : (
                                <View style={styles.emptyHistory}>
                                    <ThemedText style={styles.emptyText}>Aucune donnée trouvée</ThemedText>
                                </View>
                            )}
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <PressableScale
                                style={styles.exportBtn}
                                onPress={handleExportPDF}
                            >
                                <View style={styles.exportBtnContent}>
                                    <FileText color="#fff" size={20} />
                                    <ThemedText style={styles.exportLabel}>
                                        {selectedIds.size > 0
                                            ? `Générer PDF (${selectedIds.size})`
                                            : 'Générer PDF (Tout)'}
                                    </ThemedText>
                                </View>
                            </PressableScale>
                        </View>
                    </View>
                </View>
            </Modal>

            <CustomAlert
                visible={isResetAlertVisible}
                title="Réinitialiser ?"
                message="Voulez-vous vraiment remettre tous les compteurs à zéro ? Cette action est irréversible pour la session en cours."
                confirmLabel="Réinitialiser"
                isDestructive={true}
                onConfirm={() => {
                    resetCounters();
                    setIsResetAlertVisible(false);
                    toastRef.current?.show('Session réinitialisée', 'info');
                }}
                onCancel={() => setIsResetAlertVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 10,
    },
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    greeting: {
        fontSize: 14,
        opacity: 0.6,
    },
    appName: {
        fontWeight: '900',
        letterSpacing: -1,
    },
    iconBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(150,150,150,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },

    // Top Info Pills
    infoPillsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginBottom: 30,
    },
    infoPill: {
        flex: 1,
        borderRadius: 40,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 10,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    infoPillLight: {
        backgroundColor: '#fff',
    },
    infoPillDark: {
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    infoPillLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    infoPillValue: {
        fontSize: 32,
        fontWeight: '900',
        lineHeight: 38,
    },

    // Main Counter Controls
    mainControlsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 32,
        marginBottom: 40,
    },
    mainBtn: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#4f46e5',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
            },
            android: {
                elevation: 6,
            },
        }),
    },

    // Champs Section
    champsSection: {
        marginTop: 10,
    },
    champsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    fieldContainer: {
        borderRadius: 12,
        marginBottom: 12,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderWidth: 1,
    },
    fieldContainerLight: {
        backgroundColor: '#fff',
        borderColor: '#e2e8f0',
    },
    fieldContainerDark: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderColor: 'rgba(255,255,255,0.1)',
    },
    fieldInput: {
        fontSize: 16,
        fontWeight: '500',
        paddingVertical: 12,
    },
    fieldInputLight: {
        color: '#1e293b',
    },
    fieldInputDark: {
        color: '#f8fafc',
    },
    champsActionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 8,
    },
    champBtn: {
        flex: 1,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    champBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },

    footerSpacer: {
        height: 100,
    },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1e293b',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        height: '80%',
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        marginBottom: 16,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        marginLeft: 10,
    },
    historyList: {
        flex: 1,
    },
    emptyHistory: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyText: {
        opacity: 0.5,
    },
    modalFooter: {
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
    exportBtn: {
        backgroundColor: '#ef4444',
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    exportBtnContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    exportLabel: {
        fontWeight: 'bold',
        color: '#fff',
        fontSize: 16,
    },
});
