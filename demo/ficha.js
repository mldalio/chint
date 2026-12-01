// Demo de la ficha: toma el slug de ?producto= (en Webflow lo imprime el template del CMS en data-product).
const slug = new URLSearchParams(location.search).get('producto') || 'nxc-25-220v-50-60hz';
const page = document.querySelector('chint-product-page');
const h1 = page.querySelector('h1');
// En la demo el h1 lo arma este script con el SKU (en Webflow es el nombre del ítem del CMS).
fetch('/demo/fixtures/productos.json')
  .then((r) => r.json())
  .then((d) => {
    const p = d.products.find((x) => x.slug === slug);
    if (p) h1.textContent = p.sku;
    else h1.remove();
    document.title = `${p?.sku ?? 'Producto'} · Chint · Demo`;
  });
page.dataset.product = slug;
