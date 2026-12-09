import api from './api';
import dayjs from 'dayjs';

// Printable invoice for one sale, opened in a new tab: the print dialog there saves it as a PDF.

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qty = (n) => (Number(n) || 0).toLocaleString('en-IN');

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
  'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const twoDigits = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim());
const threeDigits = (n) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : '', twoDigits(n % 100)].filter(Boolean).join(' ');

// Whole rupees in words, Indian style: crore, lakh, thousand
const inWords = (n) => {
  let rest = Math.floor(n);
  if (rest === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(rest / 1e7); rest %= 1e7;
  const lakh = Math.floor(rest / 1e5); rest %= 1e5;
  const thousand = Math.floor(rest / 1e3); rest %= 1e3;
  if (crore) parts.push(`${crore >= 100 ? inWords(crore) : twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(' ');
};

const amountInWords = (amount) => {
  const total = Math.round((Number(amount) || 0) * 100);
  const rupees = Math.floor(total / 100);
  const paise = total % 100;
  return `Rupees ${inWords(rupees)}${paise ? ` and ${twoDigits(paise)} Paise` : ''} Only`;
};

// Same state (first two digits of both GSTINs) splits GST into CGST + SGST; different states pay IGST
const isInterState = (ourGstin, partyGstin) =>
  Boolean(ourGstin && partyGstin && ourGstin.slice(0, 2) !== partyGstin.slice(0, 2));

const invoiceHtml = (inv, org) => {
  const party = inv.customer || {};
  const ourGstin = (org?.gstin || inv.plant?.gstin || '').toUpperCase();
  const partyGstin = (party.gstin || '').toUpperCase();
  const gst = inv.gstSale && Number(inv.gstTotal) > 0;
  const igst = gst && isInterState(ourGstin, partyGstin);
  const pct = Number(inv.gstPercent) || 0;
  const transport = Number(inv.transportCharges) || 0;
  const discount = Number(inv.discount) || 0;
  const taxable = (Number(inv.subtotal) || 0) + transport - discount;
  const gstTotal = Number(inv.gstTotal) || 0;
  const half = Math.round(gstTotal * 50) / 100;
  const paid = Number(inv.paidAmount) || 0;
  const balance = (Number(inv.totalAmount) || 0) - paid;
  const pctLabel = (p) => (inv.gstManual || !p ? '' : ` @ ${p}%`);

  const rows = (inv.items || []).map((it, i) => `
    <tr>
      <td class="c">${i + 1}</td>
      <td><b>${esc(it.product?.name || 'Bricks')}</b>${it.product?.size ? `<div class="muted">${esc(it.product.size)}</div>` : ''}</td>
      <td class="r">${qty(it.quantity)} ${esc(it.product?.unit || 'pcs')}</td>
      <td class="r">${money(it.rate)}</td>
      <td class="r">${money(it.amount)}</td>
    </tr>`).join('');

  const line = (label, value, cls = '') => `<tr class="${cls}"><td>${label}</td><td class="r">${value}</td></tr>`;
  const totals = [
    line('Bricks', money(inv.subtotal)),
    transport ? line('Transport', money(transport)) : '',
    discount ? line('Discount', `− ${money(discount)}`) : '',
    gst ? line('Taxable Value', money(taxable), 'bold') : '',
    gst && igst ? line(`IGST${pctLabel(pct)}`, money(gstTotal)) : '',
    gst && !igst ? line(`CGST${pctLabel(pct / 2)}`, money(half)) : '',
    gst && !igst ? line(`SGST${pctLabel(pct / 2)}`, money(gstTotal - half)) : '',
    line('Total', `₹ ${money(inv.totalAmount)}`, 'grand'),
    paid ? line('Received', money(paid)) : '',
    paid && balance ? line(balance > 0 ? 'Balance Due' : 'Advance', money(Math.abs(balance)), 'bold') : '',
  ].join('');

  const delivery = [
    inv.vehicleNumber && `Vehicle: <b>${esc(inv.vehicleNumber)}</b>`,
    inv.driverName && `Driver: ${esc(inv.driverName)}`,
    (inv.transportLocation || inv.siteAddress) && `Delivered to: ${esc(inv.transportLocation || inv.siteAddress)}`,
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(inv.invoiceNumber)} - ${esc(party.name || '')}</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; font-size: 12px; margin: 0; padding: 16px; }
  .sheet { max-width: 780px; margin: 0 auto; border: 1px solid #cbd5e1; }
  .head { display: flex; justify-content: space-between; gap: 16px; padding: 16px 18px; border-bottom: 2px solid #0f172a; }
  .biz { font-size: 20px; font-weight: 800; margin: 0 0 4px; }
  .title { text-align: right; }
  .title h2 { margin: 0 0 6px; font-size: 16px; letter-spacing: 2px; }
  .muted { color: #64748b; font-size: 11px; }
  .gstin { font-weight: 700; margin-top: 4px; }
  .parties { display: flex; border-bottom: 1px solid #cbd5e1; }
  .parties > div { flex: 1; padding: 12px 18px; }
  .parties > div + div { border-left: 1px solid #cbd5e1; }
  .lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700; margin-bottom: 4px; }
  .pname { font-size: 14px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; }
  .items th { background: #f1f5f9; font-size: 10px; text-transform: uppercase; letter-spacing: .5px; text-align: left; padding: 8px 10px; border-bottom: 1px solid #cbd5e1; }
  .items td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  .r { text-align: right; } .c { text-align: center; } th.r { text-align: right; }
  .foot { display: flex; border-top: 1px solid #cbd5e1; }
  .foot > div { padding: 12px 18px; }
  .words { flex: 1; border-right: 1px solid #cbd5e1; }
  .sum { width: 300px; }
  .sum td { padding: 3px 0; }
  .sum .bold td { font-weight: 700; }
  .sum .grand td { font-weight: 800; font-size: 15px; border-top: 1px solid #0f172a; padding-top: 6px; }
  .sign { display: flex; justify-content: space-between; align-items: flex-end; padding: 28px 18px 14px; border-top: 1px solid #cbd5e1; }
  .bar { text-align: center; margin: 0 auto 12px; max-width: 780px; }
  .bar button { font: inherit; font-weight: 700; background: #0f172a; color: #fff; border: 0; border-radius: 8px; padding: 9px 18px; cursor: pointer; }
  @media print { body { padding: 0; } .bar { display: none; } .sheet { border: 0; } }
</style></head>
<body>
  <div class="bar"><button onclick="window.print()">Download PDF / Print</button></div>
  <div class="sheet">
    <div class="head">
      <div>
        <p class="biz">${esc(org?.name || '')}</p>
        ${org?.address ? `<div class="muted">${esc(org.address).replace(/\n/g, '<br>')}</div>` : ''}
        ${org?.mobile ? `<div class="muted">Mobile: ${esc(org.mobile)}</div>` : ''}
        ${ourGstin ? `<div class="gstin">GSTIN: ${esc(ourGstin)}</div>` : ''}
      </div>
      <div class="title">
        <h2>${gst ? 'TAX INVOICE' : 'INVOICE'}</h2>
        <div>Invoice No: <b>${esc(inv.invoiceNumber)}</b></div>
        <div>Date: <b>${dayjs(inv.date).format('DD MMM YYYY')}</b></div>
      </div>
    </div>
    <div class="parties">
      <div>
        <div class="lbl">Bill To</div>
        <div class="pname">${esc(party.name || '')}</div>
        ${party.address ? `<div class="muted">${esc(party.address)}</div>` : ''}
        ${party.mobile ? `<div class="muted">Mobile: ${esc(party.mobile)}</div>` : ''}
        ${partyGstin ? `<div class="gstin">GSTIN: ${esc(partyGstin)}</div>` : ''}
      </div>
      ${delivery.length ? `<div><div class="lbl">Delivery</div>${delivery.map(d => `<div>${d}</div>`).join('')}</div>` : ''}
    </div>
    <table class="items">
      <thead><tr><th class="c" style="width:36px">#</th><th>Item</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Amount (₹)</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="foot">
      <div class="words">
        <div class="lbl">Amount in words</div>
        <div><b>${amountInWords(inv.totalAmount)}</b></div>
        ${inv.notes ? `<div class="lbl" style="margin-top:12px">Notes</div><div>${esc(inv.notes)}</div>` : ''}
      </div>
      <div class="sum"><table>${totals}</table></div>
    </div>
    <div class="sign">
      <div class="muted">This is a computer generated invoice.</div>
      <div style="text-align:center"><div style="font-weight:700">For ${esc(org?.name || '')}</div><div class="muted" style="margin-top:32px">Authorised Signatory</div></div>
    </div>
  </div>
</body></html>`;
};

/** Opens the invoice in a new tab, ready to save as PDF or print. */
export async function openInvoicePdf(invoiceId) {
  // Opened before the data loads, so the browser treats it as a click and does not block it
  const win = window.open('', '_blank');
  if (!win) { alert('Allow pop-ups for this site to open the invoice'); return; }
  win.document.write('<p style="font-family:sans-serif;padding:24px">Preparing invoice…</p>');
  try {
    const [invRes, orgRes] = await Promise.all([api.get(`/invoices/${invoiceId}`), api.get('/organization')]);
    win.document.open();
    win.document.write(invoiceHtml(invRes.data, orgRes.data));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  } catch (e) {
    win.close();
    alert(e.message || 'Could not open the invoice');
  }
}
