/* Banners verticales de "Lo más vendido en MARWA" en la página de inicio (pedido del cliente, 9-dic-2026).
   Línea escogida por la usuaria: referencia Pinterest de accesorios (fondo azul con círculos concéntricos, producto
   enorme en primer plano, círculos de vidrio con datos), con los dos colores MARWA y título centrado
   (etiqueta de vidrio + línea delgada + línea grande en negrilla). SIN descuentos y SIN barra de redes.
   TEXTOS: solo datos reales del inventario (data/inventario.ts) y de las fichas técnicas (public/fichas). No inventar.
   IMÁGENES (public/assets/vendidos): <id>-escena.webp = foto Magnific hecha a partir de la foto real del producto
   (letras revisadas una a una); <id>-pieza.webp = el mismo producto recortado con Vision, mismo tamaño,
   para poner la luz roja DETRÁS del producto y animarlo sin teñirlo. */
export type BestSellerBanner = {
  id: string;
  kicker: string;
  title: [string, string]; // [línea delgada, línea grande en negrilla]
  text: string;
  badges: [{value: string; unit?: string; label: string}, {value: string; unit?: string; label: string}];
  variant?: 'azul'; // 'azul' = línea gráfica de fibra (fondo azul eléctrico, título a la izquierda, tarjetas de vidrio)
  tags?: string[];
  seal?: string;
  image?: string; // 9-dic-2026: banner final del cliente (imagen completa con textos y botón); reemplaza el diseño en código
  hidden?: boolean; // 9-dic-2026: por ahora solo se muestra cableado estructurado; los otros esperan su propio diseño
};

export const BEST_SELLER_BANNERS: BestSellerBanner[] = [
  {
    id: 'jack-keystone-cat-6-azul',
    image: '/assets/vendidos/jack-keystone-cat-6-azul-banner.webp',
    kicker: 'Cableado estructurado',
    title: ['Jack keystone', 'Cat 6'],
    text: 'Cumple y supera ISO/IEC 11801 y ANSI/TIA-\u2060568-\u2060C.2.', // \u2060: no partir la norma en el guion // ficha técnica
    badges: [{value: '1', unit: 'Gbps', label: 'Velocidad'}, {value: '250', unit: 'MHz', label: 'Ancho de banda'}],
  },
  {
    id: 'patch-cord-fibra-sc-apc-sc-apc-3-m',
    image: '/assets/vendidos/patch-cord-fibra-sc-apc-sc-apc-3-m-banner.webp',
    variant: 'azul',
    kicker: 'Fibra óptica',
    title: ['Patch cord de fibra', 'SC/APC'],
    text: 'Monomodo G657A2, con cable certificado RITEL.', // inventario
    badges: [{value: '3', unit: 'mts', label: 'Longitud'}, {value: '3,0', unit: 'mm', label: 'Diámetro'}], // inventario: "3 m, 3,0 mm"
  },
  {
    id: 'espiral-para-cables-3-4-pulg-negro-5-m',
    hidden: true,
    kicker: 'Línea plástica',
    title: ['Espiral para cables', '3/4″'],
    text: '100 % nylon (PA6), retardante a la llama y apto para la intemperie.', // ficha técnica
    badges: [{value: '5', unit: 'mts', label: 'Por rollo'}, {value: 'PA6', label: 'Nylon'}],
  },
  {
    id: 'tuberia-pvc-sch-40-de-1-pulg-atado-de-15',
    image: '/assets/vendidos/tuberia-pvc-sch-40-de-1-pulg-atado-de-15-banner.webp', // 9-dic-2026: banner final de la usuaria
    kicker: 'Canalización y ductería',
    title: ['Tubería PVC SCH 40', '1″'],
    text: 'Atado de 15 tubos de PVC gris.', // inventario
    badges: [{value: '15', label: 'Tubos por atado'}, {value: 'PVC', label: 'Gris'}],
  },
  {
    id: 'amarre-plastico-15-cm-x-3-5-mm-negro',
    image: '/assets/vendidos/amarre-plastico-15-cm-x-3-5-mm-negro-banner.webp', // 9-dic-2026: banner final de la usuaria
    kicker: 'Línea plástica',
    title: ['Amarre plástico', '15 cm x 3,5 mm'],
    text: 'Resiste 40 lb. Bolsa de 100 unidades, negro.', // inventario
    badges: [{value: '15', unit: 'cm', label: 'Longitud'}, {value: '3,5', unit: 'mm', label: 'Ancho'}],
  },
];
