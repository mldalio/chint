// Solo para la exploración: misma config del repo, con caché propia (node_modules es compartido con la carpeta principal).
import { fileURLToPath } from 'node:url';
import base from '../../vite.config.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
export default { ...base, root, cacheDir: fileURLToPath(new URL('./.vite-cache', import.meta.url)), server: { port: 5191, strictPort: true } };
