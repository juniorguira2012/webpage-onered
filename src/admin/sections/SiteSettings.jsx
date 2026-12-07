import { useEffect, useRef, useState } from 'react';
import { ImageUp, Save } from 'lucide-react';
import { getSiteSettings, saveSiteSettings } from '../api';
import { DEFAULT_SITE_SETTINGS } from '../../hooks/useSiteSettings';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

const socialFields = [
  { name: 'facebookUrl', label: 'Facebook', placeholder: 'https://facebook.com/tu-pagina' },
  { name: 'instagramUrl', label: 'Instagram', placeholder: 'https://instagram.com/tu-cuenta' },
  { name: 'tiktokUrl', label: 'TikTok', placeholder: 'https://tiktok.com/@tu-cuenta' },
];

export default function SiteSettings() {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const logoInput = useRef(null);

  useEffect(() => {
    getSiteSettings()
      .then(setSettings)
      .catch(loadError => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreview('');
      return undefined;
    }
    const preview = URL.createObjectURL(logoFile);
    setLogoPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [logoFile]);

  const updateSetting = (name, value) => {
    setSettings(current => ({ ...current, [name]: value }));
    setSuccess('');
  };

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const saved = await saveSiteSettings(settings, logoFile);
      setSettings(saved);
      setLogoFile(null);
      if (logoInput.current) logoInput.current.value = '';
      setSuccess('La identidad, redes sociales y video se actualizaron.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Configuración de página"
        title="Identidad y redes sociales"
        description="Actualiza el logo, las redes sociales y el video flotante de la página."
      />
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="font-bold text-slate-900">Logo de la página</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center">
            <div className="grid min-h-32 place-items-center rounded-xl border border-slate-100 bg-slate-50 p-4">
              <img
                src={logoPreview || settings.logoUrl}
                alt="Vista previa del logo"
                className="max-h-24 max-w-full object-contain"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">
                Subir un logo
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={event => {
                    const file = event.target.files?.[0] || null;
                    if (file && file.size > 8 * 1024 * 1024) {
                      event.target.value = '';
                      setLogoFile(null);
                      setError('El logo no puede superar los 8 MB.');
                      return;
                    }
                    setLogoFile(file);
                    setError('');
                    setSuccess('');
                  }}
                  className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-200 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:font-bold file:text-blue-700 hover:file:bg-blue-100"
                />
              </label>
              <p className="mt-2 text-xs text-slate-500">PNG, JPG o WebP; máximo 8 MB. También puedes usar una URL HTTPS:</p>
              <input
                type="text"
                value={settings.logoUrl}
                onChange={event => {
                  updateSetting('logoUrl', event.target.value);
                  setLogoFile(null);
                  if (logoInput.current) logoInput.current.value = '';
                }}
                placeholder="https://ejemplo.com/logo.png"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  updateSetting('logoUrl', DEFAULT_SITE_SETTINGS.logoUrl);
                  setLogoFile(null);
                  if (logoInput.current) logoInput.current.value = '';
                }}
                className="mt-3 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Restaurar logo original
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="font-bold text-slate-900">Video flotante</h2>
          <p className="mt-1 text-sm text-slate-500">
            Se mostrará en una esquina de la página principal y comenzará silenciado para permitir la reproducción automática.
          </p>
          <label className="mt-5 block text-xs font-bold text-slate-600">
            Enlace de YouTube
            <input
              type="url"
              value={settings.youtubeUrl || ''}
              onChange={event => updateSetting('youtubeUrl', event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-blue-500"
            />
          </label>
          <p className="mt-2 text-xs text-slate-500">
            Acepta enlaces normales, cortos, Shorts o de inserción. El video debe permitir inserción externa; déjalo vacío para ocultar el reproductor.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="font-bold text-slate-900">Redes sociales</h2>
          <p className="mt-1 text-sm text-slate-500">Deja vacío cualquier campo para ocultar esa red en el pie de página.</p>
          <div className="mt-5 grid gap-4">
            {socialFields.map(field => (
              <label key={field.name} className="block text-xs font-bold text-slate-600">
                {field.label}
                <input
                  type="url"
                  value={settings[field.name]}
                  onChange={event => updateSetting(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-blue-500"
                />
              </label>
            ))}
          </div>
        </section>

        {error && <Notice message={error} />}
        {success && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
        <button
          disabled={busy || loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Cargando...' : <><Save size={17} />{busy ? 'Guardando...' : 'Guardar cambios'}</>}
        </button>
      </form>
    </>
  );
}
