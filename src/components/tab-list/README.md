# chint-tab-list

Figma: [tab/list · 1178:15242](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1178-15242) · Ficha: [doc/tab-list](https://www.figma.com/design/nXF3np2alZS19qd64wv1LX/Wireframes---CHINT?node-id=1369-4008) (página 00 Documentación)

> Barra de pestañas: línea inferior y un slot "Tabs" donde van instancias de tab. Corta lo que no entra (en mobile se desplaza en horizontal).
> — descripción del componente en Figma

```html
<chint-tab-list aria-label="Ficha">
  <chint-tab slot="tabs" size="md" active>Especificaciones</chint-tab>
  <chint-tab slot="tabs" size="md">Accesorios</chint-tab>
</chint-tab-list>
```

## Props

| Figma | En código | Valores | Por defecto | Notas |
| --- | --- | --- | --- | --- |
| Tabs (slot) | slot `tabs` | `<chint-tab>` | — |  |
| — | `aria-label` | texto | — | Nombre del grupo. |
| — | `.selected` · `.selectedIndex` · `select(tab)` |  |  | Leer o cambiar la activa desde JS. |

## Tokens

- Fondo `color/bg/page` con línea inferior `color/border/default` de `border/default`.
- Gap `space/gap/xl` entre pestañas.
- Lo que no entra se desplaza en horizontal, sin barra visible; el anillo de foco no se recorta.

## Comportamiento

- Rol `tablist` (ElementInternals).
- Clic, Enter y Espacio activan una pestaña. Flechas, Inicio y Fin mueven el foco y activan (activación automática). Solo la activa entra con Tab.
- Emite `change` cuando cambia la activa. Quien la usa muestra el panel que corresponde (los paneles no están en Figma).

## Pendientes (TODO)

- Gap enlazado al primitivo `space/32`: se usa `space/gap/xl` (fluido de 24 a 32).
- Paneles de contenido: no están en Figma.
