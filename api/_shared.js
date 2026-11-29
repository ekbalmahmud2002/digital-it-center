// Shared helpers for the SSLCommerz Vercel functions.
// Vercel → Project → Settings → Environment Variables:
//   FIREBASE_SERVICE_ACCOUNT  the full JSON of a Firebase service account key
//   SSLC_STORE_ID             SSLCommerz store id
//   SSLC_STORE_PASS           SSLCommerz store password
//   SSLC_LIVE                 "true" for real payments, anything else = sandbox (test)
//   SITE_URL                  your domain, e.g. https://digitalitcenter.com (optional)
const admin = require('firebase-admin');

function getAdmin() {
  if (!admin.apps.length) {
    const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    admin.initializeApp({ credential: admin.credential.cert(sa) });
  }
  return admin;
}
const isLive = () => String(process.env.SSLC_LIVE).toLowerCase() === 'true';
const sslHost = () => (isLive() ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com');
function siteUrl(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return proto + '://' + (req.headers['x-forwarded-host'] || req.headers.host);
}
const num = (x) => Number(String(x ?? '').replace(/[^\d.]/g, '')) || 0;

// Creates a money receipt and updates the enrollment's paid amount (inside a transaction).
async function receiptInTx(t, db, enrRef, enr, amount, method, trxId) {
  const cRef = db.doc('site/counters');
  const cfg = await t.get(db.doc('site/config'));
  const c = await t.get(cRef);
  const n = ((c.exists && num(c.data().receipt)) || 0) + 1;
  const prefix = (cfg.exists && cfg.data().settings && cfg.data().settings.certPrefix) || 'DIT';
  const no = `${prefix}-R${new Date().getFullYear()}-${String(n).padStart(4, '0')}`;
  const paidTotal = num(enr.paid) + num(amount);
  const today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
  t.set(cRef, { receipt: n }, { merge: true });
  t.set(db.doc('receipts/' + no), {
    no, uid: enr.uid || '', enrollmentId: enrRef.id, name: enr.name || '', father: enr.father || '', phone: enr.phone || '',
    roll: enr.roll || '', batch: enr.batch || '', courseTitle: enr.courseTitle || '', fee: num(enr.fee), amount: num(amount),
    paidTotal, due: Math.max(0, num(enr.fee) - paidTotal), method, trxId: trxId || '', note: 'Online payment', date: today,
    receivedBy: 'SSLCommerz', createdAt: Date.now()
  });
  return paidTotal;
}
module.exports = { getAdmin, sslHost, siteUrl, num, receiptInTx };
