import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next'; // Importamos el hook

function getMapEmbedUrl(locationUrl) {
  if (!locationUrl) return null;
  try {
    const url = new URL(locationUrl);
    if (url.pathname.includes('/maps/embed')) return url.href;

    const coordinates = url.href.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ||
      url.href.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    let query = coordinates ? `${coordinates[1]},${coordinates[2]}` :
      url.searchParams.get('q') || url.searchParams.get('query') || url.searchParams.get('ll');

    const placeId = url.searchParams.get('cid');
    if (!query && placeId) {
      return `https://www.google.com/maps?cid=${encodeURIComponent(placeId)}&output=embed`;
    }

    if (!query) {
      const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
      if (place) query = decodeURIComponent(place[1].replace(/\+/g, ' '));
    }
    if (!query) return null;

    return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  } catch {
    return null;
  }
}

export default function Cobertura() {
  const { t } = useTranslation();
  const [sectorAbierto, setSectorAbierto] = useState(null);

  const [datosSectores, setDatosSectores] = useState([
    { nombre: "Nuevo Amanecer", imagen: "nuevo-amanecer.jpg" },
    { nombre: "Los Cocos", imagen: "los-cocos.jpg" },
    { nombre: "Los Cerros", imagen: "los-cerros.jpg" },
    { nombre: "Nazareno", imagen: "nazareno.jpg" },
    { nombre: "Obras Públicas", imagen: "obras-publicas.jpg" },
    { nombre: "Puente Blanco", imagen: "puente-blanco.jpg" },
    { nombre: "Parque la toronja", imagen: "parque-la-toronja.jpg" },
    { nombre: "Paraíso", imagen: "paraiso.jpg" },
    { nombre: "La piña", imagen: "la-pina.jpg" },
    { nombre: "Valle Encantado", imagen: "valle-encantado.png" },
    { nombre: "Res. Don Felipe", imagen: "res-don-felipe.png" },
    { nombre: "Res. Pablo Mella Morales", imagen: "res-pablo-mella.jpeg" },
    { nombre: "Res. Las Mercedes", imagen: "res-las-mercedes.png" },
    { nombre: "Los Libertadores", imagen: "los-libertadores.png"},
    { nombre: "Los Americanos", imagen: "los-americanos.jpg" },
    { nombre: "Villa los peloteros", imagen: "villa-los-peloteros.jpg" },
    { nombre: "KM 14", imagen: "km-14.png" },
    { nombre: "Nuevo Horizonte", imagen: "nuevo-horizonte.jpeg" },
    { nombre: "Las Torres", imagen: "las-torres.png" },
    { nombre: "El Kilombo", imagen: "el-kilombo.png" },
    { nombre: "Las Malvinas", imagen: "las-malvinas.jpeg" },
    { nombre: "Anacauita", imagen: "anacauita.png" },
    { nombre: "Savica", imagen: "savica.png" },
    { nombre: "Barrio La Lotería", imagen: "barrio-la-loteria.webp" },
    { nombre: "Pueblo Nuevo", imagen: "pueblo-nuevo.jpg" },
    { nombre: "Res. Las Glorias", imagen: "res-la-glorias.png" },
    { nombre: "El Chucho", imagen: "el-chucho.png" },
    { nombre: "Los Rieles", imagen: "los-rieles.png" },
    { nombre: "Avenida del Oeste", imagen: "avenida-del-oeste.png" },
    { nombre: "San Rafael", imagen: "san-rafael.png" },
    { nombre: "Canaan", imagen: "canaan.png" },
    { nombre: "El Invi", imagen: "el-invi.png" },
    { nombre: "La 14 (Savica)", imagen: "la-14-savica.png" },
    { nombre: "Arenoso", imagen: "arenoso.png" },
    { nombre: "La Fe", imagen: "la-fe.png" },
    { nombre: "El Vivero", imagen: "el-vivero.jpg" },
    { nombre: "24 de Abril", imagen: "24-de-abril.png" },
    { nombre: "Los Patos", imagen: "los-patos.png" },
    { nombre: "Los Ángeles", imagen: "los-angeles.jpeg" },
    { nombre: "Chavón", imagen: "chavon.jpeg" },
    { nombre: "Juana Saltitopa", imagen: "juana-saltitopa.png" },
    { nombre: "La Unión", imagen: "la-union.jpeg" },
    { nombre: "Res. Praderas del Norte", imagen: "res-praderas-del-norte.png" },
    { nombre: "Los multis", imagen: "los-multis.png" }
  ]);

  useEffect(() => {
    let active = true;
    const loadCoverages = () => {
      fetch('/api/content/coverages')
        .then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then(result => {
          if (active && result.managed && Array.isArray(result.items)) {
            setDatosSectores(result.items.map(item => ({
              ...item,
              nombre: item.name || item.nombre,
            })));
          }
        })
        .catch(error => console.error('No se pudieron cargar las coberturas administradas:', error));
    };

    loadCoverages();
    window.addEventListener('focus', loadCoverages);
    return () => {
      active = false;
      window.removeEventListener('focus', loadCoverages);
    };
  }, []);

  const abrirChat = () => {
    if (window.$chatwoot) {
      window.$chatwoot.toggle("open");
    } else {
      window.open("https://bot.oneredrd.com/instalacion-web-os0tv2w", "_blank");
    }
  };

  return (
    <section id="cobertura" className="py-24 bg-white px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* TITULO TRADUCIDO */}
        <div className="text-center mb-16">
          <span className="text-blue-600 font-black uppercase tracking-widest text-sm">{t('cob_red', 'Nuestra Red')}</span>
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 mt-2">
            {t('cob_titulo', 'Cobertura')} <span className="text-blue-600">Los Alcarrizos</span>
          </h2>
          <p className="text-slate-500 mt-4 text-lg max-w-2xl mx-auto">
            {t('cob_desc', 'Haz clic en tu sector para ver el mapa de disponibilidad de fibra óptica.')}
          </p>
        </div>

        {/* Grid de Sectores */}
        <div className="bg-slate-50 rounded-[3rem] p-8 md:p-12 border border-slate-100 shadow-inner">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {datosSectores.map((item, index) => {
              const mapEmbedUrl = getMapEmbedUrl(item.locationUrl);
              return (
                <div key={item.id || item.nombre || index} className="flex flex-col">
                  <div
                    onClick={() => setSectorAbierto(sectorAbierto === index ? null : index)}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                      sectorAbierto === index ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-white hover:shadow-md hover:scale-105'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${
                      sectorAbierto === index ? 'bg-white text-blue-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="text-sm font-bold">{item.nombre}</span>
                  </div>

                  {/* Acordeón con imagen y ubicación */}
                  <div className={`overflow-hidden transition-all duration-500 ${
                    sectorAbierto === index ? 'max-h-[800px] opacity-100 mt-4' : 'max-h-0 opacity-0'
                  }`}>
                    <div className="p-2 bg-white rounded-2xl border-2 border-blue-200 shadow-lg">
                      <img
                        src={item.image || `/assets/sectores/${item.imagen}`}
                        alt={`${t('cob_mapa_de', 'Mapa')} ${item.nombre}`}
                        className="w-full h-48 object-cover rounded-xl"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div
                        style={{ display: 'none' }}
                        className="w-full h-48 bg-blue-50 rounded-xl flex flex-col items-center justify-center text-blue-400 border border-blue-100"
                      >
                        <span className="text-3xl mb-2">📍</span>
                        <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
                          {t('cob_mapa_de', 'Mapa de')} {item.nombre}
                        </p>
                        <p className="text-[10px] mt-1 text-blue-400 italic">
                          {t('cob_cargando', 'Cargando disponibilidad...')}
                        </p>
                      </div>
                      {item.locationUrl && (
                        <div className="mt-3 space-y-3">
                          {mapEmbedUrl && (
                            <iframe
                              src={mapEmbedUrl}
                              title={`${t('cob_ubicacion_de', 'Ubicación de')} ${item.nombre}`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-56 w-full rounded-xl border-0"
                            />
                          )}
                          {!mapEmbedUrl && (
                            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                              Para mostrar el mapa aquí, edita el sector y usa un enlace de Maps con dirección, coordenadas o formato de inserción.
                            </p>
                          )}
                          <a
                            href={item.locationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                          >
                            {t('cob_abrir_mapa', 'Abrir ubicación en Google Maps')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Botón de Ayuda Traducido */}
        <div 
          onClick={abrirChat} 
          className="mt-12 cursor-pointer text-center bg-blue-50 p-8 rounded-3xl border-2 border-dashed border-blue-200 hover:bg-blue-100 transition-all active:scale-95"
        >
          <p className="text-blue-800 font-bold flex items-center justify-center gap-2">
            <span>💬</span> {t('cob_ayuda', '¿No ves tu sector? ¡Contáctanos! Estamos expandiendo nuestra red cada día.')}
          </p>
        </div>

      </div>
    </section>
  );
}