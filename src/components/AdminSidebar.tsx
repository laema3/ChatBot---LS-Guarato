import { LayoutDashboard, MessageSquare, Clock, Building2, QrCode } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function AdminSidebar() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [role, setRole] = useState<string>('atendente');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
            setUserEmail(user.email);
            const attQuery = query(collection(db, 'attendants'), where('email', '==', user.email));
            const snapshot = await getDocs(attQuery);
            if (!snapshot.empty) {
                setRole(snapshot.docs[0].data().role || 'atendente');
            }
        }
    });
    return unsubscribe;
  }, []);

  return (
    <aside className="w-64 bg-slate-900 flex flex-col h-screen shrink-0 shadow-xl z-20">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center font-bold text-white text-xl">LS</div>
        <span className="text-white font-bold tracking-tight text-lg">GUARATO</span>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        <div className="bg-blue-600/20 text-blue-400 p-3 rounded-lg flex items-center gap-3 mb-6">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold uppercase tracking-wider">Sistema Ativo</span>
        </div>
        
        <SidebarLink to="/admin" icon={<LayoutDashboard />} label="Dashboard" />
        <SidebarLink to="/admin/conversas" icon={<MessageSquare />} label="Conversas" />
        <SidebarLink to="/admin/fila" icon={<Clock />} label="Fila de Espera" />
        <SidebarLink to="/admin/atendentes" icon={<UserIcon />} label="Atendentes" />
        <SidebarLink to="/admin/setores" icon={<Building2 />} label="Setores" />
        <SidebarLink to="/admin/qrcode" icon={<QrCode />} label="QR Code" />
      </nav>

      <div className="p-6 border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">
            {userEmail ? userEmail.substring(0, 2).toUpperCase() : 'U'}
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-white truncate w-40">{userEmail || 'Usuário'}</span>
            <span className="text-[10px] text-slate-500 uppercase">{role}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink 
      to={to}
      className={({ isActive }) => 
        `flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive ? 'text-slate-100 bg-slate-800' : 'text-slate-400 hover:bg-slate-800'}`
      }
    >
      <span className="w-5 h-5">{icon}</span>
      {label}
    </NavLink>
  );
}

function UserIcon() {
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>;
}
