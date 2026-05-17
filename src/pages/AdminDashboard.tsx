import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function AdminDashboard() {
  const [conversations, setConversations] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'conversations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setConversations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  return (
    <AdminLayout>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard title="Ativos" value={conversations.length.toString()} color="text-blue-900" />
        <StatCard title="Fila" value={conversations.filter(c => c.status === 'QUEUE').length.toString()} color="text-red-600" />
        <StatCard title="Online" value="0" color="text-slate-800" />
        <StatCard title="Finalizados" value="0" color="text-slate-800" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="font-bold text-slate-800 uppercase text-sm tracking-widest">Fila de Espera (Real-time)</h4>
          <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full">{conversations.filter(c => c.status === 'QUEUE').length} EM ESPERA</span>
        </div>
        <div className="p-5">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase text-slate-400 font-black">
                <th className="px-6 py-3">Cliente</th>
                <th className="px-6 py-3">Setor</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {conversations.map(conv => (
                <tr key={conv.id} className="text-sm text-slate-600">
                  <td className="px-6 py-4 font-medium text-slate-800">{conv.clientName}</td>
                  <td className="px-6 py-4">{conv.sector}</td>
                  <td className="px-6 py-4">{conv.status}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-blue-600 font-bold text-xs hover:underline">ATENDER</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, color }: { title: string, value: string, color: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">{title}</p>
      <h3 className={`text-3xl font-black ${color}`}>{value}</h3>
    </div>
  );
}
