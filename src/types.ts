export type PaymentMethod = 'bkash' | 'nagad';

export type CourseCategory = 'all' | 'hsc-admission' | 'bcs-job' | 'tech-skill';

export type AppView = 'shop' | 'checkout' | 'pay-qr' | 'receipt' | 'live-demo' | 'profile' | 'admin';

export interface GatewaySettings {
  bkashNumber: string;
  nagadNumber: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CourseCategory, 'all'>;
  categoryLabel: string;
  instructor: string;
  instructorRole: string;
  duration: string;
  liveClasses: number;
  studentsCount: number;
  price: number;
  originalPrice: number;
  imageUrl?: string;
  customIllustration?: 'engineering-blueprint';
  highlights: string[];
}

export interface Mentor {
  id: string;
  name: string;
  role: string;
  institution: string;
  experience: string;
  specialty: string;
  initials: string;
  accentBg: string;
}

export interface Testimonial {
  id: string;
  studentName: string;
  batch: string;
  outcome: string;
  quote: string;
}

export interface PaymentInvoice {
  invoiceId: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  method: PaymentMethod;
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  senderNumber?: string;
  receiverNumber: string;
  createdAt: string;
  submittedAt?: string;
  status: 'pending' | 'verifying' | 'paid' | 'rejected';
  rejectionReason?: string;
  receipt?: PaymentReceipt;
}

export interface PaymentReceipt {
  receiptId: string;
  invoiceId: string;
  transactionId: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  method: PaymentMethod;
  senderNumber: string;
  receiverNumber: string;
  studentName: string;
  studentEmail: string;
  paidAt: string;
  paymentMode: 'auto-qr' | 'manual-trx';
}

export interface LiveDemoLesson {
  id: string;
  courseId: string;
  title: string;
  instructor: string;
  duration: string;
  topic: string;
  chapterSummary: string;
  keyPoints: string[];
}
