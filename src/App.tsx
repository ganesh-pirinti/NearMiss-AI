import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, Bell, Check, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3, Compass, Download,
  Eye, FileVideo, Filter, Layers3, LockKeyhole, MapPinned, Menu, Plus, Search,
  Settings2, ShieldCheck, SlidersHorizontal, Sparkles, Target, Upload, Video, X,
} from 'lucide-react';
import { reviewEvents as initialEvents, segments as initialSegments, weeklyTrend, type ReviewEvent, type RoadSegment } from './data/demo';
import { downloadCsv } from './lib/export';

type Page = 'overview' | 'segments' | 'review' | 'reports' | 'settings';
type Toast = { title: string; detail?: string } | null;

const navItems: { id: Page; label: string; icon: typeof Activity; count?: string }[] = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'segments', label: 'Road segments', icon: MapPinned, count: '05' },
  { id: 'review', label: 'Evidence review', icon: ClipboardCheck, count: '03' },
  { id: 'reports', label: 'Reports & exports', icon: Layers3 },
];

function BrandMark() {
  return <div className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M18 3.5 29.5 10v13L18 29.5 6.5 23V10L18 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M18 7v22M12.7 11.5l10.6 13M23.3 11.5 12.7 24.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="18" cy="18" r="3.2" fill="currentColor"/></svg></div>;
}

function PriorityPill({ priority }: { priority: RoadSegment['priority'] }) {
  return <span className={`priority-pill priority-${priority.toLowerCase()}`}><span className="pill-dot" />{priority}</span>;
}
function StatusPill({ status }: { status: RoadSegment['status'] | ReviewEvent['status'] }) {
  const slug = status.toLowerCase().replaceAll(' ', '-');
  return <span className={`status-pill status-${slug}`}>{status}</span>;
}
function Avatar({ initials = 'GR' }: { initials?: string }) { return <div className="avatar" title="Workspace reviewer">{initials}</div>; }

function Sparkline({ values, color = '#b08c52' }: { values: number[]; color?: string }) {
  const width = 104; const height = 35; const min = Math.min(...values); const max = Math.max(...values); const range = max - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - 4 - ((v - min) / range) * (height - 9)}`).join(' ');
  return <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true"><polyline points={points} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/><circle cx={width} cy={Number(points.split(' ').at(-1)?.split(',')[1] ?? 0)} r="2.6" fill={color}/></svg>;
}

function TrendChart() {
  const width = 760; const height = 220; const padX = 12; const padY = 18; const values = weeklyTrend.map((d) => d.conflicts); const max = 36;
  const pts = values.map((v, i) => ({ x: padX + (i * (width - padX * 2)) / (values.length - 1), y: height - padY - (v / max) * (height - padY * 2) }));
  const line = pts.map((p) => `${p.x},${p.y}`).join(' '); const area = `${pts[0].x},${height - padY} ${line} ${pts.at(-1)?.x},${height - padY}`;
  return <div className="trend-chart">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Synthetic seven-day trend of candidate traffic-conflict observations">
      {[0, 1, 2, 3].map((tick) => { const y = height - padY - (tick / 3) * (height - padY * 2); return <g key={tick}><line x1="0" x2={width} y1={y} y2={y} stroke="#e9e8e0" strokeDasharray="3 6"/><text x="0" y={y - 5} fill="#979a91" fontSize="10">{tick * 10}</text></g>; })}
      <polygon points={area} fill="url(#chartFill)"/><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#b08c52" stopOpacity=".22"/><stop offset="100%" stopColor="#b08c52" stopOpacity="0"/></linearGradient></defs>
      <polyline points={line} fill="none" stroke="#9a7944" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="4" fill="#fffdf8" stroke="#9a7944" strokeWidth="2"/><text x={p.x} y={height - 1} fontSize="10" fill="#898d82" textAnchor="middle">{weeklyTrend[i].day}</text></g>)}
    </svg>
  </div>;
}

function EmptyState({ icon: Icon, title, text }: { icon: typeof FileVideo; title: string; text: string }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={22}/></div><h3>{title}</h3><p>{text}</p></div>;
}

export default function App() {
  const [page, setPage] = useState<Page>('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [selectedSegment, setSelectedSegment] = useState<RoadSegment | null>(null);
  const [events, setEvents] = useState<ReviewEvent[]>(initialEvents);
  const [toast, setToast] = useState<Toast>(null);
  const [uploadName, setUploadName] = useState('');
  const [uploadState, setUploadState] = useState<'idle' | 'queued'>('idle');
  const [reviewFilter, setReviewFilter] = useState('Needs attention');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settings, setSettings] = useState({ privateByDefault: true, anonymiseExports: true, notifyAssigned: false });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = (title: string, detail?: string) => {
    setToast({ title, detail });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3800);
  };

  const filteredSegments = useMemo(() => initialSegments.filter((segment) => {
    const matchesSearch = `${segment.id} ${segment.name} ${segment.corridor} ${segment.area}`.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter === 'All priorities' || segment.priority === priorityFilter;
    const matchesStatus = statusFilter === 'All statuses' || segment.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  }), [search, priorityFilter, statusFilter]);

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesSearch = `${event.id} ${event.segmentId} ${event.location} ${event.label}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = reviewFilter === 'All events' || (reviewFilter === 'Needs attention' ? event.status !== 'Reviewed' : event.status === reviewFilter);
    return matchesSearch && matchesFilter;
  }), [events, reviewFilter, search]);

  const changePage = (next: Page) => { setPage(next); setMobileNav(false); setSearch(''); };
  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const valid = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|avi)$/i.test(file.name);
    if (!valid) { notify('Unsupported file type', 'Choose a video file such as MP4, MOV or WebM.'); event.target.value = ''; return; }
    if (file.size > 500 * 1024 * 1024) { notify('File exceeds demo limit', 'Choose a video under 500 MB for this interface demonstration.'); event.target.value = ''; return; }
    setUploadName(file.name); setUploadState('queued');
    notify('Video added to the demo queue', 'No model is connected; this file has not been analysed or uploaded to a server.');
    event.target.value = '';
  };

  const updateEvent = (eventId: string, status: ReviewEvent['status']) => {
    setEvents((current) => current.map((item) => item.id === eventId ? { ...item, status } : item));
    notify(status === 'Reviewed' ? 'Review recorded' : 'Review state updated', 'This state is stored only in this browser session for the demo.');
  };

  const exportSegments = () => {
    downloadCsv('nearmiss-ai-demo-road-segments.csv', filteredSegments.map((s) => ({ segment_id: s.id, segment_name: s.name, corridor: s.corridor, priority: s.priority, demo_index: s.score, observations_demo: s.observations, review_status: s.status, last_seen_demo: s.lastSeen })));
    notify('CSV export prepared', 'Synthetic demo records only. Not a field survey or validated risk register.');
  };
  const exportEvents = () => {
    downloadCsv('nearmiss-ai-demo-review-queue.csv', filteredEvents.map((e) => ({ event_id: e.id, segment_id: e.segmentId, location: e.location, time_demo: e.time, candidate_label: e.label, confidence_demo: e.confidence, review_status: e.status, reviewer_note: e.note })));
    notify('Review queue exported', 'Synthetic candidate events only.');
  };

  const openSegment = (segment: RoadSegment) => setSelectedSegment(segment);
  const pageTitles: Record<Page, { title: string; eyebrow: string; description: string }> = {
    overview: { title: 'Road safety overview', eyebrow: 'WORKSPACE / OVERVIEW', description: 'A human-reviewed view of candidate conflict evidence across monitored road segments.' },
    segments: { title: 'Road segments', eyebrow: 'WORKSPACE / SEGMENT REGISTER', description: 'Search, filter and inspect segment-level evidence before a field decision is made.' },
    review: { title: 'Evidence review', eyebrow: 'WORKSPACE / REVIEW QUEUE', description: 'Inspect candidate events, capture reviewer decisions and keep uncertainty visible.' },
    reports: { title: 'Reports & exports', eyebrow: 'WORKSPACE / REPORTING', description: 'Create transparent hand-off files for engineering and field-review teams.' },
    settings: { title: 'Workspace settings', eyebrow: 'ADMINISTRATION / PREFERENCES', description: 'Demo privacy and reviewer defaults. These controls are local UI settings only.' },
  };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><BrandMark/><div className="brand-copy"><span className="brand-name">NearMiss<span>AI</span></span><span className="brand-subtitle">ROAD SAFETY INTELLIGENCE</span></div><button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">RS</div><div className="workspace-copy"><span>Road Safety Lab</span><small>Demo workspace</small></div><ChevronDown size={15} className="muted-icon"/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">{navItems.map(({ id, label, icon: Icon, count }) => <button key={id} className={`nav-item ${page === id ? 'nav-active' : ''}`} onClick={() => changePage(id)}><Icon size={18} strokeWidth={1.8}/><span>{label}</span>{count && <span className="nav-count">{id === 'review' ? String(events.filter((e) => e.status !== 'Reviewed').length).padStart(2, '0') : count}</span>}{page === id && <span className="nav-indicator"/>}</button>)}</nav>
      <div className="nav-label nav-label-lower">PREFERENCES</div>
      <nav className="main-nav"><button className={`nav-item ${page === 'settings' ? 'nav-active' : ''}`} onClick={() => changePage('settings')}><Settings2 size={18} strokeWidth={1.8}/><span>Settings</span>{page === 'settings' && <span className="nav-indicator"/>}</button><button className="nav-item" onClick={() => notify('Methodology notes', 'Prioritisation scores are illustrative. The prototype does not run a computer-vision model or predict crashes.')}><CircleHelp size={18} strokeWidth={1.8}/><span>Methodology</span><ArrowUpRight size={14} className="nav-external"/></button></nav>
      <div className="sidebar-spacer"/>
      <div className="pilot-card"><div className="pilot-icon"><ShieldCheck size={17}/></div><div><strong>Human review first</strong><p>Every candidate signal requires context before action.</p></div><button onClick={() => notify('Review guardrail', 'A risk indicator is a prioritisation aid—not proof of a near miss, fault or crash probability.')} aria-label="Read review guardrail"><ArrowRight size={14}/></button></div>
      <div className="sidebar-footer"><div className="connection-dot"/><span>Local demo mode</span><span className="version-label">v1.0.0</span></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={19}/></button><div className="breadcrumb"><span>NearMiss AI</span><ChevronRight size={14}/><strong>{pageTitles[page].title}</strong></div></div><div className="topbar-actions"><div className="top-status"><span className="status-live-dot"/> Demo environment</div><button className={`icon-button notification-button ${notificationsOpen ? 'button-selected' : ''}`} aria-label="Notifications" onClick={() => setNotificationsOpen((v) => !v)}><Bell size={18}/><span className="notification-dot"/></button><div className="topbar-divider"/><button className="profile-button" onClick={() => notify('Reviewer profile', 'Local demo profile. Authentication and account management are not configured.')}><Avatar/><span className="profile-name">Guest reviewer</span><ChevronDown size={14}/></button></div></header>
      {notificationsOpen && <div className="notification-popover"><div className="popover-head"><strong>Notifications</strong><span>Demo activity</span></div><div className="notification-line"><span className="notification-icon"><ClipboardCheck size={16}/></span><div><strong>{events.filter((e) => e.status !== 'Reviewed').length} items need review</strong><p>Candidate events are waiting for a human decision.</p></div></div><div className="notification-line"><span className="notification-icon brass"><LockKeyhole size={16}/></span><div><strong>Privacy by design</strong><p>No uploaded file is sent to a backend in this demo.</p></div></div><button className="popover-link" onClick={() => { setNotificationsOpen(false); changePage('review'); }}>Open evidence queue <ArrowRight size={14}/></button></div>}

      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{pageTitles[page].eyebrow}</div><h1>{pageTitles[page].title}</h1><p>{pageTitles[page].description}</p></div><div className="heading-actions">{page === 'overview' && <button className="button button-secondary" onClick={exportSegments}><Download size={15}/> Export overview</button>}{page === 'segments' && <button className="button button-primary" onClick={() => fileInputRef.current?.click()}><Plus size={16}/> Add video evidence</button>}{page === 'review' && <button className="button button-primary" onClick={() => fileInputRef.current?.click()}><Upload size={15}/> Add video</button>}{page === 'reports' && <button className="button button-primary" onClick={exportSegments}><Download size={15}/> Export segment register</button>}</div></div>

        <div className="demo-banner"><div className="demo-banner-icon"><AlertTriangle size={16}/></div><div><strong>Demonstration data</strong><span>All scores, locations and events below are synthetic. The current build is a UI/workflow prototype; no AI inference or real road-risk assessment is running.</span></div><button onClick={() => notify('About this prototype', 'The demo illustrates evidence intake, review, prioritisation and export. Real-world use requires validated data, a tested model and appropriate permissions.')} aria-label="More about demo data"><CircleHelp size={16}/></button></div>

        {page === 'overview' && <OverviewPage onSegment={openSegment} onNavigate={changePage} onExport={exportSegments} />}
        {page === 'segments' && <SegmentsPage segments={filteredSegments} search={search} setSearch={setSearch} priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter} onSegment={openSegment} onExport={exportSegments} />}
        {page === 'review' && <ReviewPage events={filteredEvents} search={search} setSearch={setSearch} filter={reviewFilter} setFilter={setReviewFilter} onUpdate={updateEvent} uploadName={uploadName} uploadState={uploadState} onUpload={() => fileInputRef.current?.click()} onExport={exportEvents} />}
        {page === 'reports' && <ReportsPage onExportSegments={exportSegments} onExportEvents={exportEvents} onNavigate={changePage} />}
        {page === 'settings' && <SettingsPage settings={settings} setSettings={setSettings} onReset={() => { setSettings({ privateByDefault: true, anonymiseExports: true, notifyAssigned: false }); notify('Preferences reset', 'Demo settings returned to their defaults.'); }} />}
      </div>
      <footer className="main-footer"><div><span className="footer-mark">NM</span><span>NearMiss AI <span className="footer-separator">/</span> Evidence-led road safety</span></div><span>Illustrative prototype · Not for operational decisions</span></footer>
    </main>

    <input ref={fileInputRef} type="file" accept="video/*,.mp4,.mov,.webm,.m4v,.avi" className="visually-hidden" onChange={handleUpload} />

    {selectedSegment && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedSegment(null); }}><section className="segment-modal" role="dialog" aria-modal="true" aria-labelledby="segment-modal-title"><div className="modal-topline"><div className="eyebrow"><span className="eyebrow-line"/>SEGMENT DETAIL / {selectedSegment.id}</div><button className="icon-button" onClick={() => setSelectedSegment(null)} aria-label="Close detail"><X size={18}/></button></div><div className="modal-title-row"><div><h2 id="segment-modal-title">{selectedSegment.name}</h2><p>{selectedSegment.corridor}</p></div><PriorityPill priority={selectedSegment.priority}/></div><div className="modal-score"><div><span className="metric-overline">DEMO PRIORITISATION INDEX</span><div className="modal-score-number">{selectedSegment.score}<span>/100</span></div></div><Sparkline values={selectedSegment.trend}/></div><div className="modal-meta-grid"><div><span>Observations</span><strong>{selectedSegment.observations} <small>demo records</small></strong></div><div><span>Last observed</span><strong>{selectedSegment.lastSeen}</strong></div><div><span>Review status</span><StatusPill status={selectedSegment.status}/></div></div><div className="modal-section"><h3>Evidence signals shown in demo</h3><div className="indicator-tags">{selectedSegment.indicators.map((indicator) => <span key={indicator}><Check size={12}/>{indicator}</span>)}</div></div><div className="modal-section"><h3>Reviewer context</h3><p>{selectedSegment.rationale}</p></div><div className="modal-recommendation"><div className="recommendation-icon"><Compass size={17}/></div><div><strong>Suggested next step</strong><p>{selectedSegment.action}</p></div></div><div className="modal-disclaimer"><LockKeyhole size={14}/><span>This is synthetic sample data. The index is not a crash probability or a measured safety score.</span></div><div className="modal-actions"><button className="button button-secondary" onClick={() => { setSelectedSegment(null); changePage('review'); }}>Open evidence queue <ArrowRight size={15}/></button><button className="button button-primary" onClick={() => { setSelectedSegment(null); notify('Field-check action noted', 'This demo does not dispatch or assign real field work.'); }}>Mark for field check <ClipboardCheck size={15}/></button></div></section></div>}
    {toast && <div className="toast" role="status"><span className="toast-icon"><CheckCircle2 size={17}/></span><div><strong>{toast.title}</strong>{toast.detail && <span>{toast.detail}</span>}</div><button onClick={() => setToast(null)} aria-label="Dismiss message"><X size={15}/></button></div>}
  </div>;
}

function OverviewPage({ onSegment, onNavigate, onExport }: { onSegment: (segment: RoadSegment) => void; onNavigate: (page: Page) => void; onExport: () => void }) {
  const highPriority = initialSegments.filter((s) => s.priority === 'High').length;
  const pending = initialEvents.filter((e) => e.status !== 'Reviewed').length;
  return <>
    <div className="metric-grid">
      <MetricCard label="Segments in demo register" value="05" change="Synthetic records" icon={MapPinned} tone="green" foot="Illustrative segment set"/>
      <MetricCard label="High-priority candidates" value={String(highPriority).padStart(2, '0')} change="Requires review" icon={AlertTriangle} tone="amber" foot="Not an operational risk rating"/>
      <MetricCard label="Events awaiting review" value={String(pending).padStart(2, '0')} change="Human decision required" icon={ClipboardCheck} tone="blue" foot="From synthetic candidate queue"/>
      <MetricCard label="Field follow-ups" value="02" change="Demo workflow states" icon={Target} tone="violet" foot="No field visits are scheduled"/>
    </div>
    <div className="overview-grid">
      <section className="panel trend-panel"><div className="panel-header"><div><div className="panel-kicker">EVIDENCE ACTIVITY <span className="tiny-dot"/></div><h2>Candidate activity over time</h2><p>Illustrative count of candidate conflict observations · last 7 days</p></div><button className="select-like" onClick={onExport}>This week <ChevronDown size={14}/></button></div><div className="chart-legend"><span><i className="legend-dot legend-brass"/> Candidate observations</span><span className="legend-note">SYNTHETIC DATA</span></div><TrendChart/><div className="trend-bottom"><div><span>Highest demo day</span><strong>Saturday <small>· 29 candidates</small></strong></div><div><span>Reading the chart</span><strong>Volume ≠ severity <small>or crash probability</small></strong></div><button className="text-button" onClick={() => onNavigate('reports')}>View reporting notes <ArrowRight size={14}/></button></div></section>
      <section className="panel priority-panel"><div className="panel-header"><div><div className="panel-kicker">REVIEW BREAKDOWN</div><h2>Current queue</h2><p>Sample state by reviewer workflow</p></div><button className="icon-button" aria-label="Open evidence review" onClick={() => onNavigate('review')}><ArrowUpRight size={17}/></button></div><div className="queue-total"><div><span>Open candidate events</span><strong>{String(pending).padStart(2, '0')}</strong></div><span className="queue-total-icon"><Clock3 size={17}/></span></div><div className="queue-progress"><span style={{ width: `${(initialEvents.filter((e) => e.status === 'Reviewed').length / initialEvents.length) * 100}%` }}/></div><div className="queue-legend-row"><span><i className="legend-dot legend-green"/>Reviewed</span><strong>{String(initialEvents.filter((e) => e.status === 'Reviewed').length).padStart(2, '0')}</strong></div><div className="queue-legend-row"><span><i className="legend-dot legend-brass"/>Pending / context needed</span><strong>{String(pending).padStart(2, '0')}</strong></div><div className="queue-info"><ShieldCheck size={15}/><p>Reviewers should confirm trajectories, context and data quality before a candidate is treated as a genuine conflict.</p></div><button className="button button-dark full-width" onClick={() => onNavigate('review')}>Review candidates <ArrowRight size={15}/></button></section>
    </div>
    <section className="panel segments-panel"><div className="panel-header"><div><div className="panel-kicker">SEGMENT REGISTER</div><h2>Priority watchlist</h2><p>Segments shown for prototype demonstration only</p></div><button className="text-button" onClick={() => onNavigate('segments')}>View all segments <ArrowRight size={14}/></button></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Segment</th><th>Priority</th><th>Index</th><th>Evidence volume</th><th>Trend</th><th>Review status</th><th><span className="visually-hidden">Open detail</span></th></tr></thead><tbody>{initialSegments.slice(0, 4).map((s) => <tr key={s.id} onClick={() => onSegment(s)} className="clickable-row"><td><div className="segment-cell"><span className="segment-glyph"><MapPinned size={16}/></span><span><strong>{s.name}</strong><small>{s.id} <i/> {s.area}</small></span></div></td><td><PriorityPill priority={s.priority}/></td><td><span className={`index-value ${s.priority === 'High' ? 'index-high' : ''}`}>{s.score}<small>/100</small></span></td><td><div className="volume-cell"><strong>{s.observations}</strong><span>candidate records</span></div></td><td><Sparkline values={s.trend}/></td><td><StatusPill status={s.status}/></td><td><button className="row-arrow" aria-label={`View ${s.name}`} onClick={(e) => { e.stopPropagation(); onSegment(s); }}><ArrowUpRight size={15}/></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing 4 of 5 synthetic demo segments</span><button className="text-button" onClick={() => onNavigate('segments')}>Open register <ArrowRight size={14}/></button></div></section>
    <div className="methodology-strip"><div className="methodology-icon"><Sparkles size={17}/></div><div><strong>Built to prioritise attention—not predict crashes.</strong><p>NearMiss AI is designed to organise potential conflict evidence for human review. Actual model performance, calibration and road-safety impact must be tested before operational use.</p></div><button onClick={onExport} className="button button-outline">Download demo data <Download size={14}/></button></div>
  </>;
}

function MetricCard({ label, value, change, icon: Icon, tone, foot }: { label: string; value: string; change: string; icon: typeof Activity; tone: string; foot: string }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${tone}`}><Icon size={17}/></span></div><div className="metric-value-row"><strong>{value}</strong><span className={`metric-change metric-change-${tone}`}>{change}</span></div><div className="metric-foot"><span className="metric-foot-dot"/>{foot}</div></div>;
}

function SegmentsPage({ segments, search, setSearch, priorityFilter, setPriorityFilter, statusFilter, setStatusFilter, onSegment, onExport }: { segments: RoadSegment[]; search: string; setSearch: (value: string) => void; priorityFilter: string; setPriorityFilter: (value: string) => void; statusFilter: string; setStatusFilter: (value: string) => void; onSegment: (segment: RoadSegment) => void; onExport: () => void }) {
  return <>
    <div className="register-summary"><div className="register-summary-item"><span>Segments in filtered view</span><strong>{String(segments.length).padStart(2, '0')} <small>/ 05</small></strong></div><div className="register-summary-item"><span>High-priority candidates</span><strong>{segments.filter((s) => s.priority === 'High').length.toString().padStart(2, '0')}</strong></div><div className="register-summary-item"><span>Needs review</span><strong>{segments.filter((s) => s.status === 'Needs review').length.toString().padStart(2, '0')}</strong></div><div className="register-note"><LockKeyhole size={15}/><span>All entries are synthetic.</span></div></div>
    <section className="panel register-panel"><div className="filter-toolbar"><div className="search-field"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by segment, ID or corridor…" aria-label="Search segments"/>{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={14}/></button>}</div><div className="filter-controls"><label><Filter size={14}/><select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} aria-label="Filter by priority"><option>All priorities</option><option>High</option><option>Elevated</option><option>Moderate</option></select><ChevronDown size={13}/></label><label><SlidersHorizontal size={14}/><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status"><option>All statuses</option><option>Needs review</option><option>Field check</option><option>Monitoring</option><option>Verified</option></select><ChevronDown size={13}/></label><button className="button button-secondary button-compact" onClick={onExport}><Download size={14}/> CSV</button></div></div><div className="table-wrap"><table className="data-table segment-register-table"><thead><tr><th>Road segment</th><th>Priority</th><th>Demo index</th><th>Candidate records</th><th>Last observed</th><th>Review status</th><th/></tr></thead><tbody>{segments.map((s) => <tr key={s.id} onClick={() => onSegment(s)} className="clickable-row"><td><div className="segment-cell"><span className="segment-glyph"><MapPinned size={16}/></span><span><strong>{s.name}</strong><small>{s.id} <i/> {s.corridor}</small></span></div></td><td><PriorityPill priority={s.priority}/></td><td><span className={`index-value ${s.priority === 'High' ? 'index-high' : ''}`}>{s.score}<small>/100</small></span></td><td><div className="volume-cell"><strong>{s.observations}</strong><span>synthetic</span></div></td><td><span className="last-seen"><Clock3 size={13}/>{s.lastSeen}</span></td><td><StatusPill status={s.status}/></td><td><button className="row-arrow" aria-label={`View ${s.name}`} onClick={(e) => { e.stopPropagation(); onSegment(s); }}><ArrowUpRight size={15}/></button></td></tr>)}</tbody></table>{segments.length === 0 && <EmptyState icon={Search} title="No matching segments" text="Try a different search term or reset the filters."/>}</div><div className="table-footer"><span>{segments.length} segment{segments.length === 1 ? '' : 's'} match the current filters</span><button className="text-button" onClick={() => { setSearch(''); setPriorityFilter('All priorities'); setStatusFilter('All statuses'); }}>Reset filters <X size={13}/></button></div></section>
    <div className="footnote-card"><ShieldCheck size={17}/><div><strong>Interpretation guardrail</strong><p>The index is only a synthetic UI value in this prototype. A production system would need documented definitions, calibration, uncertainty reporting, validation against reviewed observations and context from field teams.</p></div></div>
  </>;
}

function ReviewPage({ events, search, setSearch, filter, setFilter, onUpdate, uploadName, uploadState, onUpload, onExport }: { events: ReviewEvent[]; search: string; setSearch: (value: string) => void; filter: string; setFilter: (value: string) => void; onUpdate: (id: string, status: ReviewEvent['status']) => void; uploadName: string; uploadState: 'idle' | 'queued'; onUpload: () => void; onExport: () => void }) {
  return <>
    <div className="review-stats"><div><span>Open queue</span><strong>{events.filter((e) => e.status !== 'Reviewed').length.toString().padStart(2, '0')}</strong><small>Needs decision</small></div><div><span>Reviewed</span><strong>{events.filter((e) => e.status === 'Reviewed').length.toString().padStart(2, '0')}</strong><small>Demo session state</small></div><div><span>New video files</span><strong>{uploadState === 'queued' ? '01' : '00'}</strong><small>Not analysed</small></div><div className="review-stat-tip"><ShieldCheck size={18}/><p>Candidate confidence is not proof of a real near miss. Review surrounding context before labelling an event.</p></div></div>
    <section className="panel review-panel"><div className="filter-toolbar"><div><div className="panel-kicker">CANDIDATE EVENT REGISTER</div><h2>Review queue</h2><p className="toolbar-subtitle">Record a human review state for the sample evidence below.</p></div><button className="button button-secondary button-compact" onClick={onExport}><Download size={14}/> Export queue</button></div><div className="review-controls"><div className="search-field"><Search size={15}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search event ID, segment or label…" aria-label="Search events"/></div><div className="segmented-filter" role="group" aria-label="Filter review queue">{['Needs attention', 'All events', 'Reviewed'].map((item) => <button key={item} className={filter === item ? 'segmented-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div><div className="review-list">{events.map((event) => <article className="review-event-card" key={event.id}><div className="event-preview"><div className="preview-road"><span className="road-line road-line-one"/><span className="road-line road-line-two"/><span className="preview-horizon"/><span className="preview-object preview-object-a"/><span className="preview-object preview-object-b"/><span className="preview-frame-label"><Eye size={11}/> DEMO FRAME</span></div><span className="preview-timestamp"><Clock3 size={11}/>{event.time}</span></div><div className="event-content"><div className="event-title-row"><div><div className="event-id">{event.id} <span/> {event.segmentId}</div><h3>{event.label}</h3><p className="event-location"><MapPinned size={13}/>{event.location}</p></div><StatusPill status={event.status}/></div><p className="event-note">{event.note}</p><div className="event-confidence"><div><span>Demo confidence indicator</span><strong>{Math.round(event.confidence * 100)}%</strong></div><div className="confidence-track"><span style={{ width: `${event.confidence * 100}%` }}/></div></div><div className="event-actions"><button className="button button-tertiary" onClick={() => onUpdate(event.id, 'Needs context')}><CircleHelp size={14}/> Need context</button><button className="button button-primary button-compact" onClick={() => onUpdate(event.id, 'Reviewed')}><Check size={14}/> Mark reviewed</button></div></div></article>)}{events.length === 0 && <EmptyState icon={ClipboardCheck} title="Queue is clear" text="No events match the selected filter. Try viewing all events."/>}</div><div className="review-footer"><span>Showing synthetic events only · decisions are session-local</span><button className="text-button" onClick={onUpload}><Upload size={14}/> Add a video file</button></div></section>
    {uploadState === 'queued' && <section className="upload-queue-card"><span className="upload-queue-icon"><FileVideo size={19}/></span><div className="upload-queue-body"><strong>{uploadName}</strong><p>Added locally to this demo interface. No upload, frame extraction, or AI analysis has occurred.</p></div><span className="status-pill status-needs-context">Awaiting real pipeline</span></section>}
    <div className="upload-dropzone"><div className="upload-drop-icon"><Video size={21}/></div><div><strong>Bring your own authorised video</strong><p>Choose a local clip to demonstrate the intake workflow. The file is not transmitted, stored by a server, or analysed in this build.</p></div><button className="button button-secondary" onClick={onUpload}><Upload size={14}/> Choose video</button><span className="upload-limit">MP4 · MOV · WEBM · MAX 500 MB</span></div>
  </>;
}

function ReportsPage({ onExportSegments, onExportEvents, onNavigate }: { onExportSegments: () => void; onExportEvents: () => void; onNavigate: (page: Page) => void }) {
  const [includeMethodology, setIncludeMethodology] = useState(true);
  const [reportName, setReportName] = useState('Road Safety Evidence Review');
  return <>
    <div className="report-intro-card"><div className="report-intro-icon"><Layers3 size={21}/></div><div><div className="panel-kicker">REPORTING WORKSPACE</div><h2>Make review evidence easier to hand off.</h2><p>Export synthetic records for interface testing or to share the proposed data structure with your team. These are not findings from a real road survey.</p></div></div>
    <div className="report-grid"><section className="panel report-builder"><div className="panel-header"><div><div className="panel-kicker">01 / REPORT CONFIGURATION</div><h2>Build a report packet</h2><p>Configure a title and explanatory notes for your demo export.</p></div><span className="report-step">01</span></div><label className="form-label">Report title<input value={reportName} onChange={(e) => setReportName(e.target.value)} placeholder="Enter report title"/></label><div className="report-option"><div className="report-option-icon"><ShieldCheck size={16}/></div><div><strong>Include methodology disclaimer</strong><p>State clearly that demo records are synthetic and unvalidated.</p></div><button className={`toggle ${includeMethodology ? 'toggle-on' : ''}`} onClick={() => setIncludeMethodology((v) => !v)} aria-pressed={includeMethodology} aria-label="Toggle methodology disclaimer"><span/></button></div><div className="report-preview"><div className="preview-doc-icon"><ClipboardCheck size={21}/></div><div><strong>{reportName.trim() || 'Untitled report'}</strong><span>Report title · CSV attachments</span>{includeMethodology && <p>Includes synthetic-data and validation limitations.</p>}</div><span className="doc-badge">PREVIEW</span></div><button className="button button-primary full-width" onClick={onExportSegments}><Download size={15}/> Export segment register CSV</button><p className="form-footnote">The title and disclaimer settings preview the packet only; CSV file names and fields are fixed in this prototype.</p></section>
      <div className="report-side-column"><section className="panel export-card"><div className="export-icon export-green"><MapPinned size={18}/></div><div className="export-type">DATA EXPORT · CSV</div><h3>Segment register</h3><p>Segment identifiers, synthetic prioritisation index, sample observation counts and review state.</p><div className="export-meta"><span>05 records</span><span>8 fields</span><span>UTF-8 CSV</span></div><button className="text-button" onClick={onExportSegments}>Download file <ArrowRight size={14}/></button></section><section className="panel export-card"><div className="export-icon export-brass"><ClipboardCheck size={18}/></div><div className="export-type">DATA EXPORT · CSV</div><h3>Evidence review queue</h3><p>Sample event IDs, candidate labels, review state, notes and illustrative confidence values.</p><div className="export-meta"><span>04 records</span><span>8 fields</span><span>UTF-8 CSV</span></div><button className="text-button" onClick={onExportEvents}>Download file <ArrowRight size={14}/></button></section></div></div>
    <section className="panel report-next-steps"><div className="panel-kicker">RECOMMENDED NEXT STEPS</div><h2>Before these exports are used operationally</h2><div className="next-step-grid"><div><span>01</span><strong>Define the evidence schema</strong><p>Agree event labels, segment boundaries, time references and reviewer fields.</p></div><div><span>02</span><strong>Validate the model pipeline</strong><p>Measure false positives and missed events against a labelled validation set.</p></div><div><span>03</span><strong>Review with field teams</strong><p>Check local context and document how evidence affects an intervention decision.</p></div></div><button className="button button-secondary" onClick={() => onNavigate('review')}>Open evidence review <ArrowRight size={14}/></button></section>
  </>;
}

function SettingsPage({ settings, setSettings, onReset }: { settings: { privateByDefault: boolean; anonymiseExports: boolean; notifyAssigned: boolean }; setSettings: (value: { privateByDefault: boolean; anonymiseExports: boolean; notifyAssigned: boolean }) => void; onReset: () => void }) {
  const rows = [
    { key: 'privateByDefault' as const, title: 'Private by default', desc: 'Treat any future video evidence as restricted unless a reviewer grants access.', icon: LockKeyhole },
    { key: 'anonymiseExports' as const, title: 'Anonymise exported records', desc: 'Prefer anonymised identifiers in future evidence hand-offs where applicable.', icon: Eye },
    { key: 'notifyAssigned' as const, title: 'Reviewer assignment notifications', desc: 'Show a notification when a review is assigned. No notification service is connected.', icon: Bell },
  ];
  return <>
    <div className="settings-layout"><div className="settings-main"><section className="panel settings-panel"><div className="panel-header"><div><div className="panel-kicker">01 / DATA GOVERNANCE</div><h2>Evidence handling</h2><p>These are product intentions and local demo preferences, not enforced server policies.</p></div><span className="settings-shield"><ShieldCheck size={19}/></span></div>{rows.map(({ key, title, desc, icon: Icon }) => <div className="setting-row" key={key}><span className="setting-icon"><Icon size={17}/></span><div className="setting-copy"><strong>{title}</strong><p>{desc}</p></div><button className={`toggle ${settings[key] ? 'toggle-on' : ''}`} onClick={() => setSettings({ ...settings, [key]: !settings[key] })} aria-pressed={settings[key]} aria-label={`Toggle ${title}`}><span/></button></div>)}</section><section className="panel settings-panel"><div className="panel-kicker">02 / REVIEW PRINCIPLES</div><h2>Operational guardrails</h2><div className="principle-list"><div><span><CheckCircle2 size={16}/></span><p><strong>Human decision remains required</strong><small>Candidate events and prioritisation scores do not trigger enforcement or intervention automatically.</small></p></div><div><span><CheckCircle2 size={16}/></span><p><strong>Uncertainty must be visible</strong><small>Production outputs should expose confidence limits, reviewer disagreement and known failure modes.</small></p></div><div><span><CheckCircle2 size={16}/></span><p><strong>Collect only what is needed</strong><small>Define authorisation, retention, access controls and face/plate handling before live footage is used.</small></p></div></div></section></div><aside className="settings-aside"><div className="settings-aside-emblem"><ShieldCheck size={25}/></div><div className="panel-kicker">DEMO ENVIRONMENT</div><h3>Local, not connected</h3><p>No account system, backend storage, model inference, notifications or remote video upload is configured in this project package.</p><div className="settings-status"><span className="connection-dot"/> Running in local UI mode</div><button className="button button-secondary full-width" onClick={onReset}>Reset demo preferences</button></aside></div>
    <div className="privacy-footnote"><LockKeyhole size={15}/><span>For a real deployment, involve the data owner and relevant legal/privacy stakeholders before collecting or processing CCTV or dashcam footage.</span></div>
  </>;
}
