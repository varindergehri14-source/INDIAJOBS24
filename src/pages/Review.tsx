import React, { useEffect, useState } from 'react';

interface FieldSummary {
  label: string;
  value: string;
  confidence: number;
}

export default function Review() {
  const [summary, setSummary] = useState<FieldSummary[]>([]);
  const [status, setStatus] = useState('Requesting filled fields summary...');

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      setStatus('Chrome APIs are unavailable in this environment.');
      return;
    }
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.id) {
        setStatus('No active tab found.');
        return;
      }
      chrome.tabs.sendMessage(tabs[0].id, { type: 'SCAN_FORM' }, (response) => {
        if (response?.fields) {
          setSummary(response.fields.map((field: any) => ({ label: field.label, value: field.value || '', confidence: field.confidence || 0 }))); // content message may include value
          setStatus('Review the suggested values before submission.');
        } else {
          setStatus('No fields were detected on this page.');
        }
      });
    });
  }, []);

  return (
    <div className="min-h-screen bg-brand-900 text-white px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <h1 className="text-3xl font-semibold">Form Review</h1>
          <p className="mt-2 text-slate-300">Confirm each field value before final submission. The extension will not submit for you.</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-300 mb-4">{status}</p>
          <div className="space-y-4">
            {summary.length === 0 ? (
              <p className="text-slate-400">No preview available yet.</p>
            ) : (
              summary.map((item, index) => (
                <div key={index} className="rounded-2xl border border-white/10 bg-brand-900/40 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
                    <div>
                      <p className="font-semibold">{item.label}</p>
                      <p className="text-slate-300">{item.value || 'No value captured'}</p>
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200">Confidence: {Math.round(item.confidence * 100)}%</div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="rounded-2xl bg-brand-300 px-5 py-3 text-slate-950">Approve & Continue</button>
            <button className="rounded-2xl border border-white/10 px-5 py-3 text-white">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
