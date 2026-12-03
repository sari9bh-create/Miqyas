import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { twilightReact } from '@salla.sa/twilight-theme-engine/vite';

/**
 * Official Salla Twilight React Theme Vite configuration for Salla CLI (`salla theme dev` / `salla theme build`).
 * Run with: `SALLA_CLI=1 vite` or `npx vite --config salla.vite.config.ts`.
 */
export default defineConfig(async () => ({
  plugins: [
    tailwindcss(),
    ...(await twilightReact({
      localesDir: './locales',
      twilightJson: 'twilight.json',
    })),
  ],
}));
