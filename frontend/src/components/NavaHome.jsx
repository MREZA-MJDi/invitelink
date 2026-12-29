import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUpLeft, ChevronLeft, ChevronRight, CircleHelp, Gift, Heart, Instagram, Menu, Play, Send, ShieldCheck, Sparkles, WandSparkles, Zap, X } from "lucide-react";
import { templates as initialTemplates } from "../data/templates.js";
import { getTemplates } from "../api/client.js";
import "./NavaHome.css";

const filters = [{ label: "همه", value: "all" }, { label: "عروسی", value: "wedding" }, { label: "جشن و تولد", value: "celebration" }, { label: "مناسبت خاص", value: "special" }];
const benefits = [
  { icon: Zap, title: "تحویل سریع", text: "مسیر سفارش روشن و بدون پیچیدگی" },
  { icon: WandSparkles, title: "شخصی‌سازی کامل", text: "هماهنگ با سلیقه و داستان شما" },
  { icon: ShieldCheck, title: "کیفیت و اطمینان", text: "بازبینی و تأیید پیش از تحویل" },
  { icon: Heart, title: "برای لحظه‌های شما", text: "طراحی‌شده با توجه به جزئیات" }
];
const faqs = [
  ["در حال حاضر چند قالب آماده وجود دارد؟", "در شروع، سه قالب منتخب در گالری قرار گرفته‌اند. قالب‌های دیگر پس از آماده‌سازی به مجموعه اضافه می‌شوند."],
  ["آیا امکان تغییر رنگ و متن وجود دارد؟", "بله؛ جزئیات متن، نام‌ها، تاریخ و رنگ‌بندی در فرایند شخصی‌سازی قابل هماهنگی هستند."],
  ["لینک دعوت و کارت هدیه قابل سفارش هستند؟", "این محصولات هنوز آماده عرضه نیستند و فعلاً امکان سفارش آن‌ها فعال نشده است."],
  ["چطور سفارش طراحی اختصاصی بدهم؟", "از فرم پایین صفحه برای توضیح ایده و ثبت راه ارتباطی استفاده کنید."]
];

function Sidebar() {
  const [open, setOpen] = useState(false);
  const links = [{ label: "خانه", href: "/#hero" }, { label: "گالری قالب‌ها", href: "/gallery" }, { label: "امکانات", href: "/#benefits" }, { label: "مراحل سفارش", href: "/#process" }, { label: "پرسش‌ها", href: "/#faq" }, { label: "ارتباط", href: "/#contact" }];
  return <>
    <button className="nava-mobile-toggle" onClick={() => setOpen(v => !v)} aria-label={open ? "بستن منو" : "باز کردن منو"}>{open ? <X/> : <Menu/>}</button>
    {open && <button className="nava-sidebar-backdrop" onClick={() => setOpen(false)} aria-label="بستن منو"/>}
    <aside className={`nava-sidebar ${open ? "is-open" : ""}`}>
      <a href="/" className="nava-brand"><span className="nava-brand-icon"><Gift size={27}/></span><strong>Nava</strong><small>GIFT & INVITE</small></a>
      <nav>{links.map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}</nav>
      <a className="nava-watch" href="/gallery"><span><Play size={15} fill="currentColor"/></span>مشاهده دمو</a>
      <div className="nava-social"><a href="#contact" aria-label="اینستاگرام"><Instagram size={17}/></a><a href="#contact" aria-label="تلگرام"><Send size={17}/></a></div>
    </aside>
  </>;
}

function Hero() {
  return <section className="nava-hero" id="hero">
    <div className="hero-atmosphere" aria-hidden="true"><span className="hero-ribbon hero-ribbon--one"/><span className="hero-ribbon hero-ribbon--two"/><span className="hero-sun"/></div>
    <div className="hero-topline"><span>THE ART OF INVITATION</span><span>NO. 01 — NAVA COLLECTION</span></div>
    <div className="hero-copy"><span className="nava-kicker"><i/> GIFT & INVITE STUDIO</span><h1>برای لحظه‌هایی<br/><em>که می‌مانند.</em></h1><p>دعوت‌نامه‌هایی با امضای شما؛ از یک ایده‌ی ساده تا تجربه‌ای که فراموش نمی‌شود.</p><div className="hero-actions"><a href="/gallery" className="nava-button">گشت‌وگذار در گالری <ArrowLeft size={17}/></a><a href="#process" className="nava-text-link">مسیر سفارش <ArrowDown size={15}/></a></div></div>
    <div className="hero-art" aria-label="ترکیب هنری کارت‌های دعوت"><div className="hero-art-card hero-art-card--back"><span>AN INVITATION TO</span><b>beautiful<br/>beginnings</b><i>✳</i></div><div className="hero-art-card hero-art-card--front"><span>NAVA / PRIVATE EVENT</span><strong>لحظه‌ی ما</strong><small>یک روز، یک خاطره، یک آغاز</small><i>✦</i></div><div className="hero-art-orbit"/></div>
    <div className="hero-foot"><span>DESIGNED TO BE REMEMBERED</span><span>SCROLL TO EXPLORE ↓</span></div>
  </section>;
}

function Artwork({ tone = "sunset", compact = false }) {
  return <div className={`nava-artwork nava-artwork--${tone} ${compact ? "is-compact" : ""}`}><span className="artwork-glow"/><span className="artwork-horizon"/><span className="artwork-land"/><div className="artwork-card"><small>NAVA / INVITATION</small><b>لحظه‌ها<br/>ماندگارند</b><i>برای شما، با عشق</i></div><span className="artwork-flower">✳</span></div>;
}

function Gallery({ standalone = false }) {
  const [items, setItems] = useState(initialTemplates);
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(initialTemplates[0].id);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    getTemplates({ signal: controller.signal }).then(remote => {
      if (remote.length) {
        const mapped = remote.slice(0, 3).map((item, index) => ({ ...initialTemplates[index % 3], ...item, categorySlug: item.occasion || initialTemplates[index % 3].categorySlug }));
        setItems(mapped);
        setActive(mapped[0]?.id || initialTemplates[0].id);
      }
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  const visible = useMemo(() => filter === "all" ? items : items.filter(item => item.categorySlug === filter), [items, filter]);
  const selected = items.find(item => String(item.id) === String(active)) || items[0];
  const move = direction => {
    const index = items.findIndex(item => String(item.id) === String(selected.id));
    setActive(items[(index + direction + items.length) % items.length].id);
  };
  if (standalone) return <main className="nava-gallery-page"><header className="gallery-page-head"><span className="nava-kicker"><i/> THE NAVA COLLECTION</span><h1>گالری <em>قالب‌ها</em></h1><p>سه طراحی منتخب برای شروع؛ هرکدام قابل شخصی‌سازی و هماهنگ با حال‌وهوای رویداد شما.</p></header><div className="gallery-page-filters">{filters.map(f => <button key={f.value} className={filter === f.value ? "is-active" : ""} onClick={() => setFilter(f.value)}>{f.label}</button>)}</div><div className="gallery-grid">{visible.map(item => <article className="gallery-card" key={item.id}><button className="gallery-card-art" onClick={() => setPreview(item)}><Artwork tone={item.tone}/><span>مشاهده جزئیات <ArrowUpLeft size={15}/></span></button><div className="gallery-card-meta"><small>{item.category}</small><h2>{item.name}</h2><p>{item.summary}</p><button onClick={() => setPreview(item)}>پیش‌نمایش قالب <ArrowLeft size={15}/></button></div></article>)}</div><Preview item={preview} onClose={() => setPreview(null)}/></main>;
  return <section className="nava-gallery" id="gallery"><div className="gallery-filter-row"><div className="gallery-filters">{filters.map(f => <button key={f.value} className={filter === f.value ? "is-active" : ""} onClick={() => {setFilter(f.value); const first = f.value === "all" ? items[0] : items.find(i => i.categorySlug === f.value); if (first) setActive(first.id);}}>{f.label}</button>)}</div><div className="gallery-arrows"><button onClick={() => move(-1)} aria-label="قالب قبلی"><ChevronRight/></button><button onClick={() => move(1)} aria-label="قالب بعدی"><ChevronLeft/></button></div></div>
    <div className="gallery-feature"><div className="gallery-rail"><span><Sparkles/></span><span><Play/></span><span><Heart/></span></div><button className="gallery-feature-art" onClick={() => setPreview(selected)} aria-label="پیش‌نمایش قالب"><Artwork tone={selected.tone}/></button><div className="gallery-feature-copy"><small>{selected.category} · NAVA COLLECTION</small><h2>{selected.name}</h2><p>{selected.summary}</p><div className="gallery-tags"><span>شخصی‌سازی</span><span>طراحی ممتاز</span><span>پیش‌نمایش</span></div><button className="nava-button" onClick={() => setPreview(selected)}><Play size={14} fill="currentColor"/> پیش‌نمایش قالب</button><div className="gallery-thumbs">{items.map(item => <button key={item.id} className={String(active) === String(item.id) ? "is-active" : ""} onClick={() => setActive(item.id)} aria-label={item.name}><Artwork tone={item.tone} compact/></button>)}</div></div></div>
    <div className="gallery-bottom"><span>۰{items.findIndex(i => String(i.id) === String(selected.id)) + 1} / ۰{items.length}</span><span>سه طراحی منتخب؛ با امکان شخصی‌سازی</span><a href="/gallery">مشاهده تمام قالب‌ها <ArrowUpLeft size={15}/></a></div><Preview item={preview} onClose={() => setPreview(null)}/>
  </section>;
}

function Preview({ item, onClose }) {
  if (!item) return null;
  return <div className="nava-modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="nava-modal" role="dialog" aria-modal="true" aria-label={item.name}><button className="nava-modal-close" onClick={onClose} aria-label="بستن"><X/></button><Artwork tone={item.tone}/><div><small>{item.category}</small><h2>{item.name}</h2><p>{item.summary}</p><ul>{(item.features || []).map(x => <li key={x}>✓ {x}</li>)}</ul><strong>{item.priceLabel || "قیمت پس از هماهنگی"}</strong><a href="/#contact" className="nava-button">درخواست شخصی‌سازی <ArrowLeft size={16}/></a></div></section></div>;
}

function Trust() {
  return <section className="nava-trust" id="benefits"><div className="trust-heading"><span className="nava-kicker"><i/> WHY CHOOSE NAVA?</span><h2>ایده‌هایتان را به<br/><em>تجربه‌ای ماندگار</em> تبدیل کنید.</h2></div><div className="trust-items">{benefits.map(({icon: Icon, title, text}) => <article key={title}><span className="trust-icon"><Icon size={25}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>;
}

function LowerSections() {
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({ name: "", contact: "", occasion: "", details: "" });
  const [notice, setNotice] = useState("");
  return <div className="nava-lower">
    <section className="nava-universe"><div className="lower-heading"><span className="nava-kicker"><i/> THE NAVA UNIVERSE</span><h2>یک دنیا راه برای<br/><em>ساختن خاطره</em></h2><p>محصولات نوا به‌تدریج آماده می‌شوند؛ در حال حاضر تمرکز ما روی سه قالب دعوت قابل شخصی‌سازی است.</p></div><div className="universe-grid"><a href="/gallery" className="universe-card is-available"><small>01 / AVAILABLE</small><span>✳</span><h3>قالب‌های دعوت</h3><p>سه طرح منتخب برای شروع؛ آماده بررسی و شخصی‌سازی.</p><b>دیدن قالب‌ها <ArrowLeft size={15}/></b></a><article className="universe-card is-soon"><small>02 / IN THE WORKS</small><span>◇</span><label>به‌زودی</label><h3>لینک دعوت هوشمند</h3><p>تجربه‌ای تعاملی با جزئیات رویداد، موسیقی و لحظه‌های غافلگیرکننده.</p></article><article className="universe-card is-soon"><small>03 / IN THE WORKS</small><span>♡</span><label>به‌زودی</label><h3>لینک و کارت هدیه</h3><p>راهی زیبا برای هدیه‌دادن؛ از پیام شخصی تا تجربه‌ی دریافت هدیه.</p></article></div></section>
    <section className="nava-process" id="process"><div className="lower-heading"><span className="nava-kicker"><i/> THE NAVA FLOW</span><h2>از ایده تا یک <em>دعوت ماندگار</em></h2><p>مسیر ساختن تجربه‌ای شخصی، روشن و ساده است.</p></div><div className="process-grid">{[{n:"01",t:"انتخاب طرح",d:"از میان سه قالب آماده، حال‌وهوای نزدیک به سلیقه‌تان را انتخاب کنید."},{n:"02",t:"شخصی‌سازی",d:"متن، نام‌ها، تاریخ و جزئیات ظاهری را هماهنگ می‌کنیم."},{n:"03",t:"بازبینی و تحویل",d:"نسخه نهایی پس از تأیید شما آماده و تحویل می‌شود."}].map(s=><article key={s.n}><span>{s.n}</span><h3>{s.t}</h3><p>{s.d}</p></article>)}</div></section>
    <section className="nava-contact" id="contact"><div><span className="nava-kicker"><i/> MADE AROUND YOUR IDEA</span><h2>قصه‌ی شما،<br/><em>طراحی خودتان</em></h2><p>اگر ایده‌ای متفاوت در ذهن دارید، جزئیاتش را برای ما بفرستید تا برای هماهنگی با شما در ارتباط باشیم.</p></div><form onSubmit={e => {e.preventDefault(); setNotice("فرم ظاهری آماده است؛ اتصال ثبت درخواست به API در مرحله بعد انجام می‌شود.");}}><label>نام شما<input required value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="نام و نام خانوادگی"/></label><label>راه ارتباطی<input required value={form.contact} onChange={e => setForm({...form,contact:e.target.value})} placeholder="شماره تماس یا ایمیل"/></label><label>نوع مناسبت<input value={form.occasion} onChange={e => setForm({...form,occasion:e.target.value})} placeholder="مثلاً عروسی، جشن یا رویداد"/></label><label>ایده و توضیحات<textarea rows="3" value={form.details} onChange={e => setForm({...form,details:e.target.value})} placeholder="از چیزی که در ذهن دارید بگویید…"/></label><button className="nava-button">ثبت درخواست طراحی <ArrowLeft size={16}/></button>{notice && <p className="form-notice" role="status">{notice}</p>}</form></section>
    <section className="nava-faq" id="faq"><div className="lower-heading"><span className="nava-kicker"><i/> A FEW ANSWERS</span><h2>پرسش‌های <em>شما</em></h2></div><div className="faq-list">{faqs.map(([q,a],i)=><article key={q} className={openFaq===i?"is-open":""}><button onClick={() => setOpenFaq(openFaq===i?-1:i)}><span>{q}</span><b>{openFaq===i?"−":"+"}</b></button>{openFaq===i && <p>{a}</p>}</article>)}</div></section>
    <footer className="nava-footer"><a href="/" className="footer-brand">Nava <small>GIFT & INVITE</small></a><p>برای لحظه‌هایی که ارزش ماندن دارند.</p><nav><a href="/">خانه</a><a href="/gallery">گالری قالب‌ها</a><a href="/#contact">طراحی اختصاصی</a></nav><span>© {new Date().getFullYear()} NAVA. ALL RIGHTS RESERVED.</span></footer>
  </div>;
}

export default function NavaHome({ page }) {
  return <div className="nava-app" dir="rtl"><Sidebar/><main className="nava-main">{page === "gallery" ? <><header className="gallery-page-nav"><a href="/">Nava</a><a href="/">بازگشت به خانه <ArrowLeft size={15}/></a></header><Gallery standalone/></> : <><Hero/><Gallery/><Trust/><LowerSections/></>}</main></div>;
}
