import React, { useEffect, useState } from 'react';
import { getAuthToken, getSavedProfile } from '../services/storage';

export default function Options() {
  const [threshold, setThreshold] = useState(85);
  const [status, setStatus] = useState('');
  const [profileSummary, setProfileSummary] = useState('No profile loaded.');

  useEffect(() => {
    getSavedProfile().then((profile) => {
      if (profile) {
        setProfileSummary('Profile data is available in extension storage.');
      }
    });
  }, []);

  const saveSettings = () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.set({ confidenceThreshold: threshold }, () => {
        setStatus('Settings saved successfully.');
      });
    } else {
      window.localStorage.setItem('confidenceThreshold', threshold.toString());
      setStatus('Settings saved locally.');
    }
  };

  return (
    <div className="min-h-screen bg-brand-900 text-white px-4 py-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <h1 className="text-3xl font-semibold">Extension Settings</h1>
          <p className="mt-2 text-slate-300">Adjust AI confidence and storage behavior for GovtjobfillerAI.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <label className="block text-sm text-slate-300">AI Confidence Threshold</label>
          <input type="range" min="50" max="100" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-4 w-full" />
          <div className="mt-2 text-slate-300">{threshold}%</div>
          <button className="mt-6 rounded-2xl bg-brand-300 px-6 py-3 text-slate-950" onClick={saveSettings}>Save Settings</button>
          <p className="mt-4 text-slate-300">{status}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-6">
          <h2 className="text-xl font-semibold">Storage</h2>
          <p className="mt-2 text-slate-300">{profileSummary}</p>
        </div>
      </div>
    </div>
  );
}
