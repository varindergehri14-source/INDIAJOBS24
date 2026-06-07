import React, { useEffect, useState } from 'react';
import { getAuthToken } from '../services/storage';

const openExtensionPage = (page: string) => {
  if (typeof chrome !== 'undefined' && chrome.runtime) {
    chrome.runtime.sendMessage({ type: 'OPEN_PAGE', page });
  } else {
    window.open(`${page}.html`, '_blank');
  }
};

const sendFillMessage = async (setStatus: (value: string) => void) => {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    setStatus('Chrome API unavailable in this environment.');
    return;
  }
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tabs[0]?.id) {
    setStatus('Unable to identify the current tab.');
    return;
  }
  chrome.tabs.sendMessage(tabs[0].id, { type: 'AUTO_FILL' }, (response) => {
    if (response?.summary) {
      setStatus('AI has filled detected fields. Please review before final submission.');
    } else {
      setStatus('No fillable fields detected on this page.');
    }
  });
};

export default function Popup() {
  const [authenticated, setAuthenticated] = useState(false);
  const [status, setStatus] = useState('Loading extension state...');

  useEffect(() => {
    getAuthToken().then((token) => {
      setAuthenticated(Boolean(token));
      setStatus(token ? 'Ready to fill forms with your saved profile.' : 'Please login or register to continue.');
    });
  }, []);

  return (
    <div className="min-h-screen px-4 py-6 text-white bg-brand-900">
      <div className="max-w-md mx-auto space-y-6">
        <div className="rounded-3xl bg-white/5 border border-white/10 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">GovtjobfillerAI</h1>
          <p className="mt-2 text-sm text-slate-300">Auto-fill Indian government job applications using your saved profile.</p>
        </div>

        {!authenticated ? (
          <div className="grid gap-3">
            <button className="rounded-2xl bg-brand-300 px-4 py-3 text-slate-950 font-semibold shadow-button-shadow" onClick={() => openExtensionPage('login')}>Login</button>
            <button className="rounded-2xl bg-slate-700 px-4 py-3 text-white font-semibold shadow-button-shadow" onClick={() => openExtensionPage('register')}>Register</button>
          </div>
        ) : (
          <div className="grid gap-3">
            <button className="rounded-2xl bg-brand-300 px-4 py-3 text-slate-950 font-semibold shadow-button-shadow" onClick={() => sendFillMessage(setStatus)}>Fill Form Using AI</button>
            <button className="rounded-2xl bg-slate-700 px-4 py-3 text-white font-semibold shadow-button-shadow" onClick={() => openExtensionPage('review')}>Review Filled Fields</button>
            <button className="rounded-2xl bg-slate-700 px-4 py-3 text-white font-semibold shadow-button-shadow" onClick={() => openExtensionPage('dashboard')}>Open Dashboard</button>
          </div>
        )}

        <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          {status}
        </div>
      </div>
    </div>
  );
}
