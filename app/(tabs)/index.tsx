import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { Activity, Award, Layers, Moon, Sun, Target, TrendingUp } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { ThemedText } from '@/components/themed-text';
import { Toast, ToastRef } from '@/components/Toast';
import { usePreferences } from '@/contexts/PreferencesContext';
import { storageService } from '@/services/storageService';

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen() {
  const { theme, themePreference, setThemePreference } = usePreferences();
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const toastRef = useRef<ToastRef>(null);

  const toggleTheme = () => {
    setThemePreference(theme === 'dark' ? 'light' : 'dark');
  };

  const loadStats = async () => {
    const data = await storageService.getStats();
    setStats(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
    toastRef.current?.show('Données actualisées', 'success');
  };

  const chartConfig = {
    backgroundGradientFrom: theme === 'dark' ? '#1e293b' : '#f8fafc',
    backgroundGradientTo: theme === 'dark' ? '#0f172a' : '#f1f5f9',
    color: (opacity = 1) => `rgba(96, 165, 250, ${opacity})`,
    labelColor: (opacity = 1) => theme === 'dark' ? `rgba(255, 255, 255, ${opacity * 0.5})` : `rgba(15, 23, 42, ${opacity * 0.5})`,
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  if (!stats) return null;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={theme === 'dark' ? ['#0f172a', '#1e293b'] : ['#f8fafc', '#e2e8f0']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <ThemedText style={styles.greeting}>Aperçu global</ThemedText>
            <ThemedText type="title" style={styles.appName}>Accueil</ThemedText>
          </View>
          <View style={styles.preferencesContainer}>
            <TouchableOpacity onPress={toggleTheme} style={styles.prefButton}>
              {theme === 'dark' ? (
                <Sun size={20} color="#fbbf24" />
              ) : (
                <Moon size={20} color="#6366f1" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
          }
        >
          {/* Key Metrics Grid */}
          <View style={styles.metricsContainer}>
            {/* Top row - Full Width */}
            <View style={styles.metricsTopRow}>
              <GlassCard style={styles.metricCard}>
                <TrendingUp size={20} color="#60a5fa" />
                <ThemedText style={styles.metricValue}>{stats.lastSessionTotal}</ThemedText>
                <ThemedText style={styles.metricLabel}>ISA FARANY TEO</ThemedText>
              </GlassCard>
            </View>

            {/* Bottom row - 2 Columns */}
            <View style={styles.metricsBottomRow}>
              <GlassCard style={styles.metricCard}>
                <Award size={20} color="#fbbf24" />
                <ThemedText style={styles.metricValue}>{stats.maxCount}</ThemedText>
                <ThemedText style={styles.metricLabel}>ISA AMBONY</ThemedText>
              </GlassCard>

              <GlassCard style={styles.metricCard}>
                <Layers size={20} color="#34d399" />
                <ThemedText style={styles.metricValue}>{stats.avgCount}</ThemedText>
                <ThemedText style={styles.metricLabel}>ISA MATETIKA</ThemedText>
              </GlassCard>
            </View>
          </View>

          {/* Line Chart Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Activity size={18} color="#60a5fa" />
              <ThemedText style={styles.sectionTitle}>Progression (7 derniers)</ThemedText>
            </View>

            <GlassCard style={styles.chartWrapper} intensity={10}>
              {stats.chartData.data.length > 1 ? (
                <LineChart
                  data={{
                    labels: stats.chartData.labels,
                    datasets: [{ data: stats.chartData.data }],
                  }}
                  width={screenWidth - 72}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={false}
                  withOuterLines={false}
                />
              ) : (
                <View style={[styles.emptyChart, { height: 220 }]}>
                  <ThemedText style={styles.emptyText}>Pas assez de données pour la courbe</ThemedText>
                </View>
              )}
            </GlassCard>
          </View>

          {/* Activity Histogram Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Layers size={18} color="#34d399" />
              <ThemedText style={styles.sectionTitle}>Distribution d'activité</ThemedText>
            </View>

            {stats.serviceGoal ? (
              <GlassCard style={styles.goalProgressCard} intensity={15}>
                <View style={styles.goalHeader}>
                  <Target size={18} color="#60a5fa" />
                  <ThemedText style={styles.goalTitle}>Objectif Service</ThemedText>
                </View>

                <View style={styles.goalMain}>
                  <ThemedText style={styles.goalCurrent}>{stats.currentMonthHours}h</ThemedText>
                  <ThemedText style={styles.goalTarget}>/ {stats.serviceGoal === 'mpanampy' ? '15h' : '50h'}</ThemedText>
                </View>

                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${Math.min(100, (stats.currentMonthHours / (stats.serviceGoal === 'mpanampy' ? 15 : 50)) * 100)}%`,
                        backgroundColor: stats.currentMonthHours >= (stats.serviceGoal === 'mpanampy' ? 15 : 50) ? '#22c55e' : '#60a5fa'
                      }
                    ]}
                  />
                </View>

                <ThemedText style={styles.goalStatus}>
                  {stats.serviceGoal === 'mpanampy' ? 'Mpanampy' : 'Maharitra'}
                </ThemedText>
              </GlassCard>
            ) : (
              <GlassCard style={styles.chartWrapper} intensity={10}>
                <View style={[styles.emptyChart, { height: 100 }]}>
                  <ThemedText style={styles.emptyText}>Aucun objectif défini</ThemedText>
                </View>
              </GlassCard>
            )}
          </View>

          <View style={styles.footerSpacer} />
        </ScrollView>
      </SafeAreaView>

      <Toast ref={toastRef} />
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
  greeting: {
    fontSize: 14,
    opacity: 0.6,
  },
  appName: {
    fontWeight: '900',
    letterSpacing: -1,
  },
  preferencesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  prefButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  prefText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  metricsContainer: {
    marginVertical: 16,
    gap: 12,
  },
  metricsTopRow: {
    flexDirection: 'row',
  },
  metricsBottomRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    marginVertical: 0,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 10,
    opacity: 0.5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  section: {
    marginTop: 12,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    opacity: 0.8,
  },
  chartWrapper: {
    padding: 12,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
    marginVertical: 4,
  },
  activityGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  goalProgressCard: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  goalTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    opacity: 0.6,
  },
  goalMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  goalCurrent: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
  },
  goalTarget: {
    fontSize: 12,
    opacity: 0.5,
    marginLeft: 4,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalStatus: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#60a5fa',
    textTransform: 'uppercase',
  },
  emptyChart: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.4,
    fontSize: 12,
  },
  footerSpacer: {
    height: 100,
  },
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
});
