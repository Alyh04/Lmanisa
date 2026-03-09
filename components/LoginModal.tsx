import { BlurView } from 'expo-blur';
import {
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    X
} from 'lucide-react-native';
import { MotiView } from 'moti';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { WebView } from 'react-native-webview';
import { ThemedText } from './themed-text';

interface LoginModalProps {
    visible: boolean;
    onClose: () => void;
    url: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({ visible, onClose, url }) => {
    const [progress, setProgress] = useState(0);
    const [canGoBack, setCanGoBack] = useState(false);
    const [canGoForward, setCanGoForward] = useState(false);
    const webViewRef = useRef<WebView>(null);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header Navigation */}
                <BlurView intensity={80} tint="dark" style={styles.header}>
                    <View style={styles.navGroup}>
                        <TouchableOpacity
                            onPress={() => webViewRef.current?.goBack()}
                            disabled={!canGoBack}
                            style={[styles.navBtn, !canGoBack && styles.disabled]}
                        >
                            <ChevronLeft color="#fff" size={24} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => webViewRef.current?.goForward()}
                            disabled={!canGoForward}
                            style={[styles.navBtn, !canGoForward && styles.disabled]}
                        >
                            <ChevronRight color="#fff" size={24} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => webViewRef.current?.reload()}
                            style={styles.navBtn}
                        >
                            <RotateCcw color="#fff" size={20} />
                        </TouchableOpacity>
                    </View>

                    <ThemedText style={styles.title}>Connexion</ThemedText>

                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <X color="#fff" size={24} />
                    </TouchableOpacity>
                </BlurView>

                {/* Progress Bar */}
                {progress < 1 && (
                    <MotiView
                        from={{ width: '0%' }}
                        animate={{ width: `${progress * 100}%` }}
                        style={styles.progressBar}
                    />
                )}

                <WebView
                    ref={webViewRef}
                    source={{ uri: url }}
                    onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
                    onNavigationStateChange={(navState) => {
                        setCanGoBack(navState.canGoBack);
                        setCanGoForward(navState.canGoForward);
                    }}
                    startInLoadingState={true}
                    renderLoading={() => (
                        <View style={styles.loader}>
                            <ActivityIndicator size="large" color="#3b82f6" />
                        </View>
                    )}
                    style={styles.webview}
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    navGroup: {
        flexDirection: 'row',
        gap: 12,
    },
    navBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabled: {
        opacity: 0.3,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressBar: {
        height: 3,
        backgroundColor: '#3b82f6',
        position: 'absolute',
        top: 60, // Adjust based on header height
        zIndex: 10,
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    loader: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
