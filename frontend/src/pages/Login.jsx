import React, { useState } from 'react';
import { login } from '../api';
import { useNavigate } from 'react-router-dom';


export default function Login() {
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState(null);
const navigate = useNavigate();


async function submit(e) {
e.preventDefault();
setError(null);
const res = await login(email, password);
if (res && res.token) {
  localStorage.setItem('token', res.token);
  navigate('/tickets');
} else if (res && res.error) {
  setError(res.error.message || 'Login failed');
} else {
  setError('Login failed');
}
}


return (
<div className="min-h-screen flex items-center justify-center p-6">
  <form onSubmit={submit} className="w-full max-w-sm space-y-4">
    <div>
      <h2 className="text-xl font-semibold">Login</h2>
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </div>
    <div>
      <label className="text-sm text-gray-500">Email</label>
      <input className="mt-1 border rounded-md px-3 py-2 w-full" value={email} onChange={e=>setEmail(e.target.value)} />
    </div>
    <div>
      <label className="text-sm text-gray-500">Password</label>
      <input className="mt-1 border rounded-md px-3 py-2 w-full" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
    </div>
    <button className="w-full inline-flex items-center justify-center rounded-md bg-indigo-600 text-white py-2 hover:bg-indigo-500" type="submit">Login</button>
  </form>
</div>
);
}


