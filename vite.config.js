import { execSync } from 'node:child_process';
let rev = '?'; try { rev = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* not a checkout */ }
export default {
  base: './',
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  define: { __BUILD_STAMP__: JSON.stringify(`${rev} ${new Date().toISOString().slice(0, 16)}`) },   // which build a report came from (systems/sinkcapture.js)
};
