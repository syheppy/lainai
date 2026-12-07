import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { isKeepAliveActive } from './nativeBridge';

let channelCreated = false;
let permissionRequested = false;

export function isCapacitorEnv(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    Capacitor.isNativePlatform() ||
      (window as any).Capacitor?.isNativePlatform?.() ||
      window.location.protocol === 'capacitor:'
  );
}

export async function initAppNotifications(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const isCap = isCapacitorEnv();

  try {
    if (isCap) {
      if (!permissionRequested) {
        permissionRequested = true;
        const check = await LocalNotifications.checkPermissions();
        if (check.display !== 'granted') {
          await LocalNotifications.requestPermissions();
        }
      }

      if (!channelCreated) {
        channelCreated = true;
        await LocalNotifications.createChannel({
          id: 'creamy_love_messages',
          name: '方糖小馆与伴侣消息',
          description: '伴侣来信、小鱼回信与甜蜜互动提醒',
          importance: 5, // High priority (heads-up banner, vibration, sound)
          visibility: 1, // Public on lock screen
          vibration: true,
          lights: true,
          lightColor: '#FF7B92',
        });
      }
      return true;
    } else if ('Notification' in window) {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission === 'default' && !permissionRequested) {
        permissionRequested = true;
        try {
          const res = await Notification.requestPermission();
          return res === 'granted';
        } catch {
          return false;
        }
      }
    }
  } catch (err) {
    console.warn('[Notifications] Failed to initialize notifications:', err);
  }
  return false;
}

export async function requestNotificationPermissionOnGesture(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (isCapacitorEnv()) {
    return initAppNotifications();
  }
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const res = await Notification.requestPermission();
    return res === 'granted';
  } catch {
    return false;
  }
}

export async function sendAppNotification(options: {
  title: string;
  body: string;
  id?: number;
  tag?: string;
  extra?: Record<string, any>;
}): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const isCap = isCapacitorEnv();

  // 原生保活服务仅在 App 退后台时接管消息通知，避免重复弹出；前台跨页仍由本地通知提示
  if (
    isCap &&
    isKeepAliveActive() &&
    typeof document !== 'undefined' &&
    document.hidden
  ) {
    return false;
  }

  try {
    if (isCap) {
      const nid = options.id || Math.floor(Math.random() * 2000000000) + 1;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: nid,
            title: options.title,
            body: options.body,
            channelId: 'creamy_love_messages',
            schedule: { at: new Date(Date.now() + 20) },
            extra: options.extra || null,
          },
        ],
      });
      return true;
    } else if ('Notification' in window && Notification.permission === 'granted') {
      const notif = new Notification(options.title, {
        body: options.body,
        icon: '/favicon.png',
        tag: options.tag || `creamy-notice-${Date.now()}`,
      });
      notif.onclick = () => {
        try {
          window.focus();
          notif.close();
        } catch {
          // ignore
        }
      };
      return true;
    }
  } catch (err) {
    console.warn('[Notifications] sendAppNotification error:', err);
  }
  return false;
}
