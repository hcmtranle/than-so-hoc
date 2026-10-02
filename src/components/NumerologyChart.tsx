import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { Sparkles, ArrowRight, ShieldAlert, Award, Compass, HelpCircle } from 'lucide-react';

interface NumerologyChartProps {
  report: FullNumerologyReport;
}

export const NumerologyChart: React.FC<NumerologyChartProps> = ({ report }) => {
  const { birthChart, arrows, pyramids, timeNumbers, allKarmicDebts, nameAnalysis, aliasAnalysis } = report;

  // Lập ma trận hiển thị số
  const matrixDef = [
    [3, 6, 9],
    [2, 5, 8],
    [1, 4, 7],
  ];

  return (
    <div className="space-y-8">
      {/* 1. Biểu đồ ngày sinh 3x3 & Biểu đồ Tên kết hợp */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Biểu đồ ngày sinh */}
        <div className="bg-[#1c1917] p-5 rounded-2xl border border-stone-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-amber-300 text-base flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              Biểu đồ ngày sinh (3x3)
            </h4>
            <span className="text-xs text-stone-400 font-mono">
              {report.input.day}/{report.input.month}/{report.input.year}
            </span>
          </div>

          <div className="grid grid-cols-3 grid-rows-3 gap-2 bg-[#121110] p-3 rounded-xl border border-stone-800 aspect-square max-w-[280px] mx-auto">
            {matrixDef.flat().map((num) => {
              const count = birthChart.counts[num] || 0;
              const isIsolated = birthChart.isolatedNumbers.includes(num);
              return (
                <div
                  key={num}
                  className={`flex flex-col items-center justify-center rounded-lg border transition-all text-center relative ${
                    count > 0
                      ? isIsolated
                        ? 'bg-rose-950/30 border-rose-600/70 text-rose-200 shadow-sm'
                        : 'bg-amber-950/20 border-amber-600/40 text-amber-200'
                      : 'border-stone-850 bg-stone-900/20 text-stone-600'
                  }`}
                >
                  <div className="text-lg font-bold font-mono tracking-wider">
                    {count > 0 ? String(num).repeat(count) : '-'}
                  </div>
                  <div className="text-[10px] text-stone-500">vị trí {num}</div>
                  {isIsolated && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Số bị cô lập" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-xs text-stone-400 space-y-1">
            <p>
              <span className="text-stone-300 font-medium">Trục Trí não (3-6-9):</span> Phụ trách trí nhớ, tư duy, lý tưởng.
            </p>
            <p>
              <span className="text-stone-300 font-medium">Trục Tinh thần (2-5-8):</span> Phụ trách cảm xúc, trực giác, yêu thương.
            </p>
            <p>
              <span className="text-stone-300 font-medium">Trục Thể chất (1-4-7):</span> Phụ trách hoạt động thực tiễn, óc tổ chức.
            </p>
            {birthChart.isolatedNumbers.length > 0 && (
              <p className="text-rose-400 font-medium pt-1">
                ⚠️ Có số bị cô lập (ốc đảo): {birthChart.isolatedNumbers.map((n) => `Số ${n}`).join(', ')}. Cần điền số ảo để hóa giải (xem mục bên dưới).
              </p>
            )}
          </div>
        </div>

        {/* Biểu đồ tên riêng bổ trợ */}
        <div className="bg-[#1c1917] p-5 rounded-2xl border border-stone-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h4 className="font-serif font-bold text-amber-300 text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Sóng rung tên & bổ khuyết
              </h4>
              <span className="text-xs text-stone-400 truncate max-w-[160px]">
                {nameAnalysis.normalizedFullName}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="bg-stone-900/60 p-3 rounded-xl border border-stone-800 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">Số linh hồn (nguyên âm):</span>
                  <span className="font-bold text-amber-300 font-mono text-sm">
                    {nameAnalysis.soulNumber.formatted}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">Số nhân cách (phụ âm):</span>
                  <span className="font-bold text-amber-300 font-mono text-sm">
                    {nameAnalysis.personalityNumber.formatted}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-400">Số sứ mệnh (toàn bộ tên):</span>
                  <span className="font-bold text-amber-300 font-mono text-sm">
                    {nameAnalysis.destinyNumber.formatted}
                  </span>
                </div>
              </div>

              {aliasAnalysis && (
                <div className="bg-stone-900/40 p-3 rounded-xl border border-stone-800/80 text-xs">
                  <span className="text-stone-400">Tên thường gọi ({aliasAnalysis.normalizedFullName}):</span>{' '}
                  <span className="text-amber-200">Sứ mệnh số {aliasAnalysis.destinyNumber.formatted}</span>
                </div>
              )}

              {/* Bài học nghiệp quả (số thiếu trong tên) */}
              <div className="p-3 rounded-xl bg-stone-900/40 border border-stone-800 text-xs">
                <div className="font-semibold text-stone-300 mb-1">
                  Bài học nghiệp quả (các con số thiếu trong tên):
                </div>
                {nameAnalysis.karmicLessons.length === 0 ? (
                  <span className="text-emerald-400 font-medium">Tên có đầy đủ mọi con số từ 1 đến 9!</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {nameAnalysis.karmicLessons.map((num) => (
                      <span
                        key={num}
                        className="px-2 py-0.5 rounded bg-stone-800 text-amber-300 font-mono text-[11px]"
                      >
                        Thiếu số {num}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-stone-500 italic border-t border-stone-800 pt-2">
            Nguồn: "Thay đổi cuộc sống với Nhân số học" - Phần 12 (Trang 310 - 349).
          </div>
        </div>
      </div>

      {/* 2. Danh sách Mũi tên chỉ đặc điểm (Có mặt & Trống) */}
      <div className="bg-[#1c1917] p-5 sm:p-6 rounded-2xl border border-stone-800 shadow-xl space-y-4">
        <h4 className="font-serif font-bold text-amber-300 text-base flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Các mũi tên chỉ đặc điểm (15 mũi tên theo sách)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {arrows.map((arr, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border flex flex-col justify-between space-y-2 ${
                arr.type === 'present'
                  ? 'bg-amber-950/15 border-amber-600/30'
                  : 'bg-rose-950/15 border-rose-600/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`font-bold text-sm ${
                      arr.type === 'present' ? 'text-amber-300' : 'text-rose-300'
                    }`}
                  >
                    {arr.name}
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">
                    Trang {arr.pages}
                  </span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{arr.description}</p>
              </div>

              {arr.action && (
                <div className="mt-2 pt-2 border-t border-stone-800/60 text-xs">
                  <span className="text-amber-400 font-semibold">Việc cần làm để hóa giải: </span>
                  <span className="text-stone-300">{arr.action}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Bốn Đỉnh Cao Kim Tự Tháp Cuộc Đời */}
      <div className="bg-[#1c1917] p-5 sm:p-6 rounded-2xl border border-stone-800 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
          <h4 className="font-serif font-bold text-amber-300 text-base flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Bốn đỉnh cao kim tự tháp của đời người (27 năm trưởng thành)
          </h4>
          <span className="text-xs text-stone-400">
            Công thức: Tuổi Đỉnh 1 = 36 - Số chủ đạo ({36 - (report.lifePath.finalNumber === 22 ? 4 : report.lifePath.finalNumber)} tuổi)
          </span>
        </div>

        {/* Trực quan hóa 4 đỉnh */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pyramids.map((peak) => (
            <div
              key={peak.peakNumber}
              className="bg-stone-900/60 border border-stone-800 rounded-xl p-4 flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-amber-600/50 transition-all"
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Đỉnh cao {peak.peakNumber}
                </span>
                <span className="text-xs text-stone-400 font-mono">
                  {peak.age} tuổi ({peak.targetYear})
                </span>
              </div>

              <div className="text-center py-2">
                <div className="text-3xl font-extrabold text-amber-200 font-serif">
                  Số {peak.formatted}
                </div>
                <div className="text-[11px] text-stone-400 mt-1">
                  Thử thách đi kèm: <span className="text-rose-400 font-mono font-bold">Số {peak.challengeValue}</span>
                </div>
              </div>

              <p className="text-xs text-stone-300 leading-relaxed line-clamp-4">
                {peak.meaning}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
