'use client';

import React, { useState, useMemo } from 'react';
import {
  History,
  Printer,
  Download,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Award,
  Sparkles,
  PlayCircle
} from 'lucide-react';
import { QUIZ_QUESTIONS, QuizQuestion } from '@/lib/quizData';
import { QuizCard } from '@/components/QuizCard';

const toThaiNum = (n: number | string) =>
  n.toString().replace(/\d/g, (d) => '๐๑๒๓๔๕๖๗๘๙'[Number(d)]);

const thaiToNum = (str?: string) => {
  if (!str) return 0;
  const digits: Record<string, string> = {
    '๐': '0', '๑': '1', '๒': '2', '๓': '3', '๔': '4',
    '๕': '5', '๖': '6', '๗': '7', '๘': '8', '๙': '9'
  };
  const numStr = str.replace(/[๐-๙]/g, (d) => digits[d] || d);
  return parseInt(numStr, 10) || 0;
};

interface OfficialPdfItem {
  title: string;
  year: string;
  desc: string;
  url: string;
  badge: string;
  isLocal?: boolean;
}

const OFFICIAL_TRI_PDFS: OfficialPdfItem[] = [
  {
    title: 'คลังข้อสอบและเฉลยย้อนหลัง — สำนักงานแม่กองธรรมสนามหลวง',
    year: 'รวมทุกปี',
    desc: 'ศูนย์รวมไฟล์ PDF ปัญหาและเฉลยข้อสอบนักธรรม-ธรรมศึกษา ฉบับทางการจากแม่กองธรรมสนามหลวง (news.gongtham.net)',
    url: 'https://news.gongtham.net/download-category/%e0%b8%82%e0%b9%89%e0%b8%ad%e0%b8%aa%e0%b8%ad%e0%b8%9a%e0%b9%81%e0%b8%a5%e0%b8%b0%e0%b9%80%e0%b8%89%e0%b8%a5%e0%b8%a2%e0%b8%a2%e0%b9%89%e0%b8%ad%e0%b8%99%e0%b8%ab%e0%b8%a5%e0%b8%b1%e0%b8%87/',
    badge: 'PDF ทางการ'
  },
  {
    title: 'ปัญหาและเฉลย นักธรรม-ธรรมศึกษา พ.ศ. ๒๕๖๘ (ไฟล์ตรง PDF)',
    year: '๒๕๖๘',
    desc: 'ดาวน์โหลดไฟล์ PDF ปัญหาและเฉลยฉบับสมบูรณ์ พ.ศ. ๒๕๖๘ จากเซิร์ฟเวอร์สำนักงานแม่กองธรรมสนามหลวงโดยตรง',
    url: 'https://news.gongtham.net/?gt_dl=3560',
    badge: 'ยอดนิยม ๒๕๖๘'
  },
  {
    title: 'คลังเอกสารและข้อสอบระดับ "นักธรรมชั้นตรี" (แม่กองธรรมฯ)',
    year: 'ชั้นตรี',
    desc: 'รวมเอกสารหลักสูตร แบบฟอร์มสมัครสอบ ศ.๑ และข้อสอบระดับชั้นตรีจากสำนักงานแม่กองธรรมสนามหลวง',
    url: 'https://news.gongtham.net/study-level/%e0%b8%95%e0%b8%a3%e0%b8%b5/',
    badge: 'เฉพาะชั้นตรี'
  },
  {
    title: 'หลักสูตรธรรมศึกษา-นักธรรม ชั้นตรี ฉบับปรับปรุง พ.ศ. ๒๕๕๗ (PDF)',
    year: 'หลักสูตร ๒๕๕๗',
    desc: 'ไฟล์หนังสือเรียนฉบับเต็ม ๒๖๗ หน้า เก็บไว้ในเครื่อง เปิดอ่านและสั่งพิมพ์ได้ทันที',
    url: '/curriculum/tri/1-267.pdf',
    badge: 'ไฟล์ในระบบ',
    isLocal: true
  },
  {
    title: 'คู่มือเตรียมสอบนักธรรมตรี ฉบับสมบูรณ์ ๔๙๘ หน้า (PDF)',
    year: 'ฉบับสมบูรณ์',
    desc: 'รวมแนวข้อสอบธรรมสนามหลวงย้อนหลัง ๔ วิชาหลักพร้อมเฉลยละเอียด เปิดอ่านและสั่งพิมพ์ได้ทันที',
    url: '/curriculum/tri/คู่มือเตรียมสอบนักธรรมตรี-ฉบับสมบูรณ์.pdf',
    badge: 'ไฟล์ในระบบ',
    isLocal: true
  }
];

const SUBJECT_FILTERS = ['ทั้งหมด', 'ธรรมวิภาค', 'พุทธประวัติ', 'วินัย', 'กระทู้ธรรม'] as const;
const CHOICE_LABELS = ['ก.', 'ข.', 'ค.', 'ง.'];

export const Past20YearsTriArchive: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<string>('20years');
  const [selectedSubject, setSelectedSubject] = useState<(typeof SUBJECT_FILTERS)[number]>('ทั้งหมด');
  const [viewMode, setViewMode] = useState<'paper' | 'interactive'>('paper');
  const [showAnswers, setShowAnswers] = useState<boolean>(true);

  // เฉพาะข้อสอบนักธรรมชั้นตรีเท่านั้น
  const allTriQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.grade === 'ตรี'),
    []
  );

  // รายชื่อปี พ.ศ. ที่มีในคลัง (เรียงจากใหม่ไปเก่า)
  const availableYears = useMemo(() => {
    const map = new Map<string, number>();
    allTriQuestions.forEach((q) => {
      const y = q.year || 'ไม่ระบุปี';
      map.set(y, (map.get(y) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => thaiToNum(b[0]) - thaiToNum(a[0]));
  }, [allTriQuestions]);

  // 20 ปีล่าสุด (๒๕๔๗ - ๒๕๖๖+) และ 30 ปี
  const filteredQuestions = useMemo(() => {
    return allTriQuestions
      .filter((q) => {
        const yNum = thaiToNum(q.year);
        if (selectedYear === '20years') {
          if (yNum < 2547) return false;
        } else if (selectedYear !== 'all') {
          if (q.year !== selectedYear) return false;
        }
        if (selectedSubject !== 'ทั้งหมด') {
          if (selectedSubject === 'ธรรมวิภาค') {
            return q.subject === 'ธรรมวิภาค' || q.subject === 'ธรรมะ' || q.subject === 'ธรรมวิจารณ์';
          }
          if (selectedSubject === 'วินัย') {
            return q.subject === 'วินัย' || q.subject === 'วินัยบัญญัติ' || q.subject === 'วินัยมุข';
          }
          return q.subject === selectedSubject;
        }
        return true;
      })
      .sort((a, b) => thaiToNum(b.year) - thaiToNum(a.year));
  }, [allTriQuestions, selectedYear, selectedSubject]);

  const yearDisplayLabel =
    selectedYear === '20years'
      ? 'ย้อนหลัง ๒๐ ปีล่าสุด (พ.ศ. ๒๕๔๗ - ๒๕๖๖)'
      : selectedYear === 'all'
      ? 'ทุกปีทั้งหมดในคลัง (พ.ศ. ๒๕๓๗ - ๒๕๖๖)'
      : `ประจำปี พ.ศ. ${selectedYear}`;

  const handlePrintPaper = () => {
    setViewMode('paper');
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleDownloadPrintableHtml = () => {
    const rowsHtml = filteredQuestions
      .map((q, idx) => {
        const optsHtml = q.options
          .map(
            (opt, oIdx) => `
          <div class="opt ${showAnswers && oIdx === q.correctIndex ? 'correct-opt' : ''}">
            <strong>${CHOICE_LABELS[oIdx] || `${oIdx + 1}.`}</strong> ${opt}
            ${showAnswers && oIdx === q.correctIndex ? ' <span class="badge-ans">✓ เฉลย</span>' : ''}
          </div>`
          )
          .join('');

        const ansBox = showAnswers
          ? `<div class="exp-box"><strong>เฉลย: ${CHOICE_LABELS[q.correctIndex]}</strong> — ${q.explanation} <em>(${q.reference || q.subject})</em></div>`
          : '';

        return `
        <div class="q-item">
          <div class="q-meta">ข้อที่ ${toThaiNum(idx + 1)} · วิชา${q.subject} · ปี พ.ศ. ${q.year || '-'}</div>
          <div class="q-text">${q.question}</div>
          <div class="opts">${optsHtml}</div>
          ${ansBox}
        </div>`;
      })
      .join('\n');

    const answerKeyHtml = `
      <div class="key-section">
        <h2>ตารางเฉลยคำตอบท้ายฉบับ (${yearDisplayLabel} · วิชา${selectedSubject})</h2>
        <div class="key-grid">
          ${filteredQuestions
            .map(
              (q, idx) =>
                `<div class="key-cell">ข้อ ${toThaiNum(idx + 1)}: <strong>${CHOICE_LABELS[q.correctIndex]}</strong></div>`
            )
            .join('')}
        </div>
      </div>`;

    const htmlDoc = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ข้อสอบธรรมสนามหลวง นักธรรมชั้นตรี - ${yearDisplayLabel}</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Sarabun', sans-serif; color: #111827; max-width: 820px; margin: 24px auto; padding: 0 20px; line-height: 1.6; }
    .header { text-align: center; border-bottom: 2px solid #b45309; padding-bottom: 12px; margin-bottom: 20px; }
    .header h1 { font-size: 20px; margin: 0 0 4px; color: #78350f; }
    .header p { font-size: 13px; margin: 2px 0; color: #4b5563; }
    .toolbar { text-align: right; margin-bottom: 16px; }
    .btn-print { background: #d97706; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: 'Sarabun'; }
    .q-item { border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px; margin-bottom: 14px; page-break-inside: avoid; }
    .q-meta { font-size: 11px; font-weight: bold; color: #b45309; margin-bottom: 4px; }
    .q-text { font-size: 14.5px; font-weight: 700; margin-bottom: 8px; }
    .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 13.5px; }
    .opt { padding: 4px 8px; border-radius: 6px; background: #f9fafb; }
    .correct-opt { background: #ecfdf5; border: 1px solid #10b981; }
    .badge-ans { color: #047857; font-weight: bold; font-size: 11px; }
    .exp-box { margin-top: 8px; padding: 8px 10px; background: #fffbeb; border-left: 3px solid #d97706; font-size: 12.5px; color: #374151; }
    .key-section { margin-top: 28px; page-break-before: always; }
    .key-section h2 { font-size: 16px; border-bottom: 1px solid #d1d5db; padding-bottom: 6px; }
    .key-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; font-size: 13px; margin-top: 10px; }
    .key-cell { border: 1px solid #e5e7eb; padding: 4px 8px; border-radius: 4px; text-align: center; }
    @media print { .toolbar { display: none; } body { margin: 10mm; } }
  </style>
</head>
<body>
  <div class="toolbar"><button class="btn-print" onclick="window.print()">🖨️ สั่งพิมพ์ / บันทึก PDF</button></div>
  <div class="header">
    <h1>คลังข้อสอบธรรมสนามหลวง · เฉพาะนักธรรมชั้นตรี</h1>
    <p>${yearDisplayLabel} · หมวดวิชา: ${selectedSubject} · จำนวนทั้งหมด ${toThaiNum(filteredQuestions.length)} ข้อ</p>
    <p>รวบรวมจากแนวข้อสอบจริงสำนักงานแม่กองธรรมสนามหลวง (${showAnswers ? 'ฉบับพร้อมเฉลยละเอียด' : 'ฉบับฝึกทำ - เฉลยอยู่ท้ายฉบับ'})</p>
  </div>
  ${rowsHtml}
  ${answerKeyHtml}
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const modeSlug = showAnswers ? 'with-answers' : 'exam-only';
    a.download = `nakdhamma-tri-past-exam-${selectedYear}-${modeSlug}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner (เฉพาะนักธรรมชั้นตรี) */}
      <div className="no-print bg-gradient-to-br from-emerald-700 via-teal-700 to-emerald-800 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold border border-white/25">
          <History className="w-3.5 h-3.5 text-yellow-300" />
          <span>เมนูเฉพาะนักธรรมชั้นตรี · ข้อสอบสนามหลวงย้อนหลัง ๒๐ ปี</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ข้อสอบสนามหลวงย้อนหลัง ๒๐ ปี (นักธรรมชั้นตรี)
            </h2>
            <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
              รวบรวมเฉพาะข้อสอบจริงระดับ <strong>นักธรรมชั้นตรี</strong> ครบทั้ง ๔ วิชา (ธรรมวิภาค พุทธประวัติ วินัยบัญญัติ กระทู้ธรรม) สามารถเลือกดูรายปี สลับเปิด-ปิดเฉลย สั่งพิมพ์ (Print / Save PDF) ดาวน์โหลดเอกสารสอบ และเชื่อมลิงก์ไฟล์ PDF ปัญหา-เฉลยทางการจากสำนักงานแม่กองธรรมสนามหลวง
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={handlePrintPaper}
              className="flex items-center space-x-2 bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>พิมพ์ข้อสอบ / PDF</span>
            </button>
            <button
              onClick={handleDownloadPrintableHtml}
              className="flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <Download className="w-4 h-4 text-amber-950" />
              <span>ดาวน์โหลดไฟล์สำหรับพิมพ์</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official Gongtham PDF Downloads Cards */}
      <div className="no-print bg-white border border-amber-200/90 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <h3 className="text-base sm:text-lg font-extrabold text-slate-800">
              ดาวน์โหลดไฟล์ PDF ข้อสอบตัวจริงและหลักสูตร (สำนักงานแม่กองธรรมสนามหลวง)
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            เฉพาะนักธรรมชั้นตรี & ไฟล์ทางการ
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {OFFICIAL_TRI_PDFS.map((pdf, idx) => (
            <a
              key={idx}
              href={pdf.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                    pdf.isLocal ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-500 text-white'
                  }`}>
                    {pdf.badge}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">พ.ศ. / รุ่น: {pdf.year}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-800 group-hover:text-amber-800 leading-snug">
                  {pdf.title}
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{pdf.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-amber-100 text-xs font-bold text-amber-700">
                <span className="flex items-center space-x-1">
                  <Download className="w-3.5 h-3.5" />
                  <span>{pdf.isLocal ? 'เปิดอ่าน / สั่งพิมพ์ PDF' : 'เปิดหน้าดาวน์โหลดแม่กองธรรมฯ'}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Filter & Controls Card */}
      <div className="no-print bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm space-y-4">
        {/* Year selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-extrabold text-emerald-900 flex items-center space-x-1.5">
              <History className="w-4 h-4 text-emerald-600" />
              <span>เลือกปีข้อสอบสนามหลวง (เฉพาะนักธรรมชั้นตรี):</span>
            </span>
            <span className="text-xs font-bold text-slate-500">
              พบข้อสอบในตัวกรองนี้ <strong className="text-emerald-700">{toThaiNum(filteredQuestions.length)}</strong> ข้อ
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedYear('20years')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedYear === '20years'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              ย้อนหลัง ๒๐ ปีล่าสุด (๒๕๔๗-๒๕๖๖)
            </button>
            <button
              onClick={() => setSelectedYear('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedYear === 'all'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              รวมทั้งหมด (๒๕๓๗-๒๕๖๖)
            </button>
            {availableYears.map(([yr, cnt]) => (
              <button
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1 ${
                  selectedYear === yr
                    ? 'bg-amber-500 text-white font-bold shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50'
                }`}
              >
                <span>ปี {yr}</span>
                <span className={`text-[10px] px-1.5 rounded-full ${
                  selectedYear === yr ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {toThaiNum(cnt)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Subject filter + View Mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 flex items-center mr-1">
              <Filter className="w-3.5 h-3.5 mr-1 text-amber-600" />
              วิชา:
            </span>
            {SUBJECT_FILTERS.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedSubject === sub
                    ? 'bg-amber-100 text-amber-950 border border-amber-300'
                    : 'bg-slate-50 text-slate-600 hover:bg-amber-50'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setViewMode('paper')}
                className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${
                  viewMode === 'paper' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>มุมมองกระดาษพิมพ์</span>
              </button>
              <button
                onClick={() => setViewMode('interactive')}
                className={`px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all ${
                  viewMode === 'interactive' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>ฝึกทำออนไลน์</span>
              </button>
            </div>

            {viewMode === 'paper' && (
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-1.5 ${
                  showAnswers
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {showAnswers ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                <span>{showAnswers ? 'แสดงเฉลยละเอียด' : 'ซ่อนเฉลย (สำหรับพิมพ์สอบ)'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Area: Printable Paper Mode vs Interactive Quiz Mode */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center border border-slate-200 space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600 font-bold">ไม่พบข้อสอบในวิชาและปีที่เลือก</p>
          <button
            onClick={() => {
              setSelectedYear('20years');
              setSelectedSubject('ทั้งหมด');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold"
          >
            แสดงข้อสอบย้อนหลัง ๒๐ ปีทั้งหมด
          </button>
        </div>
      ) : viewMode === 'interactive' ? (
        <QuizCard
          key={`past20-${selectedYear}-${selectedSubject}`}
          questions={filteredQuestions}
        />
      ) : (
        <div className="print-only-paper bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          {/* Paper Header */}
          <div className="text-center border-b-2 border-amber-600 pb-4 space-y-1">
            <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">
              เอกสารประกอบการติวและคลังข้อสอบธรรมสนามหลวง
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              ข้อสอบธรรมสนามหลวง · เฉพาะนักธรรมชั้นตรี
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              {yearDisplayLabel} · วิชา: {selectedSubject} · จำนวน {toThaiNum(filteredQuestions.length)} ข้อ
            </p>
          </div>

          {/* Question List */}
          <div className="space-y-5">
            {filteredQuestions.map((q: QuizQuestion, idx: number) => (
              <div
                key={q.id}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-slate-50/40 space-y-3 break-inside-avoid"
              >
                <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-bold">
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900">
                    ข้อที่ {toThaiNum(idx + 1)} · วิชา{q.subject}
                  </span>
                  <span className="text-slate-500">ข้อสอบปี พ.ศ. {q.year || '-'}</span>
                </div>

                <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  {q.options.map((opt, oIdx) => {
                    const isAns = showAnswers && oIdx === q.correctIndex;
                    return (
                      <div
                        key={oIdx}
                        className={`p-2.5 rounded-xl border flex items-start space-x-2 ${
                          isAns
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="font-extrabold shrink-0">{CHOICE_LABELS[oIdx]}</span>
                        <span className="flex-1">{opt}</span>
                        {isAns && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                      </div>
                    );
                  })}
                </div>

                {showAnswers && (
                  <div className="bg-amber-50/90 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs text-slate-700 space-y-1">
                    <div className="font-bold text-amber-950 flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>เฉลยคำตอบ: {CHOICE_LABELS[q.correctIndex]} ({q.options[q.correctIndex]})</span>
                    </div>
                    <p className="leading-relaxed">{q.explanation}</p>
                    {q.reference && (
                      <p className="text-[11px] text-slate-500 font-semibold">อ้างอิง: {q.reference}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Printable Answer Key Summary at Bottom */}
          <div className="pt-6 border-t-2 border-slate-300 space-y-3 break-before-page">
            <h4 className="text-sm font-extrabold text-slate-800 flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>ตารางเฉลยคำตอบท้ายฉบับ ({yearDisplayLabel})</span>
            </h4>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 text-xs">
              {filteredQuestions.map((q, idx) => (
                <div key={q.id} className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-center font-semibold">
                  ข้อ {toThaiNum(idx + 1)}: <strong className="text-emerald-700">{CHOICE_LABELS[q.correctIndex]}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
