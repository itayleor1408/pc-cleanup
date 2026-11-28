// Run with electron on Windows: checks Recycle Bin move + restore + purge.
const { app } = require('electron'); const fs = require('fs'), path = require('path'), os = require('os');
const RB = require('../recycle');
app.whenReady().then(async () => {
  const dir = path.join(os.homedir(), 'Desktop', 'rbtest'); fs.mkdirSync(dir, { recursive: true });
  const a = path.join(dir, 'clip one.mp4'), b = path.join(dir, 'סרטון.mov');
  fs.writeFileSync(a, 'A'.repeat(5000)); fs.writeFileSync(b, 'B'.repeat(7000));
  const r = await RB.recycle([a, b], { [a]: 5000, [b]: 7000 });
  console.log('recycled', JSON.stringify(r));
  console.log('gone after recycle', !fs.existsSync(a), !fs.existsSync(b), 'mapped', r.done.every(d => d.to && fs.existsSync(d.to)));
  const ok = await RB.restore(r.done[0]); console.log('restored a', ok, fs.existsSync(a), fs.readFileSync(a, 'utf8').length === 5000);
  const p2 = await RB.purge(r.done[1]); console.log('purged b', p2, !fs.existsSync(r.done[1].to));
  app.exit(0);
});
