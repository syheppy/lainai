import React, { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import {
  getKeepAliveStatus,
  isKeepAliveEnabled,
  isNativeApp,
  requestBatteryWhitelist,
  setKeepAliveEnabled,
  startKeepAlive,
  stopKeepAlive,
} from '../utils/nativeBridge';
import { getAuthToken, getServerBaseUrl } from '../utils/cloudSync';

interface Props {
  myRole: 'A' | 'B';
}

/** 仅在原生 App 内显示：后台保持连接开关 + 电池白名单引导 */
export const BackgroundKeepAliveRow: React.FC<Props> = ({ myRole }) => {
  const [enabled, setEnabled] = useState(isKeepAliveEnabled());
  const [whitelisted, setWhitelisted] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isNativeApp()) return;
    void getKeepAliveStatus().then((s) => {
      if (s) setWhitelisted(s.batteryWhitelisted);
    });
  }, [enabled]);

  if (!isNativeApp()) return null;

  const toggle = async () => {
    const next = !enabled;
    setEnabled(next);
    setKeepAliveEnabled(next);
    if (next) {
      await startKeepAlive(getServerBaseUrl(), getAuthToken(), myRole);
    } else {
      await stopKeepAlive();
    }
  };

  return (
    <div className="pt-2 px-1 space-y-1.5 text-[0.6875rem] text-[#9A7880]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1">
          <BellRing className="w-3.5 h-3.5 text-[#FF8A9E]" />
          <span>后台自动保活（回 App 自动隐藏通知栏占位）</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={toggle}
          className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer shrink-0 ${
            enabled ? 'bg-[#FF8A9E]' : 'bg-[#E5D8D6]'
          }`}
        >
          <span
            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
              enabled ? 'left-[18px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>
      {enabled && whitelisted === false && (
        <button
          type="button"
          onClick={() => void requestBatteryWhitelist()}
          className="text-[#9E3E51] underline underline-offset-2 cursor-pointer"
        >
          建议允许「忽略电池优化」，避免系统在后台把连接杀掉
        </button>
      )}
    </div>
  );
};
