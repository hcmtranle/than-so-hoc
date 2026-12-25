/**
 * Export measured HTML report as a light, searchable PDF. Draw simple layout
 * geometry and actual text using the same bundled Vietnamese-capable font.
 * The pyramid is drawn as vector geometry, too.
 */
import type { jsPDF } from 'jspdf';
import { reportFontRegular, reportFontBold } from './reportLayout';

const xScale = 210 / 794;
const yScale = 297 / 1123;
type RGB = [number,number,number];
const rgb = (value:string):RGB|null => {
  const m=value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/);
  if(!m || (m[4]!==undefined && Number(m[4])<0.05))return null;
  return [Number(m[1]),Number(m[2]),Number(m[3])];
};
const base64 = (bytes:Uint8Array) => {
  let binary='';for(let p=0;p<bytes.length;p+=0x8000)binary+=String.fromCharCode(...bytes.subarray(p,p+0x8000));
  return btoa(binary);
};
export async function loadPdfFonts(pdf:jsPDF):Promise<void> {
  const get=async(url:string)=>{
    const r=await fetch(url);
    if(!r.ok)throw new Error('Không thể tải phông chữ tiếng Việt của báo cáo.');
    return base64(new Uint8Array(await r.arrayBuffer()));
  };
  const [regular,bold]=await Promise.all([get(reportFontRegular), get(reportFontBold)]);
  pdf.addFileToVFS('Report-Regular.ttf',regular);pdf.addFont('Report-Regular.ttf','Report','normal');
  pdf.addFileToVFS('Report-Bold.ttf',bold);pdf.addFont('Report-Bold.ttf','Report','bold');
  pdf.setFont('Report','normal');
  if(document.fonts) await Promise.all([document.fonts.load('14px "TSH Report"'),document.fonts.load('700 14px "TSH Report"')]);
}

/** Render the report's constrained SVG (straight paths, circles and labels)
 * directly as PDF vectors; no blob image, external requests or decode delay. */
function drawPyramid(pdf:jsPDF,svg:SVGElement,x:number,y:number,w:number,h:number){
  const vals=(svg.getAttribute('viewBox')??'0 0 700 320').split(/\s+/).map(Number);
  const [vx,vy,vw,vh]=vals;
  const sc=Math.min(w/vw,h/vh);
  const px=(n:number)=>x+(w-vw*sc)/2+(n-vx)*sc;
  const py=(n:number)=>y+(h-vh*sc)/2+(n-vy)*sc;
  const color=(s:string):RGB|null=>{
    const m=s.match(/^#([0-9a-f]{6})$/i);
    return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:rgb(s);
  };
  const attr=(el:Element,k:string,fallback:string)=>{
    let n:Element|null=el;while(n){const v=n.getAttribute(k);if(v!=null)return v;if(n===svg)break;n=n.parentElement;}return fallback;
  };
  for(const el of Array.from(svg.querySelectorAll('path,circle,text'))){
    const type=el.tagName.toLowerCase();
    const stroke=color(attr(el,'stroke','none')),fill=color(attr(el,'fill','#000000'));
    if(stroke)pdf.setDrawColor(...stroke);
    if(fill)pdf.setFillColor(...fill);
    pdf.setLineWidth(Number(attr(el,'stroke-width','1'))*sc);
    const num=(k:string)=>Number(el.getAttribute(k)??0);
    if(type==='circle'){
      if(fill||stroke)pdf.circle(px(num('cx')),py(num('cy')),num('r')*sc,fill&&stroke?'FD':fill?'F':'S');
    }else if(type==='path'&&stroke){
      const tokens=(el.getAttribute('d')??'').match(/[MLZ]|-?[0-9]+(?:\.[0-9]+)?/g)??[];
      let cx=0,cy=0,sx=0,sy=0;
      for(let i=0;i<tokens.length;){
        const cmd=tokens[i++];
        if(cmd==='Z'){pdf.line(px(cx),py(cy),px(sx),py(sy));cx=sx;cy=sy;continue;}
        if(cmd!=='M'&&cmd!=='L')throw new Error('Định dạng đồ hình không được hỗ trợ.');
        const nx=Number(tokens[i++]),ny=Number(tokens[i++]);
        if(cmd==='M'){sx=nx;sy=ny;}else pdf.line(px(cx),py(cy),px(nx),py(ny));
        cx=nx;cy=ny;
      }
    }else if(type==='text'){
      const anchor=attr(el,'text-anchor','start');
      pdf.setFont('Report',attr(el,'font-weight','normal')==='bold'?'bold':'normal');
      pdf.setFontSize(Number(attr(el,'font-size','13'))*sc*72/25.4);
      pdf.setTextColor(...(fill??[37,50,59]));
      pdf.text(el.textContent??'',px(num('x')),py(num('y')),{align:anchor==='middle'?'center':anchor==='end'?'right':'left'});
    }
  }
}

export async function drawReportPage(pdf:jsPDF,page:HTMLElement):Promise<void> {
  const origin=page.getBoundingClientRect();
  const xx=(v:number)=>(v-origin.left)*xScale, yy=(v:number)=>(v-origin.top)*yScale;
  const useText=(style:CSSStyleDeclaration)=>{
    pdf.setFont('Report',Number.parseInt(style.fontWeight,10)>=600?'bold':'normal');
    pdf.setFontSize(parseFloat(style.fontSize)*72/96);
    pdf.setTextColor(...(rgb(style.color)??[37,50,59]));
    pdf.setCharSpace(0);
  };
  const drawLineText=(str:string,rect:{left:number;right:number;top:number},style:CSSStyleDeclaration)=>{
    if(!str.trim())return;
    useText(style);
    // Font sizes and CSS line widths are consistent; scale individual measured
    // fragments slightly so long text never crosses its original table cell.
    const desired=(rect.right-rect.left)*xScale;
    const actual=pdf.getTextWidth(str);
    const scale=actual>0 ? desired/actual : 1;
    pdf.text(str,xx(rect.left),yy(rect.top),{baseline:'top',horizontalScale: Math.max(.65,Math.min(1.45,scale))});
  };
  const text=(node:Text,style:CSSStyleDeclaration)=>{
    const value=node.data;if(!value.trim())return;
    const range=document.createRange();
    let current:{str:string;left:number;right:number;top:number}|null=null;
    const flush=()=>{if(current)drawLineText(current.str,current,style);current=null;};
    const add=(s:string,r:DOMRect)=>{
      if(r.width<.01 || r.height<.01 || !s)return;
      if(current && Math.abs(current.top-r.top)<1.2 && r.left>=current.right-1 && r.left-current.right<10) {
        current.str+=s;current.right=r.right;
      }else{flush();current={str:s,left:r.left,right:r.right,top:r.top};}
    };
    const part=(start:number,end:number)=>{
      range.setStart(node,start);range.setEnd(node,end);return Array.from(range.getClientRects()).filter(r=>r.width>.01&&r.height>.01);
    };
    for(const m of value.matchAll(/[^\s]+|[^\S\r\n]+|\r?\n/g)){
      const start=m.index!, token=m[0];
      if(token.includes('\n')){flush();continue;}
      const rects=part(start,start+token.length);
      if(rects.length===1)add(token,rects[0]);
      else if(rects.length>1){let pos=start; for(const c of token){const rs=part(pos,pos+c.length);if(rs.length)add(c,rs[0]);pos+=c.length;}}
    }
    flush();
  };
  const visit=async(el:Element):Promise<void>=>{
    const style=getComputedStyle(el);
    if(style.display==='none'||style.visibility==='hidden')return;
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height)return;
    if(el instanceof SVGElement && el.tagName.toLowerCase()==='svg'){
      drawPyramid(pdf, el, xx(r.left), yy(r.top), r.width*xScale, r.height*yScale);return;
    }
    const bg=rgb(style.backgroundColor);
    const x=xx(r.left),y=yy(r.top),w=r.width*xScale,h=r.height*yScale;
    if(bg){pdf.setFillColor(...bg);pdf.rect(x,y,w,h,'F');}
    const sides=[
      [style.borderTopWidth,style.borderTopColor,x,y,x+w,y],
      [style.borderRightWidth,style.borderRightColor,x+w,y,x+w,y+h],
      [style.borderBottomWidth,style.borderBottomColor,x,y+h,x+w,y+h],
      [style.borderLeftWidth,style.borderLeftColor,x,y,x,y+h],
    ] as const;
    for(const [weight,color,x1,y1,x2,y2] of sides){const width=parseFloat(weight);const c=rgb(color);if(c&&width>0){pdf.setDrawColor(...c);pdf.setLineWidth(width*xScale);pdf.line(x1,y1,x2,y2);}}
    if(el.tagName==='LI' && style.listStyleType!=='none'){
      useText(style);const ordered=el.parentElement?.tagName==='OL';const marker=ordered?String(Array.from(el.parentElement!.children).indexOf(el)+1)+'.':'•';
      pdf.text(marker,x-3.5,y+1,{baseline:'top'});
    }
    for(const child of Array.from(el.childNodes)){
      if(child.nodeType===Node.TEXT_NODE)text(child as Text,style);
      else if(child.nodeType===Node.ELEMENT_NODE)await visit(child as Element);
    }
  };
  await visit(page);
}
