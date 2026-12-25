import { paginateReport, REPORT_CSS } from './reportLayout';

export interface GeneratePdfOptions {
  elementId: string;
  filename: string;
  onProgress?: (step: number, message: string) => void;
  timeoutMs?: number;
  signal?: AbortSignal;
}
export interface GeneratePdfResult {
  blob: Blob;
  file: File;
  pageCount: number;
  download: () => void;
}

/** Export complete, searchable A4 pages without a full-page bitmap or API call. */
export async function generatePdfFromElement(options: GeneratePdfOptions): Promise<GeneratePdfResult> {
  const { elementId, filename, onProgress, timeoutMs = 180000, signal } = options;
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout>;
  const check = () => {
    if (signal?.aborted) throw new Error('Đã hủy tạo báo cáo.');
    if (timedOut) throw new Error('Tạo PDF vượt quá giới hạn thời gian. Hãy thử Xem & in báo cáo PDF.');
  };
  const work = async (): Promise<GeneratePdfResult> => {
    onProgress?.(1,'Đang chuẩn bị nội dung 17 chương...');
    const element = document.getElementById(elementId);
    if (!element) throw new Error('Không tìm thấy nội dung báo cáo.');
    const [{default:jsPDF},{loadPdfFonts,drawReportPage}] = await Promise.all([import('jspdf'),import('./vectorPdf')]);
    const pdf = new jsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});
    await loadPdfFonts(pdf);
    check();
    const layout=paginateReport(element);
    try {
      pdf.setProperties({title:'Ho so Than So Hoc va Tu Vi',subject:'Bao cao ca nhan',creator:'Than-so-hoc / Tri Thuc Lab'});
      for(let i=0;i<layout.pages.length;i++){
        check();
        onProgress?.(2+i/layout.pages.length,`Đang dựng trang ${i+1}/${layout.pages.length}...`);
        if(i)pdf.addPage('a4','portrait');
        await drawReportPage(pdf, layout.pages[i]);
        await new Promise<void>(resolve=>setTimeout(resolve,0));
      }
      check();
      onProgress?.(4,'Đang hoàn tất tệp PDF...');
      const blob=pdf.output('blob');
      const file=new File([blob],filename,{type:'application/pdf'});
      const download=()=>{
        const url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download=filename;document.body.append(a);a.click();
        setTimeout(()=>{a.remove();URL.revokeObjectURL(url);},1000);
      };
      return {blob,file,pageCount:layout.pages.length,download};
    } finally {layout.dispose();}
  };
  const timeout = new Promise<never>((_, reject)=>{
    timer=setTimeout(()=>{timedOut=true;reject(new Error('Tạo PDF vượt quá giới hạn thời gian. Hãy thử Xem & in báo cáo PDF.'));},timeoutMs);
  });
  try {return await Promise.race([work(),timeout]);}
  finally {clearTimeout(timer!);}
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
export async function printVectorReport(elementId: string) {
  const source=document.getElementById(elementId);
  if (!source) throw new Error('Không tìm thấy báo cáo để in.');
  if(document.fonts) await Promise.all([document.fonts.load('14px "TSH Report"'),document.fonts.load('700 14px "TSH Report"')]);
  const layout=paginateReport(source);
  const iframe=document.createElement('iframe');
  Object.assign(iframe.style,{position:'fixed',top:'-9999px',left:'-9999px',width:'794px',height:'1123px',border:'none'});
  document.body.append(iframe);
  try {
    const doc=iframe.contentDocument;
    if(!doc || !iframe.contentWindow)throw new Error('Không thể mở cửa sổ in.');
    doc.open();
    doc.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hồ sơ toàn diện Thần số học</title><style>'+REPORT_CSS+'</style></head><body class="tsh-report-pages"></body></html>');
    doc.close();
    for(const p of layout.pages) doc.body.append(doc.importNode(p,true));
    if(doc.fonts?.ready)await doc.fonts.ready;
    const win=iframe.contentWindow;
    const cleanup=()=>iframe.remove();
    win.addEventListener('afterprint',cleanup,{once:true});
    win.focus(); win.print();
    // Some browsers do not dispatch afterprint. Keep the frame available until
    // the dialog has been open for a generous interval.
    setTimeout(cleanup,120000);
  } catch(e) {iframe.remove();throw e;} finally {layout.dispose();}
}
