// Copyright 2026 Zozimus Technologies
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Vibration,
  StatusBar,
  Animated,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
  CameraPermissionStatus,
} from 'react-native-vision-camera';
import {useFocusEffect} from '@react-navigation/native';
import {Colors} from '../theme/colors';
import ResultCard from '../components/ResultCard';
import {addScan} from '../utils/storage';

export default function ScanScreen() {
  const [permission, setPermission] = useState<CameraPermissionStatus>('not-determined');
  const [isActive, setIsActive] = useState(false);
  const [torch, setTorch] = useState<'on' | 'off'>('off');
  const [result, setResult] = useState<{value: string; isUrl: boolean} | null>(null);
  const [scanning, setScanning] = useState(true);

  const device = useCameraDevice('back');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Request camera permission on mount
  useEffect(() => {
    (async () => {
      const current = await Camera.getCameraPermissionStatus();
      if (current === 'granted') {
        setPermission('granted');
      } else {
        const requested = await Camera.requestCameraPermission();
        setPermission(requested);
      }
    })();
  }, []);

  // Activate / deactivate camera when screen gains / loses focus
  useFocusEffect(
    useCallback(() => {
      setIsActive(true);
      setScanning(true);
      setResult(null);
      setTorch('off');
      return () => {
        setIsActive(false);
        setTorch('off');
      };
    }, []),
  );

  const showResult = useCallback(
    (value: string) => {
      const isUrl = (() => {
        try {
          const u = new URL(value);
          return u.protocol === 'http:' || u.protocol === 'https:';
        } catch {
          return false;
        }
      })();
      setResult({value, isUrl});
      setScanning(false);

      // Vibrate on scan
      try { Vibration.vibrate(60); } catch (_) {}

      // Animate result card in
      Animated.spring(fadeAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }).start();

      addScan(value).catch(() => {});
    },
    [fadeAnim],
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'code-128', 'code-39', 'pdf-417', 'aztec', 'data-matrix'],
    onCodeScanned: codes => {
      if (!scanning || codes.length === 0) {
        return;
      }
      const first = codes[0];
      if (first.value) {
        showResult(first.value);
      }
    },
  });

  function handleDismiss() {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setResult(null);
      setScanning(true);
    });
  }

  // --- Permission denied state ---
  if (permission === 'denied') {
    return (
      <View style={styles.centered}>
        <Text style={styles.permTitle}>Camera Access Required</Text>
        <Text style={styles.permBody}>
          Please grant camera permission in your device settings to scan QR codes.
        </Text>
        <TouchableOpacity
          style={styles.permBtn}
          onPress={() => Camera.requestCameraPermission()}>
          <Text style={styles.permBtnText}>Open Settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- No device / not yet granted ---
  if (!device || permission === 'not-determined') {
    return (
      <View style={styles.centered}>
        <Text style={styles.permTitle}>Initialising camera…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      {/* Full-screen camera */}
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive && !result}
        codeScanner={codeScanner}
        torch={torch}
        enableZoomGesture
      />

      {/* Dark overlay with cut-out frame */}
      <View style={styles.overlay} pointerEvents="none">
        {/* Top bar */}
        <View style={styles.overlayTop} />
        {/* Middle row */}
        <View style={styles.overlayMiddle}>
          <View style={styles.overlaySide} />
          <View style={styles.frame}>
            {/* Corner decorators */}
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <View style={styles.overlaySide} />
        </View>
        {/* Bottom bar */}
        <View style={styles.overlayBottom} />
      </View>

      {/* Header */}
      <View style={styles.header} pointerEvents="none">
        <Text style={styles.headerTitle}>Scan QR Code</Text>
        <Text style={styles.headerSub}>Point your camera at a QR code</Text>
      </View>

      {/* Torch toggle */}
      <TouchableOpacity
        style={styles.torchBtn}
        onPress={() => setTorch(t => (t === 'off' ? 'on' : 'off'))}
        activeOpacity={0.8}>
        <Text style={styles.torchIcon}>{torch === 'on' ? '💡' : '🔦'}</Text>
        <Text style={styles.torchLabel}>
          {torch === 'on' ? 'Flash On' : 'Flash Off'}
        </Text>
      </TouchableOpacity>

      {/* Result card */}
      {result && (
        <Animated.View
          style={[styles.resultWrapper, {opacity: fadeAnim, transform: [{translateY: fadeAnim.interpolate({inputRange: [0, 1], outputRange: [40, 0]})}]}]}>
          <ResultCard
            value={result.value}
            isUrl={result.isUrl}
            onDismiss={handleDismiss}
          />
          <TouchableOpacity style={styles.scanAgainBtn} onPress={handleDismiss}>
            <Text style={styles.scanAgainText}>Scan Another</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Zozimus branding */}
      <View style={styles.footer} pointerEvents="none">
        <Text style={styles.footerText}>© 2026 Zozimus Technologies</Text>
      </View>
    </View>
  );
}

const FRAME_SIZE = 240;
const CORNER_SIZE = 24;
const CORNER_WIDTH = 4;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 32,
  },
  permTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
  },
  permBody: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  permBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },
  permBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  // Overlay cutout
  overlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'column',
  },
  overlayTop: {
    flex: 1,
    backgroundColor: Colors.overlayDark,
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: Colors.overlayDark,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    backgroundColor: 'transparent',
  },
  overlayBottom: {
    flex: 2,
    backgroundColor: Colors.overlayDark,
  },
  // Corner decorators
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: Colors.scanFrame,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderBottomRightRadius: 4,
  },
  // Header
  header: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  // Torch button
  torchBtn: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  torchIcon: {
    fontSize: 24,
  },
  torchLabel: {
    color: Colors.white,
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  // Result overlay
  resultWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 24,
    paddingTop: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  scanAgainBtn: {
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  scanAgainText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
  },
});
