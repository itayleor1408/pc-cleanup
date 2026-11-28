'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFile } = require('child_process');
const norm = p => path.resolve(p).toLowerCase();
const within = (p, root) => norm(p) === norm(root) || norm(p).startsWith(norm(root).replace(/[\\/]$/, '') + path.sep);
const PROGRAM_NAMES = /^(?:ue_\d.*|unreal engine.*|epic games|rockstar games|steamapps|xboxgames|riot games|windowsapps|pc cleanup holding|\$recycle\.bin)$/i;
function appMarker(p, entries) {
  const names = entries.map(e => e.name.toLowerCase());
  return PROGRAM_NAMES.test(path.basename(p)) || names.includes('pyvenv.cfg') || names.includes('.egstore') ||
    names.some(n => /^unins\d*\.exe$/.test(n)) ||
    (names.includes('binaries') && names.includes('content') && names.includes('config')) ||
    (names.some(n => n.endsWith('.exe')) && names.filter(n => n.endsWith('.dll')).length >= 3);
}
function ps(script, env = {}) {
  return new Promise(resolve => {
    if (process.platform !== 'win32') return resolve(null);
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, timeout: 20000, maxBuffer: 8e6, env: { ...process.env, ...env } }, (e, out) => {
        try { resolve(e ? null : JSON.parse(String(out).replace(/^\uFEFF/, ''))); } catch { resolve(null); }
      });
  });
}
async function discoverApps() {
  const result = await ps("[Console]::OutputEncoding=[Text.Encoding]::UTF8;$paths=@('HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*','HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*');@(Get-ItemProperty $paths -ErrorAction SilentlyContinue | Where-Object DisplayName | ForEach-Object { [pscustomobject]@{name=$_.DisplayName;publisher=$_.Publisher;location=$_.InstallLocation;version=$_.DisplayVersion} }) | ConvertTo-Json -Compress");
  const apps = (Array.isArray(result) ? result : result ? [result] : []).map(a => ({ ...a, source: 'Windows installed applications' }));
  const epic = process.env.ProgramData && path.join(process.env.ProgramData, 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests');
  if (epic) try { for (const n of fs.readdirSync(epic).filter(n => n.endsWith('.item'))) {
    try { const a = JSON.parse(fs.readFileSync(path.join(epic, n), 'utf8')); if (a.InstallLocation) apps.push({ name: a.DisplayName || a.AppName, publisher: 'Epic Games', location: a.InstallLocation, source: 'Epic launcher manifest' }); } catch { }
  }} catch { }
  const steamBases = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map(p => path.join(p, 'Steam'));
  for (const base of [...steamBases]) try {
    const vdf = fs.readFileSync(path.join(base, 'steamapps', 'libraryfolders.vdf'), 'utf8');
    for (const match of vdf.matchAll(/"path"\s*"([^"]+)"/g)) steamBases.push(match[1].replace(/\\\\/g, '\\'));
  } catch { }
  for (const base of new Set(steamBases)) try { for (const n of fs.readdirSync(path.join(base, 'steamapps')).filter(n => /^appmanifest_.*\.acf$/.test(n))) {
    const s = fs.readFileSync(path.join(base, 'steamapps', n), 'utf8'), val = k => new RegExp('"' + k + '"\\s*"([^"]+)"').exec(s)?.[1];
    if (val('installdir')) apps.push({ name: val('name'), publisher: 'Steam library', location: path.join(base, 'steamapps', 'common', val('installdir')), source: 'Steam launcher manifest' });
  }} catch { }
  return apps.filter(a => a.name).map(a => ({ ...a, location: a.location && path.isAbsolute(a.location) && norm(a.location) !== norm(path.parse(a.location).root) ? path.resolve(a.location) : null }));
}
function createPolicy({ settings, userData, fixed = [], apps = () => [] }) {
  const systems = () => [process.env.SystemRoot, process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.ProgramData, process.env.APPDATA, process.env.LOCALAPPDATA, userData].filter(Boolean);
  function userReason(p, descendants = false) {
    return (settings().protected || []).find(x => within(p, x.p) || (descendants && within(x.p, p)));
  }
  function owner(p) { return apps().filter(a => a.location && within(p, a.location)).sort((a, b) => b.location.length - a.location.length)[0] || null; }
  function reason(p, { descendants = false, cache = false } = {}) {
    if (!p || !path.isAbsolute(p)) return 'An absolute path is required';
    if (userReason(p, descendants)) return 'Protected by your Keep rule';
    if (cache) return null; // exact allowlisted cache roots are checked by caches.js
    if (norm(path.parse(p).root) === norm(p) || [os.homedir(), path.dirname(os.homedir()), ...fixed].filter(Boolean).some(x => norm(x) === norm(p))) return 'Special folder cannot be changed';
    if (systems().some(x => within(p, x) || (descendants && within(x, p)))) return 'Windows or application data is protected';
    const owning = owner(p); if (owning) return 'Belongs to ' + owning.name + '; use its uninstaller';
    if (descendants && apps().some(a => a.location && within(a.location, p))) return 'Contains an installed application';
    let cur = p;
    while (true) {
      if (PROGRAM_NAMES.test(path.basename(cur))) return 'Game, software, or recovery folder is protected';
      try { if (fs.lstatSync(cur).isSymbolicLink()) return 'Links and junctions cannot be changed'; } catch { }
      const container = [os.homedir(), path.dirname(os.homedir()), path.parse(cur).root, ...fixed].filter(Boolean).some(x => norm(x) === norm(cur));
      try { if (!container && fs.statSync(cur).isDirectory() && appMarker(cur, fs.readdirSync(cur, { withFileTypes: true }))) return 'Application components are protected'; } catch { }
      const parent = path.dirname(cur); if (parent === cur) break; cur = parent;
    }
    return null;
  }
  function inside(p) { return (settings().roots || []).some(r => within(p, r) && norm(p) !== norm(r)); }
  return { reason, owner, inside, userReason };
}
module.exports = { norm, within, appMarker, discoverApps, createPolicy, ps, PROGRAM_NAMES };
