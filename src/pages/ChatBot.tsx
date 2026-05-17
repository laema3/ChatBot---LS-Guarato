import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Phone, Store, Users, UserPlus, Send } from 'lucide-react';
import { createConversation, sendMessage, subscribeToMessages } from '../services/chatService';

export default function ChatBot() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  const startChat = async (sector: string) => {
    setLoading(true);
    console.log('Attempting to create conversation for sector:', sector);
    try {
      const id = await createConversation("Cliente Anonimo", sector);
      setConversationId(id);
      console.log('Conversation created successfully. ID:', id);
    } catch (e) {
      console.error('Error creating conversation:', e);
      alert('Erro ao iniciar chat: ' + e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (conversationId) {
      return subscribeToMessages(conversationId, (msgs) => setMessages(msgs));
    }
  }, [conversationId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversationId) return;
    console.log('Sending message:', newMessage, 'to conv:', conversationId);
    await sendMessage(conversationId, 'client', newMessage);
    setNewMessage('');
    console.log('Message sent');
  };

  if (conversationId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-900 rounded-[2rem] border-[6px] border-slate-800 shadow-2xl relative flex flex-col overflow-hidden min-h-[600px]">
          <div className="flex-1 p-4 flex flex-col gap-4 bg-[#f0f2f5] overflow-auto">
            {messages.map(msg => (
              <div key={msg.id} className={`p-3 rounded-xl max-w-[85%] ${msg.senderId === 'client' ? 'bg-blue-600 text-white self-end' : 'bg-white text-slate-800'}`}>
                <p className="text-xs">{msg.text}</p>
              </div>
            ))}
          </div>
          <div className="p-4 bg-white border-t border-slate-200 flex gap-2">
            <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1 p-2 bg-slate-100 rounded-full text-xs" placeholder="Digite..." />
            <button onClick={handleSendMessage} className="bg-blue-600 text-white p-2 rounded-full"><Send size={16} /></button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 rounded-[2rem] border-[6px] border-slate-800 shadow-2xl relative flex flex-col overflow-hidden min-h-[600px]">
        
        {/* Mock Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20"></div>
        
        {/* Header */}
        <div className="pt-10 pb-4 px-6 bg-slate-900 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white">LS</div>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">LS GUARATO</p>
            <p className="text-[10px] text-green-400">Online agora</p>
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 p-4 flex flex-col gap-4 bg-[#f0f2f5]">
          <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] self-start">
            <p className="text-[11px] text-slate-700 leading-relaxed">
              Olá 👋 Seja bem-vindo ao atendimento digital da <b>LS GUARATO</b>.<br/><br/>
              Escolha abaixo o setor desejado para iniciarmos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 mt-2">
            <Button icon={<Users className="w-4 h-4" />} label="RH / Vagas" onClick={() => startChat('RH')} disabled={loading} />
            <Button icon={<Phone className="w-4 h-4" />} label="TELEVENDAS" onClick={() => startChat('TELEVENDAS')} disabled={loading} />
            <Button icon={<Store className="w-4 h-4" />} label="ENTREGAS" onClick={() => startChat('ENTREGAS')} disabled={loading} />
            <Button icon={<UserPlus className="w-4 h-4" />} label="FALAR COM ATENDENTE" variant="secondary" onClick={() => startChat('GERAL')} disabled={loading} />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="bg-slate-100 rounded-full h-10 px-4 flex items-center text-xs text-slate-400">
            {loading ? 'Iniciando...' : 'Digite sua mensagem...'}
          </div>
        </div>
      </div>
    </div>
  );
}

function Button({ icon, label, variant = 'primary', onClick, disabled }: { icon: React.ReactNode, label: string, variant?: 'primary' | 'secondary', onClick: () => void, disabled?: boolean }) {
  const baseClasses = "w-full py-3 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-between";
  const variants = {
    primary: "bg-white border border-slate-200 text-blue-600 hover:bg-blue-50",
    secondary: "bg-slate-800 text-white hover:bg-slate-700"
  };
  
  return (
    <button className={`${baseClasses} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={onClick} disabled={disabled}>
      {label}
      {icon}
    </button>
  );
}
