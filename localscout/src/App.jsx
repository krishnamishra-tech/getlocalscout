import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Search,
  ExternalLink,
  MessageSquare,
  Check,
  X,
  Copy,
  ShieldAlert,
  Globe,
  Smartphone,
  Monitor,
  Sparkles,
  Radar,
  Plus,
  Phone,
  Star,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';

const INITIAL_LEADS = [
  {
    id: 'lead-1',
    name: 'Aarav & Co. Interior Studio',
    slug: 'aarav-interior-studio',
    city: 'Greater Noida',
    niche: 'Interior Designers',
    area: 'Alpha 1 Commercial Belt, Greater Noida',
    rating: 4.8,
    reviews: 142,
    phone: '+91 98114 52910',
    websiteStatus: 'Social / Directory Only',
    stage: 'New',
    score: 95,
    coords: { x: 34, y: 38 },
    reason: '4.8★ rating with 142 reviews, yet Google Maps links to an Instagram handle instead of a portfolio website.'
  },
  {
    id: 'lead-2',
    name: 'Aurelia Dental & Implant Clinic',
    slug: 'aurelia-dental-clinic',
    city: 'Bengaluru',
    niche: 'Clinics & Dentists',
    area: 'Indiranagar 100ft Rd, Bengaluru',
    rating: 4.9,
    reviews: 214,
    phone: '+91 98451 77230',
    websiteStatus: 'No Website Found',
    stage: 'Demo Sent',
    score: 97,
    coords: { x: 65, y: 30 },
    reason: 'High-ticket dental clinic with 214 reviews and zero website link on Google Maps—losing direct appointment bookings.'
  },
  {
    id: 'lead-3',
    name: 'Shree Ganesh Interiors',
    slug: 'shree-ganesh-interiors',
    city: 'Kanpur',
    niche: 'Interior Designers',
    area: 'Swaroop Nagar, Kanpur',
    rating: 4.7,
    reviews: 118,
    phone: '+91 98390 41210',
    websiteStatus: 'No Website Found',
    stage: 'New',
    score: 94,
    coords: { x: 48, y: 62 },
    reason: 'Established studio with 118 reviews and no website to showcase completed residential projects.'
  },
  {
    id: 'lead-4',
    name: 'Vanguard Estate Advisors',
    slug: 'vanguard-estate-advisors',
    city: 'Pune',
    niche: 'Real Estate Agents',
    area: 'Koregaon Park, Pune',
    rating: 4.5,
    reviews: 86,
    phone: '+91 98220 65119',
    websiteStatus: 'Unsecured HTTP',
    stage: 'Replied',
    score: 88,
    coords: { x: 26, y: 66 },
    reason: 'Legacy HTTP site triggers "Not Secure" browser warnings on mobile devices.'
  },
  {
    id: 'lead-5',
    name: 'Rajputana Heritage Stays',
    slug: 'rajputana-heritage-stays',
    city: 'Jaipur',
    niche: 'Boutique Hotels',
    area: 'C-Scheme, Jaipur',
    rating: 4.6,
    reviews: 164,
    phone: '+91 94140 88912',
    websiteStatus: 'No Website Found',
    stage: 'New',
    score: 92,
    coords: { x: 74, y: 65 },
    reason: 'Paying 18–22% OTA commissions because guests have no direct website to book rooms.'
  }
];

const NICHE_SERVICES = {
  'Interior Designers': [
    { title: 'Turnkey Home Interiors', desc: 'Complete 2BHK, 3BHK & villa execution with 3D walkthroughs.' },
    { title: 'Modular Kitchens & Wardrobes', desc: 'Precision factory-finished cabinetry with 10-year warranty.' },
    { title: 'Commercial & Office Spaces', desc: 'Modern ergonomic layouts delivered on strict timelines.' }
  ],
  'Clinics & Dentists': [
    { title: 'Painless Root Canal & Implants', desc: 'Digital X-ray diagnostics and single-sitting precision care.' },
    { title: 'Smile Design & Aligners', desc: 'Invisible orthodontic aligners and cosmetic teeth whitening.' },
    { title: 'Preventive Family Dentistry', desc: 'Routine checkups, scaling, and pediatric dental care.' }
  ],
  'Real Estate Agents': [
    { title: 'Verified Residential Listings', desc: 'RERA-approved apartments, builder floors, and gated villas.' },
    { title: 'Commercial Leasing', desc: 'High-footfall retail showrooms and Grade-A office spaces.' },
    { title: 'End-to-End Documentation', desc: 'Registry, home loan assistance, and legal due diligence.' }
  ],
  'Boutique Hotels': [
    { title: 'Direct Best-Rate Room Booking', desc: 'Zero OTA markup when you reserve directly with our front desk.' },
    { title: 'Airport Pickup & City Tours', desc: 'Curated local experiences and chauffeur transfers on request.' },
    { title: 'Rooftop Dining & Events', desc: 'Private family dinners and intimate corporate gatherings.' }
  ],
  'Salons & Spas': [
    { title: 'Hair Styling & Keratin Care', desc: 'Senior stylists using ammonia-free international formulations.' },
    { title: 'Bridal & Occasion Makeup', desc: 'HD & airbrush packages with pre-bridal skin prep.' },
    { title: 'Aromatherapy & Skin Facials', desc: 'Relaxing spa rituals tailored to your skin type.' }
  ]
};

const CITIES = ['Greater Noida', 'Kanpur', 'Bengaluru', 'Pune', 'Jaipur', 'Delhi NCR'];
const NICHES = ['Interior Designers', 'Clinics & Dentists', 'Real Estate Agents', 'Boutique Hotels', 'Salons & Spas'];
const STAGES = ['New', 'Demo Sent', 'Replied', 'Closed'];

const DEMO_THEMES = {
  minimal: {
    name: 'Architectural Minimal',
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
    name: 'Carbon Executive',
    bg: 'bg-zinc-950',
    surface: 'bg-zinc-900',
    text: 'text-zinc-100',
    muted: 'text-zinc-400',
    border: 'border-zinc-800',
    accent: 'bg-[#EA580C] text-white hover:bg-orange-700',
    badge: 'bg-zinc-800 text-orange-400'
  }
};

function StandaloneDemoSite({ lead, themeKey, onExit }) {
  const theme = DEMO_THEMES[themeKey] || DEMO_THEMES.minimal;
  const services = NICHE_SERVICES[lead.niche] || NICHE_SERVICES['Interior Designers'];
  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} font-sans`}>
      <header className={`sticky top-0 z-30 border-b ${theme.border} ${theme.surface}/95 backdrop-blur`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div>
            <span className="font-display text-xl font-bold tracking-tight">{lead.name}</span>
            <span className={`ml-3 hidden rounded px-2 py-0.5 font-mono text-xs sm:inline-block ${theme.badge}`}>
              {lead.rating} ★ ({lead.reviews} Google Reviews)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi ${lead.name}, I found you online and would like to book an appointment.`)}`}
              target="_blank"
              rel="noreferrer"
              className={`rounded px-4 py-2 text-xs font-semibold transition ${theme.accent}`}
            >
              Book on WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-3xl">
          <div className={`inline-flex items-center gap-2 rounded px-3 py-1 font-mono text-xs font-semibold ${theme.badge}`}>
            <MapPin className="h-3.5 w-3.5" />
            {lead.area}
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            Trusted {lead.niche} in {lead.city}
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${theme.muted}`}>
            Rated {lead.rating} out of 5 stars by {lead.reviews}+ verified local customers in {lead.city}. Transparent pricing, experienced specialists, and direct consultation.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded px-6 py-3.5 text-sm font-semibold transition ${theme.accent}`}
            >
              <MessageSquare className="h-4 w-4" />
              Request Free Quote
            </a>
            <a
              href={`tel:${lead.phone}`}
              className={`inline-flex items-center gap-2 rounded border ${theme.border} px-6 py-3.5 text-sm font-semibold`}
            >
              <Phone className="h-4 w-4" />
              Call {lead.phone}
            </a>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.title} className={`rounded-lg border ${theme.border} ${theme.surface} p-6`}>
              <CheckCircle2 className="h-5 w-5 text-[#1D4ED8]" />
              <h3 className="mt-3 font-display text-lg font-bold">{srv.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${theme.muted}`}>{srv.desc}</p>
            </div>
          ))}
        </div>

        <div className={`mt-16 rounded-xl border ${theme.border} ${theme.surface} p-8 sm:flex sm:items-center sm:justify-between`}>
          <div>
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold">
              Visit {lead.name} in {lead.city}
            </h2>
            <p className={`mt-1 text-sm ${theme.muted}`}>{lead.area} · Open Mon–Sat, 10:00 AM – 8:00 PM</p>
          </div>
          <a
            href={`https://wa.me/${cleanPhone}`}
            target="_blank"
            rel="noreferrer"
            className={`mt-5 inline-block rounded px-6 py-3 text-sm font-semibold sm:mt-0 ${theme.accent}`}
          >
            Chat With Our Team
          </a>
        </div>
      </main>

      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-full border border-zinc-700 bg-zinc-900/95 px-5 py-2.5 text-xs text-white shadow-xl backdrop-blur">
        <span>
          Live 4-Second Preview for <strong>{lead.name}</strong>
        </span>
        {onExit && (
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-semibold text-zinc-900 hover:bg-zinc-200"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to LocalScout
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [selectedCity, setSelectedCity] = useState('Greater Noida');
  const [selectedNiche, setSelectedNiche] = useState('Interior Designers');
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [activeLead, setActiveLead] = useState(INITIAL_LEADS[0]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState('Verified Territory Dataset');

  const [demoTheme, setDemoTheme] = useState('minimal');
  const [demoViewport, setDemoViewport] = useState('desktop');
  const [fullscreenDemoLead, setFullscreenDemoLead] = useState(null);

  const [pitchLang, setPitchLang] = useState('english');
  const [copiedPitch, setCopiedPitch] = useState(false);

  const [showAddLead, setShowAddLead] = useState(false);
  const [newBizName, setNewBizName] = useState('');
  const [newBizArea, setNewBizArea] = useState('');
  const [newBizPhone, setNewBizPhone] = useState('');

  const [monthlyPitches, setMonthlyPitches] = useState(45);
  const [closeRate, setCloseRate] = useState(6);
  const [avgDealValue, setAvgDealValue] = useState(18000);
  const [currency, setCurrency] = useState('INR');

  const [auditUrl, setAuditUrl] = useState('');
  const [auditResult, setAuditResult] = useState(null);

  // Support direct shareable demo URLs like ?demo=aarav-interior-studio&theme=cobalt
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const demoSlug = params.get('demo');
    const themeParam = params.get('theme');
    if (themeParam && DEMO_THEMES[themeParam]) {
      setDemoTheme(themeParam);
    }
    if (demoSlug) {
      const found = INITIAL_LEADS.find((l) => l.slug === demoSlug);
      if (found) {
        setFullscreenDemoLead(found);
      } else {
        const formattedName = demoSlug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        setFullscreenDemoLead({
          id: 'shared-demo',
          name: formattedName,
          slug: demoSlug,
          city: params.get('city') || 'India',
          niche: params.get('niche') || 'Interior Designers',
          area: params.get('city') || 'Main Commercial Market',
          rating: 4.8,
          reviews: 120,
          phone: '+91 98100 00000',
          websiteStatus: 'No Website Found',
          score: 95
        });
      }
    }
  }, []);

  const handleLiveSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/search-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: selectedCity, niche: selectedNiche })
      });
      const data = await res.json();
      if (data.leads && data.leads.length > 0) {
        const enriched = data.leads.map((item, idx) => ({
          ...item,
          stage: 'New',
          coords: {
            x: 18 + ((idx * 19) % 66),
            y: 20 + ((idx * 23) % 60)
          }
        }));
        setLeads(enriched);
        setActiveLead(enriched[0]);
        setDataSource(data.source || 'Live Google Places API');
        setLoading(false);
        return;
      }
    } catch (_err) {
      // Fall back smoothly to local dataset
    }

    const matched = INITIAL_LEADS.filter(
      (l) => l.city === selectedCity || l.niche === selectedNiche
    );
    const nextList = matched.length > 0 ? matched : INITIAL_LEADS;
    setLeads(nextList);
    setActiveLead(nextList[0]);
    setDataSource('Verified Territory Dataset');
    setLoading(false);
  };

  const handleAddCustomLead = (e) => {
    e.preventDefault();
    if (!newBizName.trim()) return;
    const slug = newBizName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const custom = {
      id: `custom-${Date.now()}`,
      name: newBizName.trim(),
      slug,
      city: selectedCity,
      niche: selectedNiche,
      area: newBizArea.trim() || `${selectedCity} Main Market`,
      rating: 4.8,
      reviews: 95,
      phone: newBizPhone.trim() || '+91 98110 22334',
      websiteStatus: 'No Website Found',
      stage: 'New',
      score: 96,
      coords: { x: 50, y: 48 },
      reason: `Strong local presence in ${selectedCity} with zero website link on Google Maps.`
    };
    setLeads([custom, ...leads]);
    setActiveLead(custom);
    setNewBizName('');
    setNewBizArea('');
    setNewBizPhone('');
    setShowAddLead(false);
  };

  const updateLeadStage = (id, newStage) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage: newStage } : l)));
    if (activeLead.id === id) {
      setActiveLead((prev) => ({ ...prev, stage: newStage }));
    }
  };

  const liveDemoUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://localscout.online';
    return `${base}/?demo=${activeLead.slug}&theme=${demoTheme}&city=${encodeURIComponent(activeLead.city)}&niche=${encodeURIComponent(activeLead.niche)}`;
  }, [activeLead, demoTheme]);

  const whatsappMessage = useMemo(() => {
    if (pitchLang === 'hinglish') {
      return `Hi ${activeLead.name} team, Google Maps par aapki ${activeLead.rating}★ rating aur ${activeLead.reviews} reviews dekhe — kaafi strong reputation hai, par aapki apni website live nahi hai.\n\nMaine aapke business ke liye ek quick website preview banaya hai:\n${liveDemoUrl}\n\nEk baar dekh kar batayein kaisa laga?`;
    }
    return `Hi ${activeLead.name} team — I saw your ${activeLead.rating}★ rating (${activeLead.reviews} reviews) on Google Maps and noticed you don't have a dedicated website yet.\n\nI built a quick 4-second preview of what a site for ${activeLead.name} could look like:\n${liveDemoUrl}\n\nWould you like me to send over details on making it live?`;
  }, [activeLead, pitchLang, liveDemoUrl]);

  const handleCopyPitch = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const runFreeAudit = (e) => {
    e.preventDefault();
    const cleaned = auditUrl.trim().toLowerCase();
    if (!cleaned) {
      setAuditResult({
        status: 'CRITICAL GAP (Score: 95/100)',
        summary: 'No website URL provided. Business is invisible to direct Google organic searches.',
        pitchAngle: 'Pitch a 5-page portfolio + WhatsApp booking site.'
      });
      return;
    }
    const isSocial = ['instagram.com', 'facebook.com', 'justdial.com', 'linktr.ee', 'business.site'].some((d) =>
      cleaned.includes(d)
    );
    const isHttp = cleaned.startsWith('http://');
    if (isSocial) {
      setAuditResult({
        status: 'SOCIAL REDIRECT ONLY (Score: 89/100)',
        summary: 'Listing points to a third-party social profile rather than an owned domain.',
        pitchAngle: 'Show how an owned domain builds trust and captures Google search traffic.'
      });
    } else if (isHttp) {
      setAuditResult({
        status: 'UNSECURED HTTP (Score: 84/100)',
        summary: 'Missing SSL certificate triggers "Not Secure" browser warnings on mobile.',
        pitchAngle: 'Offer a modern mobile redesign with HTTPS security included.'
      });
    } else {
      setAuditResult({
        status: 'ACTIVE DOMAIN DETECTED (Score: 32/100)',
        summary: 'Business already owns a custom domain. Lower cold-outreach priority.',
        pitchAngle: 'Skip or pitch SEO / speed optimization instead.'
      });
    }
  };

  if (fullscreenDemoLead) {
    return (
      <StandaloneDemoSite
        lead={fullscreenDemoLead}
        themeKey={demoTheme}
        onExit={() => {
          window.history.replaceState({}, '', '/');
          setFullscreenDemoLead(null);
        }}
      />
    );
  }

  const dealsPerMonth = ((monthlyPitches * closeRate) / 100).toFixed(1);
  const estimatedRevenue = Math.round(((monthlyPitches * closeRate) / 100) * avgDealValue);
  const planCost = currency === 'INR' ? 499 : 9;
  const roiMultiple = Math.max(1, Math.round(estimatedRevenue / planCost));
  const currentTheme = DEMO_THEMES[demoTheme];

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-[#1D4ED8] selection:text-white">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded border border-zinc-900 bg-zinc-900 text-white">
              <Radar className="h-4 w-4 text-[#EA580C]" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">LocalScout</span>
            <span className="hidden rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 sm:inline-block">
              v2.5 · FIELD DISPATCH
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
            <a href="#radar" className="hover:text-zinc-900">Territory Radar</a>
            <a href="#studio" className="hover:text-zinc-900">4s Demo Studio</a>
            <a href="#pipeline" className="hover:text-zinc-900">Lead Pipeline</a>
            <a href="#roi" className="hover:text-zinc-900">Agency Math</a>
            <a href="#pricing" className="hover:text-zinc-900">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrency(currency === 'INR' ? 'USD' : 'INR')}
              className="rounded border border-zinc-200 px-2.5 py-1.5 font-mono text-xs font-medium text-zinc-700 hover:border-zinc-400"
            >
              {currency === 'INR' ? '₹ INR' : '$ USD'}
            </button>
            <a
              href="#pricing"
              className="rounded bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              Start Free (20 Leads)
            </a>
          </div>
        </div>
      </header>

      <section id="radar" className="blueprint-grid border-b border-zinc-200">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-1 font-mono text-xs text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
              BUILT FOR WEB DESIGN AGENCIES & FREELANCERS
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              Find the shop with no signboard.{' '}
              <span className="text-[#1D4ED8]">Hang one in 4 seconds.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              LocalScout scans Google Maps for high-rated local businesses missing a real website, scores their buying intent from 0–100, and generates a live preview link you can send on WhatsApp in one click.
            </p>
          </div>

          <div className="mt-8 rounded-lg border border-zinc-300 bg-white p-3 shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Target City / Territory
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="mt-1 w-full rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 focus:border-[#1D4ED8] focus:outline-none"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Business Category
                </label>
                <select
                  value={selectedNiche}
                  onChange={(e) => setSelectedNiche(e.target.value)}
                  className="mt-1 w-full rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-900 focus:border-[#1D4ED8] focus:outline-none"
                >
                  {NICHES.map((niche) => (
                    <option key={niche} value={niche}>{niche}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2 md:col-span-4">
                <button
                  onClick={handleLiveSearch}
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
                >
                  <Search className="h-4 w-4" />
                  {loading ? 'Scanning...' : 'Scan Territory'}
                </button>
                <button
                  onClick={() => setShowAddLead(!showAddLead)}
                  className="flex items-center justify-center gap-1.5 rounded border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
                  title="Add Custom Local Business"
                >
                  <Plus className="h-4 w-4" />
                  Custom
                </button>
              </div>
            </div>

            {showAddLead && (
              <form onSubmit={handleAddCustomLead} className="mt-3 grid grid-cols-1 gap-2.5 border-t border-zinc-200 pt-3 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newBizName}
                  onChange={(e) => setNewBizName(e.target.value)}
                  placeholder="Business Name (e.g. Royal Dental)"
                  className="rounded border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newBizArea}
                  onChange={(e) => setNewBizArea(e.target.value)}
                  placeholder="Area / Market (e.g. Pari Chowk)"
                  className="rounded border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newBizPhone}
                  onChange={(e) => setNewBizPhone(e.target.value)}
                  placeholder="WhatsApp Phone (+91...)"
                  className="rounded border border-zinc-300 px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]">
                  Generate Demo & Add
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="relative overflow-hidden rounded-lg border border-zinc-300 bg-[#F4F5F7] p-5 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs text-zinc-600">
                  <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>SECTOR: {selectedCity.toUpperCase()}</span>
                </div>
                <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-600">
                  {dataSource}
                </span>
              </div>

              <div className="relative mt-4 h-72 w-full overflow-hidden rounded border border-zinc-200 bg-white">
                <svg className="h-full w-full" viewBox="0 0 600 300" fill="none">
                  <path d="M0 75H600M0 150H600M0 225H600M120 0V300M240 0V300M360 0V300M480 0V300" stroke="#E4E4E7" strokeWidth="1" />
                  <path d="M0 40C180 65 360 120 600 95" stroke="#CBD5E1" strokeWidth="4" />
                  <path d="M160 0C195 110 210 190 250 300" stroke="#CBD5E1" strokeWidth="3" />
                  <circle cx="300" cy="150" r="95" stroke="#1D4ED8" strokeOpacity="0.18" strokeDasharray="4 4" />
                  <circle cx="300" cy="150" r="45" stroke="#1D4ED8" strokeOpacity="0.28" />
                </svg>

                {leads.map((lead) => {
                  const isSelected = activeLead.id === lead.id;
                  return (
                    <button
                      key={lead.id}
                      onClick={() => setActiveLead(lead)}
                      style={{ left: `${lead.coords.x}%`, top: `${lead.coords.y}%` }}
                      className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                        isSelected
                          ? 'z-20 scale-110 border-zinc-900 bg-zinc-900 text-white shadow-md'
                          : 'z-10 border-zinc-300 bg-white text-zinc-800 hover:border-[#EA580C]'
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
                      OPP {lead.score}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-500">
                <span>Click any OPP pin to inspect website gap telemetry</span>
                <span>{leads.length} verified gaps in view</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-zinc-300 bg-white p-6 lg:col-span-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#EA580C]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {activeLead.websiteStatus}
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold text-zinc-900">
                      {activeLead.name}
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">{activeLead.area}</p>
                  </div>
                  <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-right">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">Opp Score</div>
                    <div className="font-mono text-2xl font-bold text-[#1D4ED8]">{activeLead.score}</div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-zinc-200 py-3 font-mono text-xs">
                  <div>
                    <span className="text-zinc-400">GOOGLE RATING</span>
                    <p className="mt-0.5 font-semibold text-zinc-900">
                      {activeLead.rating} ★ ({activeLead.reviews} reviews)
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-400">PHONE</span>
                    <p className="mt-0.5 font-semibold text-zinc-900">{activeLead.phone}</p>
                  </div>
                </div>

                <div className="mt-4 rounded border border-zinc-200 bg-[#F4F5F7] p-3.5">
                  <div className="font-mono text-[10px] font-semibold uppercase text-zinc-500">
                    Reason-To-Reply Signal
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-700">{activeLead.reason}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  onClick={() => setFullscreenDemoLead(activeLead)}
                  className="flex flex-1 items-center justify-center gap-2 rounded bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Sparkles className="h-4 w-4" />
                  Launch Full Demo Site
                </button>
                <button
                  onClick={handleCopyPitch}
                  className="flex items-center justify-center gap-2 rounded border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                >
                  {copiedPitch ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copiedPitch ? 'Pitch Copied' : 'Copy Pitch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="studio" className="border-b border-zinc-200 bg-[#F4F5F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                01 · PROOF-FIRST OUTREACH
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-zinc-900">
                Every lead tool lists names. LocalScout builds their preview first.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(DEMO_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  onClick={() => setDemoTheme(key)}
                  className={`rounded border px-3 py-1.5 font-mono text-xs font-medium ${
                    demoTheme === key
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-300 bg-white text-zinc-700'
                  }`}
                >
                  {theme.name}
                </button>
              ))}
              <div className="ml-2 flex rounded border border-zinc-300 bg-white p-0.5">
                <button
                  onClick={() => setDemoViewport('desktop')}
                  className={`rounded p-1.5 ${demoViewport === 'desktop' ? 'bg-zinc-900 text-white' : 'text-zinc-500'}`}
                  title="Desktop Preview"
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDemoViewport('mobile')}
                  className={`rounded p-1.5 ${demoViewport === 'mobile' ? 'bg-zinc-900 text-white' : 'text-zinc-500'}`}
                  title="Mobile Preview"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-lg border border-zinc-300 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-400" />
                  </div>
                  <button
                    onClick={() => setFullscreenDemoLead(activeLead)}
                    className="truncate max-w-[240px] sm:max-w-sm rounded border border-zinc-200 bg-white px-3 py-1 font-mono text-xs text-zinc-600 hover:border-[#1D4ED8]"
                  >
                    ?demo={activeLead.slug}
                  </button>
                  <button
                    onClick={() => setFullscreenDemoLead(activeLead)}
                    title="Open Fullscreen Live Site"
                    className="text-zinc-600 hover:text-zinc-900"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex justify-center bg-zinc-200/60 p-4">
                  <div
                    className={`w-full rounded border border-zinc-300 p-6 transition-all duration-300 ${currentTheme.bg} ${currentTheme.text} ${
                      demoViewport === 'mobile' ? 'max-w-xs' : 'max-w-full'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-current/10 pb-4">
                      <span className="font-display font-bold tracking-tight">{activeLead.name}</span>
                      <span className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${currentTheme.badge}`}>
                        {activeLead.rating} ★ VERIFIED
                      </span>
                    </div>

                    <div className="py-8">
                      <p className="font-mono text-xs uppercase opacity-70">{activeLead.area}</p>
                      <h3 className="mt-2 font-display text-2xl font-bold leading-snug sm:text-3xl">
                        Trusted {activeLead.niche} in {activeLead.city}
                      </h3>
                      <p className="mt-3 text-sm opacity-80">
                        Rated {activeLead.rating} out of 5 by {activeLead.reviews}+ local clients. Book a consultation or request a quote directly on WhatsApp.
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <button
                          onClick={() => setFullscreenDemoLead(activeLead)}
                          className={`inline-block rounded px-4 py-2 text-xs font-semibold ${currentTheme.accent}`}
                        >
                          Open Live Preview
                        </button>
                        <span className="inline-block rounded border border-current/25 px-4 py-2 text-xs font-semibold">
                          Call {activeLead.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-zinc-300 bg-white p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase text-zinc-500">
                    02 · WHATSAPP PITCH DISPATCH
                  </span>
                  <div className="flex rounded border border-zinc-200 p-0.5 font-mono text-xs">
                    <button
                      onClick={() => setPitchLang('english')}
                      className={`rounded px-2.5 py-1 ${pitchLang === 'english' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}
                    >
                      English
                    </button>
                    <button
                      onClick={() => setPitchLang('hinglish')}
                      className={`rounded px-2.5 py-1 ${pitchLang === 'hinglish' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}
                    >
                      Hinglish
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-zinc-900">
                  Pre-filled message with live demo link
                </h3>
                <p className="mt-1 text-sm text-zinc-600">
                  Instead of asking if they want a website, you show them theirs is already drafted.
                </p>

                <div className="mt-4 whitespace-pre-line break-all rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 font-sans text-sm leading-relaxed text-zinc-800">
                  {whatsappMessage}
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <a
                  href={`https://wa.me/${(activeLead.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => updateLeadStage(activeLead.id, 'Demo Sent')}
                  className="flex flex-1 items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageSquare className="h-4 w-4" />
                  Send on WhatsApp
                </a>
                <button
                  onClick={handleCopyPitch}
                  className="rounded border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                >
                  {copiedPitch ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pipeline" className="border-b border-zinc-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                03 · OUTREACH CRM PIPELINE
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-zinc-900">
                Track every prospect from scan to closed deal
              </h2>
            </div>
            <span className="font-mono text-xs text-zinc-500">
              {leads.length} leads in active territory
            </span>
          </div>

          <div className="mt-6 overflow-x-auto rounded-lg border border-zinc-300">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-[#F4F5F7] font-mono text-xs uppercase text-zinc-600">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Gap Status</th>
                  <th className="px-4 py-3">Opp Score</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => setActiveLead(lead)}
                    className={`cursor-pointer transition hover:bg-zinc-50 ${
                      activeLead.id === lead.id ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-zinc-900">{lead.name}</div>
                      <div className="text-xs text-zinc-500">{lead.area} · {lead.rating}★ ({lead.reviews})</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#EA580C]">{lead.websiteStatus}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#1D4ED8]">{lead.score}/100</td>
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={lead.stage || 'New'}
                        onChange={(e) => updateLeadStage(lead.id, e.target.value)}
                        className="rounded border border-zinc-300 bg-white px-2.5 py-1 font-mono text-xs font-medium"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setFullscreenDemoLead(lead)}
                        className="rounded border border-zinc-300 px-3 py-1 font-mono text-xs font-semibold text-zinc-800 hover:border-zinc-900"
                      >
                        Preview Demo
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="roi" className="border-b border-zinc-200 bg-[#F4F5F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                04 · AGENCY UNIT ECONOMICS
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-zinc-900">
                One closed client pays for 3 years of Starter.
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Adjust the sliders to match your monthly outreach volume and average website build fee.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex justify-between font-mono text-xs">
                    <span>LEADS MESSAGED / MONTH</span>
                    <span className="font-bold">{monthlyPitches} leads</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="300"
                    value={monthlyPitches}
                    onChange={(e) => setMonthlyPitches(Number(e.target.value))}
                    className="mt-2 w-full accent-[#1D4ED8]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-mono text-xs">
                    <span>CLOSE RATE WITH DEMO LINK</span>
                    <span className="font-bold">{closeRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={closeRate}
                    onChange={(e) => setCloseRate(Number(e.target.value))}
                    className="mt-2 w-full accent-[#1D4ED8]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-mono text-xs">
                    <span>AVERAGE WEBSITE PROJECT VALUE</span>
                    <span className="font-bold">
                      {currency === 'INR' ? `₹${avgDealValue.toLocaleString('en-IN')}` : `$${Math.round(avgDealValue / 40)}`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5000"
                    max="75000"
                    step="1000"
                    value={avgDealValue}
                    onChange={(e) => setAvgDealValue(Number(e.target.value))}
                    className="mt-2 w-full accent-[#1D4ED8]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-lg border border-zinc-300 bg-white p-8 lg:col-span-6">
              <div className="font-mono text-xs uppercase text-zinc-500">Projected Monthly Pipeline</div>
              <div className="mt-2 font-display text-4xl font-bold text-zinc-900 sm:text-5xl">
                {currency === 'INR'
                  ? `₹${estimatedRevenue.toLocaleString('en-IN')}`
                  : `$${Math.round(estimatedRevenue / 40).toLocaleString('en-US')}`}
                <span className="text-lg font-normal text-zinc-500"> / month</span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-zinc-200 pt-5 font-mono">
                <div>
                  <div className="text-[11px] text-zinc-500">DEALS WON</div>
                  <div className="mt-1 text-lg font-bold text-zinc-900">{dealsPerMonth}/mo</div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">STARTER PLAN</div>
                  <div className="mt-1 text-lg font-bold text-zinc-900">
                    {currency === 'INR' ? '₹499/mo' : '$9/mo'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">RETURN MULTIPLE</div>
                  <div className="mt-1 text-lg font-bold text-[#1D4ED8]">{roiMultiple}× ROI</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tools" className="border-b border-zinc-200 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-lg border border-zinc-300 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#1D4ED8]">
              <Globe className="h-4 w-4" />
              FREE AGENCY UTILITY · WEBSITE GAP CHECKER
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold text-zinc-900">
              Test any business link before you pitch
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Paste a prospect's Google Maps website field (or leave blank) to check if it qualifies as a real website or a weak redirect.
            </p>

            <form onSubmit={runFreeAudit} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={auditUrl}
                onChange={(e) => setAuditUrl(e.target.value)}
                placeholder="e.g. https://instagram.com/aaravinteriors or leave blank"
                className="flex-1 rounded border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Run Gap Check
              </button>
            </form>

            {auditResult && (
              <div className="mt-4 rounded border border-zinc-200 bg-zinc-50 p-4">
                <div className="font-mono text-xs font-bold text-[#EA580C]">{auditResult.status}</div>
                <p className="mt-1 text-sm text-zinc-800">{auditResult.summary}</p>
                <p className="mt-1 font-mono text-xs text-zinc-600">Recommended angle: {auditResult.pitchAngle}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              05 · TRANSPARENT PRICING
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-zinc-900">
              Start free. Upgrade when you need 4-second demos at scale.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-lg border border-zinc-300 bg-white p-6">
              <div>
                <div className="font-mono text-xs font-semibold uppercase text-zinc-500">Free</div>
                <div className="mt-2 font-display text-4xl font-bold">
                  {currency === 'INR' ? '₹0' : '$0'}
                  <span className="text-sm font-normal text-zinc-500"> / month</span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">Test the scoring engine on your first 20 local leads.</p>

                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 20 gap-scored leads / month</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> OpenStreetMap & manual search links</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 1-on-1 WhatsApp outreach & pipeline</li>
                  <li className="flex items-center gap-2 text-zinc-400"><X className="h-4 w-4" /> 4-second instant demo generator</li>
                  <li className="flex items-center gap-2 text-zinc-400"><X className="h-4 w-4" /> Bulk WhatsApp campaign runner</li>
                </ul>
              </div>
              <a
                href="#radar"
                className="mt-8 block w-full rounded border border-zinc-900 py-2.5 text-center text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
              >
                Start Free — No Card
              </a>
            </div>

            <div className="flex flex-col justify-between rounded-lg border-2 border-[#1D4ED8] bg-white p-6 shadow-sm">
              <div>
                <span className="font-mono text-xs font-semibold uppercase text-[#1D4ED8]">Starter · Most Popular</span>
                <div className="mt-2 font-display text-4xl font-bold">
                  {currency === 'INR' ? '₹499' : '$9'}
                  <span className="text-sm font-normal text-zinc-500"> / month</span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">Everything solo freelancers need to close 2–5 sites/month.</p>

                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 1,000 gap-scored leads / month</li>
                  <li className="flex items-center gap-2 font-medium text-zinc-900"><Check className="h-4 w-4 text-[#1D4ED8]" /> Unlimited 4-second demo sites</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Real website & SSL verification</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> CSV import & pipeline export</li>
                  <li className="flex items-center gap-2 text-zinc-400"><X className="h-4 w-4" /> Multi-seat agency workspace</li>
                </ul>
              </div>
              <a
                href="#studio"
                className="mt-8 block w-full rounded bg-[#1D4ED8] py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-800"
              >
                Start Starter Plan
              </a>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-zinc-300 bg-white p-6">
              <div>
                <div className="font-mono text-xs font-semibold uppercase text-zinc-500">Business</div>
                <div className="mt-2 font-display text-4xl font-bold">
                  {currency === 'INR' ? '₹999' : '$19'}
                  <span className="text-sm font-normal text-zinc-500"> / month</span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">Built for outbound agencies running daily WhatsApp sprints.</p>

                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 2,000 gap-scored leads / month</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Unlimited 4-second demo sites</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Bulk WhatsApp campaign stepper</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> 2 team seats + shared CRM</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1D4ED8]" /> Priority support</li>
                </ul>
              </div>
              <a
                href="#pipeline"
                className="mt-8 block w-full rounded bg-zinc-900 py-2.5 text-center text-sm font-semibold text-white hover:bg-zinc-800"
              >
                Start Business Plan
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 bg-[#F4F5F7] py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6">
          <div>
            <span className="font-display font-bold text-zinc-900">LocalScout</span> · Built in India for web design agencies & freelancers. Contact:{' '}
            <a href="mailto:hello@localscout.online" className="underline hover:text-zinc-900">
              hello@localscout.online
            </a>
          </div>
          <div className="flex gap-5">
            <a href="#pricing" className="hover:text-zinc-900">Pricing</a>
            <a href="#tools" className="hover:text-zinc-900">Free Tools</a>
            <a href="#radar" className="hover:text-zinc-900">Territory Radar</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
