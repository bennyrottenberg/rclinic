import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { Users, Package, BarChart3 } from 'lucide-react';
import ClientList from './pages/ClientList';
import ClientDetail from './pages/ClientDetail';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import logo from './assets/logo.svg';

export default function App() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src={logo} alt="R-Clinic" />
        </div>
        <nav>
          <NavLink to="/" end><Users size={16} /> <span>לקוחות</span></NavLink>
          <NavLink to="/inventory"><Package size={16} /> <span>מלאי</span></NavLink>
          <NavLink to="/reports"><BarChart3 size={16} /> <span>דוחות</span></NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ClientList />} />
          <Route path="/clients/:id" element={<ClientDetail />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </div>
  );
}
