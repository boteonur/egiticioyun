import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
// Dosya isimleriyle birebir aynı olmalı (Büyük/küçük harf duyarlı)
import AnaSayfa from './pages/AnaSayfa';
import Deme from './pages/Deme';
import Lockedchecker from './pages/Lockedchecker';
import KadimDil from './pages/KadimDil';

export default function App() {
return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AnaSayfa />} />
          <Route path="/deme" element={<Deme />} />
          <Route path="/lockedchecker" element={<Lockedchecker />} />
          <Route path="/kadimdil" element={<KadimDil />} />
        </Routes>
      </BrowserRouter>
      <Analytics />
    </>
  );
}