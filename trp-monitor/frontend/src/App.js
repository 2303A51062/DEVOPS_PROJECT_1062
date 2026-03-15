import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard  from './pages/Dashboard';
import Devices    from './pages/Devices';
import Channels   from './pages/Channels';
import Viewings   from './pages/Viewings';

function Sidebar() {
  const links = [
    { to: '/',         icon: '📊', label: 'Dashboard' },
    { to: '/devices',  icon: '📡', label: 'Devices'   },
    { to: '/channels', icon: '📺', label: 'Channels'  },
    { to: '/viewings', icon: '🕐', label: 'Viewings'  },
  ];
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="dot" />
        <span>TRP MONITOR</span>
      </div>
      <nav>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="layout">
        <Sidebar />
        <main className="main">
          <Routes>
            <Route path="/"         element={<Dashboard />} />
            <Route path="/devices"  element={<Devices />}   />
            <Route path="/channels" element={<Channels />}  />
            <Route path="/viewings" element={<Viewings />}  />
          </Routes>
        </main>
      </div>
    </Router>
  );
}