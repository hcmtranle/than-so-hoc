import React, { useRef } from 'react';
import { TuViChartReport, CungInfo } from '../utils/tuvi';
import { Download, AlertCircle, Share2 } from 'lucide-react';

interface TuViChartProps {
  chart: TuViChartReport;
  onShare?: () => void;
}

// Bố cục lưới 4x4 truyền thống của Lá số Tử Vi:
// Hàng 0 (trên cùng): Tỵ (5), Ngọ (6), Mùi (7), Thân (8)
// Hàng 1: Thìn (4) ở trái, Dậu (9) ở phải. Giữa là Thiên Bàn
// Hàng 2: Mão (3) ở trái, Tuất (10) ở phải. Giữa là Thiên Bàn
// Hàng 3 (dưới cùng): Dần (2), Sửu (1), Tý (0), Hợi (11)
const GRID_CELLS: { [key: string]: number } = {
  '0-0': 5, // Tỵ
  '0-1': 6, // Ngọ
  '0-2': 7, // Mùi
  '0-3': 8, // Thân
  '1-0': 4, // Thìn
  '1-3': 9, // Dậu
  '2-0': 3, // Mão
  '2-3': 10, // Tuất
  '3-0': 2, // Dần
  '3-1': 1, // Sửu
  '3-2': 0, // Tý
  '3-3': 11, // Hợi
};

export const TuViChart: React.FC<TuViChartProps> = ({ chart, onShare }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const { info, cungs, warning } = chart;

  // Lấy cung theo địa chi index
  const getCung = (index: number): CungInfo | undefined => {
    return cungs.find((c) => c.cungIndex === index);
  };

  const handleDownloadImage = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {warning && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="text-sm">
            <span className="font-semibold text-amber-300">Lưu ý về giờ sinh: </span>
            {warning}
          </div>
        </div>
      )}

      {/* Header công cụ */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-900/60 p-3 rounded-xl border border-stone-800">
        <div className="text-xs text-stone-400">
          Bản quyền thuật toán: Lịch Âm Hồ Ngọc Đức & Tử Vi Đẩu Số truyền thống
        </div>
        <div className="flex items-center gap-2">
          {onShare && (
            <button
              onClick={onShare}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg transition-colors cursor-pointer"
              title="Tổng hợp tất cả bản báo cáo thành 1 file PDF hoàn chỉnh và chia sẻ"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Tổng Hợp & Chia Sẻ PDF</span>
            </button>
          )}
          <button
            onClick={handleDownloadImage}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            In hoặc Lưu PDF Lá Số
          </button>
        </div>
      </div>

      {/* Lưới Lá Số 4x4 */}
      <div
        ref={chartRef}
        className="w-full bg-[#1c1917] p-3 sm:p-5 rounded-2xl border-2 border-amber-900/40 shadow-2xl text-stone-100 overflow-x-auto print:p-2 print:border-black"
      >
        <div className="min-w-[680px] grid grid-cols-4 grid-rows-4 gap-1.5 sm:gap-2 text-xs">
          {/* Cung Tỵ (0,0) */}
          <CungBox cung={getCung(5)} />
          {/* Cung Ngọ (0,1) */}
          <CungBox cung={getCung(6)} />
          {/* Cung Mùi (0,2) */}
          <CungBox cung={getCung(7)} />
          {/* Cung Thân (0,3) */}
          <CungBox cung={getCung(8)} />

          {/* Hàng 2: Thìn (1,0) | Thiên Bàn (col-span-2 row-span-2) | Dậu (1,3) */}
          <CungBox cung={getCung(4)} />

          <div className="col-span-2 row-span-2 bg-gradient-to-b from-[#292524] to-[#1c1917] border-2 border-amber-700/40 rounded-xl p-4 flex flex-col justify-between text-center shadow-inner relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-amber-400/80 font-serif">
                Lá số Tử vi Đẩu số
              </span>
              <h3 className="text-lg font-bold text-amber-200 font-serif tracking-wide">
                {info.fullName}
              </h3>
              <p className="text-xs text-stone-300 font-medium">
                {info.amDuongNamNu} · Năm {info.canChiYear}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 my-2 py-2 border-y border-stone-700/50 text-[11px] text-left">
              <div>
                <span className="text-stone-400">Dương lịch:</span>{' '}
                <span className="text-stone-200 font-mono">{info.solarDate}</span>
              </div>
              <div>
                <span className="text-stone-400">Âm lịch:</span>{' '}
                <span className="text-amber-300 font-mono">{info.lunarDate}</span>
              </div>
              <div>
                <span className="text-stone-400">Giờ sinh:</span>{' '}
                <span className="text-stone-200">{info.solarHour}</span>
              </div>
              <div>
                <span className="text-stone-400">Bản mệnh:</span>{' '}
                <span className="text-emerald-400 font-semibold">{info.banMenh}</span>
              </div>
              <div>
                <span className="text-stone-400">Cục:</span>{' '}
                <span className="text-amber-300 font-semibold">{info.cuc}</span>
              </div>
              <div>
                <span className="text-stone-400">Chủ Mệnh:</span>{' '}
                <span className="text-cyan-300">{info.chuMenh}</span>
              </div>
              <div>
                <span className="text-stone-400">Chủ Thân:</span>{' '}
                <span className="text-cyan-300">{info.chuThan}</span>
              </div>
              <div>
                <span className="text-stone-400">Tứ trụ:</span>{' '}
                <span className="text-stone-200">{info.canChiYear} · {info.canChiMonth}</span>
              </div>
            </div>

            <div className="text-[10px] text-stone-400 italic">
              Thiên Bàn Tử Vi Đẩu Số · An sao theo thuật toán chính thống
            </div>
          </div>

          <CungBox cung={getCung(9)} />

          {/* Hàng 3: Mão (2,0) | (Thiên Bàn) | Tuất (2,3) */}
          <CungBox cung={getCung(3)} />
          <CungBox cung={getCung(10)} />

          {/* Hàng 4: Dần (3,0) | Sửu (3,1) | Tý (3,2) | Hợi (3,3) */}
          <CungBox cung={getCung(2)} />
          <CungBox cung={getCung(1)} />
          <CungBox cung={getCung(0)} />
          <CungBox cung={getCung(11)} />
        </div>
      </div>
    </div>
  );
};

interface CungBoxProps {
  cung?: CungInfo;
}

const CungBox: React.FC<CungBoxProps> = ({ cung }) => {
  if (!cung) {
    return <div className="border border-stone-800 rounded-lg bg-stone-900/30 p-2 min-h-[130px]" />;
  }

  const isMenh = cung.isMenh;
  const isThan = cung.isThan;

  return (
    <div
      className={`border rounded-xl p-2.5 min-h-[140px] flex flex-col justify-between transition-all ${
        isMenh
          ? 'bg-amber-950/30 border-amber-500 shadow-md shadow-amber-950/50'
          : isThan
          ? 'bg-purple-950/20 border-purple-500/60'
          : 'bg-[#211e1c] border-stone-800 hover:border-stone-700'
      }`}
    >
      {/* Tiêu đề Cung */}
      <div className="flex items-center justify-between border-b border-stone-800/80 pb-1.5">
        <div className="flex items-center gap-1">
          <span
            className={`font-serif font-bold text-sm tracking-wide ${
              isMenh ? 'text-amber-400' : isThan ? 'text-purple-300' : 'text-stone-200'
            }`}
          >
            {cung.cungName}
          </span>
          {isThan && (
            <span className="text-[9px] px-1 py-0.2 bg-purple-600/30 text-purple-200 rounded">
              Thân
            </span>
          )}
        </div>
        <div className="text-[11px] text-stone-400 font-mono">
          {cung.cungCan} {cung.cungChi}
        </div>
      </div>

      {/* Danh sách Chính tinh */}
      <div className="my-1.5 space-y-1">
        {cung.chinhTinh.length === 0 ? (
          <div className="text-[10px] text-stone-500 italic">Vô chính diệu</div>
        ) : (
          cung.chinhTinh.map((sao, idx) => {
            const colorClass =
              sao.hanh === 'Kim'
                ? 'text-yellow-100'
                : sao.hanh === 'Mộc'
                ? 'text-emerald-400'
                : sao.hanh === 'Thủy'
                ? 'text-sky-300'
                : sao.hanh === 'Hỏa'
                ? 'text-rose-400'
                : 'text-amber-300';
            return (
              <div key={idx} className="flex items-center justify-between text-[11px] font-semibold">
                <span className={colorClass}>{sao.name}</span>
                {sao.dacTinh && (
                  <span
                    className={`text-[9px] font-bold px-1 rounded ${
                      sao.dacTinh === 'M' || sao.dacTinh === 'V'
                        ? 'bg-red-950/80 text-red-300'
                        : sao.dacTinh === 'Đ'
                        ? 'bg-amber-950/80 text-amber-300'
                        : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    ({sao.dacTinh})
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Danh sách Phụ tinh */}
      <div className="flex-1 flex flex-wrap gap-x-1.5 gap-y-0.5 text-[10px] text-stone-400">
        {cung.phuTinh.slice(0, 12).map((sao, idx) => {
          const isCat = sao.type === 'cat-tinh';
          const isSat = sao.type === 'sat-tinh';
          const isHoa = sao.type === 'tu-hoa';
          return (
            <span
              key={idx}
              className={
                isHoa
                  ? 'text-pink-400 font-medium'
                  : isCat
                  ? 'text-emerald-400'
                  : isSat
                  ? 'text-rose-400'
                  : 'text-stone-300'
              }
            >
              {sao.name}
            </span>
          );
        })}
      </div>

      {/* Chân cung: Đại hạn */}
      <div className="pt-1 border-t border-stone-800/80 flex items-center justify-between text-[10px] text-stone-500 font-mono">
        <span>Đại hạn:</span>
        <span className="text-amber-400/90 font-bold">{cung.daiHan}</span>
      </div>
    </div>
  );
};
