import { usePreferences } from '@/contexts/PreferencesContext';
export function useColorScheme() {
    try { return usePreferences().theme; } catch { return 'light'; }
}
