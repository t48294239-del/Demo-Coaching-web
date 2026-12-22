import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { GatewaySettings, PaymentInvoice, PaymentMethod, PaymentReceipt } from '../types';

const INVOICES_KEY = 'utkorsho_invoices_v1';
const RECEIPTS_KEY = 'utkorsho_receipts_v1';
const SETTINGS_KEY = 'utkorsho_gateway_settings_v1';
export const PAYMENT_CHANNEL_NAME = 'utkorsho_auto_pay_channel_v1';

export function formatBdt(amount: number): string {
  return `৳ ${amount.toLocaleString('en-US')}`;
}

export function generateInvoiceId(): string {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `INV-${randomPart}`;
}

export function generateTransactionId(method: PaymentMethod): string {
  const prefix = method === 'bkash' ? 'BKS' : 'NGD';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 7; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}${suffix}`;
}

export function generateReceiptId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RCP-${new Date().getFullYear()}-${num}`;
}

export function getLocalSettings(): GatewaySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return JSON.parse(raw) as GatewaySettings;
    }
  } catch {
    // Ignore parse error
  }
  return {
    bkashNumber: GATEWAY_ACCOUNTS.bkash.number,
    nagadNumber: GATEWAY_ACCOUNTS.nagad.number,
    updatedAt: new Date().toISOString(),
  };
}

export function saveLocalSettings(settings: GatewaySettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchGatewaySettings(): Promise<GatewaySettings> {
  try {
    const res = await fetch('/api/admin/settings');
    if (res.ok) {
      const data = (await res.json()) as GatewaySettings;
      saveLocalSettings(data);
      return data;
    }
  } catch {
    // Fallback to local
  }
  return getLocalSettings();
}

export async function updateGatewaySettings(
  bkashNumber: string,
  nagadNumber: string
): Promise<GatewaySettings> {
  const payload: GatewaySettings = {
    bkashNumber: bkashNumber.trim(),
    nagadNumber: nagadNumber.trim(),
    updatedAt: new Date().toISOString(),
  };
  saveLocalSettings(payload);
  try {
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as GatewaySettings;
      saveLocalSettings(data);
      return data;
    }
  } catch {
    // Offline fallback
  }
  return payload;
}

export function saveInvoice(invoice: PaymentInvoice): void {
  try {
    const existing = getAllInvoices();
    const updated = [invoice, ...existing.filter((item) => item.invoiceId !== invoice.invoiceId)];
    localStorage.setItem(INVOICES_KEY, JSON.stringify(updated.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function createOrSyncInvoice(invoice: PaymentInvoice): Promise<PaymentInvoice> {
  saveInvoice(invoice);
  try {
    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    if (res.ok) {
      const saved = (await res.json()) as PaymentInvoice;
      saveInvoice(saved);
      return saved;
    }
  } catch {
    // Ignore network error
  }
  return invoice;
}

export async function fetchInvoiceStatus(invoiceId: string): Promise<PaymentInvoice | null> {
  try {
    const res = await fetch(`/api/invoices/${encodeURIComponent(invoiceId)}`);
    if (res.ok) {
      const inv = (await res.json()) as PaymentInvoice;
      saveInvoice(inv);
      if (inv.status === 'paid' && inv.receipt) {
        saveReceipt(inv.receipt);
      }
      return inv;
    }
  } catch {
    // Ignore network error
  }
  return getInvoiceById(invoiceId);
}

export async function submitPaymentForAdminVerification(
  invoice: PaymentInvoice,
  senderNumber: string,
  method: PaymentMethod,
  receiverNumber: string
): Promise<PaymentInvoice> {
  const localUpdated: PaymentInvoice = {
    ...invoice,
    method,
    senderNumber: senderNumber.trim(),
    receiverNumber,
    submittedAt: new Date().toISOString(),
    status: 'verifying',
    rejectionReason: undefined,
  };
  saveInvoice(localUpdated);
  try {
    const res = await fetch('/api/payments/submit-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invoiceId: invoice.invoiceId,
        courseId: invoice.courseId,
        courseTitle: invoice.courseTitle,
        amount: invoice.amount,
        method,
        studentName: invoice.studentName,
        studentEmail: invoice.studentEmail,
        senderNumber: senderNumber.trim(),
        receiverNumber,
      }),
    });
    if (res.ok) {
      const saved = (await res.json()) as PaymentInvoice;
      saveInvoice(saved);
      broadcastInvoiceUpdated(saved);
      return saved;
    }
  } catch {
    // Offline fallback
  }
  broadcastInvoiceUpdated(localUpdated);
  return localUpdated;
}

export async function fetchAdminInvoices(): Promise<PaymentInvoice[]> {
  try {
    const res = await fetch('/api/admin/invoices');
    if (res.ok) {
      const list = (await res.json()) as PaymentInvoice[];
      list.forEach((inv) => {
        saveInvoice(inv);
        if (inv.status === 'paid' && inv.receipt) {
          saveReceipt(inv.receipt);
        }
      });
      return list;
    }
  } catch {
    // Fallback
  }
  return getAllInvoices();
}

export async function submitAdminDecision(
  invoiceId: string,
  decision: 'approve' | 'reject',
  transactionId?: string,
  reason?: string
): Promise<PaymentInvoice | null> {
  try {
    const res = await fetch(`/api/admin/invoices/${encodeURIComponent(invoiceId)}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, transactionId, reason }),
    });
    if (res.ok) {
      const updated = (await res.json()) as PaymentInvoice;
      saveInvoice(updated);
      if (updated.status === 'paid' && updated.receipt) {
        saveReceipt(updated.receipt);
        broadcastPaymentCompleted(updated.receipt);
      } else {
        broadcastInvoiceUpdated(updated);
      }
      return updated;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function getAllInvoices(): PaymentInvoice[] {
  try {
    const raw = localStorage.getItem(INVOICES_KEY);
    return raw ? (JSON.parse(raw) as PaymentInvoice[]) : [];
  } catch {
    return [];
  }
}

export function getInvoiceById(invoiceId: string): PaymentInvoice | null {
  return getAllInvoices().find((item) => item.invoiceId === invoiceId) || null;
}

export function saveReceipt(receipt: PaymentReceipt): void {
  try {
    const existing = getAllReceipts();
    const updated = [receipt, ...existing.filter((r) => r.invoiceId !== receipt.invoiceId)];
    localStorage.setItem(RECEIPTS_KEY, JSON.stringify(updated.slice(0, 60)));

    const invoice = getInvoiceById(receipt.invoiceId);
    if (invoice) {
      saveInvoice({ ...invoice, status: 'paid', receipt });
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getAllReceipts(): PaymentReceipt[] {
  try {
    const raw = localStorage.getItem(RECEIPTS_KEY);
    return raw ? (JSON.parse(raw) as PaymentReceipt[]) : [];
  } catch {
    return [];
  }
}

export function getReceiptByInvoiceId(invoiceId: string): PaymentReceipt | null {
  return getAllReceipts().find((r) => r.invoiceId === invoiceId) || null;
}

export function buildShareablePaymentLink(invoice: PaymentInvoice): string {
  const params = new URLSearchParams({
    pay: invoice.invoiceId,
    cid: invoice.courseId,
    title: invoice.courseTitle,
    amt: String(invoice.amount),
    m: invoice.method,
    name: invoice.studentName,
    phone: invoice.studentPhone,
    email: invoice.studentEmail,
    rec: invoice.receiverNumber,
  });
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

export function parseInvoiceFromUrl(): PaymentInvoice | null {
  const params = new URLSearchParams(window.location.search);
  const payId = params.get('pay');
  if (!payId) return null;

  const stored = getInvoiceById(payId);
  if (stored) return stored;

  const methodParam = params.get('m') === 'nagad' ? 'nagad' : 'bkash';
  const amountNum = Number(params.get('amt')) || 1500;
  const courseId = params.get('cid') || 'hsc-science-pro';
  const courseTitle = params.get('title') || 'উৎকর্ষ একাডেমি কোর্স';
  const studentName = params.get('name') || 'শিক্ষার্থী';
  const studentPhone = params.get('phone') || '01700-000000';
  const studentEmail = params.get('email') || '';
  const settings = getLocalSettings();
  const defaultReceiver =
    methodParam === 'bkash' ? settings.bkashNumber : settings.nagadNumber;
  const receiverNumber = params.get('rec') || defaultReceiver;

  const reconstructed: PaymentInvoice = {
    invoiceId: payId,
    courseId,
    courseTitle,
    amount: amountNum,
    method: methodParam,
    studentName,
    studentPhone,
    studentEmail,
    senderNumber: studentPhone,
    receiverNumber,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  saveInvoice(reconstructed);
  return reconstructed;
}

export function broadcastPaymentCompleted(receipt: PaymentReceipt): void {
  try {
    const channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME);
    channel.postMessage({ type: 'PAYMENT_PAID', receipt });
    channel.close();
  } catch {
    // Fallback handled by server polling + storage event
  }
}

export function broadcastInvoiceUpdated(invoice: PaymentInvoice): void {
  try {
    const channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME);
    channel.postMessage({ type: 'INVOICE_UPDATED', invoice });
    channel.close();
  } catch {
    // Fallback handled by server polling
  }
}

export function downloadReceiptAsPng(receipt: PaymentReceipt): void {
  const canvas = document.createElement('canvas');
  const scale = 2;
  const width = 760;
  const height = 860;
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  const cardX = 40;
  const cardY = 40;
  const cardW = width - 80;
  const cardH = height - 80;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.stroke();

  const methodAccent = receipt.method === 'bkash' ? '#E2136E' : '#F15A24';
  ctx.fillStyle = '#064E3B';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, 132, [20, 20, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  ctx.fillText('Utkorsho Academy', cardX + 36, cardY + 56);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = '500 15px "Hind Siliguri", sans-serif';
  ctx.fillText('ডিজিটাল পেমেন্ট রশিদ · Official Enrollment Receipt', cardX + 36, cardY + 86);

  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.roundRect(cardX + cardW - 156, cardY + 38, 120, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAID VERIFIED', cardX + cardW - 96, cardY + 63);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(cardX + 36, cardY + 162, cardW - 72, 108, 14);
  ctx.fill();

  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px "Hind Siliguri", sans-serif';
  ctx.fillText('মোট পরিশোধিত টাকা (Total Paid Amount)', cardX + 60, cardY + 196);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 38px "JetBrains Mono", "Plus Jakarta Sans", monospace';
  ctx.fillText(`BDT ${receipt.amount.toLocaleString('en-US')}.00`, cardX + 60, cardY + 244);

  ctx.fillStyle = methodAccent;
  ctx.beginPath();
  ctx.roundRect(cardX + cardW - 186, cardY + 196, 126, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    receipt.method === 'bkash' ? 'bKash · বিকাশ' : 'Nagad · নগদ',
    cardX + cardW - 123,
    cardY + 221
  );
  ctx.textAlign = 'left';

  const rows: Array<[string, string]> = [
    ['রশিদ নং (Receipt ID)', receipt.receiptId],
    ['ইনভয়েস নং (Invoice ID)', receipt.invoiceId],
    ['ট্রানজেকশন আইডি (TrxID)', receipt.transactionId],
    ['কোর্সের নাম (Course)', receipt.courseTitle],
    ['শিক্ষার্থীর নাম (Student)', receipt.studentName],
    ['প্রেরকের নাম্বার (Sender)', receipt.senderNumber],
    ['প্রাপকের নাম্বার (Receiver)', receipt.receiverNumber],
    [
      'পেমেন্ট মাধ্যম ও ধরন',
      `${receipt.method === 'bkash' ? 'বিকাশ (bKash)' : 'নগদ (Nagad)'} · ${
        receipt.paymentMode === 'auto-qr' ? 'অ্যাডমিন ভেরিফাইড QR' : 'সরাসরি TrxID'
      }`,
    ],
    ['তারিখ ও সময় (Date & Time)', new Date(receipt.paidAt).toLocaleString('bn-BD')],
  ];

  let y = cardY + 314;
  rows.forEach(([label, value], idx) => {
    if (idx > 0) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 36, y - 22);
      ctx.lineTo(cardX + cardW - 36, y - 22);
      ctx.stroke();
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '500 14px "Hind Siliguri", sans-serif';
    ctx.fillText(label, cardX + 36, y);

    ctx.fillStyle = '#0F172A';
    ctx.font = '600 15px "JetBrains Mono", "Hind Siliguri", sans-serif';
    ctx.textAlign = 'right';
    const maxValue = value.length > 36 ? `${value.slice(0, 34)}...` : value;
    ctx.fillText(maxValue, cardX + cardW - 36, y);
    ctx.textAlign = 'left';

    y += 46;
  });

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(cardX + 36, cardY + cardH - 86, cardW - 72, 54, 10);
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.font = '500 13px "Hind Siliguri", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'উৎকর্ষ একাডেমি · সিস্টেম জেনারেটেড অটোমেটিক ডিজিটাল রশিদ (স্বাক্ষর ছাড়াই বৈধ)',
    cardX + cardW / 2,
    cardY + cardH - 54
  );

  const link = document.createElement('a');
  link.download = `Utkorsho_Receipt_${receipt.invoiceId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
