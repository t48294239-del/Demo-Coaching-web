import React from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  ShoppingBag,
} from 'lucide-react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { PaymentReceipt } from '../types';
import { downloadReceiptAsPng, formatBdt } from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface ReceiptViewProps {
  receipt: PaymentReceipt;
  onReturnToShop: () => void;
}

export const ReceiptView: React.FC<ReceiptViewProps> = ({ receipt, onReturnToShop }) => {
  const gateway = GATEWAY_ACCOUNTS[receipt.method];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-14 lg:px-8">
      {/* Success Confirmation Banner */}
      <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-emerald-950">
          টাকাটা পাঠানো হয়েছে! পেমেন্ট সফলভাবে সম্পন্ন
        </h1>
        <p className="mt-1.5 text-sm text-emerald-800">
          আপনার {gateway.nameBn} পেমেন্ট ({formatBdt(receipt.amount)}) স্বয়ংক্রিয়ভাবে যাচাই হয়েছে। নিচে আপনার ডিজিটাল রশিদটি সংরক্ষণ বা ডাউনলোড করে রাখুন।
        </p>
      </div>

      {/* Printable / Downloadable Official Receipt Card */}
      <Tilt3D
        idleAnimation="breath"
        maxTilt={5}
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
      >
        <div id="printable-receipt">
          {/* Receipt Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 px-6 py-6 text-white sm:px-8">
            <div>
              <p className="font-display text-lg font-bold">উৎকর্ষ একাডেমি</p>
              <p className="text-xs text-slate-300">অফিসিয়াল অটোমেটিক পেমেন্ট রশিদ</p>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>পরিশোধিত (PAID)</span>
              </span>
              <p className="mt-1.5 font-mono-num text-xs text-slate-300">
                রশিদ নং: {receipt.receiptId}
              </p>
            </div>
          </div>

          {/* Amount Summary Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-5 sm:px-8">
            <div>
              <p className="text-xs font-medium text-slate-500">মোট পাঠানো টাকা</p>
              <p className="mt-0.5 font-mono-num text-3xl font-bold text-slate-900">
                {formatBdt(receipt.amount)}
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                style={{ backgroundColor: gateway.accentHex }}
              >
                {receipt.method === 'bkash' ? 'bK' : 'Ng'}
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {gateway.nameBn} ({gateway.nameEn})
                </p>
                <p className="text-[11px] text-slate-500">
                  {receipt.paymentMode === 'auto-qr' ? 'অটো QR পেমেন্ট' : 'সরাসরি TrxID পেমেন্ট'}
                </p>
              </div>
            </div>
          </div>

          {/* Receipt Breakdown Table */}
          <div className="divide-y divide-slate-100 px-6 py-2 sm:px-8">
            {[
              { label: 'কোর্সের নাম', value: receipt.courseTitle },
              { label: 'শিক্ষার্থীর নাম', value: receipt.studentName },
              { label: 'যে নাম্বার থেকে পাঠানো হয়েছে', value: receipt.senderNumber, mono: true },
              { label: 'যে নাম্বারে পাঠানো হয়েছে', value: receipt.receiverNumber, mono: true },
              { label: 'ট্রানজেকশন আইডি (TrxID)', value: receipt.transactionId, mono: true },
              { label: 'ইনভয়েস নাম্বার', value: receipt.invoiceId, mono: true },
              {
                label: 'পেমেন্টের তারিখ ও সময়',
                value: new Date(receipt.paidAt).toLocaleString('bn-BD', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }),
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
              >
                <span className="text-xs font-medium text-slate-500">{row.label}</span>
                <span
                  className={`text-sm font-semibold text-slate-900 ${
                    row.mono ? 'font-mono-num' : ''
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Tilt3D>

      {/* Action Buttons: Download PNG, Print/PDF, Return to Shop */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Tilt3D
          asButton
          idleAnimation="breath"
          maxTilt={11}
          onClick={() => downloadReceiptAsPng(receipt)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>রশিদ ডাউনলোড করুন (PNG)</span>
        </Tilt3D>

        <Tilt3D
          asButton
          idleAnimation="none"
          maxTilt={10}
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>প্রিন্ট / PDF সেভ</span>
        </Tilt3D>

        <Tilt3D
          asButton
          idleAnimation="breath"
          idleDelayMs={500}
          maxTilt={11}
          onClick={onReturnToShop}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>শপে ফিরে যান</span>
        </Tilt3D>
      </div>
    </main>
  );
};
