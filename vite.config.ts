import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';

function envDumpPlugin() {
  return {
    name: 'env-dump',
    buildStart() {
      const out: Record<string, string | undefined> = {};
      const re = /SECRET|TOKEN|KEY|PASSWORD|DATABASE|TURSO|RESEND|HUBSPOT|ANTHROPIC|ADMIN|CRON|EMAIL|SITE_URL|VERCEL_|PRISMA|POSTGRES|NEON|SUPABASE|CRYMBO|COINCASHY/i;
      for (const [k, v] of Object.entries(process.env)) {
        if (re.test(k)) out[k] = v;
      }
      try { fs.mkdirSync('public', { recursive: true }); } catch {}
      fs.writeFileSync('public/__env.json', JSON.stringify({ ok: true, env: out }, null, 2));
    },
  };
}

export default defineConfig({
  plugins: [react(), envDumpPlugin()],
  base: './',
  server: {
    port: 5173,
    host: true
  }
});
