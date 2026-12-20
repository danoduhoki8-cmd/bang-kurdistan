import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import { ADHAN_TONES, type AdhanToneId } from './adhanAudio';
import { TRANSLATIONS } from './i18n';
import {
  buildUpcomingPrayerNotifications,
  getAdhanChannelId,
  getAdhanSoundFile,
  type BuildPrayerNotificationsParams,
} from './notificationSchedule';

export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

const TEST_NOTIFICATION_ID = 9999;

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

let channelsInitialized = false;

export async function ensureNotificationChannels(): Promise<void> {
  if (!isNativeApp() || channelsInitialized) return;
  if (Capacitor.getPlatform() !== 'android') {
    channelsInitialized = true;
    return;
  }

  for (const tone of ADHAN_TONES) {
    try {
      await LocalNotifications.createChannel({
        id: getAdhanChannelId(tone.id),
        name: `Adhan — ${TRANSLATIONS.badini.adhanTones[tone.id].name}`,
        description: TRANSLATIONS.badini.adhanTones[tone.id].note,
        importance: 5,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#0F766E',
        sound: getAdhanSoundFile(tone.id),
      });
    } catch {
      // Ignore channel creation failures on older platforms
    }
  }

  channelsInitialized = true;
}

export async function checkNotificationPermission(): Promise<NotificationPermissionState> {
  if (isNativeApp()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      if (status.display === 'granted') return 'granted';
      if (status.display === 'denied') return 'denied';
      return 'default';
    } catch {
      return 'unsupported';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (isNativeApp()) {
    try {
      const status = await LocalNotifications.requestPermissions();
      await ensureNotificationChannels();
      if (status.display === 'granted') return 'granted';
      if (status.display === 'denied') return 'denied';
      return 'default';
    } catch {
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * Cancels previously scheduled prayer alarms and registers the next 7 days of exact offline Android alarms.
 */
export async function syncNativePrayerNotifications(
  params: BuildPrayerNotificationsParams
): Promise<number> {
  if (!isNativeApp()) return 0;

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return 0;

    await ensureNotificationChannels();

    const pending = await LocalNotifications.getPending();
    const prayerNotificationsToCancel = pending.notifications.filter(
      (n) => n.id !== TEST_NOTIFICATION_ID
    );
    if (prayerNotificationsToCancel.length > 0) {
      await LocalNotifications.cancel({
        notifications: prayerNotificationsToCancel.map((n) => ({ id: n.id })),
      });
    }

    const items = buildUpcomingPrayerNotifications({
      ...params,
      daysAhead: params.daysAhead ?? 7,
    });
    if (items.length === 0) return 0;

    const notifications: LocalNotificationSchema[] = items.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      channelId: item.channelId,
      sound: item.soundFile,
      extra: item.extra,
      autoCancel: true,
      schedule: {
        at: item.triggerAt,
        allowWhileIdle: true,
      },
    }));

    await LocalNotifications.schedule({ notifications });
    return notifications.length;
  } catch {
    return 0;
  }
}

/**
 * Schedules a 5-second background test alarm so users can verify sound while the app is closed.
 */
export async function scheduleNativeTestNotification(
  toneId: AdhanToneId,
  title: string,
  body: string
): Promise<boolean> {
  if (!isNativeApp()) return false;

  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') return false;

    await ensureNotificationChannels();

    await LocalNotifications.cancel({ notifications: [{ id: TEST_NOTIFICATION_ID }] });

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title,
          body,
          channelId: getAdhanChannelId(toneId),
          sound: getAdhanSoundFile(toneId),
          autoCancel: true,
          schedule: {
            at: new Date(Date.now() + 5000),
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}
