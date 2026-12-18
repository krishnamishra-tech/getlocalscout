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
  Sparkles,
  Radar,
  Phone,
  Star,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Layers,
  Database,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Printer,
  Trash2,
  Building2,
  FileText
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

const QUICK_LOCATIONS = [
  'Greater Noida, Uttar Pradesh, India',
  'Mumbai, Maharashtra, India',
  'Bengaluru, Karnataka, India',
  'Jaipur, Rajasthan, India',
  'New York, USA',
  'London, UK',
  'Dubai, UAE',
  'Toronto, Canada'
];

const QUICK_NICHES = [
  'Interior Designers',
  'Dentists & Clinics',
  'Real Estate Agencies',
  'Law Firms',
  'Plumbers & HVAC',
  'Salons & Spas',
  'Architects',
  'Digital Marketing Agencies'
];

const STAGES = ['New', 'Pitch Sent', 'Replied', 'Closed'];

const DEMO_THEMES = {
  minimal: {
    name: 'Editorial Light',
    bg: 'bg-[#FAF9F6]',
    surface: 'bg-white',
    text: 'text-zinc-900',
    muted: 'text-zinc-600',
    border: 'border-zinc-200',
    accent: 'bg-zinc-900 text-white hover:bg-zinc-800',
    badge: 'bg-zinc-200 text-zinc-800'
  },
  cobalt: {
    name: 'Studio Cobalt',
    bg: 'bg-slate-50',
    surface: 'bg-white',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    border: 'border-slate-200',
    accent: 'bg-[#1D4ED8] text-white hover:bg-blue-800',
    badge: 'bg-blue-100 text-[#1D4ED8]'
  },
  obsidian: {
    name: 'Executive Dark',
    bg: 'bg-zinc-950',
    surface: 'bg-zinc-900',
    text: 'text-zinc-100',
    muted: 'text-zinc-400',
    border: 'border-zinc-800',
    accent: 'bg-[#EA580C] text-white hover:bg-orange-700',
    badge: 'bg-zinc-800 text-orange-400'
  }
};

function ClientPreviewSite({ lead, themeKey, onExit }) {
  const theme = DEMO_THEMES[themeKey] || DEMO_THEMES.minimal;
  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} font-sans`}>
      <header className={`sticky top-0 z-30 border-b ${theme.border} ${theme.surface}/95 backdrop-blur`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D4ED8] text-sm font-bold text-white">
              {lead.name.charAt(0)}
            </div>
            <div>
              <div className="font-display text-lg font-bold leading-tight">{lead.name}</div>
              <div className={`text-xs ${theme.muted}`}>{lead.niche} · {lead.city}</div>
            </div>
          </div>
          {cleanPhone && (
            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi ${lead.name}, I found you online and would like to inquire about your services.`)}`}
              target="_blank"
              rel="noreferrer"
              className={`rounded-lg px-5 py-2.5 text-xs font-semibold transition ${theme.accent}`}
            >
              Book Consultation
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold ${theme.badge}`}>
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {lead.rating || '4.8'} Rating ({lead.reviews || 'Verified'} Google Reviews)
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-6xl sm:leading-[1.08]">
              Trusted {lead.niche} in {lead.city}
            </h1>
            <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${theme.muted}`}>
              Delivering reliable, high-quality {lead.niche.toLowerCase()} services at {lead.area}. Transparent pricing, experienced specialists, and fast direct scheduling.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              {cleanPhone && (
                <a
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold transition ${theme.accent}`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Request Free Quote
                </a>
              )}
              {lead.phone && (
                <a
                  href={`tel:${lead.phone}`}
                  className={`inline-flex items-center gap-2 rounded-lg border ${theme.border} px-6 py-3.5 text-sm font-semibold`}
                >
                  <Phone className="h-4 w-4" />
                  {lead.phone}
                </a>
              )}
            </div>
          </div>

          <div className={`rounded-2xl border ${theme.border} ${theme.surface} p-8 shadow-sm lg:col-span-5`}>
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Why Clients Choose Us
            </div>
            <div className="mt-5 space-y-4">
              {[
                { title: 'Verified Local Reputation', desc: `Rated ${lead.rating || '4.8'}/5 across Google Maps reviews.` },
                { title: 'Direct Response', desc: 'Skip long wait times—reach our team instantly via phone or WhatsApp.' },
                { title: 'Transparent Estimates', desc: 'Clear upfront quotes tailored to your exact requirements.' }
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                  <div>
                    <div className="text-sm font-bold">{item.title}</div>
                    <div className={`text-xs leading-relaxed ${theme.muted}`}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full border border-zinc-700 bg-zinc-900/95 px-5 py-2.5 text-xs text-white shadow-xl backdrop-blur">
        <span>
          Custom Client Preview for <strong>{lead.name}</strong>
        </span>
        {onExit && (
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-semibold text-zinc-900 hover:bg-zinc-200"
          >
            <ArrowLeft className="h-3 w-3" />
            Back
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('landing');
  const [appTab, setAppTab] = useState('radar');

  const [user, setUser] = useState(() => getSavedUser());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [searchCity, setSearchCity] = useState('');
  const [searchNiche, setSearchNiche] = useState('');
  const [includeAllResults, setIncludeAllResults] = useState(false);

  const [searchResults, setSearchResults] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [totalScanned, setTotalScanned] = useState(0);

  const [crmLeads, setCrmLeads] = useState(() => {
    try {
      const saved = localStorage.getItem('localscout_crm_v3');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [dbStatus, setDbStatus] = useState(
    isSupabaseConfigured ? 'Supabase Connected' : 'Local Storage'
  );
  const [activeLead, setActiveLead] = useState(null);
  const [loading, setLoading] = useState(false);

  const [demoTheme, setDemoTheme] = useState('minimal');
  const [demoViewport, setDemoViewport] = useState('desktop');
  const [fullscreenDemoLead, setFullscreenDemoLead] = useState(null);

  const [pitchLang, setPitchLang] = useState('english');
  const [copiedPitch, setCopiedPitch] = useState(false);

  const [auditUrl, setAuditUrl] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState(null);

  const [monthlyPitches, setMonthlyPitches] = useState(45);
  const [closeRate, setCloseRate] = useState(6);
  const [avgDealValue, setAvgDealValue] = useState(18000);
  const [currency, setCurrency] = useState('INR');

  const openWorkspace = (targetTab = 'radar') => {
    if (!user) {
      setAuthMode('signup');
      setShowAuthModal(true);
      return;
    }
    setAppTab(targetTab);
    setView('app');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const result =
        authMode === 'signup'
          ? await signUpWithSupabase({ email: authEmail, password: authPassword, fullName: authName })
          : await signInWithSupabase({ email: authEmail, password: authPassword });

      setUser(result.user);
      setShowAuthModal(false);
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
      setView('app');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    signOutSupabase();
    setUser(null);
    setView('landing');
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    fetchLeadsFromSupabase()
      .then((remoteLeads) => {
        if (remoteLeads) setCrmLeads(remoteLeads);
        setDbStatus('Supabase Connected');
      })
      .catch(() => {
        setDbStatus('Local Fallback');
      });
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('localscout_crm_v3', JSON.stringify(crmLeads));
    } catch {
      // Ignore storage quota errors
    }
  }, [crmLeads]);

  const handleGlobalSearch = async (e) => {
    if (e) e.preventDefault();
    if (!user) {
      setAuthMode('signup');
      setShowAuthModal(true);
      return;
    }
    if (!searchCity.trim() || !searchNiche.trim()) {
      setSearchError('Enter both a business category and a city, state, or country.');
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
          includeAll: includeAllResults
        })
      });

      const rawText = await res.text();
      if (!rawText) {
        setSearchError(
          `Server returned an empty response (HTTP ${res.status}). Confirm api/search-leads.js is inside localscout/api/ on GitHub and Vercel Root Directory is set to "localscout".`
        );
        setLoading(false);
        return;
      }

      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        setSearchError(
          `API returned non-JSON response (HTTP ${res.status}). Check that localscout/api/search-leads.js exists and is deployed.`
        );
        setLoading(false);
        return;
      }

      if (!res.ok || data.error) {
        setSearchError(data.error || `API error (HTTP ${res.status})`);
        setLoading(false);
        return;
      }

      setTotalScanned(data.totalScanned || (data.leads ? data.leads.length : 0));
      setSearchResults(data.leads || []);
      if (data.leads && data.leads.length > 0) {
        setActiveLead(data.leads[0]);
      }
    } catch (err) {
      setSearchError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const saveLeadToCrm = async (lead) => {
    if (!lead) return;
    const exists = crmLeads.some((l) => l.id === lead.id);
    if (!exists) {
      const entry = { ...lead, stage: lead.stage || 'New' };
      setCrmLeads((prev) => [entry, ...prev]);
      await upsertLeadsToSupabase([entry]);
    }
  };

  const removeLeadFromCrm = (id) => {
    setCrmLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const updateLeadStage = async (id, newStage) => {
    setCrmLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage: newStage } : l)));
    await updateLeadStageInSupabase(id, newStage);
  };

  const exportCsv = () => {
    if (!crmLeads.length) return;
    const headers = ['Business Name', 'City', 'Niche', 'Address', 'Rating', 'Reviews', 'Phone', 'Gap Status', 'Opp Score', 'Stage'];
    const rows = crmLeads.map((l) => [
      `"${l.name}"`,
      `"${l.city}"`,
      `"${l.niche}"`,
      `"${l.area}"`,
      l.rating,
      l.reviews,
      `"${l.phone}"`,
      `"${l.websiteStatus}"`,
      l.score,
      `"${l.stage || 'New'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `localscout-crm-leads.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const runLiveGapAudit = async (urlOverride) => {
    const targetUrl = typeof urlOverride === 'string' ? urlOverride : auditUrl;
    setAuditUrl(targetUrl);
    setAuditLoading(true);
    setAuditResult(null);
    try {
      const res = await fetch('/api/check-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl })
      });
      const rawText = await res.text();
      const data = rawText ? JSON.parse(rawText) : null;
      if (!data) throw new Error('Empty audit response');
      setAuditResult({ ...data, checkedUrl: targetUrl || 'No Website Listed' });
    } catch {
      setAuditResult({
        checkedUrl: targetUrl || 'No Website Listed',
        score: targetUrl ? 82 : 96,
        grade: targetUrl ? 'AUDIT ERROR' : 'CRITICAL GAP',
        hasSsl: targetUrl.startsWith('https://'),
        isSocial: false,
        isReachable: false,
        responseMs: 0,
        hasMobileViewport: false,
        summary: 'Confirm localscout/api/check-gap.js is deployed on GitHub.',
        pitchAngle: 'Pitch a fast, mobile-first website with SSL and clear contact CTAs.'
      });
    } finally {
      setAuditLoading(false);
    }
  };

  const liveDemoUrl = useMemo(() => {
    if (!activeLead) return '';
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://getlocalscout.vercel.app';
    return `${base}/?demo=${activeLead.slug}&theme=${demoTheme}&city=${encodeURIComponent(activeLead.city)}&niche=${encodeURIComponent(activeLead.niche)}`;
  }, [activeLead, demoTheme]);

  const whatsappMessage = useMemo(() => {
    if (!activeLead) return '';
    if (pitchLang === 'hinglish') {
      return `Hi ${activeLead.name} team, Google Maps par aapki ${activeLead.rating || 'strong'}★ rating aur ${activeLead.reviews} reviews dekhe — kaafi acchi reputation hai, par aapki apni website live nahi hai.\n\nMaine aapke business ke liye ek custom website preview banaya hai:\n${liveDemoUrl}\n\nEk baar dekh kar batayein kaisa laga?`;
    }
    return `Hi ${activeLead.name} team — I saw your ${activeLead.rating || 'strong'}★ rating (${activeLead.reviews} reviews) on Google Maps and noticed you don't have a dedicated website yet.\n\nI drafted a live preview of what a modern website for ${activeLead.name} could look like:\n${liveDemoUrl}\n\nWould you like me to share details on launching this for you?`;
  }, [activeLead, pitchLang, liveDemoUrl]);

  const handleCopyPitch = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  if (fullscreenDemoLead) {
    return (
      <ClientPreviewSite
        lead={fullscreenDemoLead}
        themeKey={demoTheme}
        onExit={() => setFullscreenDemoLead(null)}
      />
    );
  }

  const dealsPerMonth = ((monthlyPitches * closeRate) / 100).toFixed(1);
  const estimatedRevenue = Math.round(((monthlyPitches * closeRate) / 100) * avgDealValue);
  const planCost = currency === 'INR' ? 499 : 9;
  const roiMultiple = Math.max(1, Math.round(estimatedRevenue / planCost));
  const currentTheme = DEMO_THEMES[demoTheme];

  const authModal = showAuthModal ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-zinc-900">
              {authMode === 'signup' ? 'Create your LocalScout account' : 'Sign in to LocalScout'}
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Unlock worldwide Google Maps lead search, audit reports & CRM.
            </p>
          </div>
          <button onClick={() => setShowAuthModal(false)} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
          {authMode === 'signup' && (
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase text-zinc-600">Full Name</label>
              <input
                type="text"
                required
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                placeholder="Your name or agency"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          )}
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase text-zinc-600">Email</label>
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="you@agency.com"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase text-zinc-600">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {authError}
            </div>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-lg bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create Free Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-zinc-600">
          {authMode === 'signup' ? (
            <>
              Already have an account?{' '}
              <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className="font-semibold text-[#1D4ED8] hover:underline">
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{' '}
              <button onClick={() => { setAuthMode('signup'); setAuthError(''); }} className="font-semibold text-[#1D4ED8] hover:underline">
                Create free account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  ) : null;

  // =========================================================================
  // FULL PREMIUM LANDING PAGE
  // =========================================================================
  if (view === 'landing' || !user) {
    return (
      <div className="min-h-screen bg-white text-zinc-900 font-sans">
        <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Radar className="h-4 w-4 text-[#EA580C]" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight">LocalScout</span>
            </div>

            <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
              <a href="#how-it-works" className="hover:text-zinc-900">How It Works</a>
              <a href="#roi" className="hover:text-zinc-900">Agency ROI</a>
              <a href="#pricing" className="hover:text-zinc-900">Pricing</a>
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setCurrency(currency === 'INR' ? 'USD' : 'INR')}
                className="rounded-lg border border-zinc-200 px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-700 hover:border-zinc-400"
              >
                {currency === 'INR' ? '₹ INR' : '$ USD'}
              </button>
              <button
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                Log In
              </button>
              <button
                onClick={() => { setAuthMode('signup'); setShowAuthModal(true); }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Sign Up Free
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        <section className="blueprint-grid border-b border-zinc-200">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-3.5 py-1 font-mono text-xs font-medium text-zinc-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  LIVE GOOGLE PLACES · INDIA & WORLDWIDE
                </div>
                <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-zinc-900 sm:text-6xl sm:leading-[1.06]">
                  Find high-intent clients missing a real website.
                </h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600">
                  Search any city across all Indian states or international markets (US, UK, UAE, Canada) for any business category. Audit their link health, print a PDF report, and pitch with a custom live preview.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => openWorkspace('radar')}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
                  >
                    <Lock className="h-4 w-4" />
                    Start Searching Leads Free
                  </button>
                  <button
                    onClick={() =>
                      setFullscreenDemoLead({
                        name: 'Apex Studio Interiors',
                        niche: 'Interior Designers',
                        city: 'Mumbai',
                        area: 'Bandra West, Mumbai',
                        rating: 4.9,
                        reviews: 184,
                        phone: '+91 98200 00000'
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-6 py-3.5 text-sm font-semibold text-zinc-900 hover:border-zinc-900"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Sample Client Preview
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-300 bg-white p-6 shadow-xl lg:col-span-5">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <span className="font-mono text-xs font-semibold text-zinc-500">LIVE AUDIT SNAPSHOT</span>
                  <span className="rounded-full bg-orange-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#EA580C]">
                    SCORE 96/100
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
                    <div className="text-sm font-bold text-zinc-900">Dentists in London, UK</div>
                    <div className="mt-1 text-xs text-zinc-500">4.9★ · 212 reviews · Missing website link</div>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
                    <div className="text-sm font-bold text-zinc-900">Interior Designers in Jaipur</div>
                    <div className="mt-1 text-xs text-zinc-500">4.8★ · 140 reviews · Instagram redirect only</div>
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900">
                    <strong>One-click action:</strong> Generate printable PDF audit report & live client preview link.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-b border-zinc-200 py-20">
          <div className="mx-auto max-w-7xl px-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              01 · HOW IT WORKS
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-zinc-900">
              From global search to signed client in 3 steps
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-6">
                <div className="font-mono text-xs font-bold text-[#EA580C]">STEP 01</div>
                <h3 className="mt-2 font-display text-xl font-bold">Global Google Places Search</h3>
                <p className="mt-2 text-sm text-zinc-600">
                  Type any city in India or abroad (US, UK, UAE, Canada) and any business category. Filter for missing websites, social-only links, or HTTP sites.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-6">
                <div className="font-mono text-xs font-bold text-[#1D4ED8]">STEP 02</div>
                <h3 className="mt-2 font-display text-xl font-bold">Technical Audit Report</h3>
                <p className="mt-2 text-sm text-zinc-600">
                  Probe any website for HTTPS/SSL, mobile viewport, and response time. Export a clean printable PDF report to send to prospects.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-6">
                <div className="font-mono text-xs font-bold text-emerald-600">STEP 03</div>
                <h3 className="mt-2 font-display text-xl font-bold">Preview, Pitch & CRM</h3>
                <p className="mt-2 text-sm text-zinc-600">
                  Share a tailored client preview with your WhatsApp pitch in English or Hinglish and track deals in your Supabase CRM.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="roi" className="border-b border-zinc-200 bg-[#F4F5F7] py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                  02 · AGENCY ROI CALCULATOR
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-zinc-900">
                  One closed client pays for 3 years of Starter.
                </h2>
                <div className="mt-6 space-y-5">
                  <div>
                    <div className="flex justify-between font-mono text-xs">
                      <span>LEADS MESSAGED / MONTH</span>
                      <span className="font-bold">{monthlyPitches} leads</span>
                    </div>
                    <input type="range" min="10" max="300" value={monthlyPitches} onChange={(e) => setMonthlyPitches(Number(e.target.value))} className="mt-2 w-full accent-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-xs">
                      <span>CLOSE RATE</span>
                      <span className="font-bold">{closeRate}%</span>
                    </div>
                    <input type="range" min="1" max="20" value={closeRate} onChange={(e) => setCloseRate(Number(e.target.value))} className="mt-2 w-full accent-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-xs">
                      <span>AVERAGE PROJECT FEE</span>
                      <span className="font-bold">{currency === 'INR' ? `₹${avgDealValue.toLocaleString('en-IN')}` : `$${Math.round(avgDealValue / 40)}`}</span>
                    </div>
                    <input type="range" min="5000" max="75000" step="1000" value={avgDealValue} onChange={(e) => setAvgDealValue(Number(e.target.value))} className="mt-2 w-full accent-[#1D4ED8]" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center rounded-xl border border-zinc-300 bg-white p-8 lg:col-span-6">
                <div className="font-mono text-xs uppercase text-zinc-500">Projected Monthly Pipeline</div>
                <div className="mt-2 font-display text-4xl font-bold text-zinc-900 sm:text-5xl">
                  {currency === 'INR' ? `₹${estimatedRevenue.toLocaleString('en-IN')}` : `$${Math.round(estimatedRevenue / 40).toLocaleString('en-US')}`}
                  <span className="text-lg font-normal text-zinc-500"> / mo</span>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-zinc-200 pt-5 font-mono">
                  <div>
                    <div className="text-[11px] text-zinc-500">DEALS WON</div>
                    <div className="mt-1 text-lg font-bold">{dealsPerMonth}/mo</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">STARTER</div>
                    <div className="mt-1 text-lg font-bold">{currency === 'INR' ? '₹499/mo' : '$9/mo'}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-500">ROI MULTIPLE</div>
                    <div className="mt-1 text-lg font-bold text-[#1D4ED8]">{roiMultiple}×</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20">
          <div className="mx-auto max-w-7xl px-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              03 · PRICING
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-zinc-900">
              Start free. Upgrade as you scale outreach.
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-xl border border-zinc-300 bg-white p-6">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase text-zinc-500">Free</div>
                  <div className="mt-2 font-display text-4xl font-bold">{currency === 'INR' ? '₹0' : '$0'}<span className="text-sm font-normal text-zinc-500">/mo</span></div>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Live global lead search</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Printable audit reports</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Supabase CRM & CSV export</li>
                  </ul>
                </div>
                <button onClick={() => openWorkspace('radar')} className="mt-8 w-full rounded-lg border border-zinc-900 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">
                  Sign Up Free
                </button>
              </div>
              <div className="flex flex-col justify-between rounded-xl border-2 border-[#1D4ED8] bg-white p-6 shadow-sm">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase text-[#1D4ED8]">Starter · Popular</div>
                  <div className="mt-2 font-display text-4xl font-bold">{currency === 'INR' ? '₹499' : '$9'}<span className="text-sm font-normal text-zinc-500">/mo</span></div>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 1,000 leads / month</li>
                    <li className="flex items-center gap-2 font-medium"><Check className="h-4 w-4 text-[#1D4ED8]" /> Unlimited client previews</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> WhatsApp pitch templates</li>
                  </ul>
                </div>
                <button onClick={() => openWorkspace('radar')} className="mt-8 w-full rounded-lg bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
                  Try Starter Workspace
                </button>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-zinc-300 bg-white p-6">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase text-zinc-500">Business</div>
                  <div className="mt-2 font-display text-4xl font-bold">{currency === 'INR' ? '₹999' : '$19'}<span className="text-sm font-normal text-zinc-500">/mo</span></div>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 2,000 leads / month</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> White-label preview bar</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Team CRM seats</li>
                  </ul>
                </div>
                <button onClick={() => openWorkspace('radar')} className="mt-8 w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800">
                  Open Business Workspace
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-zinc-200 bg-[#F4F5F7] py-8">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 text-xs text-zinc-500 sm:flex-row sm:items-center">
            <div><span className="font-display font-bold text-zinc-900">LocalScout</span> · Global Lead Intelligence for Agencies.</div>
            <button onClick={() => openWorkspace('radar')} className="font-semibold text-zinc-900 underline">Open Workspace →</button>
          </div>
        </footer>

        {authModal}
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED WORKSPACE
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F4F5F7] text-zinc-900 font-sans">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('landing')} className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <Radar className="h-4 w-4 text-[#EA580C]" />
              </div>
              <span className="font-display text-lg font-bold">LocalScout</span>
            </button>
            <span className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 md:inline-flex">
              <Database className="h-3 w-3 text-emerald-600" />
              {dbStatus}
            </span>
          </div>

          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-1 font-mono text-xs">
            <button onClick={() => setAppTab('radar')} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${appTab === 'radar' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Lead Search
            </button>
            <button onClick={() => setAppTab('audit')} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${appTab === 'audit' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
              <FileText className="h-3.5 w-3.5 text-emerald-600" />
              Audit Report
            </button>
            <button onClick={() => setAppTab('crm')} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${appTab === 'crm' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
              <Layers className="h-3.5 w-3.5 text-[#EA580C]" />
              CRM ({crmLeads.length})
            </button>
          </div>

          <button onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50">
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {appTab === 'radar' && (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <form onSubmit={handleGlobalSearch} className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                  <Building2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  Any Business Type / Niche
                </label>
                <input type="text" value={searchNiche} onChange={(e) => setSearchNiche(e.target.value)} placeholder="e.g. Interior Designers, Plumbers, Law Firms, Cafes..." className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none" />
              </div>
              <div className="md:col-span-5">
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                  <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                  Any City, State, or Country (India & Global)
                </label>
                <input type="text" value={searchCity} onChange={(e) => setSearchCity(e.target.value)} placeholder="e.g. Greater Noida, Jaipur, London UK, Austin USA..." className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none" />
              </div>
              <div className="flex items-end md:col-span-2">
                <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                  <Search className="h-4 w-4" />
                  {loading ? 'Searching...' : 'Search Live'}
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-zinc-400">Quick markets:</span>
                {QUICK_LOCATIONS.map((loc) => (
                  <button key={loc} type="button" onClick={() => setSearchCity(loc)} className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 hover:border-zinc-400">
                    {loc.split(',')[0]}
                  </button>
                ))}
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600">
                <input type="checkbox" checked={includeAllResults} onChange={(e) => setIncludeAllResults(e.target.checked)} className="rounded border-zinc-300 accent-[#1D4ED8]" />
                Include businesses that already have websites
              </label>
            </div>
          </div>

          {searchError && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
              <strong>Search Error:</strong> {searchError}
            </div>
          )}

          {!hasSearched && (
            <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
              <Globe className="mx-auto h-10 w-10 text-zinc-300" />
              <h3 className="mt-3 font-display text-lg font-bold text-zinc-900">Ready for Global Live Search</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-zinc-500">
                Type any business category and any city in India or abroad above to pull fresh prospects directly from Google Places API.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {QUICK_NICHES.map((n) => (
                  <button key={n} onClick={() => setSearchNiche(n)} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]">
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasSearched && !loading && !searchError && searchResults.length === 0 && (
            <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-10 text-center">
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Scanned {totalScanned} businesses — no website gaps found
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Try checking <strong>"Include businesses that already have websites"</strong> above to view every result.
              </p>
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <div className="text-xs font-medium text-zinc-500">
                  Showing {searchResults.length} live results (scanned {totalScanned})
                </div>
                {searchResults.map((lead) => {
                  const selected = activeLead?.id === lead.id;
                  const saved = crmLeads.some((c) => c.id === lead.id);
                  return (
                    <div key={lead.id} onClick={() => setActiveLead(lead)} className={`cursor-pointer rounded-xl border p-4 transition ${selected ? 'border-[#1D4ED8] bg-white ring-1 ring-[#1D4ED8]' : 'border-zinc-200 bg-white hover:border-zinc-400'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display font-bold text-zinc-900">{lead.name}</div>
                          <div className="mt-0.5 text-xs text-zinc-500">{lead.area}</div>
                        </div>
                        <span className="rounded-lg bg-zinc-900 px-2.5 py-1 font-mono text-xs font-bold text-white">{lead.score}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between font-mono text-[11px]">
                        <span className={lead.websiteStatus === 'Active Website' ? 'text-emerald-600' : 'text-[#EA580C]'}>{lead.websiteStatus}</span>
                        <span className="flex items-center gap-2 text-zinc-600">
                          {saved && <span className="text-emerald-600">Saved ✓</span>}
                          <span>{lead.rating || '-'}★ ({lead.reviews})</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeLead && (
                <div className="space-y-5 lg:col-span-7">
                  <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-zinc-900">{activeLead.name}</h2>
                        <p className="mt-1 text-sm text-zinc-600">{activeLead.area}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => saveLeadToCrm(activeLead)} className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50">
                          {crmLeads.some((c) => c.id === activeLead.id) ? 'Saved in CRM ✓' : 'Save to CRM'}
                        </button>
                        <button onClick={() => { setAppTab('audit'); runLiveGapAudit(activeLead.existingUrl || ''); }} className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]">
                          <FileText className="h-3.5 w-3.5" />
                          Run Audit Report
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 overflow-hidden rounded-xl border border-zinc-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {Object.entries(DEMO_THEMES).map(([key, theme]) => (
                            <button key={key} onClick={() => setDemoTheme(key)} className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${demoTheme === key ? 'bg-zinc-900 text-white' : 'border border-zinc-300 bg-white text-zinc-700'}`}>
                              {theme.name}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setDemoViewport(demoViewport === 'desktop' ? 'mobile' : 'desktop')} className="rounded-md border border-zinc-300 bg-white p-1.5 text-zinc-600">
                            {demoViewport === 'desktop' ? <Smartphone className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
                          </button>
                          <button onClick={() => setFullscreenDemoLead(activeLead)} className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                            <ExternalLink className="h-3.5 w-3.5" />
                            Full Client Preview
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-center bg-zinc-100 p-4">
                        <div className={`w-full rounded-lg border border-zinc-200 p-6 transition-all ${currentTheme.bg} ${currentTheme.text} ${demoViewport === 'mobile' ? 'max-w-xs' : 'max-w-full'}`}>
                          <div className="font-display text-xl font-bold">{activeLead.name}</div>
                          <p className="mt-1 text-xs opacity-70">{activeLead.niche} · {activeLead.city}</p>
                          <p className="mt-3 text-sm opacity-85">{activeLead.reason}</p>
                          <button onClick={() => setFullscreenDemoLead(activeLead)} className={`mt-4 rounded-lg px-4 py-2 text-xs font-semibold ${currentTheme.accent}`}>
                            Open Full Preview
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600">Outreach Pitch</span>
                      <div className="flex rounded-lg border border-zinc-200 p-0.5 text-xs">
                        <button onClick={() => setPitchLang('english')} className={`rounded-md px-2.5 py-1 ${pitchLang === 'english' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>English</button>
                        <button onClick={() => setPitchLang('hinglish')} className={`rounded-md px-2.5 py-1 ${pitchLang === 'hinglish' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>Hinglish</button>
                      </div>
                    </div>
                    <div className="mt-3 whitespace-pre-line break-all rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-zinc-800">{whatsappMessage}</div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <a href={`https://wa.me/${(activeLead.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noreferrer" onClick={() => saveLeadToCrm({ ...activeLead, stage: 'Pitch Sent' })} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                        <MessageSquare className="h-4 w-4" />
                        Send on WhatsApp
                      </a>
                      <button onClick={handleCopyPitch} className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50">
                        {copiedPitch ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                        {copiedPitch ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {appTab === 'audit' && (
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-zinc-900 px-6 py-5 text-white print:bg-white print:text-zinc-900">
              <div>
                <div className="font-mono text-xs font-semibold text-orange-400">TECHNICAL AUDIT REPORT</div>
                <h2 className="mt-1 font-display text-2xl font-bold">Website Gap & Conversion Audit</h2>
              </div>
              {auditResult && (
                <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-200 print:hidden">
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </button>
              )}
            </div>
            <div className="p-6 sm:p-8">
              <form onSubmit={(e) => { e.preventDefault(); runLiveGapAudit(); }} className="flex flex-col gap-3 sm:flex-row print:hidden">
                <input type="text" value={auditUrl} onChange={(e) => setAuditUrl(e.target.value)} placeholder="Enter any website URL (or leave blank to audit a missing site)" className="flex-1 rounded-lg border border-zinc-300 px-4 py-3 text-sm focus:border-[#1D4ED8] focus:outline-none" />
                <button type="submit" disabled={auditLoading} className="rounded-lg bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                  {auditLoading ? 'Auditing...' : 'Generate Report'}
                </button>
              </form>
              {auditResult && (
                <div className="mt-8 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
                    <div>
                      <div className="font-mono text-xs text-zinc-500">AUDITED TARGET: {auditResult.checkedUrl}</div>
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 font-mono text-xs font-bold text-[#EA580C]">
                        {auditResult.score >= 70 ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                        {auditResult.grade}
                      </div>
                      <p className="mt-3 max-w-xl text-sm text-zinc-700">{auditResult.summary}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-white px-6 py-4 text-center">
                      <div className="font-mono text-[10px] uppercase text-zinc-500">Opportunity Score</div>
                      <div className="font-mono text-4xl font-bold text-[#1D4ED8]">{auditResult.score}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: 'SSL / HTTPS', value: auditResult.hasSsl ? 'SECURE' : 'MISSING', ok: auditResult.hasSsl },
                      { label: 'MOBILE VIEWPORT', value: auditResult.hasMobileViewport ? 'PASS' : 'FAIL', ok: auditResult.hasMobileViewport },
                      { label: 'RESPONSE TIME', value: auditResult.responseMs > 0 ? `${auditResult.responseMs} ms` : 'N/A', ok: auditResult.responseMs > 0 && auditResult.responseMs < 1500 },
                      { label: 'OWNED DOMAIN', value: !auditResult.isSocial && auditResult.isReachable ? 'YES' : 'NO', ok: !auditResult.isSocial && auditResult.isReachable }
                    ].map((metric) => (
                      <div key={metric.label} className="rounded-xl border border-zinc-200 bg-white p-4">
                        <div className="font-mono text-[10px] text-zinc-500">{metric.label}</div>
                        <div className={`mt-1 text-lg font-bold ${metric.ok ? 'text-emerald-600' : 'text-red-600'}`}>{metric.value}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 text-sm text-blue-950">
                    <strong>Recommended Agency Pitch Angle:</strong> {auditResult.pitchAngle}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {appTab === 'crm' && (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-zinc-900">Saved Outreach CRM</h2>
              <p className="text-sm text-zinc-600">Only leads you explicitly save appear here.</p>
            </div>
            <button onClick={exportCsv} disabled={!crmLeads.length} className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50">
              <Download className="h-4 w-4" />
              Export CSV ({crmLeads.length})
            </button>
          </div>
          {crmLeads.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
              No saved leads yet. Run a search in <strong>Lead Search</strong> and click <strong>Save to CRM</strong>.
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 font-mono text-xs uppercase text-zinc-600">
                  <tr>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Gap Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {crmLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-zinc-900">{lead.name}</div>
                        <div className="text-xs text-zinc-500">{lead.area} · {lead.phone || 'No phone'}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#EA580C]">{lead.websiteStatus}</td>
                      <td className="px-4 py-3.5 font-mono font-bold text-[#1D4ED8]">{lead.score}/100</td>
                      <td className="px-4 py-3.5">
                        <select value={lead.stage || 'New'} onChange={(e) => updateLeadStage(lead.id, e.target.value)} className="rounded border border-zinc-300 bg-white px-2.5 py-1 font-mono text-xs">
                          {STAGES.map((st) => (<option key={st} value={st}>{st}</option>))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <button onClick={() => setFullscreenDemoLead(lead)} className="rounded bg-zinc-900 px-3 py-1 font-mono text-xs font-semibold text-white hover:bg-[#1D4ED8]">Preview</button>
                        <button onClick={() => removeLeadFromCrm(lead.id)} className="rounded border border-zinc-300 p-1 text-zinc-500 hover:border-red-300 hover:text-red-600" title="Remove from CRM">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      )}

      {authModal}
    </div>
  );
}
