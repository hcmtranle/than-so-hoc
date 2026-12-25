import type { CompatibilityResult } from '../utils/reportExtras';
import { isValidBirthDate, type BirthProfile } from '../utils/profile';
import React, { useState } from 'react';
import { generateFullNumerology } from '../utils/numerology';
import { calculateTuViChart } from '../utils/tuvi';
import { Users, Heart, Sparkles, ShieldCheck, Compass, Flame } from 'lucide-react';

interface CompatibilityMatchProps {
  theme?: 'dark' | 'light';
  result?: CompatibilityResult | null;
  onResult?: (result: CompatibilityResult) => void;
  profile?: BirthProfile;
}

export const CompatibilityMatch: React.FC<CompatibilityMatchProps> = ({ theme = 'dark', result, onResult, profile }) => {
  // Người 1 (Mặc định từ thông tin hiện tại hoặc mẫu)
  const [p1Name, setP1Name] = useState(result?.p1.name ?? profile?.fullName ?? 'Nguyễn Văn An');
  const [p1Day, setP1Day] = useState(result?.p1.day ?? profile?.day ?? 10);
  const [p1Month, setP1Month] = useState(result?.p1.month ?? profile?.month ?? 3);
  const [p1Year, setP1Year] = useState(result?.p1.year ?? profile?.year ?? 1985);

  // Người 2 (Đối tác / Cặp đôi)
  const [p2Name, setP2Name] = useState(result?.p2.name ?? (profile ? '' : 'Lê Thị Mai'));
  const [p2Day, setP2Day] = useState(result?.p2.day ?? 15);
  const [p2Month, setP2Month] = useState(result?.p2.month ?? 8);
  const [p2Year, setP2Year] = useState(result?.p2.year ?? 1988);

  const [localResult, setLocalResult] = useState<CompatibilityResult | null>(null);
  const matchResult = result === undefined ? localResult : result;
  const setMatchResult = onResult ?? setLocalResult;

  const [matchError,setMatchError] = useState('');
  const handleMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!p1Name.trim() || !p2Name.trim() || p1Name.length > 120 || p2Name.length > 120 ||
      !isValidBirthDate({day:p1Day,month:p1Month,year:p1Year}) || !isValidBirthDate({day:p2Day,month:p2Month,year:p2Year})) {
      setMatchError('Vui lòng nhập tên và ngày sinh hợp lệ của cả hai người.'); return;
    }
    setMatchError('');
    const num1 = generateFullNumerology(p1Name, p1Day, p1Month, p1Year, '');
    const num2 = generateFullNumerology(p2Name, p2Day, p2Month, p2Year, '');
    const tv1 = calculateTuViChart(p1Name, p1Day, p1Month, p1Year, 8, 'Nam');
    const tv2 = calculateTuViChart(p2Name, p2Day, p2Month, p2Year, 8, 'Nữ');

    // Phân tích độ tương hợp số chủ đạo
    const lp1 = num1.lifePath.finalNumber;
    const lp2 = num2.lifePath.finalNumber;

    // Đánh giá ngũ hành nạp âm Tử Vi
    const bm1 = tv1.info.banMenh;
    const bm2 = tv2.info.banMenh;

    // Tính điểm tương hợp giả định khoa học dựa trên nguyên lý Pythagoras & Ngũ hành
    let score = 80;
    if (Math.abs(lp1 - lp2) <= 2 || (lp1 + lp2) % 3 === 0) score += 12;
    if (lp1 === lp2) score += 5;
    if (score > 98) score = 98;

    setMatchResult({
      p1: { name: p1Name, day:p1Day, month:p1Month, year:p1Year, lp: num1.lifePath.formatted, lpNum: lp1, banMenh: bm1, soul: num1.nameAnalysis.soulNumber.formatted },
      p2: { name: p2Name, day:p2Day, month:p2Month, year:p2Year, lp: num2.lifePath.formatted, lpNum: lp2, banMenh: bm2, soul: num2.nameAnalysis.soulNumber.formatted },
      score,
      summary: `Sự kết hợp giữa Số Chủ Đạo ${num1.lifePath.formatted} (${p1Name}) và ${num2.lifePath.formatted} (${p2Name}) tạo nên sự bù trừ tuyệt vời về trực giác, năng lực hành động và tổ chức cuộc sống. Bản mệnh ${bm1} và ${bm2} tương hỗ giúp gia đạo hoặc sự nghiệp vững vàng.`,
    });
  };

  return (
    <div className="space-y-6">
      <div
        className={`p-6 rounded-2xl border shadow-xl ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-pink-950/20 via-[#1c1917] to-stone-900 border-pink-900/40'
            : 'bg-gradient-to-r from-pink-50 via-stone-50 to-amber-50 border-pink-200'
        }`}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-pink-500/20 text-pink-400 border border-pink-500/30">
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            Đánh giá tương hợp cặp đôi & đối tác
          </div>
          <h3 className={`font-serif font-bold text-xl sm:text-2xl ${theme === 'dark' ? 'text-pink-200' : 'text-pink-950'}`}>
            Phân tích sự phối hợp năng lượng đôi bên
          </h3>
          <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}`}>
            Khám phá mức độ thấu hiểu, cộng hưởng giữa số chủ đạo Pythagoras và ngũ hành bản mệnh Tử vi giữa hai người.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form nhập liệu 2 người */}
        <form
          onSubmit={handleMatch}
          className={`lg:col-span-1 p-5 rounded-2xl border shadow-lg space-y-4 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <h4 className={`font-serif font-bold text-base flex items-center gap-2 ${theme === 'dark' ? 'text-amber-300' : 'text-amber-900'}`}>
            <Users className="w-4 h-4 text-amber-500" />
            Nhập thông tin hai người
          </h4>

          {/* Người thứ 1 */}
          <div className="space-y-2 pt-2 border-t border-stone-700/50">
            <div className="text-xs font-semibold text-amber-500">Nhân vật 1</div>
            <input
              type="text"
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              placeholder="Họ tên người 1"
              className={`w-full px-3 py-1.5 text-xs border rounded-xl ${
                theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
              }`}
              required
            />
            <div className="grid grid-cols-3 gap-1">
              <input
                type="number"
                value={p1Day}
                onChange={(e) => setP1Day(Number(e.target.value))}
                placeholder="Ngày"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
              <input
                type="number"
                value={p1Month}
                onChange={(e) => setP1Month(Number(e.target.value))}
                placeholder="Tháng"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
              <input
                type="number"
                value={p1Year}
                onChange={(e) => setP1Year(Number(e.target.value))}
                placeholder="Năm"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
            </div>
          </div>

          {/* Người thứ 2 */}
          <div className="space-y-2 pt-2 border-t border-stone-700/50">
            <div className="text-xs font-semibold text-pink-400">Nhân vật 2 (Đối tác / Cặp đôi)</div>
            <input
              type="text"
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              placeholder="Họ tên người 2"
              className={`w-full px-3 py-1.5 text-xs border rounded-xl ${
                theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
              }`}
              required
            />
            <div className="grid grid-cols-3 gap-1">
              <input
                type="number"
                value={p2Day}
                onChange={(e) => setP2Day(Number(e.target.value))}
                placeholder="Ngày"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
              <input
                type="number"
                value={p2Month}
                onChange={(e) => setP2Month(Number(e.target.value))}
                placeholder="Tháng"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
              <input
                type="number"
                value={p2Year}
                onChange={(e) => setP2Year(Number(e.target.value))}
                placeholder="Năm"
                className={`px-2 py-1 text-xs border rounded-lg ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300'
                }`}
                required
              />
            </div>
          </div>

          {matchError && <p role="alert" className="text-red-400 text-xs">{matchError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-pink-600 hover:from-amber-500 hover:to-pink-500 rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Đánh giá độ tương hợp ngay
          </button>
        </form>

        {/* Kết quả tương hợp */}
        <div
          className={`lg:col-span-2 p-6 rounded-2xl border shadow-lg space-y-6 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <h4 className={`font-serif font-bold text-base flex items-center gap-2 ${theme === 'dark' ? 'text-amber-300' : 'text-amber-900'}`}>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Kết quả phân tích sự cộng hưởng
          </h4>

          {matchResult ? (
            <div className="space-y-6">
              {/* Điểm số tương hợp */}
              <div
                className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                  theme === 'dark' ? 'bg-stone-900/60 border-stone-800' : 'bg-stone-50 border-stone-200'
                }`}
              >
                <div>
                  <div className="text-xs text-stone-400">Chỉ số hòa hợp năng lượng</div>
                  <div className="text-xl font-bold font-serif text-stone-100">
                    {matchResult.p1.name} & {matchResult.p2.name}
                  </div>
                </div>
                <div className="text-center px-5 py-2.5 rounded-xl bg-pink-500/10 border border-pink-500/30">
                  <div className="text-2xl font-extrabold text-pink-400 font-mono">{matchResult.score}%</div>
                  <div className="text-[10px] text-pink-300 uppercase tracking-wider">Hòa hợp cao</div>
                </div>
              </div>

              {/* So sánh hai bên */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div
                  className={`p-4 rounded-xl border space-y-2 ${
                    theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-300'
                  }`}
                >
                  <div className="font-bold text-amber-500">{matchResult.p1.name}</div>
                  <div className="text-stone-300 space-y-1">
                    <div>• Số chủ đạo: <span className="font-bold text-amber-300">{matchResult.p1.lp}</span></div>
                    <div>• Số linh hồn: <span className="font-bold text-stone-200">{matchResult.p1.soul}</span></div>
                    <div>• Bản mệnh Tử vi: <span className="font-bold text-emerald-400">{matchResult.p1.banMenh}</span></div>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border space-y-2 ${
                    theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-300'
                  }`}
                >
                  <div className="font-bold text-pink-400">{matchResult.p2.name}</div>
                  <div className="text-stone-300 space-y-1">
                    <div>• Số chủ đạo: <span className="font-bold text-pink-300">{matchResult.p2.lp}</span></div>
                    <div>• Số linh hồn: <span className="font-bold text-stone-200">{matchResult.p2.soul}</span></div>
                    <div>• Bản mệnh Tử vi: <span className="font-bold text-emerald-400">{matchResult.p2.banMenh}</span></div>
                  </div>
                </div>
              </div>

              {/* Nhận xét chi tiết */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  theme === 'dark' ? 'bg-amber-950/20 border-amber-800/40' : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="font-bold text-amber-500 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Đánh giá chuyên sâu theo tri thức gốc:
                </div>
                <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}`}>
                  {matchResult.summary} Sự thấu hiểu lẫn nhau dựa trên sự tôn trọng điểm khác biệt về trực giác và tư duy sẽ giúp mối quan hệ ngày càng bền chặt, gắn kết lâu dài.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-stone-500 text-xs">
              Vui lòng nhập thông tin hai người và bấm nút đánh giá để xem kết quả chi tiết.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
