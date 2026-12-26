import React, { useState } from 'react';

const experiences = {
  'nava-secret-heart-pin': 'secret',
  'nava-bit-love-mail': 'mail',
  'nava-analog-memory': 'film',
  'nava-scratch-ticket': 'scratch',
  'nava-escape-room': 'escape',
  'nava-retro-cassette': 'cassette',
  'nava-travel-map': 'travel',
  'nava-hacker-terminal': 'terminal',
  'nava-bloom-garden': 'garden',
  'nava-three-d-tarot': 'tarot',
  'nava-scrapbook': 'scrapbook',
  'nava-surprise-wheel': 'wheel',
};

const base = 'mx-auto my-6 w-full max-w-md overflow-hidden rounded-[28px] border p-5 shadow-[0_24px_70px_-35px_rgba(0,0,0,.45)]';
const Button = ({ children, onClick, disabled }) => <button type="button" disabled={disabled} onClick={onClick} className="rounded-full bg-[#16B8AA] px-5 py-2.5 text-sm font-extrabold text-[#10252a] transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50">{children}</button>;

export default function PremiumTemplateExperience({ templateSlug, title, subtitle, message, coverUrl, galleryUrls = [], unlockPin = '' }) {
  const [unlocked, setUnlocked] = useState(false);
  const [value, setValue] = useState('');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [flipped, setFlipped] = useState([]);
  const [prize, setPrize] = useState('');
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState(false);
  const mode = experiences[templateSlug];
  if (!mode) return null;
  const photos = [coverUrl, ...galleryUrls].filter(Boolean);
  const image = photos[step % Math.max(photos.length, 1)] || coverUrl;

  const panel = (className, children) => <section className={className}>{children}</section>;

  if (mode === 'secret') return panel(base+' border-rose-300/20 bg-gradient-to-br from-[#21101f] via-[#38172d] to-[#100d19] text-rose-50 text-center', <>
    <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full border border-rose-300/40 bg-rose-300/10 text-4xl shadow-[0_0_45px_rgba(231,45,103,.25)] animate-pulse">♥</div>
    <p className="text-xs tracking-[.25em] text-rose-200">A SECRET FOR YOU</p><h3 className="mt-2 text-2xl font-black">{title}</h3>
    {!unlocked ? <div className="mt-5 space-y-3"><p className="text-sm text-rose-100/75">رمز چهاررقمی را وارد کن تا پیام باز شود.</p><input aria-label="رمز دعوت‌نامه" inputMode="numeric" maxLength={4} value={value} onChange={e=>{setValue(e.target.value.replace(/\D/g,'').slice(0,4));setError(false);}} className="mx-auto block w-36 rounded-xl border border-rose-200/20 bg-black/30 px-4 py-3 text-center text-xl tracking-[.5em] text-white" /><Button onClick={()=>{if(unlockPin && value===String(unlockPin))setUnlocked(true);else setError(true);}}>باز کردن قلب</Button>{error&&<p role="alert" className="text-xs text-rose-300">رمز واردشده صحیح نیست.</p>}</div>:<p className="mt-5 rounded-2xl bg-white/10 p-4 text-sm leading-8">{message || subtitle}</p>}
  </>);
  if (mode === 'mail') return panel(base+' border-pink-200/40 bg-gradient-to-br from-[#fff4f8] to-[#d9f3f5] text-slate-800 text-center', <>
    <div className="mb-4 text-xs font-bold tracking-[.25em] text-pink-600">PIXEL LOVE MAIL</div><button onClick={()=>setUnlocked(v=>!v)} className="mx-auto grid aspect-[1.4] w-full max-w-[270px] place-items-center border-4 border-dashed border-pink-400 bg-white shadow-xl transition hover:-translate-y-1"><span className="text-6xl">{unlocked?'💌':'✉️'}</span><span className="mt-2 text-xs font-black text-pink-700">{unlocked?'نامه باز شد':'برای باز کردن کلیک کن'}</span></button>{unlocked&&<p className="mt-5 rounded-xl bg-white/80 p-4 text-sm leading-7">{message}</p>}<h3 className="mt-4 text-xl font-black">{title}</h3>
  </>);
  if (mode === 'film') return panel(base+' border-amber-100/20 bg-[#211b18] text-amber-50', <>
    <div className="mb-3 flex items-center justify-between text-[10px] tracking-[.2em] text-amber-200/70"><span>ANALOG MEMORY</span><span>FRAME {String(step+1).padStart(2,'0')}</span></div>{image&&<img src={image} alt="خاطره" className="aspect-[4/3] w-full rounded-lg border-[8px] border-[#d6bd9c] object-cover shadow-2xl"/>}<div className="mt-4 flex items-center justify-between"><h3 className="text-lg font-black">{title}</h3><Button onClick={()=>setStep(v=>v+1)}>فریم بعدی</Button></div><p className="mt-2 text-xs leading-7 text-amber-100/70">{message}</p><div className="mt-4 flex gap-1">{[0,1,2,3,4,5].map(i=><span key={i} className="h-2 flex-1 border-y border-dashed border-amber-200/40 bg-amber-100/10"/>)}</div>
  </>);
  if (mode === 'scratch') return panel(base+' border-amber-300/30 bg-gradient-to-br from-[#21143a] to-[#42215c] text-white text-center', <>
    <p className="text-xs tracking-[.25em] text-amber-200">GOLDEN SURPRISE</p><h3 className="my-4 text-2xl font-black">{title}</h3><button onClick={()=>setUnlocked(true)} className="relative grid min-h-44 w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-amber-200/50 bg-gradient-to-br from-amber-300 to-orange-500 p-6 text-slate-900 shadow-xl">{unlocked?<span className="animate-bounce text-center text-lg font-black">{message || 'سورپرایز تو آماده است ✨'}</span>:<span className="text-center text-sm font-black">برای آشکار شدن جایزه لمس کن<br/><span className="mt-2 block text-4xl">✦</span></span>}</button>
  </>);
  if (mode === 'escape') return panel(base+' border-amber-400/20 bg-[#191918] text-amber-50', <>
    <p className="text-xs tracking-[.25em] text-amber-300">ESCAPE ROOM / CLUE 01</p><h3 className="mt-3 text-2xl font-black">{title}</h3><p className="my-4 rounded-xl border border-amber-300/20 bg-black/30 p-4 text-sm leading-7">سرنخ: زیباترین چیزی که ما را کنار هم نگه می‌دارد چیست؟</p>{!unlocked?<div className="space-y-3"><input value={value} onChange={e=>setValue(e.target.value)} placeholder="پاسخ معما..." className="w-full rounded-xl border border-amber-200/20 bg-black/40 p-3 text-center text-white"/><Button onClick={()=>{if(value.trim()==='عشق')setUnlocked(true);else setError(true);}}>بررسی پاسخ</Button>{error&&<p className="text-xs text-rose-300">این سرنخ هنوز باز نشده است.</p>}</div>:<p className="rounded-xl bg-emerald-400/10 p-4 text-sm leading-7 text-emerald-200">{message}</p>}
  </>);
  if (mode === 'cassette') return panel(base+' border-sky-300/20 bg-gradient-to-br from-[#10283e] to-[#261d2c] text-sky-50', <>
    <p className="text-center text-xs tracking-[.25em] text-sky-200">SIDE A — OUR STORY</p><h3 className="my-3 text-center text-xl font-black">{title}</h3><div className="relative mx-auto grid aspect-[1.6] w-full place-items-center rounded-2xl border-4 border-pink-200/60 bg-gradient-to-br from-pink-300 to-rose-500 shadow-2xl"><div className="absolute inset-x-5 top-5 h-14 rounded-lg bg-slate-900/90"/><div className="flex gap-12"><span className={`h-16 w-16 rounded-full border-[10px] border-slate-800 bg-pink-100 ${playing ? 'animate-spin' : ''}`}/><span className={`h-16 w-16 rounded-full border-[10px] border-slate-800 bg-pink-100 ${playing ? 'animate-spin' : ''}`}/></div><span className="absolute bottom-4 rounded-full bg-white/80 px-4 py-1 text-[10px] font-black text-slate-900">NAVA MIXTAPE</span></div><button onClick={()=>setPlaying(v=>!v)} className="mt-5 w-full rounded-full bg-sky-300 py-3 text-sm font-black text-slate-900">{playing?'توقف انیمیشن نوار':'پخش تجربه نوار'}</button><p className="mt-3 text-center text-xs leading-7 text-sky-100/70">{message}</p>
  </>);
  if (mode === 'travel') return panel(base+' border-orange-900/20 bg-[#f7ead8] text-[#3d2c25]', <>
    <p className="text-xs font-black tracking-[.2em] text-orange-800">OUR JOURNEY MAP</p><h3 className="mt-2 text-2xl font-black">{title}</h3><div className="relative my-6 space-y-4 border-r-2 border-dashed border-orange-500/60 pr-6">{['اولین دیدار','خاطره‌های مشترک','مقصد بعدی'].map((s,i)=><div key={s} className="relative flex items-center justify-between gap-2"><span className="absolute -right-[31px] h-4 w-4 rounded-full border-4 border-orange-700 bg-orange-100"/><span className="text-sm font-bold">{s}</span><span className="text-xs text-orange-800">{i<=step?'✓':'…'}</span></div>)}</div><Button onClick={()=>setStep(v=>(v+1)%3)}>ایستگاه بعدی</Button><p className="mt-4 text-xs leading-7">{message}</p>
  </>);
  if (mode === 'terminal') return panel(base+' border-emerald-400/20 bg-[#061b19] font-mono text-emerald-200', <>
    <div className="mb-4 flex gap-2"><i className="h-3 w-3 rounded-full bg-rose-400"/><i className="h-3 w-3 rounded-full bg-amber-300"/><i className="h-3 w-3 rounded-full bg-emerald-400"/></div><p className="text-xs tracking-[.2em]">NAVA SECURE INVITE</p><h3 className="my-4 text-xl font-black">{title}</h3><div className="min-h-28 rounded-xl bg-black/40 p-4 text-xs leading-8">{['> booting invitation protocol','> authenticating guest token','> decrypting personal message','> access granted ✓'].slice(0,step+1).map(x=><div key={x}>{x}</div>)}</div><Button onClick={()=>setStep(v=>Math.min(3,v+1))}>{step===3?'دسترسی تأیید شد':'اجرای فرمان بعدی'}</Button><p className="mt-3 text-xs leading-7">{message}</p>
  </>);
  if (mode === 'garden') return panel(base+' border-pink-200/30 bg-gradient-to-b from-[#162c2b] to-[#17201b] text-pink-50 text-center', <>
    <p className="text-xs tracking-[.2em] text-pink-200">BLOOM GARDEN</p><h3 className="my-3 text-2xl font-black">{title}</h3><button onClick={()=>setUnlocked(v=>!v)} className="mx-auto block text-8xl transition duration-700 hover:scale-110" style={{filter:unlocked?'drop-shadow(0 0 24px #f4a8d1)':'none',transform:unlocked?'scale(1.12)':'scale(.88)'}}>{unlocked?'🌺':'🌷'}</button><Button onClick={()=>setUnlocked(v=>!v)}>{unlocked?'بستن شکوفه':'شکوفا کردن باغ'}</Button><p className="mt-4 text-sm leading-7 text-pink-100/80">{message}</p>
  </>);
  if (mode === 'tarot') return panel(base+' border-violet-300/20 bg-[#17122d] text-violet-50 text-center', <>
    <p className="text-xs tracking-[.2em] text-amber-200">THREE CARDS / ONE STORY</p><h3 className="my-3 text-xl font-black">{title}</h3><div className="grid grid-cols-3 gap-2">{['آغاز ما','لحظه جشن','آینده'].map((x,i)=><button key={x} onClick={()=>setFlipped(p=>p.includes(i)?p.filter(n=>n!==i):[...p,i])} className="aspect-[3/5] rounded-xl border border-amber-200/40 bg-gradient-to-br from-violet-900 to-indigo-950 p-2 text-xs font-bold shadow-xl transition hover:-translate-y-1">{flipped.includes(i)?<span className="text-amber-200">{i===0?subtitle:message||x}</span>:<span className="text-2xl text-amber-300">✦</span>}</button>)}</div><p className="mt-4 text-xs text-violet-200/70">برای آشکار شدن هر کارت لمسش کن.</p>
  </>);
  if (mode === 'scrapbook') return panel(base+' border-amber-900/20 bg-[#f4ece1] text-[#382a22]', <>
    <div className="mb-3 flex justify-between text-xs font-bold"><span>OUR SCRAPBOOK</span><span>PAGE {step+1}</span></div>{image&&<div className="rotate-[-1deg] rounded-lg bg-white p-3 shadow-xl"><img src={image} alt="صفحه آلبوم" className="aspect-[4/3] w-full rounded object-cover"/><p className="mt-3 text-center text-xs leading-7">{message}</p></div>}<div className="mt-4 flex justify-between"><Button onClick={()=>setStep(v=>Math.max(0,v-1))}>صفحه قبل</Button><Button onClick={()=>setStep(v=>v+1)}>صفحه بعد</Button></div><h3 className="mt-4 text-center text-lg font-black">{title}</h3>
  </>);
  return panel(base+' border-fuchsia-300/20 bg-gradient-to-br from-[#1d1245] to-[#34144b] text-white text-center', <>
    <p className="text-xs tracking-[.2em] text-fuchsia-200">SURPRISE WHEEL</p><h3 className="my-3 text-2xl font-black">{title}</h3><div className="mx-auto grid h-48 w-48 place-items-center rounded-full border-[12px] border-fuchsia-300/50 bg-[conic-gradient(#f472b6_0_25%,#fbbf24_25%_50%,#a78bfa_50%_75%,#34d399_75%)] shadow-2xl transition-transform duration-[1200ms] ease-out" style={{transform:'rotate('+rotation+'deg)'}}><div className="grid h-20 w-20 place-items-center rounded-full bg-[#1d1245] text-xs font-black text-amber-200">NAVA</div></div><Button onClick={()=>{setPrize('');setRotation(v=>v+1080+Math.floor(Math.random()*360));setTimeout(()=>setPrize(['یک پیام ویژه','یک خاطره تازه','یک سورپرایز شیرین'][Math.floor(Math.random()*3)]),1200);}}>چرخاندن گردونه</Button>{prize&&<p className="mt-4 rounded-xl bg-white/10 p-3 text-sm font-bold text-amber-200">{prize}</p>}<p className="mt-3 text-xs leading-7">{message}</p>
  </>);
}
