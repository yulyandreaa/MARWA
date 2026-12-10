import type {Product} from './shopSeed';

/**
 * 7-dic-2026 · Productos que se venden en varios colores pero se muestran como UNO solo en la tienda.
 * Cada color sigue siendo su propio producto (referencia, fotos, carrito y pedidos por separado);
 * en la tienda solo aparece el `main` y en la ficha se elige el color con el selector.
 * Los demás colores van con `visible: false` para no repetirse en los listados.
 */
export type ColorOption = {name: string; hex: string; id: string};
export type ColorGroup = {title: string; main: string; options: ColorOption[]};

export const colorGroups: ColorGroup[] = [
  {
    title: 'Jack keystone Cat 6',
    main: 'jack-keystone-cat-6-azul',
    options: [
      {name: 'Azul', hex: '#2f6fd6', id: 'jack-keystone-cat-6-azul'},
      {name: 'Rojo', hex: '#e52332', id: 'jack-keystone-cat-6-rojo'},
    ],
  },
  {
    title: 'Bota o capuchón para RJ45',
    main: 'bota-o-capuchon-para-rj45',
    options: [
      {name: 'Gris', hex: '#6b6f76', id: 'bota-o-capuchon-para-rj45'},
      {name: 'Azul', hex: '#2f6fd6', id: 'bota-o-capuchon-para-rj45-azul'},
      {name: 'Rojo', hex: '#e52332', id: 'bota-o-capuchon-para-rj45-rojo'},
    ],
  },
  // 9-dic-2026: amarres plásticos — cada medida en negro y natural como un solo producto (negro principal); el natural se llama «blanco» (pedido de la usuaria)
  {
    title: 'Amarre plástico 10 cm x 2,5 mm',
    main: 'amarre-plastico-10-cm-x-2-5-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-10-cm-x-2-5-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-10-cm-x-2-5-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 15 cm x 3,5 mm',
    main: 'amarre-plastico-15-cm-x-3-5-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-15-cm-x-3-5-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-15-cm-x-3-5-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 20 cm x 4,8 mm',
    main: 'amarre-plastico-20-cm-x-4-8-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-20-cm-x-4-8-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-20-cm-x-4-8-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 25 cm x 4,8 mm',
    main: 'amarre-plastico-25-cm-x-4-8-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-25-cm-x-4-8-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-25-cm-x-4-8-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 30 cm x 4,8 mm',
    main: 'amarre-plastico-30-cm-x-4-8-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-30-cm-x-4-8-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-30-cm-x-4-8-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 40 cm x 7,6 mm',
    main: 'amarre-plastico-40-cm-x-7-6-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-40-cm-x-7-6-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-40-cm-x-7-6-mm-natural'},
    ],
  },
  {
    title: 'Amarre plástico 70 cm x 9,0 mm',
    main: 'amarre-plastico-70-cm-x-9-0-mm-negro',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'amarre-plastico-70-cm-x-9-0-mm-negro'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'amarre-plastico-70-cm-x-9-0-mm-natural'},
    ],
  },
  // 10-dic-2026: espiral de 3/4" en negro y blanco como un solo producto (igual que los amarres)
  {
    title: 'Espiral para cables 3/4"',
    main: 'espiral-para-cables-3-4-pulg-negro-5-m',
    options: [
      {name: 'Negro', hex: '#1f2228', id: 'espiral-para-cables-3-4-pulg-negro-5-m'},
      {name: 'Blanco', hex: '#f4f4f2', id: 'espiral-para-cables-natural-posible-3-4-pulg'},
    ],
  },
];

export const colorGroupOf = (id: string) => colorGroups.find(g => g.options.some(o => o.id === id));

/** Nombre para mostrar: el del grupo si el producto tiene colores (el color se ve en el selector). */
export const displayName = (p: Pick<Product, 'id' | 'name'>) => colorGroupOf(p.id)?.title ?? p.name;

/** Colores que se ocultan de los listados (todos menos el principal de cada grupo). */
export const hiddenColorIds = colorGroups.flatMap(g => g.options.map(o => o.id).filter(id => id !== g.main));

/** 9-dic-2026: color del producto si pertenece a un grupo de colores ("Blanco", "Negro"…), para carrito y resumen. */
export const colorName = (id: string) => colorGroupOf(id)?.options.find(o => o.id === id)?.name;
/** Línea de detalle para carrito / resumen: "Color: Blanco · Presentación: bolsa". */
export const lineDetail = (p: Pick<Product, 'id' | 'unit'>) => [colorName(p.id) && `Color: ${colorName(p.id)}`, p.unit && `Presentación: ${p.unit}`].filter(Boolean).join(' · ');
