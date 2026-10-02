import React from 'react';
import { DualBirthHarmonizationReport } from '../utils/dualBirthHarmonization';
import {
  Calendar,
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Scale,
  Brain,
  Zap,
} from 'lucide-react';

interface DualBirthAnalysisProps {
  report: DualBirthHarmonizationReport;
  theme: 'dark' | 'light';
  onShare?: () => void;
}

export const DualBirthAnalysis: React.FC<DualBirthAnalysisProps> = ({
  report,
  theme,
  onShare,
}) => {
  const { hasDualBirth, realBirth, docBirth, realNumerology, docNumerology, harmonyAnalysis } =
    report;

  if (!hasDualBirth || !docBirth || !docNumerology) {
    return (
      <div
        className={`p-6 rounded-2xl border text-center space-y-3 ${
          theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
        }`}
      >
        <Calendar className="w-8 h-8 text-amber-500 mx-auto" />
        <h3 className="font-serif font-bold text-lg text-amber-200">
          Chế độ 1 ngày sinh đồng nhất
        </h3>
        <p className="text-xs text-stone-400 max-w-md mx-auto">
          Bạn chưa kích hoạt tùy chọn 2 ngày sinh khác nhau. Toàn bộ trường năng lượng sinh học và
          hành chính xã hội của bạn vận hành thống nhất theo một ngày sinh duy nhất.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Header Banner Phân Tích Dung Hòa 2 Ngày Sinh */}
      <div
        className={`p-6 rounded-2xl border shadow-xl relative overflow-hidden ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-amber-950/40 via-[#1c1917] to-stone-900 border-amber-800/40'
            : 'bg-gradient-to-r from-amber-50 via-white to-amber-100/60 border-amber-200'
        }`}
      >
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500 font-mono">
            <Scale className="w-4 h-4 text-amber-500" />
            <span>Thuật toán AI dung hòa hai ngày sinh</span>
            <span aria-hidden="true">•</span>
            <span>Thực tế & giấy tờ</span>
          </div>

          <h3
            className={`font-serif font-bold text-xl sm:text-2xl ${
              theme === 'dark' ? 'text-amber-200' : 'text-amber-950'
            }`}
          >
            Giải mã năng lượng giao thoa: Ngày thực sinh & ngày giấy tờ
          </h3>

          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-4xl ${
              theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
            }`}
          >
            Khi ngày sinh trên giấy tờ khác ngày sinh thực tế, bạn đồng thời tiếp nhận hai trường rung động:
            <strong> Bản thể sinh học (70%)</strong> quyết định tư chất bẩm sinh, trực giác và số phận;
            và <strong> Diện mạo xã hội (30%)</strong> tác động đến công việc, hành chính, thi cử và cách ngoại giới tiếp cận bạn.
          </p>
        </div>
      </div>

      {/* 2. Bảng Đối Chiếu Song Hành 2 Ngày Sinh */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cột Trái: Ngày Sinh Thực Tế (70%) */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 relative ${
            theme === 'dark' ? 'bg-[#181615] border-amber-800/50' : 'bg-white border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-stone-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Trọng số 70% · Cốt lõi bản thể
              </span>
              <h4 className="font-serif font-bold text-base mt-1 text-amber-300">
                Ngày sinh thực tế (thực sinh)
              </h4>
            </div>
            <span className="font-mono text-xs text-stone-400">
              {realBirth.day}/{realBirth.month}/{realBirth.year}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Số chủ đạo thực sinh</span>
                <p className="text-[11px] text-stone-400">Trục năng lượng linh hồn & trực giác</p>
              </div>
              <span className="text-xl font-bold font-serif text-amber-400 px-3 py-1 bg-amber-500/10 rounded-lg border border-amber-500/30">
                Số {realNumerology.lifePath.formatted}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Số ngày sinh</span>
                <p className="text-[11px] text-stone-400">Tài năng bẩm sinh khi cất tiếng khóc</p>
              </div>
              <span className="text-lg font-bold text-stone-200 font-mono">
                Số {realNumerology.dayNumber.formatted}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Năm cá nhân sinh học</span>
                <p className="text-[11px] text-stone-400">Nhịp điệu biến chuyển tâm sinh lý</p>
              </div>
              <span className="text-lg font-bold text-emerald-400 font-mono">
                Số {realNumerology.timeNumbers.personalYearNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Cột Phải: Ngày Sinh Giấy Tờ (30%) */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 relative ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-stone-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                Trọng số 30% · Môi trường xã hội
              </span>
              <h4 className="font-serif font-bold text-base mt-1 text-sky-300">
                Ngày sinh giấy tờ (hồ sơ)
              </h4>
            </div>
            <span className="font-mono text-xs text-stone-400">
              {docBirth.day}/{docBirth.month}/{docBirth.year}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Số chủ đạo giấy tờ</span>
                <p className="text-[11px] text-stone-400">Vỏ bọc ngoại giao & sự đón nhận xã hội</p>
              </div>
              <span className="text-xl font-bold font-serif text-sky-400 px-3 py-1 bg-sky-500/10 rounded-lg border border-sky-500/30">
                Số {docNumerology.lifePath.formatted}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Số ngày sinh giấy tờ</span>
                <p className="text-[11px] text-stone-400">Phong cách thể hiện nơi công sở</p>
              </div>
              <span className="text-lg font-bold text-stone-200 font-mono">
                Số {docNumerology.dayNumber.formatted}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex justify-between items-center">
              <div>
                <span className="font-semibold text-stone-200">Năm cá nhân hành chính</span>
                <p className="text-[11px] text-stone-400">Cơ hội giấy tờ, ký kết & pháp lý</p>
              </div>
              <span className="text-lg font-bold text-sky-400 font-mono">
                Số {docNumerology.timeNumbers.personalYearNumber}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Đánh Giá Trạng Thái Dung Hòa & Điểm Hòa Hợp */}
      <div
        className={`p-6 rounded-2xl border shadow-lg space-y-4 ${
          theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-stone-800">
          <div>
            <span className="text-xs text-stone-400 font-medium">Trạng thái tương quan:</span>
            <div className="text-lg font-bold text-amber-300 font-serif flex items-center gap-2 mt-0.5">
              <span>{harmonyAnalysis.energyDynamic}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[11px] text-stone-400">Mức độ tương thích</span>
              <div className="text-xl font-bold font-mono text-emerald-400">
                {harmonyAnalysis.harmonyScore}%
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Diễn giải chi tiết */}
        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
          {harmonyAnalysis.dualPersonaDescription}
        </p>

        {/* Các con số bù đắp (Bridging Numbers) */}
        {harmonyAnalysis.bridgingNumbers.length > 0 && (
          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-300">
                Các con số được ngày giấy tờ bổ khuyết (Số ảo xã hội hóa):
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                {harmonyAnalysis.bridgingNumbers.map((n) => (
                  <span
                    key={n}
                    className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold rounded text-xs"
                  >
                    Số {n}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-stone-400 mt-1">
                Những số này lấp đầy các thế trống trong biểu đồ ngày sinh thực tế, giúp bạn dễ dàng
                hoàn thiện kỹ năng thông qua môi trường làm việc thực tế.
              </p>
            </div>
          </div>
        )}

        {/* Nhịp điệu thời gian kép */}
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 text-xs flex items-start gap-2.5">
          <TrendingUp className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-300">
              Dự báo vận trình kép trong năm hiện tại:
            </span>
            <p className="text-[11px] text-stone-300 mt-1 leading-relaxed">
              {harmonyAnalysis.timeRhythmComparison.explanation}
            </p>
          </div>
        </div>

        {/* Lời khuyên hành động */}
        <div className="space-y-2 pt-2">
          <h5 className="text-xs font-bold text-stone-300 uppercase tracking-wider">
            Chiến lược dung hòa & tối ưu năng lượng:
          </h5>
          <div className="space-y-2">
            {harmonyAnalysis.actionAdvice.map((adv, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-stone-900/40 border border-stone-800 text-xs text-stone-300 leading-relaxed flex items-start gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                  {idx + 1}
                </span>
                <span>{adv}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
