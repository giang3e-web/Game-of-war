// Mọi tệp dịch phải đủ khóa, giữ nguyên chỗ điền {…} và thẻ HTML.
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const I = require('../web/js/ngon_ngu.js');

const required = I.requiredKeys();
const vi = Object.assign({}, require('../web/i18n/vi.js'), I.dataStrings());
const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
const tags = (s) => (s.match(/<\/?\w+>/g) || []).sort().join(',');

for (const l of I.LANGS.filter((x) => x.code !== 'vi')) {
  test('tệp dịch đủ và đúng: ' + l.code, () => {
    const T = require(path.join('..', 'web', 'i18n', l.code + '.js'));
    for (const k of required) {
      assert.ok(typeof T[k] === 'string' && T[k].trim(), `${l.code} thiếu ${k}`);
      assert.strictEqual(ph(T[k]), ph(vi[k]), `${l.code} sai chỗ điền ở ${k}`);
      assert.strictEqual(tags(T[k]), tags(vi[k]), `${l.code} sai thẻ ở ${k}`);
    }
    assert.strictEqual(T['lang.name'], l.name);
  });
}

test('mọi khóa giao diện dùng trong mã đều có trong tiếng Việt', () => {
  const fs = require('fs');
  const src = fs.readFileSync(path.join(__dirname, '..', 'web', 'js', 'giao_dien.js'), 'utf8') +
    fs.readFileSync(path.join(__dirname, '..', 'web', 'index.html'), 'utf8');
  const keys = new Set();
  for (const m of src.matchAll(/['"]((?:ui|help|tip|cf|bf|log|eff|mod|reason|posture|weather|element|note|unit|unitlc|unitx|tile|tilelc|tilex|gamenote)\.[a-z_0-9]+)['"]/g)) keys.add(m[1]);
  // Khóa ghép động (như 'help.h' + i) chỉ cần là tiền tố của khóa có thật.
  for (const k of keys) assert.ok(k in vi || Object.keys(vi).some((x) => x.startsWith(k)), 'thiếu khóa ' + k);
});
