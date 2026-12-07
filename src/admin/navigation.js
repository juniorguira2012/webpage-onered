import {
  Activity, CircleUserRound, ImageUp, LayoutDashboard, MapPin, Settings2, ShieldCheck, Users, Wifi,
} from 'lucide-react';

const navigation = [
  { heading: 'General', items: [{ id: 'dashboard', label: 'Panel principal', icon: LayoutDashboard }] },
  { heading: 'Configuración de página', items: [
    { id: 'site-settings', label: 'Identidad y redes sociales', icon: Settings2 },
    { id: 'banner', label: 'Banner principal', icon: ImageUp },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'coverages', label: 'Coberturas', icon: MapPin },
    { id: 'plans', label: 'Planes', icon: Wifi },
    { id: 'offers', label: 'Ofertas', icon: Activity },
  ] },
  { heading: 'Administración', items: [
    { id: 'account', label: 'Mi Cuenta', icon: CircleUserRound },
    { id: 'users', label: 'Usuarios', icon: ShieldCheck },
  ] },
];

export default navigation;
