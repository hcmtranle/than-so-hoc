import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { Award, Compass, Calendar, AlertCircle, Info } from 'lucide-react';

interface PyramidPeakChartProps {
  report: FullNumerologyReport;
}

export const PyramidPeakChart: React.FC<PyramidPeakChartProps> = ({ report }) => {
  const { pyramids, lifePath, input } = report;
  const { day, month, year } = input;

  // Tính 3 chân đế rút gọn về 1 chữ số
  const reduceOneDigit = (n: number) => {
    let cur = n;
    while (cur > 9) {
      cur = String(cur)
        .split('')
        .reduce((sum, d) => sum + parseInt(d, 10), 0);
    }
    return cur;
  };

  const base1 = reduceOneDigit(month); // Chân 1: Tháng
  const base2 = reduceOneDigit(day);   // Chân 2: Ngày
  const base3 = reduceOneDigit(year);  // Chân 3: Năm

  const numForAge = lifePath.finalNumber === 22 ? 4 : lifePath.finalNumber;
  const startAge = 36 - numForAge;

  const currentYear = new Date().getFullYear();

  return (
    <div className="space-y-8">
      {/* Tiêu đề giới thiệu */}
      <div className="bg-[#1c1917] p-6 rounded-2xl border border-stone-800 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-amber-200 text-lg">
                Tổ Hợp Kim Tự Tháp - Bốn Đỉnh Cao Cuộc Đời
              </h3>
              <p className="text-xs text-stone-400">
                Nguồn: "Thay đổi cuộc sống với Nhân số học" - Phần 11 (Trang 284 - 309)
              </p>
            </div>
          </div>

          <div className="text-xs text-amber-300 bg-amber-950/40 border border-amber-800/40 px-3 py-1.5 rounded-lg font-mono">
            Độ tuổi đỉnh 1: 36 - {lifePath.formatted} = <span className="font-bold text-amber-200 text-sm">{startAge} tuổi</span>
          </div>
        </div>

        <p className="text-xs text-stone-300 leading-relaxed">
          Theo TS. David A. Phillips và nhà toán học Pythagoras, giai đoạn trưởng thành của đời người kéo dài <span className="text-amber-300 font-semibold">27 năm</span>, bao gồm 3 chu kỳ thay đổi 9 năm. Bốn đỉnh cao kim tự tháp đại diện cho những thành tựu lớn nhất mà bạn hướng tới trong từng giai đoạn cuộc đời.
        </p>
      </div>

      {/* Sơ đồ Đồ Họa Kim Tự Tháp Trực Quan (SVG Diagram) */}
      <div className="bg-[#181615] p-6 sm:p-8 rounded-2xl border border-stone-800 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h4 className="font-serif font-bold text-stone-200 text-base flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-400" />
            Đồ Hình 4 Đỉnh Cao Chồng Lên Nhau (Mô Hình Kim Tự Tháp)
          </h4>
          <span className="text-[11px] text-stone-400 font-mono">
            {day}/{month}/{year}
          </span>
        </div>

        {/* SVG Visualization */}
        <div className="max-w-2xl mx-auto py-2">
          <svg viewBox="0 0 600 420" className="w-full h-auto drop-shadow-md select-none font-sans">
            <defs>
              <linearGradient id="pyrGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d97706" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#b45309" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="pyrGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#78350f" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Đỉnh 4 (ngoài cùng): Chân 1 (100, 360) -> Đỉnh 4 (300, 40) -> Chân 3 (500, 360) */}
            <polygon
              points="100,360 300,40 500,360"
              fill="url(#pyrGrad1)"
              stroke="#b45309"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />

            {/* Đỉnh 3: Đỉnh 1 (200, 200) -> Đỉnh 3 (300, 100) -> Đỉnh 2 (400, 200) */}
            <polygon
              points="200,200 300,100 400,200"
              fill="url(#pyrGrad2)"
              stroke="#f59e0b"
              strokeWidth="3"
            />

            {/* Kim Tự Tháp 1 (Dưới trái): Chân 1 (100, 360) -> Đỉnh 1 (200, 200) -> Chân 2 (300, 360) */}
            <polygon
              points="100,360 200,200 300,360"
              fill="#292524"
              fillOpacity="0.6"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />

            {/* Kim Tự Tháp 2 (Dưới phải): Chân 2 (300, 360) -> Đỉnh 2 (400, 200) -> Chân 3 (500, 360) */}
            <polygon
              points="300,360 400,200 500,360"
              fill="#292524"
              fillOpacity="0.6"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />

            {/* Đường đáy nối 3 chân */}
            <line x1="100" y1="360" x2="500" y2="360" stroke="#78716c" strokeWidth="2" />

            {/* --- NHÃN VÀ CON SỐ --- */}

            {/* Đỉnh 4: Tọa độ (300, 40) */}
            <circle cx="300" cy="40" r="22" fill="#1c1917" stroke="#f59e0b" strokeWidth="3" />
            <text x="300" y="47" textAnchor="middle" fill="#fef3c7" fontSize="20" fontWeight="bold">
              {pyramids[3].formatted}
            </text>
            <text x="300" y="12" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="bold">
              Đỉnh 4: {pyramids[3].age}t ({pyramids[3].targetYear})
            </text>

            {/* Đỉnh 3: Tọa độ (300, 100) */}
            <circle cx="300" cy="115" r="20" fill="#1c1917" stroke="#f59e0b" strokeWidth="2.5" />
            <text x="300" y="122" textAnchor="middle" fill="#fef3c7" fontSize="18" fontWeight="bold">
              {pyramids[2].formatted}
            </text>
            <text x="300" y="152" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="bold">
              Đỉnh 3: {pyramids[2].age}t ({pyramids[2].targetYear})
            </text>

            {/* Đỉnh 1: Tọa độ (200, 200) */}
            <circle cx="200" cy="200" r="20" fill="#1c1917" stroke="#f59e0b" strokeWidth="2.5" />
            <text x="200" y="207" textAnchor="middle" fill="#fef3c7" fontSize="18" fontWeight="bold">
              {pyramids[0].formatted}
            </text>
            <text x="145" y="195" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="bold">
              Đỉnh 1: {pyramids[0].age}t
            </text>
            <text x="145" y="210" textAnchor="middle" fill="#a8a29e" fontSize="11">
              ({pyramids[0].targetYear})
            </text>

            {/* Đỉnh 2: Tọa độ (400, 200) */}
            <circle cx="400" cy="200" r="20" fill="#1c1917" stroke="#f59e0b" strokeWidth="2.5" />
            <text x="400" y="207" textAnchor="middle" fill="#fef3c7" fontSize="18" fontWeight="bold">
              {pyramids[1].formatted}
            </text>
            <text x="455" y="195" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="bold">
              Đỉnh 2: {pyramids[1].age}t
            </text>
            <text x="455" y="210" textAnchor="middle" fill="#a8a29e" fontSize="11">
              ({pyramids[1].targetYear})
            </text>

            {/* 3 Điểm Chân Đế */}
            {/* Chân 1 (Tháng) */}
            <circle cx="100" cy="360" r="18" fill="#292524" stroke="#78716c" strokeWidth="2" />
            <text x="100" y="366" textAnchor="middle" fill="#e7e5e4" fontSize="15" fontWeight="bold">
              {base1}
            </text>
            <text x="100" y="395" textAnchor="middle" fill="#a8a29e" fontSize="11">
              Chân 1 (Tháng {month})
            </text>

            {/* Chân 2 (Ngày) */}
            <circle cx="300" cy="360" r="18" fill="#292524" stroke="#78716c" strokeWidth="2" />
            <text x="300" y="366" textAnchor="middle" fill="#e7e5e4" fontSize="15" fontWeight="bold">
              {base2}
            </text>
            <text x="300" y="395" textAnchor="middle" fill="#a8a29e" fontSize="11">
              Chân 2 (Ngày {day})
            </text>

            {/* Chân 3 (Năm) */}
            <circle cx="500" cy="360" r="18" fill="#292524" stroke="#78716c" strokeWidth="2" />
            <text x="500" y="366" textAnchor="middle" fill="#e7e5e4" fontSize="15" fontWeight="bold">
              {base3}
            </text>
            <text x="500" y="395" textAnchor="middle" fill="#a8a29e" fontSize="11">
              Chân 3 (Năm {year})
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-stone-800 text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span>Đỉnh Kim tự tháp: Con số năng lượng thành tựu</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-stone-600 inline-block" />
            <span>Chân đế: Tháng, Ngày, Năm rút gọn về 1 chữ số</span>
          </div>
        </div>
      </div>

      {/* Chi tiết 4 Giai Đoạn Đỉnh Cao & Thử Thách Đi Kèm */}
      <div className="space-y-4">
        <h4 className="font-serif font-bold text-amber-300 text-base flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          Phân Tích Chi Tiết Từng Đỉnh Cao & Thử Thách (Kèm Mốc Tuổi & Năm)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pyramids.map((peak) => {
            const isCurrent = currentYear >= peak.targetYear - 4 && currentYear <= peak.targetYear + 4;
            return (
              <div
                key={peak.peakNumber}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-lg ${
                  isCurrent
                    ? 'bg-gradient-to-br from-amber-950/30 to-[#1c1917] border-amber-500 shadow-amber-950/40'
                    : 'bg-[#1c1917] border-stone-800 hover:border-stone-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between border-b border-stone-800/80 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase font-bold tracking-wider text-amber-400">
                          Đỉnh Cao Thứ {peak.peakNumber}
                        </span>
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-stone-950">
                            Giai đoạn hiện tại
                          </span>
                        )}
                      </div>
                      <div className="text-xl font-bold text-stone-100 font-serif mt-1">
                        Số {peak.formatted}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-amber-300 font-mono">
                        {peak.age} Tuổi
                      </div>
                      <div className="text-xs text-stone-400 font-mono">
                        Năm {peak.targetYear}
                      </div>
                    </div>
                  </div>

                  {/* Nội dung ý nghĩa theo PDF */}
                  <div className="mt-3 space-y-3 text-xs leading-relaxed text-stone-300">
                    <div>
                      <span className="text-amber-300 font-semibold">Ý nghĩa đỉnh cao: </span>
                      {peak.meaning}
                    </div>

                    <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-rose-300 font-semibold">
                          Con số Thử thách đi kèm (Số {peak.challengeValue}):{' '}
                        </span>
                        <span className="text-stone-300">
                          {peak.challengeValue === 0 &&
                            'Thử thách số 0: Bạn được tự do lựa chọn thử thách, cần tự kỷ luật cao độ để tránh chủ quan.'}
                          {peak.challengeValue === 1 &&
                            'Thử thách số 1: Tránh cái tôi quá lớn, học cách lắng nghe và không áp đặt ý kiến lên người khác.'}
                          {peak.challengeValue === 2 &&
                            'Thử thách số 2: Kiểm soát sự nhạy cảm thái quá, học cách cân bằng cảm xúc và tránh bị tổn thương.'}
                          {peak.challengeValue === 3 &&
                            'Thử thách số 3: Tránh thói quen phê bình, chỉ trích gay gắt người khác; trau dồi lòng bao dung.'}
                          {peak.challengeValue === 4 &&
                            'Thử thách số 4: Vượt qua sự thiếu kiên nhẫn, tránh ám ảnh vật chất tiền tài; rèn tính tỉ mỉ.'}
                          {peak.challengeValue === 5 &&
                            'Thử thách số 5: Học cách tự chủ trong tự do, tránh sa đà vào các thú vui nhất thời.'}
                          {peak.challengeValue === 6 &&
                            'Thử thách số 6: Buông bỏ thói quen kiểm soát, lo lắng thái quá về gia đình người thân.'}
                          {peak.challengeValue === 7 &&
                            'Thử thách số 7: Chủ động học hỏi và hy sinh phụng sự, tránh để vũ trụ tạo ra bài học mất mát bị động.'}
                          {peak.challengeValue === 8 &&
                            'Thử thách số 8: Học cách sử dụng tài chính và quyền lực công tâm, không tự cô lập bản thân.'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-800/80 text-[11px] text-stone-500 italic">
                  Chu kỳ 9 năm xoay quanh đỉnh cao này khởi sắc mạnh mẽ nhất từ năm {peak.targetYear - 1} đến năm {peak.targetYear + 3}.
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
