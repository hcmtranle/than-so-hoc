import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import {
  Compass,
  Sparkles,
  Award,
  Layers,
  CheckCircle2,
  Calendar,
  Flame,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';

interface SummarySynthesisProps {
  numerology: FullNumerologyReport;
  tuvi: TuViChartReport;
  onOpenAiTab: () => void;
  onRequestAi: () => void;
  isAiLoading: boolean;
  theme?: 'dark' | 'light';
}

export const SummarySynthesis: React.FC<SummarySynthesisProps> = ({
  numerology,
  tuvi,
  onOpenAiTab,
  onRequestAi,
  isAiLoading,
  theme = 'dark',
}) => {
  const { lifePath, nameAnalysis, timeNumbers, pyramids, birthChart, arrows, dayNumber } = numerology;
  const { info, cungs } = tuvi;

  // Tìm cung Mệnh và cung Thân
  const menhCung = cungs.find((c) => c.isMenh);
  const thanCung = cungs.find((c) => c.isThan);

  // Phân tích tương quan Ngũ hành & Số chủ đạo
  const getElementAffinity = (lp: number, banMenh: string) => {
    // Ước lượng ngũ hành số Pythagoras
    const numberElement: { [k: number]: string } = {
      1: 'Dương Thủy (Khởi nguyên, độc lập)',
      2: 'Âm Thủy (Lắng nghe, thấu cảm)',
      3: 'Dương Mộc (Sáng tạo, bộc phát)',
      4: 'Âm Mộc / Âm Thổ (Quy củ, thực tiễn)',
      5: 'Thổ / Hỏa (Tự do, biến chuyển)',
      6: 'Âm Hỏa / Kim (Yêu thương, sáng tạo)',
      7: 'Dương Kim (Trải nghiệm, triết lý)',
      8: 'Âm Kim (Tài chính, quyền lực)',
      9: 'Dương Hỏa (Nhân đạo, lý tưởng)',
      11: 'Tâm linh bậc cao (Thủy - Hỏa tương hòa)',
      22: 'Kiến thiết bậc thầy (Thổ vững chãi)',
      33: 'Chữa lành phổ độ (Hỏa tình thương)',
    };

    const numEl = numberElement[lp] || 'Hòa hợp năng lượng';
    return {
      numEl,
      note: `Bản Mệnh Tử Vi là ${banMenh}, phối hợp với Trường năng lượng Số Chủ Đạo ${lp} (${numEl}). Sự kết hợp này mang đến khả năng vừa nắm bắt quy luật biến dịch của đất trời, vừa phát huy tối đa tiềm năng nội tại của bản thân.`,
    };
  };

  const affinity = getElementAffinity(lifePath.finalNumber, info.banMenh);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner Tổng Hợp */}
      <div
        className={`p-6 rounded-2xl border shadow-xl relative overflow-hidden ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-amber-950/30 via-[#1c1917] to-stone-900 border-amber-800/40'
            : 'bg-gradient-to-r from-amber-50 via-stone-50 to-amber-100/60 border-amber-200'
        }`}
      >
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-500/20 text-amber-500 border border-amber-500/30">
              <Layers className="w-3.5 h-3.5" />
              Tổng Hợp Đa Chiều Đông - Tây
            </div>
            <div className="text-xs font-mono text-stone-400">
              {info.canChiYear} · {info.banMenh} · Số Chủ Đạo {lifePath.formatted}
            </div>
          </div>

          <h3
            className={`font-serif font-bold text-xl sm:text-2xl ${
              theme === 'dark' ? 'text-amber-200' : 'text-amber-950'
            }`}
          >
            Bức Tranh Tổng Thể: Thần Số Học Pythagoras & Lá Số Tử Vi
          </h3>

          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-4xl ${
              theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
            }`}
          >
            Sự phối hợp tinh hoa giữa <span className="font-semibold text-amber-500">Tử Vi Đẩu Số Phương Đông</span> (định hình thiên thời, địa lợi, ngũ hành bản mệnh và các cung hạn) và <span className="font-semibold text-amber-500">Thần Số Học Phương Tây</span> (khai mở nhân hòa, cấu trúc tâm lý, bài học linh hồn và 4 đỉnh cao cuộc đời).
          </p>
        </div>
      </div>

      {/* 2. Bảng Đối Chiếu Song Hành Trọng Yếu */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cột 1: Trục Thần Số Học (Pythagoras) */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-stone-700/50">
            <h4
              className={`font-serif font-bold text-base flex items-center gap-2 ${
                theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              <Compass className="w-4 h-4 text-amber-500" />
              Trục Năng Lượng Thần Số Học (Pythagoras)
            </h4>
            <span className="text-[11px] font-mono text-stone-400">TS. David A. Phillips</span>
          </div>

          <div className="space-y-3 text-xs">
            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-amber-500">Số Chủ Đạo (Life Path):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Con đường chính và bài học lớn nhất đời người</p>
              </div>
              <span className="text-2xl font-extrabold font-serif text-amber-400 px-3 py-1 bg-amber-500/10 rounded-lg border border-amber-500/20">
                {lifePath.formatted}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-amber-500">Số Sứ Mệnh (Destiny):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Mục đích tối hậu cần hoàn thành trong kiếp sống</p>
              </div>
              <span className="text-lg font-bold font-mono text-stone-300 px-2.5 py-1 bg-stone-800/40 rounded-lg">
                {nameAnalysis.destinyNumber.formatted}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-amber-500">Số Linh Hồn (Soul Urge):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Khát vọng sâu thẳm trong tâm thức</p>
              </div>
              <span className="text-lg font-bold font-mono text-stone-300 px-2.5 py-1 bg-stone-800/40 rounded-lg">
                {nameAnalysis.soulNumber.formatted}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-amber-500">Năm Cá Nhân Hiện Tại (PYN):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Nhịp điệu biến chuyển trong chu kỳ 9 năm</p>
              </div>
              <span className="text-lg font-bold font-mono text-amber-400 px-2.5 py-1 bg-amber-500/10 rounded-lg border border-amber-500/20">
                Năm số {timeNumbers.personalYearNumber}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="font-semibold text-amber-500 mb-1">4 Đỉnh Cao Kim Tự Tháp:</div>
              <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                {pyramids.map((p) => (
                  <div
                    key={p.peakNumber}
                    className={`p-1.5 rounded-lg border ${
                      theme === 'dark' ? 'bg-stone-800/60 border-stone-700' : 'bg-white border-stone-300'
                    }`}
                  >
                    <div className="text-[10px] text-stone-400">{p.age} tuổi</div>
                    <div className="text-sm font-bold text-amber-400 font-mono">Số {p.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Cột 2: Trục Tử Vi Đẩu Số (Phương Đông) */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-3 border-stone-700/50">
            <h4
              className={`font-serif font-bold text-base flex items-center gap-2 ${
                theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              <Flame className="w-4 h-4 text-emerald-400" />
              Trục Bản Mệnh Tử Vi Đẩu Số (Phương Đông)
            </h4>
            <span className="text-[11px] font-mono text-stone-400">Lịch Âm TS. Hồ Ngọc Đức</span>
          </div>

          <div className="space-y-3 text-xs">
            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-emerald-400">Bản Mệnh (Ngũ Hành Nạp Âm):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Gốc rễ nguyên khí của đương số</p>
              </div>
              <span className="text-base font-bold text-emerald-300 font-serif px-3 py-1 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                {info.banMenh}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-emerald-400">Cục & Âm Dương:</span>
                <p className="text-[11px] text-stone-400 mt-0.5">Tương tác môi trường và thời thế</p>
              </div>
              <div className="text-right">
                <div className="font-bold text-amber-300">{info.cuc}</div>
                <div className="text-[10px] text-stone-400">{info.amDuongNamNu}</div>
              </div>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-emerald-400">Cung Mệnh đóng tại:</span>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Chính tinh:{' '}
                  {menhCung && menhCung.chinhTinh.length > 0
                    ? menhCung.chinhTinh.map((ct) => `${ct.name}${ct.dacTinh ? ` (${ct.dacTinh})` : ''}`).join(', ')
                    : 'Vô Chính Diệu'}
                </p>
              </div>
              <span className="text-sm font-bold text-stone-200 px-2.5 py-1 bg-stone-800/50 rounded-lg">
                Cung {menhCung?.cungChi || 'Mệnh'}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div>
                <span className="font-semibold text-emerald-400">Cung Thân (Hậu Vận):</span>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  An định tại cung {thanCung?.cungName} ({thanCung?.cungChi})
                </p>
              </div>
              <span className="text-sm font-bold text-stone-200 px-2.5 py-1 bg-stone-800/50 rounded-lg">
                Thân cư {thanCung?.cungName}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="font-semibold text-emerald-400 mb-1">Chủ Mệnh & Chủ Thân:</div>
              <div className="grid grid-cols-2 gap-2 text-stone-300 text-[11px]">
                <div
                  className={`p-1.5 rounded-lg border ${
                    theme === 'dark' ? 'bg-stone-800/40 border-stone-700' : 'bg-white border-stone-300'
                  }`}
                >
                  <span className="text-stone-400">Chủ Mệnh:</span> <span className="font-semibold text-amber-300">{info.chuMenh}</span>
                </div>
                <div
                  className={`p-1.5 rounded-lg border ${
                    theme === 'dark' ? 'bg-stone-800/40 border-stone-700' : 'bg-white border-stone-300'
                  }`}
                >
                  <span className="text-stone-400">Chủ Thân:</span> <span className="font-semibold text-amber-300">{info.chuThan}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Luận Điểm Giao Thoa Độc Đáo */}
      <div
        className={`p-5 rounded-2xl border shadow-xl space-y-4 ${
          theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
        }`}
      >
        <div className="border-b pb-3 border-stone-700/50 flex items-center justify-between">
          <h4
            className={`font-serif font-bold text-base flex items-center gap-2 ${
              theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            Điểm Giao Thoa Giữa Bản Thể & Sứ Mệnh
          </h4>
          <span className="text-[11px] text-stone-400 font-mono">Đồng điệu Năng Lượng & Vận Hạn</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div
            className={`p-4 rounded-xl border space-y-2 ${
              theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              1. Bản Mệnh & Số Chủ Đạo
            </div>
            <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
              {affinity.note}
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border space-y-2 ${
              theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              2. Khát Vọng & Cung Thân
            </div>
            <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
              Số Linh Hồn {nameAnalysis.soulNumber.formatted} phản ánh mong cầu tự tâm, khi bước vào tuổi trưởng thành (từ 30 tuổi trở đi) sẽ dần hội tụ và tìm về xu hướng của Cung Thân cư tại cung {thanCung?.cungName}.
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border space-y-2 ${
              theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              3. Năm Cá Nhân & Lưu Niên
            </div>
            <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
              Năm nay bạn ở Năm Cá Nhân Số {timeNumbers.personalYearNumber}. Kết hợp các cung hạn Tử Vi trong năm {info.canChiYear}, hãy nắm bắt nhịp điệu sinh khắc để tiến thoái có chừng mực, vững vàng tâm trí.
            </p>
          </div>
        </div>

        {/* Nút hành động mở rộng Luận giải AI */}
        <div
          className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            theme === 'dark' ? 'bg-purple-950/20 border-purple-800/40' : 'bg-purple-50 border-purple-200'
          }`}
        >
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Muốn có bản phân tích tổng hợp sâu sắc hơn bằng trí tuệ nhân tạo?
            </div>
            <p className="text-[11px] text-stone-400">
              Gemini AI sẽ luận giải chi tiết theo 4 tầng kiểm soát chuẩn mực, hoàn toàn bám sát các con số cố định ở trên.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestAi}
              disabled={isAiLoading}
              className="px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-amber-600 hover:from-purple-500 hover:to-amber-500 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isAiLoading ? 'Đang tổng hợp luận giải...' : 'Kích Hoạt Diễn Giải AI'}
            </button>
            <button
              type="button"
              onClick={onOpenAiTab}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                theme === 'dark'
                  ? 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
                  : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-300'
              }`}
            >
              Xem Chi Tiết AI
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
