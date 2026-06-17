// Copyright 2026 Zozimus Technologies
import React, {useCallback, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {useFocusEffect} from '@react-navigation/native';
import {
  ScanRecord,
  loadHistory,
  deleteScan,
  clearHistory,
  formatTimestamp,
} from '../utils/storage';
import {Colors} from '../theme/colors';

export default function HistoryScreen() {
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    const data = await loadHistory();
    setHistory(data);
  }, []);

  // Reload every time screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory]),
  );

  async function handleRefresh() {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  }

  function handleCopy(record: ScanRecord) {
    Clipboard.setString(record.value);
    setCopiedId(record.id);
    setTimeout(() => setCopiedId(prev => (prev === record.id ? null : prev)), 1500);
  }

  function handleDelete(id: string) {
    Alert.alert('Delete Scan', 'Remove this entry from history?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = await deleteScan(id);
          setHistory(updated);
        },
      },
    ]);
  }

  function handleClearAll() {
    if (history.length === 0) {
      return;
    }
    Alert.alert('Clear All', 'Delete all scan history?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  }

  function handleOpen(url: string) {
    Linking.openURL(url).catch(() => {});
  }

  function renderItem({item}: {item: ScanRecord}) {
    const isCopied = copiedId === item.id;
    return (
      <View style={styles.item}>
        <View style={styles.itemBody}>
          <Text style={styles.itemValue} numberOfLines={2}>
            {item.value}
          </Text>
          <Text style={styles.itemTime}>{formatTimestamp(item.timestamp)}</Text>
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity
            style={[styles.iconBtn, isCopied && styles.iconBtnActive]}
            onPress={() => handleCopy(item)}
            hitSlop={6}>
            <Text style={styles.iconBtnText}>{isCopied ? '✓' : '⎘'}</Text>
          </TouchableOpacity>

          {item.isUrl && (
            <TouchableOpacity
              style={[styles.iconBtn, styles.iconBtnBlue]}
              onPress={() => handleOpen(item.value)}
              hitSlop={6}>
              <Text style={[styles.iconBtnText, {color: Colors.white}]}>↗</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.iconBtn, styles.iconBtnRed]}
            onPress={() => handleDelete(item.id)}
            hitSlop={6}>
            <Text style={[styles.iconBtnText, {color: Colors.white}]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header row */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan History</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} hitSlop={8}>
            <Text style={styles.clearAll}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No scans yet</Text>
          <Text style={styles.emptyBody}>
            Scanned QR codes will appear here automatically.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.primary}
            />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 Zozimus Technologies</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  clearAll: {
    fontSize: 14,
    color: Colors.danger,
    fontWeight: '500',
  },
  list: {
    padding: 16,
    paddingBottom: 60,
  },
  item: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemBody: {
    flex: 1,
    marginRight: 10,
  },
  itemValue: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 4,
  },
  itemTime: {
    fontSize: 11,
    color: Colors.textLight,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.copyBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: {
    backgroundColor: Colors.success,
  },
  iconBtnBlue: {
    backgroundColor: Colors.primary,
  },
  iconBtnRed: {
    backgroundColor: Colors.danger,
  },
  iconBtnText: {
    fontSize: 15,
    color: Colors.textPrimary,
  },
  separator: {
    height: 10,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 52,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 12,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 11,
    color: Colors.textLight,
  },
});
