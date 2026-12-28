// Storybook de Chint: solo herramienta de desarrollo. No toca vite.config.js ni dist/.
export default {
  framework: '@storybook/web-components-vite',
  stories: ['../.storybook/tokens/*.stories.js', '../src/**/*.stories.js'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // fonts/ se sirve en /fonts, igual que en la demo (misma ruta que usa demo/fonts.css).
  staticDirs: [{ from: '../fonts', to: '/fonts' }],
};
