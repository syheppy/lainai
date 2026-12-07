import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';

/**
 * 精准检测移动端软键盘真实可见状态：
 * 1. Android 原生 WindowInsetsCompat.Type.ime() 实时事件 ('creamy-ime-change')
 * 2. Capacitor Keyboard 插件事件 (keyboardWillShow / keyboardWillHide)
 * 3. window.visualViewport 真实视口收缩高度检测（解决按输入法「收起键」不触发 focusout 导致导航栏不恢复的 Bug）
 */
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      (window as unknown as { __CREAMY_IME_OPEN__?: boolean })
        .__CREAMY_IME_OPEN__
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let maxHeight = Math.max(
      window.innerHeight || 0,
      window.visualViewport?.height || 0
    );

    const onNativeIme = (e: Event) => {
      const visible = Boolean((e as CustomEvent<boolean>).detail);
      setOpen(visible);
    };

    const checkViewportResize = () => {
      const currentH =
        window.visualViewport?.height ?? window.innerHeight ?? maxHeight;
      if (currentH > maxHeight) {
        maxHeight = currentH;
      }
      // 软键盘弹起通常占去至少 120px 视口高度；一旦恢复至距全高 90px 以内立即判定软键盘已收起
      if (maxHeight - currentH > 120) {
        setOpen(true);
      } else if (maxHeight - currentH < 90) {
        setOpen(false);
      }
    };

    const onFocusOut = () => {
      window.setTimeout(() => {
        const currentH =
          window.visualViewport?.height ?? window.innerHeight ?? maxHeight;
        if (maxHeight - currentH < 100) {
          setOpen(false);
        }
      }, 40);
    };

    window.addEventListener('creamy-ime-change', onNativeIme);
    window.addEventListener('resize', checkViewportResize, { passive: true });
    window.visualViewport?.addEventListener('resize', checkViewportResize, {
      passive: true,
    });
    document.addEventListener('focusout', onFocusOut, { passive: true });

    const cleanupHandles: Array<{ remove: () => Promise<void> }> = [];
    if (Capacitor.isNativePlatform()) {
      Keyboard.addListener('keyboardWillShow', () => setOpen(true))
        .then((h) => cleanupHandles.push(h))
        .catch(() => {});
      Keyboard.addListener('keyboardDidShow', () => setOpen(true))
        .then((h) => cleanupHandles.push(h))
        .catch(() => {});
      Keyboard.addListener('keyboardWillHide', () => setOpen(false))
        .then((h) => cleanupHandles.push(h))
        .catch(() => {});
      Keyboard.addListener('keyboardDidHide', () => setOpen(false))
        .then((h) => cleanupHandles.push(h))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('creamy-ime-change', onNativeIme);
      window.removeEventListener('resize', checkViewportResize);
      window.visualViewport?.removeEventListener('resize', checkViewportResize);
      document.removeEventListener('focusout', onFocusOut);
      for (const h of cleanupHandles) {
        void h.remove().catch(() => {});
      }
    };
  }, []);

  return open;
}
