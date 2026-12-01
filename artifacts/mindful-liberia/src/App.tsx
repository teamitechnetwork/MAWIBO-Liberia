import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import {
  Activity, ArrowRight, BookHeart, BookOpen, Check,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Compass, Feather, Flower2,
  Heart, Home, LockKeyhole, Menu, Moon, MoreHorizontal, NotebookPen, Pause,
  Play, Plus, RotateCcw, Settings, ShieldCheck, Sparkles, Sun, Trash2,
  Waves, X,
} from 'lucide-react';

type MoodEntry = { id: string; date: string; mood: string; intensity: number; reasons: string[] };
type JournalEntry = { id: string; date: string; prompt: string; body: string };
type Store = { moods: MoodEntry[]; journals: JournalEntry[]; settings: { reminders: boolean; reducedMotion: boolean } };
const KEY = 'mindful-liberia-local-v1';
const freshStore: Store = { moods: [], journals: [], settings: { reminders: false, reducedMotion: false } };
const readStore = (): Store => {
  try {
    const value = localStorage.getItem(KEY);
    if (!value) return freshStore;
    const parsed = JSON.parse(value) as Partial<Store>;
    return { ...freshStore, ...parsed, settings: { ...freshStore.settings, ...parsed.settings } };
  } catch { return freshStore; }
};
const StoreContext = createContext<{ data: Store; setData: Dispatch<SetStateAction<Store>> } | null>(null);
const useStore = () => {
  const value = useContext(StoreContext);
  if (!value) throw new Error('Store context missing');
  return value;
};
const today = () => new Date().toISOString().slice(0, 10);
const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
const moods = [
  { name: 'Low', word: 'A little low', color: 'mood-low' },
  { name: 'Uneasy', word: 'Uneasy', color: 'mood-uneasy' },
  { name: 'Okay', word: 'Somewhere in the middle', color: 'mood-okay' },
  { name: 'Good', word: 'Good', color: 'mood-good' },
  { name: 'Bright', word: 'Bright', color: 'mood-bright' },
];
const reasonsList = ['Rest', 'Family', 'Work or school', 'A small win', 'Connection', 'Something else'];
const navItems = [
  { href: '/', label: 'Today', icon: Home },
  { href: '/mood', label: 'Mood', icon: Activity },
  { href: '/practice', label: 'Practice', icon: Waves },
  { href: '/journal', label: 'Journal', icon: NotebookPen },
  { href: '/learn', label: 'Learn', icon: BookOpen },
];

function App() {
  const [data, setData] = useState<Store>(readStore);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)); }, [data]);
  useEffect(() => { document.body.classList.toggle('reduce-motion', data.settings.reducedMotion); }, [data.settings.reducedMotion]);
  return <StoreContext.Provider value={{ data, setData }}>
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Shell /></WouterRouter>
  </StoreContext.Provider>;
}

function Shell() {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const pageTitle = navItems.find((n) => n.href === location)?.label ?? ({ '/support': 'Support', '/settings': 'Settings' }[location] ?? 'MAWIBO');
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark"><Flower2 size={22} strokeWidth={1.8} /></span>
        <span><strong>MAWIBO</strong><small>WELLBEING</small></span>
      </Link>
      <div className="side-caption">YOUR SPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`nav-link ${location === href ? 'active' : ''}`} onClick={() => setMenuOpen(false)} data-testid={`link-nav-${label.toLowerCase()}`}>
          <Icon size={19} strokeWidth={1.8} /><span>{label}</span>{location === href && <span className="nav-dot" />}
        </Link>)}
      </nav>
      <div className="side-caption side-caption-lower">HERE WHEN YOU NEED</div>
      <nav className="side-nav">
        <Link href="/support" className={`nav-link ${location === '/support' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}><Heart size={19} /><span>Find support</span></Link>
        <Link href="/settings" className={`nav-link ${location === '/settings' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}><Settings size={19} /><span>Settings</span></Link>
      </nav>
      <div className="sidebar-note"><div className="note-icon"><ShieldCheck size={17} /></div><p><strong>Your space, your pace.</strong><br />Your reflections stay on this device.</p></div>
      <div className="side-footer">A gentle space for everyday wellbeing</div>
    </aside>
    {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenuOpen((v) => !v)}><Menu size={21} /></button>
        <div className="breadcrumb"><span>MAWIBO</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div>
        <div className="top-right"><span className="local-badge"><span /> Saved on this device</span><Link href="/settings" className="profile-button" aria-label="Open settings"><span className="profile-initial">M</span><ChevronDown size={14} /></Link></div>
      </header>
      <div className="page-wrap"><Switch>
        <Route path="/" component={HomePage} />
        <Route path="/mood" component={MoodPage} />
        <Route path="/practice" component={PracticePage} />
        <Route path="/journal" component={JournalPage} />
        <Route path="/learn" component={LearnPage} />
        <Route path="/support" component={SupportPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route><NotFound /></Route>
      </Switch></div>
      <footer className="page-footer"><span>MAWIBO</span><span>A pause. A check-in. A little space for you.</span><Link href="/support">Support & safety</Link></footer>
    </main>
    <nav className="mobile-tabs" aria-label="Mobile navigation">{navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`mobile-tab ${location === href ? 'active' : ''}`} aria-label={label}><Icon size={20} /><span>{label}</span></Link>)}</nav>
  </div>;
}

function Heading({ eyebrow, title, sub, right }: { eyebrow: string; title: string; sub?: string; right?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{right && <div className="heading-action">{right}</div>}</div>;
}
function Button({ children, onClick, variant = 'primary', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; variant?: string; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button type={type} className={`button button-${variant}`} onClick={onClick} disabled={disabled}>{children}</button>;
}
function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`card ${className}`}>{children}</section>; }

function HomePage() {
  const { data, setData } = useStore();
  const [selected, setSelected] = useState('');
  const [intensity, setIntensity] = useState(3);
  const [reasons, setReasons] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const entry = data.moods.find((m) => m.date === today());
  const save = () => {
    if (!selected) return;
    const record: MoodEntry = { id: entry?.id ?? crypto.randomUUID(), date: today(), mood: selected, intensity, reasons };
    setData((d) => ({ ...d, moods: [record, ...d.moods.filter((m) => m.date !== today())] }));
    setSaved(true);
  };
  const toggleReason = (reason: string) => setReasons((r) => r.includes(reason) ? r.filter((x) => x !== reason) : [...r, reason]);
  return <div className="page-content">
    <section className="welcome-banner">
      <div className="welcome-copy"><div className="eyebrow light-eyebrow"><Sun size={14} /> A MOMENT FOR YOU</div><h1>Make a little room<br className="desktop-break" /> for how you feel.</h1><p>No right way to feel today. Just start where you are.</p>
        <Link href="/mood" className="banner-link">Take a moment <ArrowRight size={16} /></Link>
      </div>
      <div className="sun-art" aria-hidden="true"><div className="sun-ring ring-one" /><div className="sun-ring ring-two" /><div className="sun-core"><span /></div><div className="sun-horizon" /><div className="sun-label">breathe<br />in your own time</div></div>
      <div className="banner-ornament">01 <span>—</span> TODAY</div>
    </section>
    <div className="home-grid">
      <Card className="checkin-card"><div className="section-top"><div><div className="eyebrow">DAILY CHECK-IN</div><h2>How are you, really?</h2><p className="muted">Choose what feels closest. You can change it later.</p></div><span className="date-pill">{new Date().toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span></div>
        <div className="mood-options" role="group" aria-label="Choose your mood">{moods.map((m) => <button key={m.name} className={`mood-choice ${m.color} ${(selected || entry?.mood) === m.name ? 'chosen' : ''}`} onClick={() => { setSelected(m.name); setSaved(false); }} aria-pressed={(selected || entry?.mood) === m.name}><span className="mood-orb"><span /></span><span>{m.name}</span></button>)}</div>
        <div className="intensity-row"><div><strong>How strong is that feeling?</strong><span className="muted"> A rough sense is enough.</span></div><div className="intensity-scale" role="group" aria-label="Feeling intensity">{[1, 2, 3, 4, 5].map((i) => <button key={i} className={i <= intensity ? 'filled' : ''} onClick={() => setIntensity(i)} aria-label={`Intensity ${i}`} aria-pressed={intensity === i}>{i}</button>)}</div></div>
        <div className="reason-block"><div className="reason-title">Anything shaping today? <span className="muted">Optional</span></div><div className="chip-list">{reasonsList.map((r) => <button key={r} className={`chip ${reasons.includes(r) ? 'selected' : ''}`} onClick={() => toggleReason(r)} aria-pressed={reasons.includes(r)}>{reasons.includes(r) && <Check size={13} />}{r}</button>)}</div></div>
        <div className="checkin-bottom"><span className="privacy-hint"><LockKeyhole size={14} /> Only saved here on this device</span><Button onClick={save} disabled={!selected}>{saved || entry && !selected ? <><Check size={16} /> Saved for today</> : <>Save check-in <ArrowRight size={16} /></>}</Button></div>
      </Card>
      <div className="home-side">
        <Card className="streak-card"><div className="small-card-head"><span className="mini-icon clay"><Sparkles size={17} /></span><span className="tiny-label">YOUR RHYTHM</span><MoreHorizontal size={18} className="muted-icon" /></div><div className="streak-number">{data.moods.length}<span> check-ins</span></div><p className="muted">Every check-in is a way of showing up for yourself.</p><div className="week-dots">{['M','T','W','T','F','S','S'].map((d, i) => <span key={`${d}${i}`} className={data.moods.some((m) => new Date(`${m.date}T12:00:00`).getDay() === (i + 1) % 7) ? 'done' : ''}>{d}</span>)}</div><Link href="/mood" className="text-link">See your mood history <ArrowRight size={14} /></Link></Card>
        <Card className="prompt-card"><div className="prompt-mark"><Feather size={19} /></div><div className="eyebrow">A THOUGHT TO CARRY</div><p>“Small pauses can make a little space for the next thing.”</p><Link href="/journal" className="text-link">Write a reflection <ArrowRight size={14} /></Link></Card>
      </div>
    </div>
    <div className="section-line"><div><div className="eyebrow">A FEW WAYS IN</div><h2>What would feel helpful?</h2></div><span className="muted">Choose what you need, not what you think you should.</span></div>
    <div className="path-grid">
      <PathCard href="/practice" icon={<Waves size={20} />} number="01" title="Take a breath" copy="A short guided pause, just for right now." style="teal" action="Try a practice" />
      <PathCard href="/journal" icon={<BookHeart size={20} />} number="02" title="Let it out" copy="Put a thought somewhere you can revisit." style="peach" action="Open journal" />
      <PathCard href="/learn" icon={<Compass size={20} />} number="03" title="Make sense of it" copy="Gentle, practical reads about everyday wellbeing." style="gold" action="Explore learning" />
    </div>
    <div className="safety-strip"><div className="safety-icon"><Heart size={18} /></div><div><strong>You don’t have to figure everything out alone.</strong><p>Explore general pathways to human support, whenever you’re ready.</p></div><Link href="/support">Find support <ArrowRight size={15} /></Link></div>
  </div>;
}
function PathCard({ href, icon, number, title, copy, style, action }: { href: string; icon: ReactNode; number: string; title: string; copy: string; style: string; action: string }) {
  return <Link href={href} className={`path-card ${style}`}><div className="path-top"><span className="path-icon">{icon}</span><span className="path-number">{number}</span></div><h3>{title}</h3><p>{copy}</p><span className="path-action">{action}<ArrowRight size={15} /></span></Link>;
}

function MoodQuickCheckin() {
  const { data, setData } = useStore();
  const existing = data.moods.find((m) => m.date === today());
  const [mood, setMood] = useState(existing?.mood ?? '');
  const [intensity, setIntensity] = useState(existing?.intensity ?? 3);
  const [reasons, setReasons] = useState<string[]>(existing?.reasons ?? []);
  const [message, setMessage] = useState('');
  const toggle = (reason: string) => setReasons((r) => r.includes(reason) ? r.filter((x) => x !== reason) : [...r, reason]);
  const save = () => {
    if (!mood) { setMessage('Choose the feeling that feels closest.'); return; }
    const item: MoodEntry = { id: existing?.id ?? crypto.randomUUID(), date: today(), mood, intensity, reasons };
    setData((d) => ({ ...d, moods: [item, ...d.moods.filter((m) => m.date !== today())] }));
    setMessage('Your check-in is saved on this device.');
  };
  return <Card className="mood-quick"><div className="quick-head"><div><div className="eyebrow">TODAY’S CHECK-IN</div><h2>What’s here for you today?</h2></div><span className="privacy-hint"><LockKeyhole size={14} /> Saved on this device</span></div><div className="mood-options quick-moods" role="group" aria-label="Choose a mood">{moods.map((m) => <button key={m.name} className={`mood-choice ${m.color} ${mood === m.name ? 'chosen' : ''}`} onClick={() => { setMood(m.name); setMessage(''); }} aria-pressed={mood === m.name}><span className="mood-orb"><span /></span><span>{m.word}</span></button>)}</div><div className="quick-controls"><div className="quick-intensity"><strong>Intensity</strong><div className="intensity-scale">{[1,2,3,4,5].map((i) => <button key={i} className={i <= intensity ? 'filled' : ''} onClick={() => setIntensity(i)} aria-label={`Intensity ${i}`} aria-pressed={intensity === i}>{i}</button>)}</div></div><div className="quick-reasons"><strong>What may be shaping it? <span className="muted">Optional</span></strong><div className="chip-list">{reasonsList.map((r) => <button className={`chip ${reasons.includes(r) ? 'selected' : ''}`} key={r} onClick={() => toggle(r)} aria-pressed={reasons.includes(r)}>{reasons.includes(r) && <Check size={12} />}{r}</button>)}</div></div><Button onClick={save} disabled={!mood}><Check size={15} /> Save check-in</Button></div>{message && <p role="status" className="form-notice">{message}</p>}</Card>;
}

function MoodPage() {
  const { data, setData } = useStore();
  const recent = [...data.moods].sort((a, b) => b.date.localeCompare(a.date));
  const mean = recent.length ? (recent.reduce((n, m) => n + m.intensity, 0) / recent.length).toFixed(1) : '—';
  return <div className="page-content">
    <Heading eyebrow="NOTICE YOUR PATTERNS" title="Mood, over time." sub="A gentle record of the days. There’s no score to reach." right={<Link href="/" className="button button-primary"><Plus size={16} /> Check in today</Link>} />
    <div className="stats-row"><Card className="stat-card"><span className="stat-label">CHECK-INS</span><strong>{recent.length}</strong><span className="stat-foot">moments recorded</span></Card><Card className="stat-card"><span className="stat-label">AVERAGE INTENSITY</span><strong>{mean}<small>/5</small></strong><span className="stat-foot">across all check-ins</span></Card><Card className="stat-card"><span className="stat-label">MOST RECENT</span><strong className="stat-word">{recent[0]?.mood ?? 'Not yet'}</strong><span className="stat-foot">{recent[0] ? dateLabel(recent[0].date) : 'Your first check-in is yours to begin'}</span></Card></div>
    <Card className="chart-card"><div className="section-top"><div><div className="eyebrow">YOUR RECENT CHECK-INS</div><h2>A few days at a glance</h2></div><span className="chart-caption">Mood intensity, 1–5</span></div>
      {recent.length ? <div className="mood-chart" aria-label="Mood entries chart">{recent.slice(0, 10).reverse().map((m) => <div className="chart-column" key={m.id}><span className="chart-value">{m.intensity}</span><div className={`chart-bar ${moods.find((x) => x.name === m.mood)?.color ?? 'mood-okay'}`} style={{ height: `${25 + m.intensity * 15}px` }} title={`${m.mood}, intensity ${m.intensity}`} /><span className="chart-day">{new Date(`${m.date}T12:00:00`).toLocaleDateString('en', { weekday: 'short' })}</span></div>)}</div> : <EmptyState icon={<Activity size={22} />} title="Your story starts with a moment." copy="Check in when you feel ready. Over time, you may notice what tends to shape your days." action={<Link href="/" className="text-link">Make your first check-in <ArrowRight size={14} /></Link>} />}
      <div className="chart-legend">{moods.map((m) => <span key={m.name}><i className={m.color} />{m.name}</span>)}</div>
    </Card>
    <Card className="history-card"><div className="section-top"><div><div className="eyebrow">THE LITTLE DETAILS</div><h2>Check-in history</h2></div><span className="muted">{recent.length} {recent.length === 1 ? 'entry' : 'entries'}</span></div>
      {recent.length ? <div className="history-list">{recent.map((m) => <div className="history-row" key={m.id}><div className={`history-dot ${moods.find((x) => x.name === m.mood)?.color ?? ''}`}><span /></div><div className="history-date"><strong>{dateLabel(m.date)}</strong><span>{m.mood} · intensity {m.intensity} of 5</span></div><div className="history-reasons">{m.reasons.length ? m.reasons.map((r) => <span key={r}>{r}</span>) : <span>No notes added</span>}</div><button className="icon-button danger-icon" aria-label={`Delete check-in from ${dateLabel(m.date)}`} onClick={() => setData((d) => ({ ...d, moods: d.moods.filter((x) => x.id !== m.id) }))}><Trash2 size={16} /></button></div>)}</div> : <p className="muted history-empty">Nothing here yet. Each check-in can help you notice patterns in your own time.</p>}
    </Card>
    <p className="gentle-note"><ShieldCheck size={15} /> Mood history is stored only in this browser on this device. It is not a clinical record.</p>
  </div>;
}

function EmptyState({ icon, title, copy, action }: { icon: ReactNode; title: string; copy: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><h3>{title}</h3><p>{copy}</p>{action}</div>;
}

function PracticePage() {
  const [exercise, setExercise] = useState<'breath' | 'ground'>('breath');
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [groundStep, setGroundStep] = useState(0);
  useEffect(() => {
    if (!running || exercise !== 'breath') return;
    const timer = window.setInterval(() => setSeconds((s) => { if (s <= 1) { setRunning(false); return 0; } return s - 1; }), 1000);
    return () => window.clearInterval(timer);
  }, [running, exercise]);
  const reset = () => { setRunning(false); setSeconds(60); setGroundStep(0); };
  const groundPrompts = ['Name five things you can see around you.', 'Notice four things you can feel — your feet on the floor, or air on your skin.', 'Listen for three sounds, near or far.', 'Notice two things you can smell, or one slow breath.', 'Name one thing you can taste, or one kind thing you can say to yourself.'];
  const phase = seconds === 60 ? 'Settle in' : Math.ceil(seconds / 8) % 2 ? 'Breathe in gently' : 'Breathe out slowly';
  return <div className="page-content">
    <Heading eyebrow="A SMALL PAUSE" title="Come back to now." sub="No special skills needed. Take what helps, leave the rest." />
    <div className="practice-layout">
      <Card className="practice-card"><div className="practice-switch" role="tablist"><button role="tab" aria-selected={exercise === 'breath'} className={exercise === 'breath' ? 'selected' : ''} onClick={() => { setExercise('breath'); reset(); }}><Waves size={16} /> Breathing</button><button role="tab" aria-selected={exercise === 'ground'} className={exercise === 'ground' ? 'selected' : ''} onClick={() => { setExercise('ground'); reset(); }}><Compass size={16} /> Grounding</button></div>
        {exercise === 'breath' ? <div className="breath-exercise"><div className={`breath-orbit ${running ? 'breathing' : ''}`}><div className="breath-orbit-inner"><Flower2 size={28} strokeWidth={1.4} /><span>{running ? phase : seconds === 0 ? 'Well done' : 'A quiet minute'}</span></div></div><div className="timer-readout"><span>{String(Math.floor(seconds / 60)).padStart(2, '0')}</span><i>:</i><span>{String(seconds % 60).padStart(2, '0')}</span><small>remaining</small></div><p className="exercise-hint">{seconds === 0 ? 'Take a moment to notice how you feel.' : 'Let the breath find its own easy rhythm.'}</p><div className="exercise-controls">{seconds === 0 ? <Button onClick={reset}><RotateCcw size={16} /> Start again</Button> : <Button onClick={() => setRunning((v) => !v)}>{running ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {seconds === 60 ? 'Begin breathing' : 'Continue'}</>}</Button>}<button className="text-button" onClick={reset}>Reset</button></div></div>
          : <div className="ground-exercise"><span className="step-count">STEP {Math.min(groundStep + 1, 5)} <span>OF 5</span></span><div className="ground-mark"><Compass size={26} /></div><h2>{groundStep >= 5 ? 'You made it back to this moment.' : groundPrompts[groundStep]}</h2><p>{groundStep >= 5 ? 'Take one more breath, and notice what is around you.' : 'Take your time. You can skip anything that does not feel comfortable.'}</p><div className="ground-progress">{groundPrompts.map((_, i) => <span key={i} className={i < groundStep ? 'complete' : i === groundStep ? 'current' : ''} />)}</div><Button onClick={() => setGroundStep((s) => s >= 5 ? 0 : s + 1)}>{groundStep >= 5 ? 'Begin again' : groundStep === 4 ? 'Finish grounding' : 'Next step'} <ArrowRight size={16} /></Button></div>}
      </Card>
      <div className="practice-aside"><div className="eyebrow">A GENTLE REMINDER</div><h2>You’re allowed to pause.</h2><p>There’s no perfect way to do this. If focusing on your breath feels uncomfortable, try grounding instead, or simply look around and name what you notice.</p><div className="aside-divider" /><div className="aside-tip"><span><Clock3 size={16} /></span><p><strong>Short is enough.</strong><br />A single slow breath counts.</p></div><div className="aside-tip"><span><Heart size={16} /></span><p><strong>Make it yours.</strong><br />Stop or switch whenever you want.</p></div></div>
    </div>
    <div className="practice-foot"><LockKeyhole size={15} /> These are simple reflection exercises, not medical treatment or crisis support.</div>
  </div>;
}

function JournalPage() {
  const { data, setData } = useStore();
  const [body, setBody] = useState('');
  const [prompt, setPrompt] = useState('What is taking up space in your mind today?');
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const prompts = ['What is taking up space in your mind today?', 'What is one thing you would like to set down for a while?', 'When did you feel most like yourself recently?', 'What would you say to a friend feeling the way you do?'];
  const save = () => {
    if (!body.trim()) { setNotice('Add a few words before saving.'); return; }
    const item: JournalEntry = { id: editing ?? crypto.randomUUID(), date: editing ? data.journals.find((j) => j.id === editing)?.date ?? today() : today(), prompt, body: body.trim() };
    setData((d) => ({ ...d, journals: [item, ...d.journals.filter((j) => j.id !== item.id)] }));
    setBody(''); setEditing(null); setNotice('Your reflection is saved on this device.');
  };
  const edit = (item: JournalEntry) => { setBody(item.body); setPrompt(item.prompt); setEditing(item.id); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return <div className="page-content">
    <Heading eyebrow="A PLACE TO PUT IT DOWN" title="Your journal." sub="Write for yourself. There’s no need to make it neat or complete." />
    <div className="journal-layout">
      <Card className="journal-compose"><div className="compose-head"><span className="compose-icon"><Feather size={18} /></span><div><div className="eyebrow">{editing ? 'EDIT REFLECTION' : 'A PLACE TO BEGIN'}</div><span className="muted">{new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</span></div></div><label className="field-label" htmlFor="journal-prompt">A gentle prompt</label><select id="journal-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)}>{prompts.map((p) => <option key={p}>{p}</option>)}</select><label className="field-label" htmlFor="journal-body">Your thoughts</label><textarea id="journal-body" value={body} onChange={(e) => { setBody(e.target.value); setNotice(''); }} placeholder="Start anywhere. A few words are enough." rows={8} maxLength={4000} /><div className="compose-bottom"><span className="privacy-hint"><LockKeyhole size={14} /> Stays in this browser · {body.length}/4000</span><div className="compose-actions">{editing && <button className="text-button" onClick={() => { setBody(''); setEditing(null); }}>Cancel edit</button>}<Button onClick={save}><Check size={15} /> {editing ? 'Update reflection' : 'Save reflection'}</Button></div></div>{notice && <p className="form-notice" role="status">{notice}</p>}</Card>
      <aside className="journal-aside"><div className="journal-aside-art"><div className="art-sun" /><div className="art-line line-one" /><div className="art-line line-two" /><span>your own<br />quiet corner</span></div><div className="eyebrow">A NOTE TO SELF</div><p>“You can come back to this later. Or not at all. This page belongs to you.”</p><span className="muted small-copy">A reflection is for you, not for anyone else.</span></aside>
    </div>
    <div className="section-line journal-section"><div><div className="eyebrow">LOOKING BACK</div><h2>Your reflections</h2></div><span className="muted">{data.journals.length} saved</span></div>
    {data.journals.length ? <div className="journal-list">{[...data.journals].sort((a, b) => b.date.localeCompare(a.date)).map((item) => <article className="journal-entry" key={item.id}><div className="entry-date">{dateLabel(item.date)}</div><h3>{item.prompt}</h3><p>{item.body}</p><div className="entry-actions"><button className="text-button" onClick={() => edit(item)}>Edit</button><button className="text-button danger-text" onClick={() => { if (window.confirm('Delete this reflection from this device?')) setData((d) => ({ ...d, journals: d.journals.filter((j) => j.id !== item.id) })); }}>Delete</button></div></article>)}</div> : <EmptyState icon={<BookHeart size={22} />} title="A blank page can be a good beginning." copy="Your reflections will appear here when you choose to save one. There’s no pressure to write every day." />}
  </div>;
}

const lessons = [
  { tag: 'THE BASICS', title: 'Feelings are information, not instructions.', copy: 'A feeling can tell you something matters without deciding what you must do next. You can notice it, name it, and give yourself a moment before choosing what comes next.', time: '2 min read', icon: <Flower2 size={19} /> },
  { tag: 'SMALL PRACTICES', title: 'A pause can be smaller than you think.', copy: 'You do not need a special place or a long stretch of time. Try noticing three things around you, loosening your shoulders, or taking one comfortable breath. Small actions can make a little room.', time: '2 min read', icon: <Waves size={19} /> },
  { tag: 'SELF-KINDNESS', title: 'Talk to yourself like someone you care about.', copy: 'When a day feels hard, harsh self-talk can add another weight. Try a gentler question: “What would help me get through the next ten minutes?” It is okay if the answer is rest, help, or simply less pressure.', time: '3 min read', icon: <Heart size={19} /> },
  { tag: 'CONNECTION', title: 'Reaching out can start with one sentence.', copy: 'You might say, “I have a lot on my mind. Could you listen for a little while?” You do not have to explain everything at once. Choose someone you feel safe talking with.', time: '2 min read', icon: <BookHeart size={19} /> },
];
function LearnPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'The basics', 'Small practices', 'Self-kindness', 'Connection'];
  const visible = lessons.filter((l) => filter === 'All' || l.tag.toLowerCase() === filter.toLowerCase());
  return <div className="page-content">
    <Heading eyebrow="GENTLE NOTES FOR EVERYDAY LIFE" title="Learn at your own pace." sub="No jargon, no tests. Just a few ideas you can take or leave." />
    <div className="learn-intro"><div><span className="learn-spark"><Sparkles size={18} /></span><div><strong>There is no one right way to feel.</strong><p>These short reads offer everyday ideas, not diagnosis or treatment.</p></div></div><span className="learn-count">4 NOTES <span>·</span> 2–3 MIN EACH</span></div>
    <div className="filter-row" role="group" aria-label="Filter learning notes">{categories.map((c) => <button key={c} className={`filter-chip ${filter === c ? 'active' : ''}`} onClick={() => { setFilter(c); setOpen(null); }}>{c}</button>)}</div>
    <div className="lesson-list">{visible.map((lesson) => { const idx = lessons.indexOf(lesson); return <article className={`lesson-card ${open === idx ? 'expanded' : ''}`} key={lesson.title}><button className="lesson-toggle" onClick={() => setOpen(open === idx ? null : idx)} aria-expanded={open === idx}><span className="lesson-icon">{lesson.icon}</span><span className="lesson-main"><small>{lesson.tag}</small><strong>{lesson.title}</strong><span>{lesson.time}</span></span><span className="lesson-chevron">{open === idx ? <X size={17} /> : <Plus size={17} />}</span></button>{open === idx && <div className="lesson-content"><p>{lesson.copy}</p><Link href="/journal" className="text-link">Reflect on this <ArrowRight size={14} /></Link></div>}</article>; })}</div>
    <div className="learn-foot"><BookOpen size={18} /><p><strong>Keep what fits. Leave what doesn’t.</strong><br />If you are struggling, learning on a screen may not be enough. Talking with a trusted person or a qualified health worker can be a good next step.</p><Link href="/support">Explore support <ArrowRight size={14} /></Link></div>
  </div>;
}

function SupportPage() {
  return <div className="page-content">
    <Heading eyebrow="HUMAN SUPPORT, WHEN YOU’RE READY" title="You deserve support." sub="This page offers general ideas for finding help. It is not a directory of verified local providers." />
    <section className="support-hero"><div className="support-hero-icon"><Heart size={22} /></div><div><span className="eyebrow light-eyebrow">A FIRST STEP CAN BE SMALL</span><h2>You don’t have to carry it alone.</h2><p>Consider reaching out to someone you trust, or speaking with a qualified health worker about what you’re experiencing.</p></div><div className="support-stamp"><span>human<br />connection</span><Heart size={22} /></div></section>
    <div className="support-grid">
      <Card className="support-option"><span className="support-number">01</span><span className="support-option-icon"><Heart size={19} /></span><h3>Someone you trust</h3><p>A friend, family member, faith or community leader, or another person who treats you with care may be a place to start.</p><div className="support-example"><span className="eyebrow">YOU COULD SAY</span><p>“I’ve had a lot on my mind. Could we talk for a little while?”</p></div></Card>
      <Card className="support-option"><span className="support-number">02</span><span className="support-option-icon sage"><Activity size={19} /></span><h3>A health worker</h3><p>Consider asking a health worker at a nearby clinic or health facility about emotional wellbeing and what support may be available.</p><div className="support-example"><span className="eyebrow">A QUESTION TO ASK</span><p>“Who can I speak with about how I’ve been feeling?”</p></div></Card>
      <Card className="support-option"><span className="support-number">03</span><span className="support-option-icon gold"><Compass size={19} /></span><h3>Finding a next step</h3><p>If one person or place is not able to help, it is okay to ask what other options are available. You deserve to be treated with respect.</p><div className="support-example"><span className="eyebrow">YOU CAN ASK</span><p>“Is there another person or service you recommend I try?”</p></div></Card>
    </div>
    <section className="urgent-panel"><div className="urgent-symbol"><CircleHelp size={22} /></div><div><div className="eyebrow">IF THERE IS IMMEDIATE DANGER</div><h2>Your safety comes first.</h2><p>If you or someone else may be in immediate danger, contact a trusted person now and go to the nearest health facility or seek local emergency support where available. Stay with someone safe if you can.</p><p className="urgent-note">MAWIBO is not crisis care. We do not provide emergency response, and this prototype does not have verified local hotline or provider contacts.</p></div></section>
    <div className="support-disclosure"><ShieldCheck size={18} /><p><strong>We want to be honest about what we know.</strong> Local contacts and services have not yet been independently verified for this prototype, so we have not listed phone numbers or named providers. Please use trusted local sources to confirm available care.</p></div>
    <p className="gentle-note"><LockKeyhole size={15} /> Nothing you share in this prototype is sent to a provider or support service.</p>
  </div>;
}

function SettingsPage() {
  const { data, setData } = useStore();
  const [cleared, setCleared] = useState(false);
  const clear = () => {
    if (!window.confirm('Clear all mood check-ins, journal reflections, and settings saved in this browser? This cannot be undone.')) return;
    setData(freshStore); localStorage.removeItem(KEY); setCleared(true);
  };
  return <div className="page-content">
    <Heading eyebrow="YOUR SPACE, YOUR CHOICES" title="Privacy & settings." sub="A few simple controls for this device. Nothing here connects to an account." />
    <Card className="privacy-banner"><span className="privacy-banner-icon"><LockKeyhole size={22} /></span><div><div className="eyebrow">PLEASE READ</div><h2>Your data stays in this browser.</h2><p>This prototype stores your mood check-ins, journal reflections, and choices in local browser storage on this device. That data is <strong>not encrypted clinical record storage</strong> and is not sent to a server. Avoid entering highly sensitive information. Anyone with access to this device or browser profile may be able to view it.</p></div></Card>
    <div className="settings-layout"><div className="settings-main">
      <div className="settings-section-head"><div><div className="eyebrow">PREFERENCES</div><h2>Your experience</h2></div></div>
      <Card className="setting-row"><span className="setting-icon"><Sun size={18} /></span><div className="setting-copy"><strong>Gentle reminders</strong><p>Keep a reminder preference on this device. This prototype does not send notifications.</p></div><button className={`toggle ${data.settings.reminders ? 'on' : ''}`} role="switch" aria-checked={data.settings.reminders} aria-label="Gentle reminders" onClick={() => setData((d) => ({ ...d, settings: { ...d.settings, reminders: !d.settings.reminders } }))}><span /></button></Card>
      <Card className="setting-row"><span className="setting-icon"><Moon size={18} /></span><div className="setting-copy"><strong>Reduce motion</strong><p>Use a quieter, less animated experience where possible.</p></div><button className={`toggle ${data.settings.reducedMotion ? 'on' : ''}`} role="switch" aria-checked={data.settings.reducedMotion} aria-label="Reduce motion" onClick={() => setData((d) => ({ ...d, settings: { ...d.settings, reducedMotion: !d.settings.reducedMotion } }))}><span /></button></Card>
      <div className="settings-section-head data-head"><div><div className="eyebrow">YOUR LOCAL DATA</div><h2>Clear this device</h2></div></div>
      <Card className="clear-card"><div className="clear-card-top"><span className="clear-icon"><Trash2 size={19} /></span><div><strong>Clear all saved data</strong><p>Remove {data.moods.length} mood {data.moods.length === 1 ? 'check-in' : 'check-ins'} and {data.journals.length} journal {data.journals.length === 1 ? 'reflection' : 'reflections'} from this browser, along with saved preferences.</p></div></div><Button variant="danger" onClick={clear}><Trash2 size={15} /> Clear all data</Button>{cleared && <p className="clear-confirm" role="status"><Check size={15} /> Local data cleared from this device.</p>}</Card>
    </div><aside className="settings-aside"><div className="aside-art-lock"><ShieldCheck size={26} /></div><div className="eyebrow">A CLEAR PROMISE</div><h3>Private by design.<br />Honest about limits.</h3><p>This is a frontend-only prototype. Your data does not leave this browser through the app. Browser backups, shared devices, or browser data clearing may affect access to your saved entries.</p><Link href="/support" className="text-link">Support & safety <ArrowRight size={14} /></Link></aside></div>
  </div>;
}
function NotFound() { return <div className="not-found"><span className="empty-icon"><Flower2 size={22} /></span><h1>That page isn’t here.</h1><p>Let’s find your way back to a familiar place.</p><Link href="/" className="button button-primary">Return home <ArrowRight size={16} /></Link></div>; }

export default App;
