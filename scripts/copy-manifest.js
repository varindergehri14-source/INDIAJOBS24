import { copyFile } from 'fs/promises';
import { resolve } from 'path';

const root = resolve(process.cwd());
const manifestPath = resolve(root, 'manifest.json');
const outputPath = resolve(root, 'dist', 'manifest.json');

await copyFile(manifestPath, outputPath);
console.log('Copied manifest.json to dist folder');
