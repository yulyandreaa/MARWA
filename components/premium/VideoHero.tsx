'use client';

import Image from 'next/image';
import {useEffect, useRef, useState, type ReactNode} from 'react';
import {EcoHero} from './EcoHero';

/**
 * Portada con video (1-dic-2026, pedido del cliente): la ilustración del ecosistema ya no le gustaba,
 * quería algo más impactante. Video "marwa-luz-circulo" (fibra azul/roja que forma el círculo y revela el logo)
 * a todo el ancho y, debajo, las 6 líneas de negocio en una fila horizontal.
 * El video se reproduce una vez y se queda en el último cuadro (el logo). La portada anterior (EcoHero) sigue
 * disponible: /?portada=ecosistema, o cambiar HOME_HERO en app/page.tsx.
 */
const lines = [
  {id: 'cableado', name: 'Cableado estructurado', text: 'UTP, FTP, LSZH y conectividad', img: '/assets/linea-cableado-v2.jpg'},
  {id: 'fibra', name: 'Fibra óptica', text: 'Monomodo, multimodo y herrajería', img: '/assets/linea-fibra-v2.jpg'},
  {id: 'metalmecanica', name: 'Metalmecánica', text: 'Racks y gabinetes', img: '/assets/linea-metalmecanica-v2.jpg'},
  {id: 'plastica', name: 'Línea plástica', text: 'Amarres, cajas y organizadores', img: '/assets/linea-plastica-v2.jpg'},
  {id: 'canalizacion', name: 'Canalización y ductería', text: 'Canaletas, tubería y bandejas', img: '/assets/linea-canalizacion-v2.jpg'},
  {id: 'hdtv', name: 'HDTV', text: 'Cables, extender y splitter', img: '/assets/linea-hdtv-v2.jpg'},
];

/* Slogan de marca (1-dic-2026): texto real encima del video, no generado por la IA, para que se vea nítido */
/* 2-dic-2026: video re-editado (v3, 7,7 s; antes 15 s): los tramos quietos van a 2,5–3,5x y los de acción a 1,5x.
   La v2 queda como respaldo en public/videos. */
/* 3-dic-2026: v4 rearmado desde los dos originales: una sola velocidad (1,6x), sin los 2 s quietos del final del círculo,
   fundido de 0,25 s en la unión (sin salto de color), 30 fps constantes, 3,5 MB (v3: 9,3 MB, 47 fps, velocidades mezcladas).
   La parte de MARWOT es la toma de la v2 (desde el s 10) en la que asoma por detrás del círculo; su tono arranca igualado
   al del círculo y vuelve a su color en 2 s. */
const MARWOT_AT = 5.0; // segundo en que MARWOT empieza a asomar (v4)
const EARLY = 1; // el slogan y el corrimiento arrancan 1 s antes de que termine el video
const TOP = ['MARWA,', 'SOMOS', 'TU', 'ALIADO', 'EN'];
/* 3-dic-2026: después del video, el cuadro final (logo + MARWOT + slogan) se queda HOLD ms y luego
   la portada pasa al ecosistema (la ilustración anterior, EcoHero) con un fundido */
const ROTATE = 7000; // 9-dic-2026: tras el video, ecosistema y banner "Un portafolio" se turnan cada ROTATE ms
const HOLD = 4500; // 9-dic-2026: el cliente no alcanzaba a leer el slogan (antes 2000; el 3-dic se había bajado de 3500)

export function VideoHero() {
  const ref = useRef<HTMLVideoElement>(null);
  // intro: círculo · ext: entra MARWOT (se recentra el encuadre) · done: terminó, se ve el slogan
  // eco: pasados HOLD ms del final, se muestra el ecosistema
  const [stage, setStage] = useState<'intro' | 'ext' | 'done' | 'eco' | 'port'>('intro');
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // quien prefiere menos movimiento ve directamente el cuadro final (logo + MARWOT + slogan)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setFallback(true); setStage('done'); return; }
    v.play().catch(() => { setFallback(true); setStage('done'); });
  }, []);

  useEffect(() => {
    if (stage !== 'done') return;
    const t = window.setTimeout(() => setStage('eco'), HOLD);
    return () => window.clearTimeout(t);
  }, [stage]);
  const [tick, setTick] = useState(0); // al elegir con los puntos se reinicia el conteo de la rotación
  useEffect(() => {
    if (stage !== 'eco' && stage !== 'port') return;
    const t = window.setTimeout(() => setStage(s => (s === 'eco' ? 'port' : 'eco')), ROTATE);
    return () => window.clearTimeout(t);
  }, [stage, tick]);
  const pick = (s: 'eco' | 'port') => { setStage(s); setTick(n => n + 1); };
  const after = stage === 'eco' || stage === 'port';
  const ended = stage === 'done' || after;

  // 1-dic-2026: un solo archivo (círculo 10 s + MARWOT 5 s unidos) → sin pausa ni corte entre los dos videos.
  // MARWOT empieza a asomar en el segundo 10: ahí se recentra el encuadre.
  const onTime = () => {
    const v = ref.current;
    if (!v) return;
    if (stage === 'done' || after) return;
    if (v.duration && v.currentTime >= v.duration - EARLY) setStage('done');
    else if (v.currentTime >= MARWOT_AT && stage === 'intro') setStage('ext');
  };

  return (
    <section className={`vh${after ? ' is-eco' : ''}`} id="ecosistema" aria-labelledby="vh-title">
      <h1 id="vh-title" className="eh-sr">MARWA Redes y Energía: somos tu aliado en redes y energía</h1>

      <div className={`vh-media is-${after ? 'done' : stage}${fallback ? ' is-fallback' : ''}`}>
        <div className="vh-frame">
          <video
            ref={ref}
            src="/videos/marwa-intro-marwot-v4.mp4"
            poster="/videos/marwa-luz-circulo-poster.jpg"
            muted
            playsInline
            preload="auto"
            onTimeUpdate={onTime}
            onEnded={() => setStage(s => (s === 'eco' || s === 'port' ? s : 'done'))}
            onError={() => { setFallback(true); setStage('done'); }}
            aria-hidden="true"
          />
          {/* respaldo SOLO si el video no se puede reproducir o con movimiento reducido: el cuadro final.
              <img> normal y no next/image "fill": este forzaba width 100% y estiraba/recortaba el cuadro. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {fallback && <img src="/videos/marwa-marwot-final-v3.jpg" alt="" className="vh-final"/>}
        </div>

      </div>

      {/* 2-dic-2026: el slogan pasa de píldora pequeña a titular grande a la izquierda; el círculo y MARWOT
          se corren a la derecha al terminar el video para darle espacio (en celular va debajo del video) */}
      <div className={`vh-slogan${ended ? ' in' : ''}`} aria-hidden="true">
        {/* 2-dic-2026: armado tipo bodegón, como "Respaldo de 12+ años" de la tienda: líneas apretadas y "redes" arriba
            y "y energía" abajo */}
        <div className="vh-lock">
          <small className="vh-lock-top">
            {TOP.map((w, i) => <span key={i} className={`w${i === 0 ? ' blue' : ''}`} style={{['--d' as string]: `${i * 0.04}s`}}>{w}</span>)}
          </small>
          <b className="w blue" style={{['--d' as string]: '.22s'}}>redes</b>
          <span className="vh-lock-row">
            <i className="w" style={{['--d' as string]: '.32s'}}>y</i>
            <b className="w red" style={{['--d' as string]: '.4s'}}>energía</b>
          </span>
        </div>
        <i className="vh-sl-bar"/>
      </div>

      <nav className="vh-lines" aria-label="Líneas de negocio MARWA">
        <ul>
          {lines.map((l, i) => (
            <li key={l.id} style={{['--i' as string]: i}}>
              <a href={`/tienda?categoria=${l.id}`} target="_blank" rel="noopener">
                <span className="vh-thumb"><Image src={l.img} alt="" fill sizes="(max-width: 767px) 40vw, 120px"/></span>
                <span className="vh-txt">
                  <b>{l.name}</b>
                  <small>{l.text}</small>
                </span>
                <span className="vh-go" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 3-dic-2026: el ecosistema aparece encima al terminar. Se monta al acabar el video (la imagen alcanza
          a cargar durante la pausa) y sus animaciones (logo del hexágono) esperan a que se haga visible. */}
      {ended && (
        <div className={`vh-eco${stage === 'eco' ? ' in' : ''}`} aria-hidden={stage !== 'eco'}>
          <EcoHero embedded/>
        </div>
      )}

      {/* 9-dic-2026: tercer banner de la portada (diseño del cliente, texto dentro de la imagen, se usa tal cual):
          después del video se turna con el ecosistema cada ROTATE ms */}
      {ended && (
        <div className={`vh-port${stage === 'port' ? ' in' : ''}`} aria-hidden={stage !== 'port'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/banner-portafolio-v1.jpg" srcSet="/assets/banner-portafolio-v1-1280.jpg 1280w, /assets/banner-portafolio-v1.jpg 2551w"
            sizes="100vw" alt="Un portafolio. Infinitas conexiones. Soluciones en conectividad, infraestructura y energía para proyectos que no se detienen."/>
        </div>
      )}

      {/* 9-dic-2026: puntos abajo para cambiar a mano entre ecosistema y banner (solo puntos, sin barra de carga) */}
      {after && (
        <div className="vh-dots" role="tablist" aria-label="Cambiar portada">
          {([['eco', 'Ecosistema MARWA'], ['port', 'Un portafolio, infinitas conexiones']] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={stage === id} aria-label={label}
              className={stage === id ? 'on' : ''} onClick={() => pick(id)}><i/></button>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Banner debajo de la portada (1-dic-2026, diseño del cliente: WEB/BANNERS/BANNERS HOME).
 * 4-dic-2026: el cliente sentía el texto plano (venía dentro de la imagen). Ahora la foto va sin texto
 * (banner-importadores-limpio-v1.jpg, texto borrado con Magnific) y el texto es HTML, con juego de pesos y color
 * como los banners del home. 3 diagramaciones para comparar: /?hb=A|B|C.
 */
const HB_TEXTO = 'M'; // escogida por la usuaria (4-dic-2026): H con esquinas de luz (marco tecnológico)
const HB_GRAD = '1'; // degradado de las líneas de producto: 1 diagonal · 2 por línea · 3 metálico (/?grad=N)
/* El copy es del cliente y NO se puede cambiar (4-dic-2026): las 3 versiones usan exactamente el mismo texto,
   en el mismo orden; solo cambia la tipografía (pesos, tamaños, color, neón). El fondo se queda azul. */
const hbTextos: Record<string, ReactNode> = {
  // A · tres niveles: inicio fino, las líneas en negrilla (cada una con su color) y "no admite fallas." en rojo neón
  A: <h2 className="hb-h">
    <span className="a1">Somos importadores y distribuidores mayoristas de</span>
    <span className="a2"><b className="c1">cableado estructurado,</b> <b className="c2">fibra óptica</b> y <b className="c3">networking,</b></span>
    <span className="a3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // B · contraste de peso: el arranque grande en negrilla, el medio fino y el cierre en contorno neón
  B: <h2 className="hb-h">
    <span className="b1">Somos importadores y distribuidores mayoristas</span>
    <span className="b2">de cableado estructurado, fibra óptica y networking,</span>
    <span className="b3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // C · el mismo párrafo con resaltados: bloque azul en "importadores y distribuidores mayoristas" y subrayado de luz roja al final
  C: <h2 className="hb-h hb-par">
    Somos <mark>importadores y distribuidores mayoristas</mark> de cableado estructurado, fibra óptica y networking, con calidad que <em>no admite fallas.</em>
  </h2>,
  // D · tarjeta de vidrio con filo azul → rojo (como la barra de categorías de la tienda); mismo juego de color que A
  D: <h2 className="hb-h hb-card">
    <span className="a1">Somos importadores y distribuidores mayoristas de</span>
    <span className="a2"><b className="c1">cableado estructurado,</b> <b className="c2">fibra óptica</b> y <b className="c3">networking,</b></span>
    <span className="a3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // E · escala editorial: las líneas de producto gigantes con degradado azul → blanco → rojo y el cierre como sticker rojo
  E: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="e3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // F · letrero de neón: el cierre manda, enorme en contorno rojo luminoso
  F: <h2 className="hb-h">
    <span className="f1">Somos importadores y distribuidores mayoristas de</span>
    <span className="f2"><b>cableado estructurado, fibra óptica y networking,</b> con calidad que</span>
    <span className="f3"><em>no admite fallas.</em></span>
  </h2>,
  // G · (escogida 4-dic-2026) formato de E (degradado azul → blanco → rojo en las líneas) + cierre en neón como F
  G: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // H, I, J (4-dic-2026): mismo texto y mismos colores que G, cambia la composición
  H: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  I: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  J: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  // K, L, M (4-dic-2026): variaciones sobre H (mismo texto y colores)
  K: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  L: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2">cableado estructurado, fibra óptica y networking,</span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
  M: <h2 className="hb-h">
    <span className="e1">Somos importadores y distribuidores mayoristas de</span>
    <span className="e2"><i className="p1">cableado estructurado,</i> <i className="p2">fibra óptica y networking,</i></span>
    <span className="g3">con calidad que <em>no admite fallas.</em></span>
  </h2>,
};
/* H, I y J heredan los estilos de G (clase hb-tG) y suman los suyos */
const HB_BASE_G = ['G', 'H', 'I', 'J', 'K', 'L', 'M'];
const HB_BASE_H = ['K', 'L', 'M']; // también heredan la composición de H

export function HomeIntroBanner() {
  const [t, setT] = useState(HB_TEXTO);
  const [g, setG] = useState(HB_GRAD);
  useEffect(() => {
    const q = new URLSearchParams(location.search), a = q.get('hb')?.toUpperCase(), b = q.get('grad');
    if (a && hbTextos[a]) setT(a);
    if (b && ['1', '2', '3'].includes(b)) setG(b);
  }, []);
  return (
    <section className="hb" aria-label="Quiénes somos">
      <div className={`pm-wrap hb-frame hb-x hb-azul hb-t${t}${HB_BASE_G.includes(t) && t !== 'G' ? ' hb-tG' : ''}${HB_BASE_H.includes(t) ? ' hb-tH' : ''} hb-g${g}`}>
        <Image className="hb-bg" src="/assets/banner-importadores-limpio-v1.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 1280px" quality={90}/>
        <div className="hb-copy">{hbTextos[t]}</div>
        <Image className="hb-logo" src="/assets/marwa-logo-blanco.png" alt="MARWA Redes y Energía" width={1230} height={602}/>
      </div>
    </section>
  );
}
