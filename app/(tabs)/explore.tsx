import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { usePreferences } from '@/contexts/PreferencesContext';

export default function TabTwoScreen() {
  const { theme, language, setLanguage } = usePreferences();
  const [isLoading, setIsLoading] = useState(true);

  const toggleLanguage = () => {
    setLanguage(language === 'fr' ? 'en' : language === 'en' ? 'mg' : 'fr');
  };

  const targetUrl = 'https://www.jw.org/mg';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc' }]}>
      <View style={styles.webviewContainer}>
        {isLoading && (
          <View style={[styles.loadingContainer, { backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc' }]}>
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        )}
        <WebView
          source={{ uri: targetUrl }}
          style={styles.webview}
          onLoadEnd={() => setIsLoading(false)}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsBackForwardNavigationGestures={true}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  appName: {
    fontWeight: '900',
    letterSpacing: -1,
  },
  prefButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128,128,128,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  prefText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  webviewContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
});
