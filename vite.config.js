import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { copyFileSync, mkdirSync, existsSync } from 'fs'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'copy-fontawesome',
      closeBundle() {
        const webfontsDir = resolve(__dirname, 'dist/assets/webfonts');
        if (!existsSync(webfontsDir)) {
          mkdirSync(webfontsDir, { recursive: true });
        }
        
        const fonts = [
          'fa-brands-400.woff2',
          'fa-regular-400.woff2',
          'fa-solid-900.woff2',
          'fa-v4compatibility.woff2'
        ];
        
        fonts.forEach(font => {
          const src = resolve(__dirname, `node_modules/@fortawesome/fontawesome-free/webfonts/${font}`);
          const dest = resolve(webfontsDir, font);
          try {
            copyFileSync(src, dest);
            console.log(`Copied ${font}`);
          } catch (err) {
            console.warn(`Warning: Could not copy ${font}`);
          }
        });
      }
    }
  ],
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          // Keep webfonts in their proper location
          if (assetInfo.name && assetInfo.name.endsWith('.woff2')) {
            return 'assets/webfonts/[name][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  }
})
