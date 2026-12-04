# chint-article-step

Figma: [article/step · 1246:3629](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1246-3629) (00 Componentes · Componentes — Blog)

> Paso numerado de una guía o instructivo: número, título y descripción.
> — descripción del componente en Figma

```html
<ol role="list">
  <chint-article-step>
    <span slot="number">1</span>
    Monta los componentes en riel DIN
    <span slot="description">Fija los tres contactores NXC, el relé térmico y el temporizador F5-T2…</span>
  </chint-article-step>
</ol>
```

## Props

| Figma | En código | Valores | Notas |
| --- | --- | --- | --- |
| Number | slot `number` | texto | Figma lo escribe como texto; la página pone el número. |
| Title | contenido (slot por defecto) | texto | |
| Description | slot `description` | texto | |

El host tiene `role="listitem"`: va dentro de un `<ol role="list">` de la página.

## Tokens

- Fila con gap `space/gap/md-lg`; textos con gap `space/gap/xs`.
- Número `role/label-lg-strong` en `color/text/inverse` sobre un círculo `color/bg/inverse` (`radius/full`).
- Título `role/body-strong` en `color/text/primary`; descripción `role/body` en `color/text/secondary`.

## Pendientes (TODO)

- El set está en hex sin variables: círculo #212121 (se usa `color/bg/inverse`), descripción #4d4d4d (`color/text/secondary`).
- Círculo de 36 sin token: se usa el alto de `role/label-lg` + 2 × `space/padding/sm-md` (40).
