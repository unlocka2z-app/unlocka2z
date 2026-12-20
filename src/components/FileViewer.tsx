import { useState } from 'react';
import { Copy, Check, Download, FileCode } from 'lucide-react';
import type { GeneratedFile } from '../types/apkConfig';
import { downloadFileAsBlob } from '../utils/zipExporter';

interface FileViewerProps {
  files: GeneratedFile[];
}

export default function FileViewer({ files }: FileViewerProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = files[selectedIndex] ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadOne = () => {
    const fileName = activeFile.path.split('/').pop() || 'config.txt';
    void downloadFileAsBlob(fileName, activeFile.content);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* File List Sidebar */}
        <div className="border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-3">
          <p className="px-2.5 pt-1 pb-2.5 text-xs font-medium text-slate-500">
            তৈরি হওয়া ফাইল ({files.length}টি)
          </p>
          <nav aria-label="জেনারেট হওয়া ফাইল তালিকা" className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {files.map((file, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 font-medium border border-slate-200 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                  }`}
                >
                  <FileCode className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span className="text-xs font-mono truncate">{file.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active File Code Area */}
        <div className="flex flex-col min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
            <div className="min-w-0">
              <p className="text-sm font-mono font-medium text-slate-900 truncate">
                {activeFile.path}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{activeFile.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    কপি করুন
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadOne}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                ডাউনলোড
              </button>
            </div>
          </div>

          <div className="bg-slate-950 text-slate-100 p-5 overflow-auto max-h-[540px] code-scroll">
            <pre className="text-xs leading-relaxed font-mono">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
