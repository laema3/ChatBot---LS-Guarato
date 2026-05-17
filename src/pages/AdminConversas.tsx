import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import { auth, db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, doc, addDoc, serverTimestamp, updateDoc, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { Send, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { getStatus } from '../services/whatsappService';

export default function AdminConversas() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [atendentes, setAtendentes] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
        if (!user) return;
        const attQuery = query(collection(db, 'attendants'), where('email', '==', user.email));
        const snapshot = await getDocs(attQuery);
        if (!snapshot.empty) {
            const attData = snapshot.docs[0].data();
            setUserRole(attData.role);
            
            let convQuery;
            if (attData.role === 'admin') {
              convQuery = query(collection(db, 'conversations'), orderBy('updatedAt', 'desc'));
            } else {
              convQuery = query(
                collection(db, 'conversations'), 
                where('attendantEmail', '==', user.email),
                orderBy('updatedAt', 'desc')
              );
            }
            const unsubscribeConv = onSnapshot(convQuery, (snapshot) => {
              setConversations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            });
            return unsubscribeConv;
        }
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const data = await getStatus('instance-padrao');
        setConnectionStatus(data.instance?.connectionStatus === 'connected' ? 'connected' : 'disconnected');
      } catch (e) {
        setConnectionStatus('disconnected');
      }
    };
    checkStatus();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'attendants'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAtendentes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!selectedConv) return;
    const q = query(collection(db, `conversations/${selectedConv.id}/messages`), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [selectedConv]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv) return;
    await addDoc(collection(db, `conversations/${selectedConv.id}/messages`), {
      text: newMessage,
      senderId: 'admin',
      createdAt: serverTimestamp(),
    });
    setNewMessage('');
  };

  const assignAttendant = async (attendantId: string, attendantEmail: string) => {
    if (!selectedConv) return;
    await updateDoc(doc(db, 'conversations', selectedConv.id), {
      attendantId,
      attendantEmail
    });
  };

  return (
    <AdminLayout>
      <div className="flex h-[calc(100vh-160px)] bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-col">
        <div className="p-3 border-b flex items-center justify-between bg-slate-50">
          <h3 className="font-bold">Conversas</h3>
          <div className="flex items-center gap-2 text-xs">
            {connectionStatus === 'connected' && <><CheckCircle className="text-green-500" size={14} /> Online</>}
            {connectionStatus === 'disconnected' && <><XCircle className="text-red-500" size={14} /> Offline</>}
            {!connectionStatus && <Loader2 className="animate-spin" size={14} />}
          </div>
        </div>
        <div className="flex h-full overflow-hidden flex-1">
        {/* List */}
        <div className="w-1/3 border-r border-slate-200 overflow-auto">
          {conversations.map(conv => (
            <div 
              key={conv.id} 
              onClick={() => setSelectedConv(conv)}
              className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 ${selectedConv?.id === conv.id ? 'bg-blue-50' : ''}`}
            >
              <div className="font-bold text-sm text-slate-800">{conv.clientName}</div>
              <div className="text-xs text-slate-500">{conv.sector} {conv.attendantEmail && `- ${conv.attendantEmail}`}</div>
            </div>
          ))}
        </div>
        {/* Chat */}
        <div className="flex-1 flex flex-col">
          {selectedConv ? (
            <>
              <div className="p-3 border-b flex justify-between items-center text-xs">
                <span>Atendente:</span>
                <select 
                  onChange={(e) => {
                    const [id, email] = e.target.value.split('|');
                    assignAttendant(id, email);
                  }}
                  value={selectedConv.attendantId ? `${selectedConv.attendantId}|${selectedConv.attendantEmail}` : ""}
                  className="border rounded p-1"
                >
                  <option value="">Selecione...</option>
                  {atendentes.map(at => (
                    <option key={at.id} value={`${at.id}|${at.email}`}>{at.email}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 p-4 overflow-auto bg-slate-50 space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`p-3 rounded-xl max-w-[80%] ${msg.senderId === 'admin' ? 'bg-blue-600 text-white self-end' : 'bg-white text-slate-800'}`}>
                    {msg.text}
                  </div>
                ))}
              </div>
              <div className="p-4 bg-white border-t border-slate-200 flex gap-2">
                <input 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Digite sua resposta..."
                  className="flex-1 p-2 border rounded-md"
                />
                <button onClick={sendMessage} className="bg-blue-600 text-white p-2 rounded-md">
                  <Send size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">Selecione uma conversa</div>
          )}
        </div>
        </div>
      </div>
    </AdminLayout>
  );
}
