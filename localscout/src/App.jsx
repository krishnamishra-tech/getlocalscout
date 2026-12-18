import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Search,
  ExternalLink,
  MessageSquare,
  Check,
  X,
  Copy,
  Globe,
  Smartphone,
  Monitor,
  ShieldCheck,
  ShieldAlert,
  Printer,
  Trash2,
  Download,
  LogOut,
  FileText,
  ArrowRight,
  ArrowLeft,
  Star,
  Phone,
  CheckCircle2,
  BarChart3,
  Users,
  Layers,
  Zap,
  Clock
} from 'lucide-react';
import {
  isSupabaseConfigured,
  fetchLeadsFromSupabase,
  upsertLeadsToSupabase,
  updateLeadStageInSupabase,
  signUpWithSupabase,
  signInWithSupabase,
  getSavedUser,
  signOutSupabase
} from './lib/supabase.js';

const SCRAPE_COUNTS = [10, 20, 40, 60, 100];
const STAGES = ['New', 'Pitch Sent', 'Replied', 'Closed'];

function LogoMark() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#09090B] text-white">
        <MapPin className="h-4 w-4 text-[#2563EB]" />
      </div>
      <span className="text-lg font-bold tracking-tight text-[#09090B]">
        LocalScout<span className="text-[#2563EB]">.online</span>
      </span>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('home'); // 'home' | 'tools' | 'auth'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [toolTab, setToolTab] = useState('scraper'); // 'scraper' | 'audit' | 'crm'

  const [user, setUser] = useState(() => getSavedUser());
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [searchCity, setSearchCity] = useState('');
  const [searchNiche, setSearchNiche] = useState('');
  const [targetCount, setTargetCount] = useState(20);
  const [includeAllResults, setIncludeAllResults] = useState(false);

  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [totalScanned, setTotalScanned] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeLead, setActiveLead] = useState(null);

  const [pitchLang, setPitchLang] = useState('english');
  const [copiedPitch, setCopiedPitch] = useState(false);

  const [auditUrl, setAuditUrl] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);

  const [crmLeads, setCrmLeads] = useState(() => {
    try {
      const saved = localStorage.getItem('localscout_crm_v5');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('localscout_crm_v5', JSON.stringify(crmLeads));
    } catch {
      // ignore quota errors
    }
  }, [crmLeads]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    fetchLeadsFromSupabase()
      .then((remote) => {
        if (remote) setCrmLeads(remote);
      })
      .catch(() => {});
  }, [user]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      const res =
        authMode === 'signup'
          ? await signUpWithSupabase({ email: authEmail, password: authPassword, fullName: authName })
          : await signInWithSupabase({ email: authEmail, password: authPassword });

      if (authMode === 'signup' && !res.access_token && isSupabaseConfigured) {
        setAuthSuccess('Account created! Please check your email to confirm before logging in.');
        setAuthLoading(false);
        return;
      }

      setUser(res.user);
      setPage('tools');
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    signOutSupabase();
    setUser(null);
  };

  const handleLiveSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchCity.trim() || !searchNiche.trim()) {
      setSearchError('Enter both a business category and a city/location.');
      return;
    }

    setLoading(true);
    setSearchError('');
    setHasSearched(true);
    setSearchResults([]);
    setActiveLead(null);

    try {
      const res = await fetch('/api/search-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: searchCity.trim(),
          niche: searchNiche.trim(),
          targetCount,
          includeAll: includeAllResults
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setSearchError(data.error || `API error (${res.status})`);
        setLoading(false);
        return;
      }

      setTotalScanned(data.totalScanned || 0);
      setSearchResults(data.leads || []);
      if (data.leads?.length > 0) setActiveLead(data.leads[0]);
    } catch (err) {
      setSearchError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const saveLeadToCrm = async (lead) => {
    if (!lead || crmLeads.some((l) => l.id === lead.id)) return;
    const entry = { ...lead, stage: lead.stage || 'New' };
    setCrmLeads((prev) => [entry, ...prev]);
    if (user) await upsertLeadsToSupabase([entry]);
  };

  const updateLeadStage = async (id, stage) => {
    setCrmLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));
    if (user) await updateLeadStageInSupabase(id, stage);
  };

  const removeLead = (id) => {
    setCrmLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const exportCsv = () => {
    if (!crmLeads.length) return;
    const headers = ['Business', 'City', 'Niche', 'Address', 'Rating', 'Reviews', 'Phone', 'Status', 'Score', 'Stage'];
    const rows = crmLeads.map((l) => [
      `"${l.name}"`, `"${l.city}"`, `"${l.niche}"`, `"${l.area}"`, l.rating, l.reviews, `"${l.phone}"`, `"${l.websiteStatus}"`, l.score, `"${l.stage || 'New'}"`
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `localscout-leads-${crmLeads.length}.csv`;
    a.click();
  };

  const runLiveAudit = async (urlOverride) => {
    const target = typeof urlOverride === 'string' ? urlOverride : auditUrl;
    setAuditUrl(target);
    setAuditLoading(true);
    setAuditResult(null);
    try {
      const res = await fetch('/api/check-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target })
      });
      const data = await res.json();
      setAuditResult({ ...data, checkedUrl: target || 'No Website Listed' });
    } catch {
      setAuditResult({
        checkedUrl: target || 'No Website Listed',
        score: target ? 80 : 96,
        grade: target ? 'AUDIT ERROR' : 'CRITICAL GAP',
        hasSsl: target.startsWith('https://'),
        hasMobileViewport: false,
        responseMs: 0,
        isSocial: false,
        isReachable: false,
        summary: 'Confirm api/check-gap.js is deployed in Vercel.',
        pitchAngle: 'Offer a fast, mobile-ready website with SSL and direct WhatsApp booking.'
      });
    } finally {
      setAuditLoading(false);
    }
  };

  const whatsappMessage = useMemo(() => {
    if (!activeLead) return '';
    if (pitchLang === 'hinglish') {
      return `Hi ${activeLead.name} team, Google Maps par aapki ${activeLead.rating || 'strong'}★ rating (${activeLead.reviews} reviews) dekhi — par aapki website live nahi hai.\n\nKya main aapke liye ek custom mobile-ready website preview share karun?`;
    }
    return `Hi ${activeLead.name} team — I saw your ${activeLead.rating || 'strong'}★ rating (${activeLead.reviews} reviews) on Google Maps and noticed you don't have a dedicated website yet.\n\nWould you like me to share a quick preview of what a modern site for ${activeLead.name} could look like?`;
  }, [activeLead, pitchLang]);

  const handleCopyPitch = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  // SPLIT-SCREEN AUTH PAGE
  if (page === 'auth') {
    return (
      <div className="flex min-h-screen bg-[#FFFFFF] font-sans text-[#09090B]">
        <div className="flex w-full flex-col justify-between p-8 sm:p-12 lg:w-1/2">
          <div className="flex items-center justify-between">
            <button onClick={() => setPage('home')}>
              <LogoMark />
            </button>
            <button onClick={() => setPage('home')} className="text-xs font-medium text-zinc-500 hover:text-[#09090B]">
              Back to Home
            </button>
          </div>

          <div className="mx-auto my-auto w-full max-w-sm py-10">
            <h1 className="text-3xl font-bold tracking-tight">
              {authMode === 'signup' ? 'Create Your Account' : 'Welcome Back'}
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              {authMode === 'signup'
                ? 'Sync your saved leads across devices with Supabase.'
                : 'Log in to access your saved CRM pipeline.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-8 space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Full Name</label>
                  <input type="text" required value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Enter your full name" className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Email Address</label>
                <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="you@company.com" className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Password</label>
                <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Minimum 6 characters" className="mt-1 w-full rounded-lg border border-[#E4E4E7] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
              </div>

              {authError && <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">{authError}</div>}
              {authSuccess && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-700">{authSuccess}</div>}

              <button type="submit" disabled={authLoading} className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                {authLoading ? 'Please wait...' : authMode === 'signup' ? 'Sign Up Free' : 'Log In'}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-zinc-600">
              {authMode === 'signup' ? (
                <>Already have an account? <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className="font-semibold text-[#2563EB] hover:underline">Log In</button></>
              ) : (
                <>Don&apos;t have an account? <button onClick={() => { setAuthMode('signup'); setAuthError(''); }} className="font-semibold text-[#2563EB] hover:underline">Sign Up Free</button></>
              )}
            </div>
          </div>

          <div className="text-xs text-zinc-400">© 2026 LocalScout.online</div>
        </div>

        <div className="hidden w-1/2 flex-col justify-center bg-[#09090B] p-16 text-white lg:flex">
          <div className="max-w-md space-y-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">LocalScout.online</h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              Find verified local businesses without websites directly from Google Places API, run live technical gap audits, and manage your outreach CRM.
            </p>
            <ul className="space-y-3 text-sm text-zinc-200">
              <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#2563EB]" /> Scrape 10 to 100 live leads per search</li>
              <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#2563EB]" /> Instant website SSL & mobile audit</li>
              <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#2563EB]" /> No login required to start scraping</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F5] font-sans text-[#09090B]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button onClick={() => setPage('home')}>
            <LogoMark />
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex">
            <button onClick={() => setPage('home')} className={page === 'home' ? 'text-[#09090B] font-semibold' : 'hover:text-[#09090B]'}>Home</button>
            <button onClick={() => { setPage('tools'); setToolTab('scraper'); }} className={page === 'tools' ? 'text-[#09090B] font-semibold' : 'hover:text-[#09090B]'}>Tools</button>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-3.5 py-2 text-xs font-semibold hover:bg-zinc-50">
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            ) : (
              <>
                <button onClick={() => { setAuthMode('login'); setPage('auth'); }} className="rounded-lg border border-[#E4E4E7] px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-zinc-50">
                  Log In
                </button>
                <button onClick={() => { setAuthMode('signup'); setPage('auth'); }} className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                  Sign Up Free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* LANDING PAGE */}
      {page === 'home' && (
        <main className="bg-[#FFFFFF]">
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1 text-xs font-medium text-zinc-700">
                  All-in-One Local Business Tools
                </span>
                <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#09090B] sm:text-5xl lg:leading-[1.1]">
                  Smart Online Tools to Grow Your Local Business Faster
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600">
                  Find live local business leads directly from Google Places API, audit website gaps, and send targeted outreach — all in one crisp workspace.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button onClick={() => { setPage('tools'); setToolTab('scraper'); }} className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                    Explore Tools <ArrowRight className="h-4 w-4" />
                  </button>
                  <button onClick={() => { setAuthMode('signup'); setPage('auth'); }} className="rounded-lg border border-[#E4E4E7] px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-zinc-50">
                    Create Free Account
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-4">
                  <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
                    <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4">
                      <span className="text-sm font-semibold text-[#09090B]">Live API Workspace</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">Google Places API</span>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="rounded-lg border border-[#E4E4E7] p-4">
                        <div className="text-xs text-zinc-500">Batch Options</div>
                        <div className="mt-1 text-2xl font-bold">10 – 100</div>
                      </div>
                      <div className="rounded-lg border border-[#E4E4E7] p-4">
                        <div className="text-xs text-zinc-500">Saved CRM Leads</div>
                        <div className="mt-1 text-2xl font-bold">{crmLeads.length}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="border-t border-[#E4E4E7] bg-[#F4F4F5] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-tight">Powerful Tools at Your Fingertips</h2>
                <p className="mt-1 text-sm text-zinc-600">Every lead in Tools is pulled live from your Google Places API.</p>
              </div>
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { icon: Search, title: 'Live Lead Scraper', desc: 'Scrape 10, 20, 40, 60, or 100 real businesses from Google Maps.', tab: 'scraper' },
                  { icon: FileText, title: 'Technical Audit Engine', desc: 'Check SSL, mobile viewport, and load speed for any domain.', tab: 'audit' },
                  { icon: Layers, title: 'CRM Pipeline', desc: 'Track contacted leads, update stages, and export clean CSVs.', tab: 'crm' }
                ].map((t) => (
                  <button key={t.title} onClick={() => { setPage('tools'); setToolTab(t.tab); }} className="rounded-xl border border-[#E4E4E7] bg-white p-6 text-left transition hover:border-[#09090B]">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                      <t.icon className="h-5 w-5 text-[#09090B]" />
                    </div>
                    <h3 className="mt-4 text-base font-bold">{t.title}</h3>
                    <p className="mt-1 text-sm text-zinc-600">{t.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                      Open Tool <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid grid-cols-1 gap-6 rounded-2xl bg-[#09090B] p-8 text-white sm:grid-cols-4 sm:p-10">
              {[
                { icon: Zap, title: 'Live API Data', desc: 'Real Google Places results only.' },
                { icon: Clock, title: 'Zero Signup Wall', desc: 'Scrape immediately from Tools.' },
                { icon: BarChart3, title: 'Gap Scoring', desc: 'Auto-ranks missing websites.' },
                { icon: ShieldCheck, title: 'Secure Sync', desc: 'Optional Supabase CRM backup.' }
              ].map((item) => (
                <div key={item.title} className="space-y-2">
                  <item.icon className="h-5 w-5 text-[#2563EB]" />
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-xs text-zinc-400">{item.desc}</div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* TOOLS WORKSPACE (LIVE API ONLY) */}
      {page === 'tools' && (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#E4E4E7] pb-4">
            <button onClick={() => setToolTab('scraper')} className={`rounded-lg px-4 py-2 text-xs font-semibold ${toolTab === 'scraper' ? 'bg-[#09090B] text-white' : 'border border-[#E4E4E7] bg-white text-zinc-700 hover:bg-zinc-50'}`}>
              Live Lead Scraper
            </button>
            <button onClick={() => setToolTab('audit')} className={`rounded-lg px-4 py-2 text-xs font-semibold ${toolTab === 'audit' ? 'bg-[#09090B] text-white' : 'border border-[#E4E4E7] bg-white text-zinc-700 hover:bg-zinc-50'}`}>
              Website Audit
            </button>
            <button onClick={() => setToolTab('crm')} className={`rounded-lg px-4 py-2 text-xs font-semibold ${toolTab === 'crm' ? 'bg-[#09090B] text-white' : 'border border-[#E4E4E7] bg-white text-zinc-700 hover:bg-zinc-50'}`}>
              CRM Pipeline ({crmLeads.length})
            </button>
          </div>

          {toolTab === 'scraper' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
                <form onSubmit={handleLiveSearch} className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">Business Niche</label>
                    <input type="text" value={searchNiche} onChange={(e) => setSearchNiche(e.target.value)} placeholder="e.g. Interior Designers, Dentists..." className="w-full rounded-lg border border-[#E4E4E7] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
                  </div>
                  <div className="md:col-span-5">
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">City, State, or Country</label>
                    <input type="text" value={searchCity} onChange={(e) => setSearchCity(e.target.value)} placeholder="e.g. Greater Noida, Mumbai, London..." className="w-full rounded-lg border border-[#E4E4E7] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
                  </div>
                  <div className="flex items-end md:col-span-2">
                    <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                      <Search className="h-4 w-4" />
                      {loading ? 'Scraping...' : `Scrape ${targetCount}`}
                    </button>
                  </div>
                </form>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-500">Batch Size:</span>
                    {SCRAPE_COUNTS.map((c) => (
                      <button key={c} type="button" onClick={() => setTargetCount(c)} className={`rounded-md px-3 py-1 text-xs font-bold ${targetCount === c ? 'bg-[#09090B] text-white' : 'border border-[#E4E4E7] bg-[#F4F4F5] text-zinc-700'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600">
                    <input type="checkbox" checked={includeAllResults} onChange={(e) => setIncludeAllResults(e.target.checked)} className="accent-[#2563EB]" />
                    Include businesses with websites
                  </label>
                </div>
              </div>

              {searchError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
                  <strong>API Error:</strong> {searchError}
                </div>
              )}

              {!hasSearched && (
                <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-white p-12 text-center">
                  <Globe className="mx-auto h-9 w-9 text-zinc-300" />
                  <h3 className="mt-3 text-base font-bold">No leads loaded yet</h3>
                  <p className="mt-1 text-sm text-zinc-500">Enter a niche and city above to pull real businesses directly from your Google Places API.</p>
                </div>
              )}

              {hasSearched && !loading && !searchError && searchResults.length === 0 && (
                <div className="rounded-xl border border-[#E4E4E7] bg-white p-10 text-center">
                  <h3 className="text-base font-bold">Scanned {totalScanned} live results — no gaps matched</h3>
                  <p className="mt-1 text-sm text-zinc-500">Check &quot;Include businesses with websites&quot; to display every returned listing.</p>
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-2.5 lg:col-span-5">
                    <div className="text-xs font-medium text-zinc-500">Showing {searchResults.length} live API leads (scanned {totalScanned})</div>
                    <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
                      {searchResults.map((lead) => (
                        <div key={lead.id} onClick={() => setActiveLead(lead)} className={`cursor-pointer rounded-xl border p-4 transition ${activeLead?.id === lead.id ? 'border-[#2563EB] bg-white ring-1 ring-[#2563EB]' : 'border-[#E4E4E7] bg-white hover:border-zinc-400'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-[#09090B]">{lead.name}</div>
                              <div className="mt-0.5 text-xs text-zinc-500">{lead.area}</div>
                            </div>
                            <span className="rounded-md bg-[#09090B] px-2 py-0.5 text-xs font-bold text-white">{lead.score}</span>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium">
                            <span className={lead.websiteStatus === 'Active Website' ? 'text-emerald-600' : 'text-orange-600'}>{lead.websiteStatus}</span>
                            <span className="text-zinc-600">{lead.rating || '-'}★ ({lead.reviews})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeLead && (
                    <div className="space-y-5 lg:col-span-7">
                      <div className="rounded-xl border border-[#E4E4E7] bg-white p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h2 className="text-2xl font-bold">{activeLead.name}</h2>
                            <p className="mt-1 text-sm text-zinc-600">{activeLead.area}</p>
                            {activeLead.phone && <p className="mt-1 text-xs font-medium text-zinc-500">{activeLead.phone}</p>}
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => saveLeadToCrm(activeLead)} className="rounded-lg border border-[#E4E4E7] px-3.5 py-2 text-xs font-semibold hover:bg-zinc-50">
                              {crmLeads.some((c) => c.id === activeLead.id) ? 'Saved ✓' : 'Save to CRM'}
                            </button>
                            <button onClick={() => { setToolTab('audit'); runLiveAudit(activeLead.existingUrl || ''); }} className="rounded-lg bg-[#09090B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]">
                              Run Audit
                            </button>
                          </div>
                        </div>
                        <p className="mt-4 rounded-lg bg-[#F4F4F5] p-3.5 text-sm text-zinc-700">{activeLead.reason}</p>
                      </div>

                      <div className="rounded-xl border border-[#E4E4E7] bg-white p-6">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">WhatsApp Outreach Pitch</span>
                          <div className="flex rounded-lg border border-[#E4E4E7] p-0.5 text-xs">
                            <button onClick={() => setPitchLang('english')} className={`rounded px-2.5 py-1 ${pitchLang === 'english' ? 'bg-[#09090B] text-white' : 'text-zinc-600'}`}>English</button>
                            <button onClick={() => setPitchLang('hinglish')} className={`rounded px-2.5 py-1 ${pitchLang === 'hinglish' ? 'bg-[#09090B] text-white' : 'text-zinc-600'}`}>Hinglish</button>
                          </div>
                        </div>
                        <div className="mt-3 whitespace-pre-line rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-4 text-sm text-zinc-800">{whatsappMessage}</div>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <a href={`https://wa.me/${(activeLead.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noreferrer" onClick={() => saveLeadToCrm({ ...activeLead, stage: 'Pitch Sent' })} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                            <MessageSquare className="h-4 w-4" />
                            Send on WhatsApp
                          </a>
                          <button onClick={handleCopyPitch} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-4 py-2.5 text-sm font-semibold hover:bg-zinc-50">
                            {copiedPitch ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                            {copiedPitch ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {toolTab === 'audit' && (
            <div className="mx-auto max-w-4xl rounded-xl border border-[#E4E4E7] bg-white p-6">
              <h2 className="text-xl font-bold">Live Website Gap Audit</h2>
              <form onSubmit={(e) => { e.preventDefault(); runLiveAudit(); }} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input type="text" value={auditUrl} onChange={(e) => setAuditUrl(e.target.value)} placeholder="Enter URL (or leave blank to audit missing site)" className="flex-1 rounded-lg border border-[#E4E4E7] px-4 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none" />
                <button type="submit" disabled={auditLoading} className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                  {auditLoading ? 'Auditing...' : 'Run Audit'}
                </button>
              </form>
              {auditResult && (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-5">
                    <div>
                      <div className="text-xs font-semibold text-zinc-500">{auditResult.checkedUrl}</div>
                      <div className="mt-1 text-lg font-bold">{auditResult.grade}</div>
                      <p className="mt-1 text-sm text-zinc-600">{auditResult.summary}</p>
                    </div>
                    <div className="text-3xl font-bold text-[#2563EB]">{auditResult.score}/100</div>
                  </div>
                  <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4E7] px-4 py-2 text-xs font-semibold hover:bg-zinc-50">
                    <Printer className="h-4 w-4" /> Print / Save PDF
                  </button>
                </div>
              )}
            </div>
          )}

          {toolTab === 'crm' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Saved CRM Pipeline</h2>
                <button onClick={exportCsv} disabled={!crmLeads.length} className="inline-flex items-center gap-2 rounded-lg bg-[#09090B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-50">
                  <Download className="h-4 w-4" /> Export CSV ({crmLeads.length})
                </button>
              </div>
              {crmLeads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-white p-10 text-center text-sm text-zinc-500">
                  No saved leads yet. Run a live search and click &quot;Save to CRM&quot;.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#E4E4E7] bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E4E4E7] bg-[#F4F4F5] text-xs font-semibold uppercase text-zinc-600">
                      <tr>
                        <th className="px-4 py-3">Business</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Score</th>
                        <th className="px-4 py-3">Stage</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7]">
                      {crmLeads.map((l) => (
                        <tr key={l.id}>
                          <td className="px-4 py-3">
                            <div className="font-semibold">{l.name}</div>
                            <div className="text-xs text-zinc-500">{l.phone || 'No phone'}</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-orange-600">{l.websiteStatus}</td>
                          <td className="px-4 py-3 font-bold text-[#2563EB]">{l.score}/100</td>
                          <td className="px-4 py-3">
                            <select value={l.stage || 'New'} onChange={(e) => updateLeadStage(l.id, e.target.value)} className="rounded border border-[#E4E4E7] bg-white px-2 py-1 text-xs">
                              {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => removeLead(l.id)} className="rounded p-1 text-zinc-400 hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
