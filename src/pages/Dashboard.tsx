import React, { useEffect, useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { applicationsApi, documentApi, notificationsApi, profileApi, savedJobsApi, subscriptionApi } from '../services/api';
import { addLoginHistory, clearAuthToken, getAuthToken, getLoginHistory } from '../services/storage';

const initialProfile = {
  fullName: '',
  fatherName: '',
  motherName: '',
  dob: '',
  gender: '',
  category: '',
  mobileNumber: '',
  emailAddress: '',
  address: '',
  domicileState: '',
  qualification: '',
  experienceSummary: '',
  nationality: 'Indian',
  maritalStatus: '',
  aadhaarNumber: '',
  panNumber: '',
  subCategory: '',
  religion: '',
  identificationMark: '',
  alternateMobileNumber: '',
  permanentAddress: { houseNumber: '', village: '', city: '', district: '', state: '', pincode: '' },
  correspondenceAddress: { sameAsPermanent: true, houseNumber: '', village: '', city: '', district: '', state: '', pincode: '' },
  education: [],
  experience: [],
  skills: { typingSpeed: '', computerKnowledge: '', languagesKnown: '', technicalSkills: '' },
  reservation: { sc: false, st: false, obc: false, ews: false, exServiceman: false, sports: false, pwd: false }
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<any>(initialProfile);
  const [documents, setDocuments] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loginHistory, setLoginHistory] = useState<string[]>([]);
  const [message, setMessage] = useState('Loading dashboard data...');
  const [uploadType, setUploadType] = useState('passportPhoto');
  const [file, setFile] = useState<File | null>(null);
  const [newSavedJobName, setNewSavedJobName] = useState('');
  const [newSavedJobId, setNewSavedJobId] = useState('');
  const [subscriptionPlan, setSubscriptionPlan] = useState('free');
  const [subscriptionStatus, setSubscriptionStatus] = useState('active');
  const [subscriptionExpiry, setSubscriptionExpiry] = useState('');
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [resumeMessage, setResumeMessage] = useState('');

  useEffect(() => {
    fetchDashboard();
    getAuthToken().then((token) => {
      if (!token) setMessage('Session expired. Please login again.');
    });
    getLoginHistory().then(setLoginHistory);
  }, []);

  const fetchDashboard = async () => {
    try {
      const profileResponse = await profileApi.fetch();
      if (profileResponse.profile) {
        setProfile(profileResponse.profile);
      }
      const docs = await documentApi.list();
      setDocuments(docs.documents || []);
      const apps = await applicationsApi.list();
      setApplications(apps.applications || []);
      const saved = await savedJobsApi.list();
      setSavedJobs(saved.savedJobs || []);
      const subscriptionResponse = await subscriptionApi.fetch();
      setSubscription(subscriptionResponse.subscription || null);
      if (subscriptionResponse.subscription) {
        setSubscriptionPlan(subscriptionResponse.subscription.plan || 'free');
        setSubscriptionStatus(subscriptionResponse.subscription.payment_status || 'active');
        setSubscriptionExpiry(subscriptionResponse.subscription.expiry_date || '');
      }
      const notes = await notificationsApi.list();
      setNotifications(notes.notifications || []);
      setMessage('Dashboard loaded successfully.');
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const saveProfile = async () => {
    try {
      await profileApi.save(profile);
      setMessage('Profile updated successfully.');
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const handleFileUpload = async () => {
    if (!file) {
      setMessage('Please select a file first.');
      return;
    }
    try {
      await documentApi.upload(file, uploadType);
      setMessage('Document uploaded successfully.');
      setFile(null);
      fetchDashboard();
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const saveNewJob = async () => {
    if (!newSavedJobName) {
      setMessage('Please enter a job name to save.');
      return;
    }
    try {
      await savedJobsApi.create({ jobId: newSavedJobId, jobName: newSavedJobName, savedDate: new Date().toISOString().split('T')[0] });
      setNewSavedJobId('');
      setNewSavedJobName('');
      setMessage('Job saved successfully.');
      fetchDashboard();
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const removeSavedJob = async (id: number) => {
    try {
      await savedJobsApi.remove(id);
      setMessage('Saved job removed.');
      fetchDashboard();
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const saveSubscriptionDetails = async () => {
    if (!subscriptionPlan || !subscriptionStatus || !subscriptionExpiry) {
      setMessage('Please enter a valid subscription plan, status, and expiry date.');
      return;
    }
    try {
      await subscriptionApi.save({ plan: subscriptionPlan, paymentStatus: subscriptionStatus, expiryDate: subscriptionExpiry });
      setMessage('Subscription updated successfully.');
      fetchDashboard();
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  const addEducation = () => {
    setProfile({ ...profile, education: [...(profile.education || []), { qualification: '', board: '', rollNumber: '', registrationNumber: '', passingYear: '', maximumMarks: '', obtainedMarks: '', percentage: '', cgpa: '', grade: '' }] });
  };

  const addExperience = () => {
    setProfile({ ...profile, experience: [...(profile.experience || []), { department: '', organization: '', designation: '', startDate: '', endDate: '', natureOfDuties: '' }] });
  };

  const removeItem = (type: 'education' | 'experience', index: number) => {
    setProfile({ ...profile, [type]: (profile[type] || []).filter((_: any, idx: number) => idx !== index) });
  };

  const handleLogout = async () => {
    await clearAuthToken();
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'OPEN_PAGE', page: 'login' });
    } else {
      window.location.href = '/login';
    }
  };

  const downloadResume = () => {
    try {
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      const title = profile.fullName || 'Candidate Name';
      pdf.setFontSize(18);
      pdf.text(title, 40, 50);
      pdf.setFontSize(11);
      pdf.text(`Email: ${profile.emailAddress || ''}`, 40, 75);
      pdf.text(`Mobile: ${profile.mobileNumber || ''}`, 40, 92);
      pdf.text(`Date of Birth: ${profile.dob || ''}`, 40, 110);
      pdf.text(`Category: ${profile.category || ''} | Domicile: ${profile.domicileState || ''}`, 40, 128);
      pdf.setFontSize(14);
      pdf.text('Education', 40, 160);
      pdf.setFontSize(11);
      let y = 180;
      (profile.education || []).forEach((item: any) => {
        pdf.text(`${item.qualification || ''} - ${item.board || ''} | ${item.passingYear || ''}`, 40, y);
        y += 18;
      });
      pdf.setFontSize(14);
      pdf.text('Experience', 40, y + 20);
      y += 40;
      (profile.experience || []).forEach((item: any) => {
        pdf.text(`${item.designation || ''} at ${item.organization || ''} (${item.startDate || ''} - ${item.endDate || ''})`, 40, y);
        y += 18;
      });
      pdf.save('govtjobfillerai-resume.pdf');
      setResumeMessage('PDF resume generated successfully.');
    } catch (error: any) {
      setResumeMessage(error.message || 'Unable to generate PDF resume.');
    }
  };

  const profileFields = useMemo(() => [
    ['Full Name', 'fullName'],
    ['Father\'s Name', 'fatherName'],
    ['Mother\'s Name', 'motherName'],
    ['Date of Birth', 'dob'],
    ['Gender', 'gender'],
    ['Category', 'category'],
    ['Email Address', 'emailAddress'],
    ['Mobile Number', 'mobileNumber'],
    ['Qualification', 'qualification'],
    ['Experience Summary', 'experienceSummary'],
    ['Address', 'address'],
    ['State', 'domicileState'],
    ['Nationality', 'nationality'],
    ['Marital Status', 'maritalStatus'],
    ['Aadhaar Number', 'aadhaarNumber'],
    ['PAN Number', 'panNumber'],
    ['Sub Category', 'subCategory'],
    ['Religion', 'religion'],
    ['Identification Mark', 'identificationMark']
  ], []);

  const updateProfileValue = (key: string, value: any) => setProfile({ ...profile, [key]: value });
  const updateAddress = (addressKey: 'permanentAddress' | 'correspondenceAddress', field: string, value: string) => {
    setProfile({ ...profile, [addressKey]: { ...(profile[addressKey] || {}), [field]: value } });
  };

  return (
    <div className="min-h-screen bg-brand-900 text-white px-4 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">GovtjobfillerAI Dashboard</h1>
              <p className="mt-2 text-sm text-slate-300">Manage your profile, documents, applications, and notifications.</p>
            </div>
            <button className="rounded-2xl bg-slate-700 px-5 py-3 text-white" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[200px_1fr]">
          <aside className="space-y-3 rounded-3xl border border-white/10 bg-white/5 p-4">
            {['profile', 'documents', 'savedJobs', 'applications', 'loginHistory', 'subscription', 'resume', 'notifications', 'settings'].map((tab) => (
              <button key={tab} className={`block w-full rounded-2xl px-4 py-3 text-left ${activeTab === tab ? 'bg-brand-300 text-slate-950' : 'bg-white/5 text-slate-200'}`} onClick={() => setActiveTab(tab)}>{tab === 'savedJobs' ? 'Saved Jobs' : tab === 'subscription' ? 'Subscription' : tab === 'loginHistory' ? 'Login History' : tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
            ))}
          </aside>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="mb-4 text-sm text-slate-300">{message}</div>
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {profileFields.map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-sm text-slate-300">{label}</label>
                      <input value={profile[key] || ''} onChange={(e) => updateProfileValue(key, e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                    </div>
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h2 className="text-xl font-semibold">Permanent Address</h2>
                    {['houseNumber', 'village', 'city', 'district', 'state', 'pincode'].map((field) => (
                      <div key={field} className="mt-3">
                        <label className="block text-sm text-slate-300">{field.replace(/([A-Z])/g, ' $1')}</label>
                        <input value={profile.permanentAddress?.[field] || ''} onChange={(e) => updateAddress('permanentAddress', field, e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                      </div>
                    ))}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Correspondence Address</h2>
                    <label className="inline-flex items-center gap-3 text-sm text-slate-300">
                      <input type="checkbox" checked={profile.correspondenceAddress?.sameAsPermanent || false} onChange={(e) => setProfile({ ...profile, correspondenceAddress: { ...(profile.correspondenceAddress || {}), sameAsPermanent: e.target.checked } })} className="h-4 w-4 rounded border-white/10 bg-brand-900 text-brand-300" />
                      Same as permanent address
                    </label>
                    {!profile.correspondenceAddress?.sameAsPermanent && ['houseNumber', 'village', 'city', 'district', 'state', 'pincode'].map((field) => (
                      <div key={field} className="mt-3">
                        <label className="block text-sm text-slate-300">{field.replace(/([A-Z])/g, ' $1')}</label>
                        <input value={profile.correspondenceAddress?.[field] || ''} onChange={(e) => updateAddress('correspondenceAddress', field, e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">Educational Qualifications</h3>
                    <button className="rounded-2xl bg-brand-300 px-4 py-2 text-slate-950" onClick={addEducation}>Add Entry</button>
                  </div>
                  {(profile.education || []).map((item: any, index: number) => (
                    <div key={index} className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">Entry {index + 1}</span>
                        <button className="text-sm text-orange-300" onClick={() => removeItem('education', index)}>Remove</button>
                      </div>
                      {['qualification', 'board', 'rollNumber', 'registrationNumber', 'passingYear', 'maximumMarks', 'obtainedMarks', 'percentage', 'cgpa', 'grade'].map((field) => (
                        <div key={field} className="mt-3">
                          <label className="block text-sm text-slate-300">{field.replace(/([A-Z])/g, ' $1')}</label>
                          <input value={item[field] || ''} onChange={(e) => {
                            const updated = [...(profile.education || [])];
                            updated[index] = { ...updated[index], [field]: e.target.value };
                            setProfile({ ...profile, education: updated });
                          }} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">Experience Details</h3>
                    <button className="rounded-2xl bg-brand-300 px-4 py-2 text-slate-950" onClick={addExperience}>Add Entry</button>
                  </div>
                  {(profile.experience || []).map((item: any, index: number) => (
                    <div key={index} className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">Entry {index + 1}</span>
                        <button className="text-sm text-orange-300" onClick={() => removeItem('experience', index)}>Remove</button>
                      </div>
                      {['department', 'organization', 'designation', 'startDate', 'endDate', 'natureOfDuties'].map((field) => (
                        <div key={field} className="mt-3">
                          <label className="block text-sm text-slate-300">{field.replace(/([A-Z])/g, ' $1')}</label>
                          <input value={item[field] || ''} onChange={(e) => {
                            const updated = [...(profile.experience || [])];
                            updated[index] = { ...updated[index], [field]: e.target.value };
                            setProfile({ ...profile, experience: updated });
                          }} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <h3 className="text-xl font-semibold">Skills & Reservation</h3>
                  {['typingSpeed', 'computerKnowledge', 'languagesKnown', 'technicalSkills'].map((field) => (
                    <div key={field} className="mt-4">
                      <label className="block text-sm text-slate-300">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input value={profile.skills?.[field] || ''} onChange={(e) => setProfile({ ...profile, skills: { ...(profile.skills || {}), [field]: e.target.value } })} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                    </div>
                  ))}
                  <div className="mt-6 grid gap-2 md:grid-cols-2">
                    {['sc', 'st', 'obc', 'ews', 'exServiceman', 'sports', 'pwd'].map((field) => (
                      <label key={field} className="inline-flex items-center gap-2 text-sm text-slate-300">
                        <input type="checkbox" checked={profile.reservation?.[field] || false} onChange={(e) => setProfile({ ...profile, reservation: { ...(profile.reservation || {}), [field]: e.target.checked } })} className="h-4 w-4 rounded border-white/10 bg-brand-900 text-brand-300" />
                        {field.replace(/([A-Z])/g, ' $1')}
                      </label>
                    ))}
                  </div>
                </div>
                <button onClick={saveProfile} className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Save Profile</button>
              </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <select className="rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white" value={uploadType} onChange={(e) => setUploadType(e.target.value)}>
                    <option value="photo">Photo</option>
                    <option value="signature">Signature</option>
                    <option value="tenthCertificate">10th Certificate</option>
                    <option value="twelfthCertificate">12th Certificate</option>
                    <option value="graduationCertificate">Graduation Certificate</option>
                    <option value="categoryCertificate">Category Certificate</option>
                    <option value="experienceCertificate">Experience Certificate</option>
                    <option value="otherCertificate">Other Certificate</option>
                  </select>
                  <input type="file" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} className="rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white" />
                </div>
                <button onClick={handleFileUpload} className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Upload Document</button>
                <div className="space-y-4">
                  {documents.map((item) => (
                    <div key={item.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold">{item.doc_type}</p>
                          <p className="text-sm text-slate-300">{item.name}</p>
                        </div>
                        <a href={item.url} target="_blank" rel="noreferrer" className="rounded-2xl bg-brand-300 px-4 py-2 text-slate-950">Open</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'savedJobs' && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <h2 className="text-xl font-semibold">Saved Jobs</h2>
                  <p className="text-sm text-slate-300">Save jobs you want to revisit later, with quick access from your dashboard.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <input value={newSavedJobName} onChange={(e) => setNewSavedJobName(e.target.value)} placeholder="Job title" className="rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                  <input value={newSavedJobId} onChange={(e) => setNewSavedJobId(e.target.value)} placeholder="Job ID (optional)" className="rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                  <button onClick={saveNewJob} className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Save Job</button>
                </div>
                <div className="space-y-4">
                  {savedJobs.length ? savedJobs.map((job) => (
                    <div key={job.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold">{job.job_name}</h3>
                          <p className="text-sm text-slate-300">Job ID: {job.job_id || 'N/A'}</p>
                          <p className="text-sm text-slate-300">Saved on: {job.saved_date ? new Date(job.saved_date).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <button onClick={() => removeSavedJob(job.id)} className="rounded-2xl bg-orange-500 px-4 py-2 text-slate-950">Remove</button>
                      </div>
                    </div>
                  )) : <p className="text-slate-300">No saved jobs yet.</p>}
                </div>
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <p className="text-sm text-slate-300">Track your government job applications and deadlines from a single dashboard.</p>
                </div>
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div key={app.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                      <h3 className="font-semibold">{app.job_name}</h3>
                      <p className="text-sm text-slate-300">{app.department}</p>
                      <p className="mt-2 text-sm">Status: <span className="font-semibold">{app.status || 'Pending'}</span></p>
                      <p className="text-sm">Applied: {app.application_date || 'N/A'}</p>
                    </div>
                  ))}
                </div>
                <button className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold" onClick={() => setActiveTab('settings')}>Add New Application in Settings</button>
              </div>
            )}

            {activeTab === 'loginHistory' && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <h2 className="text-xl font-semibold">Login History</h2>
                  <p className="text-sm text-slate-300">Review the last times you signed into the extension.</p>
                </div>
                {loginHistory.length ? (
                  <div className="space-y-3">
                    {loginHistory.map((entry) => (
                      <div key={entry} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                        {new Date(entry).toLocaleString()}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-300">No login history yet. Your successful logins will appear here.</p>
                )}
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <h2 className="text-xl font-semibold">Subscription Status</h2>
                  <p className="text-sm text-slate-300">Manage your plan, payment state, and renewal date.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="block text-sm text-slate-300">Plan</label>
                    <select value={subscriptionPlan} onChange={(e) => setSubscriptionPlan(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none">
                      <option value="free">Free</option>
                      <option value="basic">Basic</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300">Payment Status</label>
                    <select value={subscriptionStatus} onChange={(e) => setSubscriptionStatus(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none">
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300">Expiry Date</label>
                    <input type="date" value={subscriptionExpiry} onChange={(e) => setSubscriptionExpiry(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-brand-900 px-4 py-3 text-white outline-none" />
                  </div>
                </div>
                <button onClick={saveSubscriptionDetails} className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Update Subscription</button>
                {subscription ? (
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm text-slate-300">Current plan: <span className="font-semibold text-white">{subscription.plan}</span></p>
                    <p className="text-sm text-slate-300">Payment status: <span className="font-semibold text-white">{subscription.payment_status}</span></p>
                    <p className="text-sm text-slate-300">Expiry: <span className="font-semibold text-white">{subscription.expiry_date ? new Date(subscription.expiry_date).toLocaleDateString() : 'N/A'}</span></p>
                  </div>
                ) : (
                  <p className="text-slate-300">No subscription configured yet.</p>
                )}
              </div>
            )}

            {activeTab === 'resume' && (
              <div className="space-y-4">
                <p className="text-slate-300">Generate resume outputs for government and professional use. Download an HTML resume and print to PDF.</p>
                <button onClick={downloadResume} className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold">Generate Resume</button>
                <p className="text-sm text-orange-300">{resumeMessage}</p>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4">
                {notifications.map((note) => (
                  <div key={note.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">{note.title}</p>
                        <p className="text-sm text-slate-300">{note.message}</p>
                      </div>
                      <p className="text-xs text-slate-400">{note.scheduled_at ? new Date(note.scheduled_at).toLocaleDateString() : 'No date'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-white/10 bg-brand-900/40 p-4">
                  <h2 className="text-xl font-semibold">Settings</h2>
                  <label className="mt-4 block text-sm text-slate-300">AI Confidence Threshold</label>
                  <input type="range" min="50" max="100" value={confidenceThreshold} onChange={(e) => setConfidenceThreshold(Number(e.target.value))} className="mt-2 w-full" />
                  <div className="text-sm text-slate-300">{confidenceThreshold}%</div>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <h3 className="text-lg font-semibold">Create Application or Notification</h3>
                  <p className="text-sm text-slate-300">Use the backend to save tracker and alert history.</p>
                  <button className="rounded-2xl bg-brand-300 px-6 py-3 text-slate-950 font-semibold" onClick={() => setMessage('Application creation is available via API if integrated.')}>Notes: Use backend API</button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
