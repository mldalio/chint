// Endpoints de los formularios del sitio. La fuente de los productos (Typesense o fixture) está en
// src/data/typesense.config.js.
export const config = {
  // TODO (equipo): URL del webhook de n8n del formulario de contacto.
  contactEndpoint: null,
  // TODO (equipo): destino del newsletter de 01 Home (webhook de n8n u otro). Sin destino, el formulario avisa que
  // no se pudo suscribir.
  newsletterEndpoint: null,
};
