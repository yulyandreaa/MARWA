'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';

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
const MARWOT_AT = 5.05; // segundo en que MARWOT empieza a asomar
const EARLY = 1; // el slogan y el corrimiento arrancan 1 s antes de que termine el video
const TOP = ['MARWA,', 'SOMOS', 'TU', 'ALIADO', 'EN'];

export function VideoHero() {
  const ref = useRef<HTMLVideoElement>(null);
  // intro: círculo · ext: entra MARWOT (se recentra el encuadre) · done: terminó, se ve el slogan
  const [stage, setStage] = useState<'intro' | 'ext' | 'done'>('intro');
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // quien prefiere menos movimiento ve directamente el cuadro final (logo + MARWOT + slogan)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setFallback(true); setStage('done'); return; }
    v.play().catch(() => { setFallback(true); setStage('done'); });
  }, []);

  // 1-dic-2026: un solo archivo (círculo 10 s + MARWOT 5 s unidos) → sin pausa ni corte entre los dos videos.
  // MARWOT empieza a asomar en el segundo 10: ahí se recentra el encuadre.
  const onTime = () => {
    const v = ref.current;
    if (!v) return;
    if (v.duration && v.currentTime >= v.duration - EARLY) setStage('done');
    else if (v.currentTime >= MARWOT_AT && stage === 'intro') setStage('ext');
  };

  return (
    <section className="vh" id="ecosistema" aria-labelledby="vh-title">
      <h1 id="vh-title" className="eh-sr">MARWA Redes y Energía: somos tu aliado en redes y energía</h1>

      <div className={`vh-media is-${stage}${fallback ? ' is-fallback' : ''}`}>
        <div className="vh-frame">
          <video
            ref={ref}
            src="/videos/marwa-intro-marwot-v3.mp4"
            poster="/videos/marwa-luz-circulo-poster.jpg"
            muted
            playsInline
            preload="auto"
            onTimeUpdate={onTime}
            onEnded={() => setStage('done')}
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
      <div className={`vh-slogan${stage === 'done' ? ' in' : ''}`} aria-hidden="true">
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
    </section>
  );
}

/**
 * Banner rojo debajo de la portada (1-dic-2026, diseño del cliente: WEB/BANNERS/BANNERS HOME).
 * El texto viene dentro de la imagen; se repite en el alt para buscadores y lectores de pantalla.
 */
export function HomeIntroBanner() {
  return (
    <section className="hb" aria-label="Quiénes somos">
      <div className="pm-wrap hb-frame">
      <Image
        src="/assets/banner-importadores-home-v2.jpg"
        alt="Somos importadores y distribuidores mayoristas de cableado estructurado, fibra óptica y networking, con calidad que no admite fallas. MARWA Redes y Energía"
        width={1920}
        height={600}
        unoptimized /* se sirve el archivo original, sin volver a comprimir */
      />
      </div>
    </section>
  );
}
