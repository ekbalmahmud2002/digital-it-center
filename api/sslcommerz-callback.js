// Receives SSLCommerz success / fail / cancel redirects and IPN calls.
// A payment is accepted only after SSLCommerz's validation API confirms it.
const { getAdmin, sslHost, siteUrl, num, receiptInTx } = require('./_shared');

module.exports = async (req, res) => {
  const s = (req.query && req.query.s) || '';
  const isIpn = s === 'ipn';
  const back = (q) => { res.statusCode = 303; res.setHeader('Location', siteUrl(req) + '/#/dashboard/courses?pay=' + q); res.end(); };
  try {
    const p = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : (req.body || {});
    const admin = getAdmin(); const db = admin.firestore();
    const tranId = p.tran_id;
    if (!tranId) return isIpn ? res.status(400).send('missing tran_id') : back('fail');
    const payRef = db.doc('sslpayments/' + tranId);

    if (s === 'fail' || s === 'cancel') {
      await db.runTransaction(async (t) => { const snap = await t.get(payRef); if (snap.exists && snap.data().status !== 'paid') t.set(payRef, { status: s }, { merge: true }); });
      return back(s);
    }
    if (!p.val_id) return isIpn ? res.status(400).send('missing val_id') : back('fail');

    const q = new URLSearchParams({ val_id: p.val_id, store_id: process.env.SSLC_STORE_ID, store_passwd: process.env.SSLC_STORE_PASS, format: 'json' });
    const v = await (await fetch(sslHost() + '/validator/api/validationserverAPI.php?' + q)).json();
    const valid = (v.status === 'VALID' || v.status === 'VALIDATED') && v.tran_id === tranId;

    let ok = false;
    await db.runTransaction(async (t) => {
      const snap = await t.get(payRef);
      if (!snap.exists) return;
      const pay = snap.data();
      if (pay.status === 'paid') { ok = true; return; }
      const enrRef = db.doc('enrollments/' + pay.enrollmentId);
      const enrSnap = await t.get(enrRef);
      const amountOk = num(v.currency_amount || v.amount) >= num(pay.amount) && (v.currency_type || v.currency || 'BDT') === 'BDT';
      if (!valid || !amountOk || !enrSnap.exists) { t.set(payRef, { status: 'fail', validation: v.status || 'invalid' }, { merge: true }); return; }
      const enr = enrSnap.data();
      const paidTotal = await receiptInTx(t, db, enrRef, enr, pay.amount, 'SSLCommerz' + (v.card_type ? ' (' + v.card_type + ')' : ''), v.bank_tran_id || tranId);
      t.set(payRef, { status: 'paid', valId: p.val_id, bankTranId: v.bank_tran_id || '', paidAt: Date.now() }, { merge: true });
      t.set(enrRef, { paid: paidTotal, status: enr.status === 'initiated' ? 'active' : enr.status, approvedAt: enr.approvedAt || Date.now(), updatedAt: Date.now() }, { merge: true });
      ok = true;
    });
    if (isIpn) return res.status(200).send(ok ? 'OK' : 'INVALID');
    return back(ok ? 'success' : 'fail');
  } catch (e) {
    console.error(e);
    return isIpn ? res.status(500).send('error') : back('fail');
  }
};
