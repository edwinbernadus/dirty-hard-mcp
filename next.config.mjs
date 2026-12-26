import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

function git(cmd, fallback) {
  try {
    return execSync(cmd, { cwd: projectRoot, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return fallback;
  }
}

const deployVersion = git('git rev-list --count HEAD', '1');
const deploySha = (process.env.VERCEL_GIT_COMMIT_SHA || git('git rev-parse --short HEAD', 'dev')).slice(0, 7);
const deployTime = new Date().toISOString();

export default {
  outputFileTracingRoot: projectRoot,
  env: {
    DEPLOY_VERSION: deployVersion,
    DEPLOY_SHA: deploySha,
    DEPLOY_TIME: deployTime,
  },
};
