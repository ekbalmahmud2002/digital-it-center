// Starts an SSLCommerz payment for the signed-in student and returns the gateway URL.
// body: { idToken, courseId, amount }  -> new admission
//       { idToken, enrollmentId, amount } -> pay due of an existing admission
const { getAdmin, sslHost, siteUrl, num } = require('./_shared');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!body.idToken) return res.status(401).json({ error: 'লগইন প্রয়োজন' });
    const admin = getAdmin(); const db = admin.firestore();
    const user = await admin.auth().verifyIdToken(body.idToken);
    const profile = (await db.doc('users/' + user.uid).get()).data() || {};

    let enrId, fee, paid = 0, courseTitle;
    if (body.enrollmentId) {
      const s = await db.doc('enrollments/' + body.enrollmentId).get();
      if (!s.exists || s.data().uid !== user.uid) return res.status(404).json({ error: 'ভর্তি পাওয়া যায়নি' });
      enrId = s.id; fee = num(s.data().fee); paid = num(s.data().paid); courseTitle = s.data().courseTitle;
    } else {
      const cs = await db.doc('courses/' + body.courseId).get();
      if (!cs.exists || cs.data().status === 'hidden') return res.status(404).json({ error: 'কোর্স পাওয়া যায়নি' });
      const c = cs.data(); fee = num(c.fee);
      let coupon = '';
      if (body.coupon) {
        const code = String(body.coupon).trim().toUpperCase(); const today = new Date().toISOString().slice(0, 10);
        const cfg = (await db.doc('site/config').get()).data() || {};
        const cp = (cfg.coupons || []).find(x => String(x.code || '').toUpperCase() === code && x.active !== false && (!x.expires || x.expires >= today) && (!x.courseId || x.courseId === body.courseId));
        if (cp) { fee = Math.max(0, Math.round(cp.type === 'percent' ? fee * (1 - num(cp.value) / 100) : fee - num(cp.value))); coupon = code; }
      }
      courseTitle = c.title + (c.level && c.category === 'nsda' ? ' – ' + c.level : '');
      const ref = db.collection('enrollments').doc();
      enrId = ref.id;
      await ref.set({
        uid: user.uid, email: user.email || '', name: profile.name || user.name || '', phone: profile.phone || '', father: profile.father || '',
        mother: profile.mother || '', address: profile.address || '', education: profile.education || '', dob: profile.dob || '',
        courseId: body.courseId, courseTitle, duration: c.duration || '', fee, regularFee: num(c.fee), coupon, batch: String(body.batch || '').slice(0, 60), paid: 0, method: 'SSLCommerz', status: 'initiated', createdAt: Date.now()
      });
    }
    const due = Math.max(0, fee - paid);
    const amount = Math.min(due, num(body.amount) || due);
    if (!(amount > 0)) return res.status(400).json({ error: 'পরিশোধযোগ্য টাকা নেই' });

    const tranId = 'DIT' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase();
    await db.doc('sslpayments/' + tranId).set({ uid: user.uid, enrollmentId: enrId, amount, status: 'initiated', createdAt: Date.now() });

    const cb = siteUrl(req) + '/api/sslcommerz-callback?s=';
    const form = new URLSearchParams({
      store_id: process.env.SSLC_STORE_ID, store_passwd: process.env.SSLC_STORE_PASS,
      total_amount: amount.toFixed(2), currency: 'BDT', tran_id: tranId,
      success_url: cb + 'success', fail_url: cb + 'fail', cancel_url: cb + 'cancel', ipn_url: cb + 'ipn',
      cus_name: profile.name || 'Student', cus_email: user.email || 'student@example.com', cus_phone: String(profile.phone || '01700000000').slice(0, 20),
      cus_add1: profile.address || 'Faridpur', cus_city: 'Faridpur', cus_postcode: '7800', cus_country: 'Bangladesh',
      shipping_method: 'NO', num_of_item: '1', product_name: String(courseTitle).slice(0, 250),
      product_category: 'Education', product_profile: 'non-physical-goods', value_a: user.uid
    });
    const r = await fetch(sslHost() + '/gwprocess/v4/api.php', { method: 'POST', body: form });
    const data = await r.json();
    if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
      await db.doc('sslpayments/' + tranId).set({ status: 'fail', error: data.failedreason || 'init failed' }, { merge: true });
      return res.status(502).json({ error: 'পেমেন্ট গেটওয়ে চালু হয়নি: ' + (data.failedreason || 'অজানা সমস্যা') });
    }
    return res.status(200).json({ url: data.GatewayPageURL });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'সার্ভার সমস্যা, একটু পরে আবার চেষ্টা করুন' });
  }
};
