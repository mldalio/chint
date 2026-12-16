# Collages de la Home (exploración)

Arma un PNG transparente por familia con 3 fotos de producto de la base, el del centro adelante y más grande.

1. `numbered.json`: candidatos por familia (SKU, URL de la foto, n°). Lo generó una revisión de las fotos que cargan y son PNG con transparencia.
2. `node fetch.mjs <n> <n> …` baja las fotos elegidas a `src/` (no se sube).
3. Elegir los 3 n° de cada familia en `SETS` de `compose.mjs` (izquierda, centro, derecha), con su alto relativo y su superposición.
4. `node compose.mjs ../../assets/home/collages` escribe los PNG recortados al contenido.

Elegidos (SKU): Riel DIN NXB-63 4P · NL1-63 4P · NJMC1-16/1P. Caja moldeada NXM-125S/3300 · NXMS-1000H/4300C · NXM-125S/4300B.
Comando motor NS2-25X · NXC-160 · NVF2G-2.2/TD2.
Seccionador (solo 2) NHR17-160/30 · NH40-100/3SZ. Medición DDSU666 · PD666-3S3 · NKG3.
Factor de potencia NWC6-0.4-30-3 · BAGB 450-10(5+5) · JKF8-12.
