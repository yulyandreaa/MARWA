'use client';

import Image from 'next/image';
import {LOGO_BARS} from '@/data/logoMarwa';
import {Fragment, type ReactNode, useEffect, useRef, useState} from 'react';
import {Icon} from '@/components/premium/Icons';
import {waLink} from '@/components/premium/SiteChrome';
import {ProductTile} from '@/components/premium/Sections';
import {MarwaCard} from '@/components/shop/ShopUI';
import {addToCart, useProducts} from '@/lib/shop';
import {useSettings} from '@/lib/settings';
import {money, priceText} from '@/lib/format';
import {categories} from '@/data/shopSeed';
import {BEST_SELLER_IDS} from '@/data/bestSellers';

/**
 * Portada de la tienda con la estructura del home de LUMINA (11 secciones, mismo orden y medidas):
 * hero en carrusel, pestañas con productos, banda destacada, franja móvil, 2 promos cuadradas,
 * frase de marca 50/50, carril de productos, banda a todo el ancho, 3 tarjetas, asesoría 50/50 y cierre.
 * Aquí manda el producto: el home de MARWA es el que cuenta la empresa con video y ambiente.
 */
export function StoreLanding() {
  return (
    <>
      {/* 20-nov-2026: orden nuevo con jerarquía de tamaños (estilo Homecenter):
          muy grande → pequeño → mediano → delgado → carril → 4 pequeñas → grande → 2 medianas → grande → 3 pequeñas → grande */}
      <HeroSlides/>
      <LineTabs/>
      <PromoGrid/>
      {/* 20-nov: franja móvil retirada a pedido de la usuaria */}
      <BestSellers/>
      {/* "Soluciones por tipo de proyecto" (ProjectTiles) retirada el 24-nov-2026 a pedido del cliente; el código sigue abajo */}
      <BrandQuote/>
      <DuoBanners/>
      <FeaturedBand/>
      {/* "Un portafolio. Infinitas conexiones." (ShopCards) retirada el 24-nov-2026: el bodegón ahora es un banner principal */}
      <ServiceTiles/>
      <Advisor/>
      <Faq/>
    </>
  );
}

/* 1 · Hero en carrusel: 16:9, alto min(82svh, 768px) */
/* Fotos de producto sin empaque (Magnific, con fotos reales de MARWA como referencia). theme = color del texto */
const heroSlides: {image: string; mobile?: string; theme: string; bg: string; pos: string; eyebrow: string; title: string; text: string; cta: string; href: string; layout?: string; chips?: boolean | 'float'; cards?: boolean; titleNode?: 'marwot' | 'aliado'}[] = [
  /* 24-nov-2026: el bodegón del portafolio pasa a ser banner principal, con más luz (Magnific, productos reales con su marca).
     Los otros 3 banners quedan guardados abajo por si se quieren volver a usar. */
  /* 3-dic-2026: el mismo bodegón v5 (fondo con luces que le gusta al cliente) + el arco con puntos azul → rojo del banner
     de referencia, agregado con Magnific; los productos son los del v5 pegados encima (la IA alteraba los textos de los carretes).
     Hay 4 variantes del arco: hero-p-bodegon-v7-1 … v7-4; la v8 es la v7-4 con el arco más difuminado (pedido del usuario).
     Las categorías alrededor del arco van en código (BodegonChips). La v5 queda de respaldo. */
  {image: '/assets/hero-p-bodegon-v8.jpg', chips: true, mobile: '/assets/tienda-bodegon-movil-v1.jpg', layout: 'shrink', theme: 'light', bg: 'linear-gradient(180deg, rgb(211,223,248) 0%, rgb(218,226,248) 25%, rgb(219,227,249) 50%, rgb(207,215,245) 75%, rgb(218,227,247) 100%)', pos: '70% 50%', eyebrow: '', title: 'Un portafolio.|*Infinitas~conexiones.', text: 'Soluciones en conectividad, infraestructura y energía para proyectos que no se detienen.', cta: 'Explorar portafolio', href: '/tienda?vista=todos'},
  /* 9-dic-2026: el oscuro (MARWOT con fibra) va en la mitad para intercalar claro / oscuro / claro */
  {image: '/assets/hero-p-fibra-personaje-v2.jpg', mobile: '/assets/tienda-marwot-movil-v1.jpg', theme: 'dark', bg: 'linear-gradient(180deg, rgb(4,14,44) 0%, rgb(6,20,58) 50%, rgb(8,26,70) 100%)', pos: '70% 50%', eyebrow: '', title: 'MARWOT te conecta con todo lo que necesitas',
    /* 3-dic-2026: juego tipográfico (referencias del usuario). 3 diseños para escoger: /tienda?tipo=1|2|3 */
    titleNode: 'marwot', text: 'Cableado, fibra óptica, canalización y más, con despacho a los 32 departamentos.', cta: 'Explorar la tienda', href: '/tienda?vista=todos'},
  /* 3-dic-2026: 3ª propuesta = MARWOT protagonista con pocos productos (Magnific, opción 3) y categorías flotando a su alrededor.
     La v1 (MARWOT montado sobre el bodegón v8) se sintió muy cargada. */
  /* 9-dic-2026: v7 = imagen hecha por la usuaria en ChatGPT, con el borde derecho fundido al lavanda del slide con el MARWOT oficial (1536×1024 → 2257×1513); móvil v2 sale de la misma */
  {image: '/assets/hero-p-bodegon-marwot-v7.jpg', cards: true, mobile: '/assets/tienda-marwot-categorias-movil-v3.jpg', layout: 'shrink', theme: 'light', bg: 'linear-gradient(180deg, rgb(211,223,248) 0%, rgb(218,226,248) 25%, rgb(219,227,249) 50%, rgb(207,215,245) 75%, rgb(218,227,247) 100%)', pos: '70% 50%', eyebrow: '', title: 'Seis líneas. Un solo aliado.', titleNode: 'aliado', text: 'Todo lo que tu proyecto necesita, con el respaldo y la asesoría de MARWA.', cta: 'Ver categorías', href: '/tienda?vista=todos'},
];
/* banners anteriores, guardados (24-nov-2026):
  {image: '/assets/hero-p-patch-cord-v2-hq.jpg', theme: 'light', bg: 'linear-gradient(180deg, rgb(237,246,252) 0%, rgb(240,247,252) 30%, rgb(227,240,250) 55%, rgb(224,237,249) 75%, rgb(228,241,250) 100%)', pos: '70% 50%', eyebrow: 'Cableado estructurado', title: 'Cada punto de tu red, bien conectado', text: 'Cable UTP, patch cord, patch panel y accesorios.', cta: 'Comprar cableado', href: '/tienda?categoria=cableado'},
  {image: '/assets/hero-p-fibra-v2-hq.jpg', theme: 'dark', bg: 'linear-gradient(180deg, rgb(2,9,25) 0%, rgb(2,14,34) 30%, rgb(8,30,66) 50%, rgb(6,24,52) 75%, rgb(28,28,60) 100%)', pos: '70% 50%', eyebrow: 'Tienda MARWA', title: 'Soluciones integrales en redes y energía', text: 'Un portafolio completo para la infraestructura de tus proyectos.', cta: 'Ver soluciones', href: '/tienda?vista=todos'},
  {image: '/assets/hero-p-jacks-colores-v2.jpg', layout: 'center', theme: 'light', bg: 'linear-gradient(180deg, rgb(226,234,248) 0%, rgb(232,239,250) 50%, rgb(222,231,247) 100%)', pos: '50% 50%', eyebrow: 'Jack keystone Cat 6', title: 'Cada conexión, en los colores|de tu red', text: 'Jack keystone Cat 6 MARWA, en azul y rojo', cta: 'Comprar ahora', href: `/tienda?categoria=cableado&tipo=${encodeURIComponent('Accesorios pasivos')}`},
*/


/* 3-dic-2026: categorías alrededor del arco del bodegón (como el banner de referencia del cliente).
   El arco de hero-p-bodegon-v8.jpg es un círculo medido en la imagen: centro (65.35 %, 57.55 %) del ancho/alto y
   radio 28.69 % del ancho (= 57.38 % del alto, la imagen es 2:1). Cada categoría lleva un punto sobre el arco
   (azul a la izquierda, rojo a la derecha, como el arco) y su píldora por fuera. Solo computador (≥1200 px). */
const BODEGON_ARC = {cx: 65.35, cy: 57.55, rx: 28.69, ry: 57.38};
const bodegonChips: {id: string; name: [string, string?]; deg: number; icon: string}[] = [
  {id: 'cableado', name: ['Cableado', 'estructurado'], deg: 128, icon: 'M12 4.5a2 2 0 1 0 0 .01M5.5 18a2 2 0 1 0 0 .01M18.5 18a2 2 0 1 0 0 .01M12 6.5v4.5M12 11l-5.2 5.4M12 11l5.2 5.4'},
  {id: 'fibra', name: ['Fibra', 'óptica'], deg: 164, icon: 'M12 20V10M12 10 7 4M12 10l5-6M12 10 4.5 7.5M12 10l7.5-2.5M12 10 9.5 3.5M12 10l2.5-6.5'},
  {id: 'hdtv', name: ['HDTV'], deg: 194, icon: 'M4 5.5h16v10H4zM9 19h6M12 15.5V19'},
  {id: 'metalmecanica', name: ['Metalmecánica'], deg: 52, icon: 'M6 3.5h12v17H6zM9 7.5h6M9 11h6M9 14.5h6'},
  {id: 'plastica', name: ['Línea', 'plástica'], deg: 16, icon: 'M4 8.5 12 4l8 4.5-8 4.5zM4 8.5V15l8 4.5 8-4.5V8.5M12 13v6.5'},
  {id: 'canalizacion', name: ['Canalización', 'y ductería'], deg: -14, icon: 'M3.5 8h17M3.5 12h17M3.5 16h17M3.5 6v12M20.5 6v12'},
];

/* Categorías sueltas alrededor de MARWOT (banner 3, hero-p-bodegon-marwot-v2.jpg): punto de anclaje en % de la imagen
   y lado del chip; alturas distintas a cada lado para que se vea dinámico. */
const FLOAT_CHIPS: Record<string, [number, number, 'l' | 'r', number]> = { // x %, y %, lado, inclinación (°) — hero-p-bodegon-marwot-v3.jpg
  cableado: [45, 15, 'l', -6], fibra: [42, 40, 'l', 4], hdtv: [36, 58, 'l', -4],
  metalmecanica: [70, 11, 'r', 5], plastica: [77, 35, 'r', -5], canalizacion: [79, 60, 'r', 4],
};

function BodegonChips({float = false}: {float?: boolean}) {
  return (
    <span className={`lx-hero-chips${float ? ' is-float' : ''}`}>
      {bodegonChips.map((c, k) => {
        const a = (c.deg * Math.PI) / 180;
        let x = BODEGON_ARC.cx + BODEGON_ARC.rx * Math.cos(a), y = BODEGON_ARC.cy - BODEGON_ARC.ry * Math.sin(a);
        let side = Math.cos(a) < 0 ? 'l' : 'r';
        let tilt = 0;
        if (float) [x, y, side, tilt] = FLOAT_CHIPS[c.id];
        return (
          <Fragment key={c.id}>
            <i className={`bc-dot is-${side}`} style={{left: `${x}%`, top: `${y}%`, ['--k' as string]: k}} aria-hidden="true"/>
            <a className={`bc-chip is-${side}`} href={`/tienda?categoria=${c.id}`} style={{left: `${x}%`, top: `${y}%`, ['--k' as string]: k, ['--tilt' as string]: `${tilt}deg`}}>
              <span className="bc-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={c.icon}/></svg></span>
              <b>{c.name[0]}{c.name[1] && <><br/>{c.name[1]}</>}</b>
            </a>
          </Fragment>
        );
      })}
    </span>
  );
}

/* 4-dic-2026: banner 3 — el cliente pidió quitar los stickers alrededor de MARWOT y poner las 6 líneas como una fila
   de tarjetas abajo (foto + nombre + qué incluye). Solo computador (≥1200 px); en celular sigue la imagen vertical. */
const bannerCards: {id: string; name: string; text: string}[] = [
  {id: 'cableado', name: 'Cableado estructurado', text: 'UTP, FTP, LSZH y conectividad'},
  {id: 'fibra', name: 'Fibra óptica', text: 'Monomodo, multimodo y herrajería'},
  {id: 'metalmecanica', name: 'Metalmecánica', text: 'Racks y gabinetes'},
  {id: 'plastica', name: 'Línea plástica', text: 'Amarres, cajas y organizadores'},
  {id: 'canalizacion', name: 'Canalización y ductería', text: 'Canaletas, tubería y bandejas'},
  {id: 'hdtv', name: 'HDTV', text: 'Cables, extender y splitter'},
];
/* 4 formas de integrar las categorías para comparar (4-dic-2026): /tienda?banner=3&cats=1|2|3|4
   1 · barra de vidrio · 2 · bajo el texto (columna izquierda) · 3 · sin caja, sobre una línea de luz · 4 · base del banner a todo lo ancho */
const CATS_ESTILO = '3'; // escogida por la usuaria (4-dic-2026): sin caja, productos sobre una línea de luz azul → rojo
function BannerCards() {
  return (
    <span className="pm-wrap lx-hero-cards">
      <span className="hc-bar" onTouchStart={e => e.stopPropagation()} onTouchEnd={e => e.stopPropagation()}>{/* deslizar los chips en celular no cambia de banner */}
        {bannerCards.map((c, k) => (
          <a key={c.id} className={`hc-card is-${k < 3 ? 'l' : 'r'}`} href={`/tienda?categoria=${c.id}`}>
            {/* 4-dic-2026: íconos de línea en vez de fotos (pedido de la usuaria); las fotos recortadas siguen en /assets/linea-*-recorte.png */}
            <span className="hc-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={bodegonChips.find(b => b.id === c.id)!.icon}/></svg></span>
            <span className="hc-t"><b>{c.name}</b><small>{c.text}</small></span>
          </a>
        ))}
      </span>
    </span>
  );
}

/* Título de MARWOT: 3 diseños tipográficos (3-dic-2026). Se escoge con MARWOT_TIPO o /tienda?tipo=N para comparar. */
const MARWOT_TIPO = '3'; // escogido por el usuario (3-dic-2026), con "necesitas" en neón rojo
const marwotTitles: Record<string, ReactNode> = {
  // 1 · bloques de resaltado: MARWOT gigante, "te conecta" en bloque azul
  '1': <><b className="mt1-name">MARWOT</b><i className="mt1-row"><b className="mt1-hl">te conecta</b></i><i className="mt1-row">con todo lo que</i><i className="mt1-row">necesitas</i></>,
  // 2 · titular limpio con "necesitas" en rojo y trazo de pincel debajo
  '2': <><i className="mt2-name">MARWOT</i><i>te conecta con</i><i>todo lo que</i><i className="mt2-key">necesitas<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16C70 6 160 4 296 10c-60 2-150 6-230 12" fill="none" stroke="#e52332" strokeWidth="7" strokeLinecap="round"/></svg></i></>,
  // 3 · píldora pequeña + titular gigante, "necesitas" en contorno
  '3': <></>, // se arma en marwotTitle(): depende de la opción de arriba
};
/* Parte de arriba del diseño 3 ("MARWOT te conecta"): 3 opciones (3-dic-2026). Se escoge con MARWOT_ARRIBA o /tienda?arriba=N.
   La píldora original con punto rojo no convenció. */
const MARWOT_ARRIBA = '3'; // escogida por el usuario (3-dic-2026): isotipo MARWA + divisor
const marwotTitle = (tipo: string, arriba: string) => tipo === '3'
  ? <><MarwotTop arriba={arriba}/><i className="mt3-big">Todo lo que</i><i className="mt3-big mt3-out">necesitas</i></>
  : marwotTitles[tipo];
/* Banner 3 (3-dic-2026): diagramación distinta al bodegón — "Seis líneas" como sticker rojo inclinado (igual que las
   etiquetas de categorías), "Un solo" en azul oscuro y "aliado." grande en degradado azul con subrayado de luz. */
/* 3 estilos para comparar (3-dic-2026): /tienda?banner=3&aliado=1|2|3; el escogido queda en ALIADO_ESTILO. */
const ALIADO_ESTILO = '4'; // escogido por el usuario (3-dic-2026): "Seis líneas, / un solo aliado." (aliado arriba)
const aliadoTitles: Record<string, ReactNode> = {
  // 1 · número protagonista: un "6" gigante rojo junto al texto
  '1': <i className="ma1"><b className="ma1-n">6</b><i className="ma1-t"><i className="ma1-a">líneas.</i><i className="ma1-b">Un solo aliado.</i></i></i>,
  // 2 · bloque de resaltado: "aliado." en blanco sobre bloque azul
  '2': <i className="ma2"><i>Seis líneas,</i><i>un solo <b>aliado.</b></i></i>,
  // 3 · contraste de peso: "Seis líneas" fino y "un solo aliado." en negrilla, "aliado." rojo
  '3': <i className="ma3"><i className="ma3-a">Seis líneas,</i><i className="ma3-b">un solo</i><i className="ma3-b ma3-c">aliado.</i></i>,
  // 4 · igual que la 3 pero con "aliado." arriba, en la línea de "un solo" (para comparar)
  '4': <i className="ma3"><i className="ma3-a">Seis líneas,</i><i className="ma3-b ma3-in">un solo <b>aliado.</b></i></i>,
};

function MarwotTop({arriba}: {arriba: string}) {
  if (arriba === '2') // línea roja que brilla + texto
    return <i className="mt3-top mt3-top2"><b className="mt3-line"/><b className="mt3-n">MARWOT</b>te conecta</i>;
  if (arriba === '3') // isotipo MARWA + divisor
    return <i className="mt3-top mt3-top3"><svg viewBox="380 355 320 155" aria-hidden="true">{LOGO_BARS.map((b, k) => <path key={k} d={b.d} fill={b.fill}/>)}</svg><b className="mt3-div"/><b className="mt3-n">MARWOT</b>te conecta</i>;
  // 1 · etiqueta roja con el nombre + texto al lado
  return <i className="mt3-top mt3-top1"><b className="mt3-tag">MARWOT</b>te conecta</i>;
}

function HeroSlides() {
  const [i, setI] = useState(0);
  const touchX = useRef(0), touchY = useRef(0);
  const [paused] = useState(false); // 24-nov-2026: sin botón de pausa; cambia sola cada 5 s
  const [tipo, setTipo] = useState(MARWOT_TIPO);
  const [arriba, setArriba] = useState(MARWOT_ARRIBA);
  const [aliado, setAliado] = useState(ALIADO_ESTILO);
  const [cats, setCats] = useState(CATS_ESTILO);
  useEffect(() => {
    const c = new URLSearchParams(location.search).get('cats'); if (c && ['1', '2', '3', '4'].includes(c)) setCats(c);
  }, []);
  useEffect(() => {
    const q = new URLSearchParams(location.search), t = q.get('tipo'), a = q.get('arriba');
    if (t && marwotTitles[t]) setTipo(t);
    if (a && ['1', '2', '3'].includes(a)) setArriba(a);
    const al = q.get('aliado'); if (al && aliadoTitles[al]) setAliado(al);
  }, []);
  // 3-dic-2026: /tienda?banner=2 abre directo en ese banner (para revisar diseños)
  useEffect(() => {
    const n = Number(new URLSearchParams(location.search).get('banner'));
    if (n >= 1 && n <= heroSlides.length) setI(n - 1);
  }, []);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI(n => (n + 1) % heroSlides.length), 5000);
    return () => clearTimeout(t);
  }, [i, paused]);
  return (
    <section data-cats={cats} className={`lx-hero${heroSlides[i].theme === 'light' ? ' lx-light' : ''}${heroSlides[i].layout === 'center' ? ' lx-center' : ''}`} aria-roledescription="carrusel" aria-label="Destacados de la tienda"
      /* 27-nov-2026: deslizar con el dedo a izquierda o derecha cambia de banner */
      onTouchStart={e => { touchX.current = e.touches[0].clientX; touchY.current = e.touches[0].clientY; }}
      onTouchEnd={e => {
        const dx = e.changedTouches[0].clientX - touchX.current, dy = e.changedTouches[0].clientY - touchY.current;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) setI(n => (n + (dx < 0 ? 1 : heroSlides.length - 1)) % heroSlides.length);
      }}>
      {heroSlides.map((s, n) => (
        <div key={s.image} className={`lx-hero-slide${n === i ? ' on' : ''}${s.layout === 'center' ? ' is-center' : ''}${s.layout === 'shrink' ? ' is-shrink' : ''}${s.cards ? ' has-cards' : ''}`} aria-hidden={n !== i} style={{background: s.bg}}>
          {/* La foto 2:1 en 4K va anclada a la derecha con el alto del banner (nunca se amplía);
              el espacio libre a la izquierda es un degradado con los colores del borde de la foto. */}
          <span className="lx-hero-main"><Image className={s.mobile ? 'dsk-art' : undefined} src={s.image} alt="" fill sizes="(max-width: 1199px) 100vw, 75vw" quality={92} priority={n === 0} style={{objectPosition: s.pos}}/>
            {/* 27-nov-2026: versión vertical para celular (Magnific) */}
            {s.mobile && <Image className="mob-art" src={s.mobile} alt="" fill sizes="100vw" quality={90} priority={n === 0}/>}</span>
          {s.chips && <BodegonChips float={s.chips === 'float'}/>}
          {s.cards && <BannerCards/>}
        </div>
      ))}
      <div className="pm-wrap lx-hero-text" key={i}>
        {heroSlides[i].eyebrow && <span>{heroSlides[i].eyebrow}</span>}
        {/* "~" = salto de línea fijo (título del robot en 3 líneas, 24-nov-2026; también en la parte roja, 3-dic-2026); "|" = segunda parte en rojo; "*" al inicio de una línea roja = esa línea en azul; "#" al inicio de una línea = va dentro de un bloque (MARWOT) */}
        <h1 className={heroSlides[i].titleNode === 'aliado' ? `lx-type ma ma-v${aliado}${aliado === '4' ? ' ma-v3' : ''}` : heroSlides[i].titleNode ? `lx-type mt${tipo}` : undefined} aria-label={heroSlides[i].titleNode ? heroSlides[i].title : undefined}>{heroSlides[i].titleNode === 'aliado' ? aliadoTitles[aliado] : heroSlides[i].titleNode ? marwotTitle(tipo, arriba) : <>{heroSlides[i].title.split('|')[0].split('~').map((l, k) => <Fragment key={k}>{k > 0 && !heroSlides[i].title.split('~')[k - 1].startsWith('#') && <br/>}{l.startsWith('#') ? <b className="lx-tag">{l.slice(1)}</b> : l}</Fragment>)}{heroSlides[i].title.includes('|') && <em>{heroSlides[i].title.split('|')[1].split('~').map((l, k) => <Fragment key={k}>{k > 0 && <br/>}{l.startsWith('*') ? <i className="lx-blue">{l.slice(1)}</i> : l}</Fragment>)}</em>}</>}</h1>
        <p>{heroSlides[i].text}</p>
        <a href={heroSlides[i].href}>{heroSlides[i].cta} <Icon name="arrow"/></a>
      </div>
      <div className="pm-wrap lx-hero-dots">
        {heroSlides.map((s, n) => (
          <button key={s.image} type="button" aria-label={`Ver destacado ${n + 1}`} aria-current={n === i} onClick={() => setI(n)}><i/></button>
        ))}
      </div>
    </section>
  );
}

/* 2 · Compra por línea, estilo Anker: una tarjeta por línea con foto de producto sobre gris claro */
const linePhotos: Record<string, string> = {
  cableado: '/assets/linea-cableado-v2.jpg', fibra: '/assets/linea-fibra-v2.jpg', plastica: '/assets/linea-plastica-v2.jpg',
  hdtv: '/assets/linea-hdtv-v2.jpg', canalizacion: '/assets/linea-canalizacion-v2.jpg', metalmecanica: '/assets/linea-metalmecanica-v2.jpg',
};

function LineTabs() {
  const track = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const [pages, setPages] = useState(1);
  const step = () => { const t = track.current; const card = t?.querySelector<HTMLElement>('.lx-line'); return (card?.offsetWidth ?? 300) + 20; };
  const update = () => {
    const t = track.current; if (!t) return;
    const st = step(), visible = Math.max(1, Math.floor((t.clientWidth + 20) / st));
    setPages(Math.max(1, categories.length - visible + 1));
    setPos(Math.round(t.scrollLeft / st));
  };
  useEffect(() => { update(); addEventListener('resize', update); return () => removeEventListener('resize', update); }, []);
  const go = (n: number) => {
    const t = track.current; if (!t) return;
    const target = Math.min(Math.max(n, 0), pages - 1); // sin vuelta automática: al final se regresa con la flecha
    t.scrollTo({left: target * step(), behavior: 'smooth'});
  };
  return (
    <section className="pm-wrap pm-section lx-lines">
      <h2 className="lx-lines-title">Explora los mejores productos <em>MARWA</em> por <span>categoría</span></h2>
      <div className="lx-lines-car">
        <button type="button" className="lx-lines-arrow prev" aria-label="Anterior" disabled={pos <= 0} onClick={() => go(pos - 1)}><Icon name="chevron"/></button>
        <div className="lx-lines-row" ref={track} onScroll={update}>
          {categories.map(c => (
            <a key={c.id} href={`/tienda?categoria=${c.id}`} className="lx-line">
              <span className="lx-line-img"><Image src={linePhotos[c.id]} alt="" fill sizes="(max-width: 760px) 80vw, 340px" quality={90}/></span>
              <b>{c.name}</b>
            </a>
          ))}
        </div>
        <button type="button" className="lx-lines-arrow next" aria-label="Siguiente" disabled={pos >= pages - 1} onClick={() => go(pos + 1)}><Icon name="chevron"/></button>
      </div>
      <a className="lx-lines-all" href="/tienda?vista=todos">Ver todo el catálogo <Icon name="arrow"/></a>
    </section>
  );
}

/* 3 · Productos destacados: carrusel de banners en la línea gráfica del banner del usuario (Cat. 5E).
   Fotos sin texto (Magnific) con el logo oficial compuesto en el producto; el texto va en HTML.
   Precio, unidad, descripción y enlace salen del producto real, así el banner sigue al admin. */
/* Solo se muestran los banners cuyo producto existe en el inventario (11-nov-2026: Cat. 5E interior y rack
   no están en el Excel, quedan guardados por si vuelven). */
const featured = [
  {id: 'cable-utp-flexible-cat-6-multifilamento', image: '/assets/destacado-utp-flex-cat6-v4.jpg', mobile: '/assets/destacado-utp-movil-v1.jpg', title: ['Cable UTP flexible', 'Cat. ', '6'], alt: 'Carrete de cable UTP flexible Cat. 6 multifilamento MARWA de 305 mts sobre ondas azules y rojas'},
  /* 20-nov: el Cat. 5E interior (destacado-cable-cat5e-v1.jpg) no está en el inventario; se reemplazó por el UTP flexible Cat. 6 */
/* 20-nov: la usuaria pidió dejar solo el UTP flexible Cat. 6. DROP y rack quedan guardados:
  {id: 'cable-drop-1-hilo-1-km', image: '/assets/destacado-fibra-drop-v2.jpg', title: ['Cable de fibra óptica', '', 'DROP'], alt: 'Bobina de fibra óptica Drop-Core MARWA sobre ondas azules y rojas'},
  {id: 'rack-piso', image: '/assets/destacado-rack-piso-v3.jpg', title: ['Rack de piso para', '', 'comunicaciones'], alt: 'Rack de piso negro MARWA sobre ondas azules y rojas'}, */
];

function FeaturedBand() {
  const products = useProducts();
  const slides = featured.map(f => ({...f, p: products.find(p => p.id === f.id && p.visible)})).filter(f => f.p);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = setTimeout(() => setI(n => (n + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [i, slides.length, paused]);
  if (!slides.length) return null;
  const n = i % slides.length, s = slides[n], p = s.p!;
  const cat = categories.find(c => c.id === p.category);
  return (
    <div className="lx-feat-wrap" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <section className="lx-feat" aria-roledescription="carrusel" aria-label="Productos destacados">
      {slides.map((f, k) => (
        <Fragment key={f.id}><Image className={`lx-feat-img dsk-art${k === n ? ' on' : ''}`} src={f.image} alt={k === n ? f.alt : ''} fill quality={92} sizes="(max-width: 767px) 100vw, 1312px" priority={k === 0}/>
        {f.mobile && <Image className={`lx-feat-img mob-art${k === n ? ' on' : ''}`} src={f.mobile} alt="" fill quality={90} sizes="100vw"/>}</Fragment>
      ))}
      <div className="lx-feat-text" key={s.id} aria-live="polite">
        <span className="lx-feat-pill">Producto destacado · {cat?.name}</span>
        {/* la última palabra de la 1.ª parte va pegada a "Cat. 6" (27-nov-2026): "Cable UTP / flexible Cat. 6" */}
        <h2>{s.title[0].split(' ').slice(0, -1).join(' ')} <span className="lx-feat-tail"><span className="lx-feat-last">{s.title[0].split(' ').slice(-1)[0]}</span> <span>{s.title[1]}<em>{s.title[2]}</em></span></span></h2>
        <p>{p.description}</p>
        <div className="lx-feat-price"><b>{priceText(p.price)}</b>{p.price > 0 && <><i aria-hidden="true"/><small>/ {p.unit}</small></>}</div>
        <a className="lx-feat-btn" href={`/tienda/producto/${p.id}`}>Ver producto <i aria-hidden="true"/><Icon name="arrow"/></a>
      </div>
    </section>
      {slides.length > 1 && (
        <div className="lx-feat-dots">
          {slides.map((f, k) => (
            <button key={f.id} type="button" className={k === n ? 'on' : ''} aria-label={`Ver ${f.p!.name}`} aria-current={k === n} onClick={() => setI(k)}/>
          ))}
        </div>
      )}
    </div>
  );
}

/* 7 · Lo más vendido: uno por línea, los productos del inventario elegidos con varias vistas (fotos).
   Título con el mismo estilo de "Explora los mejores productos MARWA por categoría". */
const bestSellers = BEST_SELLER_IDS; // lista compartida con la página de inicio (data/bestSellers.ts)

function BestSellers() {
  const products = useProducts();
  const list = bestSellers.map(id => products.find(p => p.id === id && p.visible)).filter(Boolean) as ReturnType<typeof useProducts>;
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: 1 | -1) => { // avanza de a UNA tarjeta (ancho de la tarjeta + espacio entre tarjetas)
    const t = track.current; const card = t?.firstElementChild as HTMLElement | null; if (!t || !card) return;
    t.scrollBy({left: dir * (card.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0)), behavior: 'smooth'});
  };
  if (!list.length) return null;
  return (
    <section id="productos" className="pm-wrap pm-section lx-best">
      <h2 className="lx-lines-title">Lo más vendido en <em>MARWA</em></h2>
      <div className="pm-carousel">
        <div className="pm-products" ref={track}>
          {list.map(p => <MarwaCard key={p.id} p={p} badge/>)}
        </div>
        <button className="pm-arrow prev" onClick={() => move(-1)} aria-label="Anteriores"><Icon name="chevron"/></button>
        <button className="pm-arrow next" onClick={() => move(1)} aria-label="Siguientes"><Icon name="chevron"/></button>
      </div>
    </section>
  );
}

type ShopProduct = ReturnType<typeof useProducts>[number];

/* 4 · Franja en movimiento */
function Marquee() {
  const items = ['Calidad que no admite fallas', 'Despacho a los 32 departamentos', 'Pago seguro con tarjeta y PSE', 'Asesoría experta para tu proyecto'];
  const row = [...items, ...items];
  return (
    <div className="lx-marquee" aria-label={items.join('. ')}>
      <div aria-hidden="true">{[...row, ...row].map((t, n) => <span key={n}>{t}<i/></span>)}</div>
    </div>
  );
}

/* 5 · Cuatro banners 2x2 (fotos Magnific con productos REALES del inventario; 20-nov-2026 Networking y Energía
   se cambiaron por Canalización y Metalmecánica porque MARWA no tiene productos reales de esas líneas)
   tone: color del texto sobre la foto · btn: estilo del botón */
const promos = [
  {title: 'Cableado estructurado', text: 'Conectividad confiable para tu red.', cta: 'Explorar productos', kv: true, image: '/assets/promo-cableado-kv-v5.jpg', href: '/tienda?categoria=cableado', tone: 'light', btn: 'blue', size: 'sm'},
  {title: 'Fibra óptica', text: 'Datos estables y rápidos a gran distancia.', cta: 'Explorar productos', kv: true, image: '/assets/promo-fibra-kv-dark-v3.jpg', href: '/tienda?categoria=fibra', tone: 'dark', btn: 'white', size: 'sm'},
  {title: 'Canalización y ductería', text: 'Tubería y ductos para proteger tu cableado.', cta: 'Explorar productos', kv: true, image: '/assets/promo-canalizacion-kv-v4.jpg', href: '/tienda?categoria=canalizacion', tone: 'light', btn: 'blue', size: 'lg'},
  {title: 'Metalmecánica', text: 'Gabinetes y racks para proteger tus equipos.', cta: 'Explorar productos', kv: true, image: '/assets/promo-metalmecanica-kv-v6.jpg', href: '/tienda?categoria=metalmecanica', tone: 'light', btn: 'blue', size: 'lg'},
  {title: 'Línea plástica', text: 'Face plates, cajas y accesorios para tu red.', cta: 'Explorar productos', kv: true, image: '/assets/promo-plastica-kv-dark-v2.jpg', href: '/tienda?categoria=plastica', tone: 'dark', btn: 'white', size: 'sm'},
  {title: 'HDTV', text: 'Splitters y extensores para tu señal de video.', cta: 'Explorar productos', kv: true, image: '/assets/promo-hdtv-kv-v2.jpg', href: '/tienda?categoria=hdtv', tone: 'light', btn: 'blue', size: 'sm'},
];

function PromoGrid() {
  return (
    <section className="pm-wrap pm-section lx-promos" aria-label="Líneas destacadas">
      {promos.map(p => (
        <a key={p.title} href={p.href} className={`is-${p.tone} is-${p.size}${'kv' in p && p.kv ? ' is-kv' : ''}`}>
          <Image src={p.image} alt="" fill quality={92} sizes={p.size === 'lg' ? '(max-width: 767px) 100vw, 650px' : '(max-width: 767px) 50vw, 330px'}/>
          {'kv' in p && p.kv && (
            /* esquina con las barras del isotipo MARWA (reemplaza el triángulo rojo) */
            <svg className="lx-kv-bars" viewBox="380 355 320 155" aria-hidden="true">{LOGO_BARS.map((b, i) => <path key={i} d={b.d} fill={b.fill}/>)}</svg>
          )}
          <span>
            <b>{p.title}</b>
            <small>{p.text}</small>
            <em className={`btn-${p.btn}`}>{p.cta} <Icon name="arrow"/></em>
          </span>
        </a>
      ))}
    </section>
  );
}

/* 6 · Banner del personaje MARWA (robot de cables). Antes decía "Promoción especial · Hasta 40 % DTO.";
   se cambió el 19-nov-2026 porque MARWA no maneja ofertas ni promociones (pedido del cliente).
   Foto = banner del usuario sin texto (Magnific erase + upscale); el texto va en HTML */
function BrandQuote() {
  return (
    <section className="lx-mascot" aria-label="Respaldo de más de 12 años conectando proyectos en Colombia">
      <Image className="lx-mascot-img dsk-art" src="/assets/banner-personaje-seis-lineas-v3.jpg" alt="Personaje MARWA, un robot con cabello de cables, señalando hacia el texto" fill quality={92} sizes="100vw"/>
      <Image className="lx-mascot-img mob-art" src="/assets/banner-marwot-rojo-movil-v1.jpg" alt="" fill quality={90} sizes="100vw"/>
      <div className="lx-mascot-text is-deal">
        <span className="lx-mascot-pill">Asesoría experta</span>
        <h2 className="lx-mascot-deal"><small>Respaldo de</small><span><b>12</b><i><em>+</em><em>AÑOS</em></i></span></h2>
        <p>Conectando proyectos<br/>en todo Colombia.</p>
      </div>
    </section>
  );
}

/* 8 · Banda a todo el ancho (en LUMINA es el video; en la tienda va foto, el video es del home) */
function WideBand() {
  const perks = [
    {icon: 'truck', t: 'Despacho nacional'},
    {icon: 'shield', t: 'Compra segura'},
    {icon: 'headset', t: 'Asesoría técnica'},
  ];
  return (
    <section className="lx-wide lx-wide2" aria-label="Todo para tu red, en un solo lugar.">
      <Image className="lx-wide-img" src="/assets/banner-todo-para-tu-red-v2.jpg" alt="Patch cord azul MARWA con conector RJ45 en primer plano y franjas azul y roja" fill quality={92} sizes="(max-width: 767px) 160vw, 1400px"/>
      <div className="lx-wide-text">
        <span className="lw-pill">Tienda MARWA</span>
        <h2><span>Todo para tu red,</span> <em>en un solo lugar.</em></h2>
        <ul className="lw-perks">
          {perks.map(p => <li key={p.t}><span><Icon name={p.icon}/></span>{p.t}</li>)}
        </ul>
        <a className="lw-btn" href="/tienda?vista=todos">Ver catálogo <Icon name="arrow"/></a>
      </div>
    </section>
  );
}

/* 9 · Banner del portafolio (las 6 líneas alrededor de los productos) */

function ShopCards() {
  return (
    <section className="lx-port" aria-label="Un portafolio. Infinitas conexiones.">
      <Image className="lx-port-img" src="/assets/portafolio-marwa-v10.jpg" alt="Productos MARWA: gabinete 12U, carretes de fibra óptica, cable DROP y cable F/UTP Cat 6A con su marca, tubería PVC SCH40, patch panel, patch cords, amarres, espiral, caja de paso, faceplate y jacks" fill quality={92} sizes="(max-width: 767px) 100vw, 1312px"/>
      <div className="lx-port-text">
        <h2>Un portafolio<i>.</i> <em>Infinitas <span>conexiones<i>.</i></span></em></h2>
        <p>Soluciones en conectividad, infraestructura y energía para proyectos que no se detienen.</p>
        <a className="lx-port-btn" href="/tienda?vista=todos">Explorar portafolio <Icon name="arrow"/></a>
      </div>
    </section>
  );
}

/* 10 · Asesoría: texto y foto 1:1 */
function Advisor() {
  const {whatsapp} = useSettings();
  const wa = (text: string) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
  return (
    <section className="lx-advice" id="asesoria" aria-label="Asesoría experta">
      <Image className="lx-advice-img dsk-art" src="/assets/asesoria-bogota-panoramica-v1.jpg" alt="Panorámica de Bogotá de noche con Monserrate y la Torre Colpatria conectadas por líneas de luz azules y rojas con marcadores de ubicación" fill quality={90} sizes="(max-width: 767px) 320vw, 1312px"/>
      <Image className="lx-advice-img mob-art" src="/assets/bogota-movil-v1.jpg" alt="" fill quality={90} sizes="100vw"/>
      <div className="lx-advice-text">
        <h2>¿No sabes qué referencia <em>elegir?</em></h2>
        <p>Cuéntanos tu proyecto y un asesor te ayuda a encontrar la solución correcta.</p>
        <div className="lx-advice-actions">
          <a className="lx-advice-btn" href={wa('Hola MARWA, quiero solicitar una cotización para mi proyecto.')} target="_blank" rel="noopener">Solicitar cotización</a>
          <a className="lx-advice-btn ghost" href={wa('Hola MARWA, necesito asesoría para elegir productos.')} target="_blank" rel="noopener">Hablar con un asesor</a>
        </div>
      </div>
    </section>
  );
}

/* 11 · Cierre: preguntas frecuentes en 2 columnas.
   Izquierda: título y tarjeta de contacto. Derecha: acordeón en tarjetas con ícono por tema. */
function Faq() {
  const {shippingMode, whatsapp} = useSettings();
  const [open, setOpen] = useState(-1);
  const faqs = [
    {icon: 'card', q: '¿Qué medios de pago aceptan?', a: 'Puedes pagar con tarjeta débito o crédito, o por PSE con tu banco o Nequi. Recibirás la confirmación de tu pedido apenas se apruebe el pago.'},
    {icon: 'truck', q: '¿Hacen envíos a todo Colombia?', a: `Sí, despachamos a los 32 departamentos. ${shippingMode === 'fijo' ? 'Verás el costo del envío en el carrito antes de pagar.' : 'El costo del envío se coordina contigo al momento de despachar.'}`},
    {icon: 'box', q: '¿Cómo hago seguimiento a mi pedido?', a: 'En “Mi cuenta” ves el estado de cada pedido y, cuando se despacha, la transportadora y el número de guía.'},
    {icon: 'layers', q: '¿Puedo cotizar grandes cantidades para un proyecto?', a: 'Sí. Escríbenos por WhatsApp con las referencias y cantidades, y un asesor MARWA te envía la cotización.'},
    {icon: 'headset', q: '¿Me ayudan a elegir los productos?', a: 'Sí. Un asesor MARWA te ayuda por WhatsApp a elegir las referencias correctas para tu red.'},
  ];
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hola MARWA, tengo una pregunta sobre la tienda.')}`;
  return (
    <section className="pm-wrap pm-section lx-faq" aria-labelledby="faq-title">
      <div className="lx-faq-side">
        {/* 20-nov: versión sobria (sin etiqueta roja con línea, sin título bicolor, sin tarjeta con ícono) */}
        <h2 id="faq-title">Preguntas frecuentes</h2>
        <p>Pagos, envíos y pedidos en la tienda MARWA.</p>
        <p className="lx-faq-more">¿No encuentras tu respuesta?<br/><a href={wa} target="_blank" rel="noopener">Escríbenos por WhatsApp <Icon name="arrow"/></a></p>
      </div>
      <div className="lx-faq-list">
        {faqs.map((f, i) => {
          const on = open === i;
          return (
            <div key={f.q} className={`lx-faq-item${on ? ' open' : ''}`}>
              <button type="button" id={`faq-q-${i}`} aria-expanded={on} aria-controls={`faq-a-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                <span className="lx-faq-icon"><Icon name={f.icon}/></span>
                <span className="lx-faq-q">{f.q}</span>
                <i aria-hidden="true"/>
              </button>
              <div className="lx-faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <div><p>{f.a}</p></div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Bloques nuevos del 20-nov-2026 (jerarquía de tamaños). Sin ofertas ni descuentos: MARWA no maneja promos ── */

/* 4 piezas pequeñas: soluciones por tipo de proyecto */
const projects = [
  {title: 'Edificios y conjuntos', text: 'Cableado, fibra y canalización por pisos.', image: '/assets/proyecto-edificios-v1.jpg', msg: 'Hola MARWA, tengo un proyecto de edificio o conjunto residencial.'},
  {title: 'Oficinas', text: 'Puestos de trabajo conectados y ordenados.', image: '/assets/proyecto-oficinas-v1.jpg', msg: 'Hola MARWA, tengo un proyecto de red para oficinas.'},
  {title: 'Hogar', text: 'Internet estable y televisión en cada cuarto.', image: '/assets/proyecto-hogar-v1.jpg', msg: 'Hola MARWA, quiero mejorar la red de mi casa.'},
  {title: 'Cuarto de equipos', text: 'Gabinetes, patch panels y organización.', image: '/assets/proyecto-cuarto-equipos-v1.jpg', msg: 'Hola MARWA, necesito armar un cuarto de equipos.'},
];

function ProjectTiles() {
  return (
    <section className="pm-wrap pm-section lx-projects" aria-labelledby="proyectos-title">
      <h2 id="proyectos-title" className="lx-blk-title">Soluciones por tipo de proyecto</h2>
      <div className="lx-projects-grid">
        {projects.map(p => (
          <a key={p.title} href={waLink(p.msg)} target="_blank" rel="noopener" className="lx-tile">
            <Image src={p.image} alt="" fill quality={90} sizes="(max-width: 767px) 50vw, 330px"/>
            <span><b>{p.title}</b><small>{p.text}</small></span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* 2 piezas medianas lado a lado: distribuidores y compras por volumen */
const duo = [
  {eyebrow: 'Distribuidores', title: 'Hazte distribuidor', hl: 'MARWA', text: 'Lleva nuestro portafolio a tu ciudad~con respaldo de marca~y acompañamiento comercial.', cta: 'Quiero ser distribuidor', image: '/assets/duo-distribuidor-v2.jpg', msg: 'Hola MARWA, quiero ser distribuidor.'},
  {eyebrow: 'Contratistas e instaladores', mobile: '/assets/duo-volumen-movil-v1.jpg', title: 'Todo para', hl: 'tu obra', text: 'Cotizamos tu lista completa~de materiales y la despachamos~a todo Colombia.', cta: 'Cotizar mi lista', image: '/assets/duo-volumen-v2.jpg', msg: 'Hola MARWA, quiero cotizar materiales por volumen para una obra.'},
];

function DuoBanners() {
  return (
    <section className="pm-wrap pm-section lx-duo" aria-label="Distribuidores y compras por volumen">
      {duo.map(d => (
        <a key={d.title} href={waLink(d.msg)} target="_blank" rel="noopener">
          <Image className={'mobile' in d ? 'dsk-art' : undefined} src={d.image} alt="" fill quality={90} sizes="(max-width: 767px) 100vw, 650px"/>
          {/* 27-nov-2026: en celular, foto extendida a la derecha (Magnific expand) para que el trabajador no quede en el borde */}
          {'mobile' in d && <Image className="mob-art" src={d.mobile as string} alt="" fill quality={88} sizes="100vw"/>}
          <span>
            <b>{d.title} <span className="lx-duo-hl">{d.hl}</span></b>
            <small>{d.text.split('~').map((l, k) => <span key={k} className="lx-duo-line">{l}</span>)}</small>
            <em>{d.cta} <Icon name="arrow"/></em>
          </span>
        </a>
      ))}
    </section>
  );
}

/* 3 piezas pequeñas: servicios */
const services = [
  {title: 'Fichas técnicas', text: 'Medidas, normas y especificaciones de cada producto.', image: '/assets/servicio-fichas-v3.jpg', href: '/tienda?vista=todos', ext: false},
  {title: 'Asesoría por WhatsApp', text: 'Un asesor te ayuda a elegir la referencia correcta.', image: '/assets/servicio-whatsapp-v4.jpg', href: waLink('Hola MARWA, necesito asesoría con un producto.'), ext: true},
  {title: 'Despacho a todo Colombia', text: 'Enviamos tu pedido a los 32 departamentos.', image: '/assets/servicio-despacho-v6.jpg', href: '/tienda?vista=todos', ext: false},
];

function ServiceTiles() {
  return (
    <section className="pm-wrap pm-section lx-services" aria-label="Servicios MARWA">
      {services.map(s => (
        /* 23-nov-2026: piezas informativas, sin enlace (pedido de la usuaria) */
        /* 24-nov-2026: foto arriba y franja azul oscuro lisa abajo con el texto (opción 2 elegida) */
        <div key={s.title} className="lx-svc2">
          <span className="lx-svc2-img"><Image src={s.image} alt="" fill quality={90} sizes="(max-width: 767px) 100vw, 430px"/></span>
          <span className="lx-svc2-bar"><b>{s.title}</b><small>{s.text}</small></span>
        </div>
      ))}
    </section>
  );
}
