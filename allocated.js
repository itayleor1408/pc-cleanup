'use strict';
const { ps } = require('./safety');
const cache = new Map();
async function allocation(items) {
  if (process.platform !== 'win32') return items;
  const missing = items.filter(f => !f.isDir && !cache.has(f.p + '|' + f.size + '|' + f.mtime));
  for (let offset = 0; offset < missing.length; offset += 40) {
    const chunk = missing.slice(offset, offset + 40);
    const result = await ps("[Console]::OutputEncoding=[Text.Encoding]::UTF8;Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class Allocation { [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode, SetLastError=true)] public static extern uint GetCompressedFileSizeW(string p, out uint high); }';$paths=ConvertFrom-Json $env:PCC_ALLOCATION_PATHS;@($paths | ForEach-Object { $h=[uint32]0;$l=[Allocation]::GetCompressedFileSizeW($_,[ref]$h);$err=[Runtime.InteropServices.Marshal]::GetLastWin32Error();[pscustomobject]@{p=$_;bytes=$(if($l -eq [uint32]::MaxValue -and $err -ne 0){$null}else{[double]$h*4294967296+[double]$l})} }) | ConvertTo-Json -Compress", { PCC_ALLOCATION_PATHS: JSON.stringify(chunk.map(f => f.p)) });
    const rows = Array.isArray(result) ? result : result ? [result] : [];
    for (const f of chunk) cache.set(f.p + '|' + f.size + '|' + f.mtime, rows.find(r => r.p === f.p)?.bytes ?? null);
  }
  return items.map(f => ({ ...f, allocated: f.isDir ? null : cache.get(f.p + '|' + f.size + '|' + f.mtime) ?? null }));
}
module.exports = { allocation };
