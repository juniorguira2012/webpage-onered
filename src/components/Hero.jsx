import { useState, useEffect } from "react";
import { ArrowLeftRight, User } from "lucide-react";
import { useTranslation } from 'react-i18next';

// --- CORRECCIÓN DE RUTAS (Se elimina /public) ---
import cintaMujer from "/assets/images/mujer-cinta.png";
import semanaSanta from "/assets/images/semana-santa.png";

import img1 from "/assets/images/plan1.jpg";
import img2 from "/assets/images/plan2.jpeg";
import img3 from "/assets/images/plan3.jpeg";
import img4 from "/assets/images/plan4.jpeg";
import img5 from "/assets/images/plan5.jpeg";
import img6 from "/assets/images/plan6.jpeg";

const imagenes = [img1, img2, img3, img4, img5, img6];

// 2. CONFIGURACIÓN DE EFEMÉRIDES
const EFEMERIDES = [
  { nombre: "Año Nuevo", mes: 0, inicio: 1, fin: 2, imagen: cintaMujer },
  { nombre: "Dia de los Santo reyes", mes: 0, inicio: 6, fin:7, imagen: cintaMujer},
  { nombre: "Dia d Duarte", mes: 0, inicio: 25, fin: 27, imagen: cintaMujer}, // Ajustado a fecha real de Duarte
  { nombre: "Día del Amor", mes: 1, inicio: 14, fin: 14, imagen: cintaMujer },
  { nombre: "Día de la Patria", mes: 1, inicio: 27, fin: 27, imagen: cintaMujer},
  { nombre: "Día de la Mujer", mes: 2, inicio: 7, fin: 9, imagen: cintaMujer },
  { nombre: "Semana Santa", mes: 3, inicio: 1, fin: 6, imagen: semanaSanta }, 
];

export default function Hero() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [offerIndex, setOfferIndex] = useState(0);
  const [bannerImages, setBannerImages] = useState([]);
  const [adminOffers, setAdminOffers] = useState([]);
  const [adminOffersConfigured, setAdminOffersConfigured] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    badge: '+1k',
    caption: t('clientes', '+1,200 clientes felices en'),
    location: t('lugar', 'Los Alcarrizos'),
  });
  const slides = bannerImages.length
    ? bannerImages
    : imagenes.map(src => ({ id: src, src }));
  const activeSlideIndex = index % slides.length;

  const hoy = new Date();
  const diaActual = hoy.getDate();
  const mesActual = hoy.getMonth();

  const eventoActivo = EFEMERIDES.find(e => 
    e.mes === mesActual && diaActual >= e.inicio && diaActual <= e.fin
  );

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const intervalo = setInterval(() => {
      setIndex(prev => (prev + 1) % slides.length);
    }, 5000); 
    return () => clearInterval(intervalo);
  }, [slides.length]);

  useEffect(() => {
    fetch('/api/content/banner-images')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (!Array.isArray(result.items)) throw new Error('Respuesta inválida del carrusel.');
        setBannerImages(result.items);
        setIndex(0);
      })
      .catch(error => console.error('No se pudo cargar la imagen del banner:', error));
  }, []);

  useEffect(() => {
    fetch('/api/content/offers')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (result.managed && Array.isArray(result.items)) {
          setAdminOffersConfigured(true);
          setAdminOffers(result.items);
        }
      })
      .catch(error => console.error('No se pudieron cargar las ofertas administradas:', error));
  }, []);

  useEffect(() => {
    fetch('/api/content/customers')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (result.managed && Array.isArray(result.items)) {
          setCustomerInfo(result.items[0] || null);
        }
      })
      .catch(error => console.error('No se pudo cargar el contenido de clientes:', error));
  }, []);

  const promoTexto = t('promo_texto', 'Aumenta de 6 a 30 Mbps por solo');
  const promoExtra = t('promo_extra', 'adicionales');

  const OFERTAS_MENSUALES = {
    0: { titulo: t('mes_0', "Enero Día de los Reyes Magos🤴🏽🚂:"), promo: <>{promoTexto} <span className="font-black underline ">RD$300</span> {promoExtra}</>, link: "https://chatone.oneredrd.com/hc/onered/es_DO/categories/oferta" },
    1: { titulo: t('mes_1', "Febrero Mes de la Patria 🇩🇴:"), promo: <>{promoTexto} <span className="font-black underline ">RD$300</span> {promoExtra}</>, link: "https://chatone.oneredrd.com/hc/onered/es_DO/categories/oferta" },
  };

  const OFERTA_DEFAULT = { 
    titulo: "OneRedRD:", 
    promo: "Fibra Óptica Real en tu hogar",
    link: "#planes" 
  };

  const ofertaDelMes = OFERTAS_MENSUALES[mesActual] || OFERTA_DEFAULT;
  const ribbonOffers = adminOffersConfigured ? adminOffers : [ofertaDelMes];
  const activeOfferIndex = ribbonOffers.length ? offerIndex % ribbonOffers.length : 0;
  const activeOffer = ribbonOffers[activeOfferIndex];

  useEffect(() => {
    if (ribbonOffers.length < 2) return undefined;
    const interval = setInterval(() => {
      setOfferIndex(previous => (previous + 1) % ribbonOffers.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [ribbonOffers.length]);

  return (
    <header id="inicio" className="relative min-h-[640px] w-full overflow-hidden bg-slate-950 sm:min-h-[700px]">
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {slides.map((slide, imageIndex) => (
          <img
            key={slide.id}
            src={slide.src}
            alt=""
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ${imageIndex === activeSlideIndex ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-900/20" aria-hidden="true" />
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/45 via-transparent to-slate-950/10" aria-hidden="true" />

      {activeOffer && (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-amber-200/10 bg-slate-850/90 shadow-lg shadow-slate-950/30 backdrop-blur-md md:top-12">
          <div className="mx-auto flex min-h-12 max-w-[1440px] items-center gap-4 px-4 sm:px-10 lg:px-16">
            <span className="shrink-0 rounded-md bg-amber-300/20 px-3 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-amber-200 sm:text-sm">
              Ofertas
            </span>
            <div className="min-w-0 flex-1 overflow-hidden" role="region" aria-label="Ofertas destacadas" aria-roledescription="carrusel">
              <div
                className="flex transition-transform duration-1000 ease-in-out"
                style={{ transform: `translateX(-${activeOfferIndex * 100}%)` }}
              >
                {ribbonOffers.map((offer, slideIndex) => {
                  const title = offer.title || offer.titulo;
                  const description = offer.description || offer.promo;
                  const href = offer.url || offer.link;
                  const slideContent = (
                    <>
                      <span className="max-w-[45%] shrink-0 truncate text-sm font-extrabold text-white sm:text-base">{title}</span>
                      <span className="min-w-0 flex-1 truncate text-sm text-white/75 sm:text-base">{description}</span>
                      {href && <span aria-hidden="true" className="shrink-0 text-amber-200">→</span>}
                    </>
                  );
                  const slideLabel = `${title}: ${typeof description === 'string' ? description : 'Ver oferta'}`;
                  const slideClass = 'flex w-full shrink-0 items-center gap-2.5 py-4 text-sm text-white sm:gap-3';
                  return (
                    href ? (
                      <a
                        key={offer.id || `${title}-${slideIndex}`}
                        href={href}
                        tabIndex={slideIndex === activeOfferIndex ? 0 : -1}
                        aria-hidden={slideIndex !== activeOfferIndex}
                        aria-label={slideLabel}
                        className={slideClass}
                      >
                        {slideContent}
                      </a>
                    ) : (
                      <div
                        key={offer.id || `${title}-${slideIndex}`}
                        role="group"
                        aria-roledescription="diapositiva"
                        aria-label={slideLabel}
                        aria-hidden={slideIndex !== activeOfferIndex}
                        className={slideClass}
                      >
                        {slideContent}
                      </div>
                    )
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`relative z-20 mx-auto flex min-h-[640px] max-w-[1440px] items-center px-6 ${
        activeOffer ? 'pt-28 pb-20' : 'py-20'
      } sm:min-h-[700px] sm:px-10 lg:px-16`}>
        <div className="max-w-3xl">
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
              Fibra óptica para tu hogar
            </span>
          </div>

          <h1 className="max-w-3xl text-5xl font-black leading-[0.94] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="block animate-entrada-izq opacity-0">{t('nav_navega', 'Navega')}</span>
            <span className="mt-2 block animate-entrada-der text-sky-300 opacity-0">{t('nav_sin_limites', 'sin límites.')}</span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg font-medium leading-relaxed text-white/80 sm:text-xl">
            {t('desc', 'La fibra óptica más estable de RD llegó para quedarse. Conecta tu hogar hoy mismo con')} <span className="font-bold text-white">ONERED</span>.
          </p>

          <div className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-center">
            <a
              href="https://bot.oneredrd.com/agendar-instalacion-shortcut"
              className="inline-flex items-center justify-center rounded-2xl bg-blue-500 px-8 py-4 text-base font-black text-white shadow-xl shadow-blue-950/30 transition hover:-translate-y-0.5 hover:bg-blue-400 sm:text-lg"
            >
              {t('btn_solicitar', 'Solicitar Ahora')} <span className="ml-3 text-xl">→</span>
            </a>
            {customerInfo && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                <div className="flex -space-x-2">
                  {[
                    'bg-blue-200 text-blue-800',
                    'bg-emerald-200 text-emerald-800',
                    'bg-orange-200 text-orange-800',
                    'bg-violet-200 text-violet-800',
                  ].map((style, i) => (
                    <span key={i} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-slate-900/20 ${style}`}>
                      <User size={15} />
                    </span>
                  ))}
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-slate-900/20 bg-slate-950 text-[9px] font-black text-white">
                    {customerInfo.badge}
                  </span>
                </div>
                <div>
                  <div className="flex gap-0.5 text-xs text-amber-300" aria-label="5 estrellas">★★★★★</div>
                  <p className="mt-0.5 text-xs font-semibold text-white/85">
                    {customerInfo.caption} <span className="text-white">{customerInfo.location}</span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="absolute bottom-8 right-6 hidden items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/35 px-5 py-4 text-white shadow-2xl backdrop-blur-lg md:flex lg:right-16">
          <ArrowLeftRight size={25} className="text-sky-300" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{t('real_time', 'En tiempo real')}</p>
            <p className="mt-0.5 text-2xl font-black">1000 <span className="text-sm text-sky-300">Mbps</span></p>
          </div>
        </div>

        {eventoActivo && (
          <div className="absolute right-6 top-36 hidden md:block lg:right-16">
            <img src={eventoActivo.imagen} alt={eventoActivo.nombre} className="w-32 drop-shadow-2xl lg:w-44" />
          </div>
        )}
      </div>
    </header>
  );
}