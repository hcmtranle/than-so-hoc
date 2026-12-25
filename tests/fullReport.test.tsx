import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe,expect,it } from 'vitest';
import { analyzeDualBirth } from '../src/utils/dualBirthHarmonization';
import { PrintableReport, splitReportText } from '../src/components/PrintableReport';
const one=analyzeDualBirth('Nguyễn Minh Anh',{day:10,month:3,year:1985,hour:8},undefined,'An','Nữ');
const two=analyzeDualBirth('Nguyễn Minh Anh',{day:10,month:3,year:1985}, {day:12,month:3,year:1985},'An','Nữ');
const render=(dual=one, ai:string|null=null)=>renderToStaticMarkup(<PrintableReport numerology={dual.realNumerology} tuvi={dual.tuvi} dualBirthReport={dual} alignmentDate={new Date(2028,1,29)} aiInterpretation={ai}/>);
describe('Full report content',()=>{
  it('renders cover and all 17 chapters without needing AI or visiting tabs',()=>{
    const html=render();
    expect(html.match(/data-report-section=/g)?.length).toBe(18);
    for(const id of ['overview','dual','summary','numerology','peaks','karma','day','week','month','year','three','six','tuvi','compatibility','enhancer','ai','sources']) expect(html).toContain(`data-report-section="${id}"`);
    for(const label of ['Biểu đồ ngày sinh','kim tự tháp','Bản đồ 12 cung','29/02/2028','2028–2030','2028–2033','2028–2036','Chưa tạo luận giải AI','Chưa có kết quả tương hợp','Không phát sinh phân tích dung hòa']) expect(html).toContain(label);
  });
  it('represents both distinct birth dates and uncertain hour',()=>{
    const html=render(two);
    expect(html).toContain('10/3/1985');expect(html).toContain('12/3/1985');expect(html).toContain('Không xác định');expect(html).toContain('Trọng số quy ước');
    expect(html).not.toContain('Không phát sinh phân tích dung hòa');
  });
  it('includes every chart house and peak and does not substitute a generic interpretation',()=>{
    const html=render();
    for(const c of one.tuvi.cungs)expect(html).toContain('Cung '+c.cungName);
    for(const p of one.realNumerology.pyramids)expect(html).toContain(String(p.targetYear));
  });
  it('preserves long AI prose in bounded chunks even without whitespace',()=>{
    const long=('Đây là một đoạn kiểm thử.\n').repeat(120)+'x'.repeat(2650);
    expect(splitReportText(long).join('')).toBe(long);
    expect(splitReportText(long).every(s=>s.length<=951)).toBe(true);
    expect(render(one,'Nội dung AI kiểm thử độc lập.')).toContain('Nội dung AI kiểm thử độc lập.');
  });
  it('prints the actual last comparison and name-trial data when supplied',()=>{
    const html=renderToStaticMarkup(<PrintableReport numerology={one.realNumerology} tuvi={one.tuvi} aiInterpretation={null} nameTrial={{name:'Tên thử nghiệm',alias:'Mây'}} compatibilityResult={{p1:{name:'A kiểm thử',day:1,month:1,year:1990,lp:'4',lpNum:4,banMenh:'Mộc',soul:'2'},p2:{name:'B kiểm thử',day:2,month:2,year:1991,lp:'5',lpNum:5,banMenh:'Kim',soul:'7'},score:80,summary:'Nhận xét thử nghiệm'}}/>);
    for(const value of ['A kiểm thử','B kiểm thử','2/2/1991','Nhận xét thử nghiệm','Tên thử nghiệm','Mây'])expect(html).toContain(value);
    expect(html).not.toContain('Chưa có kết quả tương hợp');
  });
});
