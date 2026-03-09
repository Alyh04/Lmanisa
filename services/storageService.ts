import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CounterDetail {
  id: string;
  label: string;
  value: number;
}

export interface HistoryEntry {
  id: string;
  title?: string;
  totalValue: number;
  details: CounterDetail[];
  timestamp: number;
}

export interface FitorianaEntry {
  id: string;
  fitorianaVolana: boolean; // true = Eny, false = Tsia
  ora: number;
  fitsidihana: number;
  fampianarana: number;
  timestamp: number;
}

const STORAGE_KEY = '@fanisana_history';
const ACTIVE_SESSION_KEY = '@fanisana_active_session';
const FITORIANA_KEY = '@fanisana_fitoriana';
const SERVICE_GOAL_KEY = '@fanisana_service_goal';

export const storageService = {
  async saveActiveSession(data: { mainCount: number, fields: { id: string, value: string }[] }): Promise<void> {
    try {
      await AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving active session:', error);
    }
  },

  async getActiveSession(): Promise<{ mainCount: number, fields: { id: string, value: string }[] } | null> {
    try {
      const data = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting active session:', error);
      return null;
    }
  },

  async clearActiveSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch (error) {
      console.error('Error clearing active session:', error);
    }
  },
  async saveHistoryEntry(entry: HistoryEntry): Promise<void> {
    try {
      const existingHistory = await this.getHistory();
      const newHistory = [entry, ...existingHistory];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Error saving history entry:', error);
      throw error;
    }
  },

  async getHistory(): Promise<HistoryEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting history:', error);
      return [];
    }
  },

  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
      throw error;
    }
  },

  async deleteHistoryEntry(id: string): Promise<void> {
    try {
      const history = await this.getHistory();
      const newHistory = history.filter(h => h.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Error deleting history entry:', error);
      throw error;
    }
  },

  exportToCSV(history: HistoryEntry[]): string {
    if (history.length === 0) return '';

    const headers = ['ID', 'Date', 'Titre', 'Total', 'Détails'];
    const rows = history.map(entry => {
      const date = new Date(entry.timestamp).toLocaleString();
      const detailsStr = entry.details
        .map(d => `${d.label}: ${d.value}`)
        .join(' | ');

      return [
        entry.id,
        `"${date}"`,
        `"${entry.title || 'Sans titre'}"`,
        entry.totalValue,
        `"${detailsStr}"`
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  },

  generateHTMLForPDF(history: HistoryEntry[]): string {
    if (history.length === 0) return '';

    const formatDate = (timestamp: number) => {
      const date = new Date(timestamp);
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
      const formatted = date.toLocaleDateString('fr-FR', options);
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    };

    const rows = history.map(entry => {
      const fullDate = formatDate(entry.timestamp);
      const time = new Date(entry.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const details = entry.details.map(d => `<li><strong>${d.label}:</strong> ${d.value}</li>`).join('');
      return `
        <tr>
          <td><strong>${entry.title || 'Sans titre'}</strong><br/><span style="color: #64748b; font-size: 11px;">${fullDate} à ${time}</span></td>
          <td style="text-align: center; font-weight: bold; font-size: 16px;">${entry.totalValue}</td>
          <td><ul style="margin: 0; padding-left: 15px;">${details}</ul></td>
        </tr>
      `;
    }).join('');

    return `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', 'Arial', sans-serif; padding: 20px; color: #333; }
            h1 { color: #1e293b; text-align: center; margin-bottom: 5px; }
            .subtitle { text-align: center; color: #64748b; font-size: 14px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th { background-color: #f1f5f9; color: #475569; text-transform: uppercase; font-size: 11px; padding: 10px; border: 1px solid #e2e8f0; }
            td { padding: 10px; border: 1px solid #e2e8f0; vertical-align: top; font-size: 13px; }
            .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
          </style>
        </head>
        <body>
          <h1>Isan'ny mpanatrika</h1>
          <div class="subtitle">Rapport généré le ${formatDate(Date.now())}</div>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Session & Date</th>
                <th style="width: 80px;">Total</th>
                <th>Détails des compteurs</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <div class="footer">Fanisana 2.0 - Gestion des présences</div>
        </body>
      </html>
    `;
  },

  async getStats() {
    try {
      const history = await this.getHistory();
      const totalSessions = history.length;
      const allCounts = history.map(h => h.totalValue);
      const sumTotal = allCounts.reduce((a, b) => a + b, 0);
      const maxCount = allCounts.length > 0 ? Math.max(...allCounts) : 0;
      const avgCount = totalSessions > 0 ? Math.round(sumTotal / totalSessions) : 0;

      // Data for charts (last 7 sessions)
      const recentSessions = [...history].reverse().slice(-7);
      const chartData = {
        labels: recentSessions.map(s => new Date(s.timestamp).toLocaleDateString([], { day: '2-digit', month: '2-digit' })),
        data: recentSessions.map(s => s.totalValue),
      };

      const lastSessionTotal = history.length > 0 ? history[0].totalValue : 0;

      // Service Goal Data
      const serviceGoal = await this.getServiceGoal();
      const currentMonthHours = await this.getCurrentMonthTotalHours();

      return {
        totalSessions,
        sumTotal,
        maxCount,
        avgCount,
        chartData,
        lastSessionTotal,
        serviceGoal,
        currentMonthHours,
      };
    } catch (error) {
      console.error('Error calculating statistics:', error);
      return {
        totalSessions: 0,
        sumTotal: 0,
        maxCount: 0,
        avgCount: 0,
        chartData: { labels: [], data: [] },
      };
    }
  },

  // Fitoriana CRUD
  async getFitorianaHistory(): Promise<FitorianaEntry[]> {
    try {
      const data = await AsyncStorage.getItem(FITORIANA_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting fitoriana history:', error);
      return [];
    }
  },

  async saveFitorianaEntry(entry: FitorianaEntry): Promise<void> {
    try {
      const history = await this.getFitorianaHistory();
      const newHistory = [entry, ...history];
      await AsyncStorage.setItem(FITORIANA_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Error saving fitoriana entry:', error);
      throw error;
    }
  },

  async updateFitorianaEntry(updatedEntry: FitorianaEntry): Promise<void> {
    try {
      const history = await this.getFitorianaHistory();
      const newHistory = history.map(h => h.id === updatedEntry.id ? updatedEntry : h);
      await AsyncStorage.setItem(FITORIANA_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Error updating fitoriana entry:', error);
      throw error;
    }
  },

  async deleteFitorianaEntry(id: string): Promise<void> {
    try {
      const history = await this.getFitorianaHistory();
      const newHistory = history.filter(h => h.id !== id);
      await AsyncStorage.setItem(FITORIANA_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error('Error deleting fitoriana entry:', error);
      throw error;
    }
  },

  // Service Goal Management
  async getServiceGoal(): Promise<'mpanampy' | 'maharitra' | null> {
    try {
      const data = await AsyncStorage.getItem(SERVICE_GOAL_KEY);
      return data as 'mpanampy' | 'maharitra' | null;
    } catch (error) {
      console.error('Error getting service goal:', error);
      return null;
    }
  },

  async saveServiceGoal(goal: 'mpanampy' | 'maharitra' | null): Promise<void> {
    try {
      if (goal) {
        await AsyncStorage.setItem(SERVICE_GOAL_KEY, goal);
      } else {
        await AsyncStorage.removeItem(SERVICE_GOAL_KEY);
      }
    } catch (error) {
      console.error('Error saving service goal:', error);
    }
  },

  async getCurrentMonthTotalHours(): Promise<number> {
    try {
      const history = await this.getFitorianaHistory();
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const monthEntries = history.filter(entry => {
        const d = new Date(entry.timestamp);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      });

      return monthEntries.reduce((sum, entry) => sum + entry.ora, 0);
    } catch (error) {
      console.error('Error calculating current month hours:', error);
      return 0;
    }
  }
};
