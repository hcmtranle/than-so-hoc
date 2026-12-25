import React from 'react';
import { FullNumerologyReport, analyzeName, calculateTimeNumbers, reduceNumber } from '../utils/numerology';
import { TuViChartReport, CungInfo } from '../utils/tuvi';
import { DualBirthHarmonizationReport } from '../utils/dualBirthHarmonization';
import type { CompatibilityResult, NameTrial } from '../utils/reportExtras';
import { buildReportPeriods, cycleThemes, dateLabel, vietnamToday } from '../utils/reportPeriods';
import { REPORT_CSS } from '../utils/reportLayout';
import numerologyKnowledge from '../data/numerologyKnowledge.json';

interface PrintableReportProps {
  numerology: FullNumerologyReport; tuvi: TuViChartReport; aiInterpretation: string | null;
  dualBirthReport?: DualBirthHarmonizationReport | null; isForPdf?: boolean;
  alignmentDate?: Date; compatibilityResult?: CompatibilityResult | null; nameTrial?: NameTrial; isSample?: boolean;
}
const sections = [
 ['overview','01. Tổng quan và các chỉ số cốt lõi'],
 ['dual','02. Dung hòa hai ngày sinh'],
 ['summary','03. Tổng hợp Đông - Tây'],
 ['numerology','04. Thần số học Pythagoras'],
 ['peaks','05. Bốn đỉnh cao cuộc đời'],
 ['karma','06. Nợ nghiệp và bài học cải thiện'],
 ['day','07. Điều chỉnh bản thân theo ngày'],
 ['week','08. Nhịp điệu 7 ngày / tuần'],
 ['month','09. Tháng cá nhân'],
 ['year','10. Năm cá nhân và 12 tháng'],
 ['three','11. Lộ trình 3 năm'],
 ['six','12. Lộ trình 6 năm và chu kỳ 9 năm'],
 ['tuvi','13. Lá số Tử Vi Đẩu Số và đại hạn'],
 ['compatibility','14. Hợp tuổi / tương hợp cặp đôi'],
 ['enhancer','15. Cải thiện tên gọi'],
 ['ai','16. Luận giải chuyên sâu AI'],
 ['sources','17. Nguồn tham khảo và giới hạn']
] as const;
const knowledge = numerologyKnowledge;
const lookup = <T,>(v: unknown, k: string): T | undefined => (v as Record<string,T>)[k];
const missing = (values: number[]) => values.length ? values.join(', ') : 'Không có';
const dateBirth = (d:{day:number;month:number;year:number}) => `${d.day}/${d.month}/${d.year}`;
const chunk = <T,>(a:T[], size:number) => Array.from({length:Math.ceil(a.length/size)},(_,i)=>a.slice(i*size,(i+1)*size));
const lesson: Record<number,string> = {
  1:'Rèn tính tự chủ, độc lập và tin vào khả năng của mình.',
  2:'Lắng nghe, hợp tác, kiên nhẫn và thấu cảm.',
  3:'Luyện giao tiếp, biểu đạt cảm xúc và óc hài hước.',
  4:'Rèn kỷ luật, ngăn nắp và kiên trì.',
  5:'Thích nghi với thay đổi, giữ tự do trong giới hạn.',
  6:'Chăm sóc gia đình và tôn trọng sự độc lập của người khác.',
  7:'Chủ động học hỏi, suy ngẫm và mở lòng.',
  8:'Quản lý thời gian, nguồn lực và trách nhiệm.',
  9:'Thực hành bao dung và đóng góp cho cộng đồng.'
};
const challenge: Record<number,string> = {
  0:'Tự chọn mục tiêu phù hợp và giữ kỷ luật.',1:'Lắng nghe; tránh áp đặt quan điểm.',2:'Điều tiết cảm xúc, kiên nhẫn.',3:'Giao tiếp xây dựng, giảm phê phán.',4:'Rèn nếp làm việc tỉ mỉ và kiên trì.',5:'Tự chủ trước thay đổi.',6:'Chia sẻ trách nhiệm, không kiểm soát quá mức.',7:'Học hỏi từ trải nghiệm và cởi mở.',8:'Sử dụng nguồn lực có trách nhiệm.'
};
const cungFocus: Record<string,string> = {
 'Mệnh':'Bản thể và cách nhìn về bản thân', 'Phụ Mẫu':'Quan hệ với cha mẹ', 'Phúc Đức':'Giá trị gia đình và đời sống tinh thần', 'Điền Trạch':'Môi trường sinh sống', 'Quan Lộc':'Công việc và sự nghiệp', 'Nô Bộc':'Quan hệ bạn bè, đồng nghiệp', 'Thiên Di':'Môi trường bên ngoài', 'Tật Ách':'Sức khỏe theo quan niệm truyền thống; không dùng để chẩn đoán', 'Tài Bạch':'Quản lý nguồn lực; không dùng để quyết định đầu tư', 'Tử Tức':'Quan hệ với con cái', 'Phu Thê':'Quan hệ bạn đời', 'Huynh Đệ':'Quan hệ anh chị em'
};
const Section = ({id,children}:{id:string;children:React.ReactNode}) =>
  <section data-report-section={id} data-report-title={sections.find(s=>s[0]===id)?.[1] ?? ''}>{children}</section>;
const Block = ({title,children,note=false,extra=''}:{title?:string;children:React.ReactNode;note?:boolean;extra?:string}) =>
  <div data-report-block className={`tsh-r-block ${note?'tsh-r-note':''} ${extra}`}>{title && <h3>{title}</h3>}{children}</div>;
const Data = ({rows}:{rows:[string,React.ReactNode][]}) => <>{rows.map(([label,val],i)=><div className="tsh-r-data" key={i}><span>{label}</span><strong>{val}</strong></div>)}</>;
const Table = ({headers,rows,widths}:{headers:string[];rows:React.ReactNode[][];widths?:string[]}) =>
  <table className="tsh-r-table"><thead><tr>{headers.map((h,i)=><th key={i} style={{width:widths?.[i]}}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table>;
const List = ({values}:{values:string[]}) => <ul>{values.map((v,i)=><li key={i}>{v}</li>)}</ul>;
const KPIs = ({values}:{values:[string,React.ReactNode][]}) => <div className="tsh-r-kpis">{values.map(([label,val])=><div className="tsh-r-kpi" key={label}><span>{label}</span><strong>{val}</strong></div>)}</div>;
const stars = (items:CungInfo['chinhTinh']) => items.map(s=>`${s.name}${s.dacTinh ? ' ('+s.dacTinh+')' : ''} · ${s.hanh}`).join('; ') || 'Không có';

function Pyramid({report}:{report:FullNumerologyReport}) {
  const points = [[162,230],[538,230],[350,140],[350,47]];
  const base = [report.input.month,report.input.day,report.input.year].map(n=>reduceNumber(n,{keepMaster:false}).finalNumber);
  return <svg width="100%" height="320" viewBox="0 0 700 320" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ 4 đỉnh cao kim tự tháp">
    <g stroke="#aa7736" strokeWidth="2.5" fill="none">
      <path d="M350 47 L162 230 L538 230 Z M162 230 L350 140 L538 230 M162 230 L68 290 L350 290 L162 230 M538 230 L350 290 L632 290 Z"/>
    </g>
    {points.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="24" fill="#fbf2e1" stroke="#a67436" strokeWidth="2.5"/>
      <text x={x} y={y+6} fontSize="19" fill="#704a23" fontWeight="bold" textAnchor="middle">{report.pyramids[i]?.formatted}</text>
      <text x={i===0?x-16:i===1?x+16:x} y={i===2?y+43:y-38} textAnchor={i===0?"end":i===1?"start":"middle"} fill="#43535a" fontSize="13">Đỉnh {i+1}: {report.pyramids[i]?.age}t ({report.pyramids[i]?.targetYear})</text>
    </g>)}
    {[68,350,632].map((x,i)=><g key={i}><circle cx={x} cy="290" r="19" fill="#eef2f1" stroke="#8c9a99"/><text x={x} y="295" fontSize="15" fill="#263a3a" textAnchor="middle">{base[i]}</text><text x={x} y="318" fontSize="11" fill="#43535a" textAnchor="middle">{['Tháng','Ngày','Năm'][i]}</text></g>)}
  </svg>;
}
function TuviGrid({tuvi}:{tuvi:TuViChartReport}) {
  const cells = [[5,1,1],[6,2,1],[7,3,1],[8,4,1],[4,1,2],[9,4,2],[3,1,3],[10,4,3],[2,1,4],[1,2,4],[0,3,4],[11,4,4]];
  return <div className="tsh-r-cung-grid">
    {cells.map(([idx,col,row])=>{const c=tuvi.cungs.find(x=>x.cungIndex===idx);return <div className="tsh-r-cung" key={idx} style={{gridColumn:col,gridRow:row,background:c?.isMenh?'#f8ecd4':c?.isThan?'#edf4f4':undefined}}><strong>{c?.cungName}{c?.isThan?' · Thân':''}</strong>{c?.cungCan} {c?.cungChi}<p>{c?.chinhTinh.map(s=>s.name+(s.dacTinh?' ('+s.dacTinh+')':'')).join(', ') || 'Vô chính diệu'}</p><div>Đại hạn: {c?.daiHan} tuổi</div></div>})}
    <div className="tsh-r-thienban"><strong>{tuvi.info.fullName}</strong><p>{tuvi.info.solarDate}<br/>{tuvi.info.lunarDate}</p><p>{tuvi.info.banMenh}<br/>{tuvi.info.cuc}</p><span>Chủ Mệnh: {tuvi.info.chuMenh}<br/>Chủ Thân: {tuvi.info.chuThan}</span></div>
  </div>;
}

/** Break AI's arbitrary prose into bounded blocks, preserving all text. */
export function splitReportText(text:string, max=950):string[] {
  const out:string[]=[]; let rest=text;
  while(rest.length>max) {let end=rest.lastIndexOf('\n', max); if(end<max/2)end=rest.lastIndexOf(' ',max); if(end<max/2)end=max; else end++; out.push(rest.slice(0,end));rest=rest.slice(end);}
  if(rest)out.push(rest);return out;
}

export const PrintableReport = React.memo(function PrintableReport({numerology:n, tuvi:t, aiInterpretation, dualBirthReport:dual, alignmentDate, compatibilityResult:match, nameTrial, isSample}: PrintableReportProps) {
  const {input,lifePath,nameAnalysis,aliasAnalysis,birthChart,arrows,pyramids}=n;
  const {info,cungs}=t;
  const selected=alignmentDate ?? vietnamToday();
  const periods=buildReportPeriods(n,t,selected);
  const d=periods.day, year=selected.getFullYear(), month=selected.getMonth()+1;
  const lp=lookup<{name:string;pages:string;traits:string;mission:string;remedies:string;careers:string}>(knowledge.lifePathNumbers,lifePath.formatted);
  const menh=cungs.find(c=>c.isMenh), than=cungs.find(c=>c.isThan);
  const trial=nameTrial ?? {name:input.fullName,alias:input.aliasName ?? ''};
  const trialAnalysis=analyzeName(trial.name), trialAlias=trial.alias.trim()?analyzeName(trial.alias):null;
  const remaining=trialAlias ? trialAnalysis.karmicLessons.filter(x=>trialAlias.karmicLessons.includes(x)) : trialAnalysis.karmicLessons;
  const nums:[string,React.ReactNode][] = [
    ['Chủ đạo',lifePath.formatted],['Ngày sinh',n.dayNumber.formatted],['Linh hồn',nameAnalysis.soulNumber.formatted],['Nhân cách / biểu đạt',nameAnalysis.personalityNumber.formatted],
    ['Sứ mệnh',nameAnalysis.destinyNumber.formatted],['Thái độ',n.attitudeNumber.formatted],['Trưởng thành',n.maturityNumber.formatted],['Năm cá nhân',periods.time.personalYearNumber]
  ];
  const yearRows=(ys:typeof periods.years)=>ys.map(y=>[y.year,y.personalYearNumber,cycleThemes[y.personalYearNumber]?.theme,cycleThemes[y.personalYearNumber]?.practice]);
  return <div className="tsh-report-source" id="printable-full-report" style={{width:700}} data-report-profile={input.fullName}>
    <style>{REPORT_CSS}</style>
    <Section id="cover">
      <Block extra="tsh-r-cover"><div className="tsh-r-kicker">HỒ SƠ CÁ NHÂN • PHIÊN BẢN TOÀN DIỆN</div><h1>Thần số học<br/>và Tử Vi Đẩu Số</h1><p>Tổng hợp Pythagoras và quan niệm phương Đông, dữ liệu hồ sơ và định hướng tự chiêm nghiệm theo thời gian.</p>
        <Data rows={[[ 'Đương số',input.fullName],['Ngày sinh',dateBirth(input)],['Tên thường gọi',input.aliasName || 'Không có'],['Giờ sinh',info.hasBirthHour?info.solarHour:'Không xác định'],['Ngày soi chiếu',dateLabel(selected)],['Ngày lập hồ sơ (VN)',dateLabel(vietnamToday())]]}/>
        {isSample && <p><strong>Hồ sơ minh họa:</strong> dữ liệu mẫu của ứng dụng.</p>}
      </Block>
      <Block title="Mục lục">{sections.map(([id,title])=><div className="tsh-r-toc" key={id}><span>{title}</span><b data-toc-page={id}>—</b></div>)}</Block>
      <Block note><p>Thông tin mang tính tham khảo văn hóa và tự khám phá, không phải đánh giá khoa học, dự báo chắc chắn hay căn cứ cho quyết định y tế, pháp lý, tài chính hoặc nghề nghiệp.</p></Block>
    </Section>
    <Section id="overview">
      <Block title="Hồ sơ đương số & thiên bàn"><Data rows={[[ 'Giới tính',info.gender],['Ngày sinh dương lịch',info.solarDate],['Âm lịch',info.lunarDate],['Can Chi',`${info.canChiYear} / ${info.canChiMonth} / ${info.canChiDay}`],['Giờ sinh',info.hasBirthHour?`${info.solarHour} – ${info.canChiHour}`:'Không xác định; lá số chỉ minh họa'],['Âm dương',info.amDuongNamNu],['Nạp âm',info.banMenh],['Cục',info.cuc],['Chủ Mệnh',info.chuMenh],['Chủ Thân',info.chuThan]]}/></Block>
      <Block title="Các con số chủ chốt"><KPIs values={nums}/><p className="tsh-r-muted">Các chỉ số thời gian được tính với ngày soi chiếu {dateLabel(selected)}. Những chỉ số còn lại dùng ngày sinh thực tế và họ tên đã tra cứu.</p></Block>
      {lp ? <Block title={lp.name}><h4>Đặc điểm theo trường phái</h4><p>{lp.traits}</p><h4>Mục đích sống</h4><p>{lp.mission}</p><h4>Khuynh hướng cần khắc phục</h4><p>{lp.remedies}</p><h4>Gợi ý nghề nghiệp để suy ngẫm</h4><p>{lp.careers}</p><p className="tsh-r-muted">Tham chiếu kho tri thức ứng dụng: trang {lp.pages}.</p></Block> : <Block title="Luận giải số chủ đạo"><p>Chỉ số {lifePath.formatted} đã được tính; kho tri thức hiện chưa có diễn giải riêng cho cách hiển thị này.</p></Block>}
      <Block title="Các bước rút gọn"><Table headers={['Chỉ số','Kết quả','Các bước tính']} widths={['30%','18%','52%']} rows={([['Chủ đạo',lifePath],['Ngày sinh',n.dayNumber],['Linh hồn',nameAnalysis.soulNumber],['Nhân cách',nameAnalysis.personalityNumber],['Sứ mệnh',nameAnalysis.destinyNumber],['Thái độ',n.attitudeNumber],['Trưởng thành',n.maturityNumber]] as const).map(([label,v])=>[label,v.formatted,v.intermediateSteps.join(' → ')])}/></Block>
    </Section>
    <Section id="dual">
      {dual?.hasDualBirth && dual.docBirth && dual.docNumerology ? <>
        <Block title="Đối chiếu ngày thực tế và ngày giấy tờ"><Table headers={['Chỉ số','Ngày thực tế','Ngày giấy tờ']} rows={[
          ['Ngày sinh',dateBirth(dual.realBirth),dateBirth(dual.docBirth)],['Số chủ đạo',dual.realNumerology.lifePath.formatted,dual.docNumerology.lifePath.formatted],['Số ngày sinh',dual.realNumerology.dayNumber.formatted,dual.docNumerology.dayNumber.formatted],['Năm cá nhân',calculateTimeNumbers(dual.realBirth.day,dual.realBirth.month,selected).personalYearNumber,calculateTimeNumbers(dual.docBirth.day,dual.docBirth.month,selected).personalYearNumber],['Trọng số quy ước',dual.harmonyAnalysis.coreWeight.realWeight+'%',dual.harmonyAnalysis.coreWeight.docWeight+'%']
        ]}/></Block>
        <Block title="Dung hòa theo mô hình ứng dụng"><KPIs values={[[ 'Điểm quy ước',dual.harmonyAnalysis.harmonyScore+'%']]}/><p><strong>{dual.harmonyAnalysis.energyDynamic}</strong></p><p>{dual.harmonyAnalysis.dualPersonaDescription}</p><Data rows={[[ 'Số bổ khuyết',missing(dual.harmonyAnalysis.bridgingNumbers)],['Số dư thừa',missing(dual.harmonyAnalysis.overloadedNumbers)]]}/><p className="tsh-r-muted">Điểm và trọng số là quy ước diễn giải, không phải chỉ số đo lường.</p></Block>
        <Block title="Nhịp điệu thời gian kép"><p>{dual.harmonyAnalysis.timeRhythmComparison.explanation}</p><h4>Gợi ý hành động theo ứng dụng</h4><List values={dual.harmonyAnalysis.actionAdvice}/></Block>
      </>:<Block note><p>Hồ sơ chỉ có một ngày sinh. Không phát sinh phân tích dung hòa; không tự giả định ngày sinh khác.</p></Block>}
    </Section>
    <Section id="summary">
      <Block title="Bức tranh tổng hợp hai trường phái"><Data rows={[[ 'Số chủ đạo',lifePath.formatted],['Sứ mệnh',nameAnalysis.destinyNumber.formatted],['Linh hồn',nameAnalysis.soulNumber.formatted],['Năm cá nhân',periods.time.personalYearNumber],['Bản mệnh',info.banMenh],['Cục / Âm dương',`${info.cuc} / ${info.amDuongNamNu}`],['Cung Mệnh',menh?`${menh.cungChi} – ${stars(menh.chinhTinh)}`:'Chưa xác định'],['Cung Thân',than?`${than.cungName} – ${than.cungChi}`:'Chưa xác định'],['Chủ Mệnh / Thân',`${info.chuMenh} / ${info.chuThan}`]]}/><p>Gợi ý đối chiếu: xem chủ đạo và bản mệnh như hai lăng kính văn hóa; so sánh số linh hồn với chủ đề cung Thân; xem năm cá nhân cùng giai đoạn cuộc đời. Không coi các liên hệ này là bằng chứng về năng lực hay số phận.</p></Block>
      {t.warning && <Block title="Lưu ý khi chưa xác định giờ sinh" note><p>{t.warning}</p></Block>}
      <Block title="Giờ sinh và cách cục theo dữ liệu ứng dụng"><p className="tsh-r-muted">Các cách gọi cát/hung, giờ sinh phạm là khái niệm tín ngưỡng, không nói lên sức khỏe hay rủi ro thực tế.</p><h4>Giờ sinh phạm</h4>{info.badHours?.length?info.badHours.map((h,i)=><p key={i}><strong>{h.name}:</strong> {h.description}</p>):<p>{info.hasBirthHour?'Không có mục ghi nhận trong thuật toán.':'Không đủ giờ sinh để đánh giá.'}</p>}</Block>
      {info.dacBietCachs?.length ? info.dacBietCachs.map((c,i)=><Block key={i} title={`Cách cục: ${c.name} (${c.type})`}><p>{c.description}</p></Block>):<Block title="Cách cục đặc biệt"><p>Không có mục ghi nhận trong kết quả hiện tại.</p></Block>}
    </Section>
    <Section id="numerology">
      <Block title="Biểu đồ ngày sinh (3 × 3)"><div className="tsh-r-grid2"><div><div className="tsh-r-matrix">{[3,6,9,2,5,8,1,4,7].map(i=><div className={`tsh-r-cell ${birthChart.counts[i]?'':'empty'}`} key={i}><strong>{birthChart.counts[i]?String(i).repeat(birthChart.counts[i]):'–'}</strong><span className="tsh-r-muted">Vị trí {i}{birthChart.isolatedNumbers.includes(i)?' · cô lập':''}</span></div>)}</div></div><div><h4>Trục trí não (3-6-9)</h4><p>Trí nhớ, tư duy, lý tưởng.</p><h4>Trục tinh thần (2-5-8)</h4><p>Cảm xúc, trực giác, yêu thương.</p><h4>Trục thể chất (1-4-7)</h4><p>Thực hành, tổ chức.</p><p><strong>Số thiếu:</strong> {missing(Object.keys(birthChart.counts).map(Number).filter(i=>!birthChart.counts[i]))}<br/><strong>Số cô lập:</strong> {missing(birthChart.isolatedNumbers)}</p></div></div></Block>
      <Block title="Sóng rung tên và bổ khuyết"><Data rows={[[ 'Tên đã chuẩn hóa',nameAnalysis.normalizedFullName],['Linh hồn (nguyên âm)',nameAnalysis.soulNumber.formatted],['Nhân cách (phụ âm)',nameAnalysis.personalityNumber.formatted],['Sứ mệnh (toàn bộ tên)',nameAnalysis.destinyNumber.formatted],['Tên thường gọi',aliasAnalysis?`${aliasAnalysis.normalizedFullName} · Sứ mệnh ${aliasAnalysis.destinyNumber.formatted}`:'Không có'],['Số thiếu trong tên',missing(nameAnalysis.karmicLessons)]]}/></Block>
      {chunk(nameAnalysis.letterDetails.flatMap(w=>w.letters.map(l=>[w.word,l.letter,l.value,l.isVowel?'Nguyên âm':'Phụ âm'])),15).map((rows,i)=><Block key={i} title="Đối chiếu chữ cái và số"><Table headers={['Từ','Chữ','Giá trị','Nhóm']} rows={rows}/></Block>)}
      {Object.keys(birthChart.counts).map(Number).filter(i=>birthChart.counts[i]>0).map(i=>{
        const dict=lookup<Record<string,string>>(knowledge.birthChartNumbers,String(i));const repeated=String(i).repeat(birthChart.counts[i]);const text=dict?.[repeated] ?? Object.entries(dict??{}).filter(([k])=>k.endsWith('+')&&repeated.length>=k.length-1).sort((a,b)=>b[0].length-a[0].length)[0]?.[1];
        return <Block key={i} title={`Ý nghĩa số ${repeated} trong biểu đồ`}><p>{text || 'Kho tri thức hiện không có diễn giải riêng cho số lần xuất hiện này.'}</p></Block>;
      })}
      {arrows.length?arrows.map(a=><Block key={a.key} title={`${a.name} · ${a.type==='present'?'Có mặt':'Trống'}`}><p>{a.description}</p>{a.action&&<p><strong>Gợi ý:</strong> {a.action}</p>}<p className="tsh-r-muted">Tham chiếu: trang {a.pages}</p></Block>):<Block title="Mũi tên cá tính"><p>Không có mũi tên hoàn chỉnh/trống được phát hiện.</p></Block>}
      {birthChart.isolatedNumbers.map(i=>{const x=lookup<{name:string;description:string;action:string;pages:string}>(knowledge.isolatedNumbers,String(i));return x?<Block key={i} title={x.name}><p>{x.description}</p><p><strong>Thực hành:</strong> {x.action}</p><p className="tsh-r-muted">Trang {x.pages}</p></Block>:null;})}
    </Section>
    <Section id="peaks">
      <Block title="Đồ hình bốn đỉnh cao (kim tự tháp)"><Pyramid report={n}/><p className="tsh-r-muted">Mỗi mốc là tuổi/năm theo mô hình Pythagoras của ứng dụng, không phải sự kiện chắc chắn. Lộ trình dùng ngày sinh thực tế.</p></Block>
      <Block title="Các chặng cuộc đời"><Table headers={['Chặng','Tuổi mốc','Năm mốc','Số đỉnh','Thử thách']} rows={pyramids.map(p=>[`Đỉnh ${p.peakNumber}`,p.age,p.targetYear,p.formatted,p.challengeValue])}/></Block>
      {pyramids.map(p=><Block key={p.peakNumber} title={`Đỉnh ${p.peakNumber} · ${p.age} tuổi · năm ${p.targetYear} · số ${p.formatted}`}><p>{p.meaning}</p><p><strong>Thử thách số {p.challengeValue}:</strong> {challenge[p.challengeValue] ?? 'Chiêm nghiệm những nhiệm vụ phù hợp hoàn cảnh.'}</p><p>Khoảng tham chiếu theo ứng dụng: {p.targetYear-1}–{p.targetYear+3}.</p></Block>)}
      <Block title="Sau đỉnh cuối"><p>Tiếp tục ứng dụng các chu kỳ năm cá nhân, xem lại mục tiêu và điều chỉnh theo tình hình thực tế. Không suy diễn tuổi thọ hay thời điểm xảy ra biến cố từ mô hình.</p></Block>
    </Section>
    <Section id="karma">
      {n.allKarmicDebts.length?n.allKarmicDebts.map(k=>{const item=lookup<{name:string;meaning:string;remedies:string}>(knowledge.karmicDebts,k);return <Block key={k} title={item?.name??k}><p>{item?.meaning}</p><p><strong>Hướng thực hành:</strong> {item?.remedies}</p></Block>}):<Block title="Nợ nghiệp theo thuật toán"><p>Không phát hiện nợ nghiệp 13/4, 14/5, 16/7 hoặc 19/1 trong các chỉ số đã tính.</p></Block>}
      <Block title="Bài học số thiếu từ họ tên">{nameAnalysis.karmicLessons.length?<Table headers={['Số thiếu','Gợi ý thực hành']} widths={['20%','80%']} rows={nameAnalysis.karmicLessons.map(i=>[i,lesson[i]])}/>:<p>Không phát hiện số thiếu trong tên.</p>}</Block>
      <Block note><p>Đây là ngôn ngữ tượng trưng của trường phái; không khẳng định người dùng có nợ, lỗi lầm, nghiệp quả hoặc bị trừng phạt.</p></Block>
    </Section>
    <Section id="day">
      <Block title={`Soi chiếu ngày ${d.dateString}`}><KPIs values={[[ 'Ngày cá nhân',d.personalDay],['Tháng cá nhân',d.personalMonth],['Năm cá nhân',d.personalYear],['Ngày vũ trụ',d.universalDay]]}/><h4>{d.dayTheme}</h4><p>{d.dayDescription}</p><Data rows={[[ 'Âm lịch',d.lunarDateString],['Can Chi · nạp âm',`${d.elemental.dayCanChi} · ${d.elemental.dayMenh}`],['Ngũ hành ngày / bản mệnh',`${d.elemental.dayHanh} / ${d.elemental.userHanh}`],['Tương quan',d.elemental.relationshipTitle]]}/><p>{d.elemental.relationshipMeaning}</p></Block>
      <Block title="Bốn trục năng lượng (điểm mô phỏng)">{Object.values(d.vectors).map(v=><div key={v.label}><div className="tsh-r-vector"><strong>{v.label}</strong><div className="tsh-r-bar"><i style={{width:v.score+'%'}}/></div><b>{v.score}/100</b></div><p className="tsh-r-muted">{v.description}</p></div>)}<p className="tsh-r-muted">Điểm quy ước của thuật toán, không phải kết quả đo thể chất/tâm lý.</p></Block>
      <Block title="Nên làm và cần lưu ý"><div className="tsh-r-grid2"><div><h4>Nên làm</h4><List values={d.positives}/></div><div><h4>Cần lưu ý</h4><List values={d.cautions}/></div></div></Block>
      <Block title={`Thực hành ngắn: ${d.microPractice.title} (${d.microPractice.duration})`}><ol>{d.microPractice.steps.map((s,i)=><li key={i}>{s}</li>)}</ol></Block>
      <Block title="Định hướng đóng góp và khẳng định tích cực"><p>{d.contributionGuidance.coreMessage}</p><h4>Hành động</h4><p>{d.contributionGuidance.actionSuggestion}</p><h4>Đóng góp cho cộng đồng</h4><p>{d.contributionGuidance.communityImpact}</p><h4>Lời khẳng định</h4><p>“{d.contributionGuidance.dailyAffirmation}”</p></Block>
    </Section>
    <Section id="week">
      <Block title={`Bảy ngày liên tiếp: ${periods.week[0].dateString} – ${periods.week[6].dateString}`}><p>Tuần cá nhân được tính theo công thức hiện hành của app; khoảng 7 ngày bắt đầu từ ngày soi chiếu. Nếu đi qua tuần/năm mới, từng ngày dùng chính ngày đó.</p><Table headers={['Ngày','Tuần / ngày cá nhân','Chủ đề','Ngũ hành']} widths={['23%','20%','35%','22%']} rows={periods.week.map(x=>[x.dateString,`${x.personalWeek} / ${x.personalDay}`,x.dayTheme,x.elemental.relationship])}/></Block>
      {periods.week.map(x=><Block key={x.dateString} title={`${x.dateString} · ngày số ${x.personalDay} · ${x.dayTheme}`}><p>{x.dayDescription}</p><p><strong>Gợi ý:</strong> {x.contributionGuidance.actionSuggestion}</p><p><strong>Thực hành:</strong> {x.microPractice.title} ({x.microPractice.duration})</p></Block>)}
    </Section>
    <Section id="month">
      <Block title={`Tháng ${month}/${year} · số ${periods.time.personalMonthNumber}`}><p><strong>Chủ đề chiêm nghiệm:</strong> {cycleThemes[periods.time.personalMonthNumber]?.theme}</p><p>{cycleThemes[periods.time.personalMonthNumber]?.practice}</p><p className="tsh-r-muted">Lịch trọn tháng dương lịch, từ ngày 1 tới ngày {periods.month.length}.</p></Block>
      {chunk(periods.month,10).map((days,i)=><Block key={i} title={`Lịch cá nhân: ${days[0].dateString} – ${days[days.length-1].dateString}`}><Table headers={['Ngày','Số ngày','Chủ đề','Tương quan']} widths={['22%','13%','43%','22%']} rows={days.map(x=>[x.dateString,x.personalDay,x.dayTheme,x.elemental.relationship])}/></Block>)}
    </Section>
    <Section id="year">
      <Block title={`Năm ${year} · năm cá nhân số ${periods.time.personalYearNumber}`}><KPIs values={[[ 'Năm thế giới',periods.time.worldYearNumber],['Năm cá nhân',periods.time.personalYearNumber],['Tháng soi chiếu',periods.time.personalMonthNumber],['Tuần soi chiếu',periods.time.personalWeekNumber]]}/><p>{periods.time.yearDescription}</p><p><strong>Gợi ý lập kế hoạch:</strong> {cycleThemes[periods.time.personalYearNumber]?.practice}</p></Block>
      {chunk(periods.months,6).map((ms,i)=><Block key={i} title={`Nhịp điệu tháng ${ms[0].month}–${ms[ms.length-1].month}/${year}`}><Table headers={['Tháng','Số tháng','Chủ đề','Gợi ý']} widths={['17%','14%','24%','45%']} rows={ms.map(x=>[`${x.month}/${year}`,x.personalMonthNumber,cycleThemes[x.personalMonthNumber]?.theme,cycleThemes[x.personalMonthNumber]?.practice])}/></Block>)}
    </Section>
    <Section id="three">
      <Block title={`Lộ trình 3 năm: ${year}–${year+2}`}><p>Tính từ năm chứa ngày soi chiếu; bao gồm năm hiện tại của khoảng thời gian và hai năm tiếp theo. Các chủ đề chỉ dùng để xây dựng câu hỏi tự chiêm nghiệm.</p><Table headers={['Năm','Số năm','Chủ đề','Gợi ý']} widths={['15%','13%','25%','47%']} rows={yearRows(periods.threeYears)}/></Block>
      {periods.threeYears.map(y=><Block key={y.year} title={`Năm ${y.year} · cá nhân số ${y.personalYearNumber}`}><p>{y.yearDescription}</p><p><strong>Thực hành:</strong> {cycleThemes[y.personalYearNumber]?.practice}</p></Block>)}
    </Section>
    <Section id="six">
      <Block title={`Lộ trình 6 năm: ${year}–${year+5}`}><p>Hai chặng 3 năm liên tiếp; đây là các khoảng lập kế hoạch do báo cáo quy ước, không phải chu kỳ mới của trường phái.</p><Table headers={['Năm','Số năm','Chủ đề','Gợi ý']} widths={['15%','13%','25%','47%']} rows={yearRows(periods.sixYears)}/></Block>
      {periods.sixYears.slice(3).map(y=><Block key={y.year} title={`Năm ${y.year} · cá nhân số ${y.personalYearNumber}`}><p>{y.yearDescription}</p><p><strong>Thực hành:</strong> {cycleThemes[y.personalYearNumber]?.practice}</p></Block>)}
      <Block title={`Chuỗi 9 năm: ${year}–${year+8}`}><Table headers={['Năm','Số năm','Chủ đề']} widths={['22%','20%','58%']} rows={periods.years.map(y=>[y.year,y.personalYearNumber,cycleThemes[y.personalYearNumber]?.theme])}/><p>Tiếp tục lặp theo công thức năm cá nhân; xem phần 05 và 13 cho các mốc dài hạn cuộc đời.</p></Block>
    </Section>
    <Section id="tuvi">
      {t.warning&&<Block note title="Giới hạn lá số"><p>{t.warning}</p></Block>}
      <Block title="Bản đồ 12 cung (4 × 4)"><TuviGrid tuvi={t}/><p className="tsh-r-muted">M/V/Đ/B/H: Miếu/Vượng/Đắc/Bình/Hãm theo quy ước truyền thống. Chi tiết tất cả sao được liệt kê ở các trang tiếp theo.</p></Block>
      {cungs.map(c=><Block key={c.cungIndex} title={`Cung ${c.cungName} · ${c.cungCan} ${c.cungChi}${c.isThan?' · Thân':''}`}><p><strong>Chủ đề:</strong> {cungFocus[c.cungName] ?? 'Theo lá số truyền thống'}</p><p><strong>Chính tinh:</strong> {stars(c.chinhTinh)}</p><p><strong>Phụ tinh:</strong> {stars(c.phuTinh)}</p><p><strong>Đại hạn:</strong> {c.daiHan}–{c.daiHan+9} tuổi (quy ước 10 năm).</p></Block>)}
      <Block title="Các đại hạn theo tuổi"><Table headers={['Khoảng tuổi','Cung','Chính tinh']} widths={['22%','24%','54%']} rows={[...cungs].sort((a,b)=>a.daiHan-b.daiHan).map(c=>[`${c.daiHan}–${c.daiHan+9}`,c.cungName,stars(c.chinhTinh)])}/><p className="tsh-r-muted">Không suy luận bệnh tật, tuổi thọ, tài chính hay biến cố chắc chắn từ lá số.</p></Block>
    </Section>
    <Section id="compatibility">
      {match?<><Block title="Kết quả tương hợp đã thực hiện"><Table headers={['Chỉ số','Người 1','Người 2']} rows={[[ 'Họ tên',match.p1.name,match.p2.name],['Ngày sinh',dateBirth(match.p1),dateBirth(match.p2)],['Chủ đạo',match.p1.lp,match.p2.lp],['Linh hồn',match.p1.soul,match.p2.soul],['Bản mệnh',match.p1.banMenh,match.p2.banMenh]]}/><p><strong>Điểm quy ước của app: {match.score}%.</strong> Không đo lường xác suất tương hợp thực tế.</p><p>{match.summary}</p></Block><Block note><p>Giữ dữ liệu người thứ hai chỉ khi có sự đồng ý chia sẻ. Kết quả không đủ để đánh giá quan hệ hoặc ra quyết định về con người.</p></Block></>:<Block note title="Chưa có kết quả tương hợp"><p>Chưa thực hiện đối chiếu hai người trong phiên hồ sơ này. Nhập thông tin và bấm đánh giá tại mục Hợp tuổi / Cặp đôi trước khi xuất lại PDF.</p></Block>}
    </Section>
    <Section id="enhancer">
      <Block title="Tên đang thử nghiệm"><Data rows={[[ 'Họ tên',trial.name || '(Chưa nhập)'],['Tên thường gọi',trial.alias || 'Không có'],['Linh hồn',trialAnalysis.soulNumber.formatted],['Nhân cách',trialAnalysis.personalityNumber.formatted],['Sứ mệnh',trialAnalysis.destinyNumber.formatted],['Số thiếu ban đầu',missing(trialAnalysis.karmicLessons)]]}/>{trialAlias&&<><h4>Phân tích tên bổ sung</h4><Data rows={[[ 'Sứ mệnh tên gọi',trialAlias.destinyNumber.formatted],['Số có thể bổ sung',missing(trialAnalysis.karmicLessons.filter(i=>!remaining.includes(i)))],['Số vẫn thiếu',missing(remaining)]]}/></>}</Block>
      <Block title="Nguyên tắc bổ sung"><p>Dùng ký tự trong tên thường gọi để thử đối chiếu những số chưa xuất hiện trong tên. Không có bằng chứng đổi tên làm thay đổi vận mệnh; có thể chọn thói quen thực tế để rèn luyện.</p>{remaining.length>0&&<Table headers={['Số','Gợi ý rèn luyện']} widths={['15%','85%']} rows={remaining.map(i=>[i,lesson[i]])}/>}</Block>
    </Section>
    <Section id="ai">
      {aiInterpretation ? splitReportText(aiInterpretation).map((text,i)=><Block key={i} title={i?'Luận giải AI (tiếp)':'Luận giải AI đã tạo trong phiên'}><div className="tsh-r-break-text">{text}</div></Block>):<Block note title="Chưa tạo luận giải AI"><p>Các mục khác vẫn đầy đủ và được tính độc lập. Nếu đã cấu hình API, có thể tạo luận giải tại tab AI rồi xuất PDF lại. Không tự tạo nội dung thay cho kết quả chưa có.</p></Block>}
    </Section>
    <Section id="sources">
      <Block title="Nguồn tham khảo ghi nhận trong ứng dụng"><List values={['Thay đổi cuộc sống với Nhân số học – Lê Đỗ Quỳnh Hương, phát triển từ David A. Phillips: số chủ đạo (tr. 22–62), biểu đồ (63–72), mũi tên (125–224), ngày sinh (225–253), chu kỳ (254–278), kim tự tháp (284–309), tên (310–358).','Lịch âm Việt Nam – Hồ Ngọc Đức: thuật toán chuyển đổi âm/dương lịch UTC+7.','Tử Vi Đẩu Số truyền thống: an sao, cung, nạp âm và đại hạn.']}/><p className="tsh-r-muted">Tham chiếu theo kho tri thức hiện có của app; chưa được thẩm định độc lập toàn bộ nguồn/trang.</p></Block>
      <Block title="Cách sử dụng hồ sơ" note><List values={['Chọn ngày soi chiếu trước khi xuất để đồng nhất các mốc thời gian.','Các lộ trình 3, 6 và 9 năm bắt đầu từ năm của ngày soi chiếu; dùng số năm cá nhân hiện có để lập kế hoạch, không thêm công thức bói toán mới.','Chỉ cung cấp dữ liệu cá nhân khi có quyền sử dụng. Tệp PDF được tạo trên thiết bị; người nhận có thể xem thông tin trong tệp.','Không dùng luận giải thay thế tư vấn chuyên môn, hoặc đánh giá năng lực, sức khỏe và số phận cá nhân.']}/></Block>
    </Section>
  </div>;
});
