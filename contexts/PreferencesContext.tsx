import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

export type ThemeType = 'light' | 'dark' | 'system';
export type LanguageType = 'fr' | 'en' | 'mg';

interface PreferencesContextType {
    theme: 'light' | 'dark';
    themePreference: ThemeType;
    setThemePreference: (theme: ThemeType) => void;
    language: LanguageType;
    setLanguage: (lang: LanguageType) => void;
}

const PreferencesContext = createContext<PreferencesContextType | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
    const systemTheme = useSystemColorScheme() ?? 'light';
    const [themePreference, setThemePreferenceState] = useState<ThemeType>('system');
    const [language, setLanguageState] = useState<LanguageType>('fr');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem('app-preferences').then((prefs) => {
            if (prefs) {
                try {
                    const { theme, language } = JSON.parse(prefs);
                    if (theme) setThemePreferenceState(theme);
                    if (language) setLanguageState(language);
                } catch (e) {
                    console.error(e);
                }
            }
            setIsLoaded(true);
        });
    }, []);

    const setThemePreference = (theme: ThemeType) => {
        setThemePreferenceState(theme);
        AsyncStorage.setItem('app-preferences', JSON.stringify({ theme, language }));
    };

    const setLanguage = (lang: LanguageType) => {
        setLanguageState(lang);
        AsyncStorage.setItem('app-preferences', JSON.stringify({ theme: themePreference, language: lang }));
    };

    if (!isLoaded) return null;

    const actualTheme = themePreference === 'system' ? systemTheme : themePreference;

    return (
        <PreferencesContext.Provider
            value={{
                theme: actualTheme,
                themePreference,
                setThemePreference,
                language,
                setLanguage,
            }}
        >
            {children}
        </PreferencesContext.Provider>
    );
}

export function usePreferences() {
    const context = useContext(PreferencesContext);
    if (!context) {
        throw new Error('usePreferences must be used within a PreferencesProvider');
    }
    return context;
}
