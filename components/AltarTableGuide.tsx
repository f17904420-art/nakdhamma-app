'use client';

import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Info, Layers, Compass } from 'lucide-react';

type AltarSetKey = 'all' | '4' | '5' | '7' | '9';

interface TableCell {
  id: string;
  label: string;
  items: string;
  tier: 1 | 2 | 3 | 4 | 5;
  colStart: number;
  colSpan: number;
  row: number;
}

interface AltarSetSpec {
  key: '4' | '5' | '7' | '9';
  name: string;
  badge: string;
  tablesCount: string;
  incense: string;
  candles: string;
  vases: string;
  phums: string;
  usage: string;
  highlight?: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeBg: string;
  cols: number;
  rows: number;
  layout: TableCell[];
  stepByStep: string[];
}

const ALTAR_SETS: AltarSetSpec[] = [
  {
    key: '4',
    name: 'โต๊ะหมู่ ๔',
    badge: 'ม้า ๔ ตัว • ชุดเล็ก',
    tablesCount: '๔ ตัว (+ โต๊ะฐาน ๑ ตัว)',
    incense: '๑ ใบ (ปักธูป ๓ ดอก)',
    candles: '๑ คู่ (๒ เล่ม)',
    vases: '๑ คู่ (๒ ใบ)',
    phums: '๒ พาน',
    usage: 'เหมาะสำหรับห้องพระพื้นที่จำกัด บ้านพักอาศัยขนาดเล็ก หรือพิธีเรียบง่าย',
    accentBg: 'bg-amber-50/80',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-900',
    badgeBg: 'bg-amber-500 text-white',
    cols: 3,
    rows: 3,
    layout: [
      { id: '๑', label: 'ม้า ๑ (สูงสุด)', items: 'พระพุทธรูปองค์ประธาน', tier: 1, colStart: 2, colSpan: 1, row: 1 },
      { id: '๒', label: 'ม้า ๒ (ซ้าย)', items: 'แจกัน ๑ • พานพุ่ม ๑', tier: 2, colStart: 1, colSpan: 1, row: 2 },
      { id: '๓', label: 'ม้า ๓ (ขวา)', items: 'พานพุ่ม ๑ • แจกัน ๑', tier: 2, colStart: 3, colSpan: 1, row: 2 },
      { id: '๔', label: 'ม้า ๔ (หน้าสุด)', items: 'เชิงเทียน ๑ คู่ • กระถางธูป ๑', tier: 3, colStart: 2, colSpan: 1, row: 3 },
    ],
    stepByStep: [
      'วางม้าตัวที่ ๑ (สูงสุด) ตรงกลางด้านหลัง ประดิษฐานพระพุทธรูปหันพระพักตร์ไปทิศตะวันออกหรือทิศเหนือ',
      'วางม้าตัวที่ ๒ และ ๓ ลดหลั่นซ้าย–ขวา ตั้งแจกันดอกไม้ ๑ คู่ และพานพุ่ม ๒ พานให้สมดุล',
      'วางม้าตัวที่ ๔ ด้านหน้าตรงกลาง (ต่ำสุด) ตั้งกระถางธูปตรงกลาง ขนาบด้วยเชิงเทียนซ้าย–ขวา ๑ คู่',
    ],
  },
  {
    key: '5',
    name: 'โต๊ะหมู่ ๕',
    badge: 'ม้า ๕ ตัว • นิยมที่สุด',
    tablesCount: '๕ ตัว (+ โต๊ะฐาน ๑ ตัว)',
    incense: '๑ ใบ (ปักธูป ๓ ดอก)',
    candles: '๒ คู่ (๔ เล่ม)',
    vases: '๒ คู่ (๔ ใบ)',
    phums: '๕ พาน',
    usage: 'นิยมใช้มากที่สุดในบ้านเรือน ห้องพระ สำนักงาน โรงเรียน และงานพิธีบุญทั่วไป',
    highlight: 'ออกสอบสนามหลวงบ่อยที่สุด',
    accentBg: 'bg-emerald-50/80',
    accentBorder: 'border-emerald-400',
    accentText: 'text-emerald-900',
    badgeBg: 'bg-emerald-600 text-white',
    cols: 3,
    rows: 3,
    layout: [
      { id: '๑', label: 'ม้า ๑ (สูงสุด)', items: 'พระพุทธรูปองค์ประธาน', tier: 1, colStart: 2, colSpan: 1, row: 1 },
      { id: '๒', label: 'ม้า ๒ (หลังซ้าย)', items: 'แจกัน • เชิงเทียน • พานพุ่ม', tier: 2, colStart: 1, colSpan: 1, row: 2 },
      { id: '๓', label: 'ม้า ๓ (หลังขวา)', items: 'พานพุ่ม • เชิงเทียน • แจกัน', tier: 2, colStart: 3, colSpan: 1, row: 2 },
      { id: '๔', label: 'ม้า ๔ (หน้าซ้าย)', items: 'แจกัน • พานพุ่ม • เชิงเทียน', tier: 3, colStart: 1, colSpan: 1, row: 3 },
      { id: '๕', label: 'ม้า ๕ (หน้าขวา)', items: 'เชิงเทียน • พานพุ่ม • แจกัน', tier: 3, colStart: 3, colSpan: 1, row: 3 },
    ],
    stepByStep: [
      'ตั้งม้าตัวที่ ๑ (สูงสุด) ตรงกลางหลัง สำหรับประดิษฐานพระพุทธรูปองค์ประธาน',
      'ตั้งม้าตัวที่ ๒ และ ๓ ขนาบซ้าย–ขวาชั้นรอง วางแจกันคู่ที่ ๑, เชิงเทียนคู่ที่ ๑ และพานพุ่ม',
      'ตั้งม้าตัวที่ ๔ และ ๕ ด้านหน้าซ้าย–ขวา วางแจกันคู่ที่ ๒, เชิงเทียนคู่ที่ ๒ และพานพุ่ม',
      'ตั้งกระถางธูป ๑ ใบ ไว้ตรงกลางด้านหน้าสุด พร้อมพานพุ่มคู่หน้าให้ดูสมมาตรงดงาม',
    ],
  },
  {
    key: '7',
    name: 'โต๊ะหมู่ ๗',
    badge: 'ม้า ๗ ตัว • ขนาดกลาง',
    tablesCount: '๗ ตัว (+ โต๊ะฐาน ๑ ตัว)',
    incense: '๑ ใบ (ปักธูป ๓ ดอก)',
    candles: '๓–๔ คู่ (๖–๘ เล่ม)',
    vases: '๒ คู่ (๔ ใบ)',
    phums: '๕ พาน',
    usage: 'เหมาะกับพิธีการขนาดกลาง ห้องประชุม สถานศึกษา และงานทำบุญสำคัญ',
    accentBg: 'bg-sky-50/80',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-900',
    badgeBg: 'bg-sky-600 text-white',
    cols: 5,
    rows: 3,
    layout: [
      { id: '๑', label: 'ม้า ๑ (สูงสุด)', items: 'พระพุทธรูป', tier: 1, colStart: 3, colSpan: 1, row: 1 },
      { id: '๒', label: 'ม้า ๒ (รองซ้าย)', items: 'แจกัน • เทียน • พุ่ม', tier: 2, colStart: 2, colSpan: 1, row: 2 },
      { id: '๓', label: 'ม้า ๓ (รองขวา)', items: 'พุ่ม • เทียน • แจกัน', tier: 2, colStart: 4, colSpan: 1, row: 2 },
      { id: '๔', label: 'ม้า ๔ (ปีกซ้าย)', items: 'แจกัน • เทียน • พุ่ม', tier: 3, colStart: 1, colSpan: 1, row: 2 },
      { id: '๕', label: 'ม้า ๕ (ปีกขวา)', items: 'พุ่ม • เทียน • แจกัน', tier: 3, colStart: 5, colSpan: 1, row: 2 },
      { id: '๖', label: 'ม้า ๖ (หน้าซ้าย)', items: 'เชิงเทียน • พานพุ่ม', tier: 4, colStart: 2, colSpan: 1, row: 3 },
      { id: '๗', label: 'ม้า ๗ (หน้าขวา)', items: 'เชิงเทียน', tier: 4, colStart: 4, colSpan: 1, row: 3 },
    ],
    stepByStep: [
      'วางม้าตัวที่ ๑ สูงสุดตรงกลางหลัง ประดิษฐานพระพุทธรูปองค์ประธาน',
      'วางม้าตัวที่ ๒–๓ ขนาบด้านใน และม้าตัวที่ ๔–๕ ขนาบปีกซ้าย–ขวา ลดหลั่นความสูงลงมา',
      'วางม้าตัวที่ ๖–๗ ด้านหน้าซ้าย–ขวา สำหรับตั้งเชิงเทียนชุดหน้าและพานพุ่ม',
      'วางกระถางธูป ๑ ใบ ตรงกลางด้านหน้าสุด ไม่ให้เครื่องบูชาชิ้นใดบังหรือสูงกว่าองค์พระ',
    ],
  },
  {
    key: '9',
    name: 'โต๊ะหมู่ ๙',
    badge: 'ม้า ๙ ตัว • ชุดใหญ่',
    tablesCount: '๙ ตัว (+ โต๊ะฐาน ๑ ตัว)',
    incense: '๑ ใบ (ปักธูป ๓ ดอก)',
    candles: '๕–๖ คู่ (๑๐–๑๒ เล่ม)',
    vases: '๓ คู่ (๖ ใบ)',
    phums: '๗ พาน',
    usage: 'ชุดใหญ่สมเกียรติ สำหรับงานรัฐพิธี งานพระราชพิธี งานมงคลใหญ่ และพระอุโบสถ',
    accentBg: 'bg-purple-50/80',
    accentBorder: 'border-purple-300',
    accentText: 'text-purple-900',
    badgeBg: 'bg-purple-600 text-white',
    cols: 5,
    rows: 4,
    layout: [
      { id: '๑', label: 'ม้า ๑ (สูงสุด)', items: 'พระพุทธรูป', tier: 1, colStart: 3, colSpan: 1, row: 1 },
      { id: '๒', label: 'ม้า ๒ (ชั้น ๒ ซ้าย)', items: 'แจกัน • เทียน • พุ่ม', tier: 2, colStart: 2, colSpan: 1, row: 2 },
      { id: '๓', label: 'ม้า ๓ (ชั้น ๒ ขวา)', items: 'พุ่ม • เทียน • แจกัน', tier: 2, colStart: 4, colSpan: 1, row: 2 },
      { id: '๔', label: 'ม้า ๔ (ชั้น ๓ ซ้าย)', items: 'แจกัน • เทียน • พุ่ม', tier: 3, colStart: 1, colSpan: 1, row: 2 },
      { id: '๕', label: 'ม้า ๕ (ชั้น ๓ ขวา)', items: 'พุ่ม • เทียน • แจกัน', tier: 3, colStart: 5, colSpan: 1, row: 2 },
      { id: '๖', label: 'ม้า ๖ (ปีกหน้าซ้าย)', items: 'แจกัน • เทียน • พุ่ม', tier: 4, colStart: 1, colSpan: 1, row: 3 },
      { id: '๗', label: 'ม้า ๗ (ปีกหน้าขวา)', items: 'พุ่ม • เทียน • แจกัน', tier: 4, colStart: 5, colSpan: 1, row: 3 },
      { id: '๘', label: 'ม้า ๘ (หน้าซ้าย)', items: 'เชิงเทียน ๒–๓ เล่ม', tier: 5, colStart: 2, colSpan: 1, row: 4 },
      { id: '๙', label: 'ม้า ๙ (หน้าขวา)', items: 'เชิงเทียน ๒–๓ เล่ม', tier: 5, colStart: 4, colSpan: 1, row: 4 },
    ],
    stepByStep: [
      'ตั้งม้าตัวที่ ๑ สูงสุดตรงกลางหลัง ประดิษฐานพระพุทธรูปองค์ประธานอย่างสง่างาม',
      'จัดม้าตัวที่ ๒–๗ ลดหลั่นออกเป็นปีกซ้าย–ขวา ๓ คู่ วางแจกัน ๓ คู่ เชิงเทียน และพานพุ่มสมมาตรกัน',
      'จัดม้าตัวที่ ๘–๙ ด้านหน้าซ้าย–ขวา ตั้งเชิงเทียนคู่หน้าเรียงเป็นระเบียบ',
      'ตั้งกระถางธูป ๑ ใบ ตรงกลางด้านหน้าสุด และตรวจความสมดุลซ้าย–ขวาไม่ให้บดบังองค์พระ',
    ],
  },
];

const TIER_STYLES: Record<number, string> = {
  1: 'bg-gradient-to-b from-amber-400 to-amber-500 text-white border-amber-600 shadow-sm',
  2: 'bg-amber-100 text-amber-950 border-amber-300',
  3: 'bg-orange-50 text-orange-950 border-orange-200',
  4: 'bg-yellow-50 text-yellow-950 border-yellow-200',
  5: 'bg-stone-50 text-stone-800 border-stone-300',
};

export const AltarTableGuide: React.FC = () => {
  const [selectedSet, setSelectedSet] = useState<AltarSetKey>('all');

  const activeSpec = ALTAR_SETS.find((s) => s.key === selectedSet);

  return (
    <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/70 border border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-amber-200/80 pb-3">
        <span className="text-xs sm:text-sm font-bold text-amber-950 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-amber-600" />
          <span>ผังจำลองและคำอธิบายการจัดโต๊ะหมู่บูชา ๔ แบบ (คลิกเลือกดูทีละหมู่ได้)</span>
        </span>
        <span className="text-[10px] bg-amber-500 text-white px-2.5 py-0.5 rounded-full font-bold">
          มาตรฐานแม่กองธรรมสนามหลวง
        </span>
      </div>

      {/* Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSet('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            selectedSet === 'all'
              ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
              : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
          }`}
        >
          เปรียบเทียบทั้ง ๔ แบบ
        </button>
        {ALTAR_SETS.map((set) => (
          <button
            key={set.key}
            type="button"
            onClick={() => setSelectedSet(set.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedSet === set.key
                ? `${set.badgeBg} border-transparent shadow-xs`
                : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
            }`}
          >
            <span>{set.name}</span>
            {set.key === '5' && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${selectedSet === '5' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                นิยมสุด
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Mode 1: Compare all 4 sets */}
      {selectedSet === 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {ALTAR_SETS.map((set) => (
            <div
              key={set.key}
              onClick={() => setSelectedSet(set.key)}
              className={`cursor-pointer group rounded-2xl border-2 p-3.5 transition-all hover:shadow-md ${set.accentBg} ${set.accentBorder}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${set.badgeBg}`}>
                    {set.name}
                  </span>
                  <span className={`text-[11px] font-bold ${set.accentText}`}>{set.badge}</span>
                </div>
                <span className="text-[11px] font-bold text-amber-700 group-hover:underline">
                  ดูผังละเอียด →
                </span>
              </div>

              {/* Compact Top-down Visual Grid */}
              <div className="bg-white/90 rounded-xl border border-amber-200/70 p-2.5 mb-2.5">
                <div className="text-[10px] text-slate-400 font-semibold text-center mb-1.5">
                  ▲ ด้านหลัง (ผนัง / ทิศตะวันตกหรือทิศใต้)
                </div>
                <div
                  className="grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${set.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {set.layout.map((cell) => (
                    <div
                      key={cell.id}
                      style={{
                        gridColumn: `${cell.colStart} / span ${cell.colSpan}`,
                        gridRow: cell.row,
                      }}
                      className={`rounded-lg border px-1.5 py-1 text-center ${TIER_STYLES[cell.tier]}`}
                    >
                      <div className="text-[10px] font-extrabold leading-tight">ม้า {cell.id}</div>
                      <div className="text-[9px] opacity-90 leading-tight truncate">{cell.items}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 text-center">
                  <span className="inline-block bg-rose-100 border border-rose-300 text-rose-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    🔥 กระถางธูป ๑ ใบ (หน้าสุดตรงกลาง)
                  </span>
                </div>
              </div>

              {/* Specs mini pills */}
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="bg-white/80 rounded-lg px-2 py-1 border border-slate-200/70">
                  <span className="text-slate-500">เชิงเทียน:</span>{' '}
                  <strong className="text-slate-800">{set.candles}</strong>
                </div>
                <div className="bg-white/80 rounded-lg px-2 py-1 border border-slate-200/70">
                  <span className="text-slate-500">แจกัน:</span>{' '}
                  <strong className="text-slate-800">{set.vases}</strong>
                </div>
                <div className="bg-white/80 rounded-lg px-2 py-1 border border-slate-200/70">
                  <span className="text-slate-500">พานพุ่ม:</span>{' '}
                  <strong className="text-slate-800">{set.phums}</strong>
                </div>
                <div className="bg-white/80 rounded-lg px-2 py-1 border border-slate-200/70">
                  <span className="text-slate-500">กระถางธูป:</span>{' '}
                  <strong className="text-slate-800">๑ ใบ</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        activeSpec && (
          <div className={`rounded-2xl border-2 p-4 space-y-4 ${activeSpec.accentBg} ${activeSpec.accentBorder}`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-extrabold px-3 py-1 rounded-xl ${activeSpec.badgeBg}`}>
                  {activeSpec.name}
                </span>
                <span className={`text-xs font-bold ${activeSpec.accentText}`}>{activeSpec.badge}</span>
                {activeSpec.highlight && (
                  <span className="text-[11px] bg-amber-400 text-amber-950 font-bold px-2.5 py-0.5 rounded-full">
                    ★ {activeSpec.highlight}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSet('all')}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer"
              >
                ← กลับดูทั้ง ๔ แบบ
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Top-Down Floor Plan */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-amber-200 p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span>แผนผังการจัดวางตัวม้า (มุมมองจากด้านบน)</span>
                  <span className="text-[11px] text-slate-500">ตัวเลขคือลำดับความสูงจากมากไปน้อย</span>
                </div>

                <div className="text-[11px] text-slate-400 font-semibold text-center border-b border-dashed border-slate-200 pb-1">
                  ▲ ด้านหลังโต๊ะหมู่ (ประดิษฐานพระพุทธรูปสูงสุด)
                </div>

                <div
                  className="grid gap-2 py-1"
                  style={{
                    gridTemplateColumns: `repeat(${activeSpec.cols}, minmax(0, 1fr))`,
                  }}
                >
                  {activeSpec.layout.map((cell) => (
                    <div
                      key={cell.id}
                      style={{
                        gridColumn: `${cell.colStart} / span ${cell.colSpan}`,
                        gridRow: cell.row,
                      }}
                      className={`rounded-xl border-2 p-2 text-center ${TIER_STYLES[cell.tier]}`}
                    >
                      <div className="text-xs font-extrabold">{cell.label}</div>
                      <div className="text-[11px] mt-0.5 leading-snug opacity-95">{cell.items}</div>
                    </div>
                  ))}
                </div>

                <div className="pt-1 text-center border-t border-dashed border-slate-200">
                  <span className="inline-flex items-center gap-1.5 bg-rose-100 border border-rose-300 text-rose-900 text-xs font-bold px-3 py-1 rounded-full">
                    🔥 ด้านหน้าสุดตรงกลาง: กระถางธูป ๑ ใบ (ปักธูป ๓ ดอก)
                  </span>
                  <div className="text-[11px] text-slate-500 mt-1">▼ ตำแหน่งผู้กราบบูชา (หันหน้าเข้าหาโต๊ะหมู่)</div>
                </div>
              </div>

              {/* Right: Spec Table & Step-by-step */}
              <div className="lg:col-span-5 space-y-3">
                <div className="bg-white rounded-2xl border border-amber-200 p-3.5 space-y-2 shadow-2xs">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-amber-600" />
                    <span>รายการเครื่องสักการะ ({activeSpec.name})</span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-500">จำนวนตัวม้า</span>
                      <span className="font-bold text-slate-800">{activeSpec.tablesCount}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-500">กระถางธูป</span>
                      <span className="font-bold text-slate-800">{activeSpec.incense}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-500">เชิงเทียน</span>
                      <span className="font-bold text-slate-800">{activeSpec.candles}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-500">แจกันดอกไม้</span>
                      <span className="font-bold text-slate-800">{activeSpec.vases}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">พานพุ่มดอกไม้</span>
                      <span className="font-bold text-slate-800">{activeSpec.phums}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 bg-amber-50/70 rounded-lg p-2 border border-amber-100">
                    <strong>การใช้งาน:</strong> {activeSpec.usage}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-amber-200 p-3.5 space-y-2 shadow-2xs">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>ขั้นตอนการจัดวางทีละลำดับ</span>
                  </div>
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
                    {activeSpec.stepByStep.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Meaning & Lighting Order Footer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs pt-1">
        <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-start gap-2.5 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-base">🪷</div>
          <div>
            <div className="font-bold text-amber-900">ทิศการตั้งพระพุทธรูป</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              ตั้งบนม้าตัวสูงสุดตรงกลาง หันพระพักตร์ไปทาง<strong>ทิศตะวันออก</strong>หรือ<strong>ทิศเหนือ</strong> และห้ามวางเครื่องบูชาสูงกว่าองค์พระ
            </p>
          </div>
        </div>

        <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-start gap-2.5 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-base">🕯️</div>
          <div>
            <div className="font-bold text-amber-900">ความหมายเครื่องสักการะ</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              <strong>ธูป ๓ ดอก</strong> บูชาพระพุทธคุณ ๓ • <strong>เทียน ๒ เล่ม</strong> บูชาพระธรรม–พระวินัย • <strong>ดอกไม้</strong> บูชาพระสงฆ์
            </p>
          </div>
        </div>

        <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-start gap-2.5 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-base">
            <Compass className="w-4 h-4 text-amber-700" />
          </div>
          <div>
            <div className="font-bold text-amber-900">ลำดับการจุดธูปเทียนที่ถูกต้อง</div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              จุด<strong>เทียนขวาของพระพุทธรูป</strong>ก่อน ➔ จุด<strong>เทียนซ้าย</strong> ➔ จุด<strong>ธูป ๓ ดอก</strong> ➔ กราบเบญจางคประดิษฐ์ ๓ ครั้ง
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
