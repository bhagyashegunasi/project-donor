import { useState, useEffect } from 'react';
import Auth from './Auth.jsx';
import { api } from './api.js';
import { Dashboard, DonorMap, Requests, Profile, ListPage, BloodBank, Users, Settings } from './Pages.jsx';

const ALL = ['admin', 'user', 'donor'];
const NAV = [['Dashboard','▦',['admin']],['Users','👥',['admin']],['Find Donors','🗺️',['admin','user']],['Blood Donors','🩸',['admin']],['Blood Requests','📋',ALL],
  ['Donations','❤️',['admin','donor']],['Blood Bank','🏥',ALL],['Notifications','🔔',ALL],['Profile','👤',ALL],['Settings','⚙️',ALL],['Logout','⎋',ALL]];

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [active, setActive] = useState(null), [open, setOpen] = useState(false), [prefill, setPrefill] = useState(null), [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!user) return;
    const poll = () => api('/notifications/unread-count').then(d => setUnread(d.count)).catch(() => {});
    poll(); const t = setInterval(poll, 30000); return () => clearInterval(t);
  }, [user, active]);
  if (!user) return <Auth onLogin={(u) => { setUser(u); setActive(null); }} />;
  const nav = NAV.filter(n => n[2].includes(user.role)); const page = active || nav[0][0];
  const go = (n) => { if (n === 'Logout') { localStorage.clear(); setUser(null); return; } setActive(n); setOpen(false); };
  const updateUser = (u) => { localStorage.setItem('user', JSON.stringify(u)); setUser(u); };
  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`}><div className="logo"><span>🩸</span> PROJECT <b>DONOR</b></div>
        <nav>{nav.map(([n, i]) => <button key={n} className={page === n ? 'on' : ''} onClick={() => go(n)}><span>{i}</span>{n}{n === 'Notifications' && unread > 0 && <i className="badge">{unread}</i>}</button>)}</nav></aside>
      <main>
        <header className="top"><button className="burger" onClick={() => setOpen(!open)}>☰</button>
          <div className="user"><span className="bell" onClick={() => go('Notifications')}>🔔{unread > 0 && <i>{unread}</i>}</span><span>{user.name} · {user.role}</span><div className="avatar">{user.name[0]}</div></div></header>
        <h2>{page}</h2>
        {page === 'Dashboard' && <Dashboard />}
        {page === 'Users' && <Users me={user} />}
        {page === 'Find Donors' && <DonorMap onSend={(d) => { setPrefill(d); setActive('Blood Requests'); }} />}
        {page === 'Blood Donors' && <ListPage kind="donors" />}
        {page === 'Blood Requests' && <Requests user={user} prefill={prefill} clear={() => setPrefill(null)} />}
        {page === 'Donations' && <ListPage kind="donations" />}
        {page === 'Blood Bank' && <BloodBank user={user} />}
        {page === 'Notifications' && <ListPage kind="notifications" />}
        {page === 'Profile' && <Profile user={user} />}
        {page === 'Settings' && <Settings user={user} onUser={updateUser} />}
      </main>
    </div>
  );
}
