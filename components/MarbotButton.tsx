'use client';
/* Chat de MARWOT (9-dic-2026): botón flotante con la carita del robot, encima del de WhatsApp.
   El usuario escribe libremente; las respuestas salen SOLO de la información de la web (lib/marwotBot.ts). */
import {useEffect, useRef, useState} from 'react';
import {answer, money, WA_NUMBER, type BotReply} from '@/lib/marwotBot';
import {useProducts} from '@/lib/shop';
import {shippingCost, shippingText, useSettings} from '@/lib/settings';

type Msg = ({from: 'bot'} & BotReply) | {from: 'user'; text: string};

const HELLO: Msg = {from: 'bot', text: '¡Hola! Soy MARWOT 👋 el asistente de MARWA. Escríbeme qué necesitas: productos, envíos, pagos, garantía o cómo ser distribuidor.'};
const CHIPS = ['¿Qué productos venden?', '¿Envían a mi ciudad?', '¿Cómo puedo pagar?', 'Quiero ser distribuidor'];

export function MarbotButton({number}: {number?: string}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const products = useProducts();
  const settings = useSettings();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const wa = number || settings.whatsapp || WA_NUMBER;

  useEffect(() => { list.current?.scrollTo({top: list.current.scrollHeight, behavior: 'smooth'}); }, [msgs, typing]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  const ask = (q: string) => {
    const t = q.trim();
    if (!t || typing) return;
    setMsgs(m => [...m, {from: 'user', text: t}]);
    setText('');
    setTyping(true);
    const replies = answer(t, products, {wa, shipping: shippingText(shippingCost(0, settings), money).toLowerCase()});
    setTimeout(() => { setMsgs(m => [...m, ...replies.map(r => ({from: 'bot' as const, ...r}))]); setTyping(false); }, 550);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(o => !o)} className={`float-button marbot${open ? ' open' : ''}`} aria-label={open ? 'Cerrar chat de MARWOT' : 'Abrir chat de MARWOT'} aria-expanded={open} title="Habla con MARWOT">
        <img src="/assets/marwot-cara-chat.webp" alt="" width={56} height={56}/>
      </button>
      {open && (
        <div className="chat mw-chat" role="dialog" aria-label="Chat de MARWOT">
          <div className="mw-head">
            <img className="chat-face" src="/assets/marwot-cara-chat.webp" alt="" width={40} height={40}/>
            <p><b>MARWOT</b><small>Asistente virtual MARWA · en línea</small></p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar">×</button>
          </div>
          <div className="mw-msgs" ref={list} aria-live="polite">
            {msgs.map((m, i) => m.from === 'user'
              ? (
                <div key={i} className="mw-row me">
                  <p className="mw-msg me">{m.text}</p>
                  <span className="mw-ava mw-ava-me" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.3-8 5.2V21h16v-1.8c0-2.9-3.6-5.2-8-5.2z"/></svg></span>
                </div>
              )
              : (
                <div key={i} className="mw-row">
                <img className="mw-ava" src="/assets/marwot-cara-chat.webp" alt="" width={26} height={26}/>
                <div className="mw-msg bot">
                  <p>{m.text}</p>
                  {m.products?.map(p => (
                    <a key={p.id} className="mw-prod" href={`/tienda/producto/${p.id}`}>
                      <img src={p.image} alt="" width={44} height={44}/>
                      <span><b>{p.name}</b><small>{p.price > 0 ? `${money(p.price)} / ${p.unit}` : 'Precio por confirmar'}</small></span>
                    </a>
                  ))}
                  {m.links?.map(l => <a key={l.href} className="mw-link" href={l.href} {...(l.ext ? {target: '_blank', rel: 'noopener'} : {})}>{l.label} →</a>)}
                </div>
                </div>
              ))}
            {msgs.length === 1 && <div className="mw-chips">{CHIPS.map(c => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}</div>}
            {typing && <div className="mw-row"><img className="mw-ava" src="/assets/marwot-cara-chat.webp" alt="" width={26} height={26}/><p className="mw-msg bot mw-typing" aria-label="MARWOT está escribiendo"><i/><i/><i/></p></div>}
          </div>
          <form className="mw-form" onSubmit={e => { e.preventDefault(); ask(text); }}>
            <input ref={input} value={text} onChange={e => setText(e.target.value)} placeholder="Escribe tu pregunta…" aria-label="Escribe tu pregunta" maxLength={200}/>
            <button type="submit" aria-label="Enviar" disabled={!text.trim() || typing}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
