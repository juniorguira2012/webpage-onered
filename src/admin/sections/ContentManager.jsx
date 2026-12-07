import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { deleteContent, getContent, saveContent } from '../api';
import { emptyValues } from '../contentSections';
import Field from '../components/Field';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

function contentSummary(type, item) {
  if (type === 'customers') return `${item.caption} ${item.location}`;
  if (type === 'plans') return `${item.speedDownload} Mbps bajada · RD$${item.price}/mes`;
  if (type === 'coverages') return item.image;
  return item.description;
}

function contentTitle(type, item) {
  if (type === 'customers') return 'Clientes destacados';
  return item.name || item.title;
}

export default function ContentManager({ config }) {
  const [items, setItems] = useState([]);
  const [values, setValues] = useState(() => emptyValues(config.fields));
  const [editing, setEditing] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const refresh = useCallback(async () => {
    setItems(await getContent(config.type));
  }, [config.type]);

  useEffect(() => {
    refresh().catch(fetchError => setError(fetchError.message));
  }, [refresh]);

  const startEdit = item => {
    setEditing(item.id);
    const defaults = emptyValues(config.fields);
    setValues(Object.fromEntries(config.fields.map(field => [field.name, item[field.name] ?? defaults[field.name]])));
    setError('');
    setSuccess('');
  };

  const resetForm = () => {
    setEditing('');
    setValues(emptyValues(config.fields));
  };

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const savedItem = await saveContent(config.type, { ...values, ...(editing ? { id: editing } : {}) });
      if (config.type === 'coverages' && values.locationUrl?.trim() &&
        savedItem.locationUrl !== values.locationUrl.trim()) {
        throw new Error('El servidor no guardó el enlace de ubicación. Reinicia el backend en el puerto 3001 y vuelve a intentarlo.');
      }
      await refresh();
      resetForm();
      setSuccess(editing ? 'Los cambios se guardaron.' : 'El registro se agregó.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async item => {
    if (!window.confirm(`¿Eliminar "${contentTitle(config.type, item)}"?`)) return;
    try {
      await deleteContent(config.type, item.id);
      setItems(current => current.filter(entry => entry.id !== item.id));
      setSuccess('El registro se eliminó.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <>
      <PageHeading eyebrow="Página" title={config.title} description={config.description} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Registros ({items.length})</h2>
          {items.length === 0 ? (
            <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Todavía no hay registros guardados. Agrégalos con el formulario.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {items.map(item => (
                <article key={item.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">{contentTitle(config.type, item)}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">{contentSummary(config.type, item)}</p>
                    <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${item.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {item.active ? 'Visible' : 'Oculto'}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => startEdit(item)} aria-label="Editar" className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={17} /></button>
                    <button onClick={() => remove(item)} aria-label="Eliminar" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">{editing ? 'Editar registro' : 'Agregar registro'}</h2>
            {editing && <button type="button" onClick={resetForm} aria-label="Cancelar edición" className="rounded-lg p-1 text-slate-400 hover:text-slate-700"><X size={18} /></button>}
          </div>
          {config.fields.map(field => (
            <Field
              key={field.name}
              field={field}
              value={values[field.name]}
              onChange={value => setValues(current => ({ ...current, [field.name]: value }))}
            />
          ))}
          {error && <Notice message={error} />}
          {success && <p role="status" className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {editing ? <Pencil size={16} /> : <Plus size={17} />}{busy ? 'Guardando...' : editing ? 'Guardar cambios' : 'Agregar'}
          </button>
        </form>
      </div>
    </>
  );
}
