import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#BAE0FA] bg-[#F4FAFF] px-3 py-2 font-display text-xs font-bold text-[#2563EB] transition-colors hover:bg-[#E0F2FE]"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>ホーム画面に追加</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#BAE0FA] bg-[#F4FAFF] px-3 py-1.5 md:py-2 font-display text-[11px] md:text-xs font-bold text-[#2563EB] transition-colors hover:bg-[#E0F2FE]"
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
          <span>ホーム画面にペンギンアイコンを追加</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B3252]/45 p-4 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div
              className="animate-gentle-pop w-full max-w-sm rounded-2xl border-2 border-[#B8DCF8] bg-white p-5 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 id="ios-install-title" className="font-display text-base font-bold text-[#1B3252]">
                  iPhone / iPad のホーム画面に追加
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B6584] hover:bg-[#EAF7FF]"
                  aria-label="とじる"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#CBE4F9] bg-[#F4FAFF] p-3">
                <img
                  src={`${import.meta.env.BASE_URL}apple-touch-icon.png`}
                  alt="ペンギンアイコン"
                  className="h-12 w-12 rounded-xl shadow-sm"
                />
                <div className="text-xs leading-relaxed text-[#1B3252]">
                  <p className="font-display font-bold">道づくりパズル</p>
                  <p className="text-[#4B6584]">かわいいペンギンのアイコンで遊べます</p>
                </div>
              </div>

              <ol className="space-y-2 text-xs sm:text-sm leading-relaxed text-[#1B3252]">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B82F6] font-display text-xs font-bold text-white">
                    1
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    <span>Safari の</span>
                    <Share className="inline h-4 w-4 text-[#2563EB]" />
                    <strong>共有ボタン</strong>
                    <span>をタップします。</span>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF5A7A] font-display text-xs font-bold text-white">
                    2
                  </span>
                  <span>
                    下へスクロールして <strong>「ホーム画面に追加」</strong> を選びます。
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-[#FF5A7A] py-2 font-display text-xs font-bold text-white hover:bg-[#E84365]"
              >
                わかった！
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
