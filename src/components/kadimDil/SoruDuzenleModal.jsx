import { useState } from 'react';
import { compressImageFile } from '../../utils/kadimDilUtils';

export default function SoruDuzenleModal({
  item,
  errorMsg,
  saving,
  onClose,
  onSave,
  onPreviewImg,
}) {
  const [question, setQuestion] = useState(() => item?.q || '');
  const [answer, setAnswer] = useState(() => item?.a || '');
  const [imgData, setImgData] = useState(() => item?.img || '');
  const [imgError, setImgError] = useState('');

  if (!item) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError('');
    try {
      const compressed = await compressImageFile(file, 360, 0.78);
      setImgData(compressed);
      onPreviewImg?.(compressed);
    } catch (err) {
      setImgError(err.message || 'Görsel işlenemedi.');
    }
  };

  return (
    <div id="ed" className="show">
      <div className="mb">
        <h2 id="edh">{`${item.h} harfi`}</h2>

        <label>
          Soru metni
          <textarea
            id="edq"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </label>

        <label>
          Cevap
          <input
            type="text"
            id="eda"
            autoComplete="off"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </label>

        <label>
          Orta Alan Görseli (Dosya veya URL)
          <input
            type="text"
            placeholder="https://... (opsiyonel)"
            value={imgData.startsWith('data:') ? '' : imgData}
            onChange={(e) => {
              const val = e.target.value.trim();
              setImgData(val);
              onPreviewImg?.(val);
            }}
          />
        </label>

        <div className="ep">
          {imgData ? (
            <div className="kd-ep-row">
              <img id="edi" src={imgData} alt="" style={{ display: 'block' }} />
              <button
                type="button"
                className="sec kd-mini-btn"
                onClick={() => {
                  setImgData('');
                  onPreviewImg?.('');
                }}
              >
                Görseli Kaldır
              </button>
            </div>
          ) : (
            <img id="edi" alt="" style={{ display: 'none' }} />
          )}
          <input
            type="file"
            id="edf"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        <div id="edm">{imgError || errorMsg || ''}</div>

        <div className="bt">
          <button
            id="edS"
            type="button"
            disabled={saving}
            onClick={() => onSave({ q: question, a: answer, img: imgData })}
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
          <button className="sec" id="edC" type="button" onClick={onClose}>
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  );
}
