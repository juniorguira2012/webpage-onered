import { useState } from 'react';
import { updateAccount } from '../api';
import Field from '../components/Field';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

export default function Account({ user, onUpdated }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [username, setUsername] = useState(user.username);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateAccount({ username, currentPassword, newPassword });
      onUpdated(updated);
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('Tu cuenta se actualizó correctamente.');
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeading eyebrow="Administración" title="Mi Cuenta" description="Actualiza el usuario y la contraseña de tu cuenta administradora." />
      <form onSubmit={submit} className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6">
        <Field field={{ name: 'username', label: 'Usuario', required: true }} value={username} onChange={setUsername} />
        <Field field={{ name: 'currentPassword', label: 'Contraseña actual', type: 'password', required: true }} value={currentPassword} onChange={setCurrentPassword} />
        <Field field={{ name: 'newPassword', label: 'Nueva contraseña (opcional, mínimo 8 caracteres)', type: 'password', minLength: 8 }} value={newPassword} onChange={setNewPassword} />
        {error && <Notice message={error} />}
        {success && <p role="status" className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
        <button disabled={busy} className="mt-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? 'Guardando...' : 'Guardar cambios'}</button>
      </form>
    </>
  );
}
