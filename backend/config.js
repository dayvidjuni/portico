import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

export const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/portico';
export const port = Number(process.env.PORT || 3100);
