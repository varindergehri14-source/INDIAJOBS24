import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-xl">
        <h1 className="text-4xl font-semibold text-white">GovtjobfillerAI</h1>
        <p className="mt-4 max-w-3xl text-lg text-slate-300">Build and manage your job application profile, upload documents, save your favorite government jobs, and access notifications from one unified dashboard.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/register" className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Get Started</Link>
          <Link to="/login" className="rounded-2xl border border-white/10 px-6 py-3 text-white">Login</Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          { title: 'User Profile', description: 'Complete your profile with education, experience, and personal details.' },
          { title: 'Document Uploads', description: 'Upload certificates, photo, signature, and experience records securely.' },
          { title: 'Saved Jobs', description: 'Save job listings and keep track of applications in one place.' }
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">{item.title}</h2>
            <p className="mt-3 text-slate-300">{item.description}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-white/10 bg-brand-900/40 p-8">
        <h2 className="text-2xl font-semibold text-white">Deployable Website</h2>
        <p className="mt-4 text-slate-300">This website is built with React and Vite, ready to deploy to any static host like Netlify, Vercel, or Supabase Hosting.</p>
      </section>
    </div>
  );
}
