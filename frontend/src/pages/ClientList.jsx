import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { clientsApi } from '../api';
import './Pages.css';

export default function ClientList() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', age: '', phone: '', medicalStatus: '', anamnesis: '', products: '' });
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const { data } = await clientsApi.getAll(search || undefined);
    setClients(data);
  };

  useEffect(() => { load(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, age: form.age ? parseInt(form.age) : null };
    if (editId) {
      await clientsApi.update(editId, payload);
    } else {
      await clientsApi.create(payload);
    }
    setForm({ name: '', age: '', phone: '', medicalStatus: '', anamnesis: '', products: '' });
    setShowForm(false);
    setEditId(null);
    load();
  };

  const handleEdit = (client) => {
    setForm({
      name: client.name || '',
      age: client.age?.toString() || '',
      phone: client.phone || '',
      medicalStatus: client.medicalStatus || '',
      anamnesis: client.anamnesis || '',
      products: client.products || ''
    });
    setEditId(client.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('למחוק את הלקוחה?')) {
      await clientsApi.delete(id);
      load();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>לקוחות</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', age: '', phone: '', medicalStatus: '', anamnesis: '', products: '' }); }}>
          <Plus size={18} /> לקוחה חדשה
        </button>
      </div>

      <div className="search-bar">
        <Search size={18} />
        <input placeholder="חיפוש לפי שם..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <h3>{editId ? 'עריכת לקוחה' : 'לקוחה חדשה'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>שם</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>גיל</label>
              <input type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
            </div>
            <div className="form-group">
              <label>טלפון</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="form-group full-width">
              <label>מצב רפואי</label>
              <textarea value={form.medicalStatus} onChange={e => setForm({...form, medicalStatus: e.target.value})} />
            </div>
            <div className="form-group full-width">
              <label>אנמנזה (אבחון)</label>
              <textarea value={form.anamnesis} onChange={e => setForm({...form, anamnesis: e.target.value})} />
            </div>
            <div className="form-group full-width">
              <label>תכשירים שהותאמו</label>
              <textarea value={form.products} onChange={e => setForm({...form, products: e.target.value})} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">{editId ? 'עדכון' : 'שמירה'}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </form>
      )}

      <div className="clients-grid">
        {clients.map(client => (
          <div key={client.id} className="card client-card">
            <Link to={`/clients/${client.id}`} className="client-link">
              <h3>{client.name}</h3>
              {client.age && <span className="tag">גיל {client.age}</span>}
              {client.phone && <span className="tag">{client.phone}</span>}
              <div className="client-stats">
                <span>{client._count?.treatments || 0} טיפולים</span>
                <span>{client._count?.payments || 0} תשלומים</span>
              </div>
            </Link>
            <div className="card-actions">
              <button className="btn-icon" onClick={() => handleEdit(client)}><Edit size={16} /></button>
              <button className="btn-icon danger" onClick={() => handleDelete(client.id)}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {clients.length === 0 && <p className="empty">אין לקוחות עדיין. הוסיפי לקוחה חדשה 💜</p>}
      </div>
    </div>
  );
}
