import { defineConfig } from 'vite';

// dev: sirve la demo (demo/index.html). build: genera solo dist/chint.js y dist/chint.css.
// Solo en dev: las URLs reales del listado (/productos, /productos/<categoría>/<familia>) sirven la demo de 04 Productos,
// / la de 01 Home, /descargas la de 05 Descargas, /contacto la de 09 Contacto,
// y /blog y /blog/<publicación> las de 08 Blog (listado y detalle),
// así los links de navegación y las migas funcionan como en Webflow (docs/urls.md).
// Las fotos están en dos hosts y ninguno manda Access-Control-Allow-Origin. El navegador
// las muestra en un <img>, pero no puede leer los bytes para el PDF. En la demo se piden
// por el mismo origen: /chint-img/<host>/<ruta>. En el sitio publicado hace falta CORS. Pendiente (infra).
const IMAGE_HOSTS = new Set(['s3.coresagroup.com', 'imagescoresabucket.s3.amazonaws.com']);

function proxyProductImage(req, res, next) {
  const q = req.url.indexOf('?');
  const path = q === -1 ? req.url : req.url.slice(0, q);
  if (!path.startsWith('/chint-img/')) return next();
  const rest = path.slice('/chint-img/'.length);
  const slash = rest.indexOf('/');
  const host = slash > 0 ? rest.slice(0, slash) : '';
  const filePath = slash > 0 ? rest.slice(slash) : '';
  if (!IMAGE_HOSTS.has(host) || filePath.includes('..') || filePath.includes('\\')) {
    res.statusCode = 400;
    res.end();
    return;
  }
  const search = q === -1 ? '' : req.url.slice(q);
  fetch(`https://${host}${filePath}${search}`).then(async (upstream) => {
    res.statusCode = upstream.status;
    const type = upstream.headers.get('content-type');
    if (type) res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(Buffer.from(await upstream.arrayBuffer()));
  }).catch(() => {
    if (!res.headersSent) res.statusCode = 502;
    res.end();
  });
}

const demoRoutes = {
  name: 'chint-demo-routes',
  configureServer(server) {
    server.middlewares.use(proxyProductImage);
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split('?');
      if (/^\/productos(\/[a-z0-9-]+){0,2}\/?$/.test(path)) req.url = `/demo/productos.html${query ? `?${query}` : ''}`;
      else if (/^\/descargas\/?$/.test(path)) req.url = `/demo/descargas.html${query ? `?${query}` : ''}`;
      else if (path === '/') req.url = `/demo/home.html${query ? `?${query}` : ''}`;
      else if (/^\/contacto\/?$/.test(path)) req.url = `/demo/contacto.html${query ? `?${query}` : ''}`;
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
    // En modo librería Vite minifica nombres y sintaxis pero deja espacios y comentarios: minificar del todo ahorra
    // ~68 kB crudos y ~6 kB brotli (auditoría I11).
    rolldownOptions: { output: { minify: true } },
  },
});
