import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { auth, db } from '../lib/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, query, updateDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Trash2, Plus, Edit2 } from 'lucide-react';

export default function AdminAtendentes() {
  const [atendentes, setAtendentes] = useState<any[]>([]);
  const [setores, setSetores] = useState<any[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [selectedSetor, setSelectedSetor] = useState('');
  const [selectedRole, setSelectedRole] = useState('atendente');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const q1 = query(collection(db, 'attendants'));
    const unsub1 = onSnapshot(q1, (snapshot) => {
      setAtendentes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const q2 = query(collection(db, 'departments'));
    const unsub2 = onSnapshot(q2, (snapshot) => {
      setSetores(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => { unsub1(); unsub2(); };
  }, []);

  const handleSave = async () => {
    if (!newEmail || !newEmail.includes('@')) {
        alert('Email inválido');
        return;
    }
    if (editingId) {
      await updateDoc(doc(db, 'attendants', editingId), {
        email: newEmail,
        sector: selectedSetor || 'Geral',
        role: selectedRole,
      });
      setEditingId(null);
    } else {
      if (!newPassword || newPassword.length < 6) {
        alert('Senha deve ter pelo menos 6 caracteres');
        return;
      }
      try {
        await createUserWithEmailAndPassword(auth, newEmail, newPassword);
        await addDoc(collection(db, 'attendants'), {
          email: newEmail,
          sector: selectedSetor || 'Geral',
          role: selectedRole,
          status: 'OFFLINE'
        });
      } catch (err: any) {
        alert('Erro ao cadastrar: ' + err.message);
        return;
      }
    }
    setNewEmail('');
    setNewPassword('');
    setSelectedSetor('');
    setSelectedRole('atendente');
  };

  const startEdit = (at: any) => {
    setEditingId(at.id);
    setNewEmail(at.email);
    setSelectedSetor(at.sector);
    setSelectedRole(at.role || 'atendente');
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteAtendente = async () => {
    if (deletingId) {
        await deleteDoc(doc(db, 'attendants', deletingId));
        setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      <ConfirmationDialog 
        isOpen={!!deletingId}
        title="Confirmar exclusão"
        message="Tem certeza que deseja excluir este atendente?"
        onConfirm={deleteAtendente}
        onCancel={() => setDeletingId(null)}
      />

      <h2 className="text-2xl font-bold mb-6">Gerenciar Atendentes</h2>
      
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6 flex gap-4">
        <input 
          type="email" 
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="Email do novo atendente"
          className="flex-1 p-2 border rounded-md"
        />
        {!editingId && (
          <input 
            type="password" 
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Senha"
            className="flex-1 p-2 border rounded-md"
          />
        )}
        <select 
          value={selectedSetor} 
          onChange={(e) => setSelectedSetor(e.target.value)}
          className="p-2 border rounded-md"
        >
          <option value="">Selecione o setor</option>
          {setores.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
        <select 
          value={selectedRole} 
          onChange={(e) => setSelectedRole(e.target.value)}
          className="p-2 border rounded-md"
        >
          <option value="atendente">Atendente</option>
          <option value="admin">Admin</option>
        </select>
        <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2">
          {editingId ? 'Atualizar' : <><Plus size={20} /> Adicionar</>}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 font-black">
            <tr>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Setor</th>
              <th className="px-6 py-3">Perfil</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {atendentes.map(at => (
              <tr key={at.id} className="text-sm text-slate-600">
                <td className="px-6 py-4">{at.email}</td>
                <td className="px-6 py-4">{at.sector}</td>
                <td className="px-6 py-4">{at.role}</td>
                <td className="px-6 py-4">{at.status}</td>
                <td className="px-6 py-4 text-right flex gap-2 justify-end">
                  <button onClick={() => startEdit(at)} className="text-blue-500 hover:text-blue-700">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => setDeletingId(at.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

