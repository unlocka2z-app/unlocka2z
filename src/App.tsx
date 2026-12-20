import { useEffect, useMemo, useState } from 'react';
import { Download, CheckCircle2, RotateCcw } from 'lucide-react';
import { DEFAULT_APK_CONFIG, type ApkConfig } from './types/apkConfig';
import { generateAllFiles } from './utils/generators';
import { downloadProjectZip } from './utils/zipExporter';
import ConfigForm from './components/ConfigForm';
import PhonePreview from './components/PhonePreview';
import FileViewer from './components/FileViewer';
import BuildGuidePanel from './components/BuildGuidePanel';

type ActiveTab = 'configure' | 'files' | 'guide';

const STORAGE_KEY = 'capacitor_apk_studio_config_v2';

function loadInitialConfig(): ApkConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APK_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ApkConfig>;
    return {
      ...DEFAULT_APK_CONFIG,
      ...parsed,
      permissions: {
        ...DEFAULT_APK_CONFIG.permissions,
        ...(parsed.permissions ?? {}),
      },
    };
  } catch {
    return DEFAULT_APK_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<ApkConfig>(loadInitialConfig);
  const [activeTab, setActiveTab] = useState<ActiveTab>('configure');
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const generatedFiles = useMemo(() => generateAllFiles(config), [config]);

  const handleDownloadZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const zipName = await downloadProjectZip(config, generatedFiles);
      setExportNotice(`${zipName} ডাউনলোড হয়েছে`);
      window.setTimeout(() => setExportNotice(null), 4000);
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_APK_CONFIG);
    setExportNotice('ডিফল্ট সেটিংস রিসেট করা হয়েছে');
    window.setTimeout(() => setExportNotice(null), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Three-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('configure')}
            className="text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Capacitor APK Studio
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="প্রধান নেভিগেশন" className="hidden md:flex items-center gap-6">
            {(
              [
                { id: 'configure', label: 'কনফিগার' },
                { id: 'files', label: 'কোড ফাইল' },
                { id: 'guide', label: 'বিল্ড গাইড' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'text-slate-900 border-emerald-600'
                      : 'text-slate-500 border-transparent hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              {isExporting ? 'তৈরি হচ্ছে...' : 'ZIP ডাউনলোড'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Tab Bar (below header on small screens) */}
      <div className="md:hidden border-b border-slate-200 bg-white px-4">
        <nav aria-label="মোবাইল নেভিগেশন" className="flex items-center gap-5 overflow-x-auto">
          {(
            [
              { id: 'configure', label: 'কনফিগার' },
              { id: 'files', label: 'কোড ফাইল' },
              { id: 'guide', label: 'বিল্ড গাইড' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-sm font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-slate-900 border-emerald-600'
                    : 'text-slate-500 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Page Heading Area */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              ব্রাউজারবিহীন অ্যান্ড্রয়েড APK প্রজেক্ট জেনারেটর
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Capacitor প্রযুক্তি ব্যবহার করে আপনার ওয়েবসাইটের জন্য সম্পূর্ণ রেডি-টু-বিল্ড{' '}
              <span className="font-mono text-sm text-slate-900">capacitor.config.json</span>,{' '}
              <span className="font-mono text-sm text-slate-900">AndroidManifest.xml</span>,{' '}
              <span className="font-mono text-sm text-slate-900">MainActivity.java</span> এবং{' '}
              GitHub Actions APK বিল্ড ফাইল ডাউনলোড করুন।
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Capacitor Android</span>
              <span aria-hidden="true">·</span>
              <span>৭টি কনফিগারেশন ফাইল</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">android/ প্রজেক্ট অন্তর্ভুক্ত</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab === 'configure' && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                রিসেট
              </button>
            )}
          </div>
        </div>

        {/* Inline export notification */}
        {exportNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center gap-2.5 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Active Tab View */}
        <div className="mt-8">
          {activeTab === 'configure' && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-12 items-start">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
                <ConfigForm config={config} onChange={setConfig} />

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('files')}
                    className="text-sm font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-4 cursor-pointer"
                  >
                    জেনারেট হওয়া ৭টি কোড ফাইল দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownloadZip()}
                    disabled={isExporting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    APK বিল্ড কিট ডাউনলোড (ZIP)
                  </button>
                </div>
              </div>

              <aside className="lg:sticky lg:top-24">
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <p className="text-sm font-semibold text-slate-900 mb-4 text-center">
                    অ্যান্ড্রয়েড অ্যাপ প্রিভিউ
                  </p>
                  <PhonePreview config={config} />
                </div>
              </aside>
            </div>
          )}

          {activeTab === 'files' && <FileViewer files={generatedFiles} />}

          {activeTab === 'guide' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10">
              <BuildGuidePanel config={config} onDownloadZip={() => void handleDownloadZip()} />
            </div>
          )}
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>Capacitor Android প্রজেক্ট ও APK বিল্ড কনফিগারেশন স্টুডিও</p>
          <p>Android Studio বা GitHub Actions দিয়ে সরাসরি সাইন ও বিল্ড করা যাবে</p>
        </div>
      </footer>
    </div>
  );
}
