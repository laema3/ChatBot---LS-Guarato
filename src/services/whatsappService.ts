
import axios from 'axios';

const API_URL = process.env.WHATSAPP_API_URL;
const API_TOKEN = process.env.WHATSAPP_API_TOKEN;

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'apikey': API_TOKEN,
    'Content-Type': 'application/json'
  }
});

export const getQrCode = async (instanceName: string) => {
  if (!API_URL || !API_TOKEN) throw new Error('Gateway não configurado');
  const response = await client.get(`/instance/connect/${instanceName}`);
  return response.data; // Espera-se que retorne o base64 do QR Code
};

export const getStatus = async (instanceName: string) => {
  if (!API_URL || !API_TOKEN) throw new Error('Gateway não configurado');
  const response = await client.get(`/instance/connectionState/${instanceName}`);
  return response.data; // Espera-se estado da conexão
};
