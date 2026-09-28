import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import numerologyKnowledge from '../data/numerologyKnowledge.json';

interface PrintableReportProps {
  numerology: FullNumerologyReport;
  tuvi: TuViChartReport;
  aiInterpretation: string | null;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({
  numerology,
  tuvi,
  aiInterpretation,
}) => {
  const { input, lifePath, nameAnalysis, timeNumbers, pyramids, birthChart, arrows, allKarmicDebts, dayNumber } =
    numerology;
  const { info, cungs } = tuvi;

  const lpKey = lifePath.formatted;
  const lpInfo = (numerologyKnowledge.lifePathNumbers as any)[lpKey];

  return (
    <div className="print-report-container hidden print:block text-black bg-white p-4 font-serif">
      {/* 1. Header Báo Cáo */}
      <div className="border-b-2 border-amber-800 pb-4 mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-amber-900 uppercase">
            Báo Cáo Tổng Hợp Bản Mệnh & Thần Số Học
          </h1>
          <p className="text-xs text-stone-600 font-sans mt-1">
            Ứng dụng thuật toán cố định: Thần số học Pythagoras (TS. David A. Phillips) & Tử Vi Đẩu Số Phương Đông (TS. Hồ Ngọc Đức)
          </p>
        </div>
        <div className="text-right text-xs font-sans text-stone-500">
          <div>Ngày xuất báo cáo: {new Date().toLocaleDateString('vi-VN')}</div>
          <div className="font-semibold text-amber-900">Bản lưu trữ cá nhân</div>
        </div>
      </div>

      {/* 2. Thông tin đương số */}
      <div className="mb-6 p-4 border border-stone-300 rounded bg-stone-50 text-xs font-sans">
        <h2 className="text-sm font-bold text-amber-900 border-b border-stone-200 pb-1 mb-2 uppercase">
          I. Thông Tin Đương Số
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <span className="text-stone-500">Họ và tên:</span>{' '}
            <span className="font-bold text-stone-900 uppercase">{input.fullName}</span>
          </div>
          <div>
            <span className="text-stone-500">Tên thường gọi:</span>{' '}
            <span className="font-semibold text-stone-800">{input.aliasName || 'Không'}</span>
          </div>
          <div>
            <span className="text-stone-500">Giới tính:</span>{' '}
            <span className="font-semibold text-stone-800">{info.gender}</span>
          </div>
          <div>
            <span className="text-stone-500">Ngày sinh (Dương):</span>{' '}
            <span className="font-bold text-stone-900">
              {input.day}/{input.month}/{input.year}
            </span>
          </div>
          <div>
            <span className="text-stone-500">Ngày sinh (Âm):</span>{' '}
            <span className="font-semibold text-stone-800">{info.lunarDate}</span>
          </div>
          <div>
            <span className="text-stone-500">Giờ sinh:</span>{' '}
            <span className="font-semibold text-stone-800">
              {info.hasBirthHour ? `${info.solarHour} (${info.canChiHour})` : 'Không rõ giờ sinh'}
            </span>
          </div>
          <div>
            <span className="text-stone-500">Bản Mệnh:</span>{' '}
            <span className="font-bold text-amber-800">{info.banMenh}</span>
          </div>
          <div>
            <span className="text-stone-500">Cục & Âm Dương:</span>{' '}
            <span className="font-semibold text-stone-800">{info.cuc} ({info.amDuongNamNu})</span>
          </div>
        </div>
      </div>

      {/* 3. Thần Số Học Cốt Lõi */}
      <div className="mb-6 page-break-inside-avoid">
        <h2 className="text-sm font-bold text-amber-900 border-b border-amber-800/40 pb-1 mb-3 uppercase font-sans">
          II. Các Chỉ Số Thần Số Học Pythagoras Cốt Lõi
        </h2>

        {/* Số Chủ Đạo nổi bật */}
        <div className="p-4 border-2 border-amber-800 rounded bg-amber-50/40 mb-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs text-amber-900 font-bold uppercase font-sans">
              Con Số Chủ Đạo (Life Path Number)
            </div>
            <div className="text-3xl font-extrabold text-amber-950 font-serif">
              Số {lifePath.formatted}
            </div>
            <div className="text-xs text-stone-700 italic">
              {lpInfo?.name || 'Trục chính chi phối toàn bộ năng lượng cuộc đời'}
            </div>
          </div>
          <div className="text-xs font-sans text-stone-600 text-right max-w-xs">
            Rút gọn: Ngày {input.day} + Tháng {input.month} + Năm {input.year}
            <br />
            {lifePath.masterNumber ? 'Mang năng lượng Số Bậc Thầy (Master Number)' : 'Con số định hướng tiềm năng'}
          </div>
        </div>

        {/* Bảng các chỉ số phụ */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-sans mb-4">
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Số Ngày Sinh</div>
            <div className="text-base font-bold text-stone-900 font-mono">{dayNumber.formatted}</div>
          </div>
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Số Linh Hồn</div>
            <div className="text-base font-bold text-stone-900 font-mono">{nameAnalysis.soulNumber.formatted}</div>
          </div>
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Số Nhân Cách</div>
            <div className="text-base font-bold text-stone-900 font-mono">{nameAnalysis.personalityNumber.formatted}</div>
          </div>
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Số Sứ Mệnh</div>
            <div className="text-base font-bold text-stone-900 font-mono">{nameAnalysis.destinyNumber.formatted}</div>
          </div>
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Số Thái Độ</div>
            <div className="text-base font-bold text-stone-900 font-mono">{numerology.attitudeNumber.formatted}</div>
          </div>
          <div className="border border-stone-300 p-2 rounded">
            <div className="text-[10px] text-stone-500 uppercase">Năm Cá Nhân</div>
            <div className="text-base font-bold text-amber-800 font-mono">{timeNumbers.personalYearNumber}</div>
          </div>
        </div>

        {/* Ý nghĩa chi tiết Số chủ đạo */}
        {lpInfo && (
          <div className="text-xs text-stone-700 space-y-1.5 p-3 border border-stone-200 rounded bg-stone-50">
            <div>
              <span className="font-bold text-stone-900 font-sans">Đặc điểm nổi bật:</span> {lpInfo.traits}
            </div>
            <div>
              <span className="font-bold text-stone-900 font-sans">Mục đích sống:</span> {lpInfo.mission}
            </div>
            <div>
              <span className="font-bold text-stone-900 font-sans">Khuynh hướng cần khắc phục:</span> {lpInfo.remedies}
            </div>
          </div>
        )}
      </div>

      {/* 4. Bốn Đỉnh Cao Kim Tự Tháp */}
      <div className="mb-6 page-break-inside-avoid">
        <h2 className="text-sm font-bold text-amber-900 border-b border-amber-800/40 pb-1 mb-3 uppercase font-sans">
          III. Bốn Đỉnh Cao Cuộc Đời (Kim Tự Tháp)
        </h2>
        <div className="grid grid-cols-4 gap-3 text-xs font-sans">
          {pyramids.map((peak) => (
            <div key={peak.peakNumber} className="border border-stone-300 p-3 rounded text-center bg-stone-50">
              <div className="font-bold text-amber-900 text-xs">Đỉnh Cao {peak.peakNumber}</div>
              <div className="text-xs text-stone-600 mt-0.5">
                {peak.age} tuổi (Năm {peak.targetYear})
              </div>
              <div className="text-xl font-extrabold text-amber-800 my-1 font-mono">
                Số {peak.value}
              </div>
              <div className="text-[10px] text-stone-700 leading-tight">
                {peak.meaning.split(':')[0]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Nợ Nghiệp & Mũi Tên */}
      <div className="mb-6 page-break-inside-avoid text-xs font-sans">
        <h2 className="text-sm font-bold text-amber-900 border-b border-amber-800/40 pb-1 mb-3 uppercase">
          IV. Nợ Nghiệp & Mũi Tên Cá Tính
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-stone-300 p-3 rounded">
            <div className="font-bold text-stone-900 mb-1">Nợ Nghiệp (Karmic Debts):</div>
            {allKarmicDebts.length === 0 ? (
              <p className="text-stone-600">Không có con số nợ nghiệp 13/4, 14/5, 16/7, 19/1.</p>
            ) : (
              <ul className="list-disc list-inside text-stone-700 space-y-1">
                {allKarmicDebts.map((d) => (
                  <li key={d} className="font-medium text-rose-800">
                    Nợ nghiệp {d}: {(numerologyKnowledge.karmicDebts as any)[d]?.name || ''}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border border-stone-300 p-3 rounded">
            <div className="font-bold text-stone-900 mb-1">Mũi Tên Cá Tính:</div>
            {arrows.length === 0 ? (
              <p className="text-stone-600">Không có mũi tên 3 số đặc thù.</p>
            ) : (
              <ul className="list-disc list-inside text-stone-700 space-y-1">
                {arrows.map((arr) => (
                  <li key={arr.name}>
                    <span className="font-semibold">{arr.name}</span> ({arr.type === 'present' ? 'Thế mạnh' : 'Thế trống cần bổ sung'})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* 6. Tóm Tắt Lá Số Tử Vi */}
      <div className="mb-6 page-break-inside-avoid text-xs font-sans">
        <h2 className="text-sm font-bold text-amber-900 border-b border-amber-800/40 pb-1 mb-3 uppercase">
          V. Tóm Tắt Lá Số Tử Vi Đẩu Số (12 Cung)
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {cungs.map((c) => (
            <div
              key={c.cungIndex}
              className={`p-2 border rounded ${
                c.isMenh
                  ? 'border-amber-800 bg-amber-50 font-semibold'
                  : c.isThan
                  ? 'border-stone-500 bg-stone-50 font-medium'
                  : 'border-stone-300'
              }`}
            >
              <div className="flex justify-between items-center text-[11px]">
                <span className="font-bold text-amber-900">{c.cungName}</span>
                <span className="text-stone-500">{c.cungChi}</span>
              </div>
              <div className="text-[10px] text-stone-700 mt-1">
                {c.chinhTinh.length > 0
                  ? c.chinhTinh.map((ct) => `${ct.name}${ct.dacTinh ? ` (${ct.dacTinh})` : ''}`).join(', ')
                  : 'Vô Chính Diệu'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Luận giải AI (Nếu có) */}
      {aiInterpretation && (
        <div className="page-break-inside-avoid text-xs">
          <h2 className="text-sm font-bold text-amber-900 border-b border-amber-800/40 pb-1 mb-2 uppercase font-sans">
            VI. Luận Giải Chuyên Sâu Tích Hợp
          </h2>
          <div className="p-3 border border-stone-300 rounded bg-stone-50 leading-relaxed text-stone-800 whitespace-pre-line font-serif">
            {aiInterpretation}
          </div>
        </div>
      )}

      {/* Footer bản in */}
      <div className="mt-8 pt-3 border-t border-stone-300 text-[10px] text-stone-500 font-sans flex justify-between items-center">
        <span>Than-so-hoc · Ứng dụng Thần số học Pythagoras & Lá số Tử Vi Phương Đông</span>
        <span>Trang 1 / 1</span>
      </div>
    </div>
  );
};
