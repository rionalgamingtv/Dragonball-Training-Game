import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Monitor, Terminal, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/sound';

function encodePowerShellBase64(script: string): string {
  const bytes = new Uint8Array(script.length * 2);
  for (let i = 0; i < script.length; i += 1) {
    const code = script.charCodeAt(i);
    bytes[i * 2] = code & 0xff;
    bytes[i * 2 + 1] = (code >> 8) & 0xff;
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function buildWindows11PowerShellScript(): string {
  return [
    "$ErrorActionPreference='Stop'",
    'try {',
    '  $appUrl=$env:SA_APP_URL',
    '  $iconUrl=$env:SA_ICON_URL',
    '  if([string]::IsNullOrWhiteSpace($appUrl)){throw "Missing target app URL."}',
    '  $cands=@(',
    '    (Join-Path ${env:ProgramFiles(x86)} "Microsoft\\Edge\\Application\\msedge.exe"),',
    '    (Join-Path $env:ProgramFiles "Microsoft\\Edge\\Application\\msedge.exe"),',
    '    (Join-Path $env:ProgramFiles "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path ${env:ProgramFiles(x86)} "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path $env:LOCALAPPDATA "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path $env:ProgramFiles "BraveSoftware\\Brave-Browser\\Application\\brave.exe")',
    '  )',
    '  foreach($rp in @("HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe","HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe")){',
    '    if(Test-Path $rp){$v=(Get-ItemProperty $rp -EA SilentlyContinue)."(default)";if($v){$cands+=$v}}',
    '  }',
    '  $browser=$cands|Where-Object{$_ -and (Test-Path $_)}|Select-Object -First 1',
    '  if(-not $browser){Write-Host "[!] Microsoft Edge or Google Chrome was not found.";exit 1}',
    '  $dir=Join-Path $env:LOCALAPPDATA "SaiyanAscent"',
    '  New-Item -ItemType Directory -Force -Path $dir|Out-Null',
    '  $ico=Join-Path $dir "saiyan-ascent.ico"',
    '  $icoArg="$browser,0"',
    '  try{',
    '    [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12',
    '    Invoke-WebRequest -Uri $iconUrl -OutFile $ico -UseBasicParsing -TimeoutSec 10',
    '    if(Test-Path $ico){',
    '      $b=[System.IO.File]::ReadAllBytes($ico)',
    '      if($b.Length -gt 22 -and $b[0] -eq 0 -and $b[1] -eq 0 -and $b[2] -eq 1 -and $b[3] -eq 0){$icoArg="$ico,0"}',
    '      else{Remove-Item $ico -Force -EA SilentlyContinue}',
    '    }',
    '  }catch{}',
    '  $desk=[Environment]::GetFolderPath("Desktop")',
    '  if(-not $desk -or -not (Test-Path $desk)){$desk=Join-Path $env:USERPROFILE "Desktop";New-Item -ItemType Directory -Force -Path $desk|Out-Null}',
    '  $prog=[Environment]::GetFolderPath("Programs")',
    '  if(-not $prog -or -not (Test-Path $prog)){$prog=Join-Path $env:APPDATA "Microsoft\\Windows\\Start Menu\\Programs";New-Item -ItemType Directory -Force -Path $prog|Out-Null}',
    '  $dLnk=Join-Path $desk "Saiyan Ascent.lnk"',
    '  $sLnk=Join-Path $prog "Saiyan Ascent.lnk"',
    '  $ws=New-Object -ComObject WScript.Shell',
    '  foreach($l in @($dLnk,$sLnk)){',
    '    $sc=$ws.CreateShortcut($l)',
    '    $sc.TargetPath=$browser',
    '    $sc.Arguments="--app=`"$appUrl`""',
    '    $sc.WorkingDirectory=Split-Path $browser',
    '    $sc.IconLocation=$icoArg',
    '    $sc.Description="Saiyan Ascent RPG"',
    '    $sc.Save()',
    '  }',
    '  $un=Join-Path $dir "Uninstall-SaiyanAscent.bat"',
    '  $ul=@("@echo off","del /f /q `"$dLnk`" 2>nul","del /f /q `"$sLnk`" 2>nul","del /f /q `"$ico`" 2>nul","echo Saiyan Ascent shortcuts removed.","pause")',
    '  [System.IO.File]::WriteAllLines($un,$ul,[System.Text.Encoding]::ASCII)',
    '  Write-Host "[+] Installed successfully!"',
    '  Write-Host "    Desktop Shortcut: $dLnk"',
    '  Write-Host "    Start Menu:       $sLnk"',
    '  Write-Host "    Uninstaller:      $un"',
    '  Start-Process -FilePath $browser -ArgumentList "--app=`"$appUrl`""',
    '}catch{Write-Host "[!] Installer error: $($_.Exception.Message)";exit 1}',
  ].join('\n');
}

function buildWindows11BatchInstaller(appUrl: string): string {
  const cleanOrigin = appUrl.replace(/["\r\n]/g, '').trim().replace(/\/$/, '');
  const escapedForBatch = cleanOrigin.replace(/%/g, '%%');
  const iconUrl = `${escapedForBatch}/favicon.ico`;
  const encodedPs = encodePowerShellBase64(buildWindows11PowerShellScript());

  const lines = [
    '@echo off',
    'setlocal EnableExtensions',
    'title Saiyan Ascent - Windows 11 Desktop Installer',
    'echo ============================================================',
    'echo   Saiyan Ascent - Windows 11 Desktop Installer',
    'echo ============================================================',
    'echo.',
    `set "SA_APP_URL=${escapedForBatch}"`,
    `set "SA_ICON_URL=${iconUrl}"`,
    `powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedPs}`,
    'if errorlevel 1 (',
    '  echo.',
    '  echo [!] Installation encountered an error. Check details above.',
    '  pause',
    '  exit /b 1',
    ')',
    'echo.',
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
  const { isInstallable, isInstalled, isIOS, isEdge, isEmbeddedFrame, installError, install } =
    usePWAInstall();
  const defaultOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://saiyan-ascent.app';
  const [targetAppUrl, setTargetAppUrl] = useState<string>(defaultOrigin);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [downloadedBat, setDownloadedBat] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : defaultOrigin;
  const nsisCommand = 'npm run build && npx electron-builder --config desktop/electron-builder.yml --win nsis';

  const handleDownloadWindowsInstaller = () => {
    soundEngine.playTransform();
    setDownloadError(null);
    const trimmed = targetAppUrl.trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setDownloadError('Please enter a valid http:// or https:// app URL before downloading.');
      return;
    }
    try {
      const content = buildWindows11BatchInstaller(trimmed);
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Saiyan-Ascent-Win11-Installer.bat';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadedBat(true);
      window.setTimeout(() => setDownloadedBat(false), 3500);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Failed to generate .bat installer.');
    }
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

            {installError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {installError}
              </p>
            )}
          </div>

          {/* Option 2: Download Windows 11 Shortcut Installer (.bat) */}
          <div className="rounded-xl border border-amber-500/40 bg-[#070B14] p-4 space-y-3">
            <div>
              <p className="text-sm font-bold text-white">
                2. Download Windows 11 Desktop Installer (.bat)
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Detects Edge, Chrome, or Brave, resolves Windows 11 / OneDrive Desktop &amp; Start Menu paths, validates the icon, and adds an uninstaller.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <label htmlFor="win11-target-url" className="font-medium text-slate-300">
                  Target App URL
                </label>
                {targetAppUrl !== defaultOrigin && (
                  <button
                    type="button"
                    onClick={() => setTargetAppUrl(defaultOrigin)}
                    className="text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    Reset to current URL
                  </button>
                )}
              </div>
              <input
                id="win11-target-url"
                type="url"
                value={targetAppUrl}
                onChange={(e) => setTargetAppUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-tabular text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {downloadError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {downloadError}
              </p>
            )}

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
