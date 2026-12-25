import type { CompatibilityResult, NameTrial } from '../utils/reportExtras';
import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Share2,
  Download,
  Copy,
  Check,
  Facebook,
  Send,
  MessageCircle,
  FileText,
  Loader2,
  CheckCircle2,
  Printer,
  Sparkles,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { shareProfileUrl, type BirthProfile } from '../utils/profile';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport } from '../utils/tuvi';
import { PrintableReport } from './PrintableReport';
import {
  generatePdfFromElement,
  sharePdfFile,
  printVectorReport,
  GeneratePdfResult,
} from '../utils/pdfGenerator';
import { DualBirthHarmonizationReport } from '../utils/dualBirthHarmonization';

interface ShareModalProps {
  profile: BirthProfile;
  isOpen: boolean;
  onClose: () => void;
  fullName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  gender: string;
  aliasName: string;
  report: {
    numerology: FullNumerologyReport;
    tuvi: TuViChartReport;
  };
  aiInterpretation: string | null;
  dualBirthReport?: DualBirthHarmonizationReport | null;
  alignmentDate: Date;
  compatibilityResult?: CompatibilityResult | null;
  nameTrial?: NameTrial;
  isSample?: boolean;
  theme: 'dark' | 'light';
}

export const ShareModal: React.FC<ShareModalProps> = ({
  profile,
  isOpen,
  onClose,
  fullName,
  birthDay,
  birthMonth,
  birthYear,
  gender,
  aliasName,
  report,
  aiInterpretation,
  dualBirthReport,
  alignmentDate,
  compatibilityResult,
  nameTrial,
  isSample,
  theme,
}) => {
  const exportController = useRef<AbortController | null>(null);
  useEffect(() => () => exportController.current?.abort(), []);
  // Trạng thái tổng hợp PDF
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [progressStep, setProgressStep] = useState<number>(0);
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [pdfResult, setPdfResult] = useState<GeneratePdfResult | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState<string | null>(null);

  // Invalidate a cached report if asynchronous AI output changes while the modal is open.
  useEffect(() => {
    exportController.current?.abort();
    setIsGeneratingPdf(false);
    setPdfResult(null);
    setPdfError(null);
    setPdfSuccessMessage(null);
  }, [report, aiInterpretation, dualBirthReport, alignmentDate, compatibilityResult, nameTrial]);

  // Trạng thái sao chép
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Chuẩn bị tên file PDF chuẩn SEO & thân thiện
  const cleanName = fullName.trim().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, '_');
  const pdfFilename = `Bao_Cao_Tu_Vi_Than_So_Hoc_${cleanName}.pdf`;

  // 1. Tạo tóm tắt nội dung báo cáo trích lục để gửi tin nhắn kèm file
  const menhCung = report.tuvi.cungs.find((c) => c.isMenh);
  const chinhTinhStr =
    menhCung && menhCung.chinhTinh.length > 0
      ? menhCung.chinhTinh.map((s) => s.name).join(', ')
      : 'Vô chính diệu';

  const shareSummaryText = `📜 HỒ SƠ TỔNG HỢP NHÂN SỐ HỌC & LÁ SỐ TỬ VI ĐẨU SỐ TOÀN DIỆN
==================================================
👤 Đương số: ${fullName.toUpperCase()} (${gender})
📅 Ngày sinh: ${birthDay}/${birthMonth}/${birthYear} (${report.tuvi.info.canChiYear}) - Giờ sinh: ${report.tuvi.info.solarHour}
✨ Bản mệnh: ${report.tuvi.info.banMenh} - Cục: ${report.tuvi.info.cuc}
🏛️ Cung Mệnh: Cung ${menhCung?.cungChi || 'Mệnh'} (${chinhTinhStr})
⭐ Con số chủ đạo (Life Path): Số ${report.numerology.lifePath.formatted}
🎯 Số sứ mệnh: Số ${report.numerology.nameAnalysis.destinyNumber.formatted}
💫 Số linh hồn: Số ${report.numerology.nameAnalysis.soulNumber.formatted}
🌿 Năm cá nhân hiện tại: Số ${report.numerology.timeNumbers.personalYearNumber}
==================================================
Hồ sơ báo cáo PDF gồm 17 chương chuyên sâu, với các khoảng thời gian và nội dung đã có, được biên soạn tự động theo thuật toán Pythagoras & Lịch Âm Hồ Ngọc Đức.`;

  // Personal information stays in the URL fragment, not the HTTP query.
  const shareUrl = typeof window !== 'undefined' ? shareProfileUrl(window.location.href, profile) : '';

  // PDF is created on request, not automatically on every modal opening.
  // Hàm điều phối tổng hợp PDF
  const handleSynthesizePdf = async (autoDownload: boolean = false) => {
    if (isGeneratingPdf) return;

    const controller = new AbortController();
    exportController.current = controller;
    setIsGeneratingPdf(true);
    setPdfError(null);
    setProgressStep(1);
    setProgressMsg('Đang tổng hợp nội dung các mục báo cáo...');

    try {
      // Đợi ngắn để DOM renderer ổn định
      await new Promise((res) => setTimeout(res, 200));

      const result = await generatePdfFromElement({
        elementId: 'pdf-report-root-area',
        filename: pdfFilename,
        onProgress: (step, msg) => {
          setProgressStep(step);
          setProgressMsg(msg);
        },
        timeoutMs: 180000,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;
      setPdfResult(result);
      setIsGeneratingPdf(false);

      if (autoDownload) {
        result.download();
        setPdfSuccessMessage('Đã tải xuống file PDF báo cáo thành công!');
        setTimeout(() => setPdfSuccessMessage(null), 4000);
      }
    } catch (err: any) {
      if (controller.signal.aborted) return;
      console.error('Lỗi khi tạo PDF:', err);
      setIsGeneratingPdf(false);
      setPdfError(err.message || 'Không thể tạo file PDF tự động.');
    } finally {
      if (exportController.current === controller) exportController.current = null;
    }
  };

  // Nút hành động chính: Chia sẻ sản phẩm file PDF
  const handleShareProduct = async () => {
    if (!pdfResult) {
      await handleSynthesizePdf(false);
      return; // User can click again once the file is ready.
    }
    const currentResult = pdfResult;

    const shareOutcome = await sharePdfFile(
      currentResult.file,
      `Báo Cáo Tổng Hợp Nhân Số Học & Tử Vi - ${fullName}`,
      shareSummaryText
    );

    if (shareOutcome.success) {
      setPdfSuccessMessage(
        shareOutcome.sharedWithFile
          ? 'Đã gửi chia sẻ tệp tin PDF thành công!'
          : 'Đã chia sẻ thông tin báo cáo thành công!'
      );
      setTimeout(() => setPdfSuccessMessage(null), 3500);
    } else if (shareOutcome.error && shareOutcome.error !== 'Người dùng đã hủy chia sẻ') {
      // Nếu thiết bị không hỗ trợ chia sẻ tệp trực tiếp, tự động tải file về và sao chép văn bản
      currentResult.download();
      await handleCopySummary();
      setPdfSuccessMessage('Đã tải file PDF về máy và sao chép tóm tắt để bạn gửi qua tin nhắn!');
      setTimeout(() => setPdfSuccessMessage(null), 5000);
    }
  };

  // Nút: Tải xuống file PDF
  const handleDownloadPdfClick = async () => {
    if (pdfResult) {
      pdfResult.download();
      setPdfSuccessMessage('Đã tải xuống file PDF báo cáo thành công!');
      setTimeout(() => setPdfSuccessMessage(null), 3500);
    } else {
      await handleSynthesizePdf(true);
    }
  };

  // Nút: In hoặc Lưu PDF Vector (Không vỡ hạt)
  const handlePrintVector = async () => {
    try { await printVectorReport('pdf-report-root-area'); } catch(e: any) {setPdfError(e.message || 'Không thể mở báo cáo in.');}
  };

  // Nút: Sao chép tóm tắt nội dung
  const handleCopySummary = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareSummaryText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareSummaryText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Nút: Sao chép link hồ sơ
  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Modal Container */}
      <div
        role="dialog" aria-modal="true" aria-labelledby="share-modal-title"
        className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl p-5 sm:p-7 flex flex-col gap-6 animate-in zoom-in-95 duration-200 transition-colors z-10 my-auto ${
          theme === 'dark'
            ? 'bg-[#141211] border-stone-800 text-stone-200'
            : 'bg-white border-stone-200 text-stone-800'
        }`}
      >
        {/* Nút Đóng Modal */}
        <button
          onClick={onClose}
          type="button"
          className={`absolute top-4 right-4 p-2 rounded-xl border transition-colors cursor-pointer ${
            theme === 'dark'
              ? 'text-stone-400 hover:text-stone-200 bg-stone-900 border-stone-800'
              : 'text-stone-500 hover:text-stone-900 bg-stone-100 border-stone-200'
          }`}
          aria-label="Đóng cửa sổ"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tiêu đề Modal */}
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 font-serif">
              TỔNG HỢP & XUẤT BẢN BÁO CÁO TOÀN DIỆN
            </span>
          </div>
          <h2 id="share-modal-title" className="text-xl font-bold font-serif mt-1 text-amber-200 tracking-wide">
            Chia sẻ tệp báo cáo PDF
          </h2>
          <p className={`text-xs mt-1 leading-relaxed ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
            Xuất <strong>17 chương</strong> có mục lục, biểu đồ 3×3, kim tự tháp, 12 cung, các mốc ngày, tuần, tháng, năm, 3 năm, 6 năm và cuộc đời. Luận giải AI và tương hợp được đưa vào nếu đã thực hiện.
          </p>
        </div>

        {/* Khối Trạng Thái Tiến Trình Tổng Hợp PDF */}
        <div
          className={`p-4 rounded-xl border transition-all ${
            theme === 'dark'
              ? 'bg-stone-900/60 border-amber-900/40'
              : 'bg-amber-50/50 border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              {isGeneratingPdf ? (
                <Loader2 className="w-5 h-5 text-amber-500 animate-spin" />
              ) : pdfResult ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <FileText className="w-5 h-5 text-amber-500" />
              )}
              <div>
                <div className="text-xs font-bold text-amber-400">
                  {isGeneratingPdf
                    ? 'Đang tổng hợp toàn bộ báo cáo vào file PDF...'
                    : pdfResult
                    ? 'Đã tổng hợp thành công 1 file PDF hoàn chỉnh!'
                    : 'Sẵn sàng tạo báo cáo PDF'}
                </div>
                <div className={`text-[11px] ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
                  {isGeneratingPdf
                    ? progressMsg || 'Đang xử lý toàn bộ nội dung...'
                    : pdfResult
                    ? `Tệp tin: ${pdfFilename} · ${pdfResult.pageCount} trang A4`
                    : 'Chọn tải xuống, hoặc tạo PDF rồi bấm chia sẻ khi tệp đã sẵn sàng.'}
                </div>
              </div>
            </div>

            {/* Kích thước / Trạng thái */}
            {pdfResult && (
              <span className="hidden sm:inline-block px-2.5 py-1 text-[10px] font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Sẵn sàng
              </span>
            )}
          </div>

          {/* Thanh tiến trình khi đang chạy */}
          {isGeneratingPdf && (
            <div className="w-full bg-stone-800 h-1.5 rounded-full overflow-hidden mt-3">
              <div
                className="bg-gradient-to-r from-amber-600 to-amber-400 h-full transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(15, progressStep * 25)}%` }}
              />
            </div>
          )}

          {/* Lỗi nếu có */}
          {pdfError && (
            <div className="mt-3 p-2.5 rounded-lg bg-rose-950/40 border border-rose-800 text-[11px] text-rose-300 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{pdfError}</span>
              </div>
              <button
                onClick={() => handleSynthesizePdf(false)}
                className="px-2 py-1 bg-rose-600 text-white rounded text-[10px] font-semibold cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Thông báo thành công */}
          {pdfSuccessMessage && (
            <div className="mt-3 p-2 rounded-lg bg-emerald-950/40 border border-emerald-800 text-[11px] text-emerald-300 flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{pdfSuccessMessage}</span>
            </div>
          )}
        </div>

        {/* CÁC NÚT HÀNH ĐỘNG CHÍNH VỚI FILE PDF */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Nút 1: Chia Sẻ Sản Phẩm File PDF (Mục tiêu cốt lõi của nút Chia Sẻ) */}
          <button
            onClick={handleShareProduct}
            disabled={isGeneratingPdf}
            type="button"
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 font-bold rounded-xl shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 cursor-pointer text-xs transition-all active:scale-[0.99] disabled:opacity-50"
            title="Tổng hợp và gửi file PDF đầy đủ qua ứng dụng chia sẻ"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-stone-950" />
                <span>Đang xử lý PDF…</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-stone-950" />
                <span>{pdfResult ? 'Chia sẻ tệp PDF báo cáo' : 'Tạo PDF để chia sẻ'}</span>
              </>
            )}
          </button>

          {/* Nút 2: Tải Xuống Báo Cáo PDF (Khắc phục lỗi treo) */}
          <button
            onClick={handleDownloadPdfClick}
            disabled={isGeneratingPdf}
            type="button"
            className="w-full py-3 px-4 bg-gradient-to-r from-stone-800 to-stone-700 hover:from-stone-700 hover:to-stone-600 text-amber-200 border border-amber-600/40 font-bold rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer text-xs transition-all active:scale-[0.99] disabled:opacity-50"
            title="Lưu file PDF báo cáo đầy đủ về máy tính hoặc điện thoại"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Tải xuống báo cáo PDF (.pdf)</span>
          </button>
        </div>

        {/* HÀNH ĐỘNG PHỤ: IN / LƯU VECTOR & SAO CHÉP */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-800/80">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintVector}
              type="button"
              className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-stone-900 border-stone-800 text-stone-300 hover:text-amber-300'
                  : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-amber-900'
              }`}
              title="Mở hộp thoại in ấn độ phân giải cao chuẩn vector (Lưu PDF sắc nét)"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Xem & in báo cáo PDF</span>
            </button>

            <button
              onClick={handleCopySummary}
              type="button"
              className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                copiedSummary
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : theme === 'dark'
                  ? 'bg-stone-900 border-stone-800 text-stone-300 hover:text-amber-300'
                  : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-amber-900'
              }`}
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSummary ? 'Đã sao chép báo cáo!' : 'Sao chép tóm tắt'}</span>
            </button>
          </div>

          <button
            onClick={handleCopyLink}
            type="button"
            className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              copiedLink
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                : theme === 'dark'
                ? 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                : 'bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-900'
            }`}
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <ExternalLink className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Đã Sao Chép Link!' : 'Sao Chép Link'}</span>
          </button>
        </div>

        {/* Chia Sẻ Nhanh Qua Các Kênh Mạng Xã Hội */}
        <div className="space-y-2 pt-1 border-t border-stone-800/80">
          <div className="text-[11px] text-stone-400 font-medium">
            Lưu ý: tóm tắt và liên kết chứa họ tên, ngày sinh. Chỉ gửi cho người bạn tin tưởng và khi được đồng ý.
          </div>
          <div className="grid grid-cols-3 gap-2">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={async (e) => {
                await handleCopySummary();
              }}
              className="py-2 px-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-600/30 hover:border-blue-500 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <Facebook className="w-4 h-4 text-blue-500" />
              <span>Facebook</span>
            </a>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareSummaryText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 hover:border-emerald-500 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-emerald-500" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`https://t.me/share/url?url=&text=${encodeURIComponent(shareSummaryText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 bg-sky-600/10 hover:bg-sky-600/20 text-sky-400 border border-sky-600/30 hover:border-sky-500 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-center transition-all cursor-pointer"
            >
              <Send className="w-4 h-4 text-sky-500" />
              <span>Telegram</span>
            </a>
          </div>
        </div>
      </div>

      {/* CONTAINER CHỨA NỘI DUNG BÁO CÁO PHỤC VỤ XUẤT PDF & IN ẤN */}
      {/* Sử dụng opacity: 0.001 và fixed coordinates để html2canvas tính đúng kích thước mà không bị lệch hay treo */}
      <div
        style={{
          position: 'fixed',
          top: '0px',
          left: '0px',
          width: '800px',
          opacity: 0.001,
          pointerEvents: 'none',
          zIndex: -999,
          overflow: 'visible',
        }}
      >
        <div id="pdf-report-root-area">
          <PrintableReport
            numerology={report.numerology}
            tuvi={report.tuvi}
            aiInterpretation={aiInterpretation}
            dualBirthReport={dualBirthReport}
            isForPdf={true}
            alignmentDate={alignmentDate}
            compatibilityResult={compatibilityResult}
            nameTrial={nameTrial}
            isSample={isSample}
          />
        </div>
      </div>
    </div>
  );
};
