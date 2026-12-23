import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {checkTranslation as check} from './index.js'

for (const [a, b, ok] of [
  ['2 m²', '2 m³', false],
  ['5 m²', '5 m', false],
  ['1200 mm AX-500', '1200 cm AX-50', false],
  ['{id} {id}', '{id}', false],
  ['{{user}}', '{{name}}', false],
  ['[a](/x) [b](/x)', '[a](/x)', false],
  ['[a](/x)', '[b](/y)', false],
  ['See https://example.org/1.', 'Vidi https://example.org/1', true],
  ['# Hello', 'Zdravo', false],
  ['`foo()`', '`bar()`', false],
  ['<a href="/x" title="Read">Open</a>', '<a href="/x" title="Čitaj">Otvori</a>', true],
  ['<a href="/x">Open</a>', '<a href="/y">Otvori</a>', false],
  ['x < 20 and y > 10', 'x < 20 i y > 10', true],
  ['-5 °C', '5 °C', false],
  ['A1 is 3 kg', '3 kg ima A1', true],
  ['Size 20 mm', 'Dimenzija 20 minuta', false]
]) test(a + ' vs ' + b, () => assert.equal(check(a,b).ok, ok))
test('reports both model and measurement', () => {
  assert.deepEqual(check('AX-500 2 mm','AX-50 2 cm').issues.map(x=>x.kind), ['code','token'])
})
for (const [name,status] of [['valid',0],['invalid',1],['missing',2]]) {
  test('CLI ' + name, () => {
    const run = spawnSync(process.execPath,['cli.js','examples/source.md','examples/'+name+'.md'],{encoding:'utf8'})
    assert.equal(run.status,status)
    if (status !== 2) assert.equal(JSON.parse(run.stdout).ok,status === 0)
  })
}
