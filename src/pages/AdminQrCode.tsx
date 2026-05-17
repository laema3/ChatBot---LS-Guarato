import { useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import { getQrCode } from '../services/whatsappService';

export default function AdminQrCode() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRealQrCode = async () => {
    setLoading(true);
    try {
      const data = await getQrCode('instance-padrao');
      setQrCode(data.base64);
    } catch (error) {
      console.error('Erro ao buscar QR:', error);
      alert('Erro ao buscar QR. Verifique as configurações de WHATSAPP_API_URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <h2 className="text-2xl font-bold mb-6">Conexão WhatsApp</h2>
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
        {qrCode ? (
          <img src={qrCode} alt="WhatsApp QR Code" className="mb-6" />
        ) : (
          <div className="w-64 h-64 bg-slate-100 flex items-center justify-center mb-6 text-slate-400">
            {loading ? 'Carregando...' : 'QR Code aguardando'}
          </div>
        )}
        
        <button 
          onClick={fetchRealQrCode}
          disabled={loading}
          className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Carregando...' : 'Obter QR Code'}
        </button>
      </div>
    </AdminLayout>
  );
}
