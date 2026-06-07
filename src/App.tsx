import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Options from './pages/Options';
import Review from './pages/Review';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-brand-900 text-white">
        <header className="border-b border-white/10 bg-white/5 px-4 py-4 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <Link to="/" className="text-xl font-semibold text-brand-300">GovtjobfillerAI</Link>
              <p className="text-sm text-slate-300">Indian job application dashboard and user profile portal.</p>
            </div>
            <nav className="flex flex-wrap gap-2">
              <Link to="/" className="rounded-2xl bg-white/5 px-4 py-2 text-sm text-slate-100 hover:bg-white/10">Home</Link>
              <Link to="/login" className="rounded-2xl bg-white/5 px-4 py-2 text-sm text-slate-100 hover:bg-white/10">Login</Link>
              <Link to="/register" className="rounded-2xl bg-white/5 px-4 py-2 text-sm text-slate-100 hover:bg-white/10">Register</Link>
              <Link to="/dashboard" className="rounded-2xl bg-brand-300 px-4 py-2 text-sm text-slate-950">Dashboard</Link>
            </nav>
          </div>
        </header>

        <main className="px-4 py-6">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/options" element={<Options />} />
              <Route path="/review" element={<Review />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
