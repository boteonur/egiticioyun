import { useMemo, useState } from 'react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../../config/firebase.js';
import { CATS, CAT_KEYS, ICON, ORDER, TC } from '../../data/kadimDilData';
import { compressImageFile, foldTurkish } from '../../utils/kadimDilUtils';

const LETTERS = ORDER.split('');

export default function YoneticiPanelModal({
  isOpen,
  isAdmin,
  adminUserEmail,
  adminEmails,
  catalog,
  imageMap,
  reports = [],
  activeCat,
  ringEditMode,
  onToggleRingEditMode,
  onClose,
  onSaveItem,
  onDeleteItem,
  onResetCategory,
  onDismissReport,
}) {
  // Login state
  const [loginEmail, setLoginEmail] = useState('boteonur@gmail.com');
  const [password, setPassword] = useState('');
  const [authStatus, setAuthStatus] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  // Panel state
  const [panelCat, setPanelCat] = useState(activeCat || 'atasozu');
  const [search, setSearch] = useState('');
  const [letterFilter, setLetterFilter] = useState('ALL');
  const [onlyReported, setOnlyReported] = useState(false);
  const [panelStatus, setPanelStatus] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Form state (null = list view, object = adding/editing)
  const [formItem, setFormItem] = useState(null);
  const [formLetter, setFormLetter] = useState('A');
  const [formQ, setFormQ] = useState('');
  const [formA, setFormA] = useState('');
  const [formImg, setFormImg] = useState('');
  const [formSaving, setFormSaving] = useState(false);

  const reportsByCat = useMemo(() => {
    const counts = { atasozu: 0, deyim: 0, kelime: 0 };
    reports.forEach((r) => {
      if (r?.cat && counts[r.cat] !== undefined) {
        counts[r.cat] += 1;
      }
    });
    return counts;
  }, [reports]);

  const reportsByItemId = useMemo(() => {
    const map = {};
    reports.forEach((r) => {
      if (!r?.itemId) return;
      if (!map[r.itemId]) map[r.itemId] = [];
      map[r.itemId].push(r);
    });
    return map;
  }, [reports]);

  const itemsInCat = useMemo(
    () => (Array.isArray(catalog?.[panelCat]) ? catalog[panelCat] : []),
    [catalog, panelCat]
  );

  const filteredItems = useMemo(() => {
    const qNorm = foldTurkish(search);
    return itemsInCat.filter((it) => {
      if (onlyReported && !(reportsByItemId[it.id]?.length > 0)) return false;
      if (letterFilter !== 'ALL' && it.h !== letterFilter) return false;
      if (!qNorm) return true;
      return (
        foldTurkish(it.h).includes(qNorm) ||
        foldTurkish(it.a).includes(qNorm) ||
        foldTurkish(it.q).includes(qNorm)
      );
    });
  }, [itemsInCat, letterFilter, onlyReported, reportsByItemId, search]);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e?.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (!adminEmails.includes(cleanEmail)) {
      setAuthStatus({
        type: 'error',
        msg: 'Bu e-posta adresi yönetici listesinde tanımlı değil.',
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
    setAuthStatus({ type: 'info', msg: 'Şifre sıfırlama bağlantısı gönderiliyor...' });
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthStatus({
        type: 'success',
        msg: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi!',
      });
    } catch {
      setAuthStatus({
        type: 'error',
        msg: 'Gönderilemedi. Bağlantınızı kontrol edin.',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setPanelStatus(null);
    } catch {
      // Ignore signout error
    }
  };

  const openNewForm = () => {
    const initialLetter = letterFilter !== 'ALL' ? letterFilter : 'A';
    setFormItem({ isNew: true });
    setFormLetter(initialLetter);
    setFormQ('');
    setFormA('');
    setFormImg('');
    setPanelStatus(null);
  };

  const openEditForm = (item) => {
    setFormItem({ isNew: false, ...item });
    setFormLetter(item.h);
    setFormQ(item.q);
    setFormA(item.a);
    setFormImg(imageMap?.[item.id] ?? item.img ?? '');
    setPanelStatus(null);
  };

  const handleFormImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360, 0.78);
      setFormImg(compressed);
    } catch (err) {
      setPanelStatus({
        type: 'error',
        msg: err.message || 'Görsel yüklenemedi.',
      });
    }
  };

  const handleAnswerChange = (val) => {
    setFormA(val);
    if (formItem?.isNew && val.trim().length > 0) {
      const firstChar = val.trim().charAt(0).toLocaleUpperCase('tr');
      if (LETTERS.includes(firstChar)) {
        setFormLetter(firstChar);
      }
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const cleanQ = formQ.trim();
    const cleanA = formA.trim();
    if (!cleanQ || !cleanA) {
      setPanelStatus({ type: 'error', msg: 'Soru metni ve cevap boş olamaz.' });
      return;
    }
    if (foldTurkish(cleanA).charAt(0) !== foldTurkish(formLetter)) {
      setPanelStatus({
        type: 'error',
        msg: `Cevap seçili "${formLetter}" harfiyle başlamalıdır.`,
      });
      return;
    }

    setFormSaving(true);
    setPanelStatus(null);
    const result = await onSaveItem(panelCat, {
      id: formItem?.isNew ? null : formItem?.id,
      h: formLetter,
      q: cleanQ,
      a: cleanA,
      a0: formItem?.a0 || cleanA,
      img: formImg,
    });
    setFormSaving(false);

    if (result?.ok) {
      setFormItem(null);
      setPanelStatus({
        type: 'success',
        msg: result.cloud
          ? formItem?.isNew
            ? 'Yeni soru veritabanına eklendi!'
            : 'Soru güncellendi!'
          : 'Yerel olarak kaydedildi (Firestore yazma izni yok).',
      });
    } else {
      setPanelStatus({
        type: 'error',
        msg: result?.error || 'Kayıt sırasında hata oluştu.',
      });
    }
  };

  const handleConfirmDelete = async (itemId) => {
    const result = await onDeleteItem(panelCat, itemId);
    setConfirmDeleteId(null);
    if (result?.ok) {
      setPanelStatus({
        type: 'success',
        msg: result.cloud
          ? 'Soru silindi.'
          : 'Yerel olarak silindi (Firestore yazma izni yok).',
      });
    } else {
      setPanelStatus({
        type: 'error',
        msg: result?.error || 'Silme işlemi başarısız.',
      });
    }
  };

  const handleReset = async () => {
    const result = await onResetCategory(panelCat);
    setConfirmReset(false);
    if (result?.ok) {
      setPanelStatus({
        type: 'success',
        msg: `${CATS[panelCat]} varsayılan sorulara sıfırlandı.`,
      });
    }
  };

  // --- VIEW 1: ADMIN LOGIN ---
  if (!isAdmin) {
    return (
      <div className="kd-admin-overlay" onClick={onClose}>
        <div
          className="kd-admin-card kd-admin-login"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="kd-admin-close"
            aria-label="Kapat"
            onClick={onClose}
          >
            ✕
          </button>

          <div className="kd-admin-badge">🔐 YÖNETİCİ GİRİŞİ</div>
          <h2>Kadim Dil Yönetimi</h2>
          <p className="kd-admin-sub">
            {forgotMode
              ? 'Şifre sıfırlama bağlantısı için yönetici e-postanızı onaylayın.'
              : 'Soruları eklemek, düzenlemek, silmek ve orta alan görsellerini yönetmek için giriş yapın.'}
          </p>

          <form onSubmit={forgotMode ? handleResetPassword : handleLogin}>
            <label>
              Yönetici E-posta
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="boteonur@gmail.com"
                autoComplete="email"
              />
            </label>

            {!forgotMode && (
              <label>
                Yönetici Şifresi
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
              <div className={`kd-admin-alert ${authStatus.type}`}>
                {authStatus.msg}
              </div>
            )}

            <div className="kd-admin-login-actions">
              <button type="submit" disabled={authLoading}>
                {authLoading
                  ? 'Bekleyin...'
                  : forgotMode
                  ? 'Sıfırlama Bağlantısı Gönder'
                  : 'GİRİŞ YAP'}
              </button>
              <button
                type="button"
                className="sec"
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
  return (
    <div className="kd-admin-overlay" onClick={onClose}>
      <div
        className="kd-admin-card kd-admin-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="kd-admin-header">
          <div>
            <h2>🛠️ Yönetici Paneli</h2>
            <span className="kd-admin-user">✓ {adminUserEmail}</span>
          </div>
          <div className="kd-admin-header-actions">
            <button
              type="button"
              className={`sec kd-mini-btn ${ringEditMode ? 'active' : ''}`}
              onClick={onToggleRingEditMode}
              title="Halkadaki harflere tıklayarak hızlı düzenleme"
            >
              {ringEditMode ? '🔓 Halka Düzenleme Açık' : '🎯 Halka Üzerinde Düzenle'}
            </button>
            <button
              type="button"
              className="sec kd-mini-btn"
              onClick={handleLogout}
            >
              Çıkış Yap
            </button>
            <button
              type="button"
              className="kd-admin-close inline"
              aria-label="Kapat"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="kd-admin-tabs">
          {CAT_KEYS.map((c) => (
            <button
              key={c}
              type="button"
              className={panelCat === c ? 'sel' : ''}
              style={{ '--cc': TC[c] }}
              onClick={() => {
                setPanelCat(c);
                setFormItem(null);
                setConfirmDeleteId(null);
                setConfirmReset(false);
                setPanelStatus(null);
              }}
            >
              <span>{ICON[c]}</span>
              <span>{CATS[c]}</span>
              <span className="kd-count">{catalog?.[c]?.length || 0}</span>
              {reportsByCat[c] > 0 && (
                <span className="kd-tab-err" title="Hata bildirimi var">
                  ! {reportsByCat[c]}
                </span>
              )}
            </button>
          ))}
        </div>

        {reports.length > 0 && !formItem && (
          <div className="kd-admin-report-banner">
            <span>
              <strong className="kd-banner-excl">!</strong> Toplam{' '}
              <strong>{reports.length}</strong> adet hata bildirimi var
              {reportsByCat[panelCat] > 0
                ? ` (bu kategoride ${reportsByCat[panelCat]})`
                : ''}
              .
            </span>
            <button
              type="button"
              className={`sec kd-mini-btn ${onlyReported ? 'active' : ''}`}
              onClick={() => setOnlyReported((prev) => !prev)}
            >
              {onlyReported ? 'Tümünü Göster' : 'Sadece Hatalıları Göster'}
            </button>
          </div>
        )}

        {panelStatus && (
          <div className={`kd-admin-alert ${panelStatus.type}`}>
            {panelStatus.msg}
          </div>
        )}

        {/* Add / Edit Form OR List View */}
        {formItem ? (
          <form className="kd-admin-form" onSubmit={handleSubmitForm}>
            <div className="kd-admin-form-head">
              <h3>
                {formItem.isNew
                  ? `Yeni ${CATS[panelCat]} Ekle`
                  : `${formItem.h} Harfi Sorusunu Düzenle`}
              </h3>
              <button
                type="button"
                className="sec kd-mini-btn"
                onClick={() => setFormItem(null)}
              >
                ← Listeye Dön
              </button>
            </div>

            <div className="kd-admin-form-grid">
              <label>
                Harf
                <select
                  value={formLetter}
                  onChange={(e) => setFormLetter(e.target.value)}
                >
                  {LETTERS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kd-col-span-2">
                Cevap ({formLetter} harfi ile başlamalı)
                <input
                  type="text"
                  value={formA}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  placeholder="Örn: akıl yaşta değil baştadır"
                />
              </label>
            </div>

            <label>
              Soru / İpucu Metni
              <textarea
                rows={3}
                value={formQ}
                onChange={(e) => setFormQ(e.target.value)}
                placeholder="Sorunun açıklamasını veya ipucunu yazın..."
              />
            </label>

            <div className="kd-admin-img-box">
              <div className="kd-admin-img-preview">
                {formImg ? (
                  <img src={formImg} alt="Orta alan önizlemesi" />
                ) : (
                  <span>🖼️</span>
                )}
              </div>
              <div className="kd-admin-img-controls">
                <label>
                  Orta Alan Görseli (Dosya Yükle)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFormImageFile}
                  />
                </label>
                <label>
                  veya Görsel Bağlantısı (URL)
                  <input
                    type="text"
                    value={formImg.startsWith('data:') ? '' : formImg}
                    onChange={(e) => setFormImg(e.target.value.trim())}
                    placeholder="https://..."
                  />
                </label>
                {formImg && (
                  <button
                    type="button"
                    className="sec kd-mini-btn"
                    onClick={() => setFormImg('')}
                  >
                    Görseli Kaldır
                  </button>
                )}
              </div>
            </div>

            <div className="kd-admin-form-actions">
              <button type="submit" disabled={formSaving}>
                {formSaving
                  ? 'Kaydediliyor...'
                  : formItem.isNew
                  ? '+ Ekle ve Kaydet'
                  : 'Değişiklikleri Kaydet'}
              </button>
              <button
                type="button"
                className="sec"
                onClick={() => setFormItem(null)}
              >
                Vazgeç
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="kd-admin-toolbar">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Soru, cevap veya harf ara..."
              />
              <select
                value={letterFilter}
                onChange={(e) => setLetterFilter(e.target.value)}
                aria-label="Harfe göre filtrele"
              >
                <option value="ALL">Tüm Harfler</option>
                {LETTERS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="kd-add-btn"
                onClick={openNewForm}
              >
                + Yeni Ekle
              </button>
            </div>

            <div className="kd-admin-list">
              {filteredItems.length === 0 ? (
                <div className="kd-admin-empty">
                  Eşleşen kayıt bulunamadı.
                </div>
              ) : (
                filteredItems.map((it) => {
                  const thumb = imageMap?.[it.id] ?? it.img ?? '';
                  const itemReports = reportsByItemId[it.id] || [];
                  const hasReport = itemReports.length > 0;
                  return (
                    <div
                      key={it.id}
                      className={`kd-admin-row${hasReport ? ' has-report' : ''}`}
                    >
                      <div className="kd-admin-row-main">
                        {hasReport && (
                          <span
                            className="kd-report-excl"
                            title={`${itemReports.length} hata bildirimi`}
                          >
                            !
                          </span>
                        )}
                        <div className="kd-admin-letter">{it.h}</div>
                        <div className="kd-admin-content">
                          <div className="kd-admin-ans">
                            <strong>{it.a}</strong>
                            {thumb && (
                              <span className="kd-img-tag" title="Görselli soru">
                                🖼️ Görselli
                              </span>
                            )}
                          </div>
                          <div className="kd-admin-que">{it.q}</div>
                        </div>
                        {thumb && (
                          <img
                            src={thumb}
                            alt=""
                            className="kd-admin-thumb"
                          />
                        )}
                        <div className="kd-admin-row-actions">
                          <button
                            type="button"
                            className="sec kd-mini-btn"
                            onClick={() => openEditForm(it)}
                          >
                            Düzenle
                          </button>
                          {confirmDeleteId === it.id ? (
                            <button
                              type="button"
                              className="kd-danger-btn kd-mini-btn"
                              onClick={() => handleConfirmDelete(it.id)}
                            >
                              Onayla
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="sec kd-mini-btn"
                              onClick={() => setConfirmDeleteId(it.id)}
                            >
                              Sil
                            </button>
                          )}
                        </div>
                      </div>

                      {hasReport && (
                        <div className="kd-admin-reports">
                          {itemReports.map((rep) => (
                            <div key={rep.id} className="kd-admin-report-item">
                              <div className="kd-admin-report-msg">
                                <span className="kd-report-tag">Hata Bildirimi:</span>{' '}
                                {rep.message}
                              </div>
                              <button
                                type="button"
                                className="sec kd-mini-btn"
                                onClick={() => onDismissReport?.(rep.id)}
                              >
                                Yoksay
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="kd-admin-footer">
              <span>
                Toplam {filteredItems.length} / {itemsInCat.length} kayıt
              </span>
              {confirmReset ? (
                <div className="kd-reset-confirm">
                  <span>Varsayılanlara dönülsün mü?</span>
                  <button
                    type="button"
                    className="kd-danger-btn kd-mini-btn"
                    onClick={handleReset}
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    className="sec kd-mini-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    İptal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="sec kd-mini-btn"
                  onClick={() => setConfirmReset(true)}
                >
                  Kategoriyi Varsayılana Sıfırla
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
