// html2canvas-pro (không phải html2canvas gốc) — bản gốc không parse được
// màu oklch() mà Tailwind v4 dùng mặc định, báo lỗi "unsupported color
// function oklch" khi xuất PDF. html2canvas-pro là fork tương thích API,
// hỗ trợ oklch()/lab()/lch() sẵn.

export interface GeneratePdfOptions {
  elementId: string;
  filename: string;
  onProgress?: (step: number, message: string) => void;
  timeoutMs?: number;
}

export interface GeneratePdfResult {
  blob: Blob;
  file: File;
  download: () => void;
}

/**
 * Tạo file PDF hoàn chỉnh từ DOM element mà không bao giờ bị treo.
 * Có timeout bảo vệ 15 giây, chia trang A4 tự động và tối ưu bộ nhớ.
 */
export async function generatePdfFromElement(
  options: GeneratePdfOptions
): Promise<GeneratePdfResult> {
  const { elementId, filename, onProgress, timeoutMs = 15000 } = options;

  const coreGeneration = async (): Promise<GeneratePdfResult> => {
    onProgress?.(1, 'Đang chuẩn bị nội dung báo cáo...');

    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Không tìm thấy phần tử báo cáo #${elementId}`);
    }

    // Đảm bảo phần tử được hiển thị đầy đủ và fonts được tải xong
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {
        // Tiếp tục nếu fonts API gặp vấn đề
      }
    }

    onProgress?.(2, 'Đang xử lý hình ảnh và bố cục các trang...');

    // Defer the heavy PDF libraries until the user explicitly exports.
    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
    // html2canvas cấu hình chuẩn, không kích hoạt logging, dùng background trắng
    const canvas = await html2canvas(element, {
      scale: 1.5, // 1.5 vừa đủ sắc nét chữ tiếng Việt, vừa tiết kiệm RAM tránh đơ máy
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 800,
      imageTimeout: 5000,
      removeContainer: true,
    });

    onProgress?.(3, 'Đang tổng hợp các trang PDF A4...');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidthMm = 210;
    const pageHeightMm = 297;
    const marginMm = 8;
    const contentWidthMm = pageWidthMm - marginMm * 2; // 194 mm
    const contentHeightMm = pageHeightMm - marginMm * 2; // 281 mm

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Chiều cao tương ứng của một trang PDF tính theo pixel trên canvas
    if (!canvasWidth || !canvasHeight) throw new Error('Báo cáo trống, không thể xuất PDF.');
    const sliceHeightPx = Math.max(1, Math.floor((canvasWidth * contentHeightMm) / contentWidthMm));

    let currentYPx = 0;
    let pageIndex = 0;

    while (currentYPx < canvasHeight) {
      if (pageIndex > 0) {
        pdf.addPage('a4', 'portrait');
      }

      const currentSlicePx = Math.min(sliceHeightPx, canvasHeight - currentYPx);

      // Cắt từng lát canvas tương ứng 1 trang A4
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = currentSlicePx;

      const pCtx = pageCanvas.getContext('2d');
      if (!pCtx) throw new Error('Trình duyệt không hỗ trợ tạo ảnh báo cáo.');
      {
        pCtx.fillStyle = '#ffffff';
        pCtx.fillRect(0, 0, canvasWidth, currentSlicePx);
        pCtx.drawImage(
          canvas,
          0,
          currentYPx,
          canvasWidth,
          currentSlicePx,
          0,
          0,
          canvasWidth,
          currentSlicePx
        );
      }

      const imgData = pageCanvas.toDataURL('image/jpeg', 0.92);
      const renderedHeightMm = (currentSlicePx * contentWidthMm) / canvasWidth;

      pdf.addImage(
        imgData,
        'JPEG',
        marginMm,
        marginMm,
        contentWidthMm,
        renderedHeightMm,
        undefined,
        'FAST'
      );

      // Đánh số trang chân trang PDF
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(
        `Trang ${pageIndex + 1} | Hồ sơ tổng hợp Thần Số Học & Tử Vi`,
        pageWidthMm / 2,
        pageHeightMm - 4,
        { align: 'center' }
      );

      // Release the per-page canvas before rendering another page.
      pageCanvas.width = 0; pageCanvas.height = 0;
      currentYPx += currentSlicePx;
      pageIndex++;
    }

    onProgress?.(4, 'Đang xuất tệp tin PDF...');

    canvas.width = 0; canvas.height = 0;
    const blob = pdf.output('blob');
    const file = new File([blob], filename, { type: 'application/pdf' });

    const download = () => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 200);
    };

    return { blob, file, download };
  };

  // Bảo vệ bằng Timeout: Nếu quá timeoutMs thì chủ động báo lỗi, KHÔNG BAO GIỜ bị treo mãi mãi
  let timer: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Thời gian tạo PDF vượt quá giới hạn. Bạn có thể chọn In / Lưu PDF.'));
    }, timeoutMs);
  });
  try { return await Promise.race([coreGeneration(), timeoutPromise]); }
  finally { clearTimeout(timer!); }
}

/**
 * Chia sẻ file PDF trực tiếp thông qua Web Share API (hỗ trợ Zalo, Messenger, Email, v.v...)
 */
export async function sharePdfFile(
  file: File,
  title: string,
  text: string
): Promise<{ success: boolean; sharedWithFile: boolean; error?: string }> {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      // Kiểm tra thiết bị có hỗ trợ gửi file trực tiếp không
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title,
          text,
          files: [file],
        });
        return { success: true, sharedWithFile: true };
      } else {
        // Fallback: Chia sẻ văn bản tổng hợp
        await navigator.share({
          title,
          text,
        });
        return { success: true, sharedWithFile: false };
      }
    }
    return { success: false, sharedWithFile: false, error: 'Trình duyệt không hỗ trợ Web Share' };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return { success: false, sharedWithFile: false, error: 'Người dùng đã hủy chia sẻ' };
    }
    return { success: false, sharedWithFile: false, error: err.message };
  }
}

/**
 * Mở cửa sổ in ấn chuẩn vector độ phân giải cao của trình duyệt (Lưu dưới dạng PDF không vỡ chữ)
 */
export function printVectorReport(elementId: string) {
  const sourceEl = document.getElementById(elementId);
  if (!sourceEl) {
    window.print();
    return;
  }

  // Tạo iframe ẩn để in riêng nội dung báo cáo mà không dính giao diện trang web
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.top = '-9999px';
  iframe.style.left = '-9999px';
  iframe.style.width = '1000px';
  iframe.style.height = '1000px';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="vi">
      <head>
        <meta charset="utf-8" />
        <title>Báo Cáo Tổng Hợp Nhân Số Học & Tử Vi</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #1c1917;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .page-break-avoid {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .page-break-after {
            page-break-after: always;
            break-after: page;
          }
        </style>
      </head>
      <body>
        ${sourceEl.innerHTML}
      </body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  }, 400);
}
