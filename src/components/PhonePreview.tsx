import { useState } from 'react';
import { Wifi, WifiOff, Battery, Signal, RotateCw, ShieldCheck } from 'lucide-react';
import type { ApkConfig } from '../types/apkConfig';

interface PhonePreviewProps {
  config: ApkConfig;
}

type PreviewScreen = 'app' | 'splash' | 'offline';

function getDomainLabel(url: string): string {
  try {
    const withProto = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    return new URL(withProto).hostname || 'example.com';
  } catch {
    return 'example.com';
  }
}

export default function PhonePreview({ config }: PhonePreviewProps) {
  const [screen, setScreen] = useState<PreviewScreen>('app');
  const [reloading, setReloading] = useState(false);

  const isLightStatus = config.statusBarStyle === 'light';
  const domain = getDomainLabel(config.websiteUrl);
  const initialLetter = (config.appName.trim() || 'অ')[0];

  const handleReplay = () => {
    setReloading(true);
    setScreen('splash');
    window.setTimeout(() => {
      setScreen('app');
      setReloading(false);
    }, 850);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Screen switcher */}
      <div className="w-full max-w-[304px] flex items-center justify-between gap-2 mb-4">
        <div
          role="tablist"
          aria-label="প্রিভিউ স্ক্রিন নির্বাচন"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {(
            [
              { id: 'app', label: 'অ্যাপ' },
              { id: 'splash', label: 'স্প্ল্যাশ' },
              { id: 'offline', label: 'অফলাইন' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={screen === item.id}
              onClick={() => setScreen(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleReplay}
          title="স্প্ল্যাশ থেকে আবার দেখুন"
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          aria-label="অ্যাপ পুনরায় চালু প্রিভিউ"
        >
          <RotateCw className={`w-4 h-4 ${reloading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Android Device Frame */}
      <div
        className={`relative bg-slate-900 rounded-[2.25rem] p-2.5 shadow-xl transition-all duration-200 ${
          config.orientation === 'landscape' ? 'w-full max-w-[440px]' : 'w-[292px]'
        }`}
      >
        {/* Inner Screen */}
        <div
          className={`relative w-full overflow-hidden rounded-[1.7rem] flex flex-col justify-between transition-all duration-200 ${
            config.orientation === 'landscape' ? 'h-[248px]' : 'h-[540px]'
          }`}
          style={{ backgroundColor: config.backgroundColor }}
        >
          {/* Android Status Bar (hidden when fullscreen enabled) */}
          {!config.fullscreen && (
            <div
              className="flex items-center justify-between px-5 py-2 text-[11px] font-medium shrink-0 select-none"
              style={{
                backgroundColor: screen === 'splash' ? config.backgroundColor : config.themeColor,
                color: isLightStatus ? '#FFFFFF' : '#0F172A',
              }}
            >
              <span className="font-mono tabular-nums">12:30</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5" />
                {screen === 'offline' ? (
                  <WifiOff className="w-3.5 h-3.5" />
                ) : (
                  <Wifi className="w-3.5 h-3.5" />
                )}
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>
          )}

          {/* Main Screen Body */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {screen === 'splash' ? (
              <div
                className="flex-1 flex flex-col items-center justify-center px-6 text-center"
                style={{ backgroundColor: config.backgroundColor }}
              >
                <div
                  className="w-18 h-18 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-4"
                  style={{ backgroundColor: config.themeColor }}
                >
                  {initialLetter}
                </div>
                <p className="text-lg font-semibold text-white tracking-tight">
                  {config.appName.trim() || 'আমার অ্যান্ড্রয়েড অ্যাপ'}
                </p>
                <p className="mt-1.5 text-xs text-slate-400 font-mono">
                  {config.packageId || 'com.company.myapp'}
                </p>
              </div>
            ) : screen === 'offline' ? (
              <div
                className="flex-1 flex flex-col items-center justify-center px-6 text-center"
                style={{ backgroundColor: config.backgroundColor }}
              >
                <WifiOff className="w-10 h-10 text-slate-400 mb-3" />
                <h3 className="text-base font-semibold text-white mb-2">
                  সংযোগ পাওয়া যায়নি
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-5 max-w-[210px]">
                  {config.offlineFallbackMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setScreen('app')}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: config.themeColor }}
                >
                  আবার চেষ্টা করুন
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col bg-white text-slate-900">
                {/* Native App Top Header (NO browser URL bar!) */}
                <div
                  className="px-4 py-3.5 flex items-center justify-between text-white shrink-0"
                  style={{ backgroundColor: config.themeColor }}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isLightStatus ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {config.appName.trim() || 'আমার অ্যান্ড্রয়েড অ্যাপ'}
                    </p>
                  </div>
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 ${
                      isLightStatus ? 'text-white/90' : 'text-slate-900/80'
                    }`}
                  />
                </div>

                {/* App Content Simulation */}
                <div className="flex-1 p-4 flex flex-col gap-3.5 overflow-hidden bg-slate-50">
                  <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      {config.mode === 'remote' ? 'ওয়েবভিউ সোর্স' : 'লোকাল বান্ডেল'}
                    </p>
                    <p className="text-xs font-mono text-slate-900 truncate">
                      {config.mode === 'remote' ? domain : 'assets/public/index.html'}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                      কোনো ব্রাউজার অ্যাড্রেস বার বা ট্যাব ছাড়াই ফুল-স্ক্রিন অ্যাপ হিসেবে চালু হবে।
                    </p>
                  </div>

                  {/* Mock structural lines representing real app page */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white rounded-lg p-3 border border-slate-200/80">
                      <div
                        className="h-2 w-12 rounded-full mb-2"
                        style={{ backgroundColor: config.themeColor }}
                      />
                      <div className="h-2 w-full bg-slate-200 rounded mb-1.5" />
                      <div className="h-2 w-2/3 bg-slate-100 rounded" />
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200/80">
                      <div className="h-2 w-10 rounded-full bg-slate-300 mb-2" />
                      <div className="h-2 w-full bg-slate-200 rounded mb-1.5" />
                      <div className="h-2 w-1/2 bg-slate-100 rounded" />
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex-1 flex flex-col justify-center gap-2">
                    <div className="h-2.5 w-3/4 bg-slate-200 rounded" />
                    <div className="h-2 w-full bg-slate-100 rounded" />
                    <div className="h-2 w-5/6 bg-slate-100 rounded" />
                    <div className="h-2 w-2/3 bg-slate-100 rounded" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Android Gesture Bar */}
          {!config.fullscreen && (
            <div
              className="py-2 flex items-center justify-center shrink-0"
              style={{
                backgroundColor: screen === 'app' ? '#F8FAFC' : config.backgroundColor,
              }}
            >
              <div
                className={`w-24 h-1 rounded-full ${
                  screen === 'app' ? 'bg-slate-400' : 'bg-white/40'
                }`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Unboxed metadata caption below device */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <span>{config.orientation === 'portrait' ? 'পোর্ট্রেট' : config.orientation === 'landscape' ? 'ল্যান্ডস্কেপ' : 'অটো রোটেট'}</span>
        <span aria-hidden="true">·</span>
        <span>{config.mode === 'remote' ? 'অনলাইন ওয়েবভিউ' : 'অফলাইন বান্ডেল'}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">v{config.versionName}</span>
      </div>
    </div>
  );
}
