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
    appId: "1:194453177366:web:5673fc9913353d8da62137"
  },
  adminEmails: ['ekbalmahmud2002@gmail.com'], // মূল অ্যাডমিন Gmail (firestore.rules এও একই ইমেইল)
  siteUrl: 'https://digitalitc.com' // ডোমেন লাইভ হলে দিন, যেমন 'https://digitalitcenter.com' (সার্টিফিকেটের QR এ ব্যবহার হয়)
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
function toast(m, ms = 2800){ const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
function modal(html, wide){ const b = $('#modalBox'); b.className = 'modal-box' + (wide ? ' wide' : ''); b.innerHTML = '<button class="modal-x" onclick="closeModal()" aria-label="বন্ধ">✕</button>' + html; $('#modal').hidden = false; icons(); }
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
  tagline: 'Learn • Practice • Grow',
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
const S = { settings: clone(DEFAULT_SETTINGS), faqs: DEFAULT_FAQS, courses: [], docs: [], notices: [], gallery: [], reviews: [], user: null, profile: null, isAdmin: false, isOwner: false, ready: false };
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
  const [cfg, courses, docs, notices, gallery, reviews] = await Promise.all([
    DB.get('site/config').catch(() => null), DB.list('courses').catch(() => []), DB.list('documents').catch(() => []),
    DB.list('notices').catch(() => []), DB.list('gallery').catch(() => []), DB.list('reviews', ['status','approved']).catch(() => [])
  ]);
  if (cfg){ S.settings = Object.assign({}, DEFAULT_SETTINGS, cfg.settings || {}); if (Array.isArray(cfg.faqs) && cfg.faqs.length) S.faqs = cfg.faqs; }
  // live site with an empty database still shows the default courses and documents until the admin saves their own
  S.courses = (courses.length ? courses : (MODE === 'live' ? DEFAULT_COURSES : [])).filter(c => c.status !== 'hidden').sort(byOrder);
  S.allCourses = courses.length ? courses.sort(byOrder) : DEFAULT_COURSES;
  S.docs = (docs.length ? docs : (MODE === 'live' ? DEFAULT_DOCS : [])).sort(byOrder);
  S.notices = notices.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  S.gallery = gallery.sort(byOrder);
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
      <h1>দক্ষতা শিখুন,<br><span class="grad">ক্যারিয়ার গড়ুন।</span></h1>
      <p class="lead">ফরিদপুরের বিশ্বস্ত আইটি ট্রেনিং প্রতিষ্ঠান। প্রধানমন্ত্রীর কার্যালয়ের জাতীয় দক্ষতা উন্নয়ন কর্তৃপক্ষ (NSDA) অনুমোদিত কোর্সে হাতে-কলমে শিখুন, স্বীকৃত সার্টিফিকেট নিন। <b style="color:#fff">${esc(s.tagline)}</b></p>
      <div class="hero-ctas"><a href="#/courses" class="btn btn-red btn-lg"><i data-lucide="graduation-cap"></i> কোর্স দেখুন ও ভর্তি হোন</a><a href="#/documents" class="btn btn-glass btn-lg"><i data-lucide="shield-check"></i> সরকারি ডকুমেন্টস</a></div>
      <div class="trust-row">
        <div class="seal"><img src="assets/nsda-logo.png" alt=""><span><b>NSDA নিবন্ধিত</b>প্রধানমন্ত্রীর কার্যালয়</span></div>
        <div class="seal"><img src="assets/tictb-seal.png" alt=""><span><b>কারিগরি আইসিটি</b>রেজি: ${bn(s.tictbReg)}</span></div>
        <div class="seal"><img src="assets/bd-govt.png" alt=""><span><b>ট্রেড লাইসেন্স</b>ফরিদপুর পৌরসভা</span></div>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hv-main"><img src="assets/banner.jpg" alt="Digital IT Center"></div>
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
  const list = S.courses.filter(c => g === 'all' || (g === 'nsda' ? c.category === 'nsda' : c.group === g));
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
    `<section class="sec" style="padding-top:50px"><div class="wrap"><div class="chips" id="chips">${GROUPS.map(([k, t]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-g="${k}">${t}</button>`).join('')}</div><div class="course-grid" id="cgrid"></div></div></section>`;
  renderCourseGrid('all');
  $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('#chips .chip').forEach(x => x.classList.toggle('on', x === b)); renderCourseGrid(b.dataset.g); };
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
      <div class="block"><h2>কোর্সের সুবিধা</h2><ul class="checks">${list(['অভিজ্ঞ ইন্সট্রাক্টর','প্রতিজনের জন্য আলাদা কম্পিউটার','প্রজেক্টভিত্তিক হাতে-কলমে ক্লাস','QR যাচাইযোগ্য সার্টিফিকেট','লাইফটাইম সাপোর্ট','ক্যারিয়ার ও ফ্রিল্যান্সিং গাইডলাইন'])}</ul></div>
    </div>
    <aside class="cd-side">${courseTop(c, 170)}<div class="inner">
      <div>${priceHTML(c)}${num(c.regularFee) > num(c.fee) ? ` <span class="st active">${bn(Math.round((1 - num(c.fee) / num(c.regularFee)) * 100))}% ছাড়</span>` : ''}</div>
      <ul><li><span>মেয়াদ</span><b>${esc(c.duration || '')}</b></li>${c.schedule ? `<li><span>ক্লাস</span><b>${esc(c.schedule)}</b></li>` : ''}${c.startDate ? `<li><span>ব্যাচ শুরু</span><b>${esc(c.startDate)}</b></li>` : ''}${c.seats ? `<li><span>সিট</span><b>${bn(c.seats)}টি</b></li>` : ''}<li><span>ক্লাসের ধরন</span><b>অফলাইন (ল্যাবে)</b></li><li><span>সার্টিফিকেট</span><b>হ্যাঁ</b></li></ul>
      ${c.externalUrl ? `<a class="btn btn-red btn-lg" style="width:100%" href="${esc(c.externalUrl)}" target="_blank" rel="noopener">কোর্সের ওয়েবসাইটে যান <i data-lucide="external-link"></i></a>` : `<a class="btn btn-red btn-lg" style="width:100%" href="#/enroll/${esc(c.id)}"><i data-lucide="graduation-cap"></i> এখনই ভর্তি হোন</a>`}
      <a class="btn btn-ghost" style="width:100%;margin-top:10px" href="tel:${esc(st().phone.replace(/[^\d+]/g, ''))}"><i data-lucide="phone"></i> কল করুন ${esc(st().phone)}</a>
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
      <h3 style="margin-top:10px"><i data-lucide="credit-card"></i> পেমেন্ট</h3>
      <div class="note info">কোর্স ফি: <b>৳${money(c.fee)}</b>${num(c.regularFee) > num(c.fee) ? ` (নিয়মিত ৳${money(c.regularFee)})` : ''}</div>
      ${payBlock(num(c.fee))}
      <button class="btn btn-red btn-lg" style="width:100%"><i data-lucide="check-circle"></i> ভর্তি নিশ্চিত করুন</button>
    </form></div></section>`;
  wirePay($('#enrollForm')); icons();
}
async function submitEnroll(e, id){
  e.preventDefault(); const f = e.target, b = f.querySelector('button[class*="btn-lg"]'); const c = courseById(id);
  const m = f.dataset.method, amount = Math.min(num(f.amount.value), num(c.fee));
  if (!(amount > 0)) return toast('টাকার পরিমাণ লিখুন');
  const prof = {name:f.name.value.trim(), phone:f.phone.value.trim(), father:f.father.value.trim(), mother:f.mother.value.trim(), education:f.education.value.trim(), dob:f.dob.value, address:f.address.value.trim()};
  b.disabled = true;
  try {
    await DB.set('users/' + S.user.uid, prof, true); S.profile = Object.assign({}, S.profile, prof);
    if (m === 'ssl'){ await startSSL({courseId:id, amount}); return; }
    await DB.add('enrollments', Object.assign({}, prof, {uid:S.user.uid, email:S.user.email, courseId:id, courseTitle:c.title + (c.level && c.category === 'nsda' ? ' – ' + c.level : ''), duration:c.duration || '', fee:num(c.fee), paid:0,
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
    else if (t === 'image') inp = `<div class="img-pick"><img src="${esc(v || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=')}" alt=""><div><input type="file" accept="image/*" data-img="${k}"><input type="hidden" name="${k}" value="${esc(v)}"><br><a class="link" style="font-size:.85rem" onclick="this.closest('.img-pick').querySelector('input[type=hidden]').value='';this.closest('.img-pick').querySelector('img').src='data:image/gif;base64,R0lGODlhAQABAAAAACw='">ছবি সরান</a></div></div>`;
    else inp = `<input class="in" name="${k}" type="${t || 'text'}" value="${esc(v)}" ${o && o.req ? 'required' : ''}>`;
    return `<div class="field"><label>${label}</label>${inp}</div>`;
  }).join('');
}
function wireImgs(form, max){
  $$('input[data-img]', form).forEach(i => i.onchange = async () => { const f = i.files[0]; if (!f) return; const box = i.closest('.img-pick'); const url = await compressImage(f, max || 1400, .8); if (url.length > 900000){ toast('ছবিটা অনেক বড়, ছোট ছবি দিন'); return; } box.querySelector('input[type=hidden]').value = url; box.querySelector('img').src = url; });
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
          <button class="btn btn-ghost btn-sm" onclick="editEnr('${e.id}')"><i data-lucide="pencil"></i></button></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="empty">কিছু পাওয়া যায়নি</p>';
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
}
const DOC_SPEC = [['title','শিরোনাম','text',{req:1}],['sub','বিবরণ'],['', [['kind','ধরন','select',[['govt','সরকারি ডকুমেন্ট'],['award','পুরস্কার/সম্মাননা'],['other','অন্যান্য']]],['order','ক্রম','number']], 'row'],['img','ছবি','image']];
async function docForm(id){ const d = id ? await DB.get('documents/' + id) : {kind:'govt'}; formModal(id ? 'এডিট' : 'নতুন ডকুমেন্ট/পুরস্কার', DOC_SPEC, d, async v => { await DB.set('documents/' + (id || uid()), Object.assign({}, d, v, {createdAt:d.createdAt || Date.now()})); await loadPublic(); reAdmin(); }); }
const NOTICE_SPEC = [['title','শিরোনাম','text',{req:1}],['body','বিস্তারিত','textarea'],['date','তারিখ','date'],['pinned','উপরে পিন করুন','check']];
function noticeForm(id){ const n = id ? A.notices.find(x => x.id === id) : {date:today()}; formModal('নোটিশ', NOTICE_SPEC, n, async v => { await DB.set('notices/' + (id || uid()), Object.assign({createdAt:Date.now()}, v)); await loadPublic(); reAdmin(); }); }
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
  ['', [['roll','রোল নং'],['batch','ব্যাচ'],['session','সেশন']], 'row', 'row3']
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

/* ======================= ROUTER + BOOT ======================= */
function applySettings(){
  const s = st();
  $$('[data-s]').forEach(el => el.textContent = s[el.dataset.s] ?? '');
  $$('[data-href="tel"]').forEach(a => a.href = 'tel:' + String(s.phone).replace(/[^\d+]/g, ''));
  $('#waFloat').href = 'https://wa.me/' + String(s.whatsapp || '').replace(/\D/g, '');
  $('#socials').innerHTML = [[s.facebook, 'facebook'], [s.youtube, 'youtube']].filter(x => x[0]).map(x => `<a href="${esc(x[0])}" target="_blank" rel="noopener"><i data-lucide="${x[1]}"></i></a>`).join('');
  $('#yr').textContent = new Date().getFullYear();
}
function renderNav(){
  $('#navCta').innerHTML = S.user
    ? `<a class="btn btn-ghost btn-sm" href="${S.isAdmin ? '#/admin' : '#/dashboard'}"><i data-lucide="${S.isAdmin ? 'shield' : 'layout-dashboard'}"></i> ${S.isAdmin ? 'অ্যাডমিন' : 'ড্যাশবোর্ড'}</a><a class="btn btn-red btn-sm" href="#/courses">ভর্তি হোন</a>`
    : `<a class="btn btn-ghost btn-sm" href="#/login">লগইন</a><a class="btn btn-red btn-sm" href="#/courses">ভর্তি হোন</a>`;
}
function route(){
  if (!S.ready) return;
  const h = location.hash.replace(/^#\/?/, '').split('?')[0]; const [p, a] = h.split('/');
  $('#navLinks').classList.remove('open');
  $$('#navLinks a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (p || '')));
  const isApp = ['admin','dashboard'].includes(p);
  $('#footer').style.display = isApp ? 'none' : '';
  ({ '':pageHome, courses:pageCourses, course:() => pageCourse(a), documents:pageDocuments, verify:() => pageVerify(a), notices:pageNotices, contact:pageContact,
     login:() => pageLogin('login'), register:() => pageLogin('register'), enroll:() => pageEnroll(a), dashboard:() => pageDashboard(a), admin:() => pageAdmin(a) }[p] || pageHome)();
  renderNav(); icons();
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
