import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderSync,
  Monitor,
  RefreshCw,
  Terminal,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/sound';

const SAVE_KEY = 'saiyan_ascent_save_v1';
const APP_VERSION = '2.0.0';

interface InstallerOptions {
  createDesktopShortcut: boolean;
  createStartMenuShortcut: boolean;
  registerInstalledApp: boolean;
  launchMaximized: boolean;
}

interface SaveSummary {
  exists: boolean;
  warriorName?: string;
  powerLevel?: number;
}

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

function validateAppUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim().replace(/[\r\n"']/g, '');
  if (!/^https?:\/\/.+/i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.href.replace(/\/$/, '');
  } catch {
    return null;
  }
}

function escapePsSingleQuoted(value: string): string {
  return value.replace(/'/g, "''");
}

function buildWindows11PowerShellScript(
  options: InstallerOptions,
  inlineAppUrl?: string
): string {
  const fallbackUrl = inlineAppUrl ? escapePsSingleQuoted(inlineAppUrl) : '';
  const fallbackIco = inlineAppUrl ? escapePsSingleQuoted(`${inlineAppUrl}/favicon.ico`) : '';
  const fallbackPng = inlineAppUrl ? escapePsSingleQuoted(`${inlineAppUrl}/pwa-192x192.png`) : '';

  return [
    "$ErrorActionPreference='Stop'",
    'try {',
    `  $appUrl=if(-not [string]::IsNullOrWhiteSpace($env:SA_APP_URL)){$env:SA_APP_URL}else{'${fallbackUrl}'}`,
    `  $iconUrl=if(-not [string]::IsNullOrWhiteSpace($env:SA_ICON_URL)){$env:SA_ICON_URL}else{'${fallbackIco}'}`,
    `  $pngUrl=if(-not [string]::IsNullOrWhiteSpace($env:SA_PNG_URL)){$env:SA_PNG_URL}else{'${fallbackPng}'}`,
    `  $wantDesktop=$${options.createDesktopShortcut ? 'true' : 'false'}`,
    `  $wantStartMenu=$${options.createStartMenuShortcut ? 'true' : 'false'}`,
    `  $wantAppsReg=$${options.registerInstalledApp ? 'true' : 'false'}`,
    `  $wantMax=$${options.launchMaximized ? 'true' : 'false'}`,
    '  if([string]::IsNullOrWhiteSpace($appUrl)){throw "Missing target app URL."}',
    '  $cands=@(',
    '    (Join-Path ${env:ProgramFiles(x86)} "Microsoft\\Edge\\Application\\msedge.exe"),',
    '    (Join-Path $env:ProgramFiles "Microsoft\\Edge\\Application\\msedge.exe"),',
    '    (Join-Path $env:ProgramFiles "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path ${env:ProgramFiles(x86)} "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path $env:LOCALAPPDATA "Google\\Chrome\\Application\\chrome.exe"),',
    '    (Join-Path $env:ProgramFiles "BraveSoftware\\Brave-Browser\\Application\\brave.exe"),',
    '    (Join-Path $env:LOCALAPPDATA "BraveSoftware\\Brave-Browser\\Application\\brave.exe")',
    '  )',
    '  foreach($rp in @(',
    '    "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\msedge.exe",',
    '    "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe",',
    '    "HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe",',
    '    "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\brave.exe"',
    '  )){',
    '    if(Test-Path $rp){$v=(Get-ItemProperty $rp -EA SilentlyContinue)."(default)";if($v){$cands+=$v}}',
    '  }',
    '  $browser=$cands|Where-Object{$_ -and (Test-Path $_)}|Select-Object -First 1',
    '  if(-not $browser){Write-Host "[!] Microsoft Edge, Google Chrome, or Brave was not found.";exit 1}',
    '  $dir=Join-Path $env:LOCALAPPDATA "SaiyanAscent"',
    '  New-Item -ItemType Directory -Force -Path $dir|Out-Null',
    '  $ico=Join-Path $dir "saiyan-ascent.ico"',
    '  $icoArg="$browser,0"',
    '  $displayIco=$browser',
    '  try{',
    '    [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12',
    '    if(-not [string]::IsNullOrWhiteSpace($iconUrl)){',
    '      Invoke-WebRequest -Uri $iconUrl -OutFile $ico -UseBasicParsing -TimeoutSec 10',
    '      if(Test-Path $ico){',
    '        $b=[System.IO.File]::ReadAllBytes($ico)',
    '        if($b.Length -gt 22 -and $b[0] -eq 0 -and $b[1] -eq 0 -and $b[2] -eq 1 -and $b[3] -eq 0){',
    '          $icoArg="$ico,0";$displayIco=$ico',
    '        }else{Remove-Item $ico -Force -EA SilentlyContinue}',
    '      }',
    '    }',
    '    if(($icoArg -eq "$browser,0") -and -not [string]::IsNullOrWhiteSpace($pngUrl)){',
    '      $pngTmp=Join-Path $dir "saiyan-ascent.png"',
    '      Invoke-WebRequest -Uri $pngUrl -OutFile $pngTmp -UseBasicParsing -TimeoutSec 10',
    '      if(Test-Path $pngTmp){',
    '        $pb=[System.IO.File]::ReadAllBytes($pngTmp)',
    '        if($pb.Length -gt 64 -and $pb[0] -eq 137 -and $pb[1] -eq 80 -and $pb[2] -eq 78 -and $pb[3] -eq 71){',
    '          $hdr=[byte[]](0,0,1,0,1,0,192,192,0,0,1,0,32,0)',
    '          $lenBytes=[System.BitConverter]::GetBytes([uint32]$pb.Length)',
    '          $offBytes=[System.BitConverter]::GetBytes([uint32]22)',
    '          $fs=[System.IO.File]::OpenWrite($ico)',
    '          try{$fs.Write($hdr,0,$hdr.Length);$fs.Write($lenBytes,0,4);$fs.Write($offBytes,0,4);$fs.Write($pb,0,$pb.Length)}finally{$fs.Dispose()}',
    '          $icoArg="$ico,0";$displayIco=$ico',
    '        }',
    '        Remove-Item $pngTmp -Force -EA SilentlyContinue',
    '      }',
    '    }',
    '  }catch{}',
    '  $desk=[Environment]::GetFolderPath("Desktop")',
    '  if(-not $desk -or -not (Test-Path $desk)){$desk=Join-Path $env:USERPROFILE "Desktop";New-Item -ItemType Directory -Force -Path $desk|Out-Null}',
    '  $prog=[Environment]::GetFolderPath("Programs")',
    '  if(-not $prog -or -not (Test-Path $prog)){$prog=Join-Path $env:APPDATA "Microsoft\\Windows\\Start Menu\\Programs";New-Item -ItemType Directory -Force -Path $prog|Out-Null}',
    '  $dLnk=Join-Path $desk "Saiyan Ascent.lnk"',
    '  $sLnk=Join-Path $prog "Saiyan Ascent.lnk"',
    '  $launchArgs="--app=`"$appUrl`" --window-size=1180,760"',
    '  if($wantMax){$launchArgs="$launchArgs --start-maximized"}',
    '  $ws=New-Object -ComObject WScript.Shell',
    '  $targets=@()',
    '  if($wantDesktop){$targets+=$dLnk}',
    '  if($wantStartMenu){$targets+=$sLnk}',
    '  foreach($l in $targets){',
    '    $sc=$ws.CreateShortcut($l)',
    '    $sc.TargetPath=$browser',
    '    $sc.Arguments=$launchArgs',
    '    $sc.WorkingDirectory=Split-Path $browser',
    '    $sc.IconLocation=$icoArg',
    '    $sc.WindowStyle=$(if($wantMax){3}else{1})',
    '    $sc.Description="Saiyan Ascent RPG"',
    '    $sc.Save()',
    '  }',
    '  $un=Join-Path $dir "Uninstall-SaiyanAscent.bat"',
    '  $ul=@(',
    '    "@echo off",',
    '    "setlocal",',
    '    "set `"SA_SILENT=`"",',
    '    "if /i `"%~1`"==`"/silent`" set `"SA_SILENT=1`"",',
    '    "del /f /q `"$dLnk`" 2>nul",',
    '    "del /f /q `"$sLnk`" 2>nul",',
    '    "del /f /q `"$ico`" 2>nul",',
    '    "reg delete `"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\SaiyanAscent`" /f >nul 2>&1",',
    '    "if not defined SA_SILENT echo Saiyan Ascent has been uninstalled from Windows 11.",',
    '    "if not defined SA_SILENT pause",',
    '    "start `"`" /b cmd /c `"ping 127.0.0.1 -n 2 >nul & rmdir /s /q `"`"$dir`"`"`""',
    '  )',
    '  [System.IO.File]::WriteAllLines($un,$ul,[System.Text.Encoding]::ASCII)',
    '  $regPath="HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\SaiyanAscent"',
    '  if($wantAppsReg){',
    '    New-Item -Path $regPath -Force|Out-Null',
    '    Set-ItemProperty -Path $regPath -Name "DisplayName" -Value "Saiyan Ascent"',
    `    Set-ItemProperty -Path $regPath -Name "DisplayVersion" -Value "${APP_VERSION}"`,
    '    Set-ItemProperty -Path $regPath -Name "Publisher" -Value "Saiyan Ascent"',
    '    Set-ItemProperty -Path $regPath -Name "InstallLocation" -Value $dir',
    '    Set-ItemProperty -Path $regPath -Name "DisplayIcon" -Value $displayIco',
    '    Set-ItemProperty -Path $regPath -Name "UninstallString" -Value "`"$un`""',
    '    Set-ItemProperty -Path $regPath -Name "QuietUninstallString" -Value "`"$un`" /silent"',
    '    New-ItemProperty -Path $regPath -Name "NoModify" -Value 1 -PropertyType DWord -Force|Out-Null',
    '    New-ItemProperty -Path $regPath -Name "NoRepair" -Value 1 -PropertyType DWord -Force|Out-Null',
    '    New-ItemProperty -Path $regPath -Name "EstimatedSize" -Value 256 -PropertyType DWord -Force|Out-Null',
    '  }elseif(Test-Path $regPath){',
    '    Remove-Item -Path $regPath -Force -EA SilentlyContinue',
    '  }',
    '  Write-Host "[+] Saiyan Ascent installed for Windows 11!"',
    '  Write-Host "    Browser:          $browser"',
    '  if($wantDesktop){Write-Host "    Desktop Shortcut: $dLnk"}',
    '  if($wantStartMenu){Write-Host "    Start Menu:       $sLnk"}',
    '  if($wantAppsReg){Write-Host "    Apps Registry:    Registered in Windows Settings -> Apps"}',
    '  Write-Host "    Uninstaller:      $un"',
    '  Start-Process -FilePath $browser -ArgumentList $launchArgs',
    '}catch{Write-Host "[!] Installer error: $($_.Exception.Message)";exit 1}',
  ].join('\n');
}

function buildWindows11BatchInstaller(appUrl: string, options: InstallerOptions): string {
  const escapedForBatch = appUrl.replace(/%/g, '%%');
  const iconUrl = `${escapedForBatch}/favicon.ico`;
  const pngUrl = `${escapedForBatch}/pwa-192x192.png`;
  const encodedPs = encodePowerShellBase64(buildWindows11PowerShellScript(options, appUrl));

  const lines = [
    '@echo off',
    'setlocal EnableExtensions',
    'title Saiyan Ascent - Windows 11 Desktop Installer',
    'echo ============================================================',
    `echo   Saiyan Ascent v${APP_VERSION} - Windows 11 Desktop Installer`,
    'echo ============================================================',
    'echo.',
    `set "SA_APP_URL=${escapedForBatch}"`,
    `set "SA_ICON_URL=${iconUrl}"`,
    `set "SA_PNG_URL=${pngUrl}"`,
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

function buildWindows11Ps1Installer(appUrl: string, options: InstallerOptions): string {
  return [
    `# Saiyan Ascent v${APP_VERSION} - Windows 11 PowerShell Installer`,
    '# Right-click -> Run with PowerShell, or execute in Windows Terminal.',
    '',
    buildWindows11PowerShellScript(options, appUrl),
  ].join('\r\n');
}

function buildWindows11OneLiner(appUrl: string, options: InstallerOptions): string {
  const encodedPs = encodePowerShellBase64(buildWindows11PowerShellScript(options, appUrl));
  return `powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedPs}`;
}

function readSaveSummary(): SaveSummary {
  if (typeof window === 'undefined') return { exists: false };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { exists: false };
    const parsed = JSON.parse(raw) as { warriorName?: unknown; powerLevel?: unknown };
    if (!parsed || typeof parsed !== 'object') return { exists: false };
    return {
      exists: true,
      warriorName: typeof parsed.warriorName === 'string' ? parsed.warriorName : undefined,
      powerLevel: typeof parsed.powerLevel === 'number' ? parsed.powerLevel : undefined,
    };
  } catch {
    return { exists: false };
  }
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  const [options, setOptions] = useState<InstallerOptions>({
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    registerInstalledApp: true,
    launchMaximized: false,
  });

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedOneLiner, setCopiedOneLiner] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [downloadedType, setDownloadedType] = useState<'bat' | 'ps1' | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const [saveSummary, setSaveSummary] = useState<SaveSummary>(() => readSaveSummary());
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [needsReload, setNeedsReload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSaveSummary(readSaveSummary());
    setSaveNotice(null);
    setSaveError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const validatedUrl = useMemo(() => validateAppUrl(targetAppUrl), [targetAppUrl]);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : defaultOrigin;
  const nsisCommand = 'npm run build && npx electron-builder --config desktop/electron-builder.yml --win nsis';

  const handleDownloadInstaller = (format: 'bat' | 'ps1') => {
    soundEngine.playTransform();
    setDownloadError(null);
    if (!validatedUrl) {
      setDownloadError('Please enter a valid http:// or https:// app URL before downloading.');
      return;
    }
    if (!options.createDesktopShortcut && !options.createStartMenuShortcut) {
      setDownloadError('Select at least one shortcut location (Desktop or Start Menu).');
      return;
    }
    try {
      if (format === 'bat') {
        const content = buildWindows11BatchInstaller(validatedUrl, options);
        triggerFileDownload(
          'Saiyan-Ascent-Win11-Installer.bat',
          content,
          'text/plain;charset=utf-8'
        );
      } else {
        const content = buildWindows11Ps1Installer(validatedUrl, options);
        triggerFileDownload(
          'Saiyan-Ascent-Win11-Installer.ps1',
          content,
          'text/plain;charset=utf-8'
        );
      }
      setDownloadedType(format);
      window.setTimeout(() => setDownloadedType(null), 3500);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : `Failed to generate .${format} installer.`
      );
    }
  };

  const handleCopyOneLiner = async () => {
    soundEngine.playClick();
    setDownloadError(null);
    if (!validatedUrl) {
      setDownloadError('Enter a valid http:// or https:// URL before copying the PowerShell command.');
      return;
    }
    if (!options.createDesktopShortcut && !options.createStartMenuShortcut) {
      setDownloadError('Select at least one shortcut location (Desktop or Start Menu).');
      return;
    }
    try {
      const cmd = buildWindows11OneLiner(validatedUrl, options);
      await navigator.clipboard.writeText(cmd);
      setCopiedOneLiner(true);
      window.setTimeout(() => setCopiedOneLiner(false), 2500);
    } catch {
      setDownloadError('Clipboard permission blocked. Use the .bat or .ps1 download instead.');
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

  const handleExportSave = () => {
    soundEngine.playClick();
    setSaveError(null);
    setSaveNotice(null);
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) {
        setSaveError('No local save data found yet. Create or train a warrior first.');
        return;
      }
      const parsed = JSON.parse(raw);
      const bundle = {
        app: 'saiyan-ascent',
        version: APP_VERSION,
        saveKey: SAVE_KEY,
        exportedAt: new Date().toISOString(),
        data: parsed,
      };
      triggerFileDownload(
        'saiyan-ascent-save.json',
        JSON.stringify(bundle, null, 2),
        'application/json;charset=utf-8'
      );
      setSaveNotice('Save exported to saiyan-ascent-save.json.');
    } catch {
      setSaveError('Unable to read local save data.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaveError(null);
    setSaveNotice(null);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const candidate =
        parsed &&
        typeof parsed === 'object' &&
        parsed.app === 'saiyan-ascent' &&
        parsed.data &&
        typeof parsed.data === 'object'
          ? (parsed.data as Record<string, unknown>)
          : parsed;

      if (
        !candidate ||
        typeof candidate !== 'object' ||
        Array.isArray(candidate) ||
        (!('warriorName' in candidate) && !('raceId' in candidate) && !('powerLevel' in candidate))
      ) {
        setSaveError('Invalid Saiyan Ascent save file.');
        return;
      }

      window.localStorage.setItem(SAVE_KEY, JSON.stringify(candidate));
      soundEngine.playTransform();
      setSaveSummary(readSaveSummary());
      setNeedsReload(true);
      setSaveNotice('Save imported. Reload the app window to load your transferred warrior.');
    } catch {
      setSaveError('Could not parse save file. Select a valid .json backup.');
    }
  };

  const toggleOption = (key: keyof InstallerOptions) => {
    soundEngine.playClick();
    setDownloadError(null);
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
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
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#0D1320] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0D1320] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Monitor className="h-5 w-5 text-sky-400 shrink-0" />
            <div>
              <h2 id="win11-installer-title" className="font-display text-xl tracking-wide text-white">
                Windows 11 Desktop Installer
              </h2>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                v{APP_VERSION} • App Mode, Start Menu &amp; Settings → Apps Support
              </p>
            </div>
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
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

          {/* Option 2: Windows 11 Shortcut & Apps Registry Installer (.bat / .ps1 / Terminal) */}
          <div className="rounded-xl border border-amber-500/40 bg-[#070B14] p-4 space-y-3">
            <div>
              <p className="text-sm font-bold text-white">
                2. Windows 11 Installer Script &amp; Terminal Command
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Auto-detects Edge, Chrome, or Brave, converts a high-DPI Windows 11 icon, creates OneDrive-aware shortcuts, and registers Saiyan Ascent in Windows 11 Settings → Apps.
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

            {/* Install Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={options.createDesktopShortcut}
                  onChange={() => toggleOption('createDesktopShortcut')}
                  className="h-3.5 w-3.5 accent-amber-400 rounded"
                />
                Desktop Shortcut
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={options.createStartMenuShortcut}
                  onChange={() => toggleOption('createStartMenuShortcut')}
                  className="h-3.5 w-3.5 accent-amber-400 rounded"
                />
                Start Menu Entry
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={options.registerInstalledApp}
                  onChange={() => toggleOption('registerInstalledApp')}
                  className="h-3.5 w-3.5 accent-amber-400 rounded"
                />
                Register in Win 11 Apps List
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={options.launchMaximized}
                  onChange={() => toggleOption('launchMaximized')}
                  className="h-3.5 w-3.5 accent-amber-400 rounded"
                />
                Start Maximized Window
              </label>
            </div>

            {downloadError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {downloadError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDownloadInstaller('bat')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                {downloadedType === 'bat' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Downloaded .bat Installer
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download .bat Installer
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleDownloadInstaller('ps1')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
              >
                {downloadedType === 'ps1' ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Downloaded .ps1 Script
                  </>
                ) : (
                  <>
                    <FileCode2 className="h-4 w-4 text-amber-300" />
                    Download .ps1 Script
                  </>
                )}
              </button>
            </div>

            {/* Zero-SmartScreen Windows Terminal / Win+R Command */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-300">
                  Direct Windows 11 Terminal / Win + R Command (No SmartScreen Warning)
                </span>
                <button
                  type="button"
                  onClick={handleCopyOneLiner}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  {copiedOneLiner ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      Copied Command
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-amber-300" />
                      Copy Win 11 Command
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                If Windows Defender SmartScreen prompts on a downloaded <code>.bat</code> file, click{' '}
                <strong className="text-slate-200">More info → Run anyway</strong> or paste the command above into Windows Terminal / <kbd className="rounded border border-slate-700 bg-slate-900 px-1 py-0.5 text-[10px] text-slate-300">Win + R</kbd>.
              </p>
            </div>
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
              Includes updated <code className="text-slate-200">desktop/main.cjs</code> (single-instance lock, Windows App ID, <kbd className="rounded border border-slate-700 bg-slate-900 px-1 text-[10px] text-slate-300">F11</kbd> fullscreen) and{' '}
              <code className="text-slate-200">desktop/electron-builder.yml</code> to compile a native NSIS <code className="text-slate-200">.exe</code> setup locally:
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

          {/* Section 4: Save Backup & Desktop Transfer */}
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <FolderSync className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-200">
                    4. Save Backup &amp; Desktop Transfer
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Move your warrior progress between your web browser and the standalone Windows 11 desktop app.
                  </p>
                </div>
              </div>
              {saveSummary.exists && (
                <span className="font-mono-tabular text-[11px] text-emerald-300 whitespace-nowrap shrink-0">
                  {saveSummary.warriorName || 'Saved'}
                  {typeof saveSummary.powerLevel === 'number'
                    ? ` • PL ${saveSummary.powerLevel.toLocaleString()}`
                    : ''}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportSave}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                Export Save (.json)
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5 text-sky-400" />
                Import Save (.json)
              </button>

              {needsReload && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reload to Apply Save
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {saveNotice && (
              <p className="rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-xs text-emerald-200">
                {saveNotice}
              </p>
            )}
            {saveError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {saveError}
              </p>
            )}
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
