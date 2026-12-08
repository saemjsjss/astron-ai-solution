import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), '..', 'guard-real-data-cli.mjs');
// Synthetic value built at run time so no line of this file looks like real data.
const PHONE = ['0170', '000', '0001'].join('');

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
function makeRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'guard-cli-'));
  git(dir, 'init', '-q');
  git(dir, 'config', 'user.name', 'tester');
  git(dir, 'config', 'user.email', 'tester.invalid');
  git(dir, 'config', 'core.autocrlf', 'false');
  writeFileSync(join(dir, 'clean.txt'), 'nothing to see here\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'base');
  return dir;
}
function assertBlocked(r) {
  assert.equal(r.status, 1);
  assert.match(r.stderr, /blocked:/);
}
const runCli = (cwd) => spawnSync('node', [CLI], { cwd, encoding: 'utf8' });
function withRepo(fn) {
  const dir = makeRepo();
  try { fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('a staged synthetic phone number blocks the commit', () => {
  withRepo((dir) => {
    writeFileSync(join(dir, 'notes.txt'), `call ${PHONE}\n`);
    git(dir, 'add', 'notes.txt');
    const r = runCli(dir);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /notes\.txt:1/);
  });
});
test('moving a clean file into private/ blocks the commit', () => {
  withRepo((dir) => {
    mkdirSync(join(dir, 'private'));
    git(dir, 'mv', 'clean.txt', 'private/clean.txt');
    assertBlocked(runCli(dir));
  });
});
test('a renamed file with an added synthetic phone number blocks the commit', () => {
  withRepo((dir) => {
    git(dir, 'mv', 'clean.txt', 'renamed.txt');
    writeFileSync(join(dir, 'renamed.txt'), `nothing to see here\n${PHONE}\n`);
    git(dir, 'add', 'renamed.txt');
    const r = runCli(dir);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /renamed\.txt:2/);
  });
});
test('a staged spreadsheet blocks the commit', () => {
  withRepo((dir) => {
    writeFileSync(join(dir, 'list.csv'), 'a,b\n');
    git(dir, 'add', 'list.csv');
    assertBlocked(runCli(dir));
  });
});
test('a clean staged file passes', () => {
  withRepo((dir) => {
    writeFileSync(join(dir, 'ok.txt'), 'hello world\n');
    git(dir, 'add', 'ok.txt');
    assert.equal(runCli(dir).status, 0);
  });
});
test('the check reads the staged content, not the working copy', () => {
  withRepo((dir) => {
    writeFileSync(join(dir, 'x.txt'), `call ${PHONE}\n`);
    git(dir, 'add', 'x.txt');
    writeFileSync(join(dir, 'x.txt'), 'clean again\n');
    assertBlocked(runCli(dir));
  });
});

const BIN = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01, 0x02, 0x00]);
function stage(dir, rel, content) {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), content);
  git(dir, 'add', rel);
}
test('a binary image staged under private/ blocks the commit', () => {
  withRepo((dir) => {
    stage(dir, 'private/x.png', BIN);
    assertBlocked(runCli(dir));
  });
});
test('a binary image staged under Import-Output/ blocks the commit', () => {
  withRepo((dir) => {
    stage(dir, 'Import-Output/y.jpg', BIN);
    assertBlocked(runCli(dir));
  });
});
test('a text file with a synthetic phone number named leak.png blocks the commit', () => {
  withRepo((dir) => {
    stage(dir, 'leak.png', `call ${PHONE}\n`);
    const r = runCli(dir);
    assertBlocked(r);
    assert.match(r.stderr, /leak\.png:1/);
  });
});
test('a genuine binary image elsewhere passes', () => {
  withRepo((dir) => {
    stage(dir, 'assets/logo.png', BIN);
    assert.equal(runCli(dir).status, 0);
  });
});
