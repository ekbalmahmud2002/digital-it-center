/* =========================================================
   Digital IT Center website
   ---------------------------------------------------------
   সেটআপ: নিচের CFG অংশে Firebase config আর অ্যাডমিন Gmail বসান।
   firebase: null থাকলে সাইট "ডেমো মোডে" চলবে (ডেটা শুধু ব্রাউজারে)।
   ========================================================= */
const CFG = {
  firebase: {
    apiKey: "AIzaSyD-kKTzM4-M3id_sDkjbdIAYkuqvWF-wPM",
    authDomain: "digital-it-center-15640.firebaseapp.com",
    projectId: "digital-it-center-15640",
    storageBucket: "digital-it-center-15640.firebasestorage.app",
    messagingSenderId: "194453177366",
    appId: "1:194453177366:web:5673fc9913353d8da62137",
    measurementId: "G-MLDELQJJPL"
  },
  adminEmails: ['ekbalmahmud2002@gmail.com'], // মূল অ্যাডমিন Gmail (firestore.rules এও একই ইমেইল)
  siteUrl: 'https://digitalitc.com', // ডোমেন লাইভ হলে দিন, যেমন 'https://digitalitcenter.com' (সার্টিফিকেটের QR এ ব্যবহার হয়)
  ai: true,
  aiModels: ['gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest']
};
const MODE = CFG.firebase ? 'live' : 'demo';

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BN = '০১২৩৪৫৬৭৮৯';
const bn = x => String(x ?? '').replace(/\d/g, d => BN[d]);
const num = x => Number(String(x ?? '').replace(/[০-৯]/g, d => BN.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
const money = x => bn(Math.round(num(x)).toLocaleString('en-IN'));
const moneyEn = x => Math.round(num(x)).toLocaleString('en-IN');
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lc = x => String(x || '').trim().toLowerCase();
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (t, en) => { if (!t) return ''; const d = new Date(t); if (isNaN(d)) return String(t); const s = d.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}); return en ? s : bn(s); };
const dmy = t => { const d = new Date(t); if (isNaN(d)) return String(t || ''); return String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0') + '/' + d.getFullYear(); };
const ls = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k, v){ try { localStorage.setItem(k, v); return true; } catch(e){ return false; } }, del(k){ try { localStorage.removeItem(k); } catch(e){} } };
const icons = () => { try { lucide.createIcons(); } catch(e){} };
function toast(m, ms = 2800){ const t = $('#toast'); t.textContent = m; translateDom(t); t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
function modal(html, wide){ const b = $('#modalBox'); b.className = 'modal-box' + (wide ? ' wide' : ''); b.innerHTML = '<button class="modal-x" onclick="closeModal()" aria-label="বন্ধ">✕</button>' + html; $('#modal').hidden = false; icons(); translateDom(b); }
function closeModal(){ $('#modal').hidden = true; $('#modalBox').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
function lightbox(src, cap){ const l = $('#lightbox'); l.innerHTML = `<img src="${esc(src)}" alt=""><p>${esc(cap || '')}</p>`; l.hidden = false; }
$('#lightbox').addEventListener('click', () => $('#lightbox').hidden = true);
document.addEventListener('keydown', e => { if (e.key === 'Escape'){ $('#lightbox').hidden = true; closeModal(); } });
function compressImage(file, max = 1400, q = .82){
  return new Promise((res, rej) => {
    const img = new Image(); img.onerror = rej;
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', q)); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(file);
  });
}
const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('লোড হয়নি: ' + src)); document.head.appendChild(s); });
const authErr = e => ({
  'auth/user-not-found':'এই ইমেইলে কোনো অ্যাকাউন্ট নেই', 'auth/invalid-credential':'ইমেইল বা পাসওয়ার্ড ভুল', 'auth/wrong-password':'পাসওয়ার্ড ভুল',
  'auth/email-already-in-use':'এই ইমেইলে আগেই অ্যাকাউন্ট আছে, লগইন করুন', 'auth/weak-password':'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন', 'auth/invalid-email':'ইমেইল ঠিক নেই',
  'auth/popup-closed-by-user':'লগইন উইন্ডো বন্ধ হয়ে গেছে', 'auth/too-many-requests':'অনেকবার চেষ্টা হয়েছে, একটু পরে চেষ্টা করুন'
}[e && e.code] || (e && e.message) || 'কিছু একটা সমস্যা হয়েছে');

/* number to words (Indian system) for receipts */
function inWords(n){
  n = Math.round(num(n)); if (!n) return 'Zero';
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const two = x => x < 20 ? a[x] : b[Math.floor(x/10)] + (x%10 ? ' ' + a[x%10] : '');
  const three = x => (x >= 100 ? a[Math.floor(x/100)] + ' Hundred' + (x%100 ? ' ' : '') : '') + (x%100 ? two(x%100) : '');
  const parts = []; const cr = Math.floor(n/1e7); n %= 1e7; const lk = Math.floor(n/1e5); n %= 1e5; const th = Math.floor(n/1000); n %= 1000;
  if (cr) parts.push(three(cr) + ' Crore'); if (lk) parts.push(two(lk) + ' Lakh'); if (th) parts.push(two(th) + ' Thousand'); if (n) parts.push(three(n));
  return parts.join(' ');
}

/* ---------------- default content ---------------- */
const DEFAULT_SETTINGS = {
  name: 'Digital IT Center', nameBn: 'ডিজিটাল আইটি সেন্টার',
  tagline: 'Learn • Practice • Grow', heroInterval: 4,
  phone: '01726-208240', phone2: '', whatsapp: '8801726208240', email: '',
  address: 'সোনালী ব্যাংক রোড, শিল্পকলা একাডেমির বিপরীত পাশে, ঝিলটুলী, ফরিদপুর সদর, ফরিদপুর-৭৮০০',
  addressShort: 'ঝিলটুলী, ফরিদপুর',
  addressEn: 'Sonali Bank Road, Opposite Shilpokala Academy, Jhiltuly, Faridpur-7800',
  mapQuery: 'Shilpakala Academy, Jhiltuli, Faridpur',
  facebook: '', youtube: '',
  nsdaReg: 'STP-FAR-004147', nsdaIssued: '29/03/2026', nsdaValid: '28/03/2031',
  tradeLicense: '2026-00453', tictbReg: '165451',
  studentsCount: '5000+', officeHours: 'শনি থেকে বৃহস্পতিবার, সকাল ৯টা থেকে সন্ধ্যা ৭টা',
  ownerName: 'শাকিল', ownerTitle: 'প্রতিষ্ঠাতা ও পরিচালক', ownerPhoto: '',
  ownerMsg: 'আমাদের লক্ষ্য ফরিদপুরের প্রতিটি তরুণকে হাতে-কলমে প্রযুক্তি দক্ষতায় দক্ষ করে আত্মনির্ভরশীল করে তোলা। সরকার নিবন্ধিত প্রতিষ্ঠান হিসেবে আমরা মানসম্মত প্রশিক্ষণ, স্বীকৃত সার্টিফিকেট আর ক্যারিয়ার সাপোর্ট নিশ্চিত করি।',
  bkash: '01726-208240', nagad: '01726-208240', rocket: '', bkashType: 'Personal',
  sslEnabled: false,
  sign1Name: '', sign1Title: 'Registrar', sign1Img: '',
  sign2Name: '', sign2Title: 'Chairman', sign2Img: '',
  certPrefix: 'DIT', receiptNote: 'পরিশোধিত টাকা কোনো অবস্থায় ফেরতযোগ্য নয়। রিসিটটি সংরক্ষণ করুন।'
};
const C = (id, o) => Object.assign({ id, status:'active', category:'nsda', badge:'NSDA Accredited', seats:'25', outcomes:[], modules:[], career:[] }, o);
const DEFAULT_COURSES = [
  C('computer-operation-2', { order:1, title:'Computer Operation', level:'Level 2', titleBn:'কম্পিউটার অপারেশন', icon:'monitor', color:'g4', duration:'৩ মাস', fee:'5000', regularFee:'6000', group:'computer',
    summary:'কম্পিউটারের বেসিক থেকে অফিস অ্যাপ্লিকেশন, টাইপিং, ইন্টারনেট ও ইমেইল। সরকারি/বেসরকারি চাকরির জন্য অপরিহার্য দক্ষতা।',
    outcomes:['কম্পিউটার ও উইন্ডোজ পরিচালনা','বাংলা-ইংরেজি টাইপিং (স্পিড সহ)','MS Word, Excel, PowerPoint','ইন্টারনেট, ইমেইল ও গুগল টুলস','ফাইল ম্যানেজমেন্ট ও প্রিন্টিং','NSDA অ্যাসেসমেন্টের প্রস্তুতি'],
    modules:['কম্পিউটার পরিচিতি ও অপারেটিং সিস্টেম','বাংলা ও ইংরেজি টাইপিং','Microsoft Word: ডকুমেন্ট ও লেটার','Microsoft Excel: হিসাব ও রিপোর্ট','PowerPoint প্রেজেন্টেশন','ইন্টারনেট, ইমেইল ও সাইবার নিরাপত্তা','অ্যাসেসমেন্ট প্রস্তুতি'],
    career:['অফিস অ্যাসিস্ট্যান্ট','কম্পিউটার অপারেটর','ডাটা এন্ট্রি অপারেটর'], accFrom:'29-03-2026', accTo:'28-03-2028' }),
  C('graphic-design-3', { order:2, title:'Graphic Design for Freelancing', level:'Level 3', titleBn:'ফ্রিল্যান্সিংয়ের জন্য গ্রাফিক ডিজাইন', icon:'pen-tool', color:'g3', duration:'৪ মাস', fee:'8000', regularFee:'10000', group:'freelancing',
    summary:'Photoshop, Illustrator ও Canva দিয়ে লোগো, ব্যানার, সোশ্যাল মিডিয়া পোস্ট ও প্রিন্ট ডিজাইন শিখে মার্কেটপ্লেসে কাজ শুরু করুন।',
    outcomes:['Adobe Photoshop ও Illustrator','লোগো ও ব্র্যান্ড আইডেন্টিটি','সোশ্যাল মিডিয়া ও অ্যাড ডিজাইন','প্রিন্ট ডিজাইন (ব্যানার, লিফলেট, কার্ড)','পোর্টফোলিও তৈরি','Fiverr/Upwork এ গিগ সেটআপ'],
    modules:['ডিজাইনের মূলনীতি ও কালার থিওরি','Photoshop: ফটো এডিটিং ও ম্যানিপুলেশন','Illustrator: ভেক্টর ও লোগো','টাইপোগ্রাফি ও লেআউট','সোশ্যাল মিডিয়া ও প্রিন্ট প্রজেক্ট','মার্কেটপ্লেস ও ক্লায়েন্ট হ্যান্ডলিং'],
    career:['গ্রাফিক ডিজাইনার','ফ্রিল্যান্সার','সোশ্যাল মিডিয়া ডিজাইনার'], accFrom:'29-03-2026', accTo:'28-03-2028' }),
  C('digital-marketing-3', { order:3, title:'Digital Marketing for Freelancing', level:'Level 3', titleBn:'ফ্রিল্যান্সিংয়ের জন্য ডিজিটাল মার্কেটিং', icon:'trending-up', color:'g1', duration:'৪ মাস', fee:'8000', regularFee:'10000', group:'freelancing',
    summary:'ফেসবুক ও ইনস্টাগ্রাম মার্কেটিং, কনটেন্ট মার্কেটিং, পেইড অ্যাড ও অ্যানালিটিক্স। নিজের ব্যবসা বা ক্লায়েন্টের জন্য কাজ করার পূর্ণ প্রস্তুতি।',
    outcomes:['Facebook ও Instagram মার্কেটিং','Meta Ads ক্যাম্পেইন','কনটেন্ট প্ল্যানিং ও কপিরাইটিং','ইমেইল মার্কেটিং','Google Analytics বেসিক','ক্লায়েন্ট রিপোর্টিং'],
    modules:['ডিজিটাল মার্কেটিং পরিচিতি','সোশ্যাল মিডিয়া মার্কেটিং','Meta Ads Manager','কনটেন্ট ও কপিরাইটিং','ইমেইল মার্কেটিং','অ্যানালিটিক্স ও রিপোর্ট','ফ্রিল্যান্সিং মার্কেটপ্লেস'],
    career:['ডিজিটাল মার্কেটার','সোশ্যাল মিডিয়া ম্যানেজার','ফ্রিল্যান্সার'], accFrom:'29-03-2026', accTo:'28-03-2028' }),
  C('digital-marketing-4', { order:4, title:'Digital Marketing for Freelancing', level:'Level 4', titleBn:'ডিজিটাল মার্কেটিং (অ্যাডভান্সড)', icon:'bar-chart-3', color:'g2', duration:'৬ মাস', fee:'12000', regularFee:'15000', group:'freelancing',
    summary:'অ্যাডভান্সড লেভেল: Google Ads, YouTube মার্কেটিং, ফানেল, রিটার্গেটিং, ই-কমার্স মার্কেটিং ও এজেন্সি লেভেলের কাজ।',
    outcomes:['Google Ads ও YouTube Ads','সেলস ফানেল ও রিটার্গেটিং','Pixel, Conversion API সেটআপ','ই-কমার্স মার্কেটিং','মার্কেটিং স্ট্র্যাটেজি ও বাজেটিং','এজেন্সি পরিচালনা'],
    modules:['অ্যাডভান্সড Meta Ads','Google Ads (Search, Display, YouTube)','ট্র্যাকিং: Pixel, GA4, GTM','ফানেল ও ল্যান্ডিং পেজ','ই-কমার্স ও লোকাল বিজনেস মার্কেটিং','লাইভ ক্লায়েন্ট প্রজেক্ট'],
    career:['ডিজিটাল মার্কেটিং এক্সপার্ট','মিডিয়া বায়ার','এজেন্সি ওনার'], accFrom:'17-11-2026', accTo:'16-11-2028' }),
  C('it-support-3', { order:5, title:'IT Support Service', level:'Level 3', titleBn:'আইটি সাপোর্ট সার্ভিস', icon:'headset', color:'g5', duration:'৪ মাস', fee:'8000', regularFee:'10000', group:'computer',
    summary:'কম্পিউটার হার্ডওয়্যার, সফটওয়্যার ইনস্টলেশন, ট্রাবলশুটিং, নেটওয়ার্কিং ও ইউজার সাপোর্ট। আইটি সাপোর্ট পেশায় ক্যারিয়ার গড়ুন।',
    outcomes:['হার্ডওয়্যার অ্যাসেম্বলি ও রিপেয়ার','OS ও সফটওয়্যার ইনস্টলেশন','ট্রাবলশুটিং','LAN/Wi-Fi নেটওয়ার্কিং','প্রিন্টার ও পেরিফেরাল','হেল্পডেস্ক সাপোর্ট'],
    modules:['কম্পিউটার হার্ডওয়্যার','অপারেটিং সিস্টেম ইনস্টলেশন','সফটওয়্যার ও ড্রাইভার','নেটওয়ার্কিং বেসিক','ট্রাবলশুটিং ও মেইনটেন্যান্স','কাস্টমার সাপোর্ট'],
    career:['আইটি সাপোর্ট টেকনিশিয়ান','হেল্পডেস্ক অফিসার','হার্ডওয়্যার টেকনিশিয়ান'], accFrom:'29-03-2026', accTo:'28-03-2028' }),
  C('english-for-work-2', { order:6, title:'English for Work', level:'Level 2', titleBn:'কাজের জন্য ইংরেজি', icon:'languages', color:'g7', duration:'৩ মাস', fee:'4000', regularFee:'5000', group:'other',
    summary:'অফিস, ফ্রিল্যান্সিং ও বিদেশে কাজের জন্য প্রয়োজনীয় স্পোকেন ও রিটেন ইংলিশ। ক্লায়েন্টের সাথে আত্মবিশ্বাসী যোগাযোগ।',
    outcomes:['দৈনন্দিন স্পোকেন ইংলিশ','অফিস কমিউনিকেশন','ইমেইল ও চিঠি লেখা','ইন্টারভিউ প্রস্তুতি','ক্লায়েন্ট কমিউনিকেশন','লিসেনিং ও প্রোনান্সিয়েশন'],
    modules:['বেসিক গ্রামার ও ভোকাবুলারি','স্পোকেন প্র্যাকটিস','বিজনেস ইমেইল ও রাইটিং','টেলিফোন ও মিটিং ইংলিশ','ইন্টারভিউ ও প্রেজেন্টেশন'],
    career:['অফিস এক্সিকিউটিভ','কাস্টমার সার্ভিস','ফ্রিল্যান্সার'], accFrom:'29-03-2026', accTo:'28-03-2028' }),
  C('seo-4', { order:7, title:'Search Engine Optimization', level:'Level 4', titleBn:'সার্চ ইঞ্জিন অপ্টিমাইজেশন (SEO)', icon:'search', color:'g8', duration:'৪ মাস', fee:'10000', regularFee:'12000', group:'freelancing',
    summary:'ওয়েবসাইটকে গুগলের প্রথম পেজে আনার কৌশল: কিওয়ার্ড রিসার্চ, অন-পেজ, অফ-পেজ, টেকনিক্যাল ও লোকাল SEO।',
    outcomes:['কিওয়ার্ড রিসার্চ','অন-পেজ ও কনটেন্ট SEO','লিংক বিল্ডিং (অফ-পেজ)','টেকনিক্যাল SEO','Google Search Console','লোকাল SEO ও Google Business'],
    modules:['SEO পরিচিতি ও সার্চ ইঞ্জিন কীভাবে কাজ করে','কিওয়ার্ড রিসার্চ','অন-পেজ SEO ও WordPress','অফ-পেজ ও লিংক বিল্ডিং','টেকনিক্যাল SEO','লোকাল SEO','রিপোর্টিং ও মার্কেটপ্লেস'],
    career:['SEO এক্সপার্ট','কনটেন্ট মার্কেটার','ফ্রিল্যান্সার'], accFrom:'17-11-2026', accTo:'16-11-2028' }),
  C('ai-immersive-6', { order:8, title:'AI in Immersive Technology', level:'Level 6', titleBn:'এআই ইন ইমার্সিভ টেকনোলজি', icon:'cpu', color:'g6', duration:'৬ মাস', fee:'15000', regularFee:'18000', group:'ai',
    summary:'আর্টিফিশিয়াল ইন্টেলিজেন্স, AR/VR ও ইমার্সিভ টেকনোলজির উচ্চতর কোর্স। ভবিষ্যতের প্রযুক্তিতে নিজেকে এগিয়ে রাখুন।',
    outcomes:['AI ও মেশিন লার্নিং ধারণা','জেনারেটিভ AI টুলস','AR/VR পরিচিতি ও কনটেন্ট','3D ও ইমার্সিভ এক্সপেরিয়েন্স','AI প্রজেক্ট ডেভেলপমেন্ট','ইন্ডাস্ট্রি অ্যাপ্লিকেশন'],
    modules:['AI এর মূল ধারণা','প্রম্পট ইঞ্জিনিয়ারিং ও জেনারেটিভ AI','AR/VR ও মিক্সড রিয়েলিটি','3D কনটেন্ট তৈরি','AI + ইমার্সিভ প্রজেক্ট','ক্যাপস্টোন প্রজেক্ট'],
    career:['AI টেকনোলজিস্ট','AR/VR ডেভেলপার','টেক কনসালট্যান্ট'], accFrom:'17-11-2026', accTo:'16-11-2028' }),
  C('entrepreneurship-4', { order:9, title:'Entrepreneurship Development', level:'Level 4', titleBn:'উদ্যোক্তা উন্নয়ন', icon:'rocket', color:'g9', duration:'৩ মাস', fee:'6000', regularFee:'8000', group:'other',
    summary:'ব্যবসার আইডিয়া থেকে বাস্তবায়ন: বিজনেস প্ল্যান, মার্কেটিং, হিসাব, অনলাইন ব্যবসা ও অর্থায়নের পথ।',
    outcomes:['বিজনেস আইডিয়া ও প্ল্যান','মার্কেট রিসার্চ','হিসাব ও আর্থিক ব্যবস্থাপনা','অনলাইন/ই-কমার্স ব্যবসা','ব্র্যান্ডিং ও মার্কেটিং','লোন ও অর্থায়নের উৎস'],
    modules:['উদ্যোক্তা মানসিকতা','বিজনেস প্ল্যান তৈরি','মার্কেটিং ও সেলস','হিসাবরক্ষণ','অনলাইন ব্যবসা','আইনি বিষয় ও ট্রেড লাইসেন্স'],
    career:['উদ্যোক্তা','ব্যবসা পরিচালক','ই-কমার্স ওনার'], accFrom:'17-11-2026', accTo:'16-11-2028' }),
  C('office-application-6m', { order:10, title:'Higher in Computer Office Application', level:'৬ মাস', titleBn:'কম্পিউটার অফিস অ্যাপ্লিকেশন (উচ্চতর)', icon:'file-spreadsheet', color:'g7', duration:'৬ মাস', fee:'6000', regularFee:'7500', group:'computer', category:'tictb', badge:'সরকার অনুমোদিত বোর্ড',
    summary:'কারিগরি আইসিটি বাংলাদেশ (TICTB) পরিচালিত ছয় মাসের উচ্চতর অফিস অ্যাপ্লিকেশন কোর্স। বোর্ড পরীক্ষা ও সার্টিফিকেট।',
    outcomes:['MS Office এর অ্যাডভান্সড ব্যবহার','বাংলা ও ইংরেজি টাইপিং','Excel ফর্মুলা ও রিপোর্ট','ইন্টারনেট ও ইমেইল','গ্রাফিক্সের বেসিক','বোর্ড সার্টিফিকেট'],
    modules:['কম্পিউটার ফান্ডামেন্টাল','MS Word অ্যাডভান্সড','MS Excel অ্যাডভান্সড','PowerPoint ও Access','ইন্টারনেট ও ইমেইল','বোর্ড পরীক্ষা প্রস্তুতি'],
    career:['কম্পিউটার অপারেটর','অফিস সহকারী','ডাটা এন্ট্রি'] }),
  C('ai-master-course', { order:11, title:'AI Master Course', level:'Special', titleBn:'এআই মাস্টার কোর্স', icon:'sparkles', color:'g6', duration:'২ মাস', fee:'4999', regularFee:'9999', group:'ai', category:'special', badge:'স্পেশাল কোর্স',
    summary:'AI দিয়ে কনটেন্ট, ভিডিও, এডিটিং, ভয়েস, মনিটাইজেশন ও ভাইব কোডিং। লাইভ অফলাইন ক্লাস ও রেকর্ডিং।',
    outcomes:['AI কনটেন্ট রাইটিং','AI ভিডিও ও এডিটিং','ফেসবুক/ইউটিউব মনিটাইজেশন','ভাইব কোডিং ও ওয়েবসাইট'], modules:[], career:[], externalUrl:'https://ai-master-course.netlify.app' })
];
const DEFAULT_DOCS = [
  { id:'nsda-reg-en', order:1, kind:'govt', title:'NSDA নিবন্ধন সনদ (Certificate of Registration)', sub:'জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ, প্রধানমন্ত্রীর কার্যালয় • রেজি: STP-FAR-004147 • মেয়াদ ২৮/০৩/২০৩১ পর্যন্ত', img:'assets/docs/nsda-registration-en.jpg' },
  { id:'nsda-reg-bn', order:2, kind:'govt', title:'নিবন্ধন সনদ (বাংলা)', sub:'জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ আইন, ২০১৮ এর অনুচ্ছেদ ১৬(১) অনুযায়ী দক্ষতা প্রশিক্ষণ প্রতিষ্ঠান', img:'assets/docs/nsda-registration-bn.jpg' },
  { id:'nsda-acc-1', order:3, kind:'govt', title:'NSDA কোর্স ও অ্যাসেসমেন্ট সেন্টার অ্যাক্রেডিটেশন (৫টি কোর্স)', sub:'Application ID: CAA-FAR-000090 • মেয়াদ ২৯-০৩-২০২৬ থেকে ২৮-০৩-২০২৮', img:'assets/docs/nsda-accreditation-1.jpg' },
  { id:'nsda-acc-2', order:4, kind:'govt', title:'NSDA কোর্স ও অ্যাসেসমেন্ট সেন্টার অ্যাক্রেডিটেশন (৪টি কোর্স)', sub:'Application ID: CAA-FAR-000123 • মেয়াদ ১৭-১১-২০২৬ থেকে ১৬-১১-২০২৮', img:'assets/docs/nsda-accreditation-2.jpg' },
  { id:'trade-license', order:5, kind:'govt', title:'ট্রেড লাইসেন্স (ফরিদপুর পৌরসভা)', sub:'লাইসেন্স নং ২০২৬-০০৪৫৩ • ব্যবসার ধরন: তথ্য ও প্রযুক্তি • অর্থবছর ২০২৬-২০২৭', img:'assets/docs/trade-license.jpg' },
  { id:'tictb', order:6, kind:'govt', title:'কারিগরি আইসিটি বাংলাদেশ (TICTB) অনুমোদন', sub:'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার অনুমোদিত • গভ: রেজি নং ১৬৫৪৫১', img:'assets/tictb-seal.png' },
  { id:'award-3000', order:7, kind:'award', title:'৩,০০০ শিক্ষার্থী মাইলফলক সম্মাননা', sub:'জেলা প্রশাসক, ফরিদপুর কর্তৃক প্রদত্ত', img:'' },
  { id:'award-5000', order:8, kind:'award', title:'৫,০০০ শিক্ষার্থী মাইলফলক সম্মাননা', sub:'জেলা প্রশাসক, ফরিদপুর কর্তৃক প্রদত্ত', img:'' }
];
const DEFAULT_FAQS = [
  ['আপনাদের প্রতিষ্ঠান কি সরকার নিবন্ধিত?', 'হ্যাঁ। Digital IT Center জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ (NSDA), প্রধানমন্ত্রীর কার্যালয় কর্তৃক নিবন্ধিত স্কিলস ট্রেনিং প্রোভাইডার (রেজি: STP-FAR-004147)। সব ডকুমেন্টস "অনুমোদন ও ডকুমেন্টস" পেজে দেখতে পারবেন।'],
  ['কোর্স শেষে কোন সার্টিফিকেট পাব?', 'NSDA অ্যাক্রেডিটেড কোর্সে অ্যাসেসমেন্ট শেষে জাতীয় দক্ষতা সার্টিফিকেট, আর প্রতিষ্ঠানের নিজস্ব কোর্স সমাপনী সার্টিফিকেট। প্রতিটি সার্টিফিকেট অনলাইনে QR কোড দিয়ে যাচাই করা যায়।'],
  ['কিস্তিতে কোর্স ফি দেওয়া যাবে?', 'হ্যাঁ। ভর্তির সময় আংশিক টাকা দিয়ে বাকিটা কিস্তিতে দিতে পারবেন। প্রতিটি পেমেন্টের মানি রিসিট আপনার ড্যাশবোর্ডে থাকবে।'],
  ['কীভাবে পেমেন্ট করব?', 'অনলাইনে কার্ড/মোবাইল ব্যাংকিং (SSLCommerz), বিকাশ, নগদ, রকেট অথবা সরাসরি অফিসে এসে ক্যাশ।'],
  ['ক্লাস কি অফলাইনে হয়?', 'হ্যাঁ, ফরিদপুরে আমাদের কম্পিউটার ল্যাবে হাতে-কলমে ক্লাস হয়। প্রতিজনের জন্য আলাদা কম্পিউটার।'],
  ['কোর্স শেষে সাপোর্ট পাব?', 'অবশ্যই। লাইফটাইম সাপোর্ট, ক্যারিয়ার ও ফ্রিল্যান্সিং গাইডলাইন দেওয়া হয়।']
];

/* ---------------- data layer (demo = localStorage, live = Firebase) ---------------- */
let DB, AUTH;
const LocalDB = {
  K:'dit_demo_db',
  _l(){ try { return JSON.parse(ls.get(this.K)) || {}; } catch(e){ return {}; } },
  _s(o){ if (!ls.set(this.K, JSON.stringify(o))) throw new Error('ব্রাউজারের স্টোরেজ ভর্তি'); },
  async get(p){ const v = this._l()[p]; return v ? clone(v) : null; },
  async set(p, d, merge){ const o = this._l(); o[p] = merge ? Object.assign({}, o[p] || {}, d) : d; this._s(o); },
  async add(c, d){ const id = uid(); await this.set(c + '/' + id, d); return id; },
  async del(p){ const o = this._l(); delete o[p]; this._s(o); },
  async list(c, w){ const o = this._l(); return Object.keys(o).filter(k => k.startsWith(c + '/') && k.split('/').length === 2).map(k => Object.assign({id:k.split('/')[1]}, o[k])).filter(d => !w || d[w[0]] === w[1]); }
};
const LocalAuth = {
  K:'dit_demo_users', S:'dit_demo_session', cbs:[], user:null,
  _u(){ try { return JSON.parse(ls.get(this.K)) || {}; } catch(e){ return {}; } },
  init(){ const u = this._u(); if (!u['admin@demo.com']){ u['admin@demo.com'] = {uid:'demo-admin', pass:'admin123', name:'Admin'}; ls.set(this.K, JSON.stringify(u)); } try { this.user = JSON.parse(ls.get(this.S)); } catch(e){} },
  _set(u){ this.user = u; u ? ls.set(this.S, JSON.stringify(u)) : ls.del(this.S); this.cbs.forEach(c => c(u)); },
  onChange(cb){ this.cbs.push(cb); setTimeout(() => cb(this.user)); },
  async login(e, p){ e = lc(e); const u = this._u()[e]; if (!u) throw {code:'auth/user-not-found'}; if (u.pass !== p) throw {code:'auth/invalid-credential'}; this._set({uid:u.uid, email:e, name:u.name, verified:true}); },
  async register(n, e, p){ e = lc(e); if (!/^\S+@\S+\.\S+$/.test(e)) throw {code:'auth/invalid-email'}; if (p.length < 6) throw {code:'auth/weak-password'}; const all = this._u(); if (all[e]) throw {code:'auth/email-already-in-use'}; all[e] = {uid:uid(), pass:p, name:n}; ls.set(this.K, JSON.stringify(all)); await this.login(e, p); },
  async google(){ const e = 'student.demo@gmail.com'; const all = this._u(); if (!all[e]){ all[e] = {uid:'demo-google', pass:uid(), name:'ডেমো স্টুডেন্ট'}; ls.set(this.K, JSON.stringify(all)); } this._set({uid:all[e].uid, email:e, name:all[e].name, verified:true}); },
  async logout(){ this._set(null); },
  async reset(){ toast('ডেমো মোডে রিসেট ইমেইল পাঠানো যায় না'); },
  async token(){ return 'demo'; }
};
function makeFirebase(){
  firebase.initializeApp(CFG.firebase);
  const fdb = firebase.firestore(), fa = firebase.auth();
  DB = {
    async get(p){ const s = await fdb.doc(p).get(); return s.exists ? s.data() : null; },
    async set(p, d, merge){ await fdb.doc(p).set(d, {merge:!!merge}); },
    async add(c, d){ const r = await fdb.collection(c).add(d); return r.id; },
    async del(p){ await fdb.doc(p).delete(); },
    async list(c, w){ let q = fdb.collection(c); if (w) q = q.where(w[0], '==', w[1]); const s = await q.get(); return s.docs.map(d => Object.assign({id:d.id}, d.data())); }
  };
  const map = u => u ? {uid:u.uid, email:lc(u.email), name:u.displayName || '', verified:u.emailVerified} : null;
  AUTH = {
    onChange(cb){ fa.onAuthStateChanged(u => cb(map(u))); },
    async login(e, p){ await fa.signInWithEmailAndPassword(e.trim(), p); },
    async register(n, e, p){ const c = await fa.createUserWithEmailAndPassword(e.trim(), p); await c.user.updateProfile({displayName:n}); try { await c.user.sendEmailVerification(); } catch(x){} },
    async google(){ await fa.signInWithPopup(new firebase.auth.GoogleAuthProvider()); },
    async logout(){ await fa.signOut(); },
    async reset(e){ await fa.sendPasswordResetEmail(e.trim()); },
    async token(){ return fa.currentUser.getIdToken(); }
  };
}

/* ---------------- state ---------------- */
const S = { settings: clone(DEFAULT_SETTINGS), faqs: DEFAULT_FAQS, courses: [], docs: [], notices: [], gallery: [], heroSlides: [], reviews: [], user: null, profile: null, isAdmin: false, isOwner: false, ready: false };
S.lang = ls.get('dit_lang') === 'en' ? 'en' : 'bn';
const st = () => S.settings;
const owners = () => (CFG.adminEmails || []).map(lc);
function ownerCheck(u){ if (!u) return false; if (MODE === 'demo') return u.email === 'admin@demo.com' || owners().includes(lc(u.email)); return owners().includes(lc(u.email)) && u.verified !== false; }
async function adminCheck(u){
  if (!u) return false; if (ownerCheck(u)) return true;
  if (MODE !== 'demo' && u.verified === false) return false;
  const a = await DB.get('site/admins').catch(() => null);
  return !!(a && (a.emails || []).map(lc).includes(lc(u.email)));
}
const byOrder = (a, b) => (num(a.order) - num(b.order)) || ((b.createdAt || 0) - (a.createdAt || 0));
async function seedDemo(){
  if (MODE !== 'demo' || ls.get('dit_seeded_v1')) return;
  for (const c of DEFAULT_COURSES) await DB.set('courses/' + c.id, c);
  for (const d of DEFAULT_DOCS) await DB.set('documents/' + d.id, d);
  await DB.set('notices/n1', {title:'নতুন ব্যাচে ভর্তি চলছে', body:'NSDA অ্যাক্রেডিটেড সকল কোর্সে নতুন ব্যাচে ভর্তি চলছে। সিট সীমিত, আজই যোগাযোগ করুন।', date:today(), pinned:true, createdAt:Date.now()});
  await DB.set('reviews/r1', {name:'সাদিয়া ইসলাম', course:'Graphic Design for Freelancing', text:'হাতে-কলমে শেখানোর কারণে দ্রুত কাজ শিখেছি। এখন Fiverr এ নিয়মিত অর্ডার পাচ্ছি।', rating:5, status:'approved', createdAt:Date.now()});
  await DB.set('reviews/r2', {name:'মেহেদী হাসান', course:'Computer Operation', text:'শিক্ষকরা খুব আন্তরিক। কোর্স শেষে অফিসে চাকরি পেয়েছি, সার্টিফিকেটটা অনেক কাজে দিয়েছে।', rating:5, status:'approved', createdAt:Date.now()-1000});
  await DB.set('reviews/r3', {name:'তানভীর আহমেদ', course:'Digital Marketing for Freelancing', text:'ফেসবুক অ্যাড আর মার্কেটিং শিখে এখন নিজের ব্যবসার পাশাপাশি ক্লায়েন্টের কাজও করছি।', rating:5, status:'approved', createdAt:Date.now()-2000});
  ls.set('dit_seeded_v1', '1');
}
async function loadPublic(){
  const [cfg, courses, docs, notices, gallery, reviews, batches, teachers, events, heroes] = await Promise.all([
    DB.get('site/config').catch(() => null), DB.list('courses').catch(() => []), DB.list('documents').catch(() => []),
    DB.list('notices').catch(() => []), DB.list('gallery').catch(() => []), DB.list('reviews', ['status','approved']).catch(() => []),
    DB.list('batches').catch(() => []), DB.list('teachers').catch(() => []), DB.list('events').catch(() => []), DB.list('heroSlides').catch(() => [])
  ]);
  S.batches = batches; S.teachers = teachers.sort(byOrder); S.events = events; S.coupons = (cfg && cfg.coupons) || [];
  if (cfg){ S.settings = Object.assign({}, DEFAULT_SETTINGS, cfg.settings || {}); if (Array.isArray(cfg.faqs) && cfg.faqs.length) S.faqs = cfg.faqs; }
  // live site with an empty database still shows the default courses and documents until the admin saves their own
  S.courses = (courses.length ? courses : (MODE === 'live' ? DEFAULT_COURSES : [])).filter(c => c.status !== 'hidden').sort(byOrder);
  S.allCourses = courses.length ? courses.sort(byOrder) : DEFAULT_COURSES;
  S.docs = (docs.length ? docs : (MODE === 'live' ? DEFAULT_DOCS : [])).sort(byOrder);
  S.notices = notices.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  S.gallery = gallery.sort(byOrder);
  S.heroSlides = heroes.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  S.reviews = reviews.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
async function ensureProfile(u){
  let p = await DB.get('users/' + u.uid).catch(() => null);
  if (!p){ p = {name:u.name || S.pendingName || u.email.split('@')[0], email:u.email, phone:S.pendingPhone || '', createdAt:Date.now()}; await DB.set('users/' + u.uid, p); }
  S.pendingName = S.pendingPhone = '';
  return p;
}
const courseById = id => (S.allCourses || []).find(c => c.id === id) || S.courses.find(c => c.id === id);
/* ======================= PUBLIC PAGES ======================= */
const GROUPS = [['all','সব কোর্স'],['nsda','NSDA অ্যাক্রেডিটেড'],['computer','কম্পিউটার ও আইটি'],['freelancing','ফ্রিল্যান্সিং'],['ai','AI ও টেকনোলজি'],['other','অন্যান্য']];
const view = () => $('#view');
const priceHTML = c => `<span class="price"><b>৳${money(c.fee)}</b>${num(c.regularFee) > num(c.fee) ? `<s>৳${money(c.regularFee)}</s>` : ''}</span>`;
const courseHref = c => c.externalUrl ? c.externalUrl : '#/course/' + c.id;
function courseTop(c, h){
  return `<div class="cc-top ${esc(c.color || 'g1')}" ${h ? `style="height:${h}px"` : ''}>${c.image ? `<img class="cover" src="${esc(c.image)}" alt="">` : ''}
    <div class="cc-badges">${c.category === 'nsda' ? `<span class="badge nsda"><i data-lucide="badge-check"></i> NSDA Accredited</span>` : `<span class="badge">${esc(c.badge || '')}</span>`}${c.level ? `<span class="badge lvl">${esc(c.level)}</span>` : ''}</div>
    ${c.image ? '' : `<div class="cc-ic"><i data-lucide="${esc(c.icon || 'book-open')}"></i></div>`}</div>`;
}
function courseCard(c){
  const ext = !!c.externalUrl;
  return `<article class="ccard">${courseTop(c)}
    <div class="cc-body"><h3>${esc(c.title)}${c.level && c.category === 'nsda' ? ' – ' + esc(c.level.replace('Level ', 'L')) : ''}</h3><div class="bn">${esc(c.titleBn || '')}</div>
      <div class="cc-meta"><span><i data-lucide="clock"></i>${esc(c.duration || '')}</span>${c.seats ? `<span><i data-lucide="users"></i>${bn(c.seats)} সিট</span>` : ''}<span><i data-lucide="map-pin"></i>অফলাইন</span></div>
      <div class="cc-foot">${priceHTML(c)}<a class="btn btn-sm ${ext ? 'btn-red' : 'btn-dark'}" href="${esc(courseHref(c))}" ${ext ? 'target="_blank" rel="noopener"' : ''}>বিস্তারিত <i data-lucide="arrow-right"></i></a></div>
    </div></article>`;
}
function docCard(d){
  return `<div class="doc" onclick="openDoc('${esc(d.id)}')"><div class="thumb">${d.img ? `<img src="${esc(d.img)}" alt="${esc(d.title)}" loading="lazy">` : `<div style="height:100%;display:grid;place-items:center;font-size:3rem;color:#c9a227"><i data-lucide="award"></i></div>`}<span class="zoom"><i data-lucide="zoom-in"></i> দেখুন</span></div>
    <div class="info"><b>${esc(d.title)}</b><small>${esc(d.sub || '')}</small>${d.kind === 'govt' ? '<span class="verified"><i data-lucide="shield-check"></i> সরকারি ডকুমেন্ট</span>' : ''}</div></div>`;
}
function openDoc(id){ const d = S.docs.find(x => x.id === id); if (d && d.img) lightbox(d.img, d.title); else if (d) toast('ছবি শীঘ্রই যুক্ত করা হবে'); }
const awards = () => S.docs.filter(d => d.kind === 'award');
const govtDocs = () => S.docs.filter(d => d.kind !== 'award');

function pageHome(){
  const s = st();
  const nsdaCount = S.courses.filter(c => c.category === 'nsda').length;
  const aw = awards();
  view().innerHTML = `
  <section class="hero"><div class="wrap hero-grid">
    <div>
      <span class="pill"><img src="assets/bd-govt.png" alt="">সরকার নিবন্ধিত • NSDA রেজি: ${esc(s.nsdaReg)}</span>
      <h1 data-en="Learn Skills,<br><span class='grad'>Build Your Career.</span>">দক্ষতা শিখুন,<br><span class="grad">ক্যারিয়ার গড়ুন।</span></h1>
      <p class="lead" data-en="Faridpur's trusted IT training institute. Learn hands-on in courses approved by the National Skills Development Authority (NSDA) under the Prime Minister's Office, and earn recognised certificates. <b style='color:#fff'>Learn • Practice • Grow</b>">ফরিদপুরের বিশ্বস্ত আইটি ট্রেনিং প্রতিষ্ঠান। প্রধানমন্ত্রীর কার্যালয়ের জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ (NSDA) অনুমোদিত কোর্সে হাতে-কলমে শিখুন, স্বীকৃত সার্টিফিকেট নিন। <b style="color:#fff">${esc(s.tagline)}</b></p>
      <div class="hero-ctas"><a href="#/courses" class="btn btn-red btn-lg"><i data-lucide="graduation-cap"></i> <span data-en="View Courses &amp; Enrol">কোর্স দেখুন ও ভর্তি হোন</span></a><a href="#/documents" class="btn btn-glass btn-lg"><i data-lucide="shield-check"></i> <span data-en="Government Documents">সরকারি ডকুমেন্টস</span></a></div>
      <div class="trust-row">
        <div class="seal"><img src="assets/nsda-logo.png" alt=""><span><b>NSDA নিবন্ধিত</b>প্রধানমন্ত্রীর কার্যালয়</span></div>
        <div class="seal"><img src="assets/tictb-seal.png" alt=""><span><b>কারিগরি আইসিটি</b>রেজি: ${bn(s.tictbReg)}</span></div>
        <div class="seal"><img src="assets/bd-govt.png" alt=""><span><b>ট্রেড লাইসেন্স</b>ফরিদপুর পৌরসভা</span></div>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hv-main">${heroSlidesHTML()}</div>
      <div class="float-card fc1"><div class="ic" style="background:#fff1ef;color:#e52b20"><i data-lucide="users"></i></div><div><b>${bn(s.studentsCount)}</b><small>প্রশিক্ষিত শিক্ষার্থী</small></div></div>
      <div class="float-card fc2"><div class="ic" style="background:#fdf6dd;color:#a17d0b"><i data-lucide="trophy"></i></div><div><b>জেলা প্রশাসক</b><small>কর্তৃক দুইবার সম্মাননা প্রাপ্ত</small></div></div>
      <div class="float-card fc3"><div class="ic" style="background:#e8f7ee;color:#15803d"><i data-lucide="badge-check"></i></div><div><b>${bn(nsdaCount)}টি কোর্স</b><small>NSDA অ্যাক্রেডিটেড</small></div></div>
    </div>
  </div></section>

  <div class="stats"><div class="wrap"><div class="stats-in">
    <div class="stat"><b>${bn(s.studentsCount)}</b><span>প্রশিক্ষিত শিক্ষার্থী</span></div>
    <div class="stat"><b>${bn(S.courses.length)}+</b><span>প্রফেশনাল কোর্স</span></div>
    <div class="stat"><b>${bn(nsdaCount)}</b><span>NSDA অ্যাক্রেডিটেড কোর্স</span></div>
    <div class="stat"><b>২ বার</b><span>জেলা প্রশাসকের সম্মাননা</span></div>
  </div></div></div>

  <section class="sec" style="padding-top:70px"><div class="wrap">
    <div class="acc-strip">
      <div class="acc" onclick="location.hash='#/documents'"><img src="assets/nsda-logo.png" alt=""><div><b>NSDA নিবন্ধিত STP</b><small>জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ, প্রধানমন্ত্রীর কার্যালয়</small></div></div>
      <div class="acc" onclick="location.hash='#/documents'"><img src="assets/bd-govt.png" alt=""><div><b>অ্যাসেসমেন্ট সেন্টার</b><small>NSDA অনুমোদিত কোর্স ও অ্যাসেসমেন্ট সেন্টার</small></div></div>
      <div class="acc" onclick="location.hash='#/documents'"><img src="assets/tictb-seal.png" alt=""><div><b>কারিগরি আইসিটি বাংলাদেশ</b><small>সরকার অনুমোদিত, রেজি নং ${bn(s.tictbReg)}</small></div></div>
      <div class="acc" onclick="location.hash='#/documents'"><div style="width:58px;height:58px;border-radius:14px;background:#eef3ff;color:#1d4ed8;display:grid;place-items:center;font-size:1.6rem;flex:none"><i data-lucide="file-badge"></i></div><div><b>ট্রেড লাইসেন্স</b><small>ফরিদপুর পৌরসভা • নং ${bn(s.tradeLicense)}</small></div></div>
    </div>
  </div></section>

  <section class="sec alt" id="courses"><div class="wrap">
    <div class="sec-head"><span class="kicker">আমাদের কোর্সসমূহ</span><h2>সব কোর্স এক জায়গায়</h2><p>সরকার অনুমোদিত সিলেবাস, অভিজ্ঞ ইন্সট্রাক্টর আর প্রজেক্টভিত্তিক শেখা। আপনার লক্ষ্যের সাথে মিলিয়ে কোর্স বেছে নিন।</p></div>
    <div class="chips" id="chips">${GROUPS.map(([k, t]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-g="${k}">${t}</button>`).join('')}</div>
    <div class="course-grid" id="cgrid"></div>
  </div></section>
  ${homeExtras()}
  <section class="sec dark"><div class="wrap">
    <div class="sec-head"><span class="kicker">অর্জন ও স্বীকৃতি</span><h2>${bn(s.studentsCount)} শিক্ষার্থীর আস্থা, জেলা প্রশাসকের সম্মাননা</h2><p>দক্ষ জনশক্তি তৈরিতে অবদানের জন্য জেলা প্রশাসক, ফরিদপুর আমাদের দুইবার সম্মাননা প্রদান করেছেন।</p></div>
    <div class="mile-grid">
      <div class="mile"><div class="trophy"><i data-lucide="trophy"></i></div><div><div class="num">৩,০০০+</div><h3>প্রথম মাইলফলক সম্মাননা</h3><p>৩,০০০ শিক্ষার্থীকে সফলভাবে প্রশিক্ষণ দেওয়ার স্বীকৃতিস্বরূপ জেলা প্রশাসক কর্তৃক সম্মাননা।</p></div></div>
      <div class="mile"><div class="trophy"><i data-lucide="medal"></i></div><div><div class="num">৫,০০০+</div><h3>দ্বিতীয় মাইলফলক সম্মাননা</h3><p>৫,০০০ শিক্ষার্থীর মাইলফলক অতিক্রম করায় আবারও জেলা প্রশাসক কর্তৃক সম্মাননা।</p></div></div>
    </div>
    ${aw.some(a => a.img) ? `<div class="award-photos">${aw.filter(a => a.img).map(a => `<figure onclick="openDoc('${esc(a.id)}')"><img src="${esc(a.img)}" alt="" loading="lazy"><figcaption>${esc(a.title)}</figcaption></figure>`).join('')}</div>` : ''}
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head"><span class="kicker">স্বচ্ছতা ও আস্থা</span><h2>আমাদের সরকারি ডকুমেন্টস</h2><p>নিবন্ধন সনদ, কোর্স অ্যাক্রেডিটেশন ও ট্রেড লাইসেন্স সবার জন্য উন্মুক্ত। কোনো অ্যাকাউন্ট ছাড়াই দেখুন।</p></div>
    <div class="doc-grid">${govtDocs().slice(0, 4).map(docCard).join('')}</div>
    <div style="text-align:center;margin-top:30px"><a href="#/documents" class="btn btn-ghost btn-lg">সব ডকুমেন্টস দেখুন <i data-lucide="arrow-right"></i></a></div>
  </div></section>

  <section class="sec alt"><div class="wrap">
    <div class="sec-head"><span class="kicker">কেন Digital IT Center</span><h2>শুধু শেখা নয়, ক্যারিয়ার গড়ার পূর্ণ সাপোর্ট</h2></div>
    <div class="feat-grid">
      ${[['graduation-cap','#fff1ef','#e52b20','অভিজ্ঞ ইন্সট্রাক্টর','ইন্ডাস্ট্রিতে কাজ করা প্রশিক্ষকদের কাছে হাতে-কলমে শিখুন।'],
         ['laptop','#eef3ff','#1d4ed8','প্রজেক্টভিত্তিক শেখা','প্রতিটি ক্লাসে বাস্তব প্রজেক্ট, প্রতিজনের জন্য আলাদা কম্পিউটার।'],
         ['award','#fdf6dd','#a17d0b','সরকার স্বীকৃত সার্টিফিকেট','NSDA অ্যাসেসমেন্ট ও অনলাইনে যাচাইযোগ্য QR সার্টিফিকেট।'],
         ['life-buoy','#e8f7ee','#15803d','লাইফটাইম সাপোর্ট','কোর্স শেষেও যেকোনো সমস্যায় আমরা আছি আপনার পাশে।'],
         ['briefcase','#f3e8ff','#7e22ce','ক্যারিয়ার ও ফ্রিল্যান্সিং গাইডলাইন','চাকরি, ফ্রিল্যান্সিং বা উদ্যোক্তা হওয়ার স্পষ্ট রোডম্যাপ।'],
         ['wallet','#e0f2fe','#0369a1','সহজ পেমেন্ট ও কিস্তি','অনলাইন, বিকাশ, নগদ বা ক্যাশ। প্রতিটি পেমেন্টে মানি রিসিট।']]
        .map(f => `<div class="feat"><div class="ic" style="background:${f[1]};color:${f[2]}"><i data-lucide="${f[0]}"></i></div><h3>${f[3]}</h3><p>${f[4]}</p></div>`).join('')}
    </div>
  </div></section>

  <section class="sec dark"><div class="wrap">
    <div class="sec-head"><span class="kicker">ভর্তি প্রক্রিয়া</span><h2>৪ ধাপে ভর্তি হয়ে যান</h2></div>
    <div class="steps">
      <div class="step"><div class="ic"><i data-lucide="search"></i></div><h3>কোর্স বেছে নিন</h3><p>কোর্সের বিস্তারিত, ফি ও মেয়াদ দেখে আপনার কোর্স বাছাই করুন।</p></div>
      <div class="step"><div class="ic"><i data-lucide="user-plus"></i></div><h3>অ্যাকাউন্ট খুলুন</h3><p>নাম, মোবাইল ও ইমেইল দিয়ে এক মিনিটে অ্যাকাউন্ট।</p></div>
      <div class="step"><div class="ic"><i data-lucide="credit-card"></i></div><h3>পেমেন্ট করুন</h3><p>অনলাইন, বিকাশ, নগদ বা অফিসে ক্যাশ। সাথে সাথে মানি রিসিট।</p></div>
      <div class="step"><div class="ic"><i data-lucide="party-popper"></i></div><h3>ক্লাস শুরু</h3><p>ব্যাচ শুরুর তারিখ ও ক্লাস রুটিন আপনার ড্যাশবোর্ডে।</p></div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="verify-band">
      <div><span class="kicker">সার্টিফিকেট যাচাই</span><h2 style="font-size:1.9rem">আমাদের সার্টিফিকেট আসল কিনা যাচাই করুন</h2><p class="muted" style="margin:0">সার্টিফিকেটের সিরিয়াল নম্বর দিন অথবা সার্টিফিকেটের QR কোড স্ক্যান করুন।</p></div>
      <form class="verify-form" onsubmit="event.preventDefault();location.hash='#/verify/'+encodeURIComponent(this.q.value.trim())"><input class="in" name="q" placeholder="যেমন: DIT-2026-0001" required><button class="btn btn-red"><i data-lucide="shield-check"></i> যাচাই করুন</button></form>
    </div>
  </div></section>

  ${S.reviews.length ? `<section class="sec alt"><div class="wrap"><div class="sec-head"><span class="kicker">শিক্ষার্থীদের কথা</span><h2>যারা শিখে এগিয়ে গেছে</h2></div>
    <div class="rev-grid">${S.reviews.slice(0, 6).map(r => `<div class="rev"><div class="stars">${'★'.repeat(num(r.rating) || 5)}</div><p>“${esc(r.text)}”</p><div class="who"><div class="avatar">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : esc((r.name || '?')[0])}</div><div><b>${esc(r.name)}</b><div class="muted" style="font-size:.85rem">${esc(r.course || '')}</div></div></div></div>`).join('')}</div></div></section>` : ''}

  <section class="sec ${S.reviews.length ? '' : 'alt'}"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:30px;align-items:start">
    <div><div class="sec-head left" style="margin-bottom:22px"><span class="kicker">পরিচালকের বার্তা</span><h2>${esc(s.ownerName)}</h2><p>${esc(s.ownerTitle)}, Digital IT Center</p></div>
      <div class="block" style="display:flex;gap:18px;align-items:flex-start">${s.ownerPhoto ? `<img src="${esc(s.ownerPhoto)}" alt="" style="width:96px;height:96px;border-radius:20px;object-fit:cover;flex:none">` : `<img src="assets/logo-mark.png" alt="" style="width:80px;flex:none">`}<p style="margin:0;color:var(--ink2);font-size:1.02rem">“${esc(s.ownerMsg)}”</p></div>
      ${S.notices.length ? `<h3 style="margin-top:28px">সর্বশেষ নোটিশ</h3>${S.notices.slice(0, 3).map(noticeHTML).join('')}<a href="#/notices" class="link">সব নোটিশ →</a>` : ''}
    </div>
    <div><div class="sec-head left" style="margin-bottom:22px"><span class="kicker">প্রশ্নোত্তর</span><h2>সাধারণ জিজ্ঞাসা</h2></div>
      ${S.faqs.map((f, i) => `<details class="faq" ${i ? '' : 'open'}><summary>${esc(f[0])}</summary><div>${esc(f[1])}</div></details>`).join('')}
    </div>
  </div></section>

  ${S.gallery.length ? `<section class="sec alt"><div class="wrap"><div class="sec-head"><span class="kicker">গ্যালারি</span><h2>আমাদের ক্যাম্পাস ও কার্যক্রম</h2></div><div class="gal-grid">${S.gallery.slice(0, 12).map(g => `<figure onclick="lightbox('${esc(g.img)}','${esc(g.caption || '')}')"><img src="${esc(g.img)}" alt="" loading="lazy"></figure>`).join('')}</div></div></section>` : ''}

  ${contactSection()}`;
  renderCourseGrid('all');
  $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('#chips .chip').forEach(x => x.classList.toggle('on', x === b)); renderCourseGrid(b.dataset.g); };
}
function renderCourseGrid(g, el = '#cgrid'){
  if (g) S.cg = g; g = S.cg || 'all'; const q = lc(($('#csq') || {}).value);
  const list = S.courses.filter(c => (g === 'all' || (g === 'nsda' ? c.category === 'nsda' : c.group === g)) && (!q || [c.title, c.titleBn, c.level, c.summary, ...(c.outcomes || [])].some(x => lc(x).includes(q))));
  $(el).innerHTML = list.length ? list.map(courseCard).join('') : '<p class="empty" style="grid-column:1/-1">এই বিভাগে এখন কোনো কোর্স নেই</p>';
  icons();
}
const noticeHTML = n => { const d = new Date(n.date); const ok = !isNaN(d); return `<div class="notice"><div class="date">${ok ? bn(d.getDate()) : '•'}<small>${ok ? d.toLocaleDateString('bn-BD', {month:'short'}) : ''}</small></div><div><h4>${n.pinned ? '📌 ' : ''}${esc(n.title)}</h4><p>${esc(n.body || '')}</p></div></div>`; };

function contactSection(){
  const s = st();
  return `<section class="sec" id="contact"><div class="wrap">
    <div class="sec-head"><span class="kicker">যোগাযোগ</span><h2>আজই আমাদের সাথে যোগাযোগ করুন</h2><p>কোর্স, ভর্তি বা যেকোনো প্রশ্নে কল করুন অথবা মেসেজ পাঠান। আমরা দ্রুত উত্তর দেব।</p></div>
    <div class="contact-grid">
      <div class="cbox">
        <div class="citem"><div class="ic"><i data-lucide="map-pin"></i></div><div><b>ঠিকানা</b><span class="muted">${esc(s.address)}</span></div></div>
        <div class="citem"><div class="ic"><i data-lucide="phone"></i></div><div><b>ফোন</b><a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}" class="muted">${esc(s.phone)}</a>${s.phone2 ? ` <span class="muted">, ${esc(s.phone2)}</span>` : ''}</div></div>
        <div class="citem"><div class="ic"><i data-lucide="clock"></i></div><div><b>অফিস সময়</b><span class="muted">${esc(s.officeHours)}</span></div></div>
        <iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&output=embed" title="ম্যাপ"></iframe>
      </div>
      <form class="cbox" onsubmit="sendLead(event)">
        <h3>মেসেজ পাঠান</h3>
        <div class="row2"><div class="field"><label>আপনার নাম</label><input class="in" name="name" required></div><div class="field"><label>মোবাইল নম্বর</label><input class="in" name="phone" required inputmode="tel"></div></div>
        <div class="field"><label>কোন কোর্সে আগ্রহী</label><select class="in" name="course"><option value="">বেছে নিন</option>${S.courses.map(c => `<option>${esc(c.title)} ${esc(c.level || '')}</option>`).join('')}</select></div>
        <div class="field"><label>মেসেজ</label><textarea class="in" name="msg" placeholder="আপনার প্রশ্ন লিখুন"></textarea></div>
        <button class="btn btn-red btn-lg" style="width:100%"><i data-lucide="send"></i> পাঠান</button>
      </form>
    </div></div></section>`;
}
async function sendLead(e){
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true;
  try { await DB.add('leads', {name:f.name.value.trim(), phone:f.phone.value.trim(), course:f.course.value, msg:f.msg.value.trim(), status:'new', createdAt:Date.now()}); f.reset(); toast('ধন্যবাদ! আমরা শীঘ্রই যোগাযোগ করব'); }
  catch(x){ toast('পাঠানো যায়নি, সরাসরি কল করুন'); } b.disabled = false;
}

function pageHero(title, sub, crumb){ return `<section class="phero"><div class="wrap"><div class="crumb"><a href="#/">হোম</a> / ${esc(crumb || title)}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></section>`; }

function pageCourses(){
  view().innerHTML = pageHero('সকল কোর্স', 'NSDA অ্যাক্রেডিটেড ও প্রফেশনাল কোর্স। ফি, মেয়াদ ও বিস্তারিত দেখে আজই ভর্তি হোন।', 'কোর্সসমূহ') +
    `<section class="sec" style="padding-top:50px"><div class="wrap"><div class="csearch"><i data-lucide="search"></i><input class="in" id="csq" placeholder="কোর্স খুঁজুন: যেমন গ্রাফিক, মার্কেটিং, AI, অফিস..."></div><div class="chips" id="chips">${GROUPS.map(([k, t]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-g="${k}">${t}</button>`).join('')}</div><div class="course-grid" id="cgrid"></div></div></section>`;
  renderCourseGrid('all');
  $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('#chips .chip').forEach(x => x.classList.toggle('on', x === b)); renderCourseGrid(b.dataset.g); };
  $('#csq').oninput = () => renderCourseGrid();
}

function pageCourse(id){
  const c = courseById(id);
  if (!c || c.status === 'hidden'){ view().innerHTML = pageHero('কোর্সটি পাওয়া যায়নি', '', 'কোর্স') + '<div class="wrap empty"><a class="btn btn-dark" href="#/courses">সব কোর্স দেখুন</a></div>'; return; }
  const list = (a, ic) => (a || []).filter(Boolean).map(x => `<li><i data-lucide="${ic || 'circle-check'}"></i><span>${esc(x)}</span></li>`).join('');
  view().innerHTML = pageHero(esc(c.title) + (c.level ? ` <span style="opacity:.6">– ${esc(c.level)}</span>` : ''), esc(c.titleBn || '') + (c.summary ? ' • ' + esc(c.summary) : ''), 'কোর্স') +
  `<section class="sec" style="padding-top:44px"><div class="wrap cd-grid">
    <div>
      ${c.category === 'nsda' ? `<div class="note ok" style="display:flex;gap:12px;align-items:center"><img src="assets/nsda-logo.png" alt="" style="height:44px;background:#fff;border-radius:8px;padding:2px"><div><b>NSDA অ্যাক্রেডিটেড কোর্স ও অ্যাসেসমেন্ট সেন্টার</b><br>জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ কর্তৃক অনুমোদিত${c.accFrom ? ` • মেয়াদ ${bn(c.accFrom)} থেকে ${bn(c.accTo)}` : ''} • <a class="link" href="#/documents">ডকুমেন্ট দেখুন</a></div></div>` : ''}
      ${c.outcomes && c.outcomes.length ? `<div class="block"><h2>এই কোর্সে যা শিখবেন</h2><ul class="checks">${list(c.outcomes)}</ul></div>` : ''}
      ${c.modules && c.modules.length ? `<div class="block"><h2>কোর্স মডিউল</h2><div class="modules">${c.modules.filter(Boolean).map(m => `<div class="module"><div><b>${esc(m)}</b></div></div>`).join('')}</div></div>` : ''}
      ${c.career && c.career.length ? `<div class="block"><h2>ক্যারিয়ার সুযোগ</h2><ul class="checks">${list(c.career, 'briefcase')}</ul></div>` : ''}
      ${(() => { const bs = upcomingBatches().filter(b => b.courseId === c.id); return bs.length ? `<div class="block"><h2>আসন্ন ব্যাচ</h2><div class="batch-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${bs.map(batchCard).join('')}</div></div>` : ''; })()}
      <div class="block"><h2>কোর্সের সুবিধা</h2><ul class="checks">${list(['অভিজ্ঞ ইন্সট্রাক্টর','প্রতিজনের জন্য আলাদা কম্পিউটার','প্রজেক্টভিত্তিক হাতে-কলমে ক্লাস','QR যাচাইযোগ্য সার্টিফিকেট','লাইফটাইম সাপোর্ট','ক্যারিয়ার ও ফ্রিল্যান্সিং গাইডলাইন'])}</ul></div>
    </div>
    <aside class="cd-side">${courseTop(c, 170)}<div class="inner">
      <div>${priceHTML(c)}${num(c.regularFee) > num(c.fee) ? ` <span class="st active">${bn(Math.round((1 - num(c.fee) / num(c.regularFee)) * 100))}% ছাড়</span>` : ''}</div>
      <ul><li><span>মেয়াদ</span><b>${esc(c.duration || '')}</b></li>${c.schedule ? `<li><span>ক্লাস</span><b>${esc(c.schedule)}</b></li>` : ''}${c.startDate ? `<li><span>ব্যাচ শুরু</span><b>${esc(c.startDate)}</b></li>` : ''}${c.seats ? `<li><span>সিট</span><b>${bn(c.seats)}টি</b></li>` : ''}<li><span>ক্লাসের ধরন</span><b>অফলাইন (ল্যাবে)</b></li><li><span>সার্টিফিকেট</span><b>হ্যাঁ</b></li></ul>
      ${c.externalUrl ? `<a class="btn btn-red btn-lg" style="width:100%" href="${esc(c.externalUrl)}" target="_blank" rel="noopener">কোর্সের ওয়েবসাইটে যান <i data-lucide="external-link"></i></a>` : `<a class="btn btn-red btn-lg" style="width:100%" href="#/enroll/${esc(c.id)}"><i data-lucide="graduation-cap"></i> এখনই ভর্তি হোন</a>`}
      <a class="btn btn-ghost" style="width:100%;margin-top:10px" href="tel:${esc(st().phone.replace(/[^\d+]/g, ''))}"><i data-lucide="phone"></i> কল করুন ${esc(st().phone)}</a>
      <button class="btn btn-ghost" style="width:100%;margin-top:10px" onclick="AI.ask('${esc(c.title)} ${esc(c.level || '')} কোর্সটা কি আমার জন্য ঠিক হবে? কী কী শিখবো আর কোর্স শেষে কী করতে পারবো?')"><i data-lucide="sparkles"></i> এই কোর্স নিয়ে AI কে জিজ্ঞেস করুন</button>
      ${shareBox(c.title + (c.level ? ' ' + c.level : ''), '#/course/' + c.id)}
    </div></aside>
  </div></section>`;
}

function pageDocuments(){
  const s = st();
  const nsda = S.courses.filter(c => c.category === 'nsda');
  view().innerHTML = pageHero('অনুমোদন ও সরকারি ডকুমেন্টস', 'আমাদের সব নিবন্ধন সনদ, কোর্স অ্যাক্রেডিটেশন ও লাইসেন্স সবার জন্য উন্মুক্ত। ছবিতে ক্লিক করে বড় করে দেখুন।', 'ডকুমেন্টস') +
  `<section class="sec" style="padding-top:44px"><div class="wrap">
    <div class="reg-card"><img src="assets/nsda-logo.png" alt=""><div><h3>Skills Training Provider (STP) নিবন্ধন</h3><p class="muted" style="margin:0 0 8px">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার • প্রধানমন্ত্রীর কার্যালয় • জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ (NSDA)</p>
      <div class="kv"><span>নিবন্ধন নং: <b>${esc(s.nsdaReg)}</b></span><span>ইস্যু: <b>${bn(s.nsdaIssued)}</b></span><span>মেয়াদ: <b>${bn(s.nsdaValid)}</b></span><span>আইন: <b>NSDA Act 2018, ধারা ১৬(১)</b></span></div></div>
      <span class="verified" style="font-size:.9rem;padding:8px 14px"><i data-lucide="shield-check"></i> সক্রিয় নিবন্ধন</span></div>
    ${nsda.length ? `<h2 style="margin:10px 0 16px">NSDA অ্যাক্রেডিটেড কোর্স ও অ্যাসেসমেন্ট সেন্টার</h2><div class="tbl-wrap" style="margin-bottom:40px"><table class="acc-table"><thead><tr><th>কোর্স</th><th>লেভেল</th><th>কোর্স অ্যাক্রেডিটেশন</th><th>অ্যাসেসমেন্ট সেন্টার</th><th>মেয়াদ</th></tr></thead><tbody>
      ${nsda.map(c => `<tr><td><a class="link" href="#/course/${esc(c.id)}">${esc(c.title)}</a></td><td>${esc(c.level || '')}</td><td><span class="ok-tag"><i data-lucide="circle-check"></i> Approved</span></td><td><span class="ok-tag"><i data-lucide="circle-check"></i> Approved</span></td><td>${esc(c.accFrom || '')}${c.accTo ? ' – ' + esc(c.accTo) : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <h2 style="margin-bottom:16px">সরকারি ডকুমেন্টস</h2>
    <div class="doc-grid">${govtDocs().map(docCard).join('')}</div>
    <h2 style="margin:46px 0 16px">সম্মাননা ও পুরস্কার</h2>
    <div class="doc-grid">${awards().map(docCard).join('') || '<p class="muted">শীঘ্রই যুক্ত করা হবে</p>'}</div>
    <div class="note info" style="margin-top:34px"><b>ডকুমেন্ট যাচাই:</b> NSDA নিবন্ধন যাচাই করতে nsda.gov.bd তে STP আইডি <b>${esc(s.nsdaReg)}</b> লিখে খুঁজুন, অথবা সনদের QR কোড স্ক্যান করুন।</div>
  </div></section>`;
}

function pageNotices(){
  view().innerHTML = pageHero('নোটিশ বোর্ড', 'ভর্তি, ক্লাস, পরীক্ষা ও অন্যান্য সব ঘোষণা।', 'নোটিশ') +
    `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:820px">${S.notices.map(noticeHTML).join('') || '<p class="empty">এখন কোনো নোটিশ নেই</p>'}</div></section>`;
}
function pageContact(){ view().innerHTML = pageHero('যোগাযোগ', 'সরাসরি অফিসে আসুন, কল করুন বা মেসেজ পাঠান।', 'যোগাযোগ') + contactSection(); }

async function pageVerify(q){
  q = decodeURIComponent(q || '').trim().toUpperCase();
  view().innerHTML = pageHero('সার্টিফিকেট যাচাই', 'Digital IT Center থেকে ইস্যু করা যেকোনো সার্টিফিকেট এখানে যাচাই করুন।', 'সার্টিফিকেট যাচাই') +
  `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:760px">
    <form class="verify-form cbox" style="margin-bottom:22px" onsubmit="event.preventDefault();location.hash='#/verify/'+encodeURIComponent(this.q.value.trim())"><input class="in" name="q" value="${esc(q)}" placeholder="সার্টিফিকেট সিরিয়াল নম্বর, যেমন DIT-2026-0001" required><button class="btn btn-red"><i data-lucide="shield-check"></i> যাচাই করুন</button></form>
    <div id="vres">${q ? '<div class="spinner"></div>' : ''}</div></div></section>`;
  icons();
  if (!q) return;
  const c = await DB.get('certificates/' + q).catch(() => null);
  $('#vres').innerHTML = c && c.status !== 'revoked' ? `<div class="cbox" style="border-color:#bfe8cd">
      <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px"><div style="width:56px;height:56px;border-radius:50%;background:var(--ok-l);color:var(--ok);display:grid;place-items:center;font-size:1.7rem"><i data-lucide="badge-check"></i></div><div><h3 style="margin:0;color:var(--ok)">সার্টিফিকেটটি সঠিক</h3><span class="muted">Digital IT Center কর্তৃক ইস্যুকৃত</span></div></div>
      <table class="acc-table" style="box-shadow:none"><tbody>
        ${[['শিক্ষার্থীর নাম', c.name], ['পিতার নাম', c.father], ['মাতার নাম', c.mother], ['কোর্স', c.course], ['মেয়াদ', c.duration], ['সেশন', c.session], ['গ্রেড', c.grade], ['সিরিয়াল নং', c.serial], ['রেজি নং', c.regNo], ['রোল নং', c.roll], ['ইস্যুর তারিখ', c.issueDate ? dmy(c.issueDate) : '']].filter(r => r[1]).map(r => `<tr><td class="muted" style="width:40%">${r[0]}</td><td><b>${esc(r[1])}</b></td></tr>`).join('')}
      </tbody></table>
      <button class="btn btn-dark" style="margin-top:16px" onclick="printCert('${esc(q)}')"><i data-lucide="eye"></i> সার্টিফিকেট দেখুন</button></div>`
    : `<div class="cbox" style="border-color:#fecaca"><div style="display:flex;gap:14px;align-items:center"><div style="width:56px;height:56px;border-radius:50%;background:#fee2e2;color:#b91c1c;display:grid;place-items:center;font-size:1.7rem"><i data-lucide="${c ? 'ban' : 'x'}"></i></div><div><h3 style="margin:0;color:#b91c1c">${c ? 'এই সার্টিফিকেটটি বাতিল করা হয়েছে' : 'কোনো সার্টিফিকেট পাওয়া যায়নি'}</h3><span class="muted">নম্বরটি আবার দেখে লিখুন, অথবা অফিসে যোগাযোগ করুন: ${esc(st().phone)}</span></div></div></div>`;
  icons();
}
/* ======================= AUTH + STUDENT ======================= */
function pageLogin(mode){
  if (S.user){ location.hash = S.next || (S.isAdmin ? '#/admin' : '#/dashboard'); S.next = ''; return; }
  mode = mode || 'login';
  view().innerHTML = `<div class="auth-wrap"><div class="auth">
    <div style="text-align:center;margin-bottom:18px"><img src="assets/logo-mark.png" alt="" style="height:56px;margin:0 auto 8px"><h2 style="margin:0">${mode === 'admin' ? 'অ্যাডমিন লগইন' : 'স্টুডেন্ট অ্যাকাউন্ট'}</h2><p class="muted" style="margin:0">${S.next && S.next.startsWith('#/enroll') ? 'ভর্তি হতে আগে লগইন বা অ্যাকাউন্ট খুলুন' : 'Digital IT Center'}</p></div>
    ${mode !== 'admin' ? `<div class="tabs"><button class="${mode === 'login' ? 'on' : ''}" onclick="pageLogin('login')">লগইন</button><button class="${mode === 'register' ? 'on' : ''}" onclick="pageLogin('register')">নতুন অ্যাকাউন্ট</button></div>` : ''}
    <form onsubmit="doAuth(event,'${mode}')">
      ${mode === 'register' ? `<div class="field"><label>পূর্ণ নাম</label><input class="in" name="name" required></div><div class="field"><label>মোবাইল নম্বর</label><input class="in" name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></div>` : ''}
      <div class="field"><label>ইমেইল</label><input class="in" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label>পাসওয়ার্ড</label><input class="in" name="pass" type="password" required minlength="6" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}"></div>
      <button class="btn btn-red btn-lg" style="width:100%">${mode === 'register' ? 'অ্যাকাউন্ট খুলুন' : 'লগইন'}</button>
    </form>
    ${mode === 'login' ? `<p style="text-align:right;margin:10px 0 0"><a class="link" style="font-size:.9rem" onclick="forgot()">পাসওয়ার্ড ভুলে গেছেন?</a></p>` : ''}
    <div class="or">অথবা</div>
    <button class="btn btn-ghost" style="width:100%" onclick="doGoogle()"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> Google দিয়ে চালিয়ে যান</button>
    ${MODE === 'demo' && mode === 'admin' ? '<div class="note info" style="margin-top:14px">ডেমো অ্যাডমিন: admin@demo.com / admin123</div>' : ''}
  </div></div>`;
  icons();
}
async function doAuth(e, mode){
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true;
  try {
    if (mode === 'register'){ S.pendingName = f.name.value.trim(); S.pendingPhone = f.phone.value.trim(); await AUTH.register(S.pendingName, f.email.value, f.pass.value); if (MODE === 'live') toast('অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল ভেরিফাই লিংক পাঠানো হয়েছে।', 4500); }
    else await AUTH.login(f.email.value, f.pass.value);
  } catch(x){ toast(authErr(x)); b.disabled = false; }
}
async function doGoogle(){ try { await AUTH.google(); } catch(x){ toast(authErr(x)); } }
async function forgot(){ const e = prompt('আপনার ইমেইল লিখুন'); if (!e) return; try { await AUTH.reset(e); toast('পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে'); } catch(x){ toast(authErr(x)); } }
async function logout(){ await AUTH.logout(); location.hash = '#/'; }

function payMethods(){
  const s = st(), m = [];
  if (s.sslEnabled && MODE === 'live') m.push(['ssl', 'অনলাইন পেমেন্ট', 'কার্ড/বিকাশ/নগদ/ব্যাংক']);
  if (s.bkash) m.push(['bKash', 'বিকাশ', s.bkash]);
  if (s.nagad) m.push(['Nagad', 'নগদ', s.nagad]);
  if (s.rocket) m.push(['Rocket', 'রকেট', s.rocket]);
  m.push(['Cash', 'অফিসে ক্যাশ', 'সরাসরি অফিসে']);
  return m;
}
function payBlock(amount, minAmount){
  const m = payMethods();
  return `<div class="field"><label>পেমেন্ট মাধ্যম</label><div class="pay-opts" id="payOpts">${m.map((x, i) => `<div class="pay-opt ${i ? '' : 'on'}" data-m="${x[0]}">${x[1]}<small>${esc(x[2])}</small></div>`).join('')}</div></div>
    <div id="payInfo"></div>
    <div class="field"><label>কত টাকা দিচ্ছেন</label><input class="in" name="amount" type="number" min="${minAmount || 1}" max="${amount}" value="${amount}" required><small class="muted">কিস্তিতে দিতে চাইলে কম টাকা লিখুন। বাকি টাকা পরে দিতে পারবেন।</small></div>
    <div id="trxFields"></div>`;
}
function wirePay(form){
  const set = m => {
    $$('#payOpts .pay-opt', form).forEach(o => o.classList.toggle('on', o.dataset.m === m)); form.dataset.method = m;
    const s = st(), n = {bKash:s.bkash, Nagad:s.nagad, Rocket:s.rocket}[m];
    $('#payInfo', form).innerHTML = m === 'ssl' ? '<div class="note info">পরের ধাপে SSLCommerz এর নিরাপদ পেমেন্ট পেজে নিয়ে যাওয়া হবে। পেমেন্ট সফল হলে সাথে সাথে ভর্তি নিশ্চিত ও মানি রিসিট তৈরি হবে।</div>'
      : m === 'Cash' ? '<div class="note info">ভর্তির আবেদন জমা হবে। অফিসে এসে টাকা দিলে আমরা ভর্তি নিশ্চিত করে মানি রিসিট দেব।</div>'
      : `<div class="note"><b>${m}</b> ${esc(s.bkashType || '')} নম্বর <b style="font-size:1.1rem">${esc(n)}</b> এ <b>Send Money</b> করুন। তারপর যে নম্বর থেকে পাঠিয়েছেন সেটি আর Transaction ID নিচে লিখুন। অ্যাডমিন যাচাই করে ভর্তি নিশ্চিত করবেন।</div>`;
    $('#trxFields', form).innerHTML = (m === 'ssl' || m === 'Cash') ? '' : `<div class="row2"><div class="field"><label>যে নম্বর থেকে পাঠিয়েছেন</label><input class="in" name="sender" required inputmode="tel"></div><div class="field"><label>Transaction ID (TrxID)</label><input class="in" name="trx" required style="text-transform:uppercase"></div></div>`;
  };
  $('#payOpts', form).onclick = e => { const o = e.target.closest('.pay-opt'); if (o) set(o.dataset.m); };
  set(payMethods()[0][0]);
}
async function startSSL(body){
  const r = await fetch('/api/sslcommerz-init', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.assign({idToken:await AUTH.token()}, body))});
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.url) throw new Error(d.error || 'পেমেন্ট শুরু করা যায়নি');
  location.href = d.url;
}

async function pageEnroll(id){
  const c = courseById(id);
  if (!c){ location.hash = '#/courses'; return; }
  if (!S.user){ S.next = '#/enroll/' + id; pageLogin('register'); return; }
  const p = S.profile || {};
  const mine = await DB.list('enrollments', ['uid', S.user.uid]).catch(() => []);
  const ex = mine.find(e => e.courseId === id && ['pending','active','completed'].includes(e.status));
  view().innerHTML = pageHero('ভর্তি ফরম', esc(c.title) + ' ' + esc(c.level || '') + ' • ফি ৳' + money(c.fee), 'ভর্তি') +
  `<section class="sec" style="padding-top:40px"><div class="wrap" style="max-width:820px">
    ${ex ? `<div class="note ok">আপনি এই কোর্সে আগেই আবেদন করেছেন (অবস্থা: ${statusBn(ex.status)})। <a class="link" href="#/dashboard">ড্যাশবোর্ডে দেখুন</a></div>` : ''}
    <form class="cbox" id="enrollForm" onsubmit="submitEnroll(event,'${esc(id)}')">
      <h3><i data-lucide="user"></i> শিক্ষার্থীর তথ্য</h3>
      <p class="muted" style="font-size:.9rem">সার্টিফিকেটে এই তথ্যগুলো ব্যবহার হবে, তাই সঠিকভাবে ইংরেজিতে লিখুন।</p>
      <div class="row2"><div class="field"><label>শিক্ষার্থীর নাম (ইংরেজিতে)</label><input class="in" name="name" required value="${esc(p.name || '')}"></div><div class="field"><label>মোবাইল নম্বর</label><input class="in" name="phone" required value="${esc(p.phone || '')}" inputmode="tel"></div></div>
      <div class="row2"><div class="field"><label>পিতার নাম</label><input class="in" name="father" required value="${esc(p.father || '')}"></div><div class="field"><label>মাতার নাম</label><input class="in" name="mother" required value="${esc(p.mother || '')}"></div></div>
      <div class="row2"><div class="field"><label>শিক্ষাগত যোগ্যতা</label><input class="in" name="education" value="${esc(p.education || '')}" placeholder="যেমন: SSC / HSC"></div><div class="field"><label>জন্ম তারিখ</label><input class="in" name="dob" type="date" value="${esc(p.dob || '')}"></div></div>
      <div class="field"><label>ঠিকানা</label><input class="in" name="address" required value="${esc(p.address || '')}"></div>
      ${upcomingBatches().filter(b => b.courseId === id).length ? `<div class="field"><label>ব্যাচ</label><select class="in" name="batchSel">${upcomingBatches().filter(b => b.courseId === id).map(b => `<option value="${esc(b.name)}">${esc(b.name)} • শুরু ${esc(fmtDate(b.startDate))} • ${esc(b.days || '')} ${esc(b.time || '')}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>শিক্ষার্থীর ছবি (আইডি কার্ড ও ভর্তি ফরমের জন্য, ঐচ্ছিক)</label><div class="img-pick"><img src="${esc(p.photo || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=')}" alt=""><div><input type="file" accept="image/*" data-img="photo" data-max="400"><input type="hidden" name="photo" value="${esc(p.photo || '')}"></div></div></div>
      <h3 style="margin-top:10px"><i data-lucide="credit-card"></i> পেমেন্ট</h3>
      <div class="note info" id="feeNote">কোর্স ফি: <b>৳${money(c.fee)}</b>${num(c.regularFee) > num(c.fee) ? ` (নিয়মিত ৳${money(c.regularFee)})` : ''}</div>
      ${(S.coupons || []).length ? `<div class="field"><label>কুপন কোড (থাকলে)</label><div style="display:flex;gap:8px"><input class="in" name="coupon" placeholder="যেমন EID500" style="text-transform:uppercase"><button type="button" class="btn btn-ghost" onclick="applyCoupon(this,'${esc(id)}')">প্রয়োগ</button></div><small id="cpMsg"></small></div>` : ''}
      ${payBlock(num(c.fee))}
      <button class="btn btn-red btn-lg" style="width:100%"><i data-lucide="check-circle"></i> ভর্তি নিশ্চিত করুন</button>
    </form></div></section>`;
  wirePay($('#enrollForm')); wireImgs($('#enrollForm')); icons();
}
async function submitEnroll(e, id){
  e.preventDefault(); const f = e.target, b = f.querySelector('button[class*="btn-lg"]'); const c = courseById(id);
  if (f.coupon && f.coupon.value.trim() && f.dataset.coupon !== f.coupon.value.trim().toUpperCase()) applyCoupon(f.querySelector('[onclick^=applyCoupon]'), id);
  const fee = f.dataset.coupon ? num(f.dataset.fee) : num(c.fee);
  const m = f.dataset.method, amount = Math.min(num(f.amount.value), fee);
  if (!(amount > 0)) return toast('টাকার পরিমাণ লিখুন');
  const prof = {name:f.name.value.trim(), phone:f.phone.value.trim(), father:f.father.value.trim(), mother:f.mother.value.trim(), education:f.education.value.trim(), dob:f.dob.value, address:f.address.value.trim(), photo:f.photo ? f.photo.value : ''};
  b.disabled = true;
  try {
    await DB.set('users/' + S.user.uid, prof, true); S.profile = Object.assign({}, S.profile, prof);
    if (m === 'ssl'){ await startSSL({courseId:id, amount, coupon:f.dataset.coupon || '', batch:f.batchSel ? f.batchSel.value : ''}); return; }
    await DB.add('enrollments', Object.assign({}, prof, {uid:S.user.uid, email:S.user.email, courseId:id, courseTitle:c.title + (c.level && c.category === 'nsda' ? ' – ' + c.level : ''), duration:c.duration || '', fee, regularFee:num(c.fee), coupon:f.dataset.coupon || '', batch:f.batchSel ? f.batchSel.value : '', paid:0,
      payAmount:amount, method:m, sender:f.sender ? f.sender.value.trim() : '', trxId:f.trx ? f.trx.value.trim().toUpperCase() : '', status:'pending', createdAt:Date.now()}));
    modal(`<div style="text-align:center;padding:10px"><div style="width:70px;height:70px;border-radius:50%;background:var(--ok-l);color:var(--ok);display:grid;place-items:center;font-size:2rem;margin:0 auto 14px"><i data-lucide="check"></i></div><h2>আবেদন জমা হয়েছে!</h2><p class="muted">${m === 'Cash' ? 'অফিসে এসে টাকা দিলে ভর্তি নিশ্চিত হবে।' : 'পেমেন্ট যাচাই করে খুব শীঘ্রই ভর্তি নিশ্চিত করা হবে।'} মানি রিসিট আপনার ড্যাশবোর্ডে পাবেন।</p><a class="btn btn-red" href="#/dashboard" onclick="closeModal()">ড্যাশবোর্ডে যান</a></div>`);
  } catch(x){ toast(x.message || 'জমা দেওয়া যায়নি'); b.disabled = false; }
}
const STATUS_BN = {pending:'যাচাই চলছে', initiated:'পেমেন্ট অসম্পূর্ণ', active:'ভর্তি নিশ্চিত', completed:'কোর্স সম্পন্ন', rejected:'বাতিল', fail:'পেমেন্ট ব্যর্থ', cancel:'পেমেন্ট বাতিল', approved:'অনুমোদিত', paid:'পরিশোধিত'};
const statusBn = s => STATUS_BN[s] || s;
const stTag = s => `<span class="st ${esc(s)}">${esc(statusBn(s))}</span>`;

async function pageDashboard(tab){
  if (!S.user){ S.next = '#/dashboard'; pageLogin('login'); return; }
  tab = tab || 'courses';
  const tabs = [['courses','book-open','আমার কোর্স'],['payments','receipt','পেমেন্ট ও রিসিট'],['certs','award','সার্টিফিকেট'],['profile','user','প্রোফাইল']];
  view().innerHTML = `<div class="wrap dash"><aside class="side"><div class="who"><b>${esc((S.profile && S.profile.name) || S.user.name || 'স্টুডেন্ট')}</b><small>${esc(S.user.email)}</small></div>
    ${tabs.map(t => `<a href="#/dashboard/${t[0]}" class="${t[0] === tab ? 'on' : ''}"><i data-lucide="${t[1]}"></i>${t[2]}</a>`).join('')}
    ${S.isAdmin ? '<a href="#/admin"><i data-lucide="shield"></i>অ্যাডমিন প্যানেল</a>' : ''}<a onclick="logout()"><i data-lucide="log-out"></i>লগআউট</a></aside><div id="dmain"><div class="spinner"></div></div></div>`;
  icons();
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const [enr, rc, pays] = await Promise.all([DB.list('enrollments', ['uid', S.user.uid]).catch(() => []), DB.list('receipts', ['uid', S.user.uid]).catch(() => []), DB.list('payments', ['uid', S.user.uid]).catch(() => [])]);
  enr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); rc.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  S.myReceipts = rc;
  const d = $('#dmain'); let h = '';
  if (q.get('pay') === 'success') h += '<div class="note ok"><b>পেমেন্ট সফল!</b> আপনার ভর্তি নিশ্চিত হয়েছে, মানি রিসিট "পেমেন্ট ও রিসিট" এ আছে।</div>';
  if (q.get('pay') === 'fail' || q.get('pay') === 'cancel') h += '<div class="note">পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন অথবা অন্য মাধ্যমে পেমেন্ট করুন।</div>';
  const real = enr.filter(e => !['initiated','fail','cancel'].includes(e.status));
  if (tab === 'courses'){
    h += `<div class="panel"><div class="panel-h"><h2>আমার কোর্স</h2><a class="btn btn-red btn-sm" href="#/courses"><i data-lucide="plus"></i> নতুন কোর্সে ভর্তি</a></div>
    ${real.map(e => { const c = courseById(e.courseId) || {}; const due = Math.max(0, num(e.fee) - num(e.paid)); const pct = num(e.fee) ? Math.round(num(e.paid) / num(e.fee) * 100) : 0; const pend = pays.filter(p => p.enrollmentId === e.id && p.status === 'pending');
      return `<div class="mycourse"><div class="cc-ic ${esc(c.color || 'g1')}"><i data-lucide="${esc(c.icon || 'book-open')}"></i></div><div class="grow"><b>${esc(e.courseTitle)}</b><div class="muted" style="font-size:.88rem">${e.roll ? 'রোল: ' + esc(e.roll) + ' • ' : ''}${e.batch ? 'ব্যাচ: ' + esc(e.batch) + ' • ' : ''}ফি ৳${money(e.fee)} • পরিশোধ ৳${money(e.paid)} • বাকি <b style="color:${due ? '#c2410c' : 'var(--ok)'}">৳${money(due)}</b></div><div class="progress"><i style="width:${pct}%"></i></div></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${stTag(e.status)}${pend.length ? '<span class="st pending">কিস্তি যাচাই চলছে</span>' : ''}${due && e.status !== 'rejected' && !pend.length && e.status !== 'pending' ? `<button class="btn btn-red btn-sm" onclick="payDue('${e.id}')">বাকি টাকা দিন</button>` : ''}</div></div>`; }).join('') || '<div class="empty">এখনও কোনো কোর্সে ভর্তি হননি।<br><br><a class="btn btn-red" href="#/courses">কোর্স দেখুন</a></div>'}</div>`;
  } else if (tab === 'payments'){
    h += `<div class="panel"><div class="panel-h"><h2>মানি রিসিট</h2></div>${rc.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>রিসিট নং</th><th>তারিখ</th><th>কোর্স</th><th>টাকা</th><th>মাধ্যম</th><th></th></tr></thead><tbody>
      ${rc.map(r => `<tr><td><b>${esc(r.no)}</b></td><td>${fmtDate(r.date)}</td><td>${esc(r.courseTitle)}</td><td><b>৳${money(r.amount)}</b></td><td>${esc(r.method)}</td><td><button class="btn btn-ghost btn-sm" onclick="printReceipt('${esc(r.id)}')"><i data-lucide="printer"></i> রিসিট</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">এখনও কোনো রিসিট নেই</p>'}</div>`;
    const pp = pays.filter(p => p.status === 'pending');
    if (pp.length) h += `<div class="panel"><h2 style="font-size:1.1rem">যাচাই চলছে</h2>${pp.map(p => `<p>৳${money(p.amount)} • ${esc(p.method)} • TrxID ${esc(p.trxId)} ${stTag('pending')}</p>`).join('')}</div>`;
  } else if (tab === 'certs'){
    const cs = real.filter(e => e.certId);
    h += `<div class="panel"><div class="panel-h"><h2>আমার সার্টিফিকেট</h2></div>${cs.map(e => `<div class="mycourse"><div class="cc-ic g6" style="background:linear-gradient(135deg,#f6d365,#c9a227)"><i data-lucide="award"></i></div><div class="grow"><b>${esc(e.courseTitle)}</b><div class="muted">সিরিয়াল: ${esc(e.certId)}</div></div><button class="btn btn-dark btn-sm" onclick="printCert('${esc(e.certId)}')"><i data-lucide="eye"></i> দেখুন ও প্রিন্ট</button></div>`).join('') || '<p class="empty">কোর্স সম্পন্ন হলে সার্টিফিকেট এখানে দেখা যাবে</p>'}</div>`;
  } else {
    const p = S.profile || {};
    h += `<form class="panel" onsubmit="saveProfile(event)"><div class="panel-h"><h2>প্রোফাইল</h2></div>
      <div class="row2"><div class="field"><label>নাম</label><input class="in" name="name" value="${esc(p.name || '')}" required></div><div class="field"><label>মোবাইল</label><input class="in" name="phone" value="${esc(p.phone || '')}"></div></div>
      <div class="row2"><div class="field"><label>পিতার নাম</label><input class="in" name="father" value="${esc(p.father || '')}"></div><div class="field"><label>মাতার নাম</label><input class="in" name="mother" value="${esc(p.mother || '')}"></div></div>
      <div class="field"><label>ঠিকানা</label><input class="in" name="address" value="${esc(p.address || '')}"></div>
      <button class="btn btn-dark">সেভ করুন</button></form>
      <form class="panel" onsubmit="sendReview(event)"><h2 style="font-size:1.15rem">রিভিউ দিন</h2><div class="row2"><div class="field"><label>কোর্স</label><select class="in" name="course">${real.map(e => `<option>${esc(e.courseTitle)}</option>`).join('') || '<option>Digital IT Center</option>'}</select></div><div class="field"><label>রেটিং</label><select class="in" name="rating"><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3">★★★</option></select></div></div><div class="field"><textarea class="in" name="text" required placeholder="আপনার অভিজ্ঞতা লিখুন"></textarea></div><button class="btn btn-ghost">পাঠান</button></form>`;
  }
  d.innerHTML = h; icons();
}
async function saveProfile(e){ e.preventDefault(); const f = e.target; const p = {name:f.name.value.trim(), phone:f.phone.value.trim(), father:f.father.value.trim(), mother:f.mother.value.trim(), address:f.address.value.trim()}; await DB.set('users/' + S.user.uid, p, true); S.profile = Object.assign({}, S.profile, p); toast('সেভ হয়েছে'); }
async function sendReview(e){ e.preventDefault(); const f = e.target; await DB.add('reviews', {uid:S.user.uid, name:(S.profile && S.profile.name) || S.user.name, course:f.course.value, rating:num(f.rating.value), text:f.text.value.trim(), status:'pending', createdAt:Date.now()}); f.reset(); toast('ধন্যবাদ! অনুমোদনের পর রিভিউটি দেখা যাবে'); }
async function payDue(eid){
  const e = await DB.get('enrollments/' + eid); const due = Math.max(0, num(e.fee) - num(e.paid));
  modal(`<h2>বাকি টাকা পরিশোধ</h2><p class="muted">${esc(e.courseTitle)} • বাকি ৳${money(due)}</p><form id="dueForm" onsubmit="submitDue(event,'${eid}')">${payBlock(due)}<button class="btn btn-red btn-lg" style="width:100%">পেমেন্ট জমা দিন</button></form>`);
  wirePay($('#dueForm'));
}
async function submitDue(ev, eid){
  ev.preventDefault(); const f = ev.target, m = f.dataset.method, amount = num(f.amount.value); const b = f.querySelector('.btn-lg'); b.disabled = true;
  try {
    if (m === 'ssl'){ await startSSL({enrollmentId:eid, amount}); return; }
    const e = await DB.get('enrollments/' + eid);
    await DB.add('payments', {uid:S.user.uid, enrollmentId:eid, name:e.name, phone:e.phone, courseTitle:e.courseTitle, amount, method:m, sender:f.sender ? f.sender.value.trim() : '', trxId:f.trx ? f.trx.value.trim().toUpperCase() : '', status:'pending', createdAt:Date.now()});
    closeModal(); toast('পেমেন্ট জমা হয়েছে, যাচাইয়ের পর রিসিট পাবেন'); pageDashboard('courses');
  } catch(x){ toast(x.message || 'সমস্যা হয়েছে'); b.disabled = false; }
}
/* ======================= ADMIN ======================= */
/* tiny form builder: [key, label, type, options] ; types: text number date textarea lines select image check */
function fHTML(spec, d){
  d = d || {};
  return spec.map(([k, label, t, o]) => {
    const v = d[k] ?? '';
    if (t === 'row') return `<div class="${o || 'row2'}">${fHTML(label, d)}</div>`;
    if (t === 'h') return `<h3 style="margin:14px 0 8px;font-size:1.02rem">${label}</h3>`;
    let inp;
    if (t === 'textarea') inp = `<textarea class="in" name="${k}">${esc(v)}</textarea>`;
    else if (t === 'lines') inp = `<textarea class="in" name="${k}" placeholder="প্রতি লাইনে একটি">${esc((v || []).join('\n'))}</textarea>`;
    else if (t === 'select') inp = `<select class="in" name="${k}">${o.map(x => { const [val, txt] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(txt)}</option>`; }).join('')}</select>`;
    else if (t === 'check') return `<label class="field" style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" name="${k}" ${v ? 'checked' : ''}> ${label}</label>`;
    else if (t === 'image') inp = `<div class="img-pick"><img src="${esc(v || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=')}" alt=""><div><input type="file" accept="image/*" data-img="${k}" data-max="${o && o.max || ''}"><input type="hidden" name="${k}" value="${esc(v)}"><br><a class="link" style="font-size:.85rem" onclick="this.closest('.img-pick').querySelector('input[type=hidden]').value='';this.closest('.img-pick').querySelector('img').src='data:image/gif;base64,R0lGODlhAQABAAAAACw='">ছবি সরান</a></div></div>`;
    else inp = `<input class="in" name="${k}" type="${t || 'text'}" value="${esc(v)}" ${o && o.req ? 'required' : ''}>`;
    return `<div class="field"><label>${label}</label>${inp}</div>`;
  }).join('');
}
function wireImgs(form, max){
  $$('input[data-img]', form).forEach(i => i.onchange = async () => { const f = i.files[0]; if (!f) return; const box = i.closest('.img-pick'); const url = await compressImage(f, num(i.dataset.max) || max || 1400, .8); if (url.length > 900000){ toast('ছবিটা অনেক বড়, ছোট ছবি দিন'); return; } box.querySelector('input[type=hidden]').value = url; box.querySelector('img').src = url; });
}
function fRead(spec, form){
  const o = {};
  spec.forEach(([k, label, t]) => {
    if (t === 'row'){ Object.assign(o, fRead(label, form)); return; } if (t === 'h') return;
    const el = form.elements[k]; if (!el) return;
    o[k] = t === 'check' ? el.checked : t === 'lines' ? el.value.split('\n').map(x => x.trim()).filter(Boolean) : el.value.trim();
  });
  return o;
}
function formModal(title, spec, data, onSave, wide){
  modal(`<h2>${title}</h2><form id="fm">${fHTML(spec, data)}<div style="display:flex;gap:10px;margin-top:8px"><button class="btn btn-red">সেভ করুন</button><button type="button" class="btn btn-ghost" onclick="closeModal()">বাতিল</button></div></form>`, wide);
  const f = $('#fm'); wireImgs(f);
  f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('.btn-red'); b.disabled = true; try { await onSave(fRead(spec, f), f); closeModal(); toast('সেভ হয়েছে'); } catch(x){ console.error(x); toast(x.message || 'সেভ হয়নি'); b.disabled = false; } };
  return f;
}
async function nextNo(key){
  const c = (await DB.get('site/counters').catch(() => null)) || {};
  const n = num(c[key]) + 1; await DB.set('site/counters', {[key]:n}, true); return n;
}
const pad = (n, l) => String(n).padStart(l, '0');
const yr = () => new Date().getFullYear();

const ATABS = [['overview','layout-dashboard','ড্যাশবোর্ড'],['admissions','user-check','ভর্তি ও পেমেন্ট'],['receipts','receipt','মানি রিসিট'],['certs','award','সার্টিফিকেট'],['courses','book-open','কোর্স'],['docs','file-badge','ডকুমেন্টস ও পুরস্কার'],['notices','megaphone','নোটিশ'],['gallery','images','গ্যালারি'],['reviews','star','রিভিউ'],['leads','inbox','মেসেজ'],['students','users','স্টুডেন্ট'],['settings','settings','সেটিংস'],['admins','shield','অ্যাডমিন টিম']];
const A = {};
async function pageAdmin(tab){
  if (!S.user){ S.next = '#/admin'; pageLogin('admin'); return; }
  if (!S.isAdmin){ view().innerHTML = `<div class="auth-wrap"><div class="auth" style="text-align:center"><h2>অ্যাক্সেস নেই</h2><p class="muted">${esc(S.user.email)} অ্যাডমিন হিসেবে যুক্ত নয়।${MODE === 'live' && S.user.verified === false ? ' আগে ইমেইল ভেরিফাই করুন।' : ''}</p><button class="btn btn-dark" onclick="logout()">লগআউট</button></div></div>`; return; }
  tab = tab || 'overview';
  view().innerHTML = `<div class="wrap dash"><aside class="side"><div class="who"><b>অ্যাডমিন প্যানেল</b><small>${esc(S.user.email)}</small></div>${ATABS.filter(t => t[0] !== 'admins' || S.isOwner).map(t => `<a href="#/admin/${t[0]}" class="${t[0] === tab ? 'on' : ''}"><i data-lucide="${t[1]}"></i>${t[2]}<span class="cnt hide" id="cnt-${t[0]}"></span></a>`).join('')}<a onclick="logout()"><i data-lucide="log-out"></i>লগআউট</a></aside><div id="amain"><div class="spinner"></div></div></div>`;
  icons();
  try { await (ADMIN_PAGES[tab] || ADMIN_PAGES.overview)($('#amain')); } catch(x){ console.error(x); $('#amain').innerHTML = `<div class="note">লোড করা যায়নি: ${esc(x.message)}</div>`; }
  icons();
  Promise.all([DB.list('enrollments', ['status','pending']).catch(() => []), DB.list('payments', ['status','pending']).catch(() => [])]).then(([a, b]) => { const n = a.length + b.length; const el = $('#cnt-admissions'); if (el && n){ el.textContent = bn(n); el.classList.remove('hide'); } });
}
const reAdmin = () => pageAdmin((location.hash.split('/')[2] || 'overview').split('?')[0]);

/* --- receipts helpers --- */
async function makeReceipt(e, amount, method, trxId, note){
  const n = await nextNo('receipt'); const no = `${st().certPrefix || 'DIT'}-R${yr()}-${pad(n, 4)}`;
  const paidTotal = num(e.paid) + num(amount);
  const r = {no, uid:e.uid || '', enrollmentId:e.id || '', name:e.name, father:e.father || '', phone:e.phone || '', roll:e.roll || '', batch:e.batch || '', courseTitle:e.courseTitle, fee:num(e.fee), amount:num(amount), paidTotal, due:Math.max(0, num(e.fee) - paidTotal), method:method || 'Cash', trxId:trxId || '', note:note || '', date:today(), receivedBy:(S.profile && S.profile.name) || S.user.email, createdAt:Date.now()};
  await DB.set('receipts/' + no, r);
  if (e.id) await DB.set('enrollments/' + e.id, {paid:paidTotal, updatedAt:Date.now()}, true);
  return Object.assign({id:no}, r);
}
function afterReceipt(r){ modal(`<div style="text-align:center"><h2>মানি রিসিট তৈরি হয়েছে</h2><p class="muted">রিসিট নং ${esc(r.no)} • ৳${money(r.amount)}</p><button class="btn btn-red" onclick="closeModal();printReceipt('${esc(r.id)}')"><i data-lucide="printer"></i> প্রিন্ট করুন</button> <button class="btn btn-ghost" onclick="closeModal();reAdmin()">পরে</button></div>`); }

const ADMIN_PAGES = {
  async overview(el){
    const [enr, rc, users, leads, pays] = await Promise.all(['enrollments','receipts','users','leads','payments'].map(c => DB.list(c).catch(() => [])));
    const m = new Date().toISOString().slice(0, 7);
    const monthIncome = rc.filter(r => String(r.date).startsWith(m)).reduce((s, r) => s + num(r.amount), 0);
    const totalIncome = rc.reduce((s, r) => s + num(r.amount), 0);
    const act = enr.filter(e => ['active','completed'].includes(e.status));
    const due = act.reduce((s, e) => s + Math.max(0, num(e.fee) - num(e.paid)), 0);
    const pend = enr.filter(e => e.status === 'pending'), pp = pays.filter(p => p.status === 'pending');
    el.innerHTML = `<div class="kpis">
      <div class="kpi"><span><i data-lucide="user-check"></i>মোট ভর্তি</span><b>${bn(act.length)}</b></div>
      <div class="kpi"><span><i data-lucide="hourglass"></i>অপেক্ষমাণ</span><b style="color:var(--warn)">${bn(pend.length + pp.length)}</b></div>
      <div class="kpi"><span><i data-lucide="wallet"></i>এই মাসের আয়</span><b>৳${money(monthIncome)}</b></div>
      <div class="kpi"><span><i data-lucide="alert-circle"></i>মোট বকেয়া</span><b style="color:#c2410c">৳${money(due)}</b></div></div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="kpi"><span>মোট আয় (সব সময়)</span><b>৳${money(totalIncome)}</b></div><div class="kpi"><span>রেজিস্টার্ড অ্যাকাউন্ট</span><b>${bn(users.length)}</b></div><div class="kpi"><span>নতুন মেসেজ</span><b>${bn(leads.filter(l => l.status === 'new').length)}</b></div></div>
      <div class="panel"><div class="panel-h"><h2>দ্রুত কাজ</h2></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-red" onclick="walkInAdmission()"><i data-lucide="user-plus"></i> অফিসে নতুন ভর্তি</button><button class="btn btn-blue" onclick="location.hash='#/admin/certs';setTimeout(()=>certForm(),300)"><i data-lucide="award"></i> সার্টিফিকেট প্রদান</button><button class="btn btn-ghost" onclick="manualReceipt()"><i data-lucide="receipt"></i> মানি রিসিট</button><button class="btn btn-ghost" onclick="location.hash='#/admin/courses'"><i data-lucide="book-open"></i> কোর্স</button></div></div>
      <div class="panel"><div class="panel-h"><h2>কোর্সভিত্তিক ভর্তি ও আয়</h2></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>কোর্স</th><th>ভর্তি</th><th>আদায়</th><th>বকেয়া</th></tr></thead><tbody>
      ${S.allCourses.map(c => { const es = act.filter(e => e.courseId === c.id); if (!es.length) return ''; return `<tr><td>${esc(c.title)} ${esc(c.level || '')}</td><td>${bn(es.length)}</td><td>৳${money(es.reduce((s, e) => s + num(e.paid), 0))}</td><td>৳${money(es.reduce((s, e) => s + Math.max(0, num(e.fee) - num(e.paid)), 0))}</td></tr>`; }).join('') || '<tr><td colspan="4" class="empty">এখনও কোনো ভর্তি নেই</td></tr>'}</tbody></table></div></div>`;
  },

  async admissions(el){
    const [enr, pays] = await Promise.all([DB.list('enrollments').catch(() => []), DB.list('payments', ['status','pending']).catch(() => [])]);
    A.enr = enr.filter(e => !['initiated'].includes(e.status)).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); A.pays = pays;
    el.innerHTML = `${pays.length ? `<div class="panel" style="border-color:#fde3b0"><div class="panel-h"><h2>অপেক্ষমাণ কিস্তি পেমেন্ট</h2></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>শিক্ষার্থী</th><th>কোর্স</th><th>টাকা</th><th>মাধ্যম / TrxID</th><th></th></tr></thead><tbody>
      ${pays.map(p => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.phone)}</small></td><td>${esc(p.courseTitle)}</td><td><b>৳${money(p.amount)}</b></td><td>${esc(p.method)}<br><small>${esc(p.sender)} • <b>${esc(p.trxId)}</b></small></td><td class="acts"><button class="btn btn-ok btn-sm" onclick="approvePay('${p.id}')">অনুমোদন</button><button class="btn btn-danger btn-sm" onclick="rejectPay('${p.id}')">বাতিল</button></td></tr>`).join('')}</tbody></table></div></div>` : ''}
    <div class="panel"><div class="panel-h"><h2>ভর্তি তালিকা</h2><button class="btn btn-red btn-sm" onclick="walkInAdmission()"><i data-lucide="user-plus"></i> অফিসে নতুন ভর্তি</button></div>
      <div class="toolbar"><input class="in" id="aq" placeholder="নাম, মোবাইল, রোল, TrxID খুঁজুন"><select class="in" id="as"><option value="">সব অবস্থা</option>${['pending','active','completed','rejected','fail'].map(s => `<option value="${s}">${statusBn(s)}</option>`).join('')}</select><select class="in" id="ac"><option value="">সব কোর্স</option>${S.allCourses.map(c => `<option value="${esc(c.id)}">${esc(c.title)} ${esc(c.level || '')}</option>`).join('')}</select><button class="btn btn-ghost btn-sm" onclick="exportCSV()"><i data-lucide="download"></i> CSV</button></div>
      <div id="alist"></div></div>`;
    const draw = () => {
      const q = lc($('#aq').value), s = $('#as').value, c = $('#ac').value;
      const list = A.enr.filter(e => (!s || e.status === s) && (!c || e.courseId === c) && (!q || [e.name, e.phone, e.roll, e.trxId, e.email].some(x => lc(x).includes(q))));
      A.filtered = list;
      $('#alist').innerHTML = list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>শিক্ষার্থী</th><th>কোর্স</th><th>ফি / পরিশোধ</th><th>পেমেন্ট</th><th>অবস্থা</th><th></th></tr></thead><tbody>${list.map(e => { const due = Math.max(0, num(e.fee) - num(e.paid)); return `<tr>
        <td><b>${esc(e.name)}</b><br><small class="muted">${esc(e.phone)}${e.roll ? ' • রোল ' + esc(e.roll) : ''}</small></td><td>${esc(e.courseTitle)}<br><small class="muted">${fmtDate(e.createdAt)}</small></td>
        <td>৳${money(e.fee)}<br><small style="color:${due ? '#c2410c' : 'var(--ok)'}">পরিশোধ ৳${money(e.paid)}${due ? ' • বাকি ৳' + money(due) : ''}</small></td>
        <td>${e.status === 'pending' ? `<b>৳${money(e.payAmount)}</b> ${esc(e.method)}<br><small>${esc(e.sender || '')} ${e.trxId ? '• <b>' + esc(e.trxId) + '</b>' : ''}</small>` : `<small>${esc(e.method || '')}</small>`}</td>
        <td>${stTag(e.status)}${e.certId ? '<br><small class="muted">সার্টি: ' + esc(e.certId) + '</small>' : ''}</td>
        <td class="acts">${e.status === 'pending' ? `<button class="btn btn-ok btn-sm" onclick="approveEnr('${e.id}')">অনুমোদন</button><button class="btn btn-danger btn-sm" onclick="setEnr('${e.id}','rejected')">বাতিল</button>` : ''}
          ${['active','completed'].includes(e.status) ? `${due ? `<button class="btn btn-ghost btn-sm" onclick="addPayment('${e.id}')">+ পেমেন্ট</button>` : ''}${e.certId ? `<button class="btn btn-ghost btn-sm" onclick="printCert('${esc(e.certId)}')">সার্টিফিকেট</button>` : `<button class="btn btn-blue btn-sm" onclick="certForm(null,'${e.id}')">সার্টিফিকেট দিন</button>`}` : ''}
          ${['active','completed'].includes(e.status) ? `<button class="btn btn-ghost btn-sm" title="আইডি কার্ড" onclick="printIdCard('${e.id}')"><i data-lucide="id-card"></i></button>` : ''}<button class="btn btn-ghost btn-sm" title="ভর্তি ফরম প্রিন্ট" onclick="printAdmForm('${e.id}')"><i data-lucide="file-text"></i></button>${due && e.phone && ['active','completed'].includes(e.status) ? `<button class="btn btn-ghost btn-sm" title="WhatsApp এ বকেয়া রিমাইন্ডার" style="color:#16a34a" onclick="dueReminder('${e.id}')"><i data-lucide="bell"></i></button>` : ''}
          <button class="btn btn-ghost btn-sm" title="এডিট" onclick="editEnr('${e.id}')"><i data-lucide="pencil"></i></button></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="empty">কিছু পাওয়া যায়নি</p>';
      icons();
    };
    ['aq','as','ac'].forEach(i => $('#' + i).oninput = draw); draw();
  },

  async receipts(el){
    const rc = (await DB.list('receipts').catch(() => [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); A.rc = rc;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>মানি রিসিট</h2><button class="btn btn-red btn-sm" onclick="manualReceipt()"><i data-lucide="plus"></i> নতুন রিসিট</button></div>
      <div class="toolbar"><input class="in" id="rq" placeholder="রিসিট নং, নাম, মোবাইল"><input class="in" id="rm" type="month" value="${new Date().toISOString().slice(0, 7)}"><span id="rsum" class="muted" style="align-self:center"></span></div><div id="rlist"></div></div>`;
    const draw = () => {
      const q = lc($('#rq').value), m = $('#rm').value;
      const list = rc.filter(r => (!m || String(r.date).startsWith(m)) && (!q || [r.no, r.name, r.phone].some(x => lc(x).includes(q))));
      $('#rsum').innerHTML = `${bn(list.length)}টি রিসিট • মোট <b>৳${money(list.reduce((s, r) => s + num(r.amount), 0))}</b>`;
      $('#rlist').innerHTML = list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>রিসিট নং</th><th>তারিখ</th><th>শিক্ষার্থী</th><th>কোর্স</th><th>টাকা</th><th>বাকি</th><th></th></tr></thead><tbody>${list.map(r => `<tr><td><b>${esc(r.no)}</b></td><td>${fmtDate(r.date)}</td><td>${esc(r.name)}<br><small class="muted">${esc(r.phone)}</small></td><td>${esc(r.courseTitle)}</td><td><b>৳${money(r.amount)}</b><br><small class="muted">${esc(r.method)}</small></td><td>৳${money(r.due)}</td><td class="acts"><button class="btn btn-ghost btn-sm" onclick="printReceipt('${esc(r.id)}')"><i data-lucide="printer"></i></button>${S.isOwner ? `<button class="btn btn-danger btn-sm" onclick="delDoc('receipts','${esc(r.id)}')"><i data-lucide="trash-2"></i></button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">এই মাসে কোনো রিসিট নেই</p>';
      icons();
    };
    $('#rq').oninput = draw; $('#rm').oninput = draw; draw();
  },

  async certs(el){
    const cs = (await DB.list('certificates').catch(() => [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)); A.certs = cs;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>সার্টিফিকেট</h2><button class="btn btn-red btn-sm" onclick="certForm()"><i data-lucide="plus"></i> নতুন সার্টিফিকেট</button></div>
      <div class="note info">ভর্তি তালিকা থেকে "সার্টিফিকেট দিন" চাপলে শিক্ষার্থীর তথ্য আপনাআপনি বসে যাবে। প্রতিটি সার্টিফিকেটে QR কোড থাকে, স্ক্যান করলে ওয়েবসাইটে যাচাই দেখাবে।</div>
      <div class="toolbar"><input class="in" id="cq" placeholder="সিরিয়াল, নাম, রোল খুঁজুন"></div><div id="clist"></div></div>`;
    const draw = () => { const q = lc($('#cq').value); const list = cs.filter(c => !q || [c.serial, c.name, c.roll, c.regNo].some(x => lc(x).includes(q)));
      $('#clist').innerHTML = list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>সিরিয়াল</th><th>শিক্ষার্থী</th><th>কোর্স</th><th>গ্রেড</th><th>ইস্যু</th><th></th></tr></thead><tbody>${list.map(c => `<tr><td><b>${esc(c.serial)}</b>${c.status === 'revoked' ? ' ' + stTag('rejected') : ''}</td><td>${esc(c.name)}<br><small class="muted">রোল ${esc(c.roll || '')}</small></td><td>${esc(c.course)}</td><td>${esc(c.grade)}</td><td>${dmy(c.issueDate)}</td><td class="acts"><button class="btn btn-red btn-sm" onclick="printCert('${esc(c.id)}')"><i data-lucide="printer"></i> প্রিন্ট</button><button class="btn btn-blue btn-sm" onclick="printCertForm('${esc(c.id)}')"><i data-lucide="file-text"></i> বোর্ডের কাগজে</button><button class="btn btn-ghost btn-sm" onclick="certForm('${esc(c.id)}')"><i data-lucide="pencil"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">এখনও কোনো সার্টিফিকেট নেই</p>'; icons(); };
    $('#cq').oninput = draw; draw();
  },

  async courses(el){
    const cs = (await DB.list('courses').catch(() => [])).sort(byOrder); A.courses = cs;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>কোর্স (${bn(cs.length)})</h2><div style="display:flex;gap:8px">${!cs.length ? '<button class="btn btn-blue btn-sm" onclick="importDefaults()">ডিফল্ট কোর্স ও ডকুমেন্ট যোগ করুন</button>' : ''}<button class="btn btn-red btn-sm" onclick="courseForm()"><i data-lucide="plus"></i> নতুন কোর্স</button></div></div>
      ${cs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>কোর্স</th><th>ধরন</th><th>ফি</th><th>মেয়াদ</th><th>অবস্থা</th><th></th></tr></thead><tbody>${cs.map(c => `<tr><td>${bn(c.order || '')}</td><td><b>${esc(c.title)}</b> ${esc(c.level || '')}<br><small class="muted">${esc(c.titleBn || '')}</small></td><td>${esc(c.category)}</td><td>৳${money(c.fee)}</td><td>${esc(c.duration)}</td><td>${stTag(c.status === 'hidden' ? 'hidden' : 'active')}</td><td class="acts"><button class="btn btn-ghost btn-sm" onclick="courseForm('${esc(c.id)}')"><i data-lucide="pencil"></i> এডিট</button><button class="btn btn-danger btn-sm" onclick="delDoc('courses','${esc(c.id)}')"><i data-lucide="trash-2"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<div class="note">ডেটাবেসে এখনও কোনো কোর্স সেভ হয়নি, তাই ওয়েবসাইটে ডিফল্ট কোর্সগুলো দেখাচ্ছে। উপরের নীল বাটনে চাপ দিয়ে সেগুলো ডেটাবেসে যোগ করুন, তারপর এডিট করতে পারবেন।</div>'}</div>`;
  },

  async docs(el){
    const ds = (await DB.list('documents').catch(() => [])).sort(byOrder);
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>ডকুমেন্টস ও পুরস্কার</h2><div style="display:flex;gap:8px">${!ds.length ? '<button class="btn btn-blue btn-sm" onclick="importDefaults()">ডিফল্ট যোগ করুন</button>' : ''}<button class="btn btn-red btn-sm" onclick="docForm()"><i data-lucide="plus"></i> নতুন</button></div></div>
      <div class="note info">পুরস্কারের ছবি (DC স্যারের কাছ থেকে সম্মাননা গ্রহণের ছবি, ক্রেস্ট, সনদ) "পুরস্কার" ধরনে যোগ করুন। হোমপেজে অর্জন অংশে দেখাবে।</div>
      <div class="doc-grid">${ds.map(d => `<div class="doc" style="cursor:default"><div class="thumb">${d.img ? `<img src="${esc(d.img)}" alt="">` : '<div class="empty">ছবি নেই</div>'}</div><div class="info"><b>${esc(d.title)}</b><small>${d.kind === 'award' ? '🏆 পুরস্কার' : '📄 ডকুমেন্ট'} • ক্রম ${bn(d.order || '')}</small><div style="display:flex;gap:6px;margin-top:10px"><button class="btn btn-ghost btn-sm" onclick="docForm('${esc(d.id)}')">এডিট</button><button class="btn btn-danger btn-sm" onclick="delDoc('documents','${esc(d.id)}')">মুছুন</button></div></div></div>`).join('') || '<p class="empty">কিছু নেই</p>'}</div></div>`;
  },

  async notices(el){
    const ns = (await DB.list('notices').catch(() => [])).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>নোটিশ</h2><button class="btn btn-red btn-sm" onclick="noticeForm()"><i data-lucide="plus"></i> নতুন নোটিশ</button></div>${ns.map(n => `<div class="notice"><div style="flex:1"><h4>${n.pinned ? '📌 ' : ''}${esc(n.title)}</h4><p>${esc(n.body)}</p><small class="muted">${fmtDate(n.date)}</small></div><div class="acts" style="display:flex;gap:6px;align-items:flex-start"><button class="btn btn-ghost btn-sm" onclick="noticeForm('${n.id}')">এডিট</button><button class="btn btn-danger btn-sm" onclick="delDoc('notices','${n.id}')">মুছুন</button></div></div>`).join('') || '<p class="empty">কোনো নোটিশ নেই</p>'}</div>`;
    A.notices = ns;
  },

  async gallery(el){
    const gs = (await DB.list('gallery').catch(() => [])).sort(byOrder);
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>গ্যালারি</h2><label class="btn btn-red btn-sm"><i data-lucide="upload"></i> ছবি যোগ করুন<input type="file" accept="image/*" multiple hidden onchange="uploadGallery(this)"></label></div>
      <div class="gal-grid">${gs.map(g => `<figure style="position:relative"><img src="${esc(g.img)}" alt=""><button class="btn btn-danger btn-sm" style="position:absolute;right:8px;top:8px" onclick="delDoc('gallery','${g.id}')"><i data-lucide="trash-2"></i></button></figure>`).join('') || '<p class="empty">কোনো ছবি নেই</p>'}</div></div>`;
  },

  async reviews(el){
    const rs = (await DB.list('reviews').catch(() => [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>রিভিউ</h2><button class="btn btn-red btn-sm" onclick="reviewForm()"><i data-lucide="plus"></i> রিভিউ যোগ করুন</button></div>${rs.map(r => `<div class="notice"><div style="flex:1"><h4>${esc(r.name)} <small class="muted">${esc(r.course || '')} ${'★'.repeat(num(r.rating))}</small></h4><p>${esc(r.text)}</p></div><div style="display:flex;gap:6px;align-items:flex-start">${stTag(r.status)}${r.status !== 'approved' ? `<button class="btn btn-ok btn-sm" onclick="setField('reviews','${r.id}','status','approved')">দেখান</button>` : `<button class="btn btn-ghost btn-sm" onclick="setField('reviews','${r.id}','status','pending')">লুকান</button>`}<button class="btn btn-danger btn-sm" onclick="delDoc('reviews','${r.id}')"><i data-lucide="trash-2"></i></button></div></div>`).join('') || '<p class="empty">কোনো রিভিউ নেই</p>'}</div>`;
  },

  async leads(el){
    const ls_ = (await DB.list('leads').catch(() => [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>ওয়েবসাইটের মেসেজ</h2></div>${ls_.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>নাম</th><th>মোবাইল</th><th>কোর্স</th><th>মেসেজ</th><th>তারিখ</th><th></th></tr></thead><tbody>${ls_.map(l => `<tr style="${l.status === 'new' ? 'background:#fffbeb' : ''}"><td><b>${esc(l.name)}</b></td><td><a class="link" href="tel:${esc(l.phone)}">${esc(l.phone)}</a></td><td>${esc(l.course)}</td><td>${esc(l.msg)}</td><td>${fmtDate(l.createdAt)}</td><td class="acts">${l.status === 'new' ? `<button class="btn btn-ok btn-sm" onclick="setField('leads','${l.id}','status','done')">যোগাযোগ হয়েছে</button>` : ''}<button class="btn btn-danger btn-sm" onclick="delDoc('leads','${l.id}')"><i data-lucide="trash-2"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">কোনো মেসেজ নেই</p>'}</div>`;
  },

  async students(el){
    const us = (await DB.list('users').catch(() => [])).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>রেজিস্টার্ড অ্যাকাউন্ট (${bn(us.length)})</h2></div><div class="toolbar"><input class="in" id="uq" placeholder="নাম, ইমেইল, মোবাইল"></div><div id="ulist"></div></div>`;
    const draw = () => { const q = lc($('#uq').value); const l = us.filter(u => !q || [u.name, u.email, u.phone].some(x => lc(x).includes(q)));
      $('#ulist').innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>নাম</th><th>ইমেইল</th><th>মোবাইল</th><th>পিতা</th><th>যোগদান</th></tr></thead><tbody>${l.map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td><td>${esc(u.father || '')}</td><td>${fmtDate(u.createdAt)}</td></tr>`).join('')}</tbody></table></div>`; };
    $('#uq').oninput = draw; draw();
  },

  async settings(el){
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>সেটিংস</h2></div><form id="setForm">${fHTML(SETTINGS_SPEC, st())}<h3 style="margin:14px 0 8px;font-size:1.02rem">প্রশ্নোত্তর (FAQ)</h3><div class="field"><textarea class="in" name="faqs" style="min-height:200px" placeholder="প্রশ্ন | উত্তর (প্রতি লাইনে একটি)">${esc(S.faqs.map(f => f.join(' | ')).join('\n'))}</textarea><small class="muted">প্রতি লাইনে: প্রশ্ন | উত্তর</small></div><button class="btn btn-red btn-lg">সব সেভ করুন</button></form></div>`;
    const f = $('#setForm'); wireImgs(f, 700);
    f.onsubmit = async e => { e.preventDefault(); const s = fRead(SETTINGS_SPEC, f); const faqs = f.faqs.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(x => x[0] && x[1]);
      await DB.set('site/config', {settings:Object.assign({}, st(), s), faqs}, true); S.settings = Object.assign({}, st(), s); S.faqs = faqs; applySettings(); toast('সেটিংস সেভ হয়েছে'); };
  },

  async admins(el){
    const a = (await DB.get('site/admins').catch(() => null)) || {emails:[]};
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>অ্যাডমিন টিম</h2></div><p class="muted">মূল অ্যাডমিন: ${owners().map(esc).join(', ')}</p>
      <form onsubmit="event.preventDefault();addAdmin(this.e.value)" class="toolbar"><input class="in" name="e" type="email" placeholder="নতুন অ্যাডমিনের Gmail" required><button class="btn btn-red btn-sm">যোগ করুন</button></form>
      ${(a.emails || []).map(m => `<div class="notice" style="align-items:center"><div style="flex:1"><b>${esc(m)}</b></div><button class="btn btn-danger btn-sm" onclick="removeAdmin('${esc(m)}')">সরান</button></div>`).join('') || '<p class="muted">অন্য কোনো অ্যাডমিন নেই</p>'}</div>`;
  }
};

const SETTINGS_SPEC = [
  ['', 'প্রতিষ্ঠানের তথ্য', 'h'],
  ['', [['name','নাম (ইংরেজি)'],['nameBn','নাম (বাংলা)']], 'row'],
  ['', [['phone','ফোন'],['phone2','অতিরিক্ত ফোন'],['whatsapp','WhatsApp (8801XXXXXXXXX)']], 'row', 'row3'],
  ['', [['email','ইমেইল'],['studentsCount','মোট শিক্ষার্থী (যেমন 5000+)']], 'row'],
  ['address','ঠিকানা (বাংলা)'], ['addressEn','ঠিকানা (ইংরেজি, রিসিট ও সার্টিফিকেটে)'],
  ['', [['addressShort','সংক্ষিপ্ত ঠিকানা'],['mapQuery','গুগল ম্যাপ লোকেশন']], 'row'],
  ['officeHours','অফিস সময়'],
  ['', [['facebook','Facebook পেজ লিংক'],['youtube','YouTube লিংক']], 'row'],
  ['', 'ঘোষণা বার (সাইটের একদম উপরে)', 'h'],
  ['annOn','ঘোষণা বার চালু','check'],
  ['annText','ঘোষণার লেখা (যেমন: ঈদ উপলক্ষে সব কোর্সে ২০% ছাড়, কোড EID20)'],
  ['', [['annLink','বাটনের লিংক (যেমন #/courses)'],['annBtn','বাটনের লেখা']], 'row'],
  ['heroInterval','হোম পেজের ছবি বদলানোর সময় (সেকেন্ড, ২–১০; একাধিক ছবি থাকলে)'],
  ['', 'নিবন্ধন তথ্য', 'h'],
  ['', [['nsdaReg','NSDA STP নং'],['nsdaIssued','ইস্যু তারিখ'],['nsdaValid','মেয়াদ']], 'row', 'row3'],
  ['', [['tradeLicense','ট্রেড লাইসেন্স নং'],['tictbReg','কারিগরি আইসিটি রেজি নং']], 'row'],
  ['', 'পরিচালক', 'h'],
  ['', [['ownerName','পরিচালকের নাম'],['ownerTitle','পদবি']], 'row'],
  ['ownerMsg','পরিচালকের বার্তা','textarea'], ['ownerPhoto','পরিচালকের ছবি','image'],
  ['', 'পেমেন্ট', 'h'],
  ['', [['bkash','বিকাশ নম্বর'],['nagad','নগদ নম্বর'],['rocket','রকেট নম্বর']], 'row', 'row3'],
  ['bkashType','নম্বরের ধরন (Personal/Merchant/Agent)'],
  ['sslEnabled','SSLCommerz অনলাইন পেমেন্ট চালু (মার্চেন্ট অ্যাকাউন্ট ও Vercel সেটআপের পর)','check'],
  ['receiptNote','মানি রিসিটের নিচের লেখা'],
  ['', 'সার্টিফিকেট', 'h'],
  ['certPrefix','সিরিয়াল প্রিফিক্স (যেমন DIT)'],
  ['', [['ovX','বোর্ডের কাগজে প্রিন্ট: ডানে সরান (mm, বামে হলে -)'],['ovY','নিচে সরান (mm, উপরে হলে -)']], 'row'],
  ['ovSession','বোর্ডের কাগজে উপরের "Session Jul-Dec 2025" ও প্রিন্ট হবে (কাগজে আগে থেকে ছাপা না থাকলে)','check'],
  ['', [['sign1Name','বাম স্বাক্ষরকারীর নাম'],['sign1Title','বাম পদবি']], 'row'], ['sign1Img','বাম স্বাক্ষরের ছবি (সাদা কাগজে সই করে ছবি তুলুন)','image'],
  ['', [['sign2Name','ডান স্বাক্ষরকারীর নাম'],['sign2Title','ডান পদবি']], 'row'], ['sign2Img','ডান স্বাক্ষরের ছবি','image']
];
const COURSE_SPEC = [
  ['', [['title','কোর্সের নাম (ইংরেজি)', 'text', {req:1}],['titleBn','কোর্সের নাম (বাংলা)']], 'row'],
  ['', [['level','লেভেল (যেমন Level 3)'],['category','ধরন','select',[['nsda','NSDA অ্যাক্রেডিটেড'],['tictb','কারিগরি আইসিটি বোর্ড'],['special','স্পেশাল'],['general','সাধারণ']]],['group','বিভাগ','select',[['computer','কম্পিউটার ও আইটি'],['freelancing','ফ্রিল্যান্সিং'],['ai','AI ও টেকনোলজি'],['other','অন্যান্য']]]], 'row', 'row3'],
  ['', [['fee','কোর্স ফি (৳)','number'],['regularFee','নিয়মিত ফি (ছাড়ের আগে)','number'],['duration','মেয়াদ (যেমন ৪ মাস)']], 'row', 'row3'],
  ['', [['seats','সিট সংখ্যা'],['startDate','ব্যাচ শুরু'],['schedule','ক্লাসের সময়']], 'row', 'row3'],
  ['', [['accFrom','অ্যাক্রেডিটেশন শুরু'],['accTo','অ্যাক্রেডিটেশন শেষ'],['order','ক্রম','number']], 'row', 'row3'],
  ['', [['badge','ব্যাজ লেখা (NSDA না হলে)'],['icon','আইকন (lucide নাম)'],['color','রঙ','select',[['g1','নীল'],['g2','সবুজ'],['g3','বেগুনি'],['g4','টিল'],['g5','কমলা'],['g6','লাল'],['g7','আকাশী'],['g8','গোলাপি'],['g9','কালো']]]], 'row', 'row3'],
  ['summary','সংক্ষিপ্ত বিবরণ','textarea'],
  ['outcomes','যা শিখবেন','lines'], ['modules','মডিউল','lines'], ['career','ক্যারিয়ার সুযোগ','lines'],
  ['externalUrl','আলাদা ওয়েবসাইট থাকলে লিংক (না থাকলে খালি)'],
  ['image','কভার ছবি (ঐচ্ছিক)','image'],
  ['status','অবস্থা','select',[['active','দেখাবে'],['hidden','লুকানো']]]
];
function courseForm(id){
  const c = id ? A.courses.find(x => x.id === id) : {status:'active', category:'nsda', group:'computer', color:'g1', icon:'book-open', order:(A.courses.length + 1), seats:'25'};
  formModal(id ? 'কোর্স এডিট' : 'নতুন কোর্স', COURSE_SPEC, c, async d => { const cid = id || lc(d.title + '-' + (d.level || '')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid(); await DB.set('courses/' + cid, Object.assign({}, c, d, {id:cid, updatedAt:Date.now()})); await loadPublic(); reAdmin(); }, true);
  aiButton($('#fm'), 'course');
}
const DOC_SPEC = [['title','শিরোনাম','text',{req:1}],['sub','বিবরণ'],['', [['kind','ধরন','select',[['govt','সরকারি ডকুমেন্ট'],['award','পুরস্কার/সম্মাননা'],['other','অন্যান্য']]],['order','ক্রম','number']], 'row'],['img','ছবি','image']];
async function docForm(id){ const d = id ? await DB.get('documents/' + id) : {kind:'govt'}; formModal(id ? 'এডিট' : 'নতুন ডকুমেন্ট/পুরস্কার', DOC_SPEC, d, async v => { await DB.set('documents/' + (id || uid()), Object.assign({}, d, v, {createdAt:d.createdAt || Date.now()})); await loadPublic(); reAdmin(); }); }
const NOTICE_SPEC = [['title','শিরোনাম','text',{req:1}],['body','বিস্তারিত','textarea'],['date','তারিখ','date'],['pinned','উপরে পিন করুন','check']];
function noticeForm(id){ const n = id ? A.notices.find(x => x.id === id) : {date:today()}; const f = formModal('নোটিশ', NOTICE_SPEC, n, async v => { await DB.set('notices/' + (id || uid()), Object.assign({createdAt:Date.now()}, v)); await loadPublic(); reAdmin(); }); aiButton(f, 'notice'); }
function reviewForm(){ formModal('রিভিউ যোগ', [['name','নাম','text',{req:1}],['course','কোর্স'],['rating','রেটিং','select',['5','4','3']],['text','রিভিউ','textarea'],['photo','ছবি','image']], {}, async v => { await DB.add('reviews', Object.assign(v, {rating:num(v.rating), status:'approved', createdAt:Date.now()})); await loadPublic(); reAdmin(); }); }
async function uploadGallery(inp){ for (const f of inp.files){ const img = await compressImage(f, 1200, .78); await DB.add('gallery', {img, order:0, createdAt:Date.now()}); } await loadPublic(); toast('ছবি যোগ হয়েছে'); reAdmin(); }
async function delDoc(c, id){ if (!confirm('নিশ্চিতভাবে মুছে ফেলবেন?')) return; await DB.del(c + '/' + id); await loadPublic(); toast('মুছে ফেলা হয়েছে'); reAdmin(); }
async function setField(c, id, k, v){ await DB.set(c + '/' + id, {[k]:v}, true); await loadPublic(); reAdmin(); }
async function importDefaults(){
  for (const c of DEFAULT_COURSES) if (!(await DB.get('courses/' + c.id))) await DB.set('courses/' + c.id, c);
  for (const d of DEFAULT_DOCS) if (!(await DB.get('documents/' + d.id))) await DB.set('documents/' + d.id, d);
  await loadPublic(); toast('যোগ হয়েছে'); reAdmin();
}
async function addAdmin(e){ const a = (await DB.get('site/admins').catch(() => null)) || {emails:[]}; a.emails = [...new Set([...(a.emails || []), lc(e)])]; await DB.set('site/admins', a); reAdmin(); }
async function removeAdmin(e){ const a = (await DB.get('site/admins')) || {emails:[]}; a.emails = (a.emails || []).filter(x => x !== e); await DB.set('site/admins', a); reAdmin(); }

/* --- admissions actions --- */
async function approveEnr(id){
  const e = A.enr.find(x => x.id === id);
  const n = await DB.get('site/counters').catch(() => null);
  const roll = e.roll || String(1000 + num(n && n.roll) + 1);
  formModal('ভর্তি অনুমোদন', [['', [['amount','প্রাপ্ত টাকা','number'],['fee','মোট কোর্স ফি (ছাড় দিলে বদলান)','number']], 'row'],['', [['roll','রোল নং'],['batch','ব্যাচ (যেমন Jan-2027)']], 'row'],['session','সেশন (যেমন Jan-Jun 2027)']],
    {amount:e.payAmount, fee:e.fee, roll, batch:e.batch || '', session:e.session || ''},
    async v => {
      if (!e.roll) await nextNo('roll');
      await DB.set('enrollments/' + id, {status:'active', fee:num(v.fee), roll:v.roll, batch:v.batch, session:v.session, approvedAt:Date.now(), approvedBy:S.user.email}, true);
      const r = await makeReceipt(Object.assign({}, e, {fee:num(v.fee), roll:v.roll, batch:v.batch}), v.amount, e.method, e.trxId);
      setTimeout(() => afterReceipt(r), 50);
    });
}
async function setEnr(id, status){ if (!confirm(statusBn(status) + ' করবেন?')) return; await DB.set('enrollments/' + id, {status, updatedAt:Date.now()}, true); reAdmin(); }
function addPayment(id){
  const e = A.enr.find(x => x.id === id); const due = Math.max(0, num(e.fee) - num(e.paid));
  formModal('পেমেন্ট গ্রহণ • বাকি ৳' + money(due), [['', [['amount','টাকা','number'],['method','মাধ্যম','select',['Cash','bKash','Nagad','Rocket','Bank']]], 'row'],['trxId','TrxID (থাকলে)'],['note','নোট']], {amount:due, method:'Cash'},
    async v => { const r = await makeReceipt(e, v.amount, v.method, v.trxId, v.note); setTimeout(() => afterReceipt(r), 50); });
}
async function approvePay(pid){
  const p = A.pays.find(x => x.id === pid); const e = Object.assign({id:p.enrollmentId}, await DB.get('enrollments/' + p.enrollmentId));
  await DB.set('payments/' + pid, {status:'approved', approvedAt:Date.now()}, true);
  const r = await makeReceipt(e, p.amount, p.method, p.trxId); afterReceipt(r);
}
async function rejectPay(pid){ if (!confirm('বাতিল করবেন?')) return; await DB.set('payments/' + pid, {status:'rejected'}, true); reAdmin(); }
const ENR_SPEC = [
  ['', [['name','শিক্ষার্থীর নাম (ইংরেজি)','text',{req:1}],['phone','মোবাইল','text',{req:1}]], 'row'],
  ['', [['father','পিতার নাম'],['mother','মাতার নাম']], 'row'],
  ['', [['education','শিক্ষাগত যোগ্যতা'],['address','ঠিকানা']], 'row'],
  ['', [['roll','রোল নং'],['batch','ব্যাচ'],['session','সেশন']], 'row', 'row3'],
  ['photo','শিক্ষার্থীর ছবি (আইডি কার্ডের জন্য)','image',{max:400}]
];
function walkInAdmission(){
  const spec = [['courseId','কোর্স','select', S.allCourses.filter(c => !c.externalUrl).map(c => [c.id, c.title + ' ' + (c.level || '') + ' (৳' + num(c.fee) + ')'])], ...ENR_SPEC,
    ['', [['fee','মোট ফি (ছাড় দিলে বদলান)','number'],['amount','আজ জমা','number'],['method','মাধ্যম','select',['Cash','bKash','Nagad','Rocket','Bank']]], 'row', 'row3'], ['trxId','TrxID (থাকলে)']];
  const f = formModal('অফিসে নতুন ভর্তি', spec, {method:'Cash'}, async v => {
    const c = courseById(v.courseId); const rn = await nextNo('roll');
    const e = Object.assign({}, v, {uid:'', email:'', courseTitle:c.title + (c.level && c.category === 'nsda' ? ' – ' + c.level : ''), duration:c.duration || '', fee:num(v.fee || c.fee), paid:0, roll:v.roll || String(1000 + rn), status:'active', source:'office', createdAt:Date.now(), approvedBy:S.user.email});
    delete e.amount;
    const id = await DB.add('enrollments', e); e.id = id;
    const r = num(v.amount) > 0 ? await makeReceipt(e, v.amount, v.method, v.trxId) : null;
    if (r) setTimeout(() => afterReceipt(r), 50); else reAdmin();
  }, true);
  const sel = f.courseId, fee = f.fee; const upd = () => { const c = courseById(sel.value); if (c){ fee.value = num(c.fee); f.amount.value = num(c.fee); } }; sel.onchange = upd; upd();
}
async function editEnr(id){
  const e = A.enr.find(x => x.id === id);
  const spec = [...ENR_SPEC, ['', [['fee','মোট ফি','number'],['status','অবস্থা','select',['pending','active','completed','rejected']]], 'row']];
  formModal('ভর্তির তথ্য এডিট', spec, e, async v => { v.fee = num(v.fee); await DB.set('enrollments/' + id, Object.assign(v, {updatedAt:Date.now()}), true); reAdmin(); }, true);
}
function manualReceipt(){
  formModal('নতুন মানি রিসিট', [['', [['name','নাম','text',{req:1}],['phone','মোবাইল']], 'row'],['courseTitle','বিষয়/কোর্স','text',{req:1}],['', [['fee','মোট ফি','number'],['paidBefore','আগে পরিশোধ','number'],['amount','এখন জমা','number']], 'row', 'row3'],['', [['method','মাধ্যম','select',['Cash','bKash','Nagad','Rocket','Bank']],['trxId','TrxID']], 'row'],['note','নোট']], {method:'Cash'},
    async v => { const r = await makeReceipt({name:v.name, phone:v.phone, courseTitle:v.courseTitle, fee:num(v.fee) || num(v.amount), paid:num(v.paidBefore)}, v.amount, v.method, v.trxId, v.note); setTimeout(() => afterReceipt(r), 50); });
}
function exportCSV(){
  const rows = [['Name','Phone','Email','Father','Mother','Course','Roll','Batch','Fee','Paid','Due','Status','Date']].concat((A.filtered || []).map(e => [e.name, e.phone, e.email, e.father, e.mother, e.courseTitle, e.roll, e.batch, e.fee, e.paid, Math.max(0, num(e.fee) - num(e.paid)), e.status, dmy(e.createdAt)]));
  const csv = '﻿' + rows.map(r => r.map(x => '"' + String(x ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'})); a.download = 'admissions-' + today() + '.csv'; a.click();
}

/* --- certificates --- */
const CERT_SPEC = [
  ['', [['name','শিক্ষার্থীর নাম (ইংরেজি)','text',{req:1}],['grade','গ্রেড','select',['A+','A','A-','B','C']]], 'row'],
  ['', [['father','পিতার নাম'],['mother','মাতার নাম']], 'row'],
  ['', [['course','কোর্সের নাম','text',{req:1}],['duration','মেয়াদ (যেমন Six Months)']], 'row'],
  ['', [['session','সেশন (যেমন July 2025 - December 2025)'],['roll','রোল নং'],['regNo','রেজি নং']], 'row', 'row3'],
  ['', [['issueDate','ইস্যুর তারিখ','date'],['status','অবস্থা','select',[['valid','বৈধ'],['revoked','বাতিল']]]], 'row']
];
const durEn = d => { const m = String(d || '').replace(/[০-৯]/g, x => BN.indexOf(x)).match(/(\d+)\s*(মাস|month)/i); if (!m) return d || ''; const w = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][+m[1]] || m[1]; return w + (+m[1] > 1 ? ' Months' : ' Month'); };
async function certForm(id, enrId){
  let c = id ? await DB.get('certificates/' + id) : null;
  if (!c){
    c = {issueDate:today(), grade:'A+', status:'valid'};
    if (enrId){ const e = await DB.get('enrollments/' + enrId); const ac = courseById(e.courseId) || {};
      Object.assign(c, {name:e.name, father:e.father, mother:e.mother, course:(ac.title || e.courseTitle) + (ac.level && ac.category === 'nsda' ? ' (' + ac.level + ')' : ''), duration:durEn(e.duration || ac.duration), session:e.session || '', roll:e.roll || '', enrollmentId:enrId, uid:e.uid || ''}); }
  }
  formModal(id ? 'সার্টিফিকেট এডিট' : 'নতুন সার্টিফিকেট', CERT_SPEC, c, async v => {
    let serial = id;
    if (!serial){ const n = await nextNo('cert'); serial = `${(st().certPrefix || 'DIT').toUpperCase()}-${yr()}-${pad(n, 4)}`; v.regNo = v.regNo || String(yr()).slice(2) + pad(n, 5); }
    const doc = Object.assign({}, c, v, {serial, id:undefined, updatedAt:Date.now(), createdAt:c.createdAt || Date.now()}); delete doc.id;
    await DB.set('certificates/' + serial, doc);
    if (c.enrollmentId) await DB.set('enrollments/' + c.enrollmentId, {certId:serial, status:'completed', completedAt:Date.now()}, true);
    setTimeout(() => modal(`<div style="text-align:center"><h2>সার্টিফিকেট তৈরি হয়েছে</h2><p class="muted">সিরিয়াল ${esc(serial)}</p><button class="btn btn-red" onclick="closeModal();printCert('${esc(serial)}')"><i data-lucide="printer"></i> প্রিন্ট করুন</button> <button class="btn btn-blue" onclick="closeModal();printCertForm('${esc(serial)}')"><i data-lucide="file-text"></i> বোর্ডের কাগজে প্রিন্ট</button> <button class="btn btn-ghost" onclick="closeModal();reAdmin()">পরে</button></div>`), 50);
  }, true);
}
/* ======================= CERTIFICATE + MONEY RECEIPT ======================= */
const siteBase = () => (CFG.siteUrl || (location.origin + location.pathname)).replace(/\/$/, '').replace(/\/index\.html$/, '');
function qrSVG(text){ try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:4, margin:0, scalable:true}); } catch(e){ return ''; } }

function shortSession(x){ const m = String(x || '').match(/([A-Za-z]{3})[a-z]*\.?\s*(\d{4})\s*[-–to]+\s*([A-Za-z]{3})[a-z]*\.?\s*(\d{4})/); if (!m) return x || ''; return m[2] === m[4] ? `${m[1]}-${m[3]} ${m[4]}` : `${m[1]} ${m[2]}-${m[3]} ${m[4]}`; }
function certHTML(c){
  const s = st();
  const v = (x, cls) => `<span class="v ${cls || ''}">${esc(x || '')}</span>`;
  const g = String(c.grade || '').trim();
  const box = k => `<span class="cb">${g === k ? '✓' : ''}</span>`;
  const sig = (n, t, img) => `<div class="sg">${img ? `<img src="${esc(img)}" alt="">` : '<div style="height:11mm"></div>'}<div class="dots"></div><b>${esc(t || '')}</b>${n ? `<small>${esc(n)}</small>` : ''}</div>`;
  return `<div class="cert2"><div class="ring"></div><div class="paper"></div>
  <div class="lbox top">
    <img class="lg" src="assets/logo-mark.png" alt="">
    <div class="t1">Certificate of Registration</div>
    <div class="t2">${esc(s.nsdaReg)}</div>
    <div class="reg">I hereby certify that <u>DIGITAL IT CENTER</u> is registered as a Skills Training Provider under section 16(1) of NSDA Act, 2018.</div>
    <div class="reg2">National Skills Development Authority<br>Prime Minister's Office, Bangladesh<br>Trade License: ${esc(s.tradeLicense)}</div>
  </div>
  <div class="lbox bot"><b>Grading Marks</b>
    <table><tr><td>A+</td><td>${box('A+')}</td><td>80% &amp; Above</td></tr><tr><td>A</td><td>${box('A')}</td><td>70% &amp; Above</td></tr><tr><td>A-</td><td>${box('A-')}</td><td>60% &amp; Above</td></tr><tr><td>B</td><td>${box('B')}</td><td>50% &amp; Above</td></tr><tr><td>C</td><td>${box('C')}</td><td>40% &amp; Above</td></tr></table>
  </div>
  <div class="qr2">${qrSVG(siteBase() + '/#/verify/' + c.serial)}</div>
  <div class="rbox">
    <img class="wm2" src="assets/logo-mark.png" alt="">
    <div class="ap">Registered with NSDA, Govt. of The People's Republic of Bangladesh</div>
    <div class="nm">DIGITAL IT CENTER</div>
    <div class="nm2">FARIDPUR</div>
    <div class="row"><span class="ser">Serial No. <b>${esc(c.serial)}</b></span><span class="scr">Reg No. ${esc(c.regNo || '')}</span></div>
    <div class="row"><span class="scr">Session ${esc(c.sessionShort || shortSession(c.session))}</span><span class="ttl">CERTIFICATE</span><span class="scr">Roll No. ${esc(c.roll || '')}</span></div>
    <div class="body2">
      <div class="ln"><i>This is to certify that</i>${v(c.name)}<i>Son/Daughter</i></div>
      <div class="ln"><i>of</i>${v(c.father)}</div>
      <div class="ln"><i>and</i>${v(c.mother)}</div>
      <div class="ln"><i>on</i>${v(c.course)}</div>
      <div class="ln"><i>has successfully completed the course of "${esc(c.duration || '')}" from the technical training</i></div>
      <div class="ln"><i>center</i>${v('Digital IT Center Faridpur')}</div>
      <div class="ln"><i>in the session</i>${v(c.session)}<i>Issued on ${esc(dmy(c.issueDate))}.</i></div>
      <div class="ln"><i>He/She was awarded an</i>${v(g, 'gr')}<i>Grade.</i><span style="flex:1"></span></div>
    </div>
  </div>
  <div class="sigs">${sig(s.sign1Name, s.sign1Title || 'Registrar', s.sign1Img)}<div class="note2">Note: This certificate is issued without any alteration or erasure. Verify: ${esc(siteBase().replace(/^https?:\/\//, ''))}</div>${sig(s.sign2Name, s.sign2Title || 'Chairman', s.sign2Img)}</div>
  </div>`;
}

/* overlay print: prints only the student's details onto the pre-printed certificate paper supplied by the board */
function certOverlayHTML(c){
  const s = st(), dx = num(s.ovX) * (String(s.ovX).trim().startsWith('-') ? -1 : 1), dy = num(s.ovY) * (String(s.ovY).trim().startsWith('-') ? -1 : 1);
  const at = (x, y, t, al, sz) => t ? `<div class="ov" style="left:${x + dx}mm;top:${y + dy}mm;${al === 'l' ? '' : 'transform:translateX(-50%);'}${sz ? 'font-size:' + sz + 'pt;' : ''}">${esc(t)}</div>` : '';
  return `<div class="cert-ov">
    ${at(234, 62.5, c.regNo, 'l')}${at(236.5, 74, c.roll, 'l')}${s.ovSession ? at(105.6, 76.3, shortSession(c.session), 'l') : ''}
    ${at(185, 91, c.name)}${at(180, 102, c.father)}${at(181, 110.5, c.mother)}${at(180, 119, c.course)}
    ${at(185, 135, 'Digital IT Center Faridpur')}${at(164.5, 143.5, c.session)}${at(154.7, 155, c.grade)}
  </div>`;
}
async function printCertForm(serial){
  const c = await DB.get('certificates/' + serial).catch(() => null);
  if (!c) return toast('সার্টিফিকেট পাওয়া যায়নি');
  previewPrint(`<div class="ov-wrap">${certOverlayHTML(Object.assign({serial}, c))}</div>`, 'A4 landscape', 297, 'বোর্ডের সার্টিফিকেট কাগজে প্রিন্ট • ' + serial);
  const m = $('#modalBox .muted'); if (m) m.innerHTML = 'বোর্ডের দেওয়া খালি সার্টিফিকেট কাগজটা প্রিন্টারে দিন, শুধু শিক্ষার্থীর তথ্যগুলো ঘরে ঘরে প্রিন্ট হবে। প্রিন্টে Scale 100% (Actual size) রাখুন। লেখা একটু সরে গেলে সেটিংস থেকে ডানে/নিচে সরানোর মান (mm) দিন।';
}

function receiptCopy(r, label){
  const s = st(); const due = num(r.due);
  const rows = [['Student Name', r.name], r.father ? ['Father\'s Name', r.father] : null, ['Mobile', r.phone], ['Course', r.courseTitle], (r.roll || r.batch) ? ['Roll / Batch', [r.roll, r.batch].filter(Boolean).join(' / ')] : null, ['Payment Method', r.method + (r.trxId ? ' • TrxID: ' + r.trxId : '')], r.note ? ['Note', r.note] : null].filter(Boolean);
  return `<div class="rcpt">
    <div class="rh"><div class="lgbox"><img src="assets/logo-mark.png" alt=""></div><div><h2>Digital IT Center</h2><p>${esc(s.addressEn)}<br>Phone: ${esc(s.phone)}${s.email ? ' • ' + esc(s.email) : ''}<br>NSDA Reg: ${esc(s.nsdaReg)} • Trade License: ${esc(s.tradeLicense)}</p></div>
      <div class="copy"><span>${label}</span></div></div>
    <div class="rb"><img class="wm" src="assets/logo-mark.png" alt="">
      <div class="rt"><span class="ttl">MONEY RECEIPT</span><span class="no">Receipt No: <b>${esc(r.no)}</b><br>Date: <b>${esc(dmy(r.date))}</b></span></div>
      <table>${rows.map(x => `<tr><td>${x[0]}</td><td><b>${esc(x[1])}</b></td></tr>`).join('')}</table>
      <div class="amt"><div><span>Total Course Fee</span><b>৳ ${moneyEn(r.fee)}</b></div><div class="paid"><span>Received Now</span><b>৳ ${moneyEn(r.amount)}</b></div><div><span>Due Amount</span><b style="color:${due ? '#c2410c' : '#15803d'}">৳ ${moneyEn(due)}</b></div></div>
      <div class="words">In words: <b>Taka ${inWords(r.amount)} Only</b> • Total paid so far: <b>৳ ${moneyEn(r.paidTotal)}</b></div>
      <div class="rf"><div class="stamp ${due ? 'due' : ''}">${due ? 'PARTIALLY PAID' : 'PAID'}</div><div class="sgn"><div style="height:9mm"></div><div class="line">Authorized Signature</div><small>Received by: ${esc(r.receivedBy || '')}</small></div></div>
    </div>
    <div class="fine">${esc(s.receiptNote || '')} • Computer generated receipt</div></div>`;
}
const receiptHTML = r => `<div class="rcpt-page">${receiptCopy(r, 'STUDENT COPY')}<div class="cutline">✂ cut here</div>${receiptCopy(r, 'OFFICE COPY')}</div>`;

function previewPrint(html, pageCss, wmm, title){
  modal(`<div class="panel-h" style="margin-right:40px"><h2 style="margin:0">${title}</h2><button class="btn btn-red" id="doPrint"><i data-lucide="printer"></i> প্রিন্ট / PDF</button></div><div class="doc-preview" id="pv"><div class="doc-scale" id="pvs">${html}</div></div><p class="muted" style="font-size:.85rem;margin:10px 0 0">PDF হিসেবে সেভ করতে প্রিন্ট উইন্ডোতে "Save as PDF" বেছে নিন। "Background graphics" চালু রাখুন।</p>`, true);
  const fit = () => { const pv = $('#pv'), sc = $('#pvs'); if (!pv) return; const k = Math.min(1, (pv.clientWidth - 28) / (wmm * 3.7795)); sc.style.transform = `scale(${k})`; sc.style.height = (sc.firstElementChild.offsetHeight * k) + 'px'; sc.style.width = (wmm * 3.7795 * k) + 'px'; };
  setTimeout(fit, 30); setTimeout(fit, 400);
  $('#doPrint').onclick = () => {
    $('#printArea').innerHTML = html;
    let ps = $('#pageStyle'); if (!ps){ ps = document.createElement('style'); ps.id = 'pageStyle'; document.head.appendChild(ps); }
    ps.textContent = `@media print{@page{size:${pageCss};margin:0}}`;
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); $('#printArea').innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 1500); }, 300);
  };
}
async function printCert(serial){
  const c = await DB.get('certificates/' + serial).catch(() => null);
  if (!c) return toast('সার্টিফিকেট পাওয়া যায়নি');
  previewPrint(certHTML(Object.assign({serial}, c)), 'A4 landscape', 297, 'সার্টিফিকেট • ' + serial);
}
async function printReceipt(id){
  const r = (S.myReceipts || []).find(x => x.id === id) || (A.rc || []).find(x => x.id === id) || await DB.get('receipts/' + id).catch(() => null);
  if (!r) return toast('রিসিট পাওয়া যায়নি');
  previewPrint(receiptHTML(r), 'A4 portrait', 210, 'মানি রিসিট • ' + r.no);
}

/* ======================= NEW FEATURES (batches, seminars, teachers, coupons, ID card, admission form, share, AI) ======================= */

/* ---------- coupons ---------- */
function findCoupon(code, courseId){
  code = String(code || '').trim().toUpperCase(); if (!code) return null;
  return (S.coupons || []).find(x => String(x.code || '').toUpperCase() === code && x.active !== false && (!x.expires || x.expires >= today()) && (!x.courseId || x.courseId === courseId)) || null;
}
const couponFee = (fee, c) => !c ? num(fee) : Math.max(0, Math.round(c.type === 'percent' ? num(fee) * (1 - num(c.value) / 100) : num(fee) - num(c.value)));
const couponLabel = c => c.type === 'percent' ? bn(num(c.value)) + '% ছাড়' : '৳' + money(c.value) + ' ছাড়';
function applyCoupon(btn, courseId){
  const f = btn.closest('form'), c = courseById(courseId), cp = findCoupon(f.coupon.value, courseId), box = $('#cpMsg', f);
  if (!cp){ f.dataset.fee = num(c.fee); f.dataset.coupon = ''; box.innerHTML = '<span style="color:#b91c1c">কুপন কোডটি সঠিক নয় বা মেয়াদ শেষ</span>'; f.amount.max = num(c.fee); return; }
  const fee = couponFee(c.fee, cp); f.dataset.fee = fee; f.dataset.coupon = cp.code.toUpperCase();
  box.innerHTML = `<span style="color:var(--ok)">✓ ${esc(couponLabel(cp))}! নতুন ফি <b>৳${money(fee)}</b> (আগে ৳${money(c.fee)})</span>`;
  f.amount.max = fee; if (num(f.amount.value) > fee) f.amount.value = fee;
  $('#feeNote', f).innerHTML = `কোর্স ফি: <s>৳${money(c.fee)}</s> <b>৳${money(fee)}</b> (কুপন ${esc(cp.code.toUpperCase())})`;
}

/* ---------- share ---------- */
function shareBox(title, hash){
  const url = siteBase() + '/' + hash, t = encodeURIComponent(title + ' - Digital IT Center\n' + url);
  return `<div class="share"><span>শেয়ার করুন:</span>
    <a class="sh wa" href="https://wa.me/?text=${t}" target="_blank" rel="noopener" title="WhatsApp"><svg viewBox="0 0 32 32" width="18" height="18" fill="currentColor"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.5.7 4.8 1.9 6.8L3 29l6.8-2.1c1.9 1 4 1.6 6.2 1.6 7 0 12.7-5.6 12.7-12.6S23 3 16 3zm0 23.1c-2 0-3.9-.6-5.5-1.6l-.4-.2-4 1.2 1.3-3.9-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.4 9.8 10.2 5.1 16 5.1s10.6 4.7 10.6 10.5S21.8 26.1 16 26.1z"/></svg></a>
    <a class="sh fb" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener" title="Facebook"><i data-lucide="facebook"></i></a>
    <a class="sh" onclick="copyText('${esc(url)}')" title="লিংক কপি"><i data-lucide="copy"></i></a></div>`;
}
async function copyText(t){ try { await navigator.clipboard.writeText(t); toast('লিংক কপি হয়েছে'); } catch(e){ prompt('লিংকটি কপি করুন', t); } }

/* ---------- batches + routine ---------- */
const daysLeft = d => { const t = new Date(d); if (isNaN(t)) return null; return Math.ceil((t.setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / 864e5); };
const openBatches = () => (S.batches || []).filter(b => b.status !== 'closed' && b.status !== 'hidden');
const upcomingBatches = () => openBatches().filter(b => b.status === 'open' && (daysLeft(b.startDate) ?? 1) >= 0).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
function batchCard(b){
  const c = courseById(b.courseId) || {}; const dl = daysLeft(b.startDate); const left = Math.max(0, num(b.seats) - num(b.booked));
  return `<div class="bcard"><div class="bc-top ${esc(c.color || 'g1')}"><i data-lucide="${esc(c.icon || 'book-open')}"></i><div><b>${esc(c.title || b.courseTitle || '')}${c.level && c.category === 'nsda' ? ' – ' + esc(c.level.replace('Level ', 'L')) : ''}</b><small>${esc(b.name || '')}</small></div>${dl == null ? '' : `<div class="count">${dl > 0 ? `<b>${bn(dl)}</b><span>দিন বাকি</span>` : dl === 0 ? '<b>আজ</b><span>শুরু</span>' : '<b>চলমান</b><span>ব্যাচ</span>'}</div>`}</div>
    <div class="bc-body">
      <ul><li><i data-lucide="calendar"></i> শুরু: <b>${esc(b.startDate ? fmtDate(b.startDate) : 'শীঘ্রই')}</b></li><li><i data-lucide="calendar-days"></i> ${esc(b.days || '')}</li><li><i data-lucide="clock"></i> ${esc(b.time || '')}</li>${num(b.seats) ? `<li><i data-lucide="users"></i> সিট বাকি: <b style="color:${left < 5 ? '#c2410c' : 'inherit'}">${bn(left)}/${bn(b.seats)}</b></li>` : ''}</ul>
      ${c.id && !c.externalUrl ? `<a class="btn btn-red btn-sm" style="width:100%" href="#/enroll/${esc(c.id)}">এই ব্যাচে ভর্তি হোন</a>` : ''}
    </div></div>`;
}
function pageRoutine(){
  const list = openBatches().sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  const up = list.filter(b => b.status === 'open'), run = list.filter(b => b.status === 'running');
  view().innerHTML = pageHero('ব্যাচ ও ক্লাস রুটিন', 'কোন কোর্সের নতুন ব্যাচ কবে শুরু, কোন দিন কয়টায় ক্লাস, কয়টা সিট বাকি, সব এক জায়গায়।', 'ব্যাচ ও রুটিন') +
  `<section class="sec" style="padding-top:44px"><div class="wrap">
    <h2 style="margin-bottom:16px">আসন্ন ব্যাচ (ভর্তি চলছে)</h2>
    ${up.length ? `<div class="batch-grid">${up.map(batchCard).join('')}</div>` : '<p class="empty">নতুন ব্যাচের তারিখ শীঘ্রই জানানো হবে। আগে থেকে সিট বুক করতে কল করুন: ' + esc(st().phone) + '</p>'}
    ${run.length ? `<h2 style="margin:40px 0 16px">চলমান ব্যাচের ক্লাস রুটিন</h2><div class="tbl-wrap"><table class="acc-table"><thead><tr><th>কোর্স</th><th>ব্যাচ</th><th>ক্লাসের দিন</th><th>সময়</th><th>ইন্সট্রাক্টর</th></tr></thead><tbody>${run.map(b => { const c = courseById(b.courseId) || {}; return `<tr><td><b>${esc(c.title || '')}</b></td><td>${esc(b.name || '')}</td><td>${esc(b.days || '')}</td><td>${esc(b.time || '')}</td><td>${esc(b.teacher || '')}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
  </div></section>`;
}

/* ---------- seminars / events ---------- */
const evOpen = e => e.status !== 'closed' && (!e.date || String(e.date).slice(0, 10) >= today());
function eventCard(e){
  const d = new Date(e.date); const ok = !isNaN(d);
  return `<div class="evcard">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy">` : ''}<div class="ev-body">
    <div class="ev-date">${ok ? `<b>${bn(d.getDate())}</b><span>${d.toLocaleDateString('bn-BD', {month:'short'})}</span>` : '<b>•</b>'}</div>
    <div style="flex:1;min-width:0"><span class="badge free">${e.fee && num(e.fee) ? '৳' + money(e.fee) : 'ফ্রি'}</span><h3>${esc(e.title)}</h3><p class="muted">${esc(e.desc || '')}</p>
      <div class="ev-meta">${ok ? `<span><i data-lucide="clock"></i>${esc(d.toLocaleString('bn-BD', {weekday:'long', hour:'numeric', minute:'2-digit'}))}</span>` : ''}${e.place ? `<span><i data-lucide="map-pin"></i>${esc(e.place)}</span>` : ''}</div>
      ${evOpen(e) ? `<button class="btn btn-red btn-sm" onclick="eventReg('${esc(e.id)}')"><i data-lucide="ticket"></i> ফ্রি রেজিস্ট্রেশন</button>` : '<span class="st rejected">রেজিস্ট্রেশন বন্ধ</span>'}</div></div></div>`;
}
function pageEvents(){
  const list = (S.events || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const up = list.filter(evOpen), past = list.filter(e => !evOpen(e));
  view().innerHTML = pageHero('ফ্রি সেমিনার ও ওয়ার্কশপ', 'ক্যারিয়ার, ফ্রিল্যান্সিং আর AI নিয়ে নিয়মিত ফ্রি সেমিনার। নাম ও মোবাইল নম্বর দিয়ে সিট বুক করুন।', 'সেমিনার') +
  `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:900px">
    ${up.length ? up.map(eventCard).join('') : '<p class="empty">এই মুহূর্তে কোনো সেমিনার নেই। নতুন সেমিনারের খবর পেতে নিচের ফর্মে নাম্বার দিয়ে রাখুন।</p>'}
    ${!up.length ? `<form class="cbox" style="max-width:520px;margin:0 auto" onsubmit="eventReg('',event)"><h3>পরের সেমিনারের খবর পেতে চাই</h3><div class="row2"><div class="field"><label>নাম</label><input class="in" name="name" required></div><div class="field"><label>মোবাইল</label><input class="in" name="phone" required inputmode="tel"></div></div><button class="btn btn-red" style="width:100%">জানাবেন</button></form>` : ''}
    ${past.length ? `<h2 style="margin:40px 0 16px">আগের সেমিনার</h2>${past.slice(0, 6).map(eventCard).join('')}` : ''}
  </div></section>`;
}
function eventReg(id, ev){
  if (ev){ ev.preventDefault(); const f = ev.target; return saveEventReg({}, f.name.value, f.phone.value, f); }
  const e = (S.events || []).find(x => x.id === id); if (!e) return;
  modal(`<h2>${esc(e.title)}</h2><p class="muted">${esc(e.date ? new Date(e.date).toLocaleString('bn-BD', {dateStyle:'long', timeStyle:'short'}) : '')} ${e.place ? '• ' + esc(e.place) : ''}</p>
    <form id="evf"><div class="field"><label>আপনার নাম</label><input class="in" name="name" required></div><div class="field"><label>মোবাইল নম্বর</label><input class="in" name="phone" required inputmode="tel"></div><div class="field"><label>পেশা / পড়াশোনা (ঐচ্ছিক)</label><input class="in" name="msg"></div><button class="btn btn-red btn-lg" style="width:100%"><i data-lucide="ticket"></i> সিট বুক করুন</button></form>`);
  const f = $('#evf'); f.onsubmit = x => { x.preventDefault(); saveEventReg(e, f.name.value, f.phone.value, f, f.msg.value); };
}
async function saveEventReg(e, name, phone, f, msg){
  const b = f.querySelector('button'); b.disabled = true;
  try {
    await DB.add('leads', {type:'seminar', eventId:e.id || '', course:e.title ? 'সেমিনার: ' + e.title : 'পরের সেমিনারের খবর', name:String(name).trim(), phone:String(phone).trim(), msg:String(msg || '').trim(), status:'new', createdAt:Date.now()});
    if (e.id){ modal(`<div style="text-align:center;padding:10px"><div style="width:70px;height:70px;border-radius:50%;background:var(--ok-l);color:var(--ok);display:grid;place-items:center;font-size:2rem;margin:0 auto 14px"><i data-lucide="check"></i></div><h2>রেজিস্ট্রেশন সম্পন্ন!</h2><p class="muted">${esc(e.title)} সেমিনারে আপনার সিট বুক হয়েছে। নির্ধারিত সময়ে চলে আসবেন। প্রয়োজনে কল: ${esc(st().phone)}</p><button class="btn btn-dark" onclick="closeModal()">ঠিক আছে</button></div>`); }
    else { f.reset(); toast('ধন্যবাদ! নতুন সেমিনারের খবর জানানো হবে'); }
  } catch(x){ toast('পাঠানো যায়নি, সরাসরি কল করুন'); }
  b.disabled = false;
}

/* ---------- teachers ---------- */
function teachersSection(){
  const t = S.teachers || []; if (!t.length) return '';
  return `<section class="sec"><div class="wrap"><div class="sec-head"><span class="kicker">আমাদের ইন্সট্রাক্টর</span><h2>অভিজ্ঞ প্রশিক্ষকদের কাছে শিখুন</h2></div>
    <div class="teach-grid">${t.map(x => `<div class="teach">${x.photo ? `<img src="${esc(x.photo)}" alt="">` : `<div class="tav">${esc((x.name || '?')[0])}</div>`}<b>${esc(x.name)}</b><span class="role">${esc(x.title || '')}</span>${x.courses ? `<small>${esc(x.courses)}</small>` : ''}${x.bio ? `<p>${esc(x.bio)}</p>` : ''}</div>`).join('')}</div></div></section>`;
}

/* ---------- home extras ---------- */
function homeExtras(){
  const up = upcomingBatches().slice(0, 3), ev = (S.events || []).filter(evOpen).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 2);
  return `${up.length ? `<section class="sec"><div class="wrap"><div class="sec-head"><span class="kicker">ভর্তি চলছে</span><h2>আসন্ন ব্যাচ</h2><p>সিট সীমিত। তারিখ দেখে আজই আপনার সিট নিশ্চিত করুন।</p></div><div class="batch-grid">${up.map(batchCard).join('')}</div><div style="text-align:center;margin-top:26px"><a href="#/routine" class="btn btn-ghost btn-lg">সব ব্যাচ ও রুটিন <i data-lucide="arrow-right"></i></a></div></div></section>` : ''}
  <section class="sec ai-band"><div class="wrap ai-band-in">
    <div><span class="kicker" style="color:#fbbf24">নতুন • AI কোর্স পরামর্শ</span><h2>কোন কোর্সটা আপনার জন্য সেরা?</h2><p>আপনার পড়াশোনা, আগ্রহ আর লক্ষ্য লিখুন। আমাদের AI সহকারী আপনার জন্য সঠিক কোর্স বেছে দেবে, ফি আর ক্যারিয়ার সুযোগসহ।</p></div>
    <form class="ai-ask" onsubmit="event.preventDefault();AI.ask('আমার সম্পর্কে: '+this.q.value+'\\nআমার জন্য কোন কোর্স সবচেয়ে ভালো হবে? কেন? ফি আর মেয়াদসহ বলুন।')"><textarea class="in" name="q" required placeholder="যেমন: আমি HSC পাশ, কম্পিউটার একটু পারি, ঘরে বসে ফ্রিল্যান্সিং করে আয় করতে চাই"></textarea><button class="btn btn-red btn-lg" style="width:100%"><i data-lucide="sparkles"></i> AI থেকে পরামর্শ নিন</button></form>
  </div></section>
  ${ev.length ? `<section class="sec alt"><div class="wrap" style="max-width:900px"><div class="sec-head"><span class="kicker">ফ্রি সেমিনার</span><h2>আসন্ন সেমিনার ও ওয়ার্কশপ</h2></div>${ev.map(eventCard).join('')}<div style="text-align:center;margin-top:20px"><a href="#/events" class="link">সব সেমিনার →</a></div></div></section>` : ''}
  ${teachersSection()}`;
}

/* ---------- announcement bar ---------- */
function renderAnn(){
  const s = st(), bar = $('#annBar'); if (!bar) return;
  const k = 'dit_ann_' + String(s.annText || '').length + '_' + String(s.annText || '').slice(0, 20);
  if (!s.annOn || !s.annText || ls.get('dit_ann_x') === k){ bar.hidden = true; return; }
  bar.innerHTML = `<div class="wrap ann-in"><i data-lucide="bell-ring"></i><span>${esc(s.annText)}</span>${s.annLink ? `<a href="${esc(s.annLink)}">${esc(s.annBtn || 'বিস্তারিত')} →</a>` : ''}<button aria-label="বন্ধ" onclick="ls.set('dit_ann_x','${esc(k)}');$('#annBar').hidden=true">✕</button></div>`;
  bar.hidden = false; icons();
}

/* ---------- ID card + admission form print ---------- */
function idCardHTML(e){
  const s = st(), c = courseById(e.courseId) || {};
  const qr = qrSVG(`DIT ID | ${e.name} | Roll ${e.roll || ''} | ${e.phone || ''} | ${siteBase()}`);
  const valid = e.validTill || (() => { const d = new Date(e.approvedAt || e.createdAt || Date.now()); const m = num(String(c.duration || e.duration || '').replace(/[০-৯]/g, x => BN.indexOf(x))) || 6; d.setMonth(d.getMonth() + m + 1); return dmy(d); })();
  return `<div class="idc-sheet"><div class="idc front">
      <div class="idc-h"><img src="assets/logo-mark.png" alt=""><div><b>DIGITAL IT CENTER</b><small>Faridpur • NSDA Reg: ${esc(s.nsdaReg)}</small></div></div>
      <div class="idc-band">STUDENT ID CARD</div>
      <div class="idc-b"><div class="idc-ph">${e.photo ? `<img src="${esc(e.photo)}" alt="">` : '<span>PHOTO</span>'}</div>
        <div class="idc-info"><h3>${esc(e.name)}</h3><table>
          <tr><td>Course</td><td>${esc(c.title || e.courseTitle)}</td></tr>
          <tr><td>Roll</td><td><b>${esc(e.roll || '')}</b></td></tr>
          ${e.batch ? `<tr><td>Batch</td><td>${esc(e.batch)}</td></tr>` : ''}
          <tr><td>Mobile</td><td>${esc(e.phone || '')}</td></tr>
          <tr><td>Valid till</td><td>${esc(valid)}</td></tr></table></div></div>
      <div class="idc-f"><div class="idc-qr">${qr}</div><div class="idc-sg">${s.sign2Img ? `<img src="${esc(s.sign2Img)}" alt="">` : '<div style="height:6mm"></div>'}<span>Authorized Signature</span></div></div>
    </div>
    <div class="idc back">
      <div class="idc-h"><img src="assets/logo-mark.png" alt=""><div><b>DIGITAL IT CENTER</b><small>Learn • Practice • Grow</small></div></div>
      <div class="idc-rules"><b>Terms of use</b><ol><li>This card must be carried during classes and exams.</li><li>The card is not transferable.</li><li>If found, please return to the address below.</li></ol></div>
      <div class="idc-addr">${esc(s.addressEn)}<br>Phone: ${esc(s.phone)}${s.email ? ' • ' + esc(s.email) : ''}<br>${esc(siteBase().replace(/^https?:\/\//, ''))}</div>
      <div class="idc-seals"><img src="assets/bd-govt.png" alt=""><img src="assets/nsda-logo.png" alt=""><img src="assets/tictb-seal.png" alt=""></div>
    </div></div>`;
}
async function printIdCard(id){
  const e = (A.enr || []).find(x => x.id === id) || Object.assign({id}, await DB.get('enrollments/' + id));
  previewPrint(idCardHTML(e), 'A4 portrait', 210, 'স্টুডেন্ট আইডি কার্ড • ' + (e.roll || e.name));
  const m = $('#modalBox .muted'); if (m) m.innerHTML = 'A4 কাগজে প্রিন্ট করে কেটে নিন (৮৫.৬ × ৫৪ মিমি, ATM কার্ডের মাপ)। সামনে ও পেছন পাশাপাশি আছে, ভাঁজ করে ল্যামিনেট করুন। ছবি না থাকলে "এডিট" থেকে শিক্ষার্থীর ছবি দিন।';
}
function admissionFormHTML(e){
  const s = st(), c = courseById(e.courseId) || {}; const due = Math.max(0, num(e.fee) - num(e.paid));
  const row = (a, b) => `<tr><td>${a}</td><td>${esc(b || '')}</td></tr>`;
  return `<div class="adm-page"><img class="wm" src="assets/logo-mark.png" alt="">
    <div class="adm-h"><img src="assets/logo-mark.png" alt=""><div><h1>DIGITAL IT CENTER</h1><p>${esc(s.addressEn)}<br>Phone: ${esc(s.phone)} • NSDA Reg: ${esc(s.nsdaReg)} • Trade License: ${esc(s.tradeLicense)}</p></div><div class="adm-ph">${e.photo ? `<img src="${esc(e.photo)}" alt="">` : 'Passport size<br>photo'}</div></div>
    <div class="adm-t"><span>ADMISSION FORM</span></div>
    <div class="adm-meta"><span>Form No: <b>${esc(e.roll ? 'ADM-' + e.roll : String(e.id || '').slice(0, 8).toUpperCase())}</b></span><span>Date: <b>${esc(dmy(e.approvedAt || e.createdAt || Date.now()))}</b></span></div>
    <h3>Course Information</h3><table class="adm-tb">${row('Course', c.title ? c.title + (c.level ? ' (' + c.level + ')' : '') : e.courseTitle)}${row('Duration', durEn(e.duration || c.duration))}${row('Roll No', e.roll)}${row('Batch / Session', [e.batch, e.session].filter(Boolean).join(' / '))}</table>
    <h3>Student Information</h3><table class="adm-tb">${row('Student\'s Name', e.name)}${row('Father\'s Name', e.father)}${row('Mother\'s Name', e.mother)}${row('Date of Birth', e.dob ? dmy(e.dob) : '')}${row('Educational Qualification', e.education)}${row('Mobile', e.phone)}${row('Email', e.email)}${row('Address', e.address)}</table>
    <h3>Payment Information</h3><table class="adm-tb">${row('Total Course Fee', '৳ ' + moneyEn(e.fee))}${row('Paid', '৳ ' + moneyEn(e.paid))}${row('Due', '৳ ' + moneyEn(due))}${e.coupon ? row('Coupon', e.coupon) : ''}</table>
    <div class="adm-decl"><b>Declaration:</b> I hereby declare that the information given above is true. I will abide by all rules and regulations of Digital IT Center and attend classes regularly. Fees once paid are non-refundable.</div>
    <div class="adm-sg"><div><span>Student's Signature</span></div><div><span>Guardian's Signature</span></div><div>${s.sign2Img ? `<img src="${esc(s.sign2Img)}" alt="">` : ''}<span>Authority Signature</span></div></div>
    <div class="adm-office"><b>FOR OFFICE USE:</b> Received by ____________ • Receipt No ____________ • Remarks ______________________</div>
  </div>`;
}
async function printAdmForm(id){
  const e = (A.enr || []).find(x => x.id === id) || Object.assign({id}, await DB.get('enrollments/' + id));
  previewPrint(admissionFormHTML(e), 'A4 portrait', 210, 'ভর্তি ফরম • ' + e.name);
}
/* WhatsApp due reminder */
function dueReminder(id){
  const e = (A.enr || []).find(x => x.id === id); if (!e) return;
  const due = Math.max(0, num(e.fee) - num(e.paid)); let ph = String(e.phone || '').replace(/\D/g, ''); if (ph.startsWith('01')) ph = '88' + ph;
  const t = `আসসালামু আলাইকুম ${e.name},\nDigital IT Center থেকে বলছি। আপনার "${e.courseTitle}" কোর্সের বকেয়া ৳${moneyEn(due)} টাকা। অনুগ্রহ করে দ্রুত পরিশোধ করুন। বিকাশ/নগদ: ${st().bkash || st().phone}\nধন্যবাদ।\nফোন: ${st().phone}`;
  window.open('https://wa.me/' + ph + '?text=' + encodeURIComponent(t), '_blank');
}

/* ---------- admin pages ---------- */
const BATCH_SPEC = () => [
  ['courseId','কোর্স','select', S.allCourses.filter(c => !c.externalUrl).map(c => [c.id, c.title + ' ' + (c.level || '')])],
  ['', [['name','ব্যাচের নাম (যেমন Batch-15)','text',{req:1}],['startDate','শুরুর তারিখ','date'],['status','অবস্থা','select',[['open','ভর্তি চলছে'],['running','চলমান'],['closed','শেষ/লুকানো']]]], 'row', 'row3'],
  ['', [['days','ক্লাসের দিন (যেমন শনি, সোম, বুধ)'],['time','সময় (যেমন সকাল ১০টা - ১২টা)']], 'row'],
  ['', [['seats','মোট সিট','number'],['booked','ভর্তি হয়েছে','number'],['teacher','ইন্সট্রাক্টর']], 'row', 'row3']
];
const TEACHER_SPEC = [['', [['name','নাম','text',{req:1}],['title','পদবি (যেমন Senior Instructor)']], 'row'],['courses','যে কোর্স পড়ান'],['bio','সংক্ষিপ্ত পরিচয়','textarea'],['', [['order','ক্রম','number']], 'row'],['photo','ছবি','image',{max:500}]];
const EVENT_SPEC = [['title','সেমিনারের নাম','text',{req:1}],['', [['date','তারিখ ও সময়','datetime-local'],['place','স্থান'],['fee','ফি (ফ্রি হলে খালি)','number']], 'row', 'row3'],['desc','বিবরণ','textarea'],['status','অবস্থা','select',[['open','রেজিস্ট্রেশন চলছে'],['closed','বন্ধ']]],['img','ব্যানার ছবি (ঐচ্ছিক)','image']];
const COUPON_SPEC = () => [['', [['code','কুপন কোড (যেমন EID500)','text',{req:1}],['type','ধরন','select',[['flat','টাকা ছাড়'],['percent','% ছাড়']]],['value','পরিমাণ','number']], 'row', 'row3'],
  ['', [['courseId','কোন কোর্সে','select',[['', 'সব কোর্সে'], ...S.allCourses.filter(c => !c.externalUrl).map(c => [c.id, c.title + ' ' + (c.level || '')])]],['expires','শেষ তারিখ','date']], 'row'],['active','চালু','check']];

Object.assign(ADMIN_PAGES, {
  async batches(el){
    const bs = (await DB.list('batches').catch(() => [])).sort((a, b) => String(b.startDate).localeCompare(String(a.startDate))); A.batches = bs;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>ব্যাচ ও ক্লাস রুটিন</h2><button class="btn btn-red btn-sm" onclick="batchForm()"><i data-lucide="plus"></i> নতুন ব্যাচ</button></div>
      <div class="note info">"ভর্তি চলছে" ব্যাচগুলো হোমপেজে কাউন্টডাউনসহ দেখাবে, "চলমান" ব্যাচের রুটিন "ব্যাচ ও রুটিন" পেজে দেখাবে।</div>
      ${bs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>কোর্স / ব্যাচ</th><th>শুরু</th><th>দিন ও সময়</th><th>সিট</th><th>অবস্থা</th><th></th></tr></thead><tbody>${bs.map(b => { const c = courseById(b.courseId) || {}; return `<tr><td><b>${esc(c.title || '')}</b><br><small class="muted">${esc(b.name)}</small></td><td>${fmtDate(b.startDate)}</td><td>${esc(b.days || '')}<br><small class="muted">${esc(b.time || '')}</small></td><td>${bn(b.booked || 0)}/${bn(b.seats || 0)}</td><td>${stTag(b.status === 'open' ? 'active' : b.status === 'running' ? 'approved' : 'rejected').replace(/>[^<]+</, '>' + ({open:'ভর্তি চলছে', running:'চলমান', closed:'শেষ'}[b.status] || b.status) + '<')}</td><td class="acts"><button class="btn btn-ghost btn-sm" onclick="batchForm('${b.id}')"><i data-lucide="pencil"></i></button><button class="btn btn-danger btn-sm" onclick="delDoc('batches','${b.id}')"><i data-lucide="trash-2"></i></button></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="empty">এখনও কোনো ব্যাচ নেই</p>'}</div>`;
  },
  async teachers(el){
    const ts = (await DB.list('teachers').catch(() => [])).sort(byOrder); A.teachers = ts;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>শিক্ষক / ইন্সট্রাক্টর</h2><button class="btn btn-red btn-sm" onclick="teacherForm()"><i data-lucide="plus"></i> নতুন শিক্ষক</button></div>
      <div class="teach-grid">${ts.map(x => `<div class="teach">${x.photo ? `<img src="${esc(x.photo)}" alt="">` : `<div class="tav">${esc((x.name || '?')[0])}</div>`}<b>${esc(x.name)}</b><span class="role">${esc(x.title || '')}</span><div style="display:flex;gap:6px;justify-content:center;margin-top:10px"><button class="btn btn-ghost btn-sm" onclick="teacherForm('${x.id}')">এডিট</button><button class="btn btn-danger btn-sm" onclick="delDoc('teachers','${x.id}')">মুছুন</button></div></div>`).join('') || '<p class="empty">কোনো শিক্ষক যোগ করা হয়নি</p>'}</div></div>`;
  },
  async events(el){
    const [es, leads] = await Promise.all([DB.list('events').catch(() => []), DB.list('leads').catch(() => [])]); es.sort((a, b) => String(b.date).localeCompare(String(a.date))); A.events = es;
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>সেমিনার ও ওয়ার্কশপ</h2><button class="btn btn-red btn-sm" onclick="eventForm()"><i data-lucide="plus"></i> নতুন সেমিনার</button></div>
      ${es.map(e => { const regs = leads.filter(l => l.eventId === e.id); return `<div class="notice"><div style="flex:1"><h4>${esc(e.title)}</h4><p>${e.date ? esc(new Date(e.date).toLocaleString('bn-BD', {dateStyle:'medium', timeStyle:'short'})) : ''} ${e.place ? '• ' + esc(e.place) : ''}</p><small><b>${bn(regs.length)}</b> জন রেজিস্ট্রেশন করেছে ${regs.length ? `<a class="link" onclick="showRegs('${e.id}')">তালিকা দেখুন</a>` : ''}</small></div><div style="display:flex;gap:6px;align-items:flex-start">${stTag(evOpen(e) ? 'active' : 'rejected').replace(/>[^<]+</, '>' + (evOpen(e) ? 'চলছে' : 'বন্ধ') + '<')}<button class="btn btn-ghost btn-sm" onclick="eventForm('${e.id}')">এডিট</button><button class="btn btn-danger btn-sm" onclick="delDoc('events','${e.id}')"><i data-lucide="trash-2"></i></button></div></div>`; }).join('') || '<p class="empty">কোনো সেমিনার নেই</p>'}</div>`;
    A.leadsAll = leads;
  },
  async coupons(el){
    const cfg = (await DB.get('site/config').catch(() => null)) || {}; const cs = cfg.coupons || []; A.coupons = cs;
    const [enr] = await Promise.all([DB.list('enrollments').catch(() => [])]);
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>কুপন / ডিসকাউন্ট কোড</h2><button class="btn btn-red btn-sm" onclick="couponForm()"><i data-lucide="plus"></i> নতুন কুপন</button></div>
      <div class="note info">শিক্ষার্থী ভর্তির সময় কোড দিলে ফি কমে যাবে। যেমন ঈদ অফার, রেফারেল বা পুরনো শিক্ষার্থী ছাড়।</div>
      ${cs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>কোড</th><th>ছাড়</th><th>কোর্স</th><th>শেষ তারিখ</th><th>ব্যবহার</th><th>অবস্থা</th><th></th></tr></thead><tbody>${cs.map((c, i) => `<tr><td><b>${esc(c.code)}</b></td><td>${couponLabel(c)}</td><td>${esc(c.courseId ? ((courseById(c.courseId) || {}).title || c.courseId) : 'সব কোর্স')}</td><td>${c.expires ? fmtDate(c.expires) : '—'}</td><td>${bn(enr.filter(e => String(e.coupon || '').toUpperCase() === String(c.code).toUpperCase()).length)} বার</td><td>${stTag(c.active !== false && (!c.expires || c.expires >= today()) ? 'active' : 'rejected').replace(/>[^<]+</, '>' + (c.active !== false && (!c.expires || c.expires >= today()) ? 'চালু' : 'বন্ধ') + '<')}</td><td class="acts"><button class="btn btn-ghost btn-sm" onclick="couponForm(${i})"><i data-lucide="pencil"></i></button><button class="btn btn-danger btn-sm" onclick="delCoupon(${i})"><i data-lucide="trash-2"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">কোনো কুপন নেই</p>'}</div>`;
  }
});
Object.assign(ADMIN_PAGES, {
  async hero(el){
    const hs = (await DB.list('heroSlides').catch(() => [])).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    el.innerHTML = `<div class="panel"><div class="panel-h"><h2>হোম পেজের হিরো ছবি</h2><label class="btn btn-red btn-sm"><i data-lucide="upload"></i> ছবি যোগ করুন<input type="file" accept="image/*" multiple hidden onchange="uploadHero(this)"></label></div>
      <div class="note info">একটি ছবি দিলে সেটাই থাকবে। একাধিক ছবি দিলে প্রতি ${esc(String(S.settings.heroInterval || 4))} সেকেন্ড পর পর একটি করে বদলাবে। ছবি বদলানোর সময় বদলাতে চাইলে "সেটিংস" → হোমপেজ থেকে পরিবর্তন করুন। কোনো ছবি না দিলে ডিফল্ট ছবি দেখাবে।</div>
      <div class="gal-grid">${hs.map((g, i) => `<figure style="position:relative"><img src="${esc(g.img)}" alt=""><span class="pill" style="position:absolute;left:8px;top:8px">${i + 1}</span><button class="btn btn-danger btn-sm" style="position:absolute;right:8px;top:8px" onclick="delDoc('heroSlides','${g.id}')"><i data-lucide="trash-2"></i></button></figure>`).join('') || '<p class="empty">কোনো হিরো ছবি নেই, ডিফল্ট ছবি দেখাবে</p>'}</div></div>`;
  }
});
async function uploadHero(inp){ for (const f of inp.files){ const img = await compressImage(f, 1600, .8); await DB.add('heroSlides', {img, createdAt:Date.now()}); } await loadPublic(); toast('ছবি যোগ হয়েছে'); reAdmin(); }
ATABS.splice(1, 0, ['hero','image','হিরো ছবি']);
ATABS.splice(5, 0, ['batches','calendar-days','ব্যাচ ও রুটিন'], ['teachers','user-round','শিক্ষক'], ['events','presentation','সেমিনার'], ['coupons','tag','কুপন']);

function batchForm(id){ const b = id ? A.batches.find(x => x.id === id) : {status:'open', seats:'25', booked:'0'}; formModal(id ? 'ব্যাচ এডিট' : 'নতুন ব্যাচ', BATCH_SPEC(), b, async v => { await DB.set('batches/' + (id || uid()), Object.assign({}, b, v, {updatedAt:Date.now()})); await loadPublic(); reAdmin(); }, true); }
function teacherForm(id){ const t = id ? A.teachers.find(x => x.id === id) : {order:(A.teachers.length + 1)}; formModal(id ? 'শিক্ষক এডিট' : 'নতুন শিক্ষক', TEACHER_SPEC, t, async v => { await DB.set('teachers/' + (id || uid()), Object.assign({}, t, v, {updatedAt:Date.now()})); await loadPublic(); reAdmin(); }); }
function eventForm(id){ const e = id ? A.events.find(x => x.id === id) : {status:'open'}; const f = formModal(id ? 'সেমিনার এডিট' : 'নতুন সেমিনার', EVENT_SPEC, e, async v => { await DB.set('events/' + (id || uid()), Object.assign({}, e, v, {updatedAt:Date.now()})); await loadPublic(); reAdmin(); }, true); aiButton(f, 'event'); }
function showRegs(id){ const e = A.events.find(x => x.id === id); const r = (A.leadsAll || []).filter(l => l.eventId === id); modal(`<h2>${esc(e.title)}</h2><p class="muted">${bn(r.length)} জন</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>নাম</th><th>মোবাইল</th><th>পেশা</th></tr></thead><tbody>${r.map((l, i) => `<tr><td>${bn(i + 1)}</td><td>${esc(l.name)}</td><td><a class="link" href="tel:${esc(l.phone)}">${esc(l.phone)}</a></td><td>${esc(l.msg || '')}</td></tr>`).join('')}</tbody></table></div>`, true); }
async function saveCoupons(cs){ await DB.set('site/config', {coupons:cs}, true); S.coupons = cs; reAdmin(); }
function couponForm(i){ const c = i != null ? A.coupons[i] : {type:'flat', active:true}; formModal('কুপন', COUPON_SPEC(), c, async v => { v.code = v.code.toUpperCase().replace(/\s+/g, ''); v.value = num(v.value); const cs = A.coupons.slice(); if (i != null) cs[i] = v; else { if (cs.some(x => x.code === v.code)) throw new Error('এই কোড আগেই আছে'); cs.push(v); } await saveCoupons(cs); }); }
async function delCoupon(i){ if (!confirm('কুপনটি মুছবেন?')) return; const cs = A.coupons.slice(); cs.splice(i, 1); await saveCoupons(cs); }

/* ======================= AI (Firebase AI Logic / Gemini) ======================= */
const AI = {
  chat:null, busy:false, count:0, modelIdx:0, sdk:null,
  models(){ return CFG.aiModels || ['gemini-2.5-flash']; },
  context(){
    const s = st();
    const cs = S.courses.map(c => `- ${c.title}${c.level ? ' (' + c.level + ')' : ''}${c.titleBn ? ' / ' + c.titleBn : ''}: ফি ৳${num(c.fee)}${num(c.regularFee) > num(c.fee) ? ' (নিয়মিত ৳' + num(c.regularFee) + ')' : ''}, মেয়াদ ${c.duration || ''}${c.category === 'nsda' ? ', NSDA অ্যাক্রেডিটেড, সরকারি সার্টিফিকেট' : c.category === 'tictb' ? ', কারিগরি আইসিটি বোর্ড সার্টিফিকেট' : ''}${c.schedule ? ', ক্লাস ' + c.schedule : ''}${c.externalUrl ? ', আলাদা ওয়েবসাইট ' + c.externalUrl : ', লিংক ' + siteBase() + '/#/course/' + c.id}${c.summary ? '. ' + c.summary : ''}${(c.outcomes || []).length ? '. শিখবেন: ' + c.outcomes.slice(0, 6).join(', ') : ''}`).join('\n');
    const bs = upcomingBatches().map(b => `- ${(courseById(b.courseId) || {}).title || ''} ${b.name}: শুরু ${b.startDate}, ${b.days || ''} ${b.time || ''}, সিট বাকি ${Math.max(0, num(b.seats) - num(b.booked))}`).join('\n');
    const ev = (S.events || []).filter(evOpen).map(e => `- ${e.title}: ${e.date} ${e.place || ''}`).join('\n');
    return `তুমি "Digital IT Center, Faridpur" এর AI সহকারী। ওয়েবসাইটের ভিজিটর ও শিক্ষার্থীদের প্রশ্নের উত্তর দাও।
নিয়ম: সবসময় সহজ বাংলায়, ছোট করে (৩-৬ লাইন), বন্ধুসুলভভাবে উত্তর দাও। নিচের তথ্যের বাইরে ফি, তারিখ বা অফার বানিয়ে বলবে না; না জানলে অফিসে কল করতে বলবে (${s.phone})। কোর্স সাজেস্ট করলে কেন উপযুক্ত, ফি ও মেয়াদ বলবে আর ভর্তির লিংক দেবে। কম্পিউটার, ফ্রিল্যান্সিং, ক্যারিয়ার বা পড়াশোনা নিয়ে সাধারণ প্রশ্নেও সাহায্য করবে। রাজনীতি বা অপ্রাসঙ্গিক বিষয় এড়িয়ে যাবে।
প্রতিষ্ঠান: NSDA (প্রধানমন্ত্রীর কার্যালয়) নিবন্ধিত স্কিলস ট্রেনিং প্রোভাইডার ও অ্যাসেসমেন্ট সেন্টার, রেজি ${s.nsdaReg}। কারিগরি আইসিটি বাংলাদেশ রেজি ${s.tictbReg}। ট্রেড লাইসেন্স ${s.tradeLicense}। ${s.studentsCount} প্রশিক্ষিত শিক্ষার্থী। ৩,০০০ ও ৫,০০০ শিক্ষার্থীর মাইলফলকে জেলা প্রশাসক, ফরিদপুর দুইবার সম্মাননা দিয়েছেন। পরিচালক: ${s.ownerName}।
ঠিকানা: ${s.address}। ফোন: ${s.phone}${s.whatsapp ? ', WhatsApp ' + s.whatsapp : ''}। অফিস সময়: ${s.officeHours}। ক্লাস অফলাইনে, ল্যাবে প্রতিজনের আলাদা কম্পিউটার।
পেমেন্ট: বিকাশ ${s.bkash || ''}, নগদ ${s.nagad || ''}, অফিসে ক্যাশ${s.sslEnabled ? ', অনলাইন কার্ড পেমেন্ট' : ''}। কিস্তিতে দেওয়া যায়। প্রতিটি পেমেন্টে মানি রিসিট। সার্টিফিকেট QR দিয়ে ${siteBase()}/#/verify এ যাচাই করা যায়।
কোর্সসমূহ:\n${cs}
${bs ? 'আসন্ন ব্যাচ:\n' + bs : ''}
${ev ? 'ফ্রি সেমিনার:\n' + ev + ' (রেজিস্ট্রেশন: ' + siteBase() + '/#/events)' : ''}
প্রশ্নোত্তর:\n${S.faqs.map(f => '- ' + f[0] + ' ' + f[1]).join('\n')}`;
  },
  async load(){
    if (this.sdk) return this.sdk;
    const b = 'https://www.gstatic.com/firebasejs/12.6.0/';
    const [appMod, aiMod] = await Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-ai.js')]);
    const app = appMod.getApps().find(a => a.name === 'ai') || appMod.initializeApp(CFG.firebase, 'ai');
    this.sdk = {aiMod, ai:aiMod.getAI(app, {backend:new aiMod.GoogleAIBackend()})};
    return this.sdk;
  },
  async model(system, cfg){ const {aiMod, ai} = await this.load(); return aiMod.getGenerativeModel(ai, {model:this.models()[this.modelIdx], systemInstruction:system, generationConfig:Object.assign({temperature:.6, maxOutputTokens:1200}, cfg || {})}); },
  retryable: m => /not found|404|not supported|deprecat|no longer|high demand|overloaded|unavailable|503|429|quota|exhausted/i.test(m),
  errText(e){ const m = String(e && e.message || e); return /api-not-enabled|AI Logic|firebasevertexai|PERMISSION_DENIED|403|App Check|not been used|disabled/i.test(m) ? 'AI এখনো চালু হয়নি। অ্যাডমিনকে Firebase এ "AI Logic" চালু করতে হবে। ততক্ষণ WhatsApp বা ফোনে প্রশ্ন করুন: ' + st().phone : 'দুঃখিত, এখন উত্তর দিতে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন অথবা কল করুন: ' + st().phone; },
  open(){
    if (!$('#aiMsgs').children.length){ this.add('bot', `আসসালামু আলাইকুম${S.profile && S.profile.name ? ' ' + esc(S.profile.name) : ''}! 👋 আমি Digital IT Center এর AI সহকারী। কোর্স, ফি, ভর্তি, ব্যাচ বা ক্যারিয়ার নিয়ে যেকোনো প্রশ্ন করুন।`); this.chips(['কোন কোর্স আমার জন্য ভালো?','কোর্স ফি কত?','নতুন ব্যাচ কবে?','সার্টিফিকেট কি সরকারি?','কিস্তিতে দেওয়া যাবে?']); }
    $('#aiPanel').classList.add('show'); $('#aiFab').classList.add('hide'); icons(); setTimeout(() => $('#aiInput').focus(), 100);
  },
  close(){ $('#aiPanel').classList.remove('show'); $('#aiFab').classList.remove('hide'); },
  chips(a){ $('#aiChips').innerHTML = a.map(c => `<button type="button" data-aichip="${esc(c)}">${esc(c)}</button>`).join(''); },
  add(who, html){ const d = document.createElement('div'); d.className = 'ai-m ' + who; d.innerHTML = html; $('#aiMsgs').appendChild(d); $('#aiMsgs').scrollTop = 1e9; return d; },
  fmt(t){ return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>'); },
  ask(q){ this.open(); this.send(q); },
  async send(text){
    text = (text || '').trim(); if (!text || this.busy) return;
    $('#aiInput').value = ''; $('#aiChips').innerHTML = '';
    this.add('me', esc(text).replace(/\n/g, '<br>'));
    if (++this.count > 40){ this.add('bot', 'আজকের জন্য প্রশ্নের সীমা শেষ। আরও জানতে কল করুন: ' + esc(st().phone) + ' 🙏'); return; }
    const box = this.add('bot', '<span class="dots"><span></span><span></span><span></span></span>');
    if (MODE !== 'live' || CFG.ai === false){ box.innerHTML = 'ডেমো মোডে AI চালু নেই। আসল সাইটে এখানে AI উত্তর দেবে।'; return; }
    this.busy = true;
    try {
      for (let i = 0; ; i++){
        try {
          if (!this.chat) this.chat = (await this.model(this.context())).startChat({history:[]});
          const r = await this.chat.sendMessageStream(text); let out = '';
          for await (const ch of r.stream){ out += ch.text(); box.innerHTML = this.fmt(out); $('#aiMsgs').scrollTop = 1e9; }
          if (!out) box.innerHTML = 'দুঃখিত, এই প্রশ্নের উত্তর দিতে পারছি না। অন্যভাবে জিজ্ঞেস করুন।';
          break;
        } catch(e){ if (this.retryable(String(e && e.message || e)) && this.modelIdx < this.models().length - 1 && i < 3){ this.modelIdx++; this.chat = null; continue; } throw e; }
      }
    } catch(e){ console.error('AI', e); box.innerHTML = esc(this.errText(e)); this.chat = null; }
    finally { this.busy = false; }
  },
  async json(system, prompt){
    if (MODE !== 'live') throw new Error('ডেমো মোডে AI চালু নেই');
    for (let i = 0; ; i++){
      try { const m = await this.model(system, {responseMimeType:'application/json', temperature:.7, maxOutputTokens:2500}); const r = await m.generateContent(prompt); return JSON.parse(r.response.text().replace(/^```json|```$/g, '').trim()); }
      catch(e){ if (this.retryable(String(e && e.message || e)) && this.modelIdx < this.models().length - 1 && i < 3){ this.modelIdx++; continue; } throw new Error(this.errText(e)); }
    }
  }
};
$('#aiFab').onclick = () => AI.open();
$('#aiClose').onclick = () => AI.close();
$('#aiForm').onsubmit = e => { e.preventDefault(); AI.send($('#aiInput').value); };
$('#aiChips').onclick = e => { const b = e.target.closest('[data-aichip]'); if (b) AI.send(b.dataset.aichip); };

/* admin AI writer: fills course / notice / seminar forms */
function aiButton(f, kind){
  if (!f) return;
  const bar = document.createElement('div'); bar.className = 'ai-write';
  bar.innerHTML = `<i data-lucide="wand-sparkles"></i><span>${kind === 'course' ? 'শুধু কোর্সের নাম লিখে চাপুন, বিবরণ, যা শিখবেন, মডিউল আর ক্যারিয়ার AI লিখে দেবে।' : kind === 'notice' ? 'শিরোনাম বা দুই-এক শব্দে বিষয় লিখে চাপুন, পুরো নোটিশ AI লিখে দেবে।' : 'সেমিনারের বিষয় লিখে চাপুন, আকর্ষণীয় বিবরণ AI লিখে দেবে।'}</span><button type="button" class="btn btn-blue btn-sm">AI দিয়ে লিখুন</button>`;
  f.prepend(bar); icons();
  bar.querySelector('button').onclick = async ev => {
    const b = ev.currentTarget; const title = (f.title && f.title.value.trim()) || ''; if (!title) return toast('আগে নাম/শিরোনাম লিখুন');
    b.disabled = true; b.textContent = 'লিখছে...';
    try {
      const sys = 'তুমি Digital IT Center, Faridpur (NSDA নিবন্ধিত আইটি ট্রেনিং সেন্টার) এর কনটেন্ট রাইটার। সহজ, আকর্ষণীয়, পেশাদার বাংলায় লেখো। শুধু JSON দাও।';
      if (kind === 'course'){
        const r = await AI.json(sys, `কোর্স: ${title} ${f.level ? f.level.value : ''} (${f.titleBn ? f.titleBn.value : ''}), মেয়াদ ${f.duration ? f.duration.value : ''}। JSON: {"titleBn":"কোর্সের বাংলা নাম","summary":"২-৩ বাক্যের বিবরণ","outcomes":["যা শিখবেন, ৬-৮টি"],"modules":["মডিউলের নাম, ৬-১০টি"],"career":["ক্যারিয়ার সুযোগ, ৪-৬টি"]}`);
        if (r.titleBn && f.titleBn && !f.titleBn.value) f.titleBn.value = r.titleBn;
        if (r.summary) f.summary.value = r.summary;
        ['outcomes','modules','career'].forEach(k => { if (Array.isArray(r[k]) && f[k]) f[k].value = r[k].join('\n'); });
      } else if (kind === 'notice'){
        const r = await AI.json(sys, `এই বিষয়ে প্রতিষ্ঠানের নোটিশ বোর্ডের জন্য একটি নোটিশ লেখো: "${title}"। ${f.body.value ? 'অতিরিক্ত তথ্য: ' + f.body.value : ''} প্রয়োজনে ফোন ${st().phone} উল্লেখ করো। JSON: {"title":"সংক্ষিপ্ত শিরোনাম","body":"৩-৬ বাক্যের নোটিশ"}`);
        if (r.title) f.title.value = r.title; if (r.body) f.body.value = r.body;
      } else {
        const r = await AI.json(sys, `ফ্রি সেমিনার: "${title}"। ${f.place && f.place.value ? 'স্থান ' + f.place.value : ''}। JSON: {"desc":"৩-৪ বাক্যের আকর্ষণীয় বিবরণ, কী শিখবে আর কারা আসবে"}`);
        if (r.desc) f.desc.value = r.desc;
      }
      toast('AI লিখে দিয়েছে, দেখে প্রয়োজনে বদলে সেভ করুন');
    } catch(x){ toast(x.message || 'AI কাজ করেনি', 5000); }
    b.disabled = false; b.textContent = 'AI দিয়ে লিখুন';
  };
}

/* ======================= POLICY PAGES (terms + refund) ======================= */
function policyList(items){ return `<ol class="policy">${items.map(([b, e]) => `<li>${T(esc(b), esc(e))}</li>`).join('')}</ol>`; }
function policyBlock(title, items){ return `<div class="block"><h2>${title}</h2>${policyList(items)}</div>`; }
function pageTerms(){
  const s = st();
  view().innerHTML = pageHero(T('শর্তাবলী', 'Terms &amp; Conditions'), T('Digital IT Center এর সেবা ব্যবহারের নিয়মাবলী।', 'The rules for using the services of Digital IT Center.'), T('শর্তাবলী', 'Terms')) +
  `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:860px">
    <p class="muted" style="margin-bottom:24px">${T('কার্যকর তারিখ: ১০ ডিসেম্বর ২০২৬', 'Effective date: 10 December 2026')}</p>
    ${policyBlock(T('১. প্রতিষ্ঠান', '1. The institution'), [
      [`Digital IT Center, ${s.address}। NSDA নিবন্ধন নং ${s.nsdaReg}, ট্রেড লাইসেন্স নং ${s.tradeLicense}।`, `Digital IT Center, ${s.addressEn || s.address}. NSDA registration no. ${s.nsdaReg}, trade licence no. ${s.tradeLicense}.`]])}
    ${policyBlock(T('২. ভর্তি', '2. Admission'), [
      ['ভর্তির আবেদনের তথ্য সঠিক ও সম্পূর্ণ হতে হবে। ভুল তথ্য পাওয়া গেলে ভর্তি বাতিল হতে পারে।', 'Admission details must be accurate and complete. Admission may be cancelled if false information is found.'],
      ['ভর্তি নিশ্চিত হয় প্রথম কিস্তি বা পূর্ণ ফি পরিশোধের পর।', 'Admission is confirmed after the first instalment or the full fee is received.']])}
    ${policyBlock(T('৩. ফি ও কিস্তি', '3. Fees and instalments'), [
      ['কোর্স ফি ওয়েবসাইটে দেখানো ফি অনুযায়ী। কোর্স ফি পরিবর্তন হলে তা ওয়েবসাইটে আগে জানানো হবে।', 'Course fees are as shown on the website. Any change will be published on the website in advance.'],
      ['কিস্তিতে পরিশোধ করলে নির্ধারিত সময়ে বাকি টাকা দিতে হবে। বকেয়া থাকলে সার্টিফিকেট ও মানি রিসিট সংক্রান্ত সেবা স্থগিত থাকতে পারে।', 'If you pay in instalments, the balance must be paid on time. Certificates and receipt services may be withheld while dues remain.']])}
    ${policyBlock(T('৪. ক্লাস ও সময়সূচি', '4. Classes and schedule'), [
      ['ব্যাচের তারিখ, ক্লাসের দিন বা সময় প্রয়োজনে পরিবর্তন হতে পারে। পরিবর্তনের খবর ফোন, WhatsApp বা ওয়েবসাইটে জানানো হবে।', 'Batch dates, class days or times may change when necessary. Changes will be announced by phone, WhatsApp or on the website.']])}
    ${policyBlock(T('৫. সার্টিফিকেট', '5. Certificates'), [
      ['সার্টিফিকেট পেতে কোর্সের নির্ধারিত শর্ত (উপস্থিতি ও মূল্যায়ন) পূরণ করতে হবে।', 'To receive a certificate, you must meet the course requirements (attendance and assessment).'],
      ['প্রতিটি সার্টিফিকেটে QR কোড থাকে, যা ওয়েবসাইটের "সার্টিফিকেট যাচাই" পেজে যাচাই করা যায়। জাল, পরিবর্তিত বা বাতিল সার্টিফিকেট বৈধ নয়।', 'Every certificate carries a QR code that can be verified on the "Verify Certificate" page. Forged, altered or revoked certificates are not valid.']])}
    ${policyBlock(T('৬. ল্যাব ও আচরণ', '6. Lab and conduct'), [
      ['ল্যাবের কম্পিউটার ও সরঞ্জাম যত্নে ব্যবহার করতে হবে। অশোভন আচরণ, অন্যের ক্ষতি বা অবৈধ সফটওয়্যার ব্যবহারে ভর্তি বাতিল হতে পারে।', 'Lab computers and equipment must be used with care. Misconduct, damage to others, or the use of illegal software may lead to cancellation of admission.']])}
    ${policyBlock(T('৭. কোর্স সামগ্রী', '7. Course materials'), [
      ['ক্লাসের সামগ্রী, ভিডিও ও নোট শুধু শিক্ষার্থীর ব্যক্তিগত শেখার জন্য। অনুমতি ছাড়া পুনঃপ্রকাশ বা বিক্রি নিষেধ।', 'Class materials, videos and notes are for the student\'s personal learning only. Republishing or selling them without permission is prohibited.']])}
    ${policyBlock(T('৮. ফলাফল ও চাকরির নিশ্চয়তা', '8. Outcomes and job guarantee'), [
      ['কোর্সের ফলাফল শিক্ষার্থীর উপস্থিতি, অনুশীলন ও চেষ্টার উপর নির্ভরশীল। প্রতিষ্ঠান নির্দিষ্ট চাকরি বা আয়ের নিশ্চয়তা দেয় না।', 'Course outcomes depend on the student\'s attendance, practice and effort. The institution does not guarantee any specific job or income.']])}
    ${policyBlock(T('৯. ব্যক্তিগত তথ্য', '9. Personal information'), [
      ['আপনার তথ্য শুধু ভর্তি, সার্টিফিকেট ও যোগাযোগের কাজে ব্যবহার হবে। তৃতীয় পক্ষের কাছে বিক্রি করা হবে না।', 'Your information is used only for admission, certificates and communication. It is not sold to third parties.']])}
    ${policyBlock(T('১০. শর্ত পরিবর্তন', '10. Changes to these terms'), [
      ['প্রয়োজনে এই শর্তাবলী পরিবর্তন করা হতে পারে। পরিবর্তিত শর্ত এই পেজে প্রকাশ হবে।', 'These terms may be changed when necessary. Updated terms will be published on this page.']])}
    <div class="note info" style="margin-top:26px">${T('প্রশ্ন থাকলে যোগাযোগ করুন:', 'Questions? Contact us:')} <b>${esc(s.phone)}</b>${s.email ? ' • <b>' + esc(s.email) + '</b>' : ''} • <a class="link" href="#/refund">${T('রিফান্ড নীতি দেখুন', 'View the refund policy')}</a></div>
  </div></section>`;
}
function pageRefund(){
  const s = st();
  view().innerHTML = pageHero(T('রিফান্ড ও ফেরত নীতি', 'Refund Policy'), T('কখন, কীভাবে ফেরত পাবেন তা এখানে স্পষ্ট করে লেখা আছে।', 'Clear details on when and how you can get a refund.'), T('রিফান্ড', 'Refund')) +
  `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:860px">
    <div class="note info" style="margin-bottom:24px">${T('এটি একটি প্রশিক্ষণ সেবা, তাই পণ্যের মতো "ফেরত" প্রযোজ্য নয়। নিচের শর্তে টাকা ফেরত দেওয়া হয়।', 'This is a training service, so product-style returns do not apply. Refunds are given under the conditions below.')}</div>
    ${policyBlock(T('ফেরতের শর্ত', 'Refund conditions'), [
      ['ক্লাস শুরুর আগে আপনি নিজে বাতিল করলে: কোর্স ফি থেকে ১০% প্রক্রিয়াকরণ ফি বাদে বাকি টাকা ফেরত।', 'If you cancel before the first class: the course fee is refunded minus a 10% processing fee.'],
      ['ক্লাস শুরুর পর: পরিশোধিত টাকা সাধারণত ফেরত দেওয়া হয় না। মারাত্মক অসুস্থতা বা জরুরি পারিবারিক কারণে কর্তৃপক্ষ আবেদন বিবেচনা করবে। প্রমাণপত্র লাগবে।', 'After classes have started: amounts paid are generally not refunded. For serious illness or urgent family reasons, the institution will consider a request. Supporting documents are required.'],
      ['প্রতিষ্ঠানের কারণে কোর্স বাতিল বা স্থগিত হলে: পরিশোধিত সম্পূর্ণ টাকা ফেরত।', 'If the institution cancels or suspends the course: the full amount paid is refunded.'],
      ['ভুলে দুইবার পেমেন্ট হলে বা বেশি টাকা গেলে: প্রমাণসহ জানালে অতিরিক্ত অংশ পুরোটাই ফেরত।', 'If you pay twice by mistake or overpay: report it with proof and the excess is fully refunded.'],
      ['কুপন দিয়ে ভর্তি হলে: ফেরতের হিসাব হবে কুপনের ছাড়ের পরের ফির উপর।', 'If you enrolled with a coupon: the refund is calculated on the fee after the coupon discount.'],
      ['সার্টিফিকেট ইস্যু হওয়ার পর বা কোর্স সম্পন্ন হলে: কোনো ফেরত নেই।', 'Once a certificate has been issued or the course is completed: no refund is given.']])}
    ${policyBlock(T('ফেরতের আবেদন ও সময়', 'How to request a refund and timing'), [
      ['মানি রিসিট নম্বর ও মোবাইল নম্বরসহ ফোন, ইমেইল বা অফিসে জানান।', 'Contact us by phone, email or at the office with your receipt number and mobile number.'],
      ['যাচাইয়ের পর ৭ থেকে ১৪ কার্যদিবসের মধ্যে বিকাশ, নগদ বা ব্যাংকে ফেরত দেওয়া হবে।', 'After verification, the refund is paid to bKash, Nagad or bank within 7 to 14 working days.']])}
    <div class="note info" style="margin-top:26px">${T('যোগাযোগ:', 'Contact:')} <b>${esc(s.phone)}</b>${s.email ? ' • <b>' + esc(s.email) + '</b>' : ''} • <a class="link" href="#/terms">${T('শর্তাবলী দেখুন', 'View the terms')}</a></div>
  </div></section>`;
}

function pagePrivacy(){
  const s = st();
  view().innerHTML = pageHero(T('গোপনীয়তা নীতি', 'Privacy Policy'), T('আপনার ব্যক্তিগত তথ্য কীভাবে সংগ্রহ, ব্যবহার ও সংরক্ষণ করা হয়।', 'How your personal information is collected, used and stored.'), T('গোপনীয়তা নীতি', 'Privacy')) +
  `<section class="sec" style="padding-top:44px"><div class="wrap" style="max-width:860px">
    <p class="muted" style="margin-bottom:24px">${T('কার্যকর তারিখ: ১০ ডিসেম্বর ২০২৬', 'Effective date: 10 December 2026')}</p>
    ${policyBlock(T('১. কী তথ্য নেওয়া হয়', '1. Information we collect'), [
      ['নাম, মোবাইল নম্বর, ইমেইল, পিতা-মাতার নাম, ঠিকানা, শিক্ষাগত যোগ্যতা, জন্ম তারিখ ও ছবি (ভর্তি বা প্রোফাইলের সময় দেওয়া হলে)।', 'Name, mobile number, email, parents\' names, address, education, date of birth and photo (when provided during admission or profile setup).'],
      ['পেমেন্টের তথ্য: মাধ্যম, প্রেরকের নম্বর ও TrxID। কার্ড বা ব্যাংকের গোপন তথ্য আমরা সংরক্ষণ করি না।', 'Payment details: method, sender number and transaction ID. We do not store card or bank secret details.']])}
    ${policyBlock(T('২. তথ্যের ব্যবহার', '2. How we use information'), [
      ['ভর্তি, পেমেন্ট যাচাই, মানি রিসিট, সার্টিফিকেট, আইডি কার্ড ও প্রয়োজনীয় যোগাযোগের জন্য।', 'For admission, payment verification, money receipts, certificates, ID cards and necessary communication.']])}
    ${policyBlock(T('৩. তথ্য শেয়ার', '3. Sharing'), [
      ['আপনার তথ্য বিক্রি বা ভাড়া দেওয়া হবে না। আইনি বাধ্যবাধকতা ছাড়া তৃতীয় পক্ষকে দেওয়া হবে না। পেমেন্ট সেবাদাতা (বিকাশ, নগদ, SSLCommerz) শুধু লেনদেনের জন্য প্রয়োজনীয় তথ্য পাবে।', 'Your information is not sold or rented. It is not shared with third parties except as legally required. Payment providers (bKash, Nagad, SSLCommerz) receive only what is needed for the transaction.']])}
    ${policyBlock(T('৪. নিরাপত্তা ও সংরক্ষণ', '4. Security and retention'), [
      ['তথ্য নিরাপদ ডেটাবেসে রাখা হয় এবং শুধু অনুমোদিত কর্মী দেখতে পারেন। ভর্তি ও সার্টিফিকেট সংক্রান্ত রেকর্ড প্রতিষ্ঠানের নিয়ম অনুযায়ী সংরক্ষিত থাকবে।', 'Information is kept in a secure database and only authorised staff can view it. Admission and certificate records are kept according to the institution\'s rules.']])}
    ${policyBlock(T('৫. আপনার অধিকার', '5. Your rights'), [
      ['আপনি নিজের তথ্য দেখতে, সংশোধন করতে বা মুছে ফেলার অনুরোধ করতে পারেন। যোগাযোগ করুন নিচের নম্বর বা ইমেইলে।', 'You may ask to see, correct or delete your information. Contact us using the details below.']])}
    <div class="note info" style="margin-top:26px">${T('যোগাযোগ:', 'Contact:')} <b>${esc(s.phone)}</b>${s.email ? ' • <b>' + esc(s.email) + '</b>' : ''} • <a class="link" href="#/terms">${T('শর্তাবলী', 'Terms')}</a> • <a class="link" href="#/refund">${T('রিফান্ড নীতি', 'Refund')}</a></div>
  </div></section>`;
}

/* ======================= ROUTER + BOOT ======================= */
function applySettings(){
  const s = st();
  $$('[data-s]').forEach(el => el.textContent = s[el.dataset.s] ?? '');
  $$('[data-href="tel"]').forEach(a => a.href = 'tel:' + String(s.phone).replace(/[^\d+]/g, ''));
  $('#waFloat').href = 'https://wa.me/' + String(s.whatsapp || '').replace(/\D/g, '');
  $('#socials').innerHTML = [[s.facebook, 'facebook'], [s.youtube, 'youtube']].filter(x => x[0]).map(x => `<a href="${esc(x[0])}" target="_blank" rel="noopener"><i data-lucide="${x[1]}"></i></a>`).join('');
  $('#yr').textContent = new Date().getFullYear();
  renderAnn();
  applyLang();
}
const I18N = {
"হোম": "Home",
"কোর্সসমূহ": "Courses",
"সকল কোর্স": "All Courses",
"আমাদের কোর্সসমূহ": "Our courses",
"ব্যাচ ও রুটিন": "Batches & Routine",
"ডকুমেন্টস": "Documents",
"সরকারি ডকুমেন্টস": "Government Documents",
"অনুমোদন ও সরকারি ডকুমেন্টস": "Approvals & Government Documents",
"সার্টিফিকেট যাচাই": "Verify Certificate",
"ফ্রি সেমিনার": "Free Seminars",
"নোটিশ": "Notices",
"নোটিশ বোর্ড": "Notice Board",
"যোগাযোগ": "Contact",
"লগইন": "Login",
"ভর্তি হোন": "Enrol Now",
"ড্যাশবোর্ড": "Dashboard",
"অ্যাডমিন": "Admin",
"অ্যাডমিন প্যানেল": "Admin Panel",
"লগআউট": "Logout",
"বিস্তারিত": "Details",
"এখনই ভর্তি হোন": "Enrol Now",
"কোর্স দেখুন ও ভর্তি হোন": "View Courses & Enrol",
"কোর্স দেখুন": "View Courses",
"সব কোর্স দেখুন": "View all courses",
"সব কোর্স": "All courses",
"সব নোটিশ": "All notices",
"সব সেমিনার": "All seminars",
"সব ব্যাচ ও রুটিন": "All batches & routine",
"সরকার নিবন্ধিত": "Government registered",
"সরকার": "Government",
"কোর্স ফি": "Course fee",
"কোর্সের নাম": "Course name",
"মেয়াদ": "Duration",
"ব্যাচ শুরু": "Batch start",
"শুরু": "Starts",
"সিট": "Seats",
"সিট বাকি": "Seats left",
"সিট বুক করুন": "Book seat",
"সিট সংখ্যা": "Seat count",
"মোট সিট": "Total seats",
"ফি": "Fee",
"নিয়মিত ফি": "Regular fee",
"ছাড়": "off",
"টাকা": "Taka",
"মোট": "Total",
"বাকি": "Due",
"পরিশোধ": "Paid",
"বকেয়া": "Dues",
"আদায়": "Collected",
"এখন জমা": "Paid now",
"আজ জমা": "Paid today",
"ভর্তি": "Admission",
"ভর্তি তালিকা": "Admission list",
"ভর্তি ফরম": "Admission form",
"ভর্তি অনুমোদন": "Approve admission",
"অনুমোদন": "Approve",
"অনুমোদিত": "Approved",
"বাতিল": "Cancelled",
"বাতিল করবেন": "Cancel?",
"বন্ধ": "Closed",
"চালু": "On",
"সেভ করুন": "Save",
"সেভ হয়েছে": "Saved",
"সেভ হয়নি": "Could not save",
"এডিট": "Edit",
"মুছুন": "Delete",
"প্রিন্ট": "Print",
"প্রিন্ট করুন": "Print",
"সার্টিফিকেট": "Certificate",
"সার্টিফিকেট দিন": "Issue certificate",
"নতুন সার্টিফিকেট": "New certificate",
"নতুন": "New",
"নতুন কোর্স": "New course",
"নতুন ব্যাচ": "New batch",
"নতুন শিক্ষক": "New teacher",
"নতুন সেমিনার": "New seminar",
"নতুন কুপন": "New coupon",
"নতুন নোটিশ": "New notice",
"নতুন রিসিট": "New receipt",
"নতুন মানি রিসিট": "New money receipt",
"নতুন ভর্তি": "New admission",
"মানি রিসিট": "Money receipt",
"রিসিট": "Receipt",
"রিসিট নং": "Receipt no",
"পেমেন্ট": "Payment",
"পেমেন্ট ও রিসিট": "Payments & receipts",
"ভর্তি ও পেমেন্ট": "Admissions & payments",
"পেমেন্ট মাধ্যম": "Payment method",
"পেমেন্ট করুন": "Pay now",
"পেমেন্ট জমা দিন": "Submit payment",
"কুপন": "Coupon",
"কুপন কোড": "Coupon code",
"কুপন কোড (থাকলে)": "Coupon code (if any)",
"ব্যাচ": "Batch",
"শিক্ষক": "Teacher",
"শিক্ষক / ইন্সট্রাক্টর": "Teachers / Instructors",
"ইন্সট্রাক্টর": "Instructor",
"সেমিনার": "Seminar",
"ইমেইল": "Email",
"মোবাইল": "Mobile",
"মোবাইল নম্বর": "Mobile number",
"নাম": "Name",
"ঠিকানা": "Address",
"পিতার নাম": "Father's name",
"মাতার নাম": "Mother's name",
"রোল": "Roll",
"রোল নং": "Roll no",
"শিরোনাম": "Title",
"বিবরণ": "Description",
"তারিখ": "Date",
"সময়": "Time",
"স্থান": "Place",
"ছবি": "Photo",
"ছবি যোগ করুন": "Add photo",
"ছবি নেই": "No photo",
"ধরন": "Type",
"অবস্থা": "Status",
"রিভিউ": "Review",
"রেটিং": "Rating",
"মেসেজ": "Messages",
"সেটিংস": "Settings",
"স্টুডেন্ট": "Students",
"শিক্ষার্থী": "Student",
"শিক্ষার্থীর নাম": "Student's name",
"গ্যালারি": "Gallery",
"পুরস্কার": "Award",
"প্রোফাইল": "Profile",
"আমার কোর্স": "My courses",
"আমার সার্টিফিকেট": "My certificates",
"অফিসে ক্যাশ": "Cash at office",
"ক্যাশ": "Cash",
"বিকাশ": "bKash",
"নগদ": "Nagad",
"রকেট": "Rocket",
"ধন্যবাদ": "Thank you",
"আসসালামু আলাইকুম": "Assalamu Alaikum",
"ঠিক আছে": "OK",
"পরে": "Later",
"পাঠান": "Send",
"খুঁজুন": "Search",
"যাচাই করুন": "Verify",
"পাসওয়ার্ড": "Password",
"পূর্ণ নাম": "Full name",
"অ্যাকাউন্ট খুলুন": "Create account",
"নতুন অ্যাকাউন্ট": "New account",
"স্টুডেন্ট অ্যাকাউন্ট": "Student account",
"পাসওয়ার্ড ভুলে গেছেন?": "Forgot password?",
"অথবা": "or",
"আজ": "Today",
"এই মাসের আয়": "This month income",
"মোট ভর্তি": "Total admissions",
"অপেক্ষমাণ": "Pending",
"দ্রুত কাজ": "Quick actions",
"অফিসে নতুন ভর্তি": "New office admission",
"কোর্সভিত্তিক ভর্তি ও আয়": "Course-wise admissions & income",
"ডিফল্ট": "Default",
"আসন্ন ব্যাচ": "Upcoming batches",
"আসন্ন সেমিনার": "Upcoming seminars",
"সর্বশেষ নোটিশ": "Latest notices",
"সাধারণ জিজ্ঞাসা": "FAQ",
"প্রশ্নোত্তর": "Q&A",
"কোর্স মডিউল": "Course modules",
"যা শিখবেন": "What you will learn",
"ক্যারিয়ার সুযোগ": "Career opportunities",
"কোর্সের সুবিধা": "Course benefits",
"অভিজ্ঞ ইন্সট্রাক্টর": "Experienced instructors",
"শিক্ষার্থীর তথ্য": "Student information",
"ভর্তি প্রক্রিয়া": "How to enrol",
"কোর্স বেছে নিন": "Choose a course",
"ক্লাস শুরু": "Classes start",
"ফ্রি রেজিস্ট্রেশন": "Free registration",
"রেজিস্ট্রেশন বন্ধ": "Registration closed",
"রেজিস্ট্রেশন চলছে": "Registration open",
"রেজিস্ট্রেশন": "Registration",
"কল করুন": "Call",
"ফোন": "Phone",
"অফিস সময়": "Office hours",
"মেসেজ পাঠান": "Send a message",
"আপনার নাম": "Your name",
"কোন কোর্সে আগ্রহী": "Course of interest",
"দিন বাকি": "days left",
"চলমান": "Running",
"ক্লাসের দিন": "Class days",
"ক্লাসের সময়": "Class time",
"বেছে নিন": "Select",
"কোনো কোর্স নেই": "No courses",
"এই বিভাগে এখন কোনো কোর্স নেই": "No courses in this category",
"কোনো সেমিনার নেই": "No seminars",
"কোনো রিভিউ নেই": "No reviews",
"কোনো নোটিশ নেই": "No notices",
"কোনো মেসেজ নেই": "No messages",
"কিছু নেই": "Nothing here",
"কিছু পাওয়া যায়নি": "Nothing found",
"এখনও কোনো": "No",
"সব সেভ করুন": "Save all",
"রেজিস্ট্রেশন নেই": "No registration",
"কুপনটি মুছবেন?": "Delete this coupon?",
"বকেয়া পরিশোধ": "Pay dues",
"বাকি টাকা দিন": "Pay dues",
"বাকি টাকা পরিশোধ": "Pay dues",
"যাচাই চলছে": "Under review",
"কিস্তি যাচাই চলছে": "Instalment under review",
"ভর্তি নিশ্চিত": "Admission confirmed",
"পেমেন্ট সফল!": "Payment successful!",
"পেমেন্ট সফল": "Payment successful",
"পেমেন্ট বাতিল": "Payment cancelled",
"পেমেন্ট ব্যর্থ": "Payment failed",
"পেমেন্ট অসম্পূর্ণ": "Payment incomplete",
"কোর্স সম্পন্ন": "Course completed",
"যাচাই": "Verify",
"সিরিয়াল": "Serial",
"সিরিয়াল নং": "Serial no",
"ইস্যু তারিখ": "Issue date",
"ইস্যুর তারিখ": "Issue date",
"ইস্যু": "Issued",
"গ্রেড": "Grade",
"সেশন": "Session",
"রেজি নং": "Reg no",
"রেজি": "Reg",
"বিভাগ": "Category",
"বিষয়/কোর্স": "Subject/Course",
"মাধ্যম": "Method",
"নোট": "Note",
"কোম্পানি": "Company",
"লিংক": "Link",
"লিংক কপি": "Copy link",
"লিংক কপি হয়েছে": "Link copied",
"শেয়ার করুন": "Share",
"লোড করা যায়নি": "Could not load",
"আগে": "Before",
"কিছুক্ষণ": "a moment",
"সরান": "Remove",
"ছবি সরান": "Remove photo",
"নির্বাচন": "Select",
"ব্যবহার": "Usage",
"সংখ্যা": "Count",
"অ্যাক্সেস নেই": "No access",
"উত্তর": "Answer",
"প্রশ্ন": "Question",
"জিজ্ঞাসা": "Question",
"হ্যাঁ": "Yes",
"না": "No",
"পিন": "Pin",
"উপরে পিন করুন": "Pin to top",
"ঘোষণা বার": "Announcement bar",
"ঘোষণা": "Announcement",
"ঘোষণার লেখা": "Announcement text",
"বাটনের লেখা": "Button text",
"বাটনের লিংক": "Button link",
"লুকানো": "Hidden",
"দেখাবে": "Will show",
"দেখান": "Show",
"লুকান": "Hide",
"দেখুন": "View",
"ম্যাপ": "Map",
"গুগল ম্যাপ লোকেশন": "Google Maps location",
"সংক্ষিপ্ত ঠিকানা": "Short address",
"ব্যাচের নাম": "Batch name",
"শুরুর তারিখ": "Start date",
"ভর্তি হয়েছে": "Enrolled",
"আইডি কার্ড": "ID card",
"স্টুডেন্ট আইডি কার্ড": "Student ID card",
"শিক্ষাগত যোগ্যতা": "Education",
"জন্ম তারিখ": "Date of birth",
"অতিরিক্ত ফোন": "Extra phone",
"ট্রেড লাইসেন্স": "Trade licence",
"কারিগরি আইসিটি": "Technical ICT",
"কারিগরি আইসিটি বাংলাদেশ": "Technical ICT Bangladesh",
"নিবন্ধন তথ্য": "Registration info",
"নিবন্ধন": "Registration",
"কর্তৃক": "by",
"জেলা প্রশাসক": "District Commissioner",
"পরিচালক": "Director",
"পরিচালকের বার্তা": "Director's message",
"পরিচালকের নাম": "Director's name",
"আগের সেমিনার": "Past seminars",
"ভর্তি চলছে": "Admissions open",
"কোর্স": "Course",
"কোর্সে": "Course",
"কোর্স শেষে": "After course",
"ক্যারিয়ার": "Career",
"প্রফেশনাল কোর্স": "Professional courses",
"শিক্ষার্থীদের কথা": "Student stories",
"প্রধানমন্ত্রীর কার্যালয়": "Prime Minister's Office",
"ফরিদপুর পৌরসভা": "Faridpur Municipality",
"প্রশিক্ষিত শিক্ষার্থী": "Trained students",
"জেলা প্রশাসক কর্তৃক দুইবার সম্মাননা প্রাপ্ত": "Honoured twice by the District Commissioner",
"জেলা প্রশাসকের সম্মাননা": "District Commissioner honour",
"জেলা প্রশাসক, ফরিদপুর": "District Commissioner, Faridpur",
"জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ": "National Skills Development Authority",
"নিবন্ধিত": "Registered",
"অ্যাক্রেডিটেড": "Accredited",
"অ্যাক্রেডিটেড কোর্স": "Accredited course",
"প্রশিক্ষণ প্রতিষ্ঠান": "Training institute",
"দুইবার": "twice",
"সম্মাননা": "Honour",
"কারিগরি আইসিটি বোর্ড": "Technical ICT Board",
"কোর্স অ্যাক্রেডিটেশন": "Course accreditation",
"অ্যাসেসমেন্ট সেন্টার": "Assessment Centre",
"ডিজিটাল আইটি সেন্টার": "Digital IT Center",
"ফরিদপুরের বিশ্বস্ত আইটি ট্রেনিং প্রতিষ্ঠান": "Faridpur's trusted IT training institute",
"বছর": "years",
"মাস": "months",
"দিন": "days",
"সপ্তাহ": "weeks",
"সরাসরি অফিসে আসুন, কল করুন বা মেসেজ পাঠান।": "Visit our office, call us or send a message.",
"আজই আমাদের সাথে যোগাযোগ করুন": "Contact us today",
"কোর্স, ভর্তি বা যেকোনো প্রশ্নে কল করুন অথবা মেসেজ পাঠান। আমরা দ্রুত উত্তর দেব।": "For courses, admission or any question, call or send a message. We reply quickly.",
"আমাদের সব নিবন্ধন সনদ, কোর্স অ্যাক্রেডিটেশন ও লাইসেন্স সবার জন্য উন্মুক্ত। ছবিতে ক্লিক করে বড় করে দেখুন।": "All our registration certificates, course accreditations and licences are open to everyone. Click an image to view it larger.",
"নিবন্ধন সনদ, কোর্স অ্যাক্রেডিটেশন ও ট্রেড লাইসেন্স সবার জন্য উন্মুক্ত। কোনো অ্যাকাউন্ট ছাড়াই দেখুন।": "Registration certificate, course accreditation and trade licence are open to all. View without an account.",
"NSDA অ্যাক্রেডিটেড ও প্রফেশনাল কোর্স। ফি, মেয়াদ ও বিস্তারিত দেখে আজই ভর্তি হোন।": "NSDA-accredited and professional courses. Check fees, duration and details, and enrol today.",
"ভর্তি, ক্লাস, পরীক্ষা ও অন্যান্য সব ঘোষণা।": "All admission, class, exam and other announcements.",
"Digital IT Center থেকে ইস্যু করা যেকোনো সার্টিফিকেট এখানে যাচাই করুন।": "Verify any certificate issued by Digital IT Center here.",
"সব কোর্স এক জায়গায়": "All courses in one place",
"সরকার অনুমোদিত সিলেবাস, অভিজ্ঞ ইন্সট্রাক্টর আর প্রজেক্টভিত্তিক শেখা। আপনার লক্ষ্যের সাথে মিলিয়ে কোর্স বেছে নিন।": "Government-approved syllabus, experienced instructors and project-based learning. Choose the course that fits your goal.",
"কোর্স খুঁজুন: যেমন গ্রাফিক, মার্কেটিং, AI, অফিস...": "Search courses: e.g. graphic, marketing, AI, office...",
"এই মুহূর্তে কোনো সেমিনার নেই। নতুন সেমিনারের খবর পেতে নিচের ফর্মে নাম্বার দিয়ে রাখুন।": "No seminars right now. Leave your number below to hear about new ones.",
"নতুন ব্যাচের তারিখ শীঘ্রই জানানো হবে। আগে থেকে সিট বুক করতে কল করুন: ": "New batch dates will be announced soon. To book a seat in advance, call: "
};
const I18N_KEYS = Object.keys(I18N).sort((a, b) => b.length - a.length);
function enText(t){
  let o = t;
  for (const k of I18N_KEYS){ const re = new RegExp('(?<![\u0980-\u09FF])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\u0980-\u09FF])', 'g'); o = o.replace(re, I18N[k]); }
  if (/[\u0980-\u09FF]/.test(o)) return t;
  return o.replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
}
function translateDom(root){
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  let n; while ((n = w.nextNode())){ if (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; if (/[ঀ-৿]/.test(n.nodeValue)) list.push(n); }
  list.forEach(n => { if (n.__bn === undefined) n.__bn = n.nodeValue; n.nodeValue = S.lang === 'en' ? enText(n.__bn) : n.__bn; });
  root.querySelectorAll && root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el => { if (el.dataset.phBn === undefined) el.dataset.phBn = el.placeholder; el.placeholder = S.lang === 'en' ? enText(el.dataset.phBn) : el.dataset.phBn; });
}
const T = (bn, en) => S.lang === 'en' ? en : bn;
function applyLang(){
  document.documentElement.lang = S.lang === 'en' ? 'en' : 'bn';
  $$('[data-en]').forEach(el => { if (el.dataset.bn === undefined) el.dataset.bn = el.innerHTML; el.innerHTML = S.lang === 'en' ? el.dataset.en : el.dataset.bn; });
  translateDom(document.body);
}
function toggleLang(){
  S.lang = S.lang === 'en' ? 'bn' : 'en'; ls.set('dit_lang', S.lang);
  const y = window.scrollY; route(); window.scrollTo(0, y);
}
function renderNav(){
  const lg = `<button class="lang-btn" onclick="toggleLang()" aria-label="Language">${S.lang === 'en' ? 'বাংলা' : 'English'}</button>`;
  $('#navCta').innerHTML = lg + (S.user
    ? `<a class="btn btn-ghost btn-sm" href="${S.isAdmin ? '#/admin' : '#/dashboard'}"><i data-lucide="${S.isAdmin ? 'shield' : 'layout-dashboard'}"></i> ${S.isAdmin ? T('অ্যাডমিন', 'Admin') : T('ড্যাশবোর্ড', 'Dashboard')}</a><a class="btn btn-red btn-sm" href="#/courses">${T('ভর্তি হোন', 'Enrol Now')}</a>`
    : `<a class="btn btn-ghost btn-sm" href="#/login">${T('লগইন', 'Login')}</a><a class="btn btn-red btn-sm" href="#/courses">${T('ভর্তি হোন', 'Enrol Now')}</a>`);
}
let heroTimer = null;
function heroSlidesHTML(){
  const list = S.heroSlides || [];
  if (!list.length) return '<img class="hs on" src="assets/banner.jpg" alt="Digital IT Center">';
  return list.map((h, i) => `<img class="hs${i ? '' : ' on'}" src="${esc(h.img)}" alt="">`).join('');
}
function startHero(){
  clearInterval(heroTimer);
  const els = $$('.hv-main .hs'); if (els.length < 2) return;
  const sec = Math.max(2, Math.min(10, Number(S.settings.heroInterval) || 4));
  let i = 0;
  heroTimer = setInterval(() => { els[i].classList.remove('on'); i = (i + 1) % els.length; els[i].classList.add('on'); }, sec * 1000);
}
function route(){
  if (!S.ready) return;
  const h = location.hash.replace(/^#\/?/, '').split('?')[0]; const [p, a] = h.split('/');
  $('#navLinks').classList.remove('open'); clearInterval(heroTimer);
  $$('#navLinks a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (p || '')));
  const isApp = ['admin','dashboard'].includes(p);
  $('#footer').style.display = isApp ? 'none' : '';
  ({ '':pageHome, courses:pageCourses, course:() => pageCourse(a), documents:pageDocuments, verify:() => pageVerify(a), notices:pageNotices, contact:pageContact, routine:pageRoutine, events:pageEvents, terms:pageTerms, refund:pageRefund, privacy:pagePrivacy,
     login:() => pageLogin('login'), register:() => pageLogin('register'), enroll:() => pageEnroll(a), dashboard:() => pageDashboard(a), admin:() => pageAdmin(a) }[p] || pageHome)();
  renderNav(); applyLang(); icons();
  if (!p) startHero();
  if (!isApp) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$('#burger').onclick = () => $('#navLinks').classList.toggle('open');

(async function boot(){
  view().innerHTML = '<div class="spinner"></div>';
  try {
    if (MODE === 'live'){
      await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
      await Promise.all([loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'), loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js')]);
      makeFirebase();
    } else { DB = LocalDB; AUTH = LocalAuth; LocalAuth.init(); $('#demoBar').hidden = false; await seedDemo(); }
  } catch(e){ console.error(e); DB = LocalDB; AUTH = LocalAuth; LocalAuth.init(); }
  await loadPublic(); applySettings();
  let first = true;
  AUTH.onChange(async u => {
    S.user = u; S.profile = u ? await ensureProfile(u).catch(() => null) : null;
    S.isOwner = ownerCheck(u); S.isAdmin = await adminCheck(u);
    S.ready = true;
    const h = location.hash;
    if (u && (h.startsWith('#/login') || h.startsWith('#/register'))){ location.hash = S.next || (S.isAdmin ? '#/admin' : '#/dashboard'); S.next = ''; }
    else if (u && first === false && S.next){ const n = S.next; S.next = ''; if (location.hash === n) route(); else location.hash = n; }
    else route();
    first = false;
  });
})();
