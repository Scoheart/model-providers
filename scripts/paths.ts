import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const overlayPath = 'data/models/overlay-providers.json';
export const iconsDir = join(root, 'data', 'models', 'icons');
