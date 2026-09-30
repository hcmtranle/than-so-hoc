import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import numerologyKnowledge from '../data/numerologyKnowledge.json';

interface PrintableReportProps {
  numerology: FullNumerologyReport;
  tuvi: TuViChartReport;
  aiInterpretation: string | null;
  isForPdf?: boolean;
}

const CungMiniBox: React.FC<{ cung: any }> = ({ cung }) => {
  if (!cung) return <div className="border border-stone-200 min-h-[55px] bg-stone-50/5" />;
  
  return (
    <div 
      className={`p-1.5 border border-stone-300 flex flex-col justify-between min-h-[55px] text-[8px] rounded-lg ${
        cung.isMenh 
          ? 'bg-amber-50/70 border-amber-800/60 font-semibold shadow-xs' 
          : cung.isThan 
          ? 'bg-stone-50 border-stone-500/60 font-medium shadow-xs' 
          : 'bg-stone-50/10'
      }`}
    >
      <div className="flex justify-between items-center border-b border-stone-200/50 pb-0.5 mb-1">
        <span className="font-bold text-amber-950 text-[9px]">{cung.cungName}</span>
        <span className="text-stone-400 font-mono text-[7px]">{cung.cungChi}</span>
      </div>
      <div className="text-[7px] text-stone-600 leading-tight">
        {cung.chinhTinh.length > 0
          ? cung.chinhTinh.map((ct: any) => `${ct.name}${ct.dacTinh ? `(${ct.dacTinh})` : ''}`).join(', ')
          : 'Vô chính diệu'}
      </div>
    </div>
  );
};

export const PrintableReport: React.FC<PrintableReportProps> = ({
  numerology,
  tuvi,
  aiInterpretation,
  isForPdf = false,
}) => {
  const { input, lifePath, nameAnalysis, timeNumbers, pyramids, birthChart, arrows, allKarmicDebts, dayNumber } =
    numerology;
  const { info, cungs } = tuvi;

  const lpKey = lifePath.formatted;
  const lpInfo = (numerologyKnowledge.lifePathNumbers as any)[lpKey];

  return (
    <div 
      className={`${
        isForPdf 
          ? "w-[800px] text-stone-900 bg-white p-10 font-serif relative overflow-hidden" 
          : "print-report-container hidden print:block text-black bg-white p-4 font-serif"
      }`}
      style={isForPdf ? { minHeight: '1120px', boxSizing: 'border-box' } : undefined}
    >
      {/* Decorative Gold Border for Premium Feel in PDF */}
      {isForPdf && (
        <div className="absolute inset-4 border-2 border-amber-800/20 pointer-events-none rounded-lg" />
      )}

      <div className={isForPdf ? "px-6 py-4" : ""}>
        {/* 1. Header Báo Cáo */}
        <div className="border-b-4 border-amber-800 pb-4 mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-wide text-amber-950 uppercase font-serif">
              Báo Cáo Tổng Hợp Bản Mệnh & Nhân Số Học
            </h1>
            <p className="text-[11px] text-stone-600 font-sans mt-1">
              Hệ thống luận giải tích hợp Phương Đông & Phương Tây chính tông
            </p>
          </div>
          <div className="text-right text-[10px] font-sans text-stone-500 shrink-0">
            <div>Ngày xuất bản: {new Date().toLocaleDateString('vi-VN')}</div>
            <div className="font-bold text-amber-900 uppercase">Hồ sơ cá nhân</div>
          </div>
        </div>

        {/* 2. Thông tin đương số */}
        <div className="mb-6 p-4 border border-amber-800/20 rounded-xl bg-amber-50/10 text-xs font-sans">
          <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider">
            I. Thông Tin Cá Nhân Đương Số
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            <div>
              <span className="text-stone-500">Họ và tên khai sinh:</span>{' '}
              <span className="font-bold text-amber-950 uppercase">{input.fullName}</span>
            </div>
            <div>
              <span className="text-stone-500">Tên thường gọi / Biệt danh:</span>{' '}
              <span className="font-semibold text-stone-800">{input.aliasName || 'Không'}</span>
            </div>
            <div>
              <span className="text-stone-500">Giới tính đương số:</span>{' '}
              <span className="font-semibold text-stone-800">{info.gender}</span>
            </div>
            <div>
              <span className="text-stone-500">Ngày sinh dương lịch:</span>{' '}
              <span className="font-bold text-amber-950">
                {input.day}/{input.month}/{input.year}
              </span>
            </div>
            <div>
              <span className="text-stone-500">Ngày sinh âm lịch:</span>{' '}
              <span className="font-semibold text-stone-800">{info.lunarDate}</span>
            </div>
            <div>
              <span className="text-stone-500">Giờ sinh:</span>{' '}
              <span className="font-semibold text-stone-800">
                {info.hasBirthHour ? `${info.solarHour} (${info.canChiHour})` : 'Không rõ giờ sinh'}
              </span>
            </div>
            <div>
              <span className="text-stone-500">Bản Mệnh nạp âm:</span>{' '}
              <span className="font-bold text-amber-900">{info.banMenh}</span>
            </div>
            <div>
              <span className="text-stone-500">Cục & Âm Dương:</span>{' '}
              <span className="font-semibold text-stone-800">{info.cuc} ({info.amDuongNamNu})</span>
            </div>
          </div>
        </div>

        {/* 3. Thần Số Học Cốt Lõi */}
        <div className="mb-6 page-break-inside-avoid">
          <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider font-sans">
            II. Năng Lượng Cốt Lõi Thần Số Học Pythagoras
          </h2>

          {/* Số Chủ Đạo nổi bật */}
          <div className="p-4 border border-amber-800/40 rounded-xl bg-amber-50/20 mb-4 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-[10px] text-amber-900 font-bold uppercase font-sans tracking-wide">
                Con Số Chủ Đạo (Life Path Number)
              </div>
              <div className="text-2xl font-extrabold text-amber-950 font-serif">
                Số {lifePath.formatted}
              </div>
              <div className="text-xs text-stone-700 italic">
                {lpInfo?.name || 'Trục chính chi phối toàn bộ năng lượng cuộc đời'}
              </div>
            </div>
            <div className="text-[10px] font-sans text-stone-500 text-right max-w-[260px] leading-relaxed">
              Tính toán rút gọn: Ngày sinh {input.day} + Tháng {input.month} + Năm {input.year}
              <br />
              {lifePath.masterNumber ? 'Mang năng lượng Số Bậc Thầy (Master)' : 'Chỉ số quyết định hướng đi'}
            </div>
          </div>

          {/* Bảng các chỉ số phụ */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-sans mb-4">
            <div className="border border-stone-200 p-2 rounded-xl bg-stone-50/50">
              <div className="text-[9px] text-stone-500 uppercase">Số Ngày Sinh</div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">{dayNumber.formatted}</div>
            </div>
            <div className="border border-stone-200 p-2 rounded-xl bg-stone-50/50">
              <div className="text-[9px] text-stone-500 uppercase">Số Linh Hồn</div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">{nameAnalysis.soulNumber.formatted}</div>
            </div>
            <div className="border border-stone-200 p-2 rounded-xl bg-stone-50/50">
              <div className="text-[9px] text-stone-500 uppercase">Số Nhân Cách</div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">{nameAnalysis.personalityNumber.formatted}</div>
            </div>
            <div className="border border-stone-200 p-2 rounded-xl bg-stone-50/50">
              <div className="text-[9px] text-stone-500 uppercase">Số Sứ Mệnh</div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">{nameAnalysis.destinyNumber.formatted}</div>
            </div>
            <div className="border border-stone-200 p-2 rounded-xl bg-stone-50/50">
              <div className="text-[9px] text-stone-500 uppercase">Số Thái Độ</div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">{numerology.attitudeNumber.formatted}</div>
            </div>
            <div className="border border-stone-200 p-2 rounded-xl bg-amber-50/40 border-amber-800/10">
              <div className="text-[9px] text-amber-900 uppercase font-semibold">Năm Cá Nhân</div>
              <div className="text-sm font-bold text-amber-900 font-mono mt-0.5">{timeNumbers.personalYearNumber}</div>
            </div>
          </div>

          {/* Ý nghĩa chi tiết Số chủ đạo */}
          {lpInfo && (
            <div className="text-[11px] text-stone-700 space-y-1.5 p-3.5 border border-stone-200 rounded-xl bg-stone-50/30 leading-relaxed">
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
          <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider font-sans">
            III. Bốn Đỉnh Cao Đời Người (Kim Tự Tháp)
          </h2>
          <div className="grid grid-cols-4 gap-3.5 text-xs font-sans">
            {pyramids.map((peak) => (
              <div key={peak.peakNumber} className="border border-stone-200 p-3 rounded-xl text-center bg-stone-50/50">
                <div className="font-bold text-amber-900 text-xs">Đỉnh Cao {peak.peakNumber}</div>
                <div className="text-[10px] text-stone-500 mt-0.5">
                  {peak.age} tuổi ({peak.targetYear})
                </div>
                <div className="text-lg font-extrabold text-amber-800 my-1 font-mono">
                  Số {peak.value}
                </div>
                <div className="text-[9px] text-stone-600 leading-tight">
                  {peak.meaning.split(':')[0]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Nợ Nghiệp & Mũi Tên */}
        <div className="mb-6 page-break-inside-avoid text-xs font-sans">
          <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider">
            IV. Nghiệp Thức & Mũi Tên Cá Tính
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-stone-200 p-3.5 rounded-xl bg-stone-50/30">
              <div className="font-bold text-stone-900 mb-1.5">Nhận diện Nợ Nghiệp (Karmic Debts):</div>
              {allKarmicDebts.length === 0 ? (
                <p className="text-stone-500 text-[11px]">Không phát hiện các con số nợ nghiệp 13/4, 14/5, 16/7, 19/1.</p>
              ) : (
                <ul className="list-disc list-inside text-stone-700 space-y-1 text-[11px]">
                  {allKarmicDebts.map((d) => (
                    <li key={d} className="font-semibold text-rose-800">
                      Nợ nghiệp {d}: {(numerologyKnowledge.karmicDebts as any)[d]?.name || ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border border-stone-200 p-3.5 rounded-xl bg-stone-50/30">
              <div className="font-bold text-stone-900 mb-1.5">Mũi Tên Bản Sắc Tròn Biểu Đồ:</div>
              {arrows.length === 0 ? (
                <p className="text-stone-500 text-[11px]">Không có mũi tên 3 số đặc thù nổi bật.</p>
              ) : (
                <ul className="list-disc list-inside text-stone-700 space-y-1 text-[11px]">
                  {arrows.map((arr) => (
                    <li key={arr.name}>
                      <span className="font-semibold text-amber-900">{arr.name}</span> ({arr.type === 'present' ? 'Thế mạnh' : 'Thế trống cần bù'})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* 6. Tóm Tắt Lá Số Tử Vi */}
        <div className="mb-6 page-break-inside-avoid text-xs font-sans">
          <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider">
            V. Lá Số Tử Vi Đẩu Số (Bố Cục 12 Cung Truyền Thống)
          </h2>
          
          {/* Lưới Lá Số 4x4 Compact Cho Bản PDF/Bản In */}
          <div className="grid grid-cols-4 grid-rows-4 gap-1 sm:gap-1.5 text-xs max-w-xl mx-auto border-2 border-amber-800/10 p-2 rounded-2xl bg-stone-50/10 shadow-xs">
            {/* Hàng 0 (trên cùng): Tỵ (5), Ngọ (6), Mùi (7), Thân (8) */}
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 5)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 6)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 7)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 8)} />

            {/* Hàng 1: Thìn (4) ở trái | Thiên Bàn (col-span-2 row-span-2) | Dậu (9) ở phải */}
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 4)} />
            
            {/* Thiên Bàn Trung Tâm */}
            <div className="col-span-2 row-span-2 border border-amber-800/30 bg-amber-50/20 rounded-xl p-2 flex flex-col justify-between text-center relative overflow-hidden self-stretch my-auto">
              <div className="space-y-0.5">
                <div className="text-[7px] uppercase tracking-widest text-amber-900 font-bold">
                  Thiên Bàn Tử Vi
                </div>
                <div className="text-[10px] font-bold text-amber-950 truncate">
                  {info.fullName}
                </div>
              </div>
              <div className="text-[7px] text-stone-600 leading-normal space-y-0.5 my-1 text-left px-1.5">
                <div>• Bản Mệnh: <span className="font-bold text-emerald-800">{info.banMenh}</span></div>
                <div>• Cục & Lập: <span className="font-semibold text-amber-900">{info.cuc} ({info.amDuongNamNu})</span></div>
                <div>• Tứ Trụ: {info.canChiYear} · {info.canChiMonth}</div>
              </div>
              <div className="text-[6px] text-stone-400 italic">
                Bản Quyền Đồ Bản © Than-so-hoc
              </div>
            </div>

            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 9)} />

            {/* Hàng 2: Mão (3) ở trái | (Thiên Bàn) | Tuất (10) ở phải */}
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 3)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 10)} />

            {/* Hàng 3: Dần (2), Sửu (1), Tý (0), Hợi (11) */}
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 2)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 1)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 0)} />
            <CungMiniBox cung={cungs.find((c) => c.cungIndex === 11)} />
          </div>
        </div>

        {/* 7. Luận giải AI (Nếu có) */}
        {aiInterpretation && (
          <div className="page-break-inside-avoid text-xs mt-6">
            <h2 className="text-xs font-bold text-amber-950 border-b border-amber-800/20 pb-1.5 mb-3 uppercase tracking-wider font-sans">
              VI. Bản Luận Giải Chuyên Sâu Tích Hợp (Gemini AI)
            </h2>
            <div className="p-4 border border-stone-200 rounded-xl bg-stone-50/30 leading-relaxed text-stone-800 whitespace-pre-line font-serif text-[11px]">
              {aiInterpretation}
            </div>
          </div>
        )}

        {/* Footer bản in */}
        <div className="mt-8 pt-3 border-t border-stone-200 text-[9px] text-stone-400 font-sans flex justify-between items-center">
          <span>Hồ Sơ Nhân Số Học Pythagoras & Lá Số Tử Vi Đẩu Số Phương Đông</span>
          <span>Bản quyền © Than-so-hoc</span>
        </div>
      </div>
    </div>
  );
};
