import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import type { ApkConfig } from '../types/apkConfig';

interface BuildGuidePanelProps {
  config: ApkConfig;
  onDownloadZip: () => void;
}

function CommandBlock({ command, label }: { command: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="bg-slate-950 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
        <span className="text-xs text-slate-400">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              কপি হয়েছে
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              কপি
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-slate-100 overflow-x-auto code-scroll leading-relaxed">
        <code>{command}</code>
      </pre>
    </div>
  );
}

export default function BuildGuidePanel({ config, onDownloadZip }: BuildGuidePanelProps) {
  const pkgPath = (config.packageId.trim() || 'com.company.myapp').replace(/\./g, '/');

  return (
    <div className="max-w-3xl divide-y divide-slate-200">
      <section className="pb-8">
        <h2 className="text-xl font-semibold text-slate-900">
          কিভাবে এই ফাইলগুলো থেকে আসল APK বানাবেন ও সাইন করবেন
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          এই প্ল্যাটফর্মের মধ্যেই সরাসরি <span className="font-mono text-slate-900">capacitor.config.json</span> এবং <span className="font-mono text-slate-900">android/</span> প্রজেক্ট সেটআপ করা আছে। আপনি নিচের যেকোনো একটি পদ্ধতিতে ফাইলগুলো নিয়ে ইনস্টলযোগ্য <span className="font-mono text-slate-900">.apk</span> তৈরি করতে পারবেন।
        </p>

        <div className="mt-5">
          <button
            type="button"
            onClick={onDownloadZip}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            সব ফাইল একসাথে ZIP ডাউনলোড করুন
          </button>
        </div>
      </section>

      <section className="py-8 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            পদ্ধতি ১: Android Studio দিয়ে APK তৈরি ও সাইন (সবচেয়ে সহজ)
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            কম্পিউটারে Node.js ও Android Studio থাকলে মাত্র কয়েক মিনিটেই Release বা Debug APK পাবেন।
          </p>
        </div>

        <CommandBlock
          label="টার্মিনালে চালান (প্রজেক্ট ফোল্ডারের ভেতরে)"
          command={`npm install\nnpm run build\nnpx cap add android\nnpx cap sync android\nnpx cap open android`}
        />

        <div className="text-sm text-slate-700 space-y-2 leading-relaxed">
          <p>
            ১. জেনারেট হওয়া ফাইলগুলো সংশ্লিষ্ট জায়গায় বসান: <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">AndroidManifest.xml</span>, <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">strings.xml</span> এবং <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">android/app/src/main/java/{pkgPath}/MainActivity.java</span>।
          </p>
          <p>
            ২. সাধারণ টেস্ট APK নিতে Android Studio-র মেনু থেকে যান: <strong>Build → Build Bundle(s) / APK(s) → Build APK(s)</strong>।
          </p>
          <p>
            ৩. Google Play Store বা ফাইনাল ব্যবহারের জন্য সাইন করা APK নিতে যান: <strong>Build → Generate Signed Bundle / APK → APK</strong> → নতুন Keystore তৈরি করে পাসওয়ার্ড দিয়ে Finish চাপুন।
          </p>
        </div>
      </section>

      <section className="py-8 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            পদ্ধতি ২: কম্পিউটারে Android Studio ছাড়াই GitHub Actions দিয়ে APK
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            ভারী Android Studio ইনস্টল করতে না চাইলে GitHub-এর ফ্রি ক্লাউড সার্ভারে সরাসরি APK বিল্ড করতে পারবেন।
          </p>
        </div>

        <ol className="list-decimal list-inside text-sm text-slate-700 space-y-2 leading-relaxed">
          <li>একটি GitHub রিপোজিটরিতে আপনার প্রজেক্টের ফাইলগুলো আপলোড করুন।</li>
          <li>ZIP-এর ভেতরে থাকা <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.github/workflows/build-apk.yml</span> ফাইলটি একই পাথে রাখুন।</li>
          <li>GitHub-এর <strong>Actions</strong> ট্যাবে গিয়ে <strong>Build Android APK</strong> রান করুন।</li>
          <li>বিল্ড শেষ হলে <strong>Artifacts</strong> থেকে সরাসরি <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.apk</span> ডাউনলোড করে ফোনে ইনস্টল করুন।</li>
        </ol>
      </section>

      <section className="pt-8 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            পদ্ধতি ৩: টার্মিনালে Keystore তৈরি ও Release APK সাইন
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            নিজের সাইনিং কী দিয়ে সরাসরি কমান্ড লাইন থেকে প্রোডাকশন APK সাইন করুন।
          </p>
        </div>

        <CommandBlock
          label="Keystore তৈরি ও APK সাইন কমান্ড"
          command={`keytool -genkey -v -keystore release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias app-key\n\ncd android && ./gradlew assembleRelease\n\napksigner sign --ks release-key.jks --out ${config.packageId || 'app'}-signed.apk app/build/outputs/apk/release/app-release-unsigned.apk`}
        />
        <p className="text-xs text-slate-500">
          আপনার তৈরি করা <span className="font-mono">release-key.jks</span> ফাইল এবং পাসওয়ার্ড নিরাপদে ব্যাকআপ রাখুন—ভবিষ্যতে অ্যাপ আপডেট দিতে একই কী লাগবে।
        </p>
      </section>
    </div>
  );
}
