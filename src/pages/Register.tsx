import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { addLoginHistory, saveAuthToken } from '../services/storage';

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');

  const handleRegister = async () => {
    try {
      const response = await authApi.register({ email, password, mobileNumber: mobile });
      if (response.token) {
        await saveAuthToken(response.token);
      }
      await addLoginHistory(new Date().toISOString());
      setMessage('Account created successfully. Redirecting to dashboard...');
      navigate('/dashboard');
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 text-white bg-brand-900">
      <div className="max-w-md mx-auto space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Register</h1>
          <p className="mt-2 text-sm text-slate-300">Create a secure account for GovtjobfillerAI.</p>
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm text-slate-300">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="email" placeholder="hello@example.com" />
            </div>
            <div>
              <label className="block text-sm text-slate-300">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="password" placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-sm text-slate-300">Mobile Number</label>
              <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="text" placeholder="+91 99999 88888" />
            </div>
            <button onClick={handleRegister} className="w-full rounded-2xl bg-brand-300 px-4 py-3 text-slate-950 font-semibold">Register</button>
            <p className="mt-4 text-sm text-orange-300">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
