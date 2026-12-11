const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('Build 40: Neon and Royal paint opaque playable cells in the common renderer', () => {
  const source=read('src/renderer.js');
  assert.match(source, /if \(skin\.id === 'neon' \|\| skin\.id === 'royal'\) \{[\s\S]*?fillStyle = skin\.id === 'royal' \? '#302416' : '#071b30';[\s\S]*?if \(board\.active\(r, c\)\)/);
  assert.match(source, /this\.ctx\.clearRect\(0, 0, this\.canvas\.width, this\.canvas\.height\)/);
  // G.7.4: ordinary mixed-owner edges remain 1px; only the last edge widens.
  const mixed = source.match(/if \(before != null && after != null && before !== after\) \{([\s\S]*?)\n\s*\}/);
  assert.ok(mixed, 'mixed-owner edge branch');
  assert.match(mixed[1], /this\.ctx\.lineWidth = isLast \? lastWidth : 1;\s*const half = this\.ctx\.lineWidth \/ 2;/);
  assert.match(mixed[1], /const gx = type === 'v' \? half : 0;\s*const gy = type === 'h' \? half : 0;[\s\S]*?createLinearGradient\(x1 - gx, y1 - gy, x1 \+ gx, y1 \+ gy\)/);
  assert.match(mixed[1], /const beforeColor = before === CONSTANTS\.X \? colors\.x : colors\.o;\s*const afterColor = after === CONSTANTS\.X \? colors\.x : colors\.o;/);
  assert.match(mixed[1], /edge\.addColorStop\(0, beforeColor\);\s*edge\.addColorStop\(\.35, beforeColor\);\s*edge\.addColorStop\(\.65, afterColor\);\s*edge\.addColorStop\(1, afterColor\);\s*this\.ctx\.strokeStyle = edge;\s*this\.ctx\.shadowBlur = 0;\s*this\.ctx\.stroke\(\);\s*return;/);
  assert.equal((mixed[1].match(/this\.ctx\.stroke\(\)/g) || []).length, 1);
});

test('Build 40: Android leaves native gestures accessible while hiding only status bar', () => {
  const source=read('android/app/src/main/java/com/rombmaster/game/MainActivity.java');
  assert.match(source, /show\(WindowInsetsCompat\.Type\.navigationBars\(\)\)/);
  assert.match(source, /hide\(WindowInsetsCompat\.Type\.statusBars\(\)\)/);
  assert.doesNotMatch(source, /controller\.hide\(WindowInsetsCompat\.Type\.systemBars\(\)\)/);
  assert.match(source, /Type\.navigationBars\(\) \| WindowInsetsCompat\.Type\.ime\(\)/);
});

test('Build 40: the Home emblem uses one exact square lattice with X/O symbols', () => {
  const html=read('src/index.html');
  const css=read('src/neon-screens.css');
  const match=html.match(/<svg class="neon-logo-rebuilt-board"[\s\S]*?<\/svg>/);
  assert.ok(match,'rebuilt board SVG');
  assert.equal((match[0].match(/<rect x="-?\d+" y="-?\d+" width="80" height="80"/g)||[]).length,16);
  assert.match(match[0],/rm-logo-glow-cyan/);
  assert.match(match[0],/rm-logo-glow-coral/);
  assert.match(css,/\.neon-home-brand > img \{[\s\S]*?mask-image/);
});
