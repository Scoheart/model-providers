import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { verifyModelEvidence } from '../src/model-evidence.mjs';
import { prepareModelSubmission } from '../src/model-submission.ts';
import { overlayPath, root } from './paths.ts';

const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
if (git('status', '--porcelain').trim()) throw new Error('Use a clean AI Registry worktree for a submission.');

const original = readFileSync(resolve(root, overlayPath), 'utf8');
const input = JSON.parse(readFileSync(0, 'utf8'));
const { id, overlay, sources } = prepareModelSubmission(original, input);
const evidence = process.argv.includes('--verify-evidence')
  ? await verifyModelEvidence(input)
  : sources;
if (!evidence) {
  console.log(JSON.stringify({ status: 'official_model_evidence_unverified', provider_id: id }));
  process.exit(0);
}
if (overlay === original) {
  console.log(JSON.stringify({ status: 'unchanged', provider_id: id }));
} else {
  writeFileSync(resolve(root, overlayPath), overlay);
  execFileSync(process.execPath, ['scripts/lint-models.ts'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  git('diff', '--check', '--', overlayPath);
  git('add', '--', overlayPath);
  git('commit', '-m', `feat(catalog): update ${id}`, '-m', `Official source evidence:\n${evidence.join('\n')}`, '--', overlayPath);
  console.log(JSON.stringify({ status: 'committed', provider_id: id, commit: git('rev-parse', 'HEAD').trim() }));
}
