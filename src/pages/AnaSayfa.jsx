import { Link, BrowserRouter, useInRouterContext } from 'react-router-dom';
import VisitorCounterButton from '../components/VisitorCounterButton';

function AnaSayfaContent() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8">
      
      {/* SİTE ANA LOGOSU (anasayfa.jpg) BURAYA EKLENDİ */}
      <img 
        src="/anasayfa.png" 
        alt="Eğitici Oyunlar Ana Sayfa" 
        className="w-48 sm:w-64 md:w-80 object-contain mb-12 drop-shadow-xl rounded-3xl" 
      />
      {/* Container: Mobilde alt alta, tablette 2'li, geniş ekranda dengeli ızgara */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl items-stretch">
        
        {/* Deme Oyunu Butonu ve Logosu */}
        <Link 
          to="/deme" 
          className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center justify-center w-full"
        >
          <img 
            src="/deme_logo.png" 
            alt="Deme Oyunu" 
            className="w-full h-40 md:h-48 object-contain drop-shadow-md" 
          />
        </Link>
        
        {/* Locked Checker Butonu ve Logosu */}
        <Link 
          to="/lockedchecker" 
          className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center justify-center w-full"
        >
          <img 
            src="/lc_logo.png" 
            alt="Locked Checker" 
            className="w-full h-40 md:h-48 object-contain drop-shadow-md" 
          />
        </Link>

        {/* Kadim Dil Oyunu Kartı */}
        <Link
          to="/kadimdil"
          className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center justify-center w-full"
        >
          <img
            src="/kadim_dil_logo.svg"
            alt="Kadim Dil"
            className="w-full h-40 md:h-48 object-contain drop-shadow-md"
          />
        </Link>

        {/* Kütle Oyunu Kartı */}
        <Link
          to="/kutle"
          className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center justify-center w-full"
        >
          <img
            src="/kutle_logo.svg"
            alt="Kütle Oyunu"
            className="w-full h-40 md:h-48 object-contain drop-shadow-md"
          />
        </Link>

        {/* İstanbul 1724: Zaman Kapısı (3B Macera Oyunu) Kartı */}
        <Link
          to="/istanbul1724"
          className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center justify-center w-full"
        >
          <img
            src="/istanbul_1724_logo.jpg"
            alt="İstanbul 1724 — Zaman Kapısı"
            className="w-full h-40 md:h-48 object-contain drop-shadow-md"
          />
        </Link>
        
      </div>

      <VisitorCounterButton />
    </div>
  );
}
export default function AnaSayfa() {
  // Önizleme (Canvas) ortamında sayfa tek başına açıldığında <Link> bileşeninin çökmesini
  // önlemek için bir Router bağlamında olup olmadığımızı kontrol ediyoruz.
  const inRouter = useInRouterContext();

  if (!inRouter) {
    return (
      <BrowserRouter>
        <AnaSayfaContent />
      </BrowserRouter>
    );
  }

  return <AnaSayfaContent />;
}