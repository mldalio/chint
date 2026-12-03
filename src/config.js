// Endpoints del sitio. Un solo lugar para cambiar de fuente de datos sin tocar los componentes.
export const config = {
  // TODO (equipo): Typesense no está configurado. Mientras tanto, src/data/productos.js lee el JSON de la demo
  // (generado por scripts/productos.mjs). En producción este archivo no existe: hace falta Typesense.
  productsUrl: '/demo/fixtures/productos.json',
  // TODO (equipo): URL del webhook de n8n del formulario de contacto.
  contactEndpoint: null,
  // TODO (equipo): destino del newsletter de 01 Home (webhook de n8n u otro). Sin destino, el formulario avisa que
  // no se pudo suscribir.
  newsletterEndpoint: null,
};
