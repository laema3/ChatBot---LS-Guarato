import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, where, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

export default function AdminFila() {
  const [fila, setFila] = useState<any[]>([]);
  const { profile } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'conversations'), where('status', '==', 'QUEUE'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFila(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const atender = async (id: string) => {
    if (!profile) return;
    await updateDoc(doc(db, 'conversations', id), {
      status: 'ACTIVE',
      assignedTo: profile.email
    });
  };

  return (
    <AdminLayout>
      <h2 className="text-2xl font-bold mb-6">Fila de Espera</h2>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 font-black">
            <tr>
              <th className="px-6 py-3">Cliente</th>
              <th className="px-6 py-3">Setor</th>
              <th className="px-6 py-3 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fila.map(conv => (
              <tr key={conv.id} className="text-sm text-slate-600">
                <td className="px-6 py-4">{conv.clientName}</td>
                <td className="px-6 py-4">{conv.sector}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => atender(conv.id)} className="text-blue-600 font-bold text-xs hover:underline">ATENDER</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
