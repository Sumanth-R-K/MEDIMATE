import React, { useState } from 'react';
import API from '../api';

function Register({ onRegisterSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await API.post('/auth/register', { name, email, password, role });
      setMsg('Registration successful! You can now login.');
      onRegisterSuccess && onRegisterSuccess();
    } catch (error) {
      setErr('Registration failed. Try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register</h2>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        required
      /><br />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
      /><br />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      /><br />
      <select value={role} onChange={e => setRole(e.target.value)}>
        <option value="patient">Patient</option>
        <option value="doctor">Doctor</option>
      </select><br />
      <button type="submit">Register</button>
      {err && <div style={{ color: 'red' }}>{err}</div>}
      {msg && <div style={{ color: 'green' }}>{msg}</div>}
    </form>
  );
}

export default Register;
