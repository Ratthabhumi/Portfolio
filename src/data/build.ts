import { execSync } from 'node:child_process';

const git = () => {
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
};

/** Read when the site is built, so the status line on the home page is always true. */
export const build = {
  date: new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' }),
  commit: (process.env.GITHUB_SHA || git()).slice(0, 7),
};
