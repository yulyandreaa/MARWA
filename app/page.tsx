import './home.css';
import './premium.css';
import './home-v3.css';
import './best-sellers.css';
import './best-seller-banners.css';
import './responsive-type.css';
import './video-hero.css';
import {PmFooter, PmSiteHeader} from '@/components/premium/SiteChrome';
import {EcoHero} from '@/components/premium/EcoHero';
import {HomeIntroBanner, VideoHero} from '@/components/premium/VideoHero';
import {HvAbout, HvBestSellers, HvPolicies, HvBrandVideo, HvCharacter, HvContact, HvCityStrip} from '@/components/premium/HomeV3';
import {HomeFX} from '@/components/premium/HomeFX';
import {WhatsAppButton} from '@/components/WhatsAppButton';
import {MarbotButton} from '@/components/MarbotButton';
import {RevealOnScroll} from '@/components/HomeMotion';

/**
 * Página de inicio MARWA v3 (10-nov-2026): presentación de marca premium que lleva a la tienda.
 * 1 Ecosistema (portada, pedido del cliente) · 2 Video de marca · 3 Cifras · 4 Del puerto a tu proyecto ·
 * 5 Soluciones por proyecto · 6 Calidad y respaldo · 7 Personaje · 8 Quiénes somos · 9 Contacto (sin productos: pedido del usuario).
 * La versión anterior quedó en _backup/home-antes-v3/page.tsx.
 */
/* Portada: 'video' (1-dic-2026, pedido del cliente) o 'ecosistema' (la ilustración anterior, guardada como opción).
   Para comparar sin tocar código: /?portada=ecosistema o /?portada=video */
const HOME_HERO: 'video' | 'ecosistema' = 'video';

export default function Home({searchParams}: {searchParams?: {portada?: string}}) {
  const hero = searchParams?.portada === 'ecosistema' || searchParams?.portada === 'video' ? searchParams.portada : HOME_HERO;
  return (
    <div className="pm hv">
      <PmSiteHeader/>
      <main id="inicio">
        {hero === 'video' ? <VideoHero/> : <EcoHero/>}
        {/* 1-dic-2026: banner rojo del cliente entre la portada y Lo más vendido */}
        <HomeIntroBanner/>
        {/* Lo más vendido justo después de la portada (19-nov-2026): las líneas del ecosistema y enseguida los productos */}
        <HvBestSellers/>
        <HvAbout/>
        {/* "Compra con respaldo": cierre de Quiénes somos, mismo fondo blanco (19-nov-2026) */}
        <HvPolicies/>
        <HvBrandVideo/>
        {/* 9-dic-2026: la sección de ciudades (HvStats) se quitó; las ciudades van en una franja en movimiento justo debajo de la foto */}
        <HvCityStrip/>
        {/* 9-dic-2026: despachos + distribuidores (HvService) ahora rotan dentro de la foto de la ciudad (HvBrandVideo) */}
        {/* Franja de letras grandes "Calidad que no admite fallas / Redes y energía · Una sola conexión" (HvBigType) retirada el 19-nov-2026: rompía la línea gráfica. Sigue guardada en HomeV3.tsx */}
        {/* "Del puerto a tu proyecto" (HvProcess) guardada en HomeV3.tsx; quitada el 10-nov-2026, se puede volver a poner aquí */}
        <HvCharacter/>
        {/* "Una solución para cada proyecto" (HvSolutions) retirada el 24-nov-2026 a pedido del cliente. Sigue guardada en HomeV3.tsx */}
        {/* "Productos que cumplen la norma" (HvQuality) retirada el 19-nov-2026: ya la cubre "Compra con respaldo". Sigue guardada en HomeV3.tsx */}
        <HvContact/>
      </main>
      <PmFooter/>
      <MarbotButton/>
      <WhatsAppButton/>
      <RevealOnScroll/>
      <HomeFX/>
    </div>
  );
}
