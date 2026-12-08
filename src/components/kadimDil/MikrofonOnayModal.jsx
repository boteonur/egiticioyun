import { useEffect, useRef } from 'react';

export default function MikrofonOnayModal({ isOpen, onAccept, onDecline }) {
  const yesBtnRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      yesBtnRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <div id="mm" className={isOpen ? 'show' : ''}>
      <div className="mb">
        <div className="mi">🎤</div>
        <h2>Sesli cevap verebilirsin</h2>
        <p>
          Cevabı klavyeyle yazabilir ya da sesli söyleyebilirsin. Sesli modda
          söylediğin kelimeler sırayla kutulara yazılır. Tüm kelimeleri
          söyleyince cevap kontrol edilir ve otomatik olarak sonraki soruya
          geçilir. Onaylarsan tarayıcı mikrofon izni isteyecek.
        </p>
        <div className="bt">
          <button ref={yesBtnRef} id="mYes" type="button" onClick={onAccept}>
            🎤 Onayla
          </button>
          <button className="sec" id="mNo" type="button" onClick={onDecline}>
            ⌨️ Yazarak cevaplayacağım
          </button>
        </div>
      </div>
    </div>
  );
}
