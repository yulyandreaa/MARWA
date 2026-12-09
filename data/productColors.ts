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
];

export const colorGroupOf = (id: string) => colorGroups.find(g => g.options.some(o => o.id === id));

/** Nombre para mostrar: el del grupo si el producto tiene colores (el color se ve en el selector). */
export const displayName = (p: Pick<Product, 'id' | 'name'>) => colorGroupOf(p.id)?.title ?? p.name;

/** Colores que se ocultan de los listados (todos menos el principal de cada grupo). */
export const hiddenColorIds = colorGroups.flatMap(g => g.options.map(o => o.id).filter(id => id !== g.main));
