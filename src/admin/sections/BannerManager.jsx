import { useCallback, useEffect, useRef, useState } from 'react';
import { ImageUp, Link2, Trash2 } from 'lucide-react';
import {
  addBannerImageUrl, deleteBannerImage, getBannerImages, uploadBannerImages,
} from '../api';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

export default function BannerManager() {
  const [images, setImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInput = useRef(null);

  const refreshImages = useCallback(async () => {
    const result = await getBannerImages();
    setImages(result.items);
  }, []);

  useEffect(() => {
    refreshImages()
      .catch(loadError => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [refreshImages]);

  useEffect(() => {
    const urls = selectedFiles.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [selectedFiles]);

  const uploadSelectedFiles = async event => {
    event.preventDefault();
    if (!selectedFiles.length) {
      setError('Selecciona una o más imágenes antes de guardar.');
      return;
    }
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const result = await uploadBannerImages(selectedFiles);
      setImages(result.items);
      setSelectedFiles([]);
      if (fileInput.current) fileInput.current.value = '';
      setSuccess('Las imágenes se agregaron al banner.');
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  };

  const addUrl = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const result = await addBannerImageUrl(imageUrl);
      setImages(result.items);
      setImageUrl('');
      setSuccess('La imagen por URL se agregó al banner.');
    } catch (addError) {
      setError(addError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeImage = async image => {
    if (!window.confirm('¿Eliminar esta imagen del banner?')) return;
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const result = await deleteBannerImage(image.id);
      setImages(result.items);
      setSuccess('La imagen se eliminó del banner.');
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Página"
        title="Banner principal"
        description="Agrega varias imágenes desde tu dispositivo o mediante una URL HTTPS. Se mostrarán como un carrusel."
      />
      <section className="max-w-5xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div>
          <h2 className="font-bold text-slate-900">Imágenes del banner ({images.length})</h2>
          {loading ? (
            <div className="mt-4 grid aspect-[21/9] place-items-center rounded-2xl bg-slate-100 text-sm text-slate-500">Cargando imágenes...</div>
          ) : images.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {images.map((image, index) => (
                <article key={image.id} className="overflow-hidden rounded-2xl border border-slate-200">
                  <img
                    src={image.src}
                    alt={`Imagen ${index + 1} del banner`}
                    referrerPolicy="no-referrer"
                    className="aspect-[21/9] w-full bg-slate-100 object-cover"
                  />
                  <div className="flex items-center justify-between gap-3 p-3">
                    <span className="truncate text-xs font-semibold text-slate-500">
                      {image.sourceType === 'url' ? 'URL externa' : 'Imagen cargada'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      disabled={busy}
                      aria-label={`Eliminar imagen ${index + 1}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              Aún no hay imágenes personalizadas. La página seguirá mostrando sus imágenes actuales hasta que agregues una.
            </p>
          )}
        </div>

        {error && <div className="mt-5"><Notice message={error} /></div>}
        {success && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}

        <div className="mt-7 grid gap-6 border-t border-slate-100 pt-6 lg:grid-cols-2">
          <form onSubmit={uploadSelectedFiles}>
            <h3 className="font-bold text-slate-900">Desde tu dispositivo</h3>
            <label className="mt-3 block text-sm font-semibold text-slate-700">
              Selecciona hasta 10 imágenes
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={event => {
                  const files = Array.from(event.target.files || []);
                  if (files.length > 10) {
                    setSelectedFiles([]);
                    event.target.value = '';
                    setError('Puedes cargar hasta 10 imágenes por vez.');
                    return;
                  }
                  setSelectedFiles(files);
                  setError('');
                }}
                className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-200 text-sm file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:font-bold file:text-blue-700 hover:file:bg-blue-100"
              />
            </label>
            <p className="mt-2 text-xs text-slate-500">PNG, JPG o WebP; máximo 8 MB por imagen.</p>
            {selectedFiles.length > 0 && (
              <>
                <p className="mt-2 text-xs font-semibold text-slate-600">{selectedFiles.length} imagen(es) seleccionada(s)</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {previewUrls.map((src, index) => (
                    <img key={src} src={src} alt={`Vista previa ${index + 1}`} className="aspect-video w-full rounded-lg object-cover" />
                  ))}
                </div>
              </>
            )}
            <button
              type="submit"
              disabled={busy || !selectedFiles.length}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImageUp size={17} /> {busy ? 'Guardando...' : 'Agregar imágenes'}
            </button>
          </form>

          <form onSubmit={addUrl}>
            <h3 className="font-bold text-slate-900">Desde una URL</h3>
            <label className="mt-3 block text-sm font-semibold text-slate-700">
              Dirección de la imagen
              <input
                type="url"
                required
                value={imageUrl}
                onChange={event => setImageUrl(event.target.value)}
                placeholder="https://ejemplo.com/imagen.jpg"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500"
              />
            </label>
            <p className="mt-2 text-xs text-slate-500">La dirección debe ser HTTPS y apuntar directamente a una imagen.</p>
            <button
              type="submit"
              disabled={busy || !imageUrl.trim()}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Link2 size={17} /> Agregar por URL
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
