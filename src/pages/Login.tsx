import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { addLoginHistory, saveAuthToken } from '../services/storage';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async () => {
    try {
      const response = await authApi.login(email, password);
      await saveAuthToken(response.token);
      await addLoginHistory(new Date().toISOString());
      setMessage('Login successful. Redirecting to dashboard...');
      navigate('/dashboard');
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const handleSendOtp = async () => {
    try {
      await authApi.requestEmailOtp(email);
      setOtpMode(true);
      setMessage('OTP or magic link has been sent to your email address.');
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const response = await authApi.verifyOtp(email, otpCode);
      if (response.token) {
        await saveAuthToken(response.token);
        await addLoginHistory(new Date().toISOString());
        setMessage('OTP verified. Redirecting to dashboard...');
        navigate('/dashboard');
      } else {
        setMessage(response.message || 'OTP verified. Login complete.');
      }
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 text-white bg-brand-900">
      <div className="max-w-md mx-auto space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Login</h1>
          <p className="mt-2 text-sm text-slate-300">Access your GovtjobfillerAI profile.</p>
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm text-slate-300">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="email" placeholder="hello@example.com" />
            </div>
            {!otpMode && (
              <div>
                <label className="block text-sm text-slate-300">Password</label>
                <input value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="password" placeholder="••••••••" />
              </div>
            )}
            {otpMode && (
              <div>
                <label className="block text-sm text-slate-300">OTP Code</label>
                <input value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none" type="text" placeholder="Enter OTP" />
              </div>
            )}
            <div className="grid gap-3">
              {!otpMode ? (
                <>
                  <button onClick={handleLogin} className="rounded-2xl bg-brand-300 px-4 py-3 text-slate-950 font-semibold">Login</button>
                  <button onClick={handleSendOtp} className="rounded-2xl border border-white/10 px-4 py-3 text-white">Login with Email OTP</button>
                </>
              ) : (
                <button onClick={handleVerifyOtp} className="rounded-2xl bg-brand-300 px-4 py-3 text-slate-950 font-semibold">Verify OTP</button>
              )}
            </div>
            <p className="text-sm text-slate-300">After login, return to the popup to begin auto-filling forms.</p>
            <p className="mt-4 text-sm text-orange-300">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
