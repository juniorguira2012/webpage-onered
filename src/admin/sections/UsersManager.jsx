import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { deleteUser, getUsers, saveUser } from '../api';
import Field from '../components/Field';
import Notice from '../components/Notice';
import PageHeading from '../components/PageHeading';

export default function UsersManager({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getUsers().then(setUsers).catch(fetchError => setError(fetchError.message));
  }, []);

  const submit = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await saveUser({ id: editingId, username, password });
      const wasEditing = Boolean(editingId);
      setUsername('');
      setPassword('');
      setEditingId('');
      setUsers(await getUsers());
      setSuccess(wasEditing ? 'El usuario se actualizó.' : 'El usuario se agregó.');
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const remove = async user => {
    if (!window.confirm(`¿Eliminar el acceso de ${user.username}?`)) return;
    try {
      await deleteUser(user.id);
      setUsers(current => current.filter(entry => entry.id !== user.id));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <>
      <PageHeading eyebrow="Administración" title="Usuarios" description="Crea y administra las cuentas con acceso al panel." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Administradores ({users.length})</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between gap-3 py-4">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{user.username}{user.id === currentUser.id && <span className="ml-2 text-xs font-medium text-blue-600">Tú</span>}</p><p className="mt-1 text-xs text-slate-400">Administrador</p></div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => { setEditingId(user.id); setUsername(user.username); setPassword(''); setError(''); }} aria-label="Editar usuario" className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={17} /></button>
                  <button onClick={() => remove(user)} aria-label="Eliminar usuario" disabled={user.id === currentUser.id} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"><Trash2 size={17} /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><h2 className="font-bold text-slate-900">{editingId ? 'Editar usuario' : 'Agregar usuario'}</h2>{editingId && <button type="button" onClick={() => { setEditingId(''); setUsername(''); setPassword(''); }} aria-label="Cancelar edición"><X size={18} /></button>}</div>
          <Field field={{ name: 'username', label: 'Usuario', required: true }} value={username} onChange={setUsername} />
          <Field field={{ name: 'password', label: editingId ? 'Nueva contraseña (mínimo 8 caracteres; dejar vacía para conservar)' : 'Contraseña (mínimo 8 caracteres)', type: 'password', minLength: 8, required: !editingId }} value={password} onChange={setPassword} />
          {error && <Notice message={error} />}
          {success && <p role="status" className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"><Plus size={17} />{editingId ? 'Guardar cambios' : 'Crear acceso'}</button>
        </form>
      </div>
    </>
  );
}
