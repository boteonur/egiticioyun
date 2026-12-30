import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
// Dosya isimleriyle birebir aynı olmalı (Büyük/küçük harf duyarlı)
import AnaSayfa from './pages/AnaSayfa';
import Deme from './pages/Deme';
import Lockedchecker from './pages/Lockedchecker';
import KadimDil from './pages/KadimDil';
import Kutle from './pages/Kutle';
import {
  startActivePresence,
  trackSiteVisit,
} from './utils/visitorTracker';

const Istanbul1724 = lazy(() => import('./pages/Istanbul1724'));
const KelimeKupu = lazy(() => import('./pages/KelimeKupu'));

export default function App() {
  useEffect(() => {
    trackSiteVisit();
    const stopPresence = startActivePresence();
    return () => stopPresence();
  }, []);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AnaSayfa />} />
          <Route path="/deme" element={<Deme />} />
          <Route path="/lockedchecker" element={<Lockedchecker />} />
          <Route path="/kadimdil" element={<KadimDil />} />
          <Route path="/kutle" element={<Kutle />} />
          <Route
            path="/lettris"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-stone-950 text-amber-200 flex items-center justify-center font-bold text-lg">
                    🧊 Lettris 3B Yükleniyor...
                  </div>
                }
              >
                <KelimeKupu />
              </Suspense>
            }
          />
          <Route
            path="/kelimekup"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-stone-950 text-amber-200 flex items-center justify-center font-bold text-lg">
                    🧊 Lettris 3B Yükleniyor...
                  </div>
                }
              >
                <KelimeKupu />
              </Suspense>
            }
          />
          <Route
            path="/istanbul1724"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-slate-950 text-amber-200 flex items-center justify-center font-bold text-lg">
                    🌀 1724 İstanbul 3B Dünyası Yükleniyor...
                  </div>
                }
              >
                <Istanbul1724 />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
      <Analytics />
    </>
  );
}