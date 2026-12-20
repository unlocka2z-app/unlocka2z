import type { AndroidPermissions, ApkConfig, OrientationMode } from '../types/apkConfig';
import { isValidPackageId, isValidWebsiteUrl } from '../utils/generators';

interface ConfigFormProps {
  config: ApkConfig;
  onChange: (next: ApkConfig) => void;
}

const THEME_PRESETS = [
  { color: '#059669', name: 'এমেরাল্ড' },
  { color: '#0F172A', name: 'স্লেট ডার্ক' },
  { color: '#2563EB', name: 'ব্লু' },
  { color: '#0D9488', name: 'টিল' },
  { color: '#DC2626', name: 'ক্রিমসন' },
  { color: '#D97706', name: 'অ্যাম্বার' },
];

const PERMISSION_ITEMS: Array<{
  key: keyof AndroidPermissions;
  title: string;
  desc: string;
}> = [
  { key: 'internet', title: 'ইন্টারনেট অ্যাক্সেস', desc: 'ওয়েবসাইট ও API লোড করার জন্য আবশ্যক' },
  { key: 'notifications', title: 'পুশ নোটিফিকেশন', desc: 'অ্যাপ নোটিফিকেশন পাঠানোর অনুমতি' },
  { key: 'vibrate', title: 'ভাইব্রেশন', desc: 'টাচ ও অ্যালার্ট ফিডব্যাক' },
  { key: 'camera', title: 'ক্যামেরা', desc: 'ছবি তোলা বা QR স্ক্যানের জন্য' },
  { key: 'location', title: 'লোকেশন (GPS)', desc: 'ম্যাপ ও লোকেশন ভিত্তিক সেবার জন্য' },
  { key: 'storage', title: 'ফাইল ও গ্যালারি', desc: 'ফাইল ডাউনলোড বা ছবি আপলোডের জন্য' },
  { key: 'audio', title: 'মাইক্রোফোন ও অডিও', desc: 'ভয়েস রেকর্ড বা কলের জন্য' },
];

export default function ConfigForm({ config, onChange }: ConfigFormProps) {
  const pkgValid = isValidPackageId(config.packageId);
  const urlValid = config.mode === 'bundled' || isValidWebsiteUrl(config.websiteUrl);

  const update = <K extends keyof ApkConfig>(key: K, value: ApkConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const togglePermission = (key: keyof AndroidPermissions) => {
    onChange({
      ...config,
      permissions: {
        ...config.permissions,
        [key]: !config.permissions[key],
      },
    });
  };

  return (
    <div className="divide-y divide-slate-200">
      {/* Section 1: Identity */}
      <section className="pb-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">১. অ্যাপের মৌলিক তথ্য</h2>
          <p className="text-sm text-slate-500 mt-1">
            ফোনের হোম স্ক্রিনে অ্যাপটি যে নাম ও প্যাকেজ আইডিতে ইনস্টল হবে।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="appName" className="block text-sm font-medium text-slate-800 mb-1.5">
              অ্যাপের নাম
            </label>
            <input
              id="appName"
              type="text"
              value={config.appName}
              onChange={(e) => update('appName', e.target.value)}
              placeholder="যেমন: আমার দোকান অ্যাপ"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="packageId" className="block text-sm font-medium text-slate-800 mb-1.5">
              প্যাকেজ আইডি (Package Name)
            </label>
            <input
              id="packageId"
              type="text"
              value={config.packageId}
              onChange={(e) => update('packageId', e.target.value)}
              placeholder="com.company.myapp"
              className={`w-full px-3.5 py-2.5 text-sm font-mono bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                pkgValid
                  ? 'border-slate-300 focus:border-emerald-600'
                  : 'border-red-400 focus:border-red-600'
              }`}
            />
            {!pkgValid ? (
              <p className="mt-1.5 text-xs text-red-600">
                ছোট হাতের ইংরেজি অক্ষর ও ডট ব্যবহার করুন (যেমন: com.myshop.app)
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Play Store-এ প্রতিটি অ্যাপের জন্য এটি ইউনিক হতে হয়।
              </p>
            )}
          </div>

          <div>
            <label htmlFor="versionName" className="block text-sm font-medium text-slate-800 mb-1.5">
              ভার্সন নম্বর
            </label>
            <input
              id="versionName"
              type="text"
              value={config.versionName}
              onChange={(e) => update('versionName', e.target.value)}
              placeholder="1.0.0"
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="versionCode" className="block text-sm font-medium text-slate-800 mb-1.5">
              ভার্সন কোড
            </label>
            <input
              id="versionCode"
              type="number"
              min={1}
              value={config.versionCode}
              onChange={(e) => update('versionCode', Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: App Mode & URL */}
      <section className="py-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">২. অ্যাপের সোর্স মোড</h2>
          <p className="text-sm text-slate-500 mt-1">
            লাইভ ওয়েবসাইট র‍্যাপ করবেন নাকি HTML/JS ফাইল সরাসরি APK-এর ভেতরে রাখবেন।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => update('mode', 'remote')}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              config.mode === 'remote'
                ? 'border-emerald-600 bg-emerald-50/50 text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <p className="text-sm font-semibold">রিমোট ওয়েবসাইট</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              আপনার লাইভ URL সরাসরি অ্যাপে খুলবে। সাইট আপডেট করলে নতুন APK বানাতে হয় না।
            </p>
          </button>

          <button
            type="button"
            onClick={() => update('mode', 'bundled')}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              config.mode === 'bundled'
                ? 'border-emerald-600 bg-emerald-50/50 text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <p className="text-sm font-semibold">অফলাইন বান্ডেল্ড (dist/)</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              সব ফাইল APK-এর ভেতরে থাকে—ইন্টারনেট ছাড়াই ওপেন হয় ও দ্রুত চলে।
            </p>
          </button>
        </div>

        {config.mode === 'remote' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="websiteUrl" className="block text-sm font-medium text-slate-800 mb-1.5">
                ওয়েবসাইট লিংক (URL)
              </label>
              <input
                id="websiteUrl"
                type="url"
                value={config.websiteUrl}
                onChange={(e) => update('websiteUrl', e.target.value)}
                placeholder="https://yourwebsite.com"
                className={`w-full px-3.5 py-2.5 text-sm font-mono bg-white border rounded-lg text-slate-900 focus:outline-none ${
                  urlValid
                    ? 'border-slate-300 focus:border-emerald-600'
                    : 'border-red-400 focus:border-red-600'
                }`}
              />
              {!urlValid && (
                <p className="mt-1.5 text-xs text-red-600">সঠিক ওয়েবসাইট লিংক দিন (যেমন: https://example.com)</p>
              )}
            </div>

            <div>
              <label htmlFor="offlineMsg" className="block text-sm font-medium text-slate-800 mb-1.5">
                ইন্টারনেট না থাকলে দেখানো বার্তা
              </label>
              <textarea
                id="offlineMsg"
                rows={2}
                value={config.offlineFallbackMessage}
                onChange={(e) => update('offlineFallbackMessage', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-emerald-600 focus:outline-none resize-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* Section 3: Native Appearance & Behavior */}
      <section className="py-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">৩. ডিজাইন ও নেটিভ আচরণ</h2>
          <p className="text-sm text-slate-500 mt-1">
            স্ট্যাটাস বারের রং, স্ক্রিন ওরিয়েন্টেশন এবং অ্যান্ড্রয়েড ব্যাক বাটন নিয়ন্ত্রণ।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">থিম / স্ট্যাটাস বার রং</label>
            <div className="flex flex-wrap items-center gap-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.color}
                  type="button"
                  onClick={() => update('themeColor', preset.color)}
                  title={preset.name}
                  aria-label={preset.name}
                  className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                    config.themeColor.toLowerCase() === preset.color.toLowerCase()
                      ? 'border-slate-900 scale-105'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset.color }}
                />
              ))}
              <input
                type="color"
                aria-label="কাস্টম থিম রং"
                value={config.themeColor}
                onChange={(e) => update('themeColor', e.target.value)}
                className="w-8 h-8 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">স্প্ল্যাশ ব্যাকগ্রাউন্ড রং</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="স্প্ল্যাশ ব্যাকগ্রাউন্ড রং"
                value={config.backgroundColor}
                onChange={(e) => update('backgroundColor', e.target.value)}
                className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5"
              />
              <span className="text-sm font-mono text-slate-700 uppercase">
                {config.backgroundColor}
              </span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">স্ট্যাটাস বার আইকন</span>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => update('statusBarStyle', 'light')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  config.statusBarStyle === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                সাদা আইকন
              </button>
              <button
                type="button"
                onClick={() => update('statusBarStyle', 'dark')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  config.statusBarStyle === 'dark'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                কালো আইকন
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">স্ক্রিন ওরিয়েন্টেশন</span>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'portrait', label: 'খাড়া' },
                  { id: 'landscape', label: 'আড়াআড়ি' },
                  { id: 'sensor', label: 'অটো' },
                ] as Array<{ id: OrientationMode; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update('orientation', item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    config.orientation === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                key: 'hardwareBackExitConfirm',
                title: 'ডাবল ব্যাক দিয়ে অ্যাপ বন্ধ',
                desc: 'ভুল করে ব্যাক চাপলে অ্যাপ হঠাৎ বন্ধ হবে না',
              },
              {
                key: 'disableZoom',
                title: 'পিঞ্চ জুম বন্ধ রাখুন',
                desc: 'নেটিভ অ্যাপের মতো স্থির ভিউপোর্ট বজায় রাখবে',
              },
              {
                key: 'fullscreen',
                title: 'ফুল-স্ক্রিন ইমারসিভ মোড',
                desc: 'স্ট্যাটাস বার ও নেভিগেশন বার লুকিয়ে রাখবে',
              },
              {
                key: 'keepScreenOn',
                title: 'স্ক্রিন অন রাখুন',
                desc: 'অ্যাপ চালু থাকলে ফোনের স্ক্রিন বন্ধ হবে না',
              },
              {
                key: 'allowCleartext',
                title: 'HTTP লিংক অনুমতি',
                desc: 'শুধু http:// (SSL ছাড়া) সাইটের জন্য চালু করুন',
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={config[item.key]}
                onChange={(e) => update(item.key, e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 accent-emerald-600 cursor-pointer"
              />
              <span>
                <span className="block text-sm font-medium text-slate-900">{item.title}</span>
                <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Section 4: Permissions */}
      <section className="pt-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">৪. অ্যান্ড্রয়েড পারমিশন</h2>
          <p className="text-sm text-slate-500 mt-1">
            আপনার অ্যাপের প্রয়োজনীয় পারমিশনগুলো বেছে নিন। অপ্রয়োজনীয় পারমিশন বন্ধ রাখাই ভালো।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PERMISSION_ITEMS.map((item) => (
            <label
              key={item.key}
              className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={config.permissions[item.key]}
                onChange={() => togglePermission(item.key)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600 cursor-pointer"
              />
              <span>
                <span className="block text-sm font-medium text-slate-900">{item.title}</span>
                <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
