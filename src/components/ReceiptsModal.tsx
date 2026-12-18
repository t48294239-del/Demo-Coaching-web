import React from 'react';
import { Download, Eye, ReceiptText, X } from 'lucide-react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { PaymentReceipt } from '../types';
import { downloadReceiptAsPng, formatBdt } from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface ReceiptsModalProps {
  isOpen: boolean;
  receipts: PaymentReceipt[];
  onClose: () => void;
  onViewReceipt: (receipt: PaymentReceipt) => void;
}

export const ReceiptsModal: React.FC<ReceiptsModalProps> = ({
  isOpen,
  receipts,
  onClose,
  onViewReceipt,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipts-modal-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 id="receipts-modal-title" className="font-display text-lg font-bold text-slate-900">
              আপনার সংরক্ষিত পেমেন্ট রশিদ তালিকা
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {receipts.length === 0 ? (
            <div className="py-12 text-center">
              <ReceiptText className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                এখনো কোনো পেমেন্ট রশিদ পাওয়া যায়নি
              </p>
              <p className="mt-1 text-xs text-slate-500">
                কোর্স শপ থেকে যেকোনো কোর্স বিকাশ বা নগদ দিয়ে পারচেজ করলেই রশিদ এখানে স্বয়ংক্রিয়ভাবে যুক্ত হবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {receipts.map((r, idx) => {
                const gateway = GATEWAY_ACCOUNTS[r.method];
                return (
                  <Tilt3D
                    key={r.receiptId}
                    idleAnimation="breath"
                    idleDelayMs={idx * 250}
                    maxTilt={6}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className="font-bold"
                          style={{ color: gateway.accentHex }}
                        >
                          {gateway.nameBn}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="font-mono-num text-slate-600">{r.transactionId}</span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="font-mono-num text-slate-500">{r.senderNumber}</span>
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                        {r.courseTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {r.studentName} · {new Date(r.paidAt).toLocaleString('bn-BD')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="font-mono-num text-base font-bold text-slate-900">
                        {formatBdt(r.amount)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onViewReceipt(r);
                            onClose();
                          }}
                          title="রশিদ দেখুন"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>দেখুন</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadReceiptAsPng(r)}
                          title="রশিদ ডাউনলোড করুন"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>ডাউনলোড</span>
                        </button>
                      </div>
                    </div>
                  </Tilt3D>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
