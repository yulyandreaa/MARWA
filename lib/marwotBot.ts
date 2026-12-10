/* Cerebro de MARWOT (9-dic-2026): responde SOLO con información publicada en la web
   (inventario de la tienda, categorías, políticas, contacto). No usa IA externa ni inventa datos:
   si la pregunta no coincide con nada, ofrece hablar con un asesor por WhatsApp. */
import {categories, type Product} from '@/data/shopSeed';

export type BotLink = {label: string; href: string; ext?: boolean};
export type BotReply = {text: string; links?: BotLink[]; products?: Product[]};

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const stem = (t: string) => (t.length > 4 && t.endsWith('es') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t);
const tokens = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean).map(stem);

const STOP = new Set(['de', 'la', 'el', 'lo', 'los', 'la', 'un', 'una', 'uno', 'para', 'con', 'por', 'que', 'y', 'o', 'en', 'hay', 'me', 'mi', 'tu', 'su', 'se', 'al', 'del', 'es', 'son', 'tiene', 'tienen', 'vende', 'venden', 'quiero', 'busco', 'necesito', 'precio', 'cuanto', 'cuesta', 'vale', 'valor', 'cual', 'como', 'donde', 'hola', 'buena', 'bueno', 'favor', 'porfa', 'ustede', 'usted', 'marwa', 'producto', 'algun', 'alguna', 'manejan', 'maneja', 'sobre', 'info', 'informacion', 'quisiera', 'saber', 'puedo', 'pueden', 'comprar', 'ver', 'si', 'no', 'a', 'x']);

export const WA_NUMBER = '573102569469';
export const waLink = (msg: string, n = WA_NUMBER) => `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
export const money = (n: number) => new Intl.NumberFormat('es-CO', {style: 'currency', currency: 'COP', maximumFractionDigits: 0}).format(n);

type Intent = {keys: string[]; reply: (ctx: Ctx) => BotReply};
type Ctx = {wa: string; shipping: string};

const has = (q: string, keys: string[]) => keys.filter(k => q.includes(` ${k} `)).length;

const INTENTS: Intent[] = [
  {keys: ['gracias', 'muchas gracias', 'chao', 'adios', 'listo'], reply: () => ({text: '¡Con gusto! Si necesitas algo más, aquí estoy. 🤖'})},
  {keys: ['horario', 'hora', 'abren', 'atienden', 'cierran', 'abierto'], reply: () => ({text: 'Nuestro horario de atención es:\n• Lunes a jueves: 7:30 a.m. – 4:00 p.m.\n• Viernes: 8:00 a.m. – 4:00 p.m.'})},
  {keys: ['contacto', 'contactar', 'telefono', 'celular', 'correo', 'email', 'mail', 'llamar', 'pbx', 'direccion', 'ubicacion', 'ubicado', 'quedan', 'oficina', 'instalacion'], reply: c => ({
    text: 'Puedes contactarnos por:\n• WhatsApp / celular: 310 2569469\n• PBX: 601 6136490\n• Correo: sac@marwa.com.co\n• Dirección: Av. 70 #49-39, Bogotá',
    links: [{label: 'Escribir por WhatsApp', href: waLink('Hola MARWA, quiero más información.', c.wa), ext: true}],
  })},
  {keys: ['envio', 'enviar', 'envian', 'despacho', 'despachan', 'despachar', 'domicilio', 'entrega', 'entregan', 'llega', 'llegan', 'transporte', 'ciudad', 'departamento', 'colombia', 'bogota', 'medellin', 'cali', 'cartagena', 'barranquilla', 'bucaramanga', 'pereira'], reply: c => ({
    text: `Despachamos a todo Colombia: con vehículos propios llevamos tu pedido desde nuestra bodega en Bogotá hasta tu obra o tu bodega. Costo del envío: ${c.shipping}.`,
    links: [{label: 'Cotizar un pedido con envío', href: waLink('Hola MARWA, quiero cotizar un pedido con envío.', c.wa), ext: true}],
  })},
  {keys: ['pago', 'pagar', 'tarjeta', 'pse', 'nequi', 'credito', 'debito', 'medio de pago', 'metodo'], reply: () => ({text: 'En la tienda puedes pagar con:\n• Tarjeta crédito o débito\n• PSE (bancos y Nequi)'})},
  {keys: ['devolucion', 'devolver', 'cambio', 'cambiar', 'reembolso', 'nota credito'], reply: () => ({
    text: 'Para una devolución o cambio el producto debe estar en perfecto estado (sin uso, en su empaque original y completo) y tienes máximo 6 días hábiles desde la factura. No aplica para cable ni productos cortados o hechos a la medida. Si se aprueba, se genera una Nota Crédito para escoger otro producto.',
    links: [{label: 'Ver política de devoluciones', href: '/tienda/devoluciones'}],
  })},
  {keys: ['garantia', 'defecto', 'danado', 'falla', 'garantizado'], reply: () => ({
    text: 'Todos nuestros productos tienen garantía legal de 12 meses desde la entrega (o la del fabricante, si es mayor). Cubre defectos de fabricación y fallas dentro de las especificaciones; no cubre mala instalación, uso fuera de especificación ni daños externos.',
    links: [{label: 'Ver garantía y devoluciones', href: '/tienda/devoluciones'}],
  })},
  {keys: ['pqrs', 'queja', 'reclamo', 'peticion', 'sugerencia'], reply: () => ({text: 'Puedes radicar tu petición, queja, reclamo o sugerencia en nuestro formulario de PQRS.', links: [{label: 'Ir a PQRS', href: '/tienda/pqrs'}]})},
  {keys: ['mi pedido', 'pedido', 'orden', 'rastrear', 'estado', 'comprobante', 'mis compra'], reply: () => ({text: 'Puedes ver el estado de tus pedidos en tu cuenta, en la pestaña "Pedidos".', links: [{label: 'Ver mis pedidos', href: '/tienda/cuenta?tab=pedidos'}]})},
  {keys: ['distribuidor', 'distribuir', 'distribucion', 'revender', 'reventa', 'aliado', 'vincular', 'vinculacion', 'mayorista', 'por mayor'], reply: c => ({
    text: '¡Conviértete en distribuidor MARWA! Déjanos tus datos y nuestro equipo comercial te contactará para iniciar tu vinculación.',
    links: [{label: 'Quiero ser distribuidor', href: waLink('Hola MARWA, quiero ser distribuidor.', c.wa), ext: true}],
  })},
  {keys: ['asesor', 'humano', 'persona', 'vendedor', 'comercial', 'whatsapp', 'hablar con', 'cotizar', 'cotizacion'], reply: c => ({
    text: 'Te comunico con un asesor de MARWA por WhatsApp. Si un producto dice "Precio por confirmar", el asesor te lo cotiza.',
    links: [{label: 'Hablar con un asesor', href: waLink('Hola MARWA, quiero hablar con un asesor.', c.wa), ext: true}],
  })},
  {keys: ['categoria', 'linea', 'catalogo', 'que venden', 'que vende', 'que productos', 'que manejan', 'portafolio'], reply: () => ({
    text: `Manejamos estas líneas:\n${categories.map(c => `• ${c.name}: ${c.description}`).join('\n')}`,
    links: [{label: 'Ver todo el catálogo', href: '/tienda?vista=todos'}],
  })},
  {keys: ['quienes son', 'quien es', 'que es marwa', 'empresa', 'bodega'], reply: () => ({
    text: 'MARWA · Redes y Energía ofrece cableado estructurado, fibra óptica, línea plástica, HDTV, canalización y metalmecánica. Tenemos bodega en Bogotá y despachamos a todo Colombia.',
    links: [{label: 'Ir a la tienda', href: '/tienda'}],
  })},
];

const CAT_KEYS: Record<string, string[]> = {
  cableado: ['cableado', 'utp', 'ftp', 'lszh', 'multifilar', 'cable de red', 'red', 'redes', 'patch', 'jack', 'cat'],
  fibra: ['fibra', 'optica', 'adss', 'drop', 'om3', 'monomodo', 'multimodo', 'herraje', 'herrajeria', 'ftth'],
  plastica: ['plastica', 'amarre', 'espiral', 'caja de paso', 'prensa', 'face plate', 'faceplate', 'organizador'],
  hdtv: ['hdtv', 'hdmi', 'extender', 'splitter', 'video', 'television'],
  canalizacion: ['canalizacion', 'ducteria', 'canaleta', 'tuberia', 'tubo', 'emt', 'imc', 'sch', 'ducto', 'bandeja'],
  metalmecanica: ['metalmecanica', 'rack', 'gabinete'],
};

function productText(p: Product) {
  return {name: tokens(`${p.name} ${p.sku}`), rest: tokens(`${p.description} ${p.features.join(' ')} ${Object.values(p.specs ?? {}).join(' ')}`)};
}

function searchProducts(q: string, list: Product[]) {
  const qt = tokens(q).filter((t, i, a) => !STOP.has(t) && a.indexOf(t) === i);
  if (!qt.length) return [];
  const docs = list.map(p => ({p, ...productText(p)}));
  const df = (t: string) => docs.filter(d => d.name.includes(t) || d.rest.includes(t)).length;
  const idf = Object.fromEntries(qt.map(t => [t, Math.log(1 + docs.length / (1 + df(t)))]));
  return docs
    .map(d => {
      let score = 0, hits = 0;
      for (const t of qt) {
        if (d.name.includes(t)) { score += 2 * idf[t]; hits++; } else if (d.rest.includes(t)) { score += idf[t]; hits++; }
      }
      return {p: d.p, score, hits};
    })
    .filter(r => r.hits > 0 && r.hits >= Math.min(qt.length, 2) - (qt.length > 3 ? 1 : 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(r => r.p);
}

export function answer(raw: string, products: Product[], ctx: Ctx): BotReply[] {
  const q = ` ${tokens(raw).join(' ')} `;
  const list = products.filter(p => p.visible);
  const replies: BotReply[] = [];

  if (!q.trim()) return [{text: 'Escríbeme tu pregunta y te ayudo. 🙂'}];

  const ranked = INTENTS.map(i => ({i, n: has(q, i.keys.map(k => tokens(k).join(' ')))})).filter(r => r.n > 0).sort((a, b) => b.n - a.n);
  const cat = Object.entries(CAT_KEYS).map(([id, ks]) => ({id, n: has(q, ks.map(k => tokens(k).join(' ')))})).filter(r => r.n > 0).sort((a, b) => b.n - a.n)[0];
  const found = searchProducts(raw, cat ? list.filter(p => p.category === cat.id) : list);
  const foundAny = found.length ? found : searchProducts(raw, list);

  if (ranked.length) replies.push(ranked[0].i.reply(ctx));

  if (foundAny.length && !(ranked.length && !cat && ranked[0].n >= 2)) {
    replies.push({text: foundAny.length === 1 ? 'Encontré este producto en nuestra tienda:' : 'Encontré estos productos en nuestra tienda:', products: foundAny});
  } else if (cat && !foundAny.length) {
    const c = categories.find(x => x.id === cat.id)!;
    const inCat = list.filter(p => p.category === c.id);
    replies.push({
      text: `${c.name}: ${c.description}\nSubcategorías: ${c.subs.join(', ')}.` + (inCat.length ? '' : '\nPor ahora no hay referencias publicadas en la tienda; un asesor te puede cotizar.'),
      products: inCat.slice(0, 3),
      links: [{label: `Ver ${c.name}`, href: `/tienda?categoria=${c.id}`}, ...(inCat.length ? [] : [{label: 'Cotizar con un asesor', href: waLink(`Hola MARWA, quiero cotizar: ${raw}`, ctx.wa), ext: true}])],
    });
  }

  if (/^\s*(hola|buena|bueno|hey|saludo)/.test(q) && !replies.length) {
    return [{text: '¡Hola! Soy MARWOT, el asistente de MARWA. Pregúntame por productos, envíos, pagos, garantía o cómo ser distribuidor.'}];
  }

  if (!replies.length) {
    return [{
      text: 'No encontré esa información en nuestra página. Solo puedo responder con lo que está publicado en la web de MARWA. Un asesor te puede ayudar con eso.',
      links: [{label: 'Hablar con un asesor', href: waLink(`Hola MARWA, tengo una pregunta: ${raw}`, ctx.wa), ext: true}],
    }];
  }
  return replies;
}
