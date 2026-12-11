import React from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  type AppUpdateInfo,
  recordAppError,
  trackAnalyticsEvent,
} from '../services/firebaseService';

interface AppUpdateModalProps {
  updateInfo: AppUpdateInfo | null;
  onDismiss: () => void;
}

export function AppUpdateModal({ updateInfo, onDismiss }: AppUpdateModalProps) {
  if (!updateInfo) {
    return null;
  }

  const handleUpdatePress = async () => {
    trackAnalyticsEvent('app_update_accepted', {
      platform: updateInfo.platform,
      latest_version: updateInfo.latestVersion,
      force_update: updateInfo.forceUpdate,
    });
    if (!updateInfo.storeUrl) {
      return;
    }
    try {
      await Linking.openURL(updateInfo.storeUrl);
    } catch (error) {
      if (error instanceof Error) {
        recordAppError(error, 'AppUpdateModal.openURL');
      }
    }
  };

  const handleDismiss = () => {
    if (updateInfo.forceUpdate) {
      return;
    }
    trackAnalyticsEvent('app_update_dismissed', {
      platform: updateInfo.platform,
      latest_version: updateInfo.latestVersion,
    });
    onDismiss();
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.versionBadge}>
            <Text style={styles.versionBadgeText}>
              v{updateInfo.currentVersion} → v{updateInfo.latestVersion}
            </Text>
          </View>

          <Text style={styles.title}>{updateInfo.title}</Text>
          <Text style={styles.message}>{updateInfo.message}</Text>

          <View style={styles.actions}>
            {!updateInfo.forceUpdate ? (
              <Pressable
                onPress={handleDismiss}
                accessibilityRole="button"
                accessibilityLabel="Later"
                style={({ pressed }) => [
                  styles.laterButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.laterText}>Later</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleUpdatePress}
              accessibilityRole="button"
              accessibilityLabel="Update Now"
              style={({ pressed }) => [
                styles.updateButton,
                updateInfo.forceUpdate && styles.updateButtonFull,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.updateText}>Update Now</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 24,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 8,
  },
  versionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  versionBadgeText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4B5563',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  laterButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterText: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '700',
  },
  updateButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 999,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateButtonFull: {
    flex: 1,
  },
  updateText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
});
