import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Award, Calendar, Check, Library, MoreVertical, Plus, Target, TrendingUp, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { v4 as uuidv4 } from 'uuid';

import { CustomAlert } from '@/components/CustomAlert';
import { GlassCard } from '@/components/GlassCard';
import { PressableScale } from '@/components/PressableScale';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { usePreferences } from '@/contexts/PreferencesContext';
import { FitorianaEntry, storageService } from '@/services/storageService';

const { width } = Dimensions.get('window');

export default function FitorianaScreen() {
    const { theme } = usePreferences();
    const [history, setHistory] = useState<FitorianaEntry[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingEntry, setEditingEntry] = useState<FitorianaEntry | null>(null);
    const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
    const [activeGoal, setActiveGoal] = useState<'mpanampy' | 'maharitra' | null>(null);

    // Form State
    const [fitorianaVolana, setFitorianaVolana] = useState(true);
    const [ora, setOra] = useState('');
    const [fitsidihana, setFitsidihana] = useState('');
    const [fampianarana, setFampianarana] = useState('');

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // Alert states
    const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
    const [isActionMenuVisible, setIsActionMenuVisible] = useState(false);
    const [activeItem, setActiveItem] = useState<FitorianaEntry | null>(null);

    useEffect(() => {
        loadHistory();
        loadGoal();
    }, []);

    const loadGoal = async () => {
        const goal = await storageService.getServiceGoal();
        setActiveGoal(goal);
    };

    const loadHistory = async () => {
        const data = await storageService.getFitorianaHistory();
        setHistory(data);
    };

    const filteredHistory = history.filter(item => {
        if (!selectedDate) return true;
        const itemDate = new Date(item.timestamp);
        return itemDate.getDate() === selectedDate.getDate() &&
            itemDate.getMonth() === selectedDate.getMonth() &&
            itemDate.getFullYear() === selectedDate.getFullYear();
    });

    const onDateChange = (event: DateTimePickerEvent, date?: Date) => {
        setShowDatePicker(false);
        if (event.type === 'set' && date) {
            setSelectedDate(date);
        }
    };

    const resetForm = () => {
        setFitorianaVolana(true);
        setOra('');
        setFitsidihana('');
        setFampianarana('');
        setEditingEntry(null);
    };

    const handleAddPress = () => {
        resetForm();
        setIsModalVisible(true);
    };

    const handleEditPress = (entry: FitorianaEntry) => {
        setEditingEntry(entry);
        setFitorianaVolana(entry.fitorianaVolana);
        setOra(entry.ora.toString());
        setFitsidihana(entry.fitsidihana.toString());
        setFampianarana(entry.fampianarana.toString());
        setIsModalVisible(true);
    };

    const handleDeletePress = (id: string) => {
        // Find item and set as active if not already
        const item = history.find(h => h.id === id);
        if (item) setActiveItem(item);
        setIsDeleteAlertVisible(true);
    };

    const confirmDelete = async () => {
        if (activeItem) {
            await storageService.deleteFitorianaEntry(activeItem.id);
            setIsDeleteAlertVisible(false);
            setActiveItem(null);
            loadHistory();
        }
    };

    const showRowActions = (item: FitorianaEntry) => {
        setActiveItem(item);
        setIsActionMenuVisible(true);
    };

    const handleSave = async () => {
        const entry: FitorianaEntry = {
            id: editingEntry ? editingEntry.id : uuidv4(),
            fitorianaVolana,
            ora: parseInt(ora) || 0,
            fitsidihana: parseInt(fitsidihana) || 0,
            fampianarana: parseInt(fampianarana) || 0,
            timestamp: editingEntry ? editingEntry.timestamp : Date.now(),
        };

        if (editingEntry) {
            await storageService.updateFitorianaEntry(entry);
        } else {
            await storageService.saveFitorianaEntry(entry);
        }

        setIsModalVisible(false);
        loadHistory();
    };

    const RadioButton = ({ label, selected, onPress }: { label: string, selected: boolean, onPress: () => void }) => (
        <TouchableOpacity style={styles.radioContainer} onPress={onPress} activeOpacity={0.7}>
            <View style={[styles.radioCircle, { borderColor: Colors[theme].tint }]}>
                {selected && <View style={[styles.radioDot, { backgroundColor: Colors[theme].tint }]} />}
            </View>
            <ThemedText style={styles.radioLabel}>{label}</ThemedText>
        </TouchableOpacity>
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
                        <ThemedText style={styles.greeting}>Rapport de service</ThemedText>
                        <ThemedText type="title" style={styles.appName}>Fitoriana</ThemedText>
                    </View>
                    <View style={styles.headerBtnGroup}>
                        <TouchableOpacity
                            onPress={() => setShowDatePicker(true)}
                            style={[styles.targetBtn, (selectedDate || showDatePicker) && styles.targetBtnActive, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}
                        >
                            <Calendar color={(selectedDate || showDatePicker) ? "#fff" : (theme === 'dark' ? '#fff' : Colors.light.tint)} size={22} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setIsGoalModalVisible(true)}
                            style={[styles.targetBtn, activeGoal && styles.targetBtnActive]}
                        >
                            <Target color={activeGoal ? "#fff" : Colors[theme].tint} size={22} />
                        </TouchableOpacity>
                        <PressableScale onPress={handleAddPress} style={[styles.addBtn, { backgroundColor: Colors[theme].tint }]}>
                            <Plus color="#fff" size={24} />
                        </PressableScale>
                    </View>
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={selectedDate || new Date()}
                        mode="date"
                        display="default"
                        onChange={onDateChange}
                    />
                )}

                {selectedDate && (
                    <View style={styles.filterContainer}>
                        <View style={[styles.searchBar, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                            <Calendar size={18} color={theme === 'dark' ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"} />

                            <View style={styles.activeFilterBadge}>
                                <ThemedText style={[styles.activeFilterText, { color: theme === 'dark' ? '#fff' : '#1e293b' }]}>
                                    {selectedDate.toLocaleDateString('fr-FR')}
                                </ThemedText>
                            </View>

                            <TouchableOpacity onPress={() => setSelectedDate(null)}>
                                <X size={18} color={theme === 'dark' ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"} />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {history.length > 0 ? (
                        <GlassCard style={styles.tableCard} intensity={10} noPadding={true}>
                            <View style={[styles.tableHeader, { borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
                                <View style={[styles.cell, styles.borderRight, { flex: 0.8, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <ThemedText style={styles.columnHeader} numberOfLines={1}>#</ThemedText>
                                </View>
                                <View style={[styles.cell, styles.borderRight, { flex: 3.2, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <ThemedText style={styles.columnHeader} numberOfLines={1}>Date</ThemedText>
                                </View>
                                <View style={[styles.cell, styles.borderRight, { flex: 1, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <ThemedText style={styles.columnHeader} numberOfLines={1}>Ora</ThemedText>
                                </View>
                                <View style={[styles.cell, styles.borderRight, { flex: 1, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <ThemedText style={styles.columnHeader} numberOfLines={1}>Fits.</ThemedText>
                                </View>
                                <View style={[styles.cell, styles.borderRight, { flex: 1.2, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <ThemedText style={styles.columnHeader} numberOfLines={1}>Famp.</ThemedText>
                                </View>
                                <View style={{ width: 44 }} />
                            </View>

                            {filteredHistory.map((item, index) => (
                                <View key={item.id} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : styles.oddRow, { borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                    <View style={[styles.cell, styles.borderRight, { flex: 0.8, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                        {item.fitorianaVolana ? (
                                            <Check size={18} color="#22c55e" strokeWidth={3} />
                                        ) : (
                                            <X size={18} color="#ef4444" strokeWidth={3} />
                                        )}
                                    </View>
                                    <View style={[styles.cell, styles.borderRight, { flex: 3.2, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                        <ThemedText style={styles.cellText} numberOfLines={1}>
                                            {new Date(item.timestamp).toLocaleDateString('fr-FR')}
                                        </ThemedText>
                                    </View>
                                    <View style={[styles.cell, styles.borderRight, { flex: 1, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                        {item.fitorianaVolana ? (
                                            <ThemedText style={styles.cellText}>{item.ora}</ThemedText>
                                        ) : (
                                            <X size={16} color="#ef4444" />
                                        )}
                                    </View>
                                    <View style={[styles.cell, styles.borderRight, { flex: 1, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                        {item.fitorianaVolana ? (
                                            <ThemedText style={styles.cellText}>{item.fitsidihana}</ThemedText>
                                        ) : (
                                            <X size={16} color="#ef4444" />
                                        )}
                                    </View>
                                    <View style={[styles.cell, styles.borderRight, { flex: 1.2, alignItems: 'center', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}>
                                        {item.fitorianaVolana ? (
                                            <ThemedText style={styles.cellText}>{item.fampianarana}</ThemedText>
                                        ) : (
                                            <X size={16} color="#ef4444" />
                                        )}
                                    </View>
                                    <View style={styles.actionCell}>
                                        <TouchableOpacity onPress={() => showRowActions(item)} style={styles.actionIcon}>
                                            <MoreVertical size={20} color={theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)'} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                        </GlassCard>
                    ) : (
                        <GlassCard style={styles.placeholderCard}>
                            <Library size={48} color={theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'} />
                            <ThemedText style={styles.placeholderTitle}>Aucun rapport</ThemedText>
                            <ThemedText style={styles.placeholderText}>
                                Cliquez sur le bouton + pour ajouter votre premier rapport d'activité.
                            </ThemedText>
                        </GlassCard>
                    )}
                </ScrollView>
            </SafeAreaView>

            {/* CRUD Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.keyboardAvoidingView}
                    >
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <ThemedText style={styles.modalTitle}>
                                    {editingEntry ? 'Modifier le rapport' : 'Nouveau rapport'}
                                </ThemedText>
                                <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                                    <X color="#64748b" size={24} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                                <View style={styles.formGroup}>
                                    <ThemedText style={styles.inputLabel}>Fitoriana tamin'ity volana</ThemedText>
                                    <View style={styles.radioGroup}>
                                        <RadioButton
                                            label="Eny"
                                            selected={fitorianaVolana === true}
                                            onPress={() => setFitorianaVolana(true)}
                                        />
                                        <RadioButton
                                            label="Tsia"
                                            selected={fitorianaVolana === false}
                                            onPress={() => {
                                                setFitorianaVolana(false);
                                                setOra('0');
                                                setFitsidihana('0');
                                                setFampianarana('0');
                                            }}
                                        />
                                    </View>
                                </View>

                                <View style={styles.formGroup}>
                                    <ThemedText style={styles.inputLabel}>Ora</ThemedText>
                                    <TextInput
                                        style={[styles.textInput, !fitorianaVolana && { opacity: 0.5, backgroundColor: '#e2e8f0' }]}
                                        value={ora}
                                        onChangeText={setOra}
                                        keyboardType="number-pad"
                                        placeholder="0"
                                        placeholderTextColor="#94a3b8"
                                        editable={fitorianaVolana}
                                    />
                                </View>

                                <View style={styles.formGroup}>
                                    <ThemedText style={styles.inputLabel}>Fitsidihana</ThemedText>
                                    <TextInput
                                        style={[styles.textInput, !fitorianaVolana && { opacity: 0.5, backgroundColor: '#e2e8f0' }]}
                                        value={fitsidihana}
                                        onChangeText={setFitsidihana}
                                        keyboardType="number-pad"
                                        placeholder="0"
                                        placeholderTextColor="#94a3b8"
                                        editable={fitorianaVolana}
                                    />
                                </View>

                                <View style={styles.formGroup}>
                                    <ThemedText style={styles.inputLabel}>Fampianarana</ThemedText>
                                    <TextInput
                                        style={[styles.textInput, !fitorianaVolana && { opacity: 0.5, backgroundColor: '#e2e8f0' }]}
                                        value={fampianarana}
                                        onChangeText={setFampianarana}
                                        keyboardType="number-pad"
                                        placeholder="0"
                                        placeholderTextColor="#94a3b8"
                                        editable={fitorianaVolana}
                                    />
                                </View>

                                <View style={styles.modalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.cancelBtn]}
                                        onPress={() => setIsModalVisible(false)}
                                    >
                                        <ThemedText style={styles.cancelBtnText}>Annuler</ThemedText>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalBtn, styles.saveBtn]}
                                        onPress={handleSave}
                                    >
                                        <Check color="#fff" size={20} />
                                        <ThemedText style={styles.saveBtnText}>Enregistrer</ThemedText>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
            {/* Service Goal Modal */}
            <Modal
                visible={isGoalModalVisible}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setIsGoalModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.goalModalOverlay}
                    activeOpacity={1}
                    onPress={() => setIsGoalModalVisible(false)}
                >
                    <View style={styles.goalModalContent}>
                        <View style={styles.goalModalHeader}>
                            <ThemedText style={styles.goalModalTitle}>Objectif de Service</ThemedText>
                            <ThemedText style={styles.goalModalSubtitle}>Fidio ny tanjonao amin'ity volana ity</ThemedText>
                        </View>

                        <TouchableOpacity
                            style={[styles.goalOption, activeGoal === 'mpanampy' && styles.goalOptionSelected]}
                            onPress={async () => {
                                await storageService.saveServiceGoal('mpanampy');
                                setActiveGoal('mpanampy');
                                setIsGoalModalVisible(false);
                            }}
                        >
                            <View style={styles.goalOptionIcon}>
                                <Award size={20} color={activeGoal === 'mpanampy' ? '#fff' : '#60a5fa'} />
                            </View>
                            <View>
                                <ThemedText style={styles.goalOptionTitle}>Mpisavalalana mpanampy</ThemedText>
                                <ThemedText style={styles.goalOptionValue}>15 ora isam-bolana</ThemedText>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.goalOption, activeGoal === 'maharitra' && styles.goalOptionSelected]}
                            onPress={async () => {
                                await storageService.saveServiceGoal('maharitra');
                                setActiveGoal('maharitra');
                                setIsGoalModalVisible(false);
                            }}
                        >
                            <View style={styles.goalOptionIcon}>
                                <TrendingUp size={20} color={activeGoal === 'maharitra' ? '#fff' : '#f59e0b'} />
                            </View>
                            <View>
                                <ThemedText style={styles.goalOptionTitle}>Mpisavalalana maharitra</ThemedText>
                                <ThemedText style={styles.goalOptionValue}>50 ora isam-bolana</ThemedText>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.goalOptionDelete}
                            onPress={async () => {
                                await storageService.saveServiceGoal(null);
                                setActiveGoal(null);
                                setIsGoalModalVisible(false);
                            }}
                        >
                            <ThemedText style={styles.goalOptionDeleteText}>Hanafoana tanjona</ThemedText>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.goalModalClose}
                            onPress={() => setIsGoalModalVisible(false)}
                        >
                            <ThemedText style={styles.goalModalCloseText}>Fermer</ThemedText>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <CustomAlert
                visible={isActionMenuVisible}
                title="Safidy"
                message="Inona no tianao hatao?"
                confirmLabel="Modifier"
                thirdButtonLabel="Supprimer"
                isThirdButtonDestructive={true}
                cancelLabel="Hanafoana"
                onConfirm={() => {
                    setIsActionMenuVisible(false);
                    if (activeItem) handleEditPress(activeItem);
                }}
                onThirdButtonConfirm={() => {
                    setIsActionMenuVisible(false);
                    setIsDeleteAlertVisible(true);
                }}
                onCancel={() => {
                    setIsActionMenuVisible(false);
                    setActiveItem(null);
                }}
            />

            <CustomAlert
                visible={isDeleteAlertVisible}
                title="Hamafa"
                message="Tena hovonoina ve ity andalana ity?"
                confirmLabel="Eny"
                cancelLabel="Hanafoana"
                isDestructive
                onConfirm={confirmDelete}
                onCancel={() => {
                    setIsDeleteAlertVisible(false);
                    setActiveItem(null);
                }}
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
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    filterContainer: {
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        borderWidth: 1,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        marginLeft: 10,
        fontSize: 14,
    },
    activeFilterBadge: {
        flex: 1,
        marginLeft: 10,
    },
    activeFilterText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    greeting: {
        fontSize: 14,
        opacity: 0.6,
    },
    appName: {
        fontWeight: '900',
        letterSpacing: -1,
    },
    headerBtnGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    targetBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    targetBtnActive: {
        backgroundColor: '#60a5fa',
        borderColor: '#60a5fa',
    },
    addBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    scrollContent: {
        paddingHorizontal: 8,
        paddingBottom: 40,
    },
    placeholderCard: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        marginTop: 40,
    },
    placeholderTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    placeholderText: {
        fontSize: 15,
        opacity: 0.6,
        textAlign: 'center',
        lineHeight: 22,
    },

    // Table Styles
    tableCard: {
        padding: 0,
        overflow: 'hidden',
        marginTop: 10,
    },
    tableHeader: {
        flexDirection: 'row',
        paddingHorizontal: 0,
        borderBottomWidth: 1,
    },
    columnHeader: {
        fontSize: 12,
        fontWeight: 'bold',
        opacity: 0.6,
        textTransform: 'uppercase',
    },
    actionColumnHeader: {
        width: 60,
    },
    tableRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 0,
        borderBottomWidth: 1,
    },
    evenRow: {
        backgroundColor: 'transparent',
    },
    oddRow: {
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    cellText: {
        fontSize: 13,
        textAlign: 'center',
    },
    actionCell: {
        flexDirection: 'row',
        width: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionIcon: {
        padding: 4,
    },
    cell: {
        paddingVertical: 14,
        paddingHorizontal: 8,
        justifyContent: 'center',
    },
    borderRight: {
        borderRightWidth: 1,
    },
    borderBottom: {
        borderBottomWidth: 1,
    },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    keyboardAvoidingView: {
        width: '100%',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    formGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
        marginBottom: 8,
    },
    radioGroup: {
        flexDirection: 'row',
        gap: 24,
    },
    radioContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8,
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    radioLabel: {
        fontSize: 16,
        color: '#1e293b',
    },
    textInput: {
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#1e293b',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
        marginBottom: 20,
    },
    modalBtn: {
        flex: 1,
        height: 52,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },
    cancelBtn: {
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    saveBtn: {
        backgroundColor: '#22c55e',
    },
    cancelBtnText: {
        color: '#64748b',
        fontWeight: 'bold',
        fontSize: 16,
    },
    saveBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },

    // Goal Modal Styles
    goalModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    goalModalContent: {
        width: '100%',
        backgroundColor: '#1e293b',
        borderRadius: 28,
        padding: 24,
        gap: 16,
    },
    goalModalHeader: {
        alignItems: 'center',
        marginBottom: 8,
    },
    goalModalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    goalModalSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        marginTop: 4,
        textAlign: 'center',
    },
    goalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 16,
        borderRadius: 20,
        gap: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    goalOptionSelected: {
        backgroundColor: 'rgba(96, 165, 250, 0.2)',
        borderColor: '#60a5fa',
    },
    goalOptionIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    goalOptionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    goalOptionValue: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.5)',
        marginTop: 2,
    },
    goalOptionDelete: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    goalOptionDeleteText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '600',
    },
    goalModalClose: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    goalModalCloseText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
