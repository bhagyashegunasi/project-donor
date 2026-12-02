import { useState } from 'react';
import { api } from './api.js';
export default function Auth({ onLogin }) {
  const [reg, setReg] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const f = Object.fromEntries(new FormData(e.target));
    try {
      const d = await api(reg ? '/auth/register' : '/auth/login', 'POST', f);
      localStorage.setItem('token', d.token); localStorage.setItem('user', JSON.stringify(d.user)); onLogin(d.user);
    } catch (x) { setErr(x.message); }
  };
  return (
    <div className="auth"><form className="card" onSubmit={submit}>
      <div className="logo"><span>🩸</span> PROJECT <b>DONOR</b></div>
      <h3>{reg ? 'Create account' : 'Welcome back'}</h3>
      {reg && <input name="name" placeholder="Full name" required />}
      <input name="email" type="email" placeholder="Email" required />
      {reg && <input name="phone" placeholder="Phone" />}
      <input name="password" type="password" placeholder="Password (min 8)" minLength={8} required />
      {reg && <select name="role"><option value="user">I need blood (patient)</option><option value="donor">I want to donate</option></select>}
      {err && <p className="err">{err}</p>}
      <button className="btn">{reg ? 'Register' : 'Log in'}</button>
      <p className="muted link" onClick={() => { setReg(!reg); setErr(''); }}>{reg ? 'Have an account? Log in' : 'New here? Register'}</p>
    </form></div>
  );
}
