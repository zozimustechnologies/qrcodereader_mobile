// Copyright 2026 Zozimus Technologies
import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Animated,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../theme/colors';

interface Props {
  value: string;
  isUrl: boolean;
  onDismiss?: () => void;
}

export default function ResultCard({value, isUrl, onDismiss}: Props) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    Clipboard.setString(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleOpen() {
    if (isUrl) {
      Linking.openURL(value).catch(() => {});
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>Result</Text>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} hitSlop={8}>
            <Text style={styles.dismiss}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.value} selectable>
        {value}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, styles.copyBtn]}
          onPress={handleCopy}
          activeOpacity={0.75}>
          <Text style={styles.copyBtnText}>
            {copied ? '✓ Copied' : '⎘ Copy'}
          </Text>
        </TouchableOpacity>

        {isUrl && (
          <TouchableOpacity
            style={[styles.btn, styles.openBtn]}
            onPress={handleOpen}
            activeOpacity={0.75}>
            <Text style={styles.openBtnText}>↗ Open URL</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  dismiss: {
    fontSize: 16,
    color: Colors.textSecondary,
    paddingHorizontal: 4,
  },
  value: {
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBtn: {
    backgroundColor: Colors.copyBg,
  },
  copyBtnText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
  },
  openBtn: {
    backgroundColor: Colors.primary,
  },
  openBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
});
