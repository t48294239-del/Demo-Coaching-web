import { Course, LiveDemoLesson, Mentor, PaymentMethod, Testimonial } from '../types';

export const GATEWAY_ACCOUNTS: Record<
  PaymentMethod,
  {
    nameBn: string;
    nameEn: string;
    number: string;
    accountType: string;
    accentHex: string;
    softBgClass: string;
    borderClass: string;
    textClass: string;
    buttonClass: string;
  }
> = {
  bkash: {
    nameBn: 'বিকাশ',
    nameEn: 'bKash',
    number: '01788-004422',
    accountType: 'পার্সোনাল / সেন্ড মানি',
    accentHex: '#E2136E',
    softBgClass: 'bg-pink-50/90',
    borderClass: 'border-pink-200',
    textClass: 'text-[#E2136E]',
    buttonClass: 'bg-[#E2136E] hover:bg-[#c80f60] text-white',
  },
  nagad: {
    nameBn: 'নগদ',
    nameEn: 'Nagad',
    number: '01877-005533',
    accountType: 'পার্সোনাল / সেন্ড মানি',
    accentHex: '#F15A24',
    softBgClass: 'bg-orange-50/90',
    borderClass: 'border-orange-200',
    textClass: 'text-[#F15A24]',
    buttonClass: 'bg-[#F15A24] hover:bg-[#d94d1b] text-white',
  },
};

export const HERO_IMAGE = '/src/assets/images/hero_coaching_academy_1797577412534.jpg';

export const COURSES: Course[] = [
  {
    id: 'hsc-science-pro',
    title: 'এইচএসসি বিজ্ঞান ও এডমিশন কমপ্লিট ব্যাচ',
    subtitle: 'পদার্থ, রসায়ন ও উচ্চতর গণিতের বেসিক থেকে এডমিশন স্ট্যান্ডার্ড সমাধান',
    category: 'hsc-admission',
    categoryLabel: 'এইচএসসি ও ভর্তি',
    instructor: 'ড. তানভীর আহমেদ',
    instructorRole: 'বুয়েট মেকানিক্যাল অ্যালামনাই',
    duration: '৬ মাস',
    liveClasses: 120,
    studentsCount: 4280,
    price: 1500,
    originalPrice: 3000,
    imageUrl: '/src/assets/images/course_hsc_science_1797577409671.jpg',
    highlights: [
      'সাপ্তাহিক লাইভ সলভ ক্লাস ও মডেল টেস্ট',
      'অধ্যায়ভিত্তিক লেকচার শিট ও প্রশ্নব্যাংক পিডিএফ',
      '২৪/৭ মেন্টর ডাউট সলভ সাপোর্ট',
    ],
  },
  {
    id: 'medical-biology-master',
    title: 'মেডিকেল ও ডেন্টাল ভর্তি প্রস্তুতি মাস্টারকোর্স',
    subtitle: 'জীববিজ্ঞান, রসায়ন ও সাধারণ জ্ঞানের টার্গেটেড এমসিকিউ প্র্যাকটিস',
    category: 'hsc-admission',
    categoryLabel: 'এইচএসসি ও ভর্তি',
    instructor: 'ডা. ফারহানা ইয়াসমিন',
    instructorRole: 'ঢাকা মেডিকেল কলেজ',
    duration: '৫ মাস',
    liveClasses: 95,
    studentsCount: 3650,
    price: 1850,
    originalPrice: 3500,
    imageUrl: '/src/assets/images/course_medical_admission_1797577415416.jpg',
    highlights: [
      'মূল বইয়ের লাইন-বাই-লাইন হাইলাইট নোট',
      'ডেইলি ৫০ মার্কের র‍্যাংকিং এক্সাম',
      'নেগেটিভ মার্কিং কমানোর বিশেষ কৌশল',
    ],
  },
  {
    id: 'bcs-cadre-foundation',
    title: '৪৭তম বিসিএস প্রিলি ও লিখিত ফাউন্ডেশন',
    subtitle: 'বাংলা, ইংরেজি, বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলির পূর্ণাঙ্গ প্রস্তুতি',
    category: 'bcs-job',
    categoryLabel: 'বিসিএস ও জব',
    instructor: 'মাহমুদুল হাসান রনি',
    instructorRole: 'বিসিএস প্রশাসন ক্যাডার',
    duration: '৮ মাস',
    liveClasses: 140,
    studentsCount: 5120,
    price: 2200,
    originalPrice: 4200,
    imageUrl: '/src/assets/images/course_bcs_prep_1797577413323.jpg',
    highlights: [
      'সাম্প্রতিক তথ্য ও বিশ্লেষণমূলক আপডেট শিট',
      'লিখিত পরীক্ষার খাতা মূল্যায়ন ও ফিডব্যাক',
      '২০টি পূর্ণাঙ্গ ২০০ নম্বরের মডেল টেস্ট',
    ],
  },
  {
    id: 'fullstack-web-bootcamp',
    title: 'ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট ও প্রোজেক্ট বুটক্যাম্প',
    subtitle: 'React, TypeScript, Node.js ও রিয়েল-ওয়ার্ল্ড ক্লায়েন্ট প্রজেক্ট গাইডলাইন',
    category: 'tech-skill',
    categoryLabel: 'প্রোগ্রামিং ও স্কিল',
    instructor: 'রাফিউল করিম',
    instructorRole: 'সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার',
    duration: '৪ মাস',
    liveClasses: 80,
    studentsCount: 2890,
    price: 2500,
    originalPrice: 5000,
    imageUrl: '/src/assets/images/course_fullstack_dev_1797577413329.jpg',
    highlights: [
      '১০টি লাইভ প্রোডাকশন পোর্টফোলিও প্রজেক্ট',
      'কোড রিভিউ ও গিটহাব প্রোফাইল অপটিমাইজেশন',
      'জব প্লেসমেন্ট ও ইন্টারভিউ প্রিপারেশন',
    ],
  },
  {
    id: 'ielts-band8-strategy',
    title: 'IELTS Band 8.0 ইনটেনসিভ ও স্পোকেন ইংলিশ',
    subtitle: 'রিডিং, রাইটিং, লিসেনিং ও স্পিকিং মক টেস্টসহ কমপ্লিট স্কোর বুস্টার',
    category: 'tech-skill',
    categoryLabel: 'প্রোগ্রামিং ও স্কিল',
    instructor: 'সাদিয়া আফরিন',
    instructorRole: 'IELTS 8.5 স্কোরার ও ট্রেইনার',
    duration: '৩ মাস',
    liveClasses: 60,
    studentsCount: 1940,
    price: 1250,
    originalPrice: 2500,
    imageUrl: '/src/assets/images/course_ielts_english_1797577415385.jpg',
    highlights: [
      '১-অন-১ স্পিকিং ইন্টারভিউ প্র্যাকটিস সেশন',
      'রাইটিং টাস্ক ১ ও ২ এর স্ট্রাকচার্ড টেমপ্লেট',
      'সাপ্তাহিক ফুল লেন্থ অডিও লিসেনিং টেস্ট',
    ],
  },
  {
    id: 'buet-engineering-math',
    title: 'ইঞ্জিনিয়ারিং ভর্তি — উচ্চতর গণিত ও মেকানিক্স',
    subtitle: 'বুয়েট, কুয়েট, রুয়েট ও চুয়েট ভর্তি পরীক্ষার জটিল গাণিতিক সমস্যার শর্টকাট',
    category: 'hsc-admission',
    categoryLabel: 'এইচএসসি ও ভর্তি',
    instructor: 'ইঞ্জি. নাফিস ইকবাল',
    instructorRole: 'বুয়েট সিভিল অ্যালামনাই',
    duration: '৪ মাস',
    liveClasses: 76,
    studentsCount: 2410,
    customIllustration: 'engineering-blueprint',
    price: 1650,
    originalPrice: 3200,
    highlights: [
      'ক্যালকুলাস ও ভেক্টরের ভিজ্যুয়াল ডায়াগ্রাম সমাধান',
      'লিখিত ভর্তি পরীক্ষার টাইম-ম্যানেজমেন্ট ড্রিল',
      'বিগত ১৫ বছরের ইঞ্জিনিয়ারিং প্রশ্ন বিশ্লেষণ',
    ],
  },
];

export const MENTORS: Mentor[] = [
  {
    id: 'm1',
    name: 'ড. তানভীর আহমেদ',
    role: 'লিড ফিজিক্স ও ম্যাথ মেন্টর',
    institution: 'বুয়েট অ্যালামনাই · ৯ বছরের অভিজ্ঞতা',
    experience: '১২,০০০+ শিক্ষার্থী মেন্টর করেছেন',
    specialty: 'ভর্তি ও অলিম্পিয়াড কনসেপ্ট বিল্ডিং',
    initials: 'তাআ',
    accentBg: 'bg-emerald-700 text-white',
  },
  {
    id: 'm2',
    name: 'ডা. ফারহানা ইয়াসমিন',
    role: 'মেডিকেল বায়োলজি কো-অর্ডিনেটর',
    institution: 'ঢাকা মেডিকেল কলেজ · ৭ বছরের অভিজ্ঞতা',
    experience: '১,৪০০+ মেডিকেল চান্সপ্রাপ্ত শিক্ষার্থী',
    specialty: 'হাই-ইয়েল্ড এনসিটিবি টেক্সট অ্যানালাইসিস',
    initials: 'ফাই',
    accentBg: 'bg-slate-800 text-white',
  },
  {
    id: 'm3',
    name: 'রাফিউল করিম',
    role: 'সিনিয়র টেক ও ক্যারিয়ার মেন্টর',
    institution: 'সফটওয়্যার আর্কিটেক্ট · ৮ বছরের অভিজ্ঞতা',
    experience: '৮৫০+ শিক্ষার্থী ইন্ডাস্ট্রিতে প্লেসড',
    specialty: 'রিয়েল-ওয়ার্ল্ড ফুল-স্ট্যাক ইঞ্জিনিয়ারিং',
    initials: 'রাক',
    accentBg: 'bg-emerald-900 text-white',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    studentName: 'আরিফুল ইসলাম',
    batch: 'ইঞ্জিনিয়ারিং ব্যাচ ২০২৫ · মেধাক্রম ৩৮ (বুয়েট)',
    outcome: 'পদার্থবিজ্ঞানে ৬০/৬০ নম্বর অর্জন',
    quote:
      'প্রতিটি অধ্যায়ের ভিজ্যুয়াল ক্লাস আর লাইভ এক্সাম আমার ভয় দূর করেছে। বিকাশ অটো পেমেন্ট করে সাথে সাথেই রশিদ ও কোর্স অ্যাক্সেস পেয়েছিলাম।',
  },
  {
    id: 't2',
    studentName: 'নুসরাত জাহান মিম',
    batch: 'মেডিকেল মাস্টারব্যাচ · ঢাকা মেডিকেল কলেজ',
    outcome: 'জাতীয় মেধাতালিকায় ১১২তম স্থান',
    quote:
      'লাইন-বাই-লাইন নোট এবং নেগেটিভ মার্কিং কমানোর টেকনিকগুলো পরীক্ষায় দারুণ কাজে দিয়েছে। ডিজিটাল রশিদ সিস্টেমটিও খুব পরিপাটি।',
  },
  {
    id: 't3',
    studentName: 'তৌসিফ রহমান',
    batch: 'ফুল-স্ট্যাক বুটক্যাম্প · জুনিয়র ডেভেলপার',
    outcome: 'কোর্স শেষের ৬ সপ্তাহেই চাকরি লাভ',
    quote:
      'নগদ QR দিয়ে পেমেন্ট করার ২ সেকেন্ডের মধ্যেই অটো ভেরিফিকেশন হয়ে রশিদ ডাউনলোড করতে পেরেছি। মেন্টরদের গাইডলাইন ছিল অসাধারণ।',
  },
];

export const LIVE_DEMO_LESSONS: LiveDemoLesson[] = [
  {
    id: 'demo-physics-optics',
    courseId: 'hsc-science-pro',
    title: 'আলো ও প্রিজমের প্রতিসরণ — ভিজ্যুয়াল এডমিশন ক্লাস',
    instructor: 'ড. তানভীর আহমেদ',
    duration: '১৮ মিনিট ডেমো',
    topic: 'পদার্থবিজ্ঞান ২য় পত্র · জ্যামিতিক আলোকবিজ্ঞান',
    chapterSummary:
      'প্রিজমের ন্যূনতম বিচ্যুতি কোণ ও আলোর বিচ্ছুরণ কীভাবে ৩টি শর্টকাট সূত্র দিয়ে ১৫ সেকেন্ডে ভর্তি পরীক্ষায় সমাধান করা যায় তার লাইভ ডেমো।',
    keyPoints: [
      'স্নেলের সূত্র ও পূর্ণ অভ্যন্তরীণ প্রতিফলনের শর্তাবলি',
      'বুয়েট ও ঢাকা বিশ্ববিদ্যালয়ের বিগত ৫ বছরের প্রশ্ন সমাধান',
      'ভুল এড়ানোর গ্রাফিক্যাল টেকনিক',
    ],
  },
  {
    id: 'demo-medical-cardio',
    courseId: 'medical-biology-master',
    title: 'মানব হৃৎপিণ্ড ও রক্ত সংবহন — এনসিটিবি লাইন অ্যানালাইসিস',
    instructor: 'ডা. ফারহানা ইয়াসমিন',
    duration: '১৫ মিনিট ডেমো',
    topic: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪',
    chapterSummary:
      'মেডিকেল ভর্তি পরীক্ষায় যেসব সংখ্যা ও কপাটিকা থেকে প্রতি বছর প্রশ্ন আসে, সেগুলো ছক ও ভিজ্যুয়াল ডায়াগ্রামে মনে রাখার সহজ পদ্ধতি।',
    keyPoints: [
      'কার্ডিয়াক চক্রের ০.৮ সেকেন্ডের ধাপসমূহ',
      'এসএ নোড ও এভি নোডের উদ্দীপনা পরিবহন পথ',
      'হাই-ইয়েল্ড এমসিকিউ কুইজ অনুশীলন',
    ],
  },
  {
    id: 'demo-fullstack-react',
    courseId: 'fullstack-web-bootcamp',
    title: 'রিয়েল-টাইম React স্টেট ও TypeScript আর্কিটেকচার',
    instructor: 'রাফিউল করিম',
    duration: '২২ মিনিট ডেমো',
    topic: 'মডার্ন ফ্রন্টএন্ড ইঞ্জিনিয়ারিং · মডিউল ২',
    chapterSummary:
      'কিভাবে প্রোডাকশন মানের টাইপ-সেফ ইউজার ইন্টারফেস ও এপিআই কানেক্টিভিটি তৈরি করতে হয় তার লাইভ কোডিং সেশন।',
    keyPoints: [
      'কম্পোনেন্ট ডিজাইন প্যাটার্ন ও কাস্টম হুক',
      'ফর্ম ভ্যালিডেশন ও অপটিমিস্টিক UI আপডেট',
      'ক্লায়েন্ট প্রোজেক্ট ডিপ্লয়মেন্ট চেকলিস্ট',
    ],
  },
];
