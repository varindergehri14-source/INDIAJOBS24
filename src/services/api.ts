import { getAuthToken } from './storage';
import { supabase, useSupabase, getSupabaseUser } from './supabase';

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function backendRequest(path: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  const headers = new Headers({ 'Content-Type': 'application/json', ...(options.headers || {}) });
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${apiBase}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || response.statusText || 'API request failed');
  }
  return response.json();
}

export const authApi = {
  login: async (email: string, password: string) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { token: data.session?.access_token, user: data.user };
    }
    return backendRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  register: async (data: { email: string; password: string; mobileNumber?: string }) => {
    if (useSupabase && supabase) {
      const { data: result, error } = await supabase.auth.signUp({ email: data.email, password: data.password });
      if (error) throw error;
      return { token: result.session?.access_token || '', user: result.user };
    }
    return backendRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  },
  requestEmailOtp: async (email: string) => {
    if (useSupabase && supabase) {
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) throw error;
      return { message: 'Magic link sent to your email address. Check your inbox to sign in.' };
    }
    return backendRequest('/auth/email-otp', { method: 'POST', body: JSON.stringify({ email }) });
  },
  verifyOtp: async (email: string, code: string) => {
    if (useSupabase) {
      return { message: 'Supabase email magic link flow does not require OTP code verification.' };
    }
    return backendRequest('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, code }) });
  }
};

export const profileApi = {
  fetch: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('users').select('*').eq('user_id', user.id).single();
      if (error && error.code !== 'PGRST116') throw error;
      return { profile: data ?? {} };
    }
    return backendRequest('/profile');
  },
  save: async (payload: unknown) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const userPayload = { user_id: user.id, email: user.email, updated_at: new Date().toISOString(), ...payload };
      const { data, error } = await supabase.from('users').upsert(userPayload, { onConflict: 'user_id' }).select().single();
      if (error) throw error;
      return { profile: data };
    }
    return backendRequest('/profile', { method: 'POST', body: JSON.stringify(payload) });
  }
};

export const documentApi = {
  upload: async (file: File, type: string) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const extension = file.name.split('.').pop() || 'dat';
      const filePath = `${user.id}/${type}-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from('documents').getPublicUrl(filePath);
      const { data, error } = await supabase.from('documents').insert([{ user_id: user.id, doc_type: type, file_url: publicUrlData.publicUrl, created_at: new Date().toISOString() }]);
      if (error) throw error;
      return { document: data?.[0] };
    }

    const token = await getAuthToken();
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', type);
    const response = await fetch(`${apiBase}/documents/upload`, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : undefined, body: formData });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || 'Upload failed');
    }
    return response.json();
  },
  list: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('documents').select('*').eq('user_id', user.id);
      if (error) throw error;
      return { documents: data || [] };
    }
    return backendRequest('/documents');
  },
  getSignedUrl: async (id: number) => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('documents').select('file_url').eq('id', id).single();
      if (error) throw error;
      return { url: data?.file_url };
    }
    return backendRequest(`/documents/presigned/${id}`);
  }
};

export const applicationsApi = {
  list: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('applications').select('*').eq('user_id', user.id);
      if (error) throw error;
      return { applications: data || [] };
    }
    return backendRequest('/applications');
  },
  create: async (payload: unknown) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const row = { user_id: user.id, ...payload, created_at: new Date().toISOString() };
      const { data, error } = await supabase.from('applications').insert([row]);
      if (error) throw error;
      return { application: data?.[0] };
    }
    return backendRequest('/applications', { method: 'POST', body: JSON.stringify(payload) });
  }
};

export const notificationsApi = {
  list: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('notifications').select('*').eq('user_id', user.id);
      if (error) throw error;
      return { notifications: data || [] };
    }
    return backendRequest('/notifications');
  },
  create: async (payload: unknown) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('notifications').insert([{ user_id: user.id, ...payload, created_at: new Date().toISOString() }]);
      if (error) throw error;
      return { notification: data?.[0] };
    }
    return backendRequest('/notifications', { method: 'POST', body: JSON.stringify(payload) });
  }
};

export const savedJobsApi = {
  list: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('saved_jobs').select('*').eq('user_id', user.id);
      if (error) throw error;
      return { savedJobs: data || [] };
    }
    return backendRequest('/saved-jobs');
  },
  create: async (payload: unknown) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const row = { user_id: user.id, ...payload, created_at: new Date().toISOString() };
      const { data, error } = await supabase.from('saved_jobs').insert([row]);
      if (error) throw error;
      return { savedJob: data?.[0] };
    }
    return backendRequest('/saved-jobs', { method: 'POST', body: JSON.stringify(payload) });
  },
  remove: async (id: number) => {
    if (useSupabase && supabase) {
      const { error } = await supabase.from('saved_jobs').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    }
    return backendRequest(`/saved-jobs/${id}`, { method: 'DELETE' });
  }
};

export const subscriptionApi = {
  fetch: async () => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const { data, error } = await supabase.from('subscriptions').select('*').eq('user_id', user.id).single();
      if (error && error.code !== 'PGRST116') throw error;
      return { subscription: data || null };
    }
    return backendRequest('/subscriptions');
  },
  save: async (payload: unknown) => {
    if (useSupabase && supabase) {
      const user = await getSupabaseUser();
      const row = { user_id: user.id, ...payload, updated_at: new Date().toISOString() };
      const { data, error } = await supabase.from('subscriptions').upsert(row, { onConflict: 'user_id' }).select().single();
      if (error) throw error;
      return { subscription: data };
    }
    return backendRequest('/subscriptions', { method: 'POST', body: JSON.stringify(payload) });
  }
};
