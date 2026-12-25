import type { NameTrial } from '../utils/reportExtras';
import React, { useState } from 'react';
import { generateFullNumerology } from '../utils/numerology';
import { Sparkles, BookOpen, Compass, CheckCircle2, AlertTriangle } from 'lucide-react';

interface NameEnhancerProps {
  theme?: 'dark' | 'light';
  trial?: NameTrial;
  onTrialChange?: (trial: NameTrial) => void;
}

export const NameEnhancer: React.FC<NameEnhancerProps> = ({ theme = 'dark', trial, onTrialChange }) => {
  const [localTrial, setLocalTrial] = useState<NameTrial>({name:'Nguyễn Văn An', alias:'Minh'});
  const {name:testName, alias:testAlias} = trial ?? localTrial;
  const update = onTrialChange ?? setLocalTrial;
  const setTestName = (name: string) => update({ name, alias: testAlias });
  const setTestAlias = (alias: string) => update({ name: testName, alias });

  const report = generateFullNumerology(testName, 10, 3, 1985, testAlias);
  const { nameAnalysis } = report;

  return (
    <div className="space-y-6">
      <div
        className={`p-6 rounded-2xl border shadow-xl ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-emerald-950/20 via-[#1c1917] to-stone-900 border-emerald-900/40'
            : 'bg-gradient-to-r from-emerald-50 via-stone-50 to-amber-50 border-emerald-200'
        }`}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            Cải thiện tên gọi & số thiếu (Karmic Lessons)
          </div>
          <h3 className={`font-serif font-bold text-xl sm:text-2xl ${theme === 'dark' ? 'text-emerald-200' : 'text-emerald-950'}`}>
            Công cụ gợi ý bổ sung năng lượng tên gọi
          </h3>
          <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}`}>
            Theo sách "Thay đổi cuộc sống với Nhân số học", việc sử dụng thêm tên thường gọi hoặc biệt hiệu chứa các ký tự đặc biệt giúp điền đầy "số thiếu" (karmic lessons) và cân bằng biểu đồ ngày sinh.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form thử nghiệm tên */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <h4 className={`font-serif font-bold text-base flex items-center gap-2 ${theme === 'dark' ? 'text-amber-300' : 'text-amber-900'}`}>
            <Sparkles className="w-4 h-4 text-amber-500" />
            Thử nghiệm tên gọi & biệt hiệu
          </h4>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className={`font-semibold ${theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}`}>
                Họ và tên khai sinh:
              </label>
              <input
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-xl ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
            </div>

            <div className="space-y-1">
              <label className={`font-semibold ${theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}`}>
                Tên thường gọi / Biệt hiệu bổ sung:
              </label>
              <input
                type="text"
                value={testAlias}
                onChange={(e) => setTestAlias(e.target.value)}
                placeholder="VD: Minh, Anh, Huy..."
                className={`w-full px-3 py-2 text-sm border rounded-xl ${
                  theme === 'dark' ? 'bg-stone-900 border-stone-700 text-stone-100' : 'bg-stone-50 border-stone-300 text-stone-900'
                }`}
              />
              <span className="text-[10px] text-stone-500">Giúp bổ sung năng lượng các con số chưa xuất hiện trong tên khai sinh.</span>
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border space-y-2 ${
              theme === 'dark' ? 'bg-stone-900/50 border-stone-800' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <div className="font-bold text-amber-500 text-xs">Kết quả phân tích tên gọi hiện tại:</div>
            <div className="grid grid-cols-2 gap-2 text-xs text-stone-300">
              <div>• Số linh hồn: <span className="font-bold text-amber-300">{nameAnalysis.soulNumber.formatted}</span></div>
              <div>• Số nhân cách: <span className="font-bold text-amber-300">{nameAnalysis.personalityNumber.formatted}</span></div>
              <div>• Số sứ mệnh: <span className="font-bold text-amber-300">{nameAnalysis.destinyNumber.formatted}</span></div>
              <div>• Số thiếu (Karmic Lessons): <span className="font-bold text-rose-400">{nameAnalysis.karmicLessons?.length > 0 ? nameAnalysis.karmicLessons.join(', ') : 'Không có'}</span></div>
            </div>
          </div>
        </div>

        {/* Hướng dẫn và giải pháp từ sách */}
        <div
          className={`p-5 rounded-2xl border shadow-lg space-y-4 ${
            theme === 'dark' ? 'bg-[#181615] border-stone-800' : 'bg-white border-stone-200'
          }`}
        >
          <h4 className={`font-serif font-bold text-base flex items-center gap-2 ${theme === 'dark' ? 'text-amber-300' : 'text-amber-900'}`}>
            <BookOpen className="w-4 h-4 text-emerald-400" />
            Nguyên tắc bổ sung theo David A. Phillips
          </h4>

          <div className="space-y-3 text-xs">
            <div
              className={`p-3 rounded-xl border space-y-1 ${
                theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="font-semibold text-emerald-400">1. Số thiếu (Karmic Lessons) là gì?</div>
              <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
                Những con số từ 1 đến 9 không xuất hiện trong họ tên khai sinh phản ánh các bài học còn thiếu mà cá nhân cần trải nghiệm và rèn luyện thêm trong đời sống.
              </p>
            </div>

            <div
              className={`p-3 rounded-xl border space-y-1 ${
                theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="font-semibold text-emerald-400">2. Phương pháp điền số ảo / Tên gọi:</div>
              <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
                Việc sử dụng một tên gọi thân mật, bút danh hoặc tên thường gọi có chứa các ký tự tương ứng với số còn thiếu giúp kích hoạt năng lượng bổ khuyết cho biểu đồ ngày sinh (ví dụ: dùng chữ N, E, W để bổ sung số 5).
              </p>
            </div>

            <div
              className={`p-3 rounded-xl border space-y-1 ${
                theme === 'dark' ? 'bg-stone-900/40 border-stone-800' : 'bg-stone-50 border-stone-200'
              }`}
            >
              <div className="font-semibold text-emerald-400">3. Thực hành phát triển bản thân:</div>
              <p className={theme === 'dark' ? 'text-stone-300' : 'text-stone-700'}>
                Không chỉ dựa vào tên gọi, việc chủ động thực hành các bài tập rèn luyện (như thiền định, thuyết trình, kỷ luật tài chính) chính là chìa khóa cốt lõi để chuyển hóa mọi bài học nghiệp quả.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
