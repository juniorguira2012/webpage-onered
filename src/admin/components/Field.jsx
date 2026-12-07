export default function Field({ field, value, onChange }) {
  if (field.type === 'checkbox') {
    return (
      <label className="mb-4 flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
        <input type="checkbox" checked={Boolean(value)} onChange={event => onChange(event.target.checked)} className="h-4 w-4 accent-blue-600" />
        {field.label}
      </label>
    );
  }
  const common = {
    required: field.required,
    value: value ?? '',
    onChange: event => onChange(field.type === 'number' ? event.target.value : event.target.value),
    className: 'mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500',
    ...(field.type === 'number' ? { min: 0, step: 'any' } : {}),
    ...(field.minLength ? { minLength: field.minLength } : {}),
<<<<<<< HEAD
    ...(field.minLength ? { minLength: field.minLength } : {}),
=======
>>>>>>> d5f47b2 (Nuevo banner, server, panel administrativo)
  };
  return (
    <label className="mb-4 block text-xs font-bold text-slate-600">
      {field.label}
      {field.type === 'textarea' ? <textarea {...common} rows={3} /> : <input {...common} type={field.type || 'text'} />}
      {field.help && <span className="mt-1 block font-normal text-slate-500">{field.help}</span>}
    </label>
  );
}
