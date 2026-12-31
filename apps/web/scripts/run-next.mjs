import { spawn } from 'node:child_process';
import { loadEnvFile } from 'node:process';

/** Runs a Next.js command with the environment file of one network. */
const [network, ...nextArguments] = process.argv.slice(2);

loadEnvFile(`.env.${network}`);

const next = spawn('next', nextArguments, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

next.on('exit', (code) => process.exit(code ?? 1));
