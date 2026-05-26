import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, AlertTriangle } from 'lucide-react';
import { inventoryApi } from '../api';
import './Pages.css';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', quantity: '', minQuantity: '', price: '', notes: '' });
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const { data } = await inventoryApi.getAll();
    setItems(data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      quantity: parseInt(form.quantity) || 0,
      minQuantity: parseInt(form.minQuantity) || 0,
      price: form.price ? parseFloat(form.price) : null,
      notes: form.notes || null
    };
    if (editId) {
      await inventoryApi.update(editId, payload);
    } else {
      await inventoryApi.create(payload);
    }
    setForm({ name: '', quantity: '', minQuantity: '', price: '', notes: '' });
    setShowForm(false);
    setEditId(null);
    load();
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name,
      quantity: item.quantity.toString(),
      minQuantity: item.minQuantity.toString(),
      price: item.price?.toString() || '',
      notes: item.notes || ''
    });
    setEditId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('למחוק פריט?')) { await inventoryApi.delete(id); load(); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>ניהול מלאי</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', quantity: '', minQuantity: '', price: '', notes: '' }); }}>
          <Plus size={18} /> פריט חדש
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group"><label>שם המוצר</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="form-group"><label>כמות</label><input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} /></div>
            <div className="form-group"><label>כמות מינימלית</label><input type="number" value={form.minQuantity} onChange={e => setForm({...form, minQuantity: e.target.value})} /></div>
            <div className="form-group"><label>מחיר (₪)</label><input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} /></div>
            <div className="form-group full-width"><label>הערות</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">{editId ? 'עדכון' : 'שמירה'}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </form>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr><th>מוצר</th><th>כמות</th><th>מינימום</th><th>מחיר</th><th>הערות</th><th>פעולות</th></tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} className={item.quantity <= item.minQuantity ? 'low-stock' : ''}>
                <td>
                  {item.quantity <= item.minQuantity && <AlertTriangle size={14} className="warning-icon" />}
                  {item.name}
                </td>
                <td>{item.quantity}</td>
                <td>{item.minQuantity}</td>
                <td>{item.price ? `₪${item.price}` : '—'}</td>
                <td>{item.notes || '—'}</td>
                <td>
                  <button className="btn-icon" onClick={() => handleEdit(item)}><Edit size={14} /></button>
                  <button className="btn-icon danger" onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="empty">אין פריטים במלאי</p>}
      </div>
    </div>
  );
}
