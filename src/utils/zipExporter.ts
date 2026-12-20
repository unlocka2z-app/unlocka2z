import JSZip from 'jszip';
import type { ApkConfig, GeneratedFile } from '../types/apkConfig';

export async function downloadFileAsBlob(filename: string, content: string): Promise<void> {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function downloadProjectZip(
  config: ApkConfig,
  files: GeneratedFile[]
): Promise<string> {
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  zip.file('.npmrc', 'legacy-peer-deps=true\n');

  // Add a clean minimal starter web page for bundled offline apps
  if (config.mode === 'bundled') {
    const starterHtml = `<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${config.appName}</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        font-family: system-ui, -apple-system, sans-serif;
        display: grid;
        place-items: center;
        background: ${config.backgroundColor};
        color: #f8fafc;
        padding: 24px;
        text-align: center;
      }
      .card {
        max-width: 360px;
      }
      h1 {
        margin: 0 0 12px;
        font-size: 24px;
      }
      p {
        margin: 0;
        color: #cbd5e1;
        line-height: 1.6;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${config.appName}</h1>
      <p>এই HTML ফাইলটি আপনার APK-এর ভেতরে অফলাইনে চলবে। এখানে আপনার ওয়েবসাইটের dist ফাইলগুলো রাখুন।</p>
    </div>
  </body>
</html>
`;
    zip.file('dist/index.html', starterHtml);
  }

  // Add quick build scripts for Windows & Linux/Mac
  const windowsBat = `@echo off
echo [1/3] Installing npm dependencies...
call npm install
echo [2/3] Adding/syncing Capacitor Android project...
if not exist android (
  call npx cap add android
)
call npx cap sync android
echo [3/3] Opening Android Studio...
call npx cap open android
pause
`;
  zip.file('setup-android.bat', windowsBat);

  const safeSlug = config.packageId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'android-apk-kit';

  const zipName = `${safeSlug}-capacitor-kit.zip`;
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = zipName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return zipName;
}
