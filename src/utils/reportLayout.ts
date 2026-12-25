/** One report stylesheet for the searchable vector PDF and browser print. */
export const reportFontRegular = new URL('../assets/report-fonts/DejaVuSans.ttf', import.meta.url).href;
export const reportFontBold = new URL('../assets/report-fonts/DejaVuSans-Bold.ttf', import.meta.url).href;
export const REPORT_CSS = `
@font-face { font-family: "TSH Report"; src:url("${reportFontRegular}") format("truetype"); font-weight:400; font-display:swap }
@font-face { font-family: "TSH Report"; src:url("${reportFontBold}") format("truetype"); font-weight:700; font-display:swap }
.tsh-report-source,.tsh-report-pages {font-family:"TSH Report",Arial,sans-serif; font-size:14px; line-height:1.46; color:#25323b; background:white; text-align:left; font-weight:400; box-sizing:border-box}
.tsh-report-source *, .tsh-report-pages * {box-sizing:border-box; min-width:0; overflow-wrap:anywhere}
.tsh-report-page {width:794px;height:1123px;padding:40px 47px 33px;background:#ffffff;color:#25323b;display:flex;flex-direction:column;gap:15px;position:relative;overflow:visible;box-sizing:border-box}
.tsh-report-page-header {display:flex;justify-content:space-between;align-items:center;gap:16px;border-bottom:2px solid #9b6927;padding:0 0 9px;font-size:11px;letter-spacing:.5px;color:#66757e;flex:none}
.tsh-report-page-header strong {color:#825020;letter-spacing:1.6px}
.tsh-report-page-body {flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;overflow:visible}
.tsh-report-page-body > * {flex:none}
.tsh-report-page-footer {display:flex;justify-content:space-between;gap:8px;align-items:center;border-top:1px solid #d9dce0;padding-top:8px;font-size:10px;color:#596970;flex:none}
.tsh-report-title {margin:0;color:#634420;font-size:25px;line-height:1.22;font-weight:700;letter-spacing:-.35px}
.tsh-report-source section {margin:0 0 24px}
.tsh-r-block {padding:13px 15px;border:1px solid #d8dce0;border-radius:8px;background:#fff}
.tsh-r-block h3 {font-size:16px;color:#795123;line-height:1.25;margin:0 0 7px;font-weight:700}
.tsh-r-block h4 {font-size:14px;color:#795123;line-height:1.3;margin:8px 0 4px;font-weight:700}
.tsh-r-block p {margin:4px 0 6px;font-size:14px;line-height:1.45}
.tsh-r-block p:last-child {margin-bottom:0}
.tsh-r-block ul,.tsh-r-block ol {padding-left:22px;margin:5px 0;list-style-position:outside}
.tsh-r-block ul {list-style-type:disc}.tsh-r-block ol {list-style-type:decimal}
.tsh-r-block li {margin:3px 0;line-height:1.42}
.tsh-r-note {background:#f9f4ea;border-color:#e6d4b5;color:#4b4439}
.tsh-r-muted {color:#617077;font-size:12px}
.tsh-r-kpis {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:8px 0}
.tsh-r-kpi {border:1px solid #e2d5bd;background:#fbf6e9;padding:12px 10px;border-radius:6px;display:flex;flex-direction:column;gap:2px;font-size:12px}
.tsh-r-kpi strong {font-size:26px;color:#795123;line-height:1.2}
.tsh-r-grid2 {display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tsh-r-table {width:100%;border-collapse:collapse;font-size:13px;line-height:1.38;table-layout:fixed}
.tsh-r-table th {background:#f2e9d8;color:#72502c;text-align:left;font-weight:700;padding:8px;border:1px solid #e0d8c9}
.tsh-r-table td {vertical-align:top;padding:7px 8px;border:1px solid #dfe3e5}
.tsh-r-table tr:nth-child(even) td {background:#f7f8f8}
.tsh-r-data {display:grid;grid-template-columns:185px 1fr;margin:3px 0;padding:5px 0;gap:8px;border-bottom:1px solid #e6e9eb}
.tsh-r-data span {color:#647077}
.tsh-r-data strong {font-weight:600;color:#24353e}
.tsh-r-matrix {display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:272px;margin:4px auto 12px}
.tsh-r-cell {border:1px solid #d6c9b3;border-radius:6px;min-height:69px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f8f2e7}
.tsh-r-cell.empty {background:#f4f5f4;color:#8c969b;border-color:#dfe3e5}
.tsh-r-cell strong {font-size:24px;color:#795123;line-height:1.1}
.tsh-r-cell.empty strong {color:#879094}
.tsh-r-vector {margin:9px 0;display:grid;grid-template-columns:200px 1fr 70px;align-items:center;gap:8px}
.tsh-r-vector b {white-space:nowrap;text-align:right}
.tsh-r-bar {height:11px;background:#e7ebeb;border-radius:5px;overflow:hidden}
.tsh-r-bar i {display:block;background:#a67436;height:100%;border-radius:5px}
.tsh-r-cover {min-height:550px;padding:40px 30px 30px;border:2px solid #9b6927;border-radius:10px;background:#fbf7ef}
.tsh-r-cover h1 {font-size:43px;color:#634420;line-height:1.13;letter-spacing:-.6px;margin:8px 0 12px}
.tsh-r-cover .tsh-r-kicker {font-size:12px;font-weight:700;letter-spacing:2px;color:#816130;margin:0 0 10px}
.tsh-r-toc {display:grid;grid-template-columns:1fr 48px;gap:7px;padding:5px 0;border-bottom:1px solid #e2e5e5;align-items:center;font-size:13px}
.tsh-r-toc b {text-align:right;color:#795123}
.tsh-r-cung-grid {display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,minmax(105px,auto));gap:6px}
.tsh-r-cung {padding:7px;border:1px solid #d8dce0;border-radius:4px;background:#f7f8f8;font-size:11.5px;line-height:1.4}
.tsh-r-cung strong {display:block;color:#795123;font-size:13px;margin-bottom:4px}
.tsh-r-thienban {grid-column:2 / 4;grid-row:2 / 4;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:10px;background:#f7edda;border:1px solid #c9ae7b;border-radius:7px}
.tsh-r-break-text {white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.5}
@media print {
 @page {size:A4 portrait;margin:0}
 html,body {margin:0!important;padding:0!important;background:white}
 .tsh-report-page {width:210mm;height:297mm;break-after:page;page-break-after:always;break-inside:avoid;page-break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 .tsh-report-page:last-child {break-after:auto;page-break-after:auto}
}
`;

export interface PaginatedReport { host: HTMLDivElement; pages: HTMLElement[]; dispose: () => void }

/** Paginate complete semantic blocks, never cut a paragraph, chart or table mid-line.
 * The cover and table of contents are separate; later sections share pages when safe. Oversize blocks fail explicitly. */
export function paginateReport(source: HTMLElement): PaginatedReport {
  const host = document.createElement('div');
  host.className = 'tsh-report-pages';
  host.setAttribute('aria-hidden','true');
  // Must be visible to layout and document measurement, but never overlay the application.
  Object.assign(host.style, {position:'absolute', left:'-10000px', top:'0', width:'794px', pointerEvents:'none'});
  const style = document.createElement('style'); style.textContent = REPORT_CSS; host.append(style);
  document.body.append(host);
  const pages: HTMLElement[] = [];
  const firstPageBySection = new Map<string,number>();
  const profileLabel = source.querySelector<HTMLElement>('[data-report-profile]')?.dataset.reportProfile ?? 'Hồ sơ cá nhân';
  const el = (tag:string, cls:string, text?:string) => {
    const node = document.createElement(tag); node.className=cls; if(text !== undefined) node.textContent=text; return node;
  };
  try {
    let body: HTMLElement | undefined;
    const newPage = () => {
      const page = el('article','tsh-report-page');
      page.dataset.reportPage = String(pages.length+1);
      const header = el('div','tsh-report-page-header');
      header.append(el('strong','','THẦN SỐ HỌC  /  TRI THỨC LAB'), el('span','',profileLabel));
      body = el('div','tsh-report-page-body');
      const footer = el('div','tsh-report-page-footer');
      footer.append(el('span','','Hồ sơ tham khảo • Không phải dự đoán khoa học'), el('span','tsh-r-pagination',String(pages.length+1)));
      page.append(header,body,footer); host.append(page); pages.push(page);
    };
    const overflow = () => body!.lastElementChild!.getBoundingClientRect().bottom > body!.getBoundingClientRect().bottom - 2;
    for (const section of source.querySelectorAll<HTMLElement>('[data-report-section]')) {
      const title = section.dataset.reportTitle ?? '';
      const id = section.dataset.reportSection ?? '';
      const blocks = Array.from(section.children).filter(n => n.hasAttribute('data-report-block'));
      if (!blocks.length) continue;
      if (!body || id==='overview' || id==='cover') newPage();
      let heading:HTMLElement|undefined;
      const addHeading = (continued:boolean) => {
        if (!title) return;
        heading=el('h2','tsh-report-title',title+(continued?' (tiếp)':''));
        if(body!.childElementCount) heading.style.marginTop='10px';
        body!.append(heading);
      };
      addHeading(false);
      let count=0;
      for (const block of blocks) {
        const clone=block.cloneNode(true) as HTMLElement;
        body!.append(clone);
        if(overflow()) {
          clone.remove();
          if(!count) heading?.remove();
          // A too-tall block on an otherwise empty page must not silently clip.
          if(!body!.childElementCount) {
            const currentPage=pages.pop();
            currentPage?.remove();
          }
          newPage();
          heading=undefined; addHeading(count>0);
          body!.append(clone);
          if(overflow()) throw new Error(`Một khối nội dung mục "${title}" vượt quá khổ A4.`);
        }
        if(!count) firstPageBySection.set(id,pages.length);
        count++;
      }
    }
    if (!pages.length) throw new Error('Không tìm thấy nội dung báo cáo.');
    const total = pages.length;
    host.querySelectorAll<HTMLElement>('.tsh-r-pagination').forEach((p,i)=> p.textContent = `Trang ${i+1} / ${total}`);
    host.querySelectorAll<HTMLElement>('[data-toc-page]').forEach(p=> p.textContent = String(firstPageBySection.get(p.dataset.tocPage!) ?? ''));
    return {host,pages,dispose:()=>host.remove()};
  } catch(error) {host.remove(); throw error;}
}
