import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { reportsApi } from '../api';
import { exportMonthlyPDF, exportSingleMonthPDF, exportRangePDF } from '../utils/pdfExport';
import './Pages.css';

export default function Reports() {
  const [tab, setTab] = useState('monthly');
  const [year, setYear] = useState(new Date().getFullYear());
  const [monthly, setMonthly] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [income, setIncome] = useState(null);

  const months = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];

  const loadMonthly = async () => {
    const { data } = await reportsApi.monthly(year);
    setMonthly(data);
  };

  const loadIncome = async () => {
    const { data } = await reportsApi.income(from, to);
    setIncome(data);
  };

  const downloadMonthPDF = async (monthIndex) => {
    const monthStart = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
    const nextMonth = monthIndex === 11 ? `${year + 1}-01-01` : `${year}-${String(monthIndex + 2).padStart(2, '0')}-01`;
    const { data } = await reportsApi.income(monthStart, nextMonth);
    exportSingleMonthPDF(year, monthIndex, months[monthIndex], data);
  };

  useEffect(() => { loadMonthly(); }, [year]);

  return (
    <div>
      <div className="page-header">
        <h2>דוחות הכנסות</h2>
        <div className="tabs">
          <button className={`tab ${tab === 'monthly' ? 'active' : ''}`} onClick={() => setTab('monthly')}>חודשי</button>
          <button className={`tab ${tab === 'range' ? 'active' : ''}`} onClick={() => setTab('range')}>לפי תאריכים</button>
        </div>
      </div>

      {tab === 'monthly' && (
        <div className="card">
          <div className="report-controls">
            <button onClick={() => setYear(y => y - 1)}>→</button>
            <span className="year-display">{year}</span>
            <button onClick={() => setYear(y => y + 1)}>←</button>
            {monthly && (
              <button className="btn btn-primary" style={{ marginRight: 'auto' }} onClick={() => exportMonthlyPDF(year, monthly, months)}>
                <Download size={15} /> דוח שנתי PDF
              </button>
            )}
          </div>
          {monthly && (
            <>
              <div className="year-total">סה"כ שנתי: ₪{monthly.yearTotal?.toLocaleString()}</div>
              <div className="monthly-grid">
                {monthly.monthly?.map((m, i) => (
                  <div key={i} className={`month-card ${m.total > 0 ? 'has-income' : ''}`}>
                    <div className="month-name">{months[i]}</div>
                    <div className="month-total">₪{m.total.toLocaleString()}</div>
                    <button
                      className="month-download-btn"
                      onClick={() => downloadMonthPDF(i)}
                      title={`הורד דוח ${months[i]}`}
                    >
                      <Download size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'range' && (
        <div className="card">
          <div className="report-controls">
            <div className="form-group">
              <label>מתאריך</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
            </div>
            <div className="form-group">
              <label>עד תאריך</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={loadIncome}>הצג</button>
            {income && (
              <button className="btn btn-secondary" onClick={() => exportRangePDF(from, to, income)}>
                <Download size={15} /> הורדת PDF
              </button>
            )}
          </div>
          {income && (
            <>
              <div className="year-total">סה"כ: ₪{income.total?.toLocaleString()}</div>
              <table className="data-table">
                <thead><tr><th>תאריך</th><th>לקוחה</th><th>תכנית טיפולים</th><th>תיאור</th><th>סכום</th></tr></thead>
                <tbody>
                  {income.payments?.map(p => (
                    <tr key={p.id}>
                      <td>{new Date(p.date).toLocaleDateString('he-IL')}</td>
                      <td>{p.client?.name}</td>
                      <td>{p.plan?.name || '—'}</td>
                      <td>{p.description || '—'}</td>
                      <td>₪{p.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  );
}
