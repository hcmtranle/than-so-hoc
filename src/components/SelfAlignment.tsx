import { vietnamToday } from '../utils/reportPeriods';
import React, { useState } from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import {
  calculateDailyAlignment,
  getSevenDaysEnergyRhythm,
  DailyPersonalEnergy,
} from '../utils/dailyEnergy';
import {
  Compass,
  Calendar,
  Sparkles,
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  Clock,
  Flame,
  Lightbulb,
  Share2,
  Copy,
  Check,
  ChevronRight,
  TrendingUp,
  Shield,
  Activity,
  Smile,
  Leaf,
} from 'lucide-react';

interface SelfAlignmentProps {
  numerology: FullNumerologyReport;
  tuvi: TuViChartReport;
  theme: 'dark' | 'light';
  onShare?: () => void;
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
}

export const SelfAlignment: React.FC<SelfAlignmentProps> = ({
  numerology,
  tuvi,
  theme,
  onShare,
  selectedDate: controlledDate,
  onDateChange,
}) => {
  // Trạng thái ngày được chọn để phân tích năng lượng
  const [localDate, setLocalDate] = useState<Date>(vietnamToday);
  const selectedDate = controlledDate ?? localDate;
  const setSelectedDate = onDateChange ?? setLocalDate;
  const [copiedAffirmation, setCopiedAffirmation] = useState<boolean>(false);
  const [copiedFullAdvice, setCopiedFullAdvice] = useState<boolean>(false);

  // Tính toán dữ liệu năng lượng cho ngày được chọn
  const dailyData: DailyPersonalEnergy = calculateDailyAlignment(
    numerology,
    tuvi,
    selectedDate
  );

  // Tính toán nhịp điệu 7 ngày tiếp theo (bắt đầu từ hôm nay)
  const sevenDaysRhythm = getSevenDaysEnergyRhythm(numerology, tuvi, vietnamToday());

  // Xử lý chuyển đổi ngày nhanh
  const setQuickDate = (offsetDays: number) => {
    const d = vietnamToday();
    d.setDate(d.getDate() + offsetDays);
    setSelectedDate(d);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    if (y && m && d) {
      setSelectedDate(new Date(y, m - 1, d));
    }
  };

  // Định dạng ngày cho input type="date"
  const formattedInputDate = `${selectedDate.getFullYear()}-${String(
    selectedDate.getMonth() + 1
  ).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  // Kiểm tra ngày đang chọn có phải là hôm nay
  const isToday =
    vietnamToday().toDateString() === selectedDate.toDateString();

  // Sao chép Lời khẳng định tích cực (không chứa link)
  const copyAffirmation = async () => {
    const textToCopy = `✨ LỜI KHẲNG ĐỊNH NĂNG LƯỢNG NGÀY ${dailyData.dateString} (${dailyData.dayTheme}):\n"${dailyData.contributionGuidance.dailyAffirmation}"`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      }
      setCopiedAffirmation(true);
      setTimeout(() => setCopiedAffirmation(false), 2500);
    } catch {
      setCopiedAffirmation(false);
    }
  };

  // Sao chép trọn bộ thông điệp định hướng cống hiến (không chứa link)
  const copyContributionAdvice = async () => {
    const fullText = `🌟 ĐIỀU CHỈNH BẢN THÂN & ĐỊNH HƯỚNG CỐNG HIẾN CHO CUỘC SỐNG (${dailyData.dateString})
👤 Đương số: ${numerology.input.fullName}
🔮 Ngày Cá Nhân: Số ${dailyData.personalDay} · Chủ đề: ${dailyData.dayTheme}
🪐 Ngũ hành ngày: ${dailyData.elemental.dayCanChi} (${dailyData.elemental.dayMenh}) - ${dailyData.elemental.relationshipTitle}

💡 THÔNG ĐIỆP ĐỊNH HƯỚNG CỐNG HIẾN:
${dailyData.contributionGuidance.coreMessage}

🎯 HÀNH ĐỘNG CỤ THỂ HÔM NAY:
${dailyData.contributionGuidance.actionSuggestion}

🌿 TÁC ĐỘNG TÍCH CỰC CHO CỘNG ĐỒNG:
${dailyData.contributionGuidance.communityImpact}

✨ TÂM NIỆM TRONG NGÀY:
"${dailyData.contributionGuidance.dailyAffirmation}"`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullText);
      }
      setCopiedFullAdvice(true);
      setTimeout(() => setCopiedFullAdvice(false), 2500);
    } catch {
      setCopiedFullAdvice(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. HERO BANNER: Ý NGHĨA QUY LUẬT VŨ TRỤ & ĐIỀU CHỈNH BẢN THÂN */}
      <section
        className={`p-6 sm:p-8 rounded-2xl border shadow-xl relative overflow-hidden transition-colors ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-[#1a1715] via-[#141211] to-[#1e1b18] border-amber-800/40'
            : 'bg-gradient-to-br from-amber-50/80 via-white to-amber-100/50 border-amber-200'
        }`}
      >
        <div className="relative z-10 max-w-4xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500 font-mono">
            <Compass className="w-4 h-4 text-amber-500" />
            <span>Quy luật vận hành của vũ trụ & đời người</span>
            <span aria-hidden="true">·</span>
            <span>Tần số mỗi ngày</span>
          </div>

          <h2
            className={`text-2xl sm:text-3xl font-bold font-serif leading-snug ${
              theme === 'dark' ? 'text-stone-100' : 'text-stone-900'
            }`}
          >
            Điều chỉnh bản thân theo nhịp điệu vũ trụ
          </h2>

          <p
            className={`text-xs sm:text-sm leading-relaxed max-w-3xl ${
              theme === 'dark' ? 'text-stone-300' : 'text-stone-600'
            }`}
          >
            Mỗi cá nhân bước vào trần thế đều mang theo một tần số rung động riêng biệt (số chủ đạo, số sứ mệnh, bản mệnh nạp âm).
            Hằng ngày, vũ trụ luân chuyển tạo ra những luồng năng lượng tác động trực tiếp lên thân tâm bạn. Thấu hiểu quy luật này
            giúp bạn chủ động điều chỉnh cảm xúc, chuyển hóa chướng ngại và hướng trọn tâm huyết vào việc cống hiến những giá trị tích cực cho cuộc sống.
          </p>

          {/* Thanh công cụ chọn ngày */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <span
              className={`text-xs font-semibold ${
                theme === 'dark' ? 'text-stone-400' : 'text-stone-700'
              }`}
            >
              Chọn ngày soi chiếu:
            </span>

            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-stone-900/40 border border-stone-700/60">
              <button
                type="button"
                onClick={() => setQuickDate(-1)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDate.getDate() === new Date().getDate() - 1 &&
                  selectedDate.getMonth() === new Date().getMonth()
                    ? 'bg-amber-500/20 text-amber-400 font-bold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Hôm qua
              </button>

              <button
                type="button"
                onClick={() => setQuickDate(0)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isToday
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Hôm nay
              </button>

              <button
                type="button"
                onClick={() => setQuickDate(1)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  selectedDate.getDate() === new Date().getDate() + 1 &&
                  selectedDate.getMonth() === new Date().getMonth()
                    ? 'bg-amber-500/20 text-amber-400 font-bold'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Ngày mai
              </button>
            </div>

            {/* Date input tùy chọn ngày bất kỳ */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="date"
                  value={formattedInputDate}
                  onChange={handleDateChange}
                  className={`px-3 py-1.5 text-xs font-medium rounded-xl border focus:outline-none focus:border-amber-500 cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-stone-900 border-stone-700 text-stone-200'
                      : 'bg-white border-stone-300 text-stone-800'
                  }`}
                />
              </div>
            </div>

            {onShare && (
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-amber-500/40 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 transition-colors cursor-pointer shadow-xs sm:ml-auto"
                title="Tổng hợp tất cả bản báo cáo thành 1 file PDF hoàn chỉnh và chia sẻ"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Tổng hợp & chia sẻ PDF</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. KHỐI TRUNG TÂM: TỔNG QUAN NĂNG LƯỢNG NGÀY ĐƯỢC CHỌN */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cột 1: Cặp Bài Trùng Ngày Cá Nhân & Ngày Vũ Trụ */}
        <div
          className={`p-6 rounded-2xl border shadow-lg flex flex-col justify-between transition-colors ${
            theme === 'dark'
              ? 'bg-[#181615] border-stone-800'
              : 'bg-white border-stone-200'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2 border-stone-700/50">
              <span className="text-xs uppercase tracking-wider text-amber-500 font-semibold font-mono">
                Số học Pythagoras
              </span>
              <span className="text-xs font-mono text-stone-400">
                {dailyData.dateString}
              </span>
            </div>

            <div>
              <div className="text-[11px] text-stone-400">Ngày cá nhân của bạn (Personal Day)</div>
              <div className="flex items-baseline gap-3 my-1">
                <span className="text-5xl font-extrabold text-amber-500 font-serif tabular-nums">
                  Số {dailyData.personalDay}
                </span>
                <span className="text-xs font-semibold text-stone-300">
                  / Chu kỳ 9 ngày
                </span>
              </div>
              <div className="text-sm font-bold text-amber-400 font-serif">
                {dailyData.dayTheme}
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed">
              {dailyData.dayDescription}
            </p>
          </div>

          <div className="pt-4 border-t border-stone-800/80 mt-4 flex items-center justify-between text-xs">
            <div className="text-stone-400">
              <span>Năm cá nhân: </span>
              <strong className="text-amber-400 font-mono">Số {dailyData.personalYear}</strong>
            </div>
            <div className="text-stone-400">
              <span>Tháng cá nhân: </span>
              <strong className="text-amber-400 font-mono">Số {dailyData.personalMonth}</strong>
            </div>
            <div className="text-stone-400">
              <span>Ngày vũ trụ: </span>
              <strong className="text-purple-400 font-mono">Số {dailyData.universalDay}</strong>
            </div>
          </div>
        </div>

        {/* Cột 2: Hòa Hợp Ngũ Hành Đông Phương & Bản Mệnh */}
        <div
          className={`p-6 rounded-2xl border shadow-lg flex flex-col justify-between transition-colors ${
            theme === 'dark'
              ? 'bg-[#181615] border-stone-800'
              : 'bg-white border-stone-200'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2 border-stone-700/50">
              <span className="text-xs uppercase tracking-wider text-emerald-500 font-semibold font-mono">
                Âm dương ngũ hành
              </span>
              <span className="text-xs text-stone-400 font-sans">
                {dailyData.lunarDateString}
              </span>
            </div>

            <div>
              <div className="text-[11px] text-stone-400">
                Nhật trụ & nạp âm ngày vũ trụ:
              </div>
              <div className="text-xl font-bold text-emerald-400 font-serif my-1">
                Ngày {dailyData.elemental.dayCanChi} · {dailyData.elemental.dayMenh}
              </div>
              <div className="text-xs text-stone-400">
                Bản mệnh đương số: <strong className="text-amber-400">{tuvi.info.banMenh}</strong> ({dailyData.elemental.userHanh})
              </div>
            </div>

            <div
              className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1 ${
                dailyData.elemental.relationship === 'Sinh nhập' ||
                dailyData.elemental.relationship === 'Tỷ hòa'
                  ? 'bg-emerald-950/20 border-emerald-700/40 text-emerald-200'
                  : dailyData.elemental.relationship === 'Sinh xuất'
                  ? 'bg-amber-950/20 border-amber-700/40 text-amber-200'
                  : 'bg-blue-950/20 border-blue-700/40 text-blue-200'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {dailyData.elemental.relationshipTitle}
              </div>
              <p className="text-[11px] opacity-90">
                {dailyData.elemental.relationshipMeaning}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-800/80 text-[11px] text-stone-400">
            * Quy luật tương sinh tương khắc chỉ lối cho sự điều hòa thân tâm.
          </div>
        </div>

        {/* Cột 3: Trục Lời Khẳng Định Tâm Thức Trong Ngày */}
        <div
          className={`p-6 rounded-2xl border shadow-lg flex flex-col justify-between transition-colors ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-[#1c1815] to-[#161311] border-amber-900/30'
              : 'bg-gradient-to-br from-amber-50/50 to-white border-amber-200'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2 border-stone-700/50">
              <span className="text-xs uppercase tracking-wider text-purple-400 font-semibold font-mono flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-purple-400" />
                Khẳng định tích cực
              </span>
              <button
                type="button"
                onClick={copyAffirmation}
                className="text-stone-400 hover:text-amber-400 p-1 rounded transition-colors cursor-pointer"
                title="Sao chép lời khẳng định (không kèm liên kết)"
              >
                {copiedAffirmation ? (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                    <Check className="w-3.5 h-3.5" /> Đã chép
                  </span>
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div>
              <div className="text-[11px] text-stone-400 uppercase tracking-wide">
                Tâm niệm định hình năng lượng
              </div>
              <blockquote className="italic text-xs sm:text-sm text-stone-200 border-l-2 border-amber-500 pl-3 my-2 font-serif leading-relaxed">
                "{dailyData.contributionGuidance.dailyAffirmation}"
              </blockquote>
            </div>

            <p className="text-[11px] text-stone-400 leading-relaxed">
              Mỗi suy nghĩ là một tần số rung động. Đọc thầm câu khẳng định này 3 lần vào buổi sáng để tâm trí được neo vào trạng thái bình an và hướng thiện.
            </p>
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={copyContributionAdvice}
              className="w-full py-2 px-3 bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedFullAdvice ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Đã sao chép trọn bộ định hướng!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép bản điều chỉnh hôm nay</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 3. 4 TRỤC NĂNG LƯỢNG TÁC ĐỘNG HÔM NAY (DAILY ENERGY VECTORS) */}
      <section
        className={`p-6 sm:p-7 rounded-2xl border shadow-xl space-y-6 transition-colors ${
          theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-stone-700/50">
          <div>
            <h3
              className={`text-base font-bold font-serif flex items-center gap-2 ${
                theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              <Activity className="w-4 h-4 text-amber-500" />
              4 trục năng lượng tác động trong ngày
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Đo lường mức độ ảnh hưởng của quy luật vũ trụ lên các chiều kích thân tâm của đương số
            </p>
          </div>

          <div className="text-xs text-stone-400 font-mono">
            Số chủ đạo {numerology.lifePath.formatted} × Ngày cá nhân {dailyData.personalDay}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(dailyData.vectors).map(([key, v]) => (
            <div
              key={key}
              className={`p-4 rounded-xl border space-y-3 transition-colors ${
                theme === 'dark'
                  ? 'bg-stone-900/60 border-stone-800/80'
                  : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-300 flex items-center gap-1.5">
                  {key === 'mental' && <Lightbulb className="w-3.5 h-3.5 text-amber-400" />}
                  {key === 'action' && <Flame className="w-3.5 h-3.5 text-emerald-400" />}
                  {key === 'emotional' && <Smile className="w-3.5 h-3.5 text-pink-400" />}
                  {key === 'spiritual' && <Compass className="w-3.5 h-3.5 text-purple-400" />}
                  {v.label}
                </span>
                <span className="font-bold text-amber-400 font-mono text-sm tabular-nums">
                  {v.score}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full bg-stone-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${v.color} transition-all duration-500`}
                  style={{ width: `${v.score}%` }}
                />
              </div>

              <p className="text-[11px] text-stone-400 leading-relaxed min-h-[32px]">
                {v.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. CHỈ DẪN HÀNH ĐỘNG & ĐIỀU CHỈNH TÂM THỨC (SELF-REGULATION BLUEPRINT) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Việc nên ưu tiên */}
        <div
          className={`p-6 rounded-2xl border shadow-xl space-y-4 transition-colors ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="border-b pb-3 border-stone-700/50 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h4
              className={`font-serif font-bold text-sm ${
                theme === 'dark' ? 'text-emerald-300' : 'text-emerald-900'
              }`}
            >
              Thuận dòng năng lượng (nên ưu tiên)
            </h4>
          </div>

          <ul className="space-y-3 text-xs leading-relaxed text-stone-300">
            {dailyData.positives.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-950/60 border border-emerald-600/40 text-emerald-400 flex items-center justify-center shrink-0 text-[10px] font-mono mt-0.5">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bẫy năng lượng cần chuyển hóa */}
        <div
          className={`p-6 rounded-2xl border shadow-xl space-y-4 transition-colors ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <div className="border-b pb-3 border-stone-700/50 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <h4
              className={`font-serif font-bold text-sm ${
                theme === 'dark' ? 'text-rose-300' : 'text-rose-900'
              }`}
            >
              Chuyển hóa tâm thức (cần lưu tâm)
            </h4>
          </div>

          <ul className="space-y-3 text-xs leading-relaxed text-stone-300">
            {dailyData.cautions.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-rose-950/60 border border-rose-600/40 text-rose-400 flex items-center justify-center shrink-0 text-[10px] font-mono mt-0.5">
                  !
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bài thực hành vi mô 3-5 phút (Micro-practice) */}
        <div
          className={`p-6 rounded-2xl border shadow-xl space-y-4 transition-colors ${
            theme === 'dark'
              ? 'bg-[#1c1815] border-amber-800/40'
              : 'bg-amber-50/50 border-amber-200'
          }`}
        >
          <div className="border-b pb-3 border-stone-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-amber-500" />
              <h4
                className={`font-serif font-bold text-sm ${
                  theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
                }`}
              >
                Nghi thức điều chỉnh bản thân
              </h4>
            </div>
            <span className="text-[10px] text-amber-400 font-mono">
              {dailyData.microPractice.duration}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-stone-200">
              {dailyData.microPractice.title}
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-stone-300">
              {dailyData.microPractice.steps.map((st, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>{st}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-[10px] text-stone-400 italic">
            "Sự thay đổi vĩ đại luôn bắt đầu từ những khoảnh khắc tĩnh tâm nhỏ nhất."
          </div>
        </div>
      </section>

      {/* 5. KHỐI TRỌNG TÂM: ĐỊNH HƯỚNG CỐNG HIẾN CHO CUỘC SỐNG */}
      <section
        className={`p-6 sm:p-8 rounded-2xl border shadow-2xl relative overflow-hidden transition-colors ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-[#1c1917] via-[#141211] to-[#1e1b18] border-amber-700/40'
            : 'bg-gradient-to-br from-amber-50 via-white to-amber-100/60 border-amber-300'
        }`}
      >
        <div className="max-w-4xl space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-stone-950 font-bold shadow-md">
              <HeartHandshake className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-amber-500 font-semibold font-mono">
                Sứ mạng & đạo sống
              </div>
              <h3
                className={`text-xl font-bold font-serif ${
                  theme === 'dark' ? 'text-amber-200' : 'text-amber-950'
                }`}
              >
                Định hướng cống hiến cho cuộc sống
              </h3>
            </div>
          </div>

          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              theme === 'dark' ? 'text-stone-300' : 'text-stone-700'
            }`}
          >
            Theo cả triết học Pythagoras phương Tây lẫn học thuyết Thiên - Địa - Nhân phương Đông,
            cứu cánh tối thượng của việc thấu hiểu vận mệnh không phải để mưu cầu tư lợi hay phó mặc cho số phận,
            mà là để phụng sự cuộc đời. Khi bạn dùng năng lượng vũ trụ ban tặng để san sẻ giá trị và giúp đỡ mọi người,
            vận mệnh của bạn tự khắc chuyển hóa theo hướng cát lành nhất.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lời khuyên cống hiến cốt lõi */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                theme === 'dark'
                  ? 'bg-stone-900/60 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Món quà bạn trao tặng cho đời hôm nay:
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                {dailyData.contributionGuidance.coreMessage}
              </p>
            </div>

            {/* Hành động cụ thể */}
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                theme === 'dark'
                  ? 'bg-stone-900/60 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Hành động phụng sự cụ thể:
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                {dailyData.contributionGuidance.actionSuggestion}
              </p>
            </div>
          </div>

          {/* Tác động tích cực đến cộng đồng */}
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed ${
              theme === 'dark'
                ? 'bg-purple-950/20 border-purple-800/40 text-purple-200'
                : 'bg-purple-50 border-purple-200 text-purple-900'
            }`}
          >
            <strong>Góc nhìn xã hội: </strong>
            {dailyData.contributionGuidance.communityImpact}
          </div>
        </div>
      </section>

      {/* 6. DÒNG CHẢY 7 NGÀY TIẾP THEO (7-DAY ENERGY RHYTHM FORECAST) */}
      <section
        className={`p-6 sm:p-7 rounded-2xl border shadow-xl space-y-6 transition-colors ${
          theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-stone-700/50">
          <div>
            <h3
              className={`text-base font-bold font-serif flex items-center gap-2 ${
                theme === 'dark' ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-amber-500" />
              Dòng chảy năng lượng 7 ngày tiếp theo
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Nhấp vào từng ngày để chuyển đổi ngay bảng phân tích chi tiết và định hướng cống hiến
            </p>
          </div>

          <span className="text-xs text-stone-400 font-mono">
            Chu kỳ vận hành 9 ngày
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {sevenDaysRhythm.map((item, idx) => {
            const isSelected =
              item.targetDate.toDateString() === selectedDate.toDateString();
            const isCurrentToday =
              item.targetDate.toDateString() === new Date().toDateString();

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDate(item.targetDate)}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                    : theme === 'dark'
                    ? 'bg-stone-900/50 border-stone-800 hover:border-stone-700 hover:bg-stone-900'
                    : 'bg-stone-50 border-stone-200 hover:border-stone-300 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-stone-400 mb-1">
                    <span>{idx === 0 ? 'Hôm nay' : `+${idx} ngày`}</span>
                    {isCurrentToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    )}
                  </div>

                  <div className="font-bold text-stone-200 text-xs">
                    {item.dateString}
                  </div>

                  <div className="text-[10px] text-stone-400 truncate">
                    {item.elemental.dayCanChi}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-stone-800">
                  <div className="text-lg font-extrabold text-amber-400 font-serif tabular-nums">
                    Số {item.personalDay}
                  </div>
                  <div className="text-[10px] text-stone-400 truncate">
                    {item.dayTheme.split('&')[0]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
