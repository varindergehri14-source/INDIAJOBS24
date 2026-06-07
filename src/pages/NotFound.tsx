import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
      <h1 className="text-4xl font-semibold text-white">404</h1>
      <p className="mt-4 text-slate-300">Page not found. Return to the homepage to continue.</p>
      <Link to="/" className="mt-6 inline-block rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Go Home</Link>
    </div>
  );
}
