import { useEffect, useState } from 'react';
import PlanCard from './PlanCard';
import { useTranslation } from 'react-i18next'; // Importamos el hook
import { 
  Wifi, 
  Zap, 
  Rocket, 
  Building2, 
  Globe2, ArrowDownCircle,
} from "lucide-react";

const defaultPlans = [
  { name: 'Plan Básico', speedDownload: 30, speedUpload: 20, price: 1300 },
  { name: 'Plan Express', speedDownload: 50, speedUpload: 35, price: 1500, featured: true },
  { name: 'Plan Esencial', speedDownload: 60, speedUpload: 45, price: 2200 },
  { name: 'Plan Avanzado', speedDownload: 80, speedUpload: 50, price: 2500 },
  { name: 'Plan Business', speedDownload: 100, speedUpload: 70, price: 2800 },
  { name: 'Plan Ultra', speedDownload: 200, speedUpload: 100, price: 3500 },
];

const planIcons = [Wifi, ArrowDownCircle, Zap, Rocket, Building2, Globe2];

export default function Planes() {
  const { t } = useTranslation();
  const [planes, setPlanes] = useState(defaultPlans);
  const translatedPlanNames = {
    'Plan Básico': t('plan_basico', 'Plan Básico'),
    'Plan Express': t('plan_express', 'Plan Express'),
    'Plan Esencial': t('plan_esencial', 'Plan Esencial'),
    'Plan Avanzado': t('plan_avanzado', 'Plan Avanzado'),
    'Plan Business': t('plan_business', 'Plan Business'),
    'Plan Ultra': t('plan_ultra', 'Plan Ultra'),
  };

  useEffect(() => {
    fetch('/api/content/plans')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(result => {
        if (result.managed && Array.isArray(result.items)) setPlanes(result.items);
      })
      .catch(error => console.error('No se pudieron cargar los planes administrados:', error));
  }, []);

  return (
    <section id="planes" className="py-24 px-6 max-w-7xl mx-auto bg-white">
      {/* Encabezado con estilo OneRed */}
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase italic">
          {t('planes_titulo_1', 'Nuestros Planes de')} <span className="text-blue-600">{t('planes_titulo_2', 'Internet')}</span>
        </h2>
        <div className="w-20 h-1.5 bg-blue-600 mx-auto mt-4 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.3)]"></div>
        <p className="text-slate-500 mt-6 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
          {t('planes_subtitle', 'La mayor variedad de velocidades para que solo pagues por lo que necesitas, con tecnología 100% Fibra.')}
        </p>
      </div>

      {/* Grid de Planes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {planes.map((plan, index) => {
          const Icon = planIcons[index % planIcons.length];
          return (
            <PlanCard
              key={plan.id || plan.name}
              nombre={translatedPlanNames[plan.name] || plan.name}
              bajada={plan.speedDownload}
              subida={plan.speedUpload}
              precio={new Intl.NumberFormat('en-US').format(plan.price)}
              destacado={plan.featured}
              icon={<Icon size={30} strokeWidth={2.5} className="transition-transform group-hover:scale-110 duration-300" />}
            />
          );
        })}
      </div>

      <div className="mt-20 py-8 border-t border-slate-50 text-center">
        <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em]">
          {t('planes_footer', 'Conectividad Garantizada • OneRed')}
        </p>
      </div>
    </section>
  );
}