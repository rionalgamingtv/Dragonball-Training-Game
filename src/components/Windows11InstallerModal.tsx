import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Monitor, Terminal, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/sound';

function buildWindows11BatchInstaller(appUrl: string): string {
  const safeOrigin = appUrl.replace(/"/g, '').trim();
  const iconUrl = `${safeOrigin.replace(/\/$/, '')}/favicon.ico`;

  const lines = [
    '@echo off',
    'setlocal EnableExtensions',
    'title Saiyan Ascent - Windows 11 Desktop Installer',
    'echo ============================================================',
    'echo   Saiyan Ascent - Windows 11 Desktop Installer',
    'echo ============================================================',
    'echo.',
    `set "APP_URL=${safeOrigin}"`,
    `set "ICON_URL=${iconUrl}"`,
    'set "INSTALL_DIR=%LOCALAPPDATA%\\SaiyanAscent"',
    'set "ICON_PATH=%INSTALL_DIR%\\saiyan-ascent.ico"',
    'set "DESKTOP_LNK=%USERPROFILE%\\Desktop\\Saiyan Ascent.lnk"',
    'set "START_LNK=%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Saiyan Ascent.lnk"',
    'set "BROWSER_EXE="',
    '',
    'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if not defined BROWSER_EXE if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" set "BROWSER_EXE=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if not defined BROWSER_EXE if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER_EXE=%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe"',
    'if not defined BROWSER_EXE if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe"',
    'if not defined BROWSER_EXE if exist "%LOCALAPPDATA%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER_EXE=%LOCALAPPDATA%\\Google\\Chrome\\Application\\chrome.exe"',
    '',
    'if not defined BROWSER_EXE (',
    '  echo [!] Microsoft Edge or Google Chrome was not found.',
    '  echo     Please install Microsoft Edge or Chrome and re-run this installer.',
    '  pause',
    '  exit /b 1',
    ')',
    '',
    'if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"',
    'echo [*] Downloading Windows 11 Desktop icon...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri \'%ICON_URL%\' -OutFile \'%ICON_PATH%\' -UseBasicParsing } catch {}"',
    'if not exist "%ICON_PATH%" set "ICON_PATH=%BROWSER_EXE%"',
    '',
    'echo [*] Creating Windows 11 Desktop and Start Menu shortcuts...',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command ^',
    '  "$ws = New-Object -ComObject WScript.Shell; ^',
    '   $d = $ws.CreateShortcut(\'%DESKTOP_LNK%\'); ^',
    '   $d.TargetPath = \'%BROWSER_EXE%\'; ^',
    '   $d.Arguments = \'--app=%APP_URL%\'; ^',
    '   $d.IconLocation = \'%ICON_PATH%,0\'; ^',
    '   $d.Description = \'Saiyan Ascent RPG\'; ^',
    '   $d.Save(); ^',
    '   $s = $ws.CreateShortcut(\'%START_LNK%\'); ^',
    '   $s.TargetPath = \'%BROWSER_EXE%\'; ^',
    '   $s.Arguments = \'--app=%APP_URL%\'; ^',
    '   $s.IconLocation = \'%ICON_PATH%,0\'; ^',
    '   $s.Description = \'Saiyan Ascent RPG\'; ^',
    '   $s.Save()"',
    '',
    '(',
    '  echo @echo off',
    '  echo del /f /q "%DESKTOP_LNK%" 2^>nul',
    '  echo del /f /q "%START_LNK%" 2^>nul',
    '  echo rmdir /s /q "%INSTALL_DIR%" 2^>nul',
    '  echo echo Saiyan Ascent shortcuts removed.',
    '  echo pause',
    ') > "%INSTALL_DIR%\\Uninstall-SaiyanAscent.bat"',
    '',
    'echo.',
    'echo [+] Installed successfully!',
    'echo     Desktop Shortcut: %DESKTOP_LNK%',
    'echo     Start Menu:       %START_LNK%',
    'echo     Uninstaller:      %INSTALL_DIR%\\Uninstall-SaiyanAscent.bat',
    'echo.',
    'start "" "%BROWSER_EXE%" --app="%APP_URL%"',
    'pause',
  ];

  return lines.join('\r\n');
}

interface Windows11InstallerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Windows11InstallerModal: React.FC<Windows11InstallerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isInstallable, isInstalled, isIOS, isEdge, isEmbeddedFrame, install } =
    usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [downloadedBat, setDownloadedBat] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const appOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://saiyan-ascent.app';
  const currentUrl = typeof window !== 'undefined' ? window.location.href : appOrigin;
  const nsisCommand = 'npm run build && npx electron-builder --config desktop/electron-builder.yml --win nsis';

  const handleDownloadWindowsInstaller = () => {
    soundEngine.playTransform();
    const content = buildWindows11BatchInstaller(appOrigin);
    const blob = new Blob([content], { type: 'application/x-msdos-program;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Saiyan-Ascent-Win11-Installer.bat';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadedBat(true);
    window.setTimeout(() => setDownloadedBat(false), 3500);
  };

  const handleCopyUrl = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyBuildCmd = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(nsisCommand);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="win11-installer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#0D1320] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0D1320] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Monitor className="h-5 w-5 text-sky-400" />
            <h2 id="win11-installer-title" className="font-display text-xl tracking-wide text-white">
              Windows 11 Desktop Installer
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Windows 11 Installer"
            className="rounded-lg border border-slate-800 bg-[#070B14] p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Option 1: Direct Windows 11 Desktop App Install (PWA) */}
          <div className="rounded-xl border border-sky-500/40 bg-[#070B14] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-white">
                  1. One-Click Windows 11 Desktop App (Edge / Chrome)
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Installs Saiyan Ascent as a standalone Windows 11 app window with Desktop &amp; Start Menu shortcuts and offline caching.
                </p>
              </div>
              {isInstalled && (
                <span className="font-mono-tabular text-[11px] font-bold text-emerald-400 whitespace-nowrap shrink-0">
                  INSTALLED
                </span>
              )}
            </div>

            {isInstalled ? (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-xs text-emerald-200">
                Saiyan Ascent is already running as an installed standalone Desktop app.
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={async () => {
                  soundEngine.playTransform();
                  const ok = await install();
                  if (ok) onClose();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Install on Windows 11 Desktop Now
              </button>
            ) : isIOS ? (
              <p className="text-xs text-slate-300 leading-relaxed">
                On iOS Safari: tap <strong>Share</strong> and choose{' '}
                <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isEmbeddedFrame
                    ? 'You are viewing inside an embedded frame. Open the app URL directly in Microsoft Edge or Google Chrome on Windows 11, then:'
                    : isEdge
                    ? 'In Microsoft Edge on Windows 11:'
                    : 'In Microsoft Edge or Google Chrome on Windows 11:'}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-slate-300">
                  <li>
                    Click <strong>··· (Settings and more)</strong> → <strong>Apps</strong> →{' '}
                    <strong>Install this site as an app</strong> (or Chrome’s{' '}
                    <strong>Install Saiyan Ascent</strong> icon in the address bar).
                  </li>
                  <li>
                    Check <strong>Create Desktop shortcut</strong> and <strong>Pin to Start</strong>.
                  </li>
                </ol>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied App URL
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-sky-400" />
                        Copy App URL
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Option 2: Download Windows 11 Shortcut Installer (.bat) */}
          <div className="rounded-xl border border-amber-500/40 bg-[#070B14] p-4 space-y-3">
            <div>
              <p className="text-sm font-bold text-white">
                2. Download Windows 11 Desktop Installer (.bat)
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Downloads a Windows 11 installer script that detects Microsoft Edge or Chrome, fetches the Saiyan Ascent desktop icon, creates a Desktop shortcut &amp; Start Menu entry, and adds an uninstaller.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadWindowsInstaller}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              {downloadedBat ? (
                <>
                  <Check className="h-4 w-4" />
                  Downloaded Saiyan-Ascent-Win11-Installer.bat
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download Saiyan-Ascent-Win11-Installer.bat
                </>
              )}
            </button>
          </div>

          {/* Option 3: Build Standalone Native Windows 11 .exe Installer (Electron + NSIS) */}
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-slate-400 shrink-0" />
              <p className="text-xs font-bold text-slate-200">
                3. Build Offline Windows 11 .exe Setup (Source Package)
              </p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              This repository includes <code className="text-slate-200">desktop/main.cjs</code> and{' '}
              <code className="text-slate-200">desktop/electron-builder.yml</code> to compile a standalone Windows 11 NSIS <code className="text-slate-200">.exe</code> installer locally:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              <code className="font-mono-tabular text-[11px] text-amber-300 truncate">
                {nsisCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyBuildCmd}
                className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                {copiedCmd ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Windows11InstallButton: React.FC<{
  onOpenModal: () => void;
  variant?: 'header' | 'menu';
}> = ({ onOpenModal, variant = 'header' }) => {
  const { isInstallable, isInstalled } = usePWAInstall();

  if (isInstalled) return null;

  if (variant === 'menu') {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onOpenModal();
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/15 px-4 py-3 text-sm font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0"
      >
        <Monitor className="h-4 w-4 text-sky-300" />
        {isInstallable ? 'Install on Windows 11' : 'Win 11 Desktop Installer'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.playClick();
        onOpenModal();
      }}
      title="Install Saiyan Ascent on Windows 11 Desktop"
      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-500/15 px-2.5 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0"
    >
      <Monitor className="h-3.5 w-3.5 text-sky-300" />
      <span className="hidden sm:inline">Win 11 Install</span>
    </button>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950/95 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg">
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      Offline Mode — Cached game data active
    </div>
  );
};
