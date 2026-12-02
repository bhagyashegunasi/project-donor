import { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, Marker } from 'react-leaflet';
import { api } from './api.js';

export const GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const CENTER = [12.9716, 77.5946];
const fmt = (d) => new Date(d).toLocaleDateString();

function useGet(path) {
  const [data, setData] = useState(null); const [err, setErr] = useState('');
  const load = useCallback(() => { api(path).then(setData).catch(e => setErr(e.message)); }, [path]);
  useEffect(() => { setData(null); setErr(''); load(); }, [load]);
  return [data, err, load];
}
const Status = ({ s }) => <span className={`st ${s}`}>{s}</span>;
const State = ({ data, err }) => err ? <p className="err">{err}</p> : !data ? <p className="muted">Loading…</p> : null;

function Ring({ g, count, max }) {
  const c = 2 * Math.PI * 26, pct = max ? (count / max) * 100 : 0;
  return (<div className="ring"><svg width="68" height="68" viewBox="0 0 68 68"><circle cx="34" cy="34" r="26" className="ring-bg" />
    <circle cx="34" cy="34" r="26" className="ring-fg" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 34 34)" /></svg><b>{g}</b><small>{count}</small></div>);
}

export function Dashboard() {
  const [d, err] = useGet('/dashboard');
  if (!d) return <State data={d} err={err} />;
  const cnt = Object.fromEntries(d.byGroup.map(x => [x._id, x.count])), max = Math.max(1, ...Object.values(cnt));
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => ({ m, donations: d.monthly.find(x => x._id === i + 1)?.donations || 0 }));
  const S = [['🩸', d.donors, 'Registered Donors'], ['📋', d.requests, 'Blood Requests'], ['❤️', d.donations, 'Donations Received'], ['⏳', d.pending, 'Pending'], ['✅', d.completed, 'Completed'], ['👥', d.users, 'Total Users']];
  return (<>
    <div className="grid4">{S.slice(0, 4).map(([i, v, l]) => <div className="card stat" key={l}><div className="ico">{i}</div><div><h1>{v}</h1><p>{l}</p></div></div>)}</div>
    <p className="muted">Completed requests: {d.completed} · Total users: {d.users}</p>
    <div className="grid2">
      <section className="card"><h3>Blood Group Availability</h3><div className="rings">{GROUPS.map(g => <Ring key={g} g={g} count={cnt[g] || 0} max={max} />)}</div></section>
      <section className="card"><h3>Monthly Donations</h3><ResponsiveContainer width="100%" height={230}><BarChart data={months}>
        <CartesianGrid vertical={false} stroke="#eee" /><XAxis dataKey="m" axisLine={false} tickLine={false} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="donations" fill="#ff5a64" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></section>
    </div>
    <div className="grid2">
      <section className="card"><h3>Recent Donors</h3>{d.recentDonors.length ? d.recentDonors.map(x => <div className="row" key={x._id}><div className="avatar sm">{x.user?.name?.[0]}</div><div><b>{x.user?.name}</b><small>{x.city}</small></div><span className="pill">{x.bloodGroup}</span></div>) : <p className="muted">No donors yet.</p>}</section>
      <section className="card"><h3>Recent Requests</h3>{d.recentRequests.length ? d.recentRequests.map(r => <div className="row" key={r._id}><div><b>{r.patientName} {r.emergency && '🚨'}</b><small>{r.hospitalName} · {r.units} unit(s)</small></div><span className="pill">{r.bloodGroup}</span><Status s={r.status} /></div>) : <p className="muted">No requests yet.</p>}</section>
    </div></>);
}

export function DonorMap({ onSend }) {
  const [group, setGroup] = useState('All'), [radius, setRadius] = useState(15), [me, setMe] = useState(null), [list, setList] = useState([]), [err, setErr] = useState('');
  const origin = me || CENTER;
  useEffect(() => { api(`/donors/nearby?lat=${origin[0]}&lng=${origin[1]}&radius=${radius}&group=${encodeURIComponent(group)}`).then(setList).catch(e => setErr(e.message)); }, [group, radius, me]);
  const locate = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported.');
    if (confirm('Allow Project Donor to use your location to find nearby donors?')) navigator.geolocation.getCurrentPosition(p => setMe([p.coords.latitude, p.coords.longitude]), () => alert('Location permission denied.'));
  };
  return (<section className="card"><div className="card-head"><h3>Nearby Donors</h3><div className="filters">
    <select value={group} onChange={e => setGroup(e.target.value)}><option>All</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select>
    <select value={radius} onChange={e => setRadius(+e.target.value)}>{[5, 10, 15, 25, 50, 100].map(r => <option key={r} value={r}>{r} km</option>)}</select>
    <button className="btn" onClick={locate}>📍 Use my location</button></div></div>
    {err && <p className="err">{err}</p>}
    <div className="map-wrap"><MapContainer center={origin} zoom={11} key={origin.join()} scrollWheelZoom={false}>
      <TileLayer attribution="© OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Circle center={origin} radius={radius * 1000} pathOptions={{ color: '#ff5a64', fillOpacity: 0.06 }} />{me && <Marker position={me} />}
      {list.map(d => <CircleMarker key={d.id} center={[d.lat, d.lng]} radius={11} pathOptions={{ color: '#fff', weight: 2, fillColor: '#ff5a64', fillOpacity: 1 }}>
        <Popup><b>{d.name}</b><br />{d.bloodGroup} · {d.city}<br /><button className="btn sm" onClick={() => onSend(d)}>Send Request</button></Popup></CircleMarker>)}
    </MapContainer></div>
    <p className="muted">{list.length} available donor(s) within {radius} km {me ? '' : '(default area – use your location for accuracy)'}</p></section>);
}

export function Requests({ user, prefill, clear }) {
  const [list, err, reload] = useGet('/requests'); const [show, setShow] = useState(!!prefill); const [msg, setMsg] = useState(''); const [info, setInfo] = useState({});
  const reveal = async (id) => { try { const c = await api(`/requests/${id}/contact`); setInfo(i => ({ ...i, [id]: c })); } catch (e) { setMsg(e.message); } };
  const act = async (id, p, body) => { try { await api(`/requests/${id}/${p}`, 'PATCH', body); reload(); } catch (e) { setMsg(e.message); } };
  const submit = async (e) => {
    e.preventDefault(); setMsg(''); const f = Object.fromEntries(new FormData(e.target));
    try { await api('/requests', 'POST', { ...f, units: +f.units, emergency: !!f.emergency, ...(prefill && { donor: prefill.id }) }); setShow(false); clear(); reload(); } catch (x) { setMsg(x.message); }
  };
  const canCreate = user.role !== 'donor';
  return (<>
    {canCreate && <button className="btn" onClick={() => setShow(!show)}>{show ? 'Close' : '+ New Blood Request'}</button>}
    {show && <form className="card form" onSubmit={submit}><h3>Blood request{prefill && ` for ${prefill.name}`}</h3>
      <input name="patientName" placeholder="Patient name" required />
      <select name="bloodGroup" defaultValue={prefill?.bloodGroup || ''} required><option value="" disabled>Blood group</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select>
      <input name="hospitalName" placeholder="Hospital name" required /><input name="hospitalAddress" placeholder="Hospital address" required />
      <input name="units" type="number" min="1" max="10" placeholder="Units" required /><input name="contact" placeholder="Contact number" required />
      <label><input type="checkbox" name="emergency" /> Emergency</label><button className="btn">Submit</button></form>}
    {msg && <p className="err">{msg}</p>}<State data={list} err={err} />
    {list && <section className="card">{list.length ? list.map(r => <div className="row" key={r._id}><div><b>{r.patientName} {r.emergency && '🚨'}</b><small>{r.hospitalName}, {r.hospitalAddress} · {r.units} unit(s) · {fmt(r.createdAt)}</small></div>
      <span className="pill">{r.bloodGroup}</span><Status s={r.status} />
      {['Accepted', 'Completed'].includes(r.status) && (info[r._id] ? <span className="pill">{info[r._id].role}: {info[r._id].name} · {info[r._id].phone}</span> : <button className="btn sm ghost" onClick={() => reveal(r._id)}>🔒 Show contact</button>)}
      {user.role === 'donor' && r.status === 'Pending' && <><button className="btn sm" onClick={() => act(r._id, 'respond', { action: 'accept' })}>Accept</button><button className="btn sm ghost" onClick={() => act(r._id, 'respond', { action: 'reject' })}>Reject</button></>}
      {user.role === 'admin' && r.status === 'Accepted' && <button className="btn sm" onClick={() => act(r._id, 'complete')}>Complete</button>}</div>) : <p className="muted">No requests.</p>}</section>}</>);
}

export function Profile({ user }) {
  const [p, err] = useGet(user.role === 'donor' ? '/donors/me' : '/auth/me'); const [msg, setMsg] = useState(''); const [pos, setPos] = useState(null);
  if (user.role !== 'donor') return <section className="card"><h3>{user.name}</h3><p>{user.email} · {user.role}</p></section>;
  const locate = () => confirm('Allow Project Donor to read your location?') && navigator.geolocation.getCurrentPosition(x => setPos([x.coords.latitude, x.coords.longitude]), () => alert('Permission denied'));
  const save = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const c = pos || (p?.location && [p.location.coordinates[1], p.location.coordinates[0]]);
    if (!c) return setMsg('Please detect your location first.');
    try { await api('/donors/me', 'POST', { bloodGroup: f.bloodGroup, city: f.city, available: !!f.available, lat: c[0], lng: c[1] }); setMsg('Profile saved ✔'); } catch (x) { setMsg(x.message); }
  };
  return (<><State data={p === null && !err ? null : {}} err={err} /><form className="card form" onSubmit={save} key={p?._id || 'new'}><h3>Donor profile</h3>
    <select name="bloodGroup" defaultValue={p?.bloodGroup || ''} required><option value="" disabled>Blood group</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select>
    <input name="city" defaultValue={p?.city} placeholder="City" required />
    <label><input type="checkbox" name="available" defaultChecked={p?.available ?? true} /> Available to donate</label>
    <button type="button" className="btn ghost" onClick={locate}>📍 {pos || p?.location ? 'Location set – update' : 'Detect location'}</button>
    <button className="btn">Save profile</button>{msg && <p className="muted">{msg}</p>}</form></>);
}

export function ListPage({ kind }) {
  const [d, err, reload] = useGet(kind === 'donors' ? '/donors' : kind === 'donations' ? '/donations' : '/notifications');
  const [q, setQ] = useState('');
  if (!d) return <State data={d} err={err} />;
  const rows = { donors: x => [x.user?.name, `${x.bloodGroup} · ${x.city} · ${x.user?.email}`, x.available ? 'Available' : 'Unavailable'],
    donations: x => [x.donor?.user?.name || 'Donor', `${x.units} unit(s) · ${fmt(x.date)}`, ''], notifications: x => [x.message, fmt(x.createdAt), x.read ? '' : 'New'] }[kind];
  const v = d.filter(x => rows(x).join(' ').toLowerCase().includes(q.toLowerCase()));
  return (<section className="card"><input className="search" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />{kind === 'notifications' && <button className="btn sm" onClick={() => api('/notifications/read', 'PATCH').then(reload)}>Mark all read</button>}
    {v.length ? v.map(x => { const [a, b, c] = rows(x); return <div className="row" key={x._id}><div><b>{a}</b><small>{b}</small></div>{c && <span className="pill">{c}</span>}</div>; }) : <p className="muted">Nothing here yet.</p>}</section>);
}

export function BloodBank({ user }) {
  const [d, err, reload] = useGet('/bloodbanks'); const [edit, setEdit] = useState(null); const [show, setShow] = useState(false); const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setMsg(''); const f = Object.fromEntries(new FormData(e.target));
    const stock = Object.fromEntries(GROUPS.map(g => [g, f['s_' + g]]));
    try { await api(edit ? '/bloodbanks/' + edit._id : '/bloodbanks', edit ? 'PUT' : 'POST', { name: f.name, city: f.city, address: f.address, phone: f.phone, stock }); setShow(false); setEdit(null); reload(); } catch (x) { setMsg(x.message); }
  };
  const del = async (id) => confirm('Delete this blood bank?') && api('/bloodbanks/' + id, 'DELETE').then(reload).catch(x => setMsg(x.message));
  return (<>
    {user.role === 'admin' && <button className="btn" onClick={() => { setEdit(null); setShow(!show); }}>{show ? 'Close' : '+ Add Blood Bank'}</button>}
    {(show || edit) && <form key={edit?._id || 'new'} className="card form" onSubmit={submit}><h3>{edit ? 'Edit' : 'New'} blood bank</h3>
      <input name="name" placeholder="Name" defaultValue={edit?.name} required /><input name="city" placeholder="City" defaultValue={edit?.city} /><input name="address" placeholder="Address" defaultValue={edit?.address} /><input name="phone" placeholder="Phone" defaultValue={edit?.phone} />
      {GROUPS.map(g => <input key={g} name={'s_' + g} type="number" min="0" placeholder={`${g} units`} defaultValue={edit?.stock?.[g] ?? 0} />)}<button className="btn">Save</button></form>}
    {msg && <p className="err">{msg}</p>}<State data={d} err={err} />
    {d && (d.length ? d.map(b => <section className="card bank" key={b._id}><div className="card-head"><div><h3>{b.name}</h3><small className="muted">{[b.city, b.address, b.phone].filter(Boolean).join(' · ')}</small></div>
      {user.role === 'admin' && <div><button className="btn sm ghost" onClick={() => { setEdit(b); window.scrollTo(0, 0); }}>Edit</button><button className="btn sm ghost" onClick={() => del(b._id)}>Delete</button></div>}</div>
      <div className="chips">{GROUPS.map(g => <span className="chip" key={g}><b>{g}</b> {b.stock?.[g] ?? 0}</span>)}</div></section>) : <p className="muted">No blood banks added yet.</p>)}</>);
}

export function Users({ me }) {
  const [d, err, reload] = useGet('/users'); const [msg, setMsg] = useState(''); const [q, setQ] = useState('');
  const del = async (id) => confirm('Delete this user?') && api('/users/' + id, 'DELETE').then(reload).catch(x => setMsg(x.message));
  if (!d) return <State data={d} err={err} />;
  return (<section className="card"><input className="search" placeholder="Search users…" value={q} onChange={e => setQ(e.target.value)} />{msg && <p className="err">{msg}</p>}{d.filter(u => (u.name + u.email + u.role).toLowerCase().includes(q.toLowerCase())).map(u => <div className="row" key={u._id}><div className="avatar sm">{u.name[0]}</div><div><b>{u.name}</b><small>{u.email} · joined {fmt(u.createdAt)}</small></div>
    <span className="pill">{u.role}</span>{u._id !== me.id && <button className="btn sm ghost" onClick={() => del(u._id)}>Delete</button>}</div>)}</section>);
}

export function Settings({ user, onUser }) {
  const [m1, setM1] = useState(''), [m2, setM2] = useState('');
  const saveProfile = async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { const u = await api('/users/me', 'PUT', f); onUser(u); setM1('Saved ✔'); } catch (x) { setM1(x.message); } };
  const savePw = async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    try { await api('/users/password', 'PATCH', f); e.target.reset(); setM2('Password changed ✔'); } catch (x) { setM2(x.message); } };
  return (<><form className="card form" onSubmit={saveProfile}><h3>Account</h3><input name="name" defaultValue={user.name} required /><input name="phone" placeholder="Phone" /><button className="btn">Save</button>{m1 && <p className="muted">{m1}</p>}</form>
    <form className="card form" onSubmit={savePw}><h3>Change password</h3><input name="currentPassword" type="password" placeholder="Current password" required /><input name="newPassword" type="password" minLength={8} placeholder="New password (min 8)" required /><button className="btn">Update</button>{m2 && <p className="muted">{m2}</p>}</form></>);
}
