import { useEffect, useState } from 'react';
import { Activity, ChevronRight, MapPin, Settings, Users, Wifi } from 'lucide-react';
import { getContent } from '../api';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

export default function Dashboard({ setSection }) {
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all(['customers', 'plans', 'coverages', 'offers'].map(type => getContent(type)))
      .then(([customers, plans, coverages, offers]) => setCounts({
        customers: customers.length,
        plans: plans.length,
        coverages: coverages.length,
        offers: offers.length,
      }))
      .catch(fetchError => setError(fetchError.message));
  }, []);

  const cards = [
    { id: 'customers', label: 'Clientes', count: counts?.customers, icon: Users, color: 'bg-violet-50 text-violet-600' },
    { id: 'plans', label: 'Planes', count: counts?.plans, icon: Wifi, color: 'bg-blue-50 text-blue-600' },
    { id: 'coverages', label: 'Coberturas', count: counts?.coverages, icon: MapPin, color: 'bg-emerald-50 text-emerald-600' },
    { id: 'offers', label: 'Ofertas', count: counts?.offers, icon: Activity, color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <>
      <PageHeading eyebrow="General" title="Panel principal" description="Resumen y accesos rápidos para administrar la página OneRed." />
      {error && <Notice message={error} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(card => {
          const Icon = card.icon;
          return (
            <button key={card.id} onClick={() => setSection(card.id)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${card.color}`}><Icon size={21} /></span>
                <ChevronRight size={18} className="text-slate-300" />
              </div>
              <p className="mt-5 text-sm font-semibold text-slate-500">{card.label}</p>
              <p className="mt-1 text-3xl font-black text-slate-900">{card.count ?? '—'}</p>
              <p className="mt-2 text-xs text-slate-400">Registros guardados</p>
            </button>
          );
        })}
      </div>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-bold text-slate-900"><Settings size={18} className="text-blue-600" /> Accesos rápidos</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {[['customers', 'Editar clientes destacados'], ['users', 'Administrar usuarios'], ['account', 'Configurar mi cuenta']].map(([id, label]) => (
            <button key={id} onClick={() => setSection(id)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">{label}</button>
          ))}
        </div>
      </section>
    </>
  );
}
