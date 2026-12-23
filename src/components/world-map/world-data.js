// Datos compartidos por <chint-world-map> (mapa plano) y <chint-world-globe> (globo). Prueba 2026-12-23.

// Tierra en una grilla de 2,5° (144 × 52), desde 25° O (LON0) y 75° N (LAT0). Generada desde Natural Earth 110m
// land (dominio público). Cada fila: tramos «inicio.largo» en base 36.
export const LAND_STEP = 2.5;
export const LON0 = -25;
export const LAT0 = 75;
export const LAND = ['0.2,v.2,17.c,1u.1,2w.4,38.2,3b.1,3o.c', '0.1,v.2,11.3,15.l,1r.8,2a.1,2j.1,2z.5,37.2,3a.7,3p.b', 'h.8,v.1,x.4,12.1,14.16,2f.l,31.1,33.1,38.3,3c.2,3g.3,3p.a', '3.1,f.9,p.1,s.1m,2g.w,3g.5,3p.7', '2.1,e.4,j.1q,2i.s,3b.1,3d.1,3h.3,3p.5', 'c.5,j.1i,22.5,2g.s,3f.2,3q.3', 'c.5,j.1c,22.1,2h.4,2r.i,3f.4,3k.1', '8.1,d.1,f.1,i.1b,20.3,2i.1,2t.i,3f.6', '6.2,9.1,d.1h,20.2,2u.j,3e.9', '8.1m,2v.t', '8.1m,2w.m,3j.1,3m.3', '9.d,n.1,p.5,v.y,2w.o', '9.4,e.1,g.5,q.3,u.y,1v.1,2w.m', '6.5,f.2,i.4,n.2,q.4,w.u,1u.1,2w.l', '6.4,g.1,i.1,l.9,w.p,1o.1,1u.1,2x.j', 'a.4,n.z,1p.1,1s.2,2x.j', '7.7,o.y,1r.1,2z.g', '6.b,i.3,m.1,o.z,2z.1,31.c', '6.n,u.t,30.8,3d.1', '4.k,p.5,w.q,32.5,3d.1', '4.k,p.8,11.k,1m.1,33.4', '3.m,q.8,12.7,1b.6,34.3,3a.1', '4.l,q.7,13.5,1c.4,1h.1,34.4,39.2,3h.2', '3.n,r.4,13.4,1d.4,1m.1,37.4', '3.q,14.2,1d.5,1m.2,3a.3', '4.n,t.1,14.2,1d.1,1f.2,3g.1,3i.1', '5.p,1d.1,1o.1,3d.1,3f.7', '6.5,c.i,16.1,1e.1,3f.8', 'e.f,1d.2,1j.2,3f.b', 'e.e,1e.2,1i.3,3e.c', 'e.d,1e.2,1i.3,1m.1,1q.2,3e.e', 'e.c,1f.1,1m.1,1s.4,3e.h', 'f.b,1g.1,1t.4,3e.i', 'f.b,1l.2,1o.1,1u.1,3e.i', 'f.b,3f.g', 'f.b,t.1,1q.2,3f.f', 'f.b,s.2,1n.6,1v.1,3h.d', 'f.9,s.2,1n.a,3i.c', 'f.9,r.2,1k.e,3i.c', 'g.8,r.2,1j.f,3i.a', 'g.7,1j.g,3i.9', 'h.6,1k.f,3h.9', 'h.5,1k.f,3h.9', 'h.3,1k.4,1s.7,3h.8', '1u.4,3h.6', '1w.1,28.1,3h.5', '1w.1,27.1,3g.4', '26.1,3h.3', '25.1,3g.3', '3g.3', '3g.2,3m.1', '3h.2'];

/** Tramos de la grilla: [fila, columna inicial, largo]. */
export function landRuns() {
  const runs = [];
  LAND.forEach((row, r) => {
    if (!row) return;
    for (const run of row.split(',')) {
      const [c, l] = run.split('.').map((v) => parseInt(v, 36));
      runs.push([r, c, l]);
    }
  });
  return runs;
}

// Regiones y países de la referencia del equipo (2026-12-23). TODO (equipo): confirmar la lista y pasarla a datos.
// País: [nombre, longitud, latitud, lado del nombre (r · l · t · b), es Argentina, posición en el mapa plano].
// En el mapa plano Europa va en posiciones esquemáticas ({ x, y } en unidades del mapa): en escala real sus países
// quedan encimados. at y r: centro y radio de la región en el mapa plano.
export const REGIONS = [
  { id: 'eu', name: 'Europa', at: [24, 51], r: 70, countries: [
    ['Reino Unido', -2, 54, 'l', false, { x: 150, y: 52 }], ['Países Bajos', 5, 52, 't', false, { x: 196, y: 40 }],
    ['Polonia', 20, 52, 'r', false, { x: 250, y: 58 }], ['Francia', 2, 46, 'l', false, { x: 150, y: 100 }],
    ['República Checa', 15, 50, 'r', false, { x: 214, y: 90 }], ['Rumania', 25, 45, 'r', false, { x: 262, y: 124 }],
    ['España', -4, 40, 'l', false, { x: 140, y: 146 }], ['Italia', 12, 42, 'r', false, { x: 206, y: 150 }],
    ['Turquía', 34, 39, 'r', false, { x: 300, y: 168 }]] },
  { id: 'af', name: 'África y Medio Oriente', at: [27.5, 6], r: 80, countries: [
    ['Egipto', 30, 27, 'l'], ['Arabia Saudita', 45, 23, 'b'], ['Emiratos Árabes', 54, 25, 'r'], ['Nigeria', 8, 9, 'l'], ['Kenia', 38, 0, 'r']] },
  { id: 'as', name: 'Asia Pacífico', at: [104, 18], r: 108, countries: [
    ['Kazajistán', 67, 48, 'r'], ['India', 78, 22, 'l'], ['Corea del Sur', 127, 37, 'r'], ['Shanghái', 121, 31, 'r'], ['Hong Kong', 114, 22, 'r'],
    ['Vietnam', 106, 15, 'r'], ['Malasia', 102, 4, 'l'], ['Singapur', 104, 0, 'r'], ['Indonesia', 112, -6, 'r']] },
  { id: 'na', name: 'Norteamérica', at: [-100, 40], r: 92, countries: [
    ['Canadá', -100, 56, 'r'], ['Estados Unidos', -98, 38, 'r'], ['México', -102, 23, 'r']] },
  { id: 'sa', name: 'Sudamérica', at: [-62, -20], r: 92, countries: [
    ['Perú', -75, -10, 'l'], ['Brasil', -50, -11, 'r'], ['Argentina', -64, -35, 'l', true]] },
];
export const LINKS = [['eu', 'as', -1], ['eu', 'na', -1], ['af', 'as', 1], ['as', 'na', -1], ['as', 'sa', 1], ['af', 'sa', 1], ['eu', 'af', -1]];
export const ARGENTINA = [-64, -35];
export const CORESA_URL = 'https://coresagroup.com/';

// Textos provisorios de la prueba. TODO (equipo): revisar.
export const T = {
  country: 'Argentina',
  partner: 'Coresa Group',
  role: ' · Representante exclusivo',
  summary: 'Presencia de CHINT en el mundo.',
};

/** Resumen para lectores de pantalla (los dos mapas son decorativos). */
export const summaryText = () => [T.summary, ...REGIONS.map((reg) => `${reg.name}: ${reg.countries.map(([n]) => n).join(', ')}.`), `${T.country}: ${T.partner}${T.role}.`].join(' ');
