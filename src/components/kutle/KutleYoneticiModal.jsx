import { useMemo, useState } from 'react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../../config/firebase.js';
import {
  MASS_CATEGORIES,
  SAMPLE_AI_JSON,
  VALID_MASSES,
} from '../../data/kutleQuestions';
import { foldTurkish } from '../../utils/kadimDilUtils';
import { sanitizeImportedQuestion } from '../../utils/kutleUtils';

const AI_PROMPT_TEMPLATE = `Bana "KÜTLE" adlı eğitici bilgi yarışması oyunu için Türkçe genel kültür, fen bilimleri, matematik, tarih ve coğrafya alanlarından toplam 20 adet soru üret.
Soruları zorluk düzeyine göre kütle kategorilerine ayır:
- mass: 3 (kolay)
- mass: 4 (orta-kolay)
- mass: 6 (orta)
- mass: 8 (zor)
- mass: 10 (çok zor)

Soru tipleri ("type") karışık olsun:
- "mcq": 4 şıklı test ("options" dizisinde 4 şık olmalı ve "answer" doğru şıkla birebir aynı olmalı)
- "tf": Doğru/Yanlış ("answer" sadece "DOĞRU" veya "YANLIŞ" olmalı)
- "text": Tek kelimelik cevap ("answer" tek kelimelik net cevap olmalı)

 çıktıyı SADECE geçerli bir JSON dizisi olarak ver, başka açıklama yazma. Örnek format:
${SAMPLE_AI_JSON}`;

export default function KutleYoneticiModal({
  isOpen,
  isAdmin,
  adminUserEmail,
  adminEmails,
  catalog,
  onClose,
  onSaveQuestion,
  onDeleteQuestions,
  onMoveQuestions,
  onBulkImportQuestions,
  onResetMassCategory,
}) {
  // Auth state
  const [loginEmail, setLoginEmail] = useState('boteonur@gmail.com');
  const [password, setPassword] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authStatus, setAuthStatus] = useState(null);

  // Panel navigation
  const [activeView, setActiveView] = useState('database'); // 'database' | 'import'
  const [panelMass, setPanelMass] = useState(3);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [panelStatus, setPanelStatus] = useState(null);

  // Selection & confirmations
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkTargetMass, setBulkTargetMass] = useState(4);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add / Edit form state
  const [editing, setEditing] = useState(null); // null | { isNew, id, ... }
  const [formMass, setFormMass] = useState(3);
  const [formType, setFormType] = useState('mcq');
  const [formQ, setFormQ] = useState('');
  const [formOpts, setFormOpts] = useState(['', '', '', '']);
  const [formCorrectIdx, setFormCorrectIdx] = useState(0);
  const [formTf, setFormTf] = useState('DOĞRU');
  const [formTextAns, setFormTextAns] = useState('');
  const [formSaving, setFormSaving] = useState(false);

  // Bulk JSON state
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const itemsInMass = useMemo(
    () => (Array.isArray(catalog?.[panelMass]) ? catalog[panelMass] : []),
    [catalog, panelMass]
  );

  const filteredItems = useMemo(() => {
    const qNorm = foldTurkish(search);
    return itemsInMass.filter((it) => {
      if (typeFilter !== 'ALL' && it.type !== typeFilter) return false;
      if (!qNorm) return true;
      return (
        foldTurkish(it.q).includes(qNorm) ||
        foldTurkish(it.answer).includes(qNorm)
      );
    });
  }, [itemsInMass, search, typeFilter]);

  if (!isOpen) return null;

  const handleCopyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  // --- AUTH HANDLERS ---
  const handleLogin = async (e) => {
    e?.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!adminEmails.includes(cleanEmail)) {
      setAuthStatus({
        type: 'error',
        msg: 'Bu e-posta adresi yönetici yetkisine sahip değil.',
      });
      return;
    }
    if (!password) {
      setAuthStatus({ type: 'error', msg: 'Lütfen şifrenizi girin.' });
      return;
    }
    setAuthLoading(true);
    setAuthStatus({ type: 'info', msg: 'Giriş yapılıyor...' });
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setPassword('');
      setAuthStatus(null);
    } catch {
      setAuthStatus({ type: 'error', msg: 'Hatalı şifre veya giriş hatası!' });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e?.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!adminEmails.includes(cleanEmail)) {
      setAuthStatus({
        type: 'error',
        msg: 'Böyle bir yönetici e-posta adresi bulunamadı!',
      });
      return;
    }
    setAuthLoading(true);
    setAuthStatus({ type: 'info', msg: 'Sıfırlama bağlantısı gönderiliyor...' });
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthStatus({
        type: 'success',
        msg: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi!',
      });
    } catch {
      setAuthStatus({
        type: 'error',
        msg: 'Gönderilemedi. İnternet bağlantınızı kontrol edin.',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  // --- QUESTION FORM HANDLERS ---
  const openNewQuestion = () => {
    setEditing({ isNew: true, origMass: panelMass });
    setFormMass(panelMass);
    setFormType('mcq');
    setFormQ('');
    setFormOpts(['', '', '', '']);
    setFormCorrectIdx(0);
    setFormTf('DOĞRU');
    setFormTextAns('');
    setPanelStatus(null);
  };

  const openEditQuestion = (item) => {
    setEditing({ isNew: false, id: item.id, origMass: panelMass });
    setFormMass(panelMass);
    setFormType(item.type);
    setFormQ(item.q || '');
    if (item.type === 'mcq') {
      const opts = Array.isArray(item.options)
        ? [...item.options, '', '', '', ''].slice(0, 4)
        : ['', '', '', ''];
      setFormOpts(opts);
      const idx = opts.findIndex((o) => o === item.answer);
      setFormCorrectIdx(idx >= 0 ? idx : 0);
    } else {
      setFormOpts(['', '', '', '']);
      setFormCorrectIdx(0);
    }
    setFormTf(item.answer === 'YANLIŞ' ? 'YANLIŞ' : 'DOĞRU');
    setFormTextAns(item.type === 'text' ? item.answer || '' : '');
    setPanelStatus(null);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const cleanQ = formQ.trim();
    if (!cleanQ) {
      setPanelStatus({ type: 'error', msg: 'Soru metni boş olamaz.' });
      return;
    }

    let options = null;
    let answer;

    if (formType === 'mcq') {
      const trimmedOpts = formOpts.map((o) => o.trim());
      if (trimmedOpts.some((o) => !o)) {
        setPanelStatus({
          type: 'error',
          msg: 'Çoktan seçmeli sorularda 4 şıkkın tamamını doldurun.',
        });
        return;
      }
      options = trimmedOpts;
      answer = trimmedOpts[formCorrectIdx] || trimmedOpts[0];
    } else if (formType === 'tf') {
      answer = formTf;
    } else {
      answer = formTextAns.trim();
      if (!answer) {
        setPanelStatus({ type: 'error', msg: 'Doğru cevap boş olamaz.' });
        return;
      }
    }

    setFormSaving(true);
    const res = await onSaveQuestion({
      id: editing?.isNew ? null : editing?.id,
      fromMass: editing?.origMass ?? panelMass,
      toMass: Number(formMass),
      type: formType,
      q: cleanQ,
      options,
      answer,
    });
    setFormSaving(false);

    if (res?.ok) {
      setEditing(null);
      setPanelMass(Number(formMass));
      setPanelStatus({
        type: 'success',
        msg: editing?.isNew ? 'Yeni soru eklendi!' : 'Soru güncellendi!',
      });
    } else {
      setPanelStatus({
        type: 'error',
        msg: res?.error || 'Kayıt sırasında bir hata oluştu.',
      });
    }
  };

  // --- JSON BULK IMPORT ---
  const processJsonString = async (jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : null;

      if (!list) {
        setPanelStatus({
          type: 'error',
          msg: 'Geçersiz format: JSON kök elemanı bir soru dizisi ([ ... ]) olmalıdır.',
        });
        return;
      }

      const validItems = list.map(sanitizeImportedQuestion).filter(Boolean);
      if (validItems.length === 0) {
        setPanelStatus({
          type: 'error',
          msg: 'Dosyada geçerli soru bulunamadı. mass (3,4,6,8,10), type (mcq,tf,text), q ve answer alanlarını kontrol edin.',
        });
        return;
      }

      const res = await onBulkImportQuestions(validItems);
      if (res?.ok) {
        setRawJsonInput('');
        setPanelStatus({
          type: 'success',
          msg: `Harika! Toplam ${validItems.length} adet soru ilgili kütle kategorilerine eklendi.`,
        });
      }
    } catch (err) {
      setPanelStatus({
        type: 'error',
        msg: `JSON okuma hatası: ${err.message}`,
      });
    }
  };

  const handleJsonFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      await processJsonString(text);
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  // --- VIEW 1: ADMIN LOGIN ---
  if (!isAdmin) {
    return (
      <div className="kt-adm-overlay" onClick={onClose}>
        <div
          className="kt-adm-card kt-adm-login"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="kt-adm-close"
            aria-label="Kapat"
            onClick={onClose}
          >
            ✕
          </button>

          <div className="kt-lobby-pill">🔐 YÖNETİCİ GİRİŞİ</div>
          <h2>KÜTLE Soru Yönetimi</h2>
          <p className="kt-adm-sub">
            {forgotMode
              ? 'Şifre sıfırlama bağlantısı için yönetici e-postanızı onaylayın.'
              : 'Soruları kütlelerine göre düzenlemek, taşımak ve yapay zeka ile toplu JSON soru yüklemek için giriş yapın.'}
          </p>

          <form onSubmit={forgotMode ? handleResetPassword : handleLogin}>
            <label className="kt-adm-field">
              <span>Yönetici E-posta</span>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="boteonur@gmail.com"
                autoComplete="email"
              />
            </label>

            {!forgotMode && (
              <label className="kt-adm-field">
                <span>Yönetici Şifresi</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoFocus
                />
              </label>
            )}

            {authStatus && (
              <div className={`kt-adm-alert ${authStatus.type}`}>
                {authStatus.msg}
              </div>
            )}

            <div className="kt-adm-login-btns">
              <button
                type="submit"
                disabled={authLoading}
                className="kt-primary-btn multi"
              >
                {authLoading
                  ? 'Bekleyin...'
                  : forgotMode
                  ? 'Sıfırlama Bağlantısı Gönder'
                  : 'GİRİŞ YAP'}
              </button>
              <button
                type="button"
                className="kt-sec-btn"
                onClick={() => {
                  setForgotMode((f) => !f);
                  setAuthStatus(null);
                }}
              >
                {forgotMode ? 'Girişe Dön' : 'Şifremi Unuttum'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- VIEW 2: ADMIN DASHBOARD ---
  const allFilteredSelected =
    filteredItems.length > 0 &&
    filteredItems.every((it) => selectedIds.includes(it.id));

  return (
    <div className="kt-adm-overlay" onClick={onClose}>
      <div
        className="kt-adm-card kt-adm-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="kt-adm-header">
          <div>
            <h2>⚖️ Kütle Yönetici Paneli</h2>
            <span className="kt-adm-user">✓ {adminUserEmail}</span>
          </div>

          <div className="kt-adm-head-btns">
            <button
              type="button"
              className={`kt-sec-btn ${activeView === 'database' ? 'active-tab' : ''}`}
              onClick={() => {
                setActiveView('database');
                setPanelStatus(null);
              }}
            >
              📚 Soru Veritabanı
            </button>
            <button
              type="button"
              className={`kt-sec-btn ${activeView === 'import' ? 'active-tab' : ''}`}
              onClick={() => {
                setActiveView('import');
                setEditing(null);
                setPanelStatus(null);
              }}
            >
              🤖 Toplu JSON Yükle
            </button>
            <button
              type="button"
              className="kt-sec-btn"
              onClick={() => signOut(auth).catch(() => {})}
            >
              Çıkış
            </button>
            <button
              type="button"
              className="kt-adm-close inline"
              aria-label="Kapat"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        {panelStatus && (
          <div className={`kt-adm-alert ${panelStatus.type}`}>
            {panelStatus.msg}
          </div>
        )}

        {activeView === 'import' ? (
          <div className="kt-adm-import-body">
            <div className="kt-import-box">
              <div className="kt-import-col">
                <h3>📁 1. JSON Dosyası Seçerek Yükle</h3>
                <p>
                  Yapay zekaya hazırlattığınız <code>.json</code> uzantılı soru
                  dosyasını doğrudan yükleyin. Sorular içlerindeki{' '}
                  <code>mass</code> (3, 4, 6, 8, 10) değerlerine göre otomatik
                  olarak ilgili kütle kategorilerine dağıtılır.
                </p>
                <label className="kt-file-drop">
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleJsonFileUpload}
                  />
                  <span>📤 .JSON Dosyası Seç ve Yükle</span>
                </label>
              </div>

              <div className="kt-import-col">
                <h3>📋 2. Veya JSON Metnini Yapıştır</h3>
                <textarea
                  rows={5}
                  value={rawJsonInput}
                  onChange={(e) => setRawJsonInput(e.target.value)}
                  placeholder='[ { "mass": 3, "type": "mcq", ... } ]'
                />
                <button
                  type="button"
                  disabled={!rawJsonInput.trim()}
                  className="kt-primary-btn"
                  onClick={() => processJsonString(rawJsonInput)}
                >
                  + Yapıştırılan JSON Sorularını Ekle
                </button>
              </div>
            </div>

            {/* Kopyalanabilir Örnek JSON Şablonu */}
            <div className="kt-sample-section">
              <div className="kt-sample-head">
                <div>
                  <h4>Örnek JSON Kod Dizimi (Yapay Zeka Uyumlu)</h4>
                  <small>
                    <code>mass</code>: 3, 4, 6, 8 veya 10 • <code>type</code>:{' '}
                    <code>&quot;mcq&quot;</code> (4 şıklı),{' '}
                    <code>&quot;tf&quot;</code> (DOĞRU/YANLIŞ),{' '}
                    <code>&quot;text&quot;</code> (tek kelime)
                  </small>
                </div>
                <div className="kt-sample-btns">
                  <button
                    type="button"
                    className="kt-sec-btn"
                    onClick={() => handleCopyText(SAMPLE_AI_JSON, 'json')}
                  >
                    {copiedKey === 'json'
                      ? '✓ Örnek JSON Kopyalandı'
                      : '📋 Örnek JSON Kopyala'}
                  </button>
                  <button
                    type="button"
                    className="kt-sec-btn"
                    onClick={() => handleCopyText(AI_PROMPT_TEMPLATE, 'prompt')}
                  >
                    {copiedKey === 'prompt'
                      ? '✓ Yapay Zeka Komutu Kopyalandı'
                      : '🤖 Yapay Zeka Promptu Kopyala'}
                  </button>
                </div>
              </div>
              <pre className="kt-code-pre">
                <code>{SAMPLE_AI_JSON}</code>
              </pre>
            </div>
          </div>
        ) : editing ? (
          /* ADD / EDIT FORM */
          <form className="kt-adm-form" onSubmit={handleSubmitForm}>
            <div className="kt-adm-form-top">
              <h3>
                {editing.isNew ? '+ Yeni Soru Ekle' : '✏️ Soruyu Düzenle / Taşı'}
              </h3>
              <button
                type="button"
                className="kt-sec-btn"
                onClick={() => setEditing(null)}
              >
                ← Listeye Dön
              </button>
            </div>

            <div className="kt-adm-form-row">
              <label className="kt-adm-field">
                <span>Kütle Kategorisi (Zorluk)</span>
                <select
                  value={formMass}
                  onChange={(e) => setFormMass(Number(e.target.value))}
                >
                  {MASS_CATEGORIES.map((mc) => (
                    <option key={mc.mass} value={mc.mass}>
                      {mc.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kt-adm-field">
                <span>Soru Tipi</span>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                >
                  <option value="mcq">4 Şıklı Test (mcq)</option>
                  <option value="tf">Doğru / Yanlış (tf)</option>
                  <option value="text">Tek Kelime Cevap (text)</option>
                </select>
              </label>
            </div>

            <label className="kt-adm-field">
              <span>Soru Metni</span>
              <textarea
                rows={3}
                value={formQ}
                onChange={(e) => setFormQ(e.target.value)}
                placeholder="Soruyu buraya yazın..."
              />
            </label>

            {formType === 'mcq' && (
              <div className="kt-adm-opts-box">
                <span>Şıklar (Doğru cevabın yanındaki kutucuğu işaretleyin)</span>
                {formOpts.map((optVal, idx) => (
                  <div key={idx} className="kt-adm-opt-row">
                    <input
                      type="radio"
                      name="ktCorrectOpt"
                      checked={formCorrectIdx === idx}
                      onChange={() => setFormCorrectIdx(idx)}
                      title="Doğru şık olarak seç"
                    />
                    <span className="kt-opt-tag">
                      {['A', 'B', 'C', 'D'][idx]}
                    </span>
                    <input
                      type="text"
                      value={optVal}
                      onChange={(e) => {
                        const next = [...formOpts];
                        next[idx] = e.target.value;
                        setFormOpts(next);
                      }}
                      placeholder={`${idx + 1}. şık metni`}
                    />
                  </div>
                ))}
              </div>
            )}

            {formType === 'tf' && (
              <label className="kt-adm-field">
                <span>Doğru Yanıt</span>
                <select
                  value={formTf}
                  onChange={(e) => setFormTf(e.target.value)}
                >
                  <option value="DOĞRU">DOĞRU</option>
                  <option value="YANLIŞ">YANLIŞ</option>
                </select>
              </label>
            )}

            {formType === 'text' && (
              <label className="kt-adm-field">
                <span>Doğru Cevap (Tek Kelime)</span>
                <input
                  type="text"
                  value={formTextAns}
                  onChange={(e) => setFormTextAns(e.target.value)}
                  placeholder="Örn: Ankara"
                />
              </label>
            )}

            <div className="kt-adm-form-btns">
              <button
                type="submit"
                disabled={formSaving}
                className="kt-primary-btn multi"
              >
                {formSaving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
              <button
                type="button"
                className="kt-sec-btn"
                onClick={() => setEditing(null)}
              >
                Vazgeç
              </button>
            </div>
          </form>
        ) : (
          /* DATABASE LIST VIEW */
          <>
            {/* 5 Mass Category Tabs (3, 4, 6, 8, 10) */}
            <div className="kt-mass-tabs">
              {MASS_CATEGORIES.map((mc) => (
                <button
                  key={mc.mass}
                  type="button"
                  className={`kt-mass-tab ${panelMass === mc.mass ? 'sel' : ''}`}
                  onClick={() => {
                    setPanelMass(mc.mass);
                    setSelectedIds([]);
                    setConfirmDeleteId(null);
                    setConfirmReset(false);
                    setPanelStatus(null);
                    setBulkTargetMass(mc.mass === 3 ? 4 : 3);
                  }}
                >
                  <span className={`kt-ball kt-xs-ball metal-${mc.metal}`}>
                    {mc.mass}
                  </span>
                  <span>{mc.mass} Kütle</span>
                  <em className="kt-mass-cnt">
                    {catalog?.[mc.mass]?.length || 0}
                  </em>
                </button>
              ))}
            </div>

            <div className="kt-adm-toolbar">
              <label className="kt-chk-all" title="Listelenenleri seç">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedIds(filteredItems.map((it) => it.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                />
              </label>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`${panelMass} kütleli sorularda ara...`}
              />

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="ALL">Tüm Tipler</option>
                <option value="mcq">4 Şıklı Test</option>
                <option value="tf">Doğru / Yanlış</option>
                <option value="text">Tek Kelime</option>
              </select>

              <button
                type="button"
                className="kt-add-q-btn"
                onClick={openNewQuestion}
              >
                + Yeni Soru
              </button>
            </div>

            {/* Bulk Move / Delete Bar */}
            {selectedIds.length > 0 && (
              <div className="kt-bulk-bar">
                <span>
                  <strong>{selectedIds.length}</strong> soru seçildi
                </span>
                <div className="kt-bulk-actions">
                  <select
                    value={bulkTargetMass}
                    onChange={(e) => setBulkTargetMass(Number(e.target.value))}
                  >
                    {VALID_MASSES.filter((m) => m !== panelMass).map((m) => (
                      <option key={m} value={m}>
                        {m} Kütleli Sorulara Taşı
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="kt-sec-btn"
                    onClick={async () => {
                      await onMoveQuestions(
                        selectedIds,
                        panelMass,
                        bulkTargetMass
                      );
                      setPanelStatus({
                        type: 'success',
                        msg: `${selectedIds.length} soru ${bulkTargetMass} kütle kategorisine taşındı.`,
                      });
                      setSelectedIds([]);
                    }}
                  >
                    ⇄ Taşı
                  </button>
                  <button
                    type="button"
                    className="kt-danger-btn"
                    onClick={async () => {
                      await onDeleteQuestions(panelMass, selectedIds);
                      setPanelStatus({
                        type: 'success',
                        msg: `${selectedIds.length} soru silindi.`,
                      });
                      setSelectedIds([]);
                    }}
                  >
                    🗑️ Seçilenleri Sil
                  </button>
                </div>
              </div>
            )}

            <div className="kt-adm-list">
              {filteredItems.length === 0 ? (
                <div className="kt-adm-empty">
                  Bu kütle kategorisinde eşleşen soru bulunamadı.
                </div>
              ) : (
                filteredItems.map((it) => {
                  const checked = selectedIds.includes(it.id);
                  return (
                    <div key={it.id} className="kt-adm-q-row">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            checked
                              ? prev.filter((x) => x !== it.id)
                              : [...prev, it.id]
                          )
                        }
                      />

                      <div className="kt-adm-q-main">
                        <div className="kt-adm-q-meta">
                          <span className={`kt-qtype-pill t-${it.type}`}>
                            {it.type === 'mcq'
                              ? '4 ŞIK'
                              : it.type === 'tf'
                              ? 'D / Y'
                              : 'KELİME'}
                          </span>
                          <span className="kt-adm-ans">
                            Cevap: <strong>{it.answer}</strong>
                          </span>
                        </div>
                        <div className="kt-adm-q-txt">{it.q}</div>
                        {it.type === 'mcq' && Array.isArray(it.options) && (
                          <div className="kt-adm-q-opts">
                            {it.options.join(' • ')}
                          </div>
                        )}
                      </div>

                      <div className="kt-adm-q-controls">
                        <select
                          aria-label="Başka kütle kategorisine taşı"
                          title="Zorluk / Kütle kategorisini değiştir"
                          value={panelMass}
                          onChange={async (e) => {
                            const nextMass = Number(e.target.value);
                            if (nextMass === panelMass) return;
                            await onMoveQuestions([it.id], panelMass, nextMass);
                            setPanelStatus({
                              type: 'success',
                              msg: `Soru ${nextMass} kütleli sorulara taşındı.`,
                            });
                          }}
                        >
                          {VALID_MASSES.map((m) => (
                            <option key={m} value={m}>
                              {m} Kütle
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="kt-sec-btn sm"
                          onClick={() => openEditQuestion(it)}
                        >
                          Düzenle
                        </button>

                        {confirmDeleteId === it.id ? (
                          <button
                            type="button"
                            className="kt-danger-btn sm"
                            onClick={async () => {
                              await onDeleteQuestions(panelMass, [it.id]);
                              setConfirmDeleteId(null);
                              setPanelStatus({
                                type: 'success',
                                msg: 'Soru silindi.',
                              });
                            }}
                          >
                            Onayla
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="kt-sec-btn sm"
                            onClick={() => setConfirmDeleteId(it.id)}
                          >
                            Sil
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="kt-adm-footer">
              <span>
                {panelMass} Kütle Kategorisi: {filteredItems.length} /{' '}
                {itemsInMass.length} soru
              </span>
              {confirmReset ? (
                <div className="kt-reset-row">
                  <span>Varsayılanlara sıfırlansın mı?</span>
                  <button
                    type="button"
                    className="kt-danger-btn sm"
                    onClick={async () => {
                      await onResetMassCategory(panelMass);
                      setConfirmReset(false);
                      setPanelStatus({
                        type: 'success',
                        msg: `${panelMass} kütleli sorular varsayılana döndürüldü.`,
                      });
                    }}
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    className="kt-sec-btn sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    İptal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="kt-sec-btn sm"
                  onClick={() => setConfirmReset(true)}
                >
                  Bu Kategoriyi Varsayılana Sıfırla
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
