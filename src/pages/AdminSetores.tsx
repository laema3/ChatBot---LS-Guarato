import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { db } from '../lib/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, query } from 'firebase/firestore';
import { Trash2, Plus } from 'lucide-react';

export default function AdminSetores() {
  const [setores, setSetores] = useState<any[]>([]);
  const [newSetor, setNewSetor] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'departments'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSetores(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const addSetor = async () => {
    if (!newSetor) return;
    await addDoc(collection(db, 'departments'), { name: newSetor });
    setNewSetor('');
  };

  const deleteSetor = async () => {
    if (deletingId) {
      await deleteDoc(doc(db, 'departments', deletingId));
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      <ConfirmationDialog 
        isOpen={!!deletingId}
        title="Confirmar exclusão"
        message="Tem certeza que deseja excluir este setor?"
        onConfirm={deleteSetor}
        onCancel={() => setDeletingId(null)}
      />

      <h2 className="text-2xl font-bold mb-6">Gerenciar Setores</h2>
      
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6 flex gap-4">
        <input 
          type="text" 
          value={newSetor}
          onChange={(e) => setNewSetor(e.target.value)}
          placeholder="Nome do novo setor"
          className="flex-1 p-2 border rounded-md"
        />
        <button onClick={addSetor} className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2">
          <Plus size={20} /> Adicionar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {setores.map(setor => (
          <div key={setor.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
            <span className="font-medium">{setor.name}</span>
            <button onClick={() => setDeletingId(setor.id)} className="text-red-500 hover:text-red-700">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
