import { Bell, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

export default function AdminHeader() {
  const navigate = useNavigate();
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 shrink-0">
      <h1 className="text-xl font-bold text-slate-800">Visão Geral do Sistema</h1>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-slate-500">
          <span className="text-sm">Status:</span>
          <span className="flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            WhatsApp Conectado
          </span>
        </div>
        <button className="p-2 text-slate-400 hover:text-slate-600">
          <Bell className="w-6 h-6" />
        </button>
        <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600">
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
