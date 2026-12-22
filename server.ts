import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface GatewaySettings {
  bkashNumber: string;
  nagadNumber: string;
  updatedAt: string;
}

interface StoredInvoice {
  invoiceId: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  method: 'bkash' | 'nagad';
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  senderNumber?: string;
  receiverNumber: string;
  createdAt: string;
  submittedAt?: string;
  status: 'pending' | 'verifying' | 'paid' | 'rejected';
  rejectionReason?: string;
  receipt?: {
    receiptId: string;
    invoiceId: string;
    transactionId: string;
    courseId: string;
    courseTitle: string;
    amount: number;
    method: 'bkash' | 'nagad';
    senderNumber: string;
    receiverNumber: string;
    studentName: string;
    studentEmail: string;
    paidAt: string;
    paymentMode: 'auto-qr' | 'manual-trx';
  };
}

interface DbState {
  settings: GatewaySettings;
  invoices: StoredInvoice[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'utkorsho_payments.json');

const DEFAULT_DB: DbState = {
  settings: {
    bkashNumber: '01788-004422',
    nagadNumber: '01877-005533',
    updatedAt: new Date().toISOString(),
  },
  invoices: [],
};

function readDb(): DbState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DbState>;
    return {
      settings: parsed.settings ?? structuredClone(DEFAULT_DB.settings),
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function writeDb(state: DbState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Ignore write failures in read-only environments
  }
}

function makeTrxId(method: 'bkash' | 'nagad'): string {
  const prefix = method === 'bkash' ? 'BKS' : 'NGD';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 7; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}${suffix}`;
}

function makeReceiptId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RCP-${new Date().getFullYear()}-${num}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Get Admin bKash & Nagad settings
  app.get('/api/admin/settings', (_req, res) => {
    const db = readDb();
    res.json(db.settings);
  });

  // 2. Update Admin bKash & Nagad numbers
  app.post('/api/admin/settings', (req, res) => {
    const { bkashNumber, nagadNumber } = req.body as Partial<GatewaySettings>;
    const db = readDb();

    if (typeof bkashNumber === 'string' && bkashNumber.trim().length >= 11) {
      db.settings.bkashNumber = bkashNumber.trim();
    }
    if (typeof nagadNumber === 'string' && nagadNumber.trim().length >= 11) {
      db.settings.nagadNumber = nagadNumber.trim();
    }
    db.settings.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json(db.settings);
  });

  // 3. Create or update an invoice (from Checkout)
  app.post('/api/invoices', (req, res) => {
    const body = req.body as Partial<StoredInvoice>;
    if (!body.invoiceId || !body.courseTitle || typeof body.amount !== 'number') {
      res.status(400).json({ error: 'Invalid invoice payload' });
      return;
    }

    const db = readDb();
    const method = body.method === 'nagad' ? 'nagad' : 'bkash';
    const receiverNumber =
      body.receiverNumber ||
      (method === 'bkash' ? db.settings.bkashNumber : db.settings.nagadNumber);

    const existingIdx = db.invoices.findIndex((i) => i.invoiceId === body.invoiceId);
    const invoice: StoredInvoice = {
      invoiceId: body.invoiceId,
      courseId: body.courseId || 'hsc-science-pro',
      courseTitle: body.courseTitle,
      amount: body.amount,
      method,
      studentName: body.studentName || 'শিক্ষার্থী',
      studentPhone: body.studentPhone || '',
      studentEmail: body.studentEmail || '',
      senderNumber: body.senderNumber || body.studentPhone || '',
      receiverNumber,
      createdAt: body.createdAt || new Date().toISOString(),
      status: body.status || 'pending',
      receipt: body.receipt,
    };

    if (existingIdx >= 0) {
      db.invoices[existingIdx] = { ...db.invoices[existingIdx], ...invoice };
    } else {
      db.invoices.unshift(invoice);
      db.invoices = db.invoices.slice(0, 100);
    }

    writeDb(db);
    res.json(invoice);
  });

  // 4. Get a single invoice status (polled by Student QR screen)
  app.get('/api/invoices/:invoiceId', (req, res) => {
    const db = readDb();
    const found = db.invoices.find((i) => i.invoiceId === req.params.invoiceId);
    if (!found) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }
    res.json(found);
  });

  // 5. Student clicks "QR কোডে টাকা পাঠিয়েছি" -> moves to 'verifying' waiting for Admin check
  app.post('/api/payments/submit-verification', (req, res) => {
    const {
      invoiceId,
      courseId,
      courseTitle,
      amount,
      method,
      studentName,
      studentEmail,
      senderNumber,
      receiverNumber,
    } = req.body as Partial<StoredInvoice>;

    if (!invoiceId || !senderNumber) {
      res.status(400).json({ error: 'Invoice ID and sender number are required' });
      return;
    }

    const db = readDb();
    const resolvedMethod = method === 'nagad' ? 'nagad' : 'bkash';
    const resolvedReceiver =
      receiverNumber ||
      (resolvedMethod === 'bkash' ? db.settings.bkashNumber : db.settings.nagadNumber);

    const idx = db.invoices.findIndex((i) => i.invoiceId === invoiceId);
    if (idx >= 0) {
      // If already paid, return immediately
      if (db.invoices[idx].status === 'paid') {
        res.json(db.invoices[idx]);
        return;
      }
      db.invoices[idx] = {
        ...db.invoices[idx],
        method: resolvedMethod,
        senderNumber: senderNumber.trim(),
        receiverNumber: resolvedReceiver,
        submittedAt: new Date().toISOString(),
        status: 'verifying',
        rejectionReason: undefined,
      };
      writeDb(db);
      res.json(db.invoices[idx]);
      return;
    }

    const created: StoredInvoice = {
      invoiceId,
      courseId: courseId || 'hsc-science-pro',
      courseTitle: courseTitle || 'উৎকর্ষ একাডেমি কোর্স',
      amount: typeof amount === 'number' ? amount : 1500,
      method: resolvedMethod,
      studentName: studentName || 'শিক্ষার্থী',
      studentPhone: senderNumber.trim(),
      studentEmail: studentEmail || '',
      senderNumber: senderNumber.trim(),
      receiverNumber: resolvedReceiver,
      createdAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      status: 'verifying',
    };
    db.invoices.unshift(created);
    db.invoices = db.invoices.slice(0, 100);
    writeDb(db);
    res.json(created);
  });

  // 6. Admin lists all invoices / verification requests
  app.get('/api/admin/invoices', (_req, res) => {
    const db = readDb();
    res.json(db.invoices);
  });

  // 7. Admin verifies payment: approve (money actually received) OR reject (money not received)
  app.post('/api/admin/invoices/:invoiceId/decision', (req, res) => {
    const { decision, transactionId, reason } = req.body as {
      decision?: 'approve' | 'reject';
      transactionId?: string;
      reason?: string;
    };

    const db = readDb();
    const idx = db.invoices.findIndex((i) => i.invoiceId === req.params.invoiceId);
    if (idx < 0) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    const inv = db.invoices[idx];
    if (decision === 'approve') {
      const trxId =
        (transactionId && transactionId.trim().toUpperCase()) || makeTrxId(inv.method);
      const receipt = {
        receiptId: makeReceiptId(),
        invoiceId: inv.invoiceId,
        transactionId: trxId,
        courseId: inv.courseId,
        courseTitle: inv.courseTitle,
        amount: inv.amount,
        method: inv.method,
        senderNumber: inv.senderNumber || inv.studentPhone || '01700-000000',
        receiverNumber: inv.receiverNumber,
        studentName: inv.studentName,
        studentEmail: inv.studentEmail,
        paidAt: new Date().toISOString(),
        paymentMode: 'auto-qr' as const,
      };
      db.invoices[idx] = {
        ...inv,
        status: 'paid',
        rejectionReason: undefined,
        receipt,
      };
    } else if (decision === 'reject') {
      db.invoices[idx] = {
        ...inv,
        status: 'rejected',
        rejectionReason:
          reason ||
          'আমাদের বিকাশ/নগদ নাম্বারে এই নাম্বার থেকে কোনো টাকা পাওয়া যায়নি। সঠিক টাকা পাঠিয়ে পুনরায় যাচাই করুন।',
      };
    } else {
      res.status(400).json({ error: 'Invalid decision' });
      return;
    }

    writeDb(db);
    res.json(db.invoices[idx]);
  });

  // 8. List all completed receipts
  app.get('/api/receipts', (_req, res) => {
    const db = readDb();
    const receipts = db.invoices
      .filter((i) => i.status === 'paid' && i.receipt)
      .map((i) => i.receipt);
    res.json(receipts);
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
