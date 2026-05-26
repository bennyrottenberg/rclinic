import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Plus, Trash2, Camera, CreditCard, Image, Download, Edit, FolderPlus, ChevronDown, ChevronUp } from 'lucide-react';
import { clientsApi, treatmentsApi, treatmentPlansApi, photosApi, paymentsApi } from '../api';
import PhotoCompare from '../components/PhotoCompare';
import { exportClientTreatmentsPDF } from '../utils/pdfExport';
import './Pages.css';

export default function ClientDetail() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [tab, setTab] = useState('info');

  // Plan state
  const [planForm, setPlanForm] = useState({ name: '', description: '' });
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [editPlanId, setEditPlanId] = useState(null);
  const [openPlanId, setOpenPlanId] = useState(null);

  // Treatment state (inside a plan)
  const [treatmentForm, setTreatmentForm] = useState({ treatmentType: '', description: '', notes: '', date: '' });
  const [showTreatmentForPlan, setShowTreatmentForPlan] = useState(null);
  const [editTreatmentId, setEditTreatmentId] = useState(null);

  // Payment state
  const [paymentForm, setPaymentForm] = useState({ amount: '', method: 'cash', description: '', planId: '' });
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  // Gallery sub-tab
  const [galleryView, setGalleryView] = useState('photos');

  const planNameOptions = [
    'טיפולי פנים','טיפולי אנטי אייג׳ינג','טיפולי אקנה',
    'טיפולי הבהרה ופיגמנטציה','טיפולי הידרציה ולחות','טיפולי הסרת שיער',
    'טיפולי הסרת שומות ונגעים','טיפולי גוף והרזיה','טיפולי פילינג',
    'טיפולי מיצוק והחדרה','טיפולי מזותרפיה','טיפולי לייזר',
    'טיפולי דרמפן','טיפולי עיניים','טיפולי צוואר ודקולטה',
  ];

  const treatmentSubTypes = {
    'טיפולי פנים': ['ניקוי פנים עמוק','טיפול הזנה','טיפול זוהר','מסכת פנים','עיסוי פנים','טיפול אנטי אייג׳ינג פנים'],
    'טיפולי אנטי אייג׳ינג': ['טיפול קמטים','מיצוק פנים','הרמת פנים','טיפול רדיו פרקוונסי','טיפול אולטרסאונד','מזותרפיה אנטי אייג׳ינג'],
    'טיפולי אקנה': ['ניקוי אקנה','טיפול אקנה פעיל','טיפול צלקות אקנה','פילינג לאקנה','טיפול אור לאקנה'],
    'טיפולי הבהרה ופיגמנטציה': ['טיפול כתמי שמש','טיפול מלזמה','פילינג הבהרה','לייזר פיגמנטציה','טיפול גוון עור לא אחיד'],
    'טיפולי הידרציה ולחות': ['טיפול הידרציה עמוקה','מסכת לחות','טיפול חומצה היאלורונית','טיפול עור יבש','אמפולות לחות'],
    'טיפולי הסרת שיער': ['הסרת שיער פנים','הסרת שיער שפם','הסרת שיער בית שחי','הסרת שיער ידיים','הסרת שיער רגליים','הסרת שיער מפשעה','הסרת שיער גב','הסרת שיער ביקיני','הסרת שיער גוף מלא'],
    'טיפולי הסרת שומות ונגעים': ['הסרת שומה','הסרת יבלת','הסרת נגע שפתיים','הסרת פפילומה','הסרת קרטוזיס'],
    'טיפולי גוף והרזיה': ['טיפול צלוליט','טיפול הרזיה','עיצוב גוף','עיסוי לימפטי','טיפול מיצוק גוף','עטיפות גוף'],
    'טיפולי פילינג': ['פילינג כימי קל','פילינג כימי בינוני','פילינג כימי עמוק','מיקרודרמברזיה','פילינג אנזימטי'],
    'טיפולי מיצוק והחדרה': ['מזותרפיה','החדרת חומצה היאלורונית','החדרת ויטמינים','טיפול רדיו פרקוונסי','אלקטרופורציה'],
    'טיפולי מזותרפיה': ['מזותרפיה פנים','מזותרפיה צוואר','מזותרפיה קרקפת','מזותרפיה גוף','מזותרפיה ידיים'],
    'טיפולי לייזר': ['לייזר הסרת שיער','לייזר פיגמנטציה','לייזר כלי דם','לייזר חידוש עור','לייזר צלקות','לייזר קעקועים'],
    'טיפולי דרמפן': ['דרמפן פנים','דרמפן צלקות','דרמפן סימני מתיחה','דרמפן צוואר','דרמפן קרקפת'],
    'טיפולי עיניים': ['טיפול שקיות מתחת לעיניים','טיפול עיגולים שחורים','טיפול קמטי עיניים','הרמת עפעפיים','טיפול נפיחות עיניים'],
    'טיפולי צוואר ודקולטה': ['טיפול קמטי צוואר','מיצוק צוואר','טיפול דקולטה','הבהרת דקולטה','הידרציה צוואר ודקולטה'],
  };

  // Get treatment sub-types based on the plan name
  const getTreatmentTypesForPlan = (planId) => {
    if (!client) return [];
    const plans = client.treatmentPlans || [];
    const plan = plans.find(p => p.id === planId);
    if (!plan) return [];
    return treatmentSubTypes[plan.name] || [];
  };

  const load = async () => { const { data } = await clientsApi.getOne(id); setClient(data); };
  useEffect(() => { load(); }, [id]);

  // --- Plan handlers ---
  const submitPlan = async (e) => {
    e.preventDefault();
    if (editPlanId) await treatmentPlansApi.update(editPlanId, planForm);
    else await treatmentPlansApi.create({ ...planForm, clientId: parseInt(id) });
    setPlanForm({ name: '', description: '' }); setShowPlanForm(false); setEditPlanId(null); load();
  };
  const editPlan = (p) => { setPlanForm({ name: p.name, description: p.description || '' }); setEditPlanId(p.id); setShowPlanForm(true); };
  const deletePlan = async (pid) => { if (window.confirm('למחוק תכנית?')) { await treatmentPlansApi.delete(pid); load(); } };
  const togglePlan = (pid) => setOpenPlanId(prev => prev === pid ? null : pid);

  // --- Treatment handlers (always inside a plan) ---
  const resetTreatmentForm = () => { setTreatmentForm({ treatmentType: '', description: '', notes: '', date: '' }); setEditTreatmentId(null); };
  const startAddTreatment = (planId) => { resetTreatmentForm(); setShowTreatmentForPlan(planId); };
  const startEditTreatment = (t, planId) => {
    setTreatmentForm({ treatmentType: t.treatmentType || '', description: t.description || '', notes: t.notes || '', date: t.date ? t.date.substring(0, 10) : '' });
    setEditTreatmentId(t.id); setShowTreatmentForPlan(planId);
  };
  const submitTreatment = async (e, planId) => {
    e.preventDefault();
    const payload = { ...treatmentForm, clientId: parseInt(id), planId };
    if (editTreatmentId) await treatmentsApi.update(editTreatmentId, payload);
    else await treatmentsApi.create(payload);
    resetTreatmentForm(); setShowTreatmentForPlan(null); load();
  };
  const deleteTreatment = async (tid) => { if (window.confirm('למחוק טיפול?')) { await treatmentsApi.delete(tid); load(); } };

  // --- Payment handlers ---
  const addPayment = async (e) => {
    e.preventDefault();
    await paymentsApi.create({ ...paymentForm, clientId: parseInt(id), planId: paymentForm.planId ? parseInt(paymentForm.planId) : null });
    setPaymentForm({ amount: '', method: 'cash', description: '', planId: '' }); setShowPaymentForm(false); load();
  };
  const deletePayment = async (pid) => { if (window.confirm('למחוק תשלום?')) { await paymentsApi.delete(pid); load(); } };

  // --- Photo handlers ---
  const uploadPhoto = async (e, type, treatmentId = null) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    for (const file of files) {
      const formData = new FormData();
      formData.append('photo', file); formData.append('clientId', id); formData.append('type', type);
      if (treatmentId) formData.append('treatmentId', treatmentId);
      await photosApi.upload(formData);
    }
    load();
  };
  const deletePhoto = async (pid) => { if (window.confirm('למחוק תמונה?')) { await photosApi.delete(pid); load(); } };

  if (!client) return <div className="loading">טוען...</div>;
  const plans = client.treatmentPlans || [];

  const tabs = [
    { key: 'info', label: 'פרטים' },
    { key: 'plans', label: 'תכניות טיפולים' },
    { key: 'gallery', label: 'גלריה' },
    { key: 'payments', label: 'תשלומים' },
    { key: 'report', label: 'דוח' },
  ];

  // --- Treatment card renderer (reused inside each plan) ---
  const renderTreatment = (t) => (
    <div key={t.id} className="card treatment-card" style={{ marginRight: 12 }}>
      <div className="treatment-header">
        <span className="treatment-date">{new Date(t.date).toLocaleDateString('he-IL')}</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn-icon" onClick={() => startEditTreatment(t, t.planId)}><Edit size={14} /></button>
          <button className="btn-icon danger" onClick={() => deleteTreatment(t.id)}><Trash2 size={14} /></button>
        </div>
      </div>
      {t.treatmentType && <p><strong>סוג:</strong> {t.treatmentType}</p>}
      <p><strong>טיפול:</strong> {t.description}</p>
      {t.notes && <p><strong>הערות:</strong> {t.notes}</p>}
      <div className="treatment-photos">
        {(() => {
          const bp = t.photos?.filter(p => p.type === 'before') || [];
          const ap = t.photos?.filter(p => p.type === 'after') || [];
          return (
            <>
              {bp.length === 0 && <label className="upload-btn"><Camera size={14} /> לפני<input type="file" accept="image/*" hidden onChange={e => uploadPhoto(e, 'before', t.id)} /></label>}
              {ap.length === 0 && <label className="upload-btn"><Camera size={14} /> אחרי<input type="file" accept="image/*" hidden onChange={e => uploadPhoto(e, 'after', t.id)} /></label>}
              {bp.map(p => <div key={p.id} className="photo-thumb"><img src={`/uploads/${p.filename}`} alt="לפני" /><span className="photo-type">לפני</span><button className="photo-delete" onClick={() => deletePhoto(p.id)}>×</button></div>)}
              {ap.map(p => <div key={p.id} className="photo-thumb"><img src={`/uploads/${p.filename}`} alt="אחרי" /><span className="photo-type">אחרי</span><button className="photo-delete" onClick={() => deletePhoto(p.id)}>×</button></div>)}
              {(bp.length > 0 || ap.length > 0) && (
                <label className="upload-btn upload-btn-add" title="תמונה נוספת">
                  <Plus size={14} />
                  <select className="add-photo-select" onChange={e => { const v = e.target.value; e.target.value = ''; if (v) { const inp = document.createElement('input'); inp.type='file'; inp.accept='image/*'; inp.onchange = ev => uploadPhoto(ev, v, t.id); inp.click(); }}}>
                    <option value="">+</option><option value="before">לפני</option><option value="after">אחרי</option>
                  </select>
                </label>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );

  // --- Treatment form renderer (reused inside each plan) ---
  const renderTreatmentForm = (planId) => {
    const subTypes = getTreatmentTypesForPlan(planId);
    return (
      <form className="card form-card" style={{ marginRight: 12 }} onSubmit={e => submitTreatment(e, planId)}>
        <h3>{editTreatmentId ? 'עריכת טיפול' : 'טיפול חדש'}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>תאריך</label>
            <input type="date" value={treatmentForm.date} onChange={e => setTreatmentForm({...treatmentForm, date: e.target.value})} />
          </div>
          <div className="form-group">
            <label>סוג טיפול</label>
            <select required value={treatmentForm.treatmentType} onChange={e => setTreatmentForm({...treatmentForm, treatmentType: e.target.value})}>
              <option value="">בחרי סוג טיפול</option>
              {subTypes.map(tt => <option key={tt} value={tt}>{tt}</option>)}
            </select>
          </div>
          <div className="form-group full-width">
            <label>תיאור הטיפול</label>
            <textarea required value={treatmentForm.description} onChange={e => setTreatmentForm({...treatmentForm, description: e.target.value})} />
          </div>
          <div className="form-group full-width">
            <label>הערות</label>
            <textarea value={treatmentForm.notes} onChange={e => setTreatmentForm({...treatmentForm, notes: e.target.value})} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">{editTreatmentId ? 'עדכון' : 'שמירה'}</button>
          <button type="button" className="btn btn-secondary" onClick={() => { setShowTreatmentForPlan(null); resetTreatmentForm(); }}>ביטול</button>
        </div>
      </form>
    );
  };

  return (
    <div>
      <Link to="/" className="back-link"><ArrowRight size={18} /> חזרה לרשימה</Link>
      <div className="page-header">
        <h2>{client.name}</h2>
        <div className="tabs">
          {tabs.map(t => <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>)}
        </div>
      </div>

      {/* === INFO === */}
      {tab === 'info' && (
        <div className="card">
          <div className="info-grid">
            <div><strong>גיל:</strong> {client.age || '—'}</div>
            <div><strong>טלפון:</strong> {client.phone || '—'}</div>
            <div><strong>מצב רפואי:</strong><p>{client.medicalStatus || '—'}</p></div>
            <div><strong>אנמנזה:</strong><p>{client.anamnesis || '—'}</p></div>
            <div><strong>תכשירים:</strong><p>{client.products || '—'}</p></div>
            {client.notes && <div><strong>הערות:</strong><p>{client.notes}</p></div>}
          </div>
        </div>
      )}

      {/* === PLANS + TREATMENTS === */}
      {tab === 'plans' && (
        <div>
          <button className="btn btn-primary mb" onClick={() => { setShowPlanForm(!showPlanForm); setEditPlanId(null); setPlanForm({ name: '', description: '' }); }}>
            <FolderPlus size={18} /> תכנית חדשה
          </button>

          {showPlanForm && (
            <form className="card form-card" onSubmit={submitPlan}>
              <h3>{editPlanId ? 'עריכת תכנית' : 'תכנית טיפולים חדשה'}</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>שם התכנית</label>
                  <select required value={planForm.name} onChange={e => setPlanForm({ ...planForm, name: e.target.value })}>
                    <option value="">בחרי סוג תכנית</option>
                    {planNameOptions.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>תיאור</label>
                  <input value={planForm.description} onChange={e => setPlanForm({ ...planForm, description: e.target.value })} />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">{editPlanId ? 'עדכון' : 'שמירה'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowPlanForm(false); setEditPlanId(null); }}>ביטול</button>
              </div>
            </form>
          )}

          {plans.length === 0 && !showPlanForm && <p className="empty">אין תכניות טיפולים עדיין. הוסיפי תכנית חדשה כדי להתחיל.</p>}

          {plans.map(plan => {
            const isOpen = openPlanId === plan.id;
            const planTreatments = client.treatments.filter(t => t.planId === plan.id);
            return (
              <div key={plan.id} className="card plan-accordion">
                <div className="plan-accordion-header" onClick={() => togglePlan(plan.id)}>
                  <div className="plan-accordion-title">
                    <span className={`plan-chevron ${isOpen ? 'open' : ''}`}><ChevronDown size={16} /></span>
                    <h3 className="plan-name">{plan.name}</h3>
                    <span className="tag">{planTreatments.length} טיפולים</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                    <button className="btn-icon" onClick={() => editPlan(plan)}><Edit size={14} /></button>
                    <button className="btn-icon danger" onClick={() => deletePlan(plan.id)}><Trash2 size={14} /></button>
                  </div>
                </div>
                {plan.description && <p className="plan-desc">{plan.description}</p>}

                {isOpen && (
                  <div className="plan-accordion-body">
                    <button className="btn btn-secondary" style={{ marginBottom: 10 }} onClick={() => startAddTreatment(plan.id)}>
                      <Plus size={14} /> הוסיפי טיפול
                    </button>

                    {showTreatmentForPlan === plan.id && renderTreatmentForm(plan.id)}

                    {planTreatments.length === 0 && showTreatmentForPlan !== plan.id && (
                      <p className="empty" style={{ padding: 16 }}>אין טיפולים בתכנית זו עדיין</p>
                    )}
                    {planTreatments.map(renderTreatment)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* === GALLERY (photos + compare) === */}
      {tab === 'gallery' && (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
            <div className="tabs">
              <button className={`tab ${galleryView === 'photos' ? 'active' : ''}`} onClick={() => setGalleryView('photos')}>תמונות</button>
              <button className={`tab ${galleryView === 'compare' ? 'active' : ''}`} onClick={() => setGalleryView('compare')}>השוואה</button>
            </div>
            {galleryView === 'photos' && (
              <label className="btn btn-primary" style={{ marginRight: 'auto' }}>
                <Image size={16} /> העלאת תמונות
                <input type="file" accept="image/*" multiple hidden onChange={e => uploadPhoto(e, 'general')} />
              </label>
            )}
          </div>

          {galleryView === 'photos' && (
            <>
              <div className="photos-grid">
                {client.photos.map(p => (
                  <div key={p.id} className="photo-card">
                    <img src={`/uploads/${p.filename}`} alt="" />
                    <div className="photo-info">
                      <span>{p.type === 'before' ? 'לפני' : p.type === 'after' ? 'אחרי' : 'כללי'}</span>
                      <span>{new Date(p.uploadedAt).toLocaleDateString('he-IL')}</span>
                      <button className="btn-icon danger" onClick={() => deletePhoto(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
              {client.photos.length === 0 && <p className="empty">אין תמונות עדיין</p>}
            </>
          )}

          {galleryView === 'compare' && <PhotoCompare photos={client.photos} clientId={id} onUpload={(e, type) => uploadPhoto(e, type)} />}
        </div>
      )}

      {/* === PAYMENTS === */}
      {tab === 'payments' && (
        <div>
          <button className="btn btn-primary mb" onClick={() => setShowPaymentForm(!showPaymentForm)}>
            <CreditCard size={18} /> תשלום חדש
          </button>
          {showPaymentForm && (
            <form className="card form-card" onSubmit={addPayment}>
              <div className="form-grid">
                <div className="form-group">
                  <label>סכום (₪)</label>
                  <input type="number" required value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>אמצעי תשלום</label>
                  <select value={paymentForm.method} onChange={e => setPaymentForm({...paymentForm, method: e.target.value})}>
                    <option value="cash">מזומן</option><option value="credit">אשראי</option><option value="transfer">העברה</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>תיאור</label>
                  <input value={paymentForm.description} onChange={e => setPaymentForm({...paymentForm, description: e.target.value})} />
                </div>
                {plans.length > 0 && (
                  <div className="form-group">
                    <label>תכנית טיפולים</label>
                    <select value={paymentForm.planId} onChange={e => setPaymentForm({...paymentForm, planId: e.target.value})}>
                      <option value="">ללא תכנית</option>
                      {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">שמירה</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentForm(false)}>ביטול</button>
              </div>
            </form>
          )}
          <div className="payments-total">סה"כ: ₪{client.payments.reduce((s, p) => s + p.amount, 0).toLocaleString()}</div>
          {client.payments.map(p => (
            <div key={p.id} className="card payment-card">
              <div className="payment-row">
                <span className="payment-amount">₪{p.amount.toLocaleString()}</span>
                <span>{p.method === 'cash' ? 'מזומן' : p.method === 'credit' ? 'אשראי' : 'העברה'}</span>
                {p.plan && <span className="tag">{p.plan.name}</span>}
                <span>{p.description}</span>
                <span>{new Date(p.date).toLocaleDateString('he-IL')}</span>
                <button className="btn-icon danger" onClick={() => deletePayment(p.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {client.payments.length === 0 && <p className="empty">אין תשלומים עדיין</p>}
        </div>
      )}

      {/* === REPORT === */}
      {tab === 'report' && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => exportClientTreatmentsPDF(client)}>
              <Download size={15} /> הורדת PDF
            </button>
          </div>

          <div className="card">
            <div className="report-section-title">פרטי מטופלת</div>
            <div className="info-grid" style={{ marginBottom: 16 }}>
              <div><strong>שם:</strong> {client.name}</div>
              <div><strong>גיל:</strong> {client.age || '—'}</div>
              <div><strong>טלפון:</strong> {client.phone || '—'}</div>
              <div><strong>מצב רפואי:</strong><p>{client.medicalStatus || '—'}</p></div>
              {client.anamnesis && <div><strong>אנמנזה:</strong><p>{client.anamnesis}</p></div>}
              {client.products && <div><strong>תכשירים:</strong><p>{client.products}</p></div>}
            </div>
          </div>

          {plans.map(plan => {
            const pt = client.treatments.filter(t => t.planId === plan.id);
            if (pt.length === 0) return null;
            return (
              <div key={plan.id} className="card">
                <div className="report-section-title">{plan.name} ({pt.length} טיפולים)</div>
                {plan.description && <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 10 }}>{plan.description}</p>}
                <table className="data-table">
                  <thead><tr><th>תאריך</th><th>סוג טיפול</th><th>תיאור</th><th>הערות</th></tr></thead>
                  <tbody>{pt.map(t => <tr key={t.id}><td>{new Date(t.date).toLocaleDateString('he-IL')}</td><td>{t.treatmentType || '—'}</td><td>{t.description}</td><td>{t.notes || '—'}</td></tr>)}</tbody>
                </table>
              </div>
            );
          })}

          {client.payments?.length > 0 && (
            <div className="card">
              <div className="report-section-title">סיכום תשלומים</div>
              <table className="data-table">
                <thead><tr><th>תאריך</th><th>תכנית טיפולים</th><th>תיאור</th><th>אמצעי</th><th>סכום</th></tr></thead>
                <tbody>
                  {client.payments.map(p => (
                    <tr key={p.id}>
                      <td>{new Date(p.date).toLocaleDateString('he-IL')}</td>
                      <td>{p.plan?.name || '—'}</td>
                      <td>{p.description || '—'}</td>
                      <td>{p.method === 'cash' ? 'מזומן' : p.method === 'credit' ? 'אשראי' : 'העברה'}</td>
                      <td style={{ fontWeight: 600, color: 'var(--accent-dark)' }}>₪{p.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="payments-total" style={{ marginTop: 12 }}>
                סה"כ שולם: ₪{client.payments.reduce((s, p) => s + p.amount, 0).toLocaleString()}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
