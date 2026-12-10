'use client';

import {useEffect, useRef, useState} from 'react';
import type {BestSellerBanner} from '@/data/bestSellerBanners';

/* Banner vertical "Lo más vendido" (9-dic-2026). Capas: escena (foto Magnific) → anillos y luz roja/azul →
   producto recortado → textos y círculos de vidrio. En reposo se ve fijo; al pasar el cursor (o, en pantallas
   táctiles, al quedar a la vista) el producto se acerca y flota, los círculos de vidrio flotan a destiempo,
   los anillos laten, la línea de luz recorre la base y las cifras cuentan desde 0.
   Estilos en app/best-seller-banners.css (medidas en unidades del contenedor: escala con la tarjeta). */

function Count({value, run}: {value: string; run: boolean}) {
  const n = /^\d+$/.test(value) ? +value : null;
  const [shown, setShown] = useState(value);
  const done = useRef(false);
  useEffect(() => {
    if (!run || n === null || done.current) return;
    done.current = true;
    const t0 = performance.now(), d = 900;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / d);
      setShown(String(Math.round(n * (1 - Math.pow(1 - k, 3)))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); setShown(value); }; // si se interrumpe, queda el valor real
  }, [run, n, value]);
  return <>{shown}</>;
}

export function BestSellerBannerCard({b}: {b: BestSellerBanner}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting), {threshold: .6});
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const src = `/assets/vendidos/${b.id}`;
  if (b.image) return (
    <a ref={ref} className={`vb vb-img${play ? ' play' : ''}`} href={`/tienda/producto/${b.id}`} target="_blank" rel="noopener"
      aria-label={`${b.kicker}: ${b.title.join(' ')}. Ver producto`}
      onMouseEnter={() => setPlay(true)} onMouseLeave={() => setPlay(false)}>
      <img src={b.image} alt={`${b.title.join(' ')}: ${b.text}`} loading="lazy"/>
    </a>
  );
  if (b.variant === 'azul') return (
    <a ref={ref} className={`vb vb-azul${play ? ' play' : ''}`} href={`/tienda/producto/${b.id}`} target="_blank" rel="noopener"
      aria-label={`${b.kicker}: ${b.title.join(' ')}. Ver producto`}
      onMouseEnter={() => setPlay(true)} onMouseLeave={() => setPlay(false)}>
      <div className="vb-in">
        <div className="vb-scene" style={{backgroundImage: `url(${src}-escena.webp)`}}/>
        <img className="vb-piece" src={`${src}-pieza.webp`} alt={b.title.join(' ')} loading="lazy"/>
        <img className="vz-logo" src="/assets/marwa-logo-blanco.png" alt="MARWA"/>
        <h3 className="vz-title">{b.title[0]}</h3>
        <span className="vz-pill">{b.title[1]}</span>
        <div className="vz-specs">
          {b.badges.map((s, k) => (
            <div key={k} className="vz-spec">
              <b><Count value={s.value} run={play}/>{s.unit && <small>{s.unit}</small>}</b><span>{s.label}</span>
            </div>
          ))}
        </div>
        {b.seal && <div className="vz-seal"><i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg></i>{b.seal}</div>}
        <span className="vb-btn vz-btn"><span>Ver producto</span><i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5"/></svg></i></span>
      </div>
    </a>
  );
  return (
    <a ref={ref} className={`vb${play ? ' play' : ''}`} href={`/tienda/producto/${b.id}`} target="_blank" rel="noopener"
      aria-label={`${b.kicker}: ${b.title.join(' ')}. Ver producto`}
      onMouseEnter={() => setPlay(true)} onMouseLeave={() => setPlay(false)}>
      <div className="vb-in">
        <div className="vb-scene" style={{backgroundImage: `url(${src}-escena.webp)`}}/>
        <div className="vb-rings" aria-hidden="true"><i/><i/><i/></div>
        <div className="vb-glow" aria-hidden="true"/>
        <img className="vb-piece" src={`${src}-pieza.webp`} alt={b.title.join(' ')} loading="lazy"/>

        <div className="vb-logo"><img src="/assets/marwa-logo-blanco.png" alt="MARWA"/></div>
        <div className="vb-head">
          <h3>{b.title[0]}<b>{b.title[1]}</b></h3>
        </div>
        <div className="vb-sub">
          <p>{b.text}</p>
          <span className="vb-btn"><span>Ver producto</span><i><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5"/></svg></i></span>
        </div>
        {b.badges.map((s, k) => (
          <div key={k} className={`vb-badge${k ? ' sm' : ''}${/^\d/.test(s.value) ? '' : ' word'}`}>
            <b><Count value={s.value} run={play}/>{s.unit && <small>{s.unit}</small>}</b><span>{s.label}</span>
          </div>
        ))}
        <i className="vb-line" aria-hidden="true"/>
      </div>
    </a>
  );
}
