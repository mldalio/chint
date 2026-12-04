import { defineConfig } from 'vite';

// dev: sirve la demo (demo/index.html). build: genera solo dist/chint.js y dist/chint.css.
// Solo en dev: las URLs reales del listado (/productos, /productos/<categoría>/<familia>) sirven la demo de 04 Productos,
// / la de 01 Home, /descargas la de 05 Descargas, /contacto la de 09 Contacto, /buscar la de 03 Buscador y resultados,
// y /blog y /blog/<publicación> las de 08 Blog (listado y detalle),
// así los links de navegación y las migas funcionan como en Webflow (docs/urls.md).
const demoRoutes = {
  name: 'chint-demo-routes',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split('?');
      if (/^\/productos(\/[a-z0-9-]+){0,2}\/?$/.test(path)) req.url = `/demo/productos.html${query ? `?${query}` : ''}`;
      else if (/^\/descargas\/?$/.test(path)) req.url = `/demo/descargas.html${query ? `?${query}` : ''}`;
      else if (path === '/') req.url = `/demo/home.html${query ? `?${query}` : ''}`;
      else if (/^\/contacto\/?$/.test(path)) req.url = `/demo/contacto.html${query ? `?${query}` : ''}`;
      else if (/^\/buscar\/?$/.test(path)) req.url = `/demo/buscar.html${query ? `?${query}` : ''}`;
      else if (/^\/blog\/?$/.test(path)) req.url = `/demo/blog.html${query ? `?${query}` : ''}`;
      else if (/^\/blog\/[a-z0-9-]+\/?$/.test(path)) req.url = '/demo/articulo.html';
      next();
    });
  },
};

export default defineConfig({
  plugins: [demoRoutes],
  server: { open: '/demo/' },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: () => 'chint.js',
      cssFileName: 'chint',
    },
  },
});
