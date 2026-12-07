import { useEffect, useState } from 'react';
import { ChevronRight, CircleUserRound, Eye, EyeOff, Globe2, LogOut } from 'lucide-react';
import { getSession, login, logout } from './api';
import { contentSections } from './contentSections';
import navigation from './navigation';
import Account from './sections/Account';
import BannerManager from './sections/BannerManager';
import ContentManager from './sections/ContentManager';
import Dashboard from './sections/Dashboard';
import SiteSettings from './sections/SiteSettings';
import UsersManager from './sections/UsersManager';

function AdminPanel() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');
  const [section, setSection] = useState('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    getSession()
      .then(setUser)
      .catch(error => {
        if (error.status !== 401) setSessionMessage(error.message);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogin = async event => {
    event.preventDefault();
    setLoginError('');
    try {
      setUser(await login(username, password, rememberMe));
      setPassword('');
      setShowPassword(false);
    } catch (error) {
      setLoginError(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      setSessionMessage(error.message);
    }
    setUser(null);
    setSection('dashboard');
  };

  if (checkingSession) {
    return <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-500">Cargando panel...</div>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <form onSubmit={handleLogin} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-slate-200/60">
          <img src="/assets/logos/logo-onered.png" alt="OneRed" className="mb-8 h-12 w-auto object-contain object-left" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Administración OneRed</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-slate-500">Accede para administrar el contenido de la página.</p>
          {sessionMessage && (
            <p role="status" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{sessionMessage}</p>
          )}
          {loginError && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{loginError}</p>}
          <label className="mt-6 block text-sm font-bold text-slate-700">
            Usuario
            <input
              autoComplete="username"
              required
              value={username}
              onChange={event => setUsername(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500"
            />
          </label>
          <label className="mt-4 block text-sm font-bold text-slate-700">
            Contraseña
            <div className="relative mt-2">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={event => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 font-normal outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(visible => !visible)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-blue-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={event => setRememberMe(event.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
            Recordarme
          </label>
          <button className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700">
            Entrar al panel
          </button>
          <a href="/" className="mt-5 block text-center text-sm font-semibold text-slate-500 hover:text-blue-600">Volver a la página</a>
        </form>
      </main>
    );
  }

  const activeItem = navigation.flatMap(group => group.items).find(item => item.id === section);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">
      <aside className="flex w-full shrink-0 flex-col bg-slate-950 text-white lg:min-h-screen lg:w-64">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <img src="/assets/logos/logo-onered.png" alt="OneRed" className="h-10 w-auto max-w-36 object-contain object-left brightness-0 invert" />
          <span className="rounded-full bg-blue-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-300">Admin</span>
        </div>
        <nav className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:block lg:flex-1 lg:space-y-7 lg:p-5">
          {navigation.map(group => (
            <div key={group.heading}>
              <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:block">{group.heading}</p>
              <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 lg:hidden">{group.heading}</p>
              <div className="space-y-1">
                {group.items.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSection(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                        section === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon size={17} /> <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 p-4 lg:block">
          <a href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 hover:bg-white/5 hover:text-white">
            <Globe2 size={17} /> Ver página pública
          </a>
          <button onClick={handleLogout} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 hover:bg-red-500/10 hover:text-red-300">
            <LogOut size={17} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Administración</span><ChevronRight size={15} />
            <span className="font-bold text-slate-800">{activeItem?.label || 'Panel principal'}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm font-semibold text-slate-600 sm:block">{user.username}</span>
            <button onClick={handleLogout} aria-label="Cerrar sesión" title="Cerrar sesión" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 lg:hidden">
              <LogOut size={18} />
            </button>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-blue-600"><CircleUserRound size={20} /></span>
          </div>
        </header>
        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          {section === 'dashboard' && <Dashboard setSection={setSection} />}
          {section === 'site-settings' && <SiteSettings />}
          {section === 'banner' && <BannerManager />}
          {contentSections[section] && <ContentManager key={section} config={contentSections[section]} />}
          {section === 'account' && <Account user={user} onUpdated={setUser} />}
          {section === 'users' && <UsersManager currentUser={user} />}
        </div>
      </main>
    </div>
  );
}

export default AdminPanel;
