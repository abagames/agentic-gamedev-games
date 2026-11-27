// node tests/ablate.cjs [seeds] — backlog D3: the plain shopper with each item forbidden in turn, beside the plain shopper.
// A must-buy shows as a large loss; an item nobody misses shows as none. Run before a hand-over; table to reports/ablation.txt.
const { execFileSync } = require('child_process'), path = require('path'), S = require('../core.js');
const n = process.argv[2] || '12', pols = ['fitHunter'].concat(S.IKEYS.map(k => 'ban_' + k));
const out = execFileSync(process.execPath, [path.join(__dirname, 'element.cjs'), n, pols.join(','), 'base'], { maxBuffer: 1 << 24 }).toString();
const rows = out.trim().split('\n').map(l => l.replace(/ \| stolen.*/, '').replace(/dmg% .*/, '').trim());
require('fs').writeFileSync(path.join(__dirname, '..', 'reports', 'ablation.txt'), rows.join('\n') + '\n'); console.log(rows.join('\n'));
