import type { ApkConfig, GeneratedFile } from '../types/apkConfig';

const escapeXml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sanitizePackageId = (pkg: string): string => {
  const cleaned = pkg
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._]/g, '');
  return cleaned && cleaned.includes('.') ? cleaned : 'com.company.myapp';
};

const sanitizeUrl = (url: string): string => {
  const trimmed = url.trim();
  if (!trimmed) return 'https://example.com';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const isValidPackageId = (pkg: string): boolean =>
  /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg.trim());

export const isValidWebsiteUrl = (url: string): boolean => {
  try {
    const parsed = new URL(sanitizeUrl(url));
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export function generateCapacitorConfig(config: ApkConfig): string {
  const appId = sanitizePackageId(config.packageId);
  const safeName = config.appName.trim() || 'My Android App';
  const safeUrl = sanitizeUrl(config.websiteUrl);

  const parsedHost = (() => {
    try {
      return new URL(safeUrl).hostname.toLowerCase();
    } catch {
      return '';
    }
  })();

  const allowNavigationHosts = parsedHost
    ? Array.from(
        new Set([
          parsedHost,
          `*.${parsedHost}`,
          ...(parsedHost.endsWith('.pages.dev') ? ['*.pages.dev'] : []),
        ])
      )
    : ['*'];

  const obj = {
    appId,
    appName: safeName,
    webDir: 'dist',
    server:
      config.mode === 'remote'
        ? {
            url: safeUrl,
            androidScheme: 'https',
            cleartext: config.allowCleartext,
            allowNavigation: allowNavigationHosts,
          }
        : {
            androidScheme: 'https',
            cleartext: config.allowCleartext,
          },
    android: {
      allowMixedContent: config.allowCleartext,
      captureInput: true,
      webContentsDebuggingEnabled: false,
      backgroundColor: config.backgroundColor,
    },
    plugins: {
      SplashScreen: {
        launchShowDuration: 1200,
        backgroundColor: config.backgroundColor,
        showSpinner: false,
        androidScaleType: 'CENTER_CROP',
      },
      StatusBar: {
        style: config.statusBarStyle === 'light' ? 'DARK' : 'LIGHT',
        backgroundColor: config.themeColor,
      },
    },
  };

  return `${JSON.stringify(obj, null, 2)}\n`;
}

export function generateAndroidManifest(config: ApkConfig): string {
  const appId = sanitizePackageId(config.packageId);
  const permissionLines: string[] = [];

  if (config.permissions.internet) {
    permissionLines.push('    <uses-permission android:name="android.permission.INTERNET" />');
    permissionLines.push('    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />');
  }
  if (config.permissions.camera) {
    permissionLines.push('    <uses-permission android:name="android.permission.CAMERA" />');
    permissionLines.push('    <uses-feature android:name="android.hardware.camera" android:required="false" />');
  }
  if (config.permissions.location) {
    permissionLines.push('    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />');
    permissionLines.push('    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />');
  }
  if (config.permissions.notifications) {
    permissionLines.push('    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />');
  }
  if (config.permissions.storage) {
    permissionLines.push('    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />');
    permissionLines.push('    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />');
    permissionLines.push('    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />');
  }
  if (config.permissions.audio) {
    permissionLines.push('    <uses-permission android:name="android.permission.RECORD_AUDIO" />');
    permissionLines.push('    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />');
  }
  if (config.permissions.vibrate) {
    permissionLines.push('    <uses-permission android:name="android.permission.VIBRATE" />');
  }

  const orientationAttr =
    config.orientation === 'portrait'
      ? 'portrait'
      : config.orientation === 'landscape'
        ? 'sensorLandscape'
        : 'unspecified';

  const manifestComment =
    config.mode === 'remote'
      ? `<!-- Remote WebView Wrapper: ${escapeXml(sanitizeUrl(config.websiteUrl))} -->`
      : '<!-- Offline Bundled App: loads files from assets/public (dist/) -->';

  return `<?xml version="1.0" encoding="utf-8"?>
${manifestComment}
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <queries>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="https" />
        </intent>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="http" />
        </intent>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="tel" />
        </intent>
        <intent>
            <action android:name="android.intent.action.SENDTO" />
            <data android:scheme="mailto" />
        </intent>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="sms" />
        </intent>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
        <package android:name="org.telegram.messenger" />
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="${config.allowCleartext}">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation"
            android:name="${appId}.MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:screenOrientation="${orientationAttr}"
            android:launchMode="singleTask"
            android:exported="true">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>

${permissionLines.join('\n')}
</manifest>
`;
}

export function generateMainActivityJava(config: ApkConfig): string {
  const appId = sanitizePackageId(config.packageId);
  const backMessage = config.offlineFallbackMessage
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');

  const fullscreenSnippet = config.fullscreen
    ? `
        // Full-screen immersive mode (hides Android status and nav bars)
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat controller =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.hide(WindowInsetsCompat.Type.systemBars());
        controller.setSystemBarsBehavior(
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        );`
    : `
        // Style Android status bar to match app theme color
        getWindow().setStatusBarColor(Color.parseColor("${config.themeColor}"));
        WindowInsetsControllerCompat controller =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(${config.statusBarStyle === 'dark'});`;

  const keepScreenSnippet = config.keepScreenOn
    ? `\n        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);`
    : '';

  const disableZoomSnippet = config.disableZoom
    ? `
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);`
    : '';

  const backConfirmSnippet = config.hardwareBackExitConfirm
    ? `
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge().getWebView();
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    long now = System.currentTimeMillis();
                    if (now - lastBackPressMs < 2000) {
                        finish();
                    } else {
                        lastBackPressMs = now;
                        Toast.makeText(
                            MainActivity.this,
                            "অ্যাপ থেকে বের হতে আবার ব্যাক বাটনে চাপ দিন",
                            Toast.LENGTH_SHORT
                        ).show();
                    }
                }
            }
        });`
    : `
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge().getWebView();
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    finish();
                }
            }
        });`;

  const safeUrl = sanitizeUrl(config.websiteUrl);
  const safeHost = (() => {
    try {
      return new URL(safeUrl).hostname.toLowerCase();
    } catch {
      return '';
    }
  })();

  const offlineErrorSnippet =
    config.mode === 'remote'
      ? `
            // Use Capacitor BridgeWebViewClient so internal navigation & plugins work seamlessly
            getBridge().setWebViewClient(new BridgeWebViewClient(getBridge()) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request.getUrl();
                    if (uri == null) {
                        return false;
                    }
                    return handleExternalOrSpecialUrl(uri);
                }

                @Override
                public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    WebResourceError error
                ) {
                    if (request.isForMainFrame()) {
                        String html = "<!doctype html><html lang='bn'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
                            + "<style>body{font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;"
                            + "min-height:100vh;margin:0;padding:24px;text-align:center;background:${config.backgroundColor};color:#f8fafc;}"
                            + "button{margin-top:20px;padding:12px 24px;border:0;border-radius:10px;background:${config.themeColor};color:#fff;font-size:15px;font-weight:600;}"
                            + "</style></head><body><h2>সংযোগ পাওয়া যায়নি</h2><p>${backMessage}</p>"
                            + "<button onclick='location.replace(\\"${safeUrl}\\")'>আবার চেষ্টা করুন</button></body></html>";
                        view.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    }
                }
            });

            // Handle target="_blank" and window.open() links properly without freezing
            webView.setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                @Override
                public boolean onCreateWindow(
                    WebView view,
                    boolean isDialog,
                    boolean isUserGesture,
                    Message resultMsg
                ) {
                    WebView tempWebView = new WebView(view.getContext());
                    tempWebView.setWebViewClient(new android.webkit.WebViewClient() {
                        @Override
                        public boolean shouldOverrideUrlLoading(
                            WebView innerView,
                            WebResourceRequest request
                        ) {
                            Uri target = request.getUrl();
                            if (target != null && !handleExternalOrSpecialUrl(target)) {
                                view.loadUrl(target.toString());
                            }
                            return true;
                        }
                    });
                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(tempWebView);
                    resultMsg.sendToTarget();
                    return true;
                }
            });`
      : '';

  return `package ${appId};

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    private static final String APP_HOST = "${safeHost}";
    private long lastBackPressMs = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
${fullscreenSnippet}${keepScreenSnippet}

        WebView webView = getBridge().getWebView();
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setDomStorageEnabled(true);
            settings.setJavaScriptEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(true);
            settings.setSupportMultipleWindows(true);
            settings.setJavaScriptCanOpenWindowsAutomatically(true);
            settings.setOverScrollMode(WebView.OVER_SCROLL_NEVER);${disableZoomSnippet}

            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);
${offlineErrorSnippet}
        }
${backConfirmSnippet}
    }

    private boolean handleExternalOrSpecialUrl(Uri uri) {
        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
        String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";

        if ("tel".equals(scheme)
            || "mailto".equals(scheme)
            || "sms".equals(scheme)
            || "whatsapp".equals(scheme)
            || "tg".equals(scheme)
            || "market".equals(scheme)) {
            return openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
        }

        if ("intent".equals(scheme)) {
            try {
                Intent parsed = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
                if (parsed.resolveActivity(getPackageManager()) != null) {
                    startActivity(parsed);
                    return true;
                }
                String fallbackUrl = parsed.getStringExtra("browser_fallback_url");
                if (fallbackUrl != null && !fallbackUrl.isEmpty()) {
                    WebView webView = getBridge().getWebView();
                    if (webView != null) {
                        webView.loadUrl(fallbackUrl);
                    }
                    return true;
                }
            } catch (Exception ignored) {
                return true;
            }
            return true;
        }

        if (host.equals("wa.me")
            || host.endsWith(".whatsapp.com")
            || host.equals("whatsapp.com")
            || host.equals("t.me")
            || host.endsWith(".telegram.me")
            || host.equals("play.google.com")) {
            return openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
        }

        if ("https".equals(scheme) || "http".equals(scheme)) {
            if (!APP_HOST.isEmpty() && (host.equals(APP_HOST) || host.endsWith("." + APP_HOST))) {
                return false;
            }
            return false;
        }

        return false;
    }

    private boolean openExternalIntent(Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "প্রয়োজনীয় অ্যাপটি ফোনে পাওয়া যায়নি", Toast.LENGTH_SHORT).show();
            return true;
        }
    }
}
`;
}

export function generateStringsXml(config: ApkConfig): string {
  const appId = sanitizePackageId(config.packageId);
  const safeName = escapeXml(config.appName.trim() || 'My Android App');

  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${safeName}</string>
    <string name="title_activity_main">${safeName}</string>
    <string name="package_name">${appId}</string>
    <string name="custom_url_scheme">${appId}</string>
</resources>
`;
}

export function generateGitHubActionsWorkflow(config: ApkConfig): string {
  const safeFilePrefix = sanitizePackageId(config.packageId).replace(/\./g, '-');

  return `name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

permissions:
  contents: read

jobs:
  build-apk:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Setup Java 21 (required for Capacitor Android Gradle)
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21

      - name: Setup Android SDK 35
        uses: android-actions/setup-android@v4
        with:
          packages: 'platform-tools platforms;android-35 build-tools;35.0.0'

      - name: Setup Gradle 8.11.1
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.11.1'

      - name: Install dependencies
        run: npm install --legacy-peer-deps

      - name: Build web assets
        run: npm run build

      - name: Add or sync Android project
        run: |
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android
          echo "sdk.dir=\${ANDROID_HOME:-\$ANDROID_SDK_ROOT}" > android/local.properties

      - name: Build Debug APK
        working-directory: android
        run: |
          if [ -s "gradle/wrapper/gradle-wrapper.jar" ] && [ -f "gradlew" ]; then
            chmod +x gradlew
            ./gradlew assembleDebug --no-daemon --stacktrace
          else
            gradle assembleDebug --no-daemon --stacktrace
          fi

      - name: Verify APK output
        run: ls -lh android/app/build/outputs/apk/debug/app-debug.apk

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${safeFilePrefix}-v${config.versionName}-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`;
}

export function generatePackageJsonSnippet(config: ApkConfig): string {
  const pkgSlug = sanitizePackageId(config.packageId).split('.').pop() || 'my-android-app';

  return `{
  "name": "${pkgSlug}",
  "version": "${config.versionName}",
  "private": true,
  "scripts": {
    "build": "vite build",
    "cap:init": "npx cap init \\"${config.appName.replace(/"/g, '\\"')}\\" \\"${sanitizePackageId(config.packageId)}\\" --web-dir dist",
    "cap:add:android": "npx cap add android",
    "cap:sync": "npm run build && npx cap sync android",
    "cap:open:android": "npx cap open android",
    "android:debug": "npm run cap:sync && cd android && ./gradlew assembleDebug",
    "android:release": "npm run cap:sync && cd android && ./gradlew assembleRelease"
  },
  "dependencies": {
    "@capacitor/android": "^7.0.0",
    "@capacitor/core": "^7.0.0"
  },
  "devDependencies": {
    "@capacitor/cli": "^7.0.0"
  }
}
`;
}

export function generateBuildGuideMd(config: ApkConfig): string {
  const appId = sanitizePackageId(config.packageId);
  const pkgPath = appId.replace(/\./g, '/');

  return `# ${config.appName} — Android APK বিল্ড ও সাইন গাইড

প্যাকেজ আইডি: \`${appId}\`  
ভার্সন: \`${config.versionName}\` (Version Code: \`${config.versionCode}\`)  
অ্যাপ মোড: ${config.mode === 'remote' ? `রিমোট ওয়েবসাইট (${sanitizeUrl(config.websiteUrl)})` : 'অফলাইন বান্ডেল্ড (dist/ ফোল্ডার APK-এর ভেতরে থাকবে)'}

---

## পদ্ধতি ১: Android Studio দিয়ে APK বিল্ড ও সাইন (সবচেয়ে সহজ)

1. প্রজেক্ট ফোল্ডারে টার্মিনাল খুলে চালান:
   \`\`\`bash
   npm install
   npm run build
   npx cap add android
   \`\`\`
2. ডাউনলোড করা ফাইলগুলো নিচের জায়গায় বসান:
   - \`capacitor.config.json\` → প্রজেক্টের মূল ফোল্ডারে
   - \`AndroidManifest.xml\` → \`android/app/src/main/AndroidManifest.xml\`
   - \`strings.xml\` → \`android/app/src/main/res/values/strings.xml\`
   - \`MainActivity.java\` → \`android/app/src/main/java/${pkgPath}/MainActivity.java\`
3. এরপর সিঙ্ক করে Android Studio-তে খুলুন:
   \`\`\`bash
   npx cap sync android
   npx cap open android
   \`\`\`
4. Android Studio-তে:
   - **টেস্ট APK (Debug):** \`Build → Build Bundle(s) / APK(s) → Build APK(s)\`
   - **পাবলিশের জন্য সাইন করা APK (Release):** \`Build → Generate Signed Bundle / APK → APK → Create new keystore\` → পাসওয়ার্ড দিয়ে \`release\` সিলেক্ট করে ফিনিশ করুন।

---

## পদ্ধতি ২: কম্পিউটারে Android Studio ছাড়াই GitHub Actions দিয়ে APK

1. এই প্রজেক্টটি GitHub-এ একটি নতুন রিপোজিটরিতে আপলোড করুন।
2. \`.github/workflows/build-apk.yml\` ফাইলটি রিপোজিটরিতে রাখুন।
3. GitHub-এর **Actions** ট্যাবে গিয়ে \`Build Android APK\` রান করুন।
4. বিল্ড শেষ হলে **Artifacts** সেকশন থেকে সরাসরি \`.apk\` ফাইল ডাউনলোড করতে পারবেন।

---

## পদ্ধতি ৩: Keystore দিয়ে টার্মিনালে সাইন করা

\`\`\`bash
# একবারই নতুন Keystore তৈরি করুন
keytool -genkey -v -keystore my-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias my-app-key

# Release APK বিল্ড করুন
cd android
./gradlew assembleRelease

# APK সাইন করুন (Android SDK build-tools থেকে apksigner ব্যবহার করে)
apksigner sign --ks my-release-key.jks --out ${appId}-signed.apk app/build/outputs/apk/release/app-release-unsigned.apk
\`\`\`

> সতর্কতা: \`my-release-key.jks\` ফাইল এবং এর পাসওয়ার্ড নিরাপদে সংরক্ষণ করুন। ভবিষ্যতে অ্যাপ আপডেট দিতে একই keystore লাগবে।
`;
}

export function generateAllFiles(config: ApkConfig): GeneratedFile[] {
  const pkgPath = sanitizePackageId(config.packageId).replace(/\./g, '/');

  return [
    {
      path: 'capacitor.config.json',
      label: 'capacitor.config.json',
      language: 'json',
      content: generateCapacitorConfig(config),
      description: 'অ্যাপের নাম, প্যাকেজ আইডি, লিংক ও স্ট্যাটাস বার কনফিগারেশন',
    },
    {
      path: 'android/app/src/main/AndroidManifest.xml',
      label: 'AndroidManifest.xml',
      language: 'xml',
      content: generateAndroidManifest(config),
      description: 'অ্যান্ড্রয়েড পারমিশন, স্ক্রিন ওরিয়েন্টেশন ও মেইন অ্যাক্টিভিটি সেটিংস',
    },
    {
      path: `android/app/src/main/java/${pkgPath}/MainActivity.java`,
      label: 'MainActivity.java',
      language: 'java',
      content: generateMainActivityJava(config),
      description: 'হার্ডওয়্যার ব্যাক বাটন, ফুল-স্ক্রিন, জুম ও অফলাইন স্ক্রিন কন্ট্রোল',
    },
    {
      path: 'android/app/src/main/res/values/strings.xml',
      label: 'strings.xml',
      language: 'xml',
      content: generateStringsXml(config),
      description: 'অ্যান্ড্রয়েড লঞ্চারে দেখানো অ্যাপের নাম ও স্কিম',
    },
    {
      path: '.github/workflows/build-apk.yml',
      label: 'build-apk.yml',
      language: 'yaml',
      content: generateGitHubActionsWorkflow(config),
      description: 'Android Studio ছাড়াই GitHub ক্লাউডে অটো APK বিল্ড করার ফাইল',
    },
    {
      path: 'package.capacitor.json',
      label: 'package.json স্ক্রিপ্ট',
      language: 'json',
      content: generatePackageJsonSnippet(config),
      description: 'Capacitor Android কমান্ড ও ডিপেন্ডেন্সি স্ক্রিপ্ট',
    },
    {
      path: 'BUILD_GUIDE.md',
      label: 'BUILD_GUIDE.md',
      language: 'markdown',
      content: generateBuildGuideMd(config),
      description: 'বাংলায় ধাপে ধাপে APK বিল্ড ও সাইন করার নির্দেশিকা',
    },
  ];
}
