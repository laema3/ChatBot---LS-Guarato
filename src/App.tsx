/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ChatBot from './pages/ChatBot.tsx';
import Login from './pages/Login.tsx';
import AdminDashboard from './pages/AdminDashboard.tsx';
import AdminAtendentes from './pages/AdminAtendentes.tsx';
import AdminSetores from './pages/AdminSetores.tsx';
import AdminConversas from './pages/AdminConversas.tsx';
import AdminFila from './pages/AdminFila.tsx';
import AdminQrCode from './pages/AdminQrCode.tsx';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatBot />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/conversas" element={<AdminConversas />} />
        <Route path="/admin/fila" element={<AdminFila />} />
        <Route path="/admin/atendentes" element={<AdminAtendentes />} />
        <Route path="/admin/setores" element={<AdminSetores />} />
        <Route path="/admin/qrcode" element={<AdminQrCode />} />
      </Routes>
    </Router>
  );
}
