import { writeMcpSnapshots } from './snapshots.ts';
import { root } from './paths.ts';

await writeMcpSnapshots(root);
