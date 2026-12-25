import React from 'react';
import { FullNumerologyReport } from '../utils/numerology';
import { TuViChartReport, CungInfo } from '../utils/tuvi';
import { calculateDailyAlignment } from '../utils/dailyEnergy';
import { DualBirthHarmonizationReport } from '../utils/dualBirthHarmonization';
import numerologyKnowledge from '../data/numerologyKnowledge.json';

interface PrintableReportProps {
  numerology: FullNumerologyReport;
  tuvi: TuViChartReport;
  aiInterpretation: string | null;
  dualBirthReport?: DualBirthHarmonizationReport | null;
  isForPdf?: boolean;
}

// Bảng tra cứu ý nghĩa ngắn gọn của 12 cung Tử Vi khi lập báo cáo
const CUNG_DESCRIPTIONS: Record<string, string> = {
  'Mệnh': 'Bản thể, tính cách cốt lõi, tư chất thông tuệ, tướng mạo và mức độ thụ hưởng phúc thọ trong cả cuộc đời.',
  'Phụ Mẫu': 'Mối quan hệ với song thân phụ mẫu, gia đạo thời thơ ấu, phúc đức và sự nâng đỡ từ gia đình.',
  'Phúc Đức': 'Phúc trạch tổ tiên truyền lại, đời sống tâm linh, thọ yểu và khả năng hóa giải tai ương trong những lúc ngặt nghèo.',
  'Điền Trạch': 'Cơ nghiệp gia sản, nhà cửa đất đai, khả năng tích lũy bất động sản và môi trường sinh sống.',
  'Quan Lộc': 'Con đường công danh sự nghiệp, chức vị, học vấn, phong cách làm việc và mức độ thăng tiến xã hội.',
  'Nô Bộc': 'Mối quan hệ với bạn bè, đồng nghiệp, cấp dưới, đối tác làm ăn và khả năng quy tụ nhân tâm.',
  'Thiên Di': 'Môi trường xã hội bên ngoài, những chuyến đi xa, xuất ngoại, tài ngoại giao và vận may khi rời quê hương.',
  'Tật Ách': 'Sức khỏe cơ thể, các bệnh lý tiềm ẩn, tai ương tật ách cần phòng ngừa và cách dưỡng sinh phù hợp.',
  'Tài Bạch': 'Tiền tài vật chất, khả năng tạo ra thu nhập, phương thức quản lý tài chính và mức độ giàu có bền vững.',
  'Tử Tức': 'Đường con cái, số lượng, tư chất hậu duệ, sự hòa hợp và hiếu thuận của con cái với cha mẹ.',
  'Phu Thê': 'Duyên nợ trăm năm, tính cách và phẩm chất của người phối ngẫu, hạnh phúc và thử thách trong hôn nhân.',
  'Huynh Đệ': 'Tình cảm anh chị em ruột thịt, sự tương trợ giúp đỡ lẫn nhau và hòa khí trong nội tộc.',
};

// Khối hiển thị 1 Cung trong Lưới 4x4
const CungMiniCell: React.FC<{ cung?: CungInfo }> = ({ cung }) => {
  if (!cung) {
    return <div style={{ border: '1px solid #e5e7eb', minHeight: '68px', backgroundColor: '#f9fafb', borderRadius: '6px' }} />;
  }

  const isMenh = cung.isMenh;
  const isThan = cung.isThan;

  let bg = '#ffffff';
  let border = '1px solid #d1d5db';
  if (isMenh) {
    bg = '#fef3c7';
    border = '1.5px solid #b45309';
  } else if (isThan) {
    bg = '#f5f3ff';
    border = '1px solid #7c3aed';
  }

  return (
    <div
      style={{
        padding: '5px',
        backgroundColor: bg,
        border: border,
        borderRadius: '6px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '68px',
        fontSize: '8px',
        lineHeight: 1.2,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e7eb', paddingBottom: '2px', marginBottom: '3px' }}>
        <span style={{ fontWeight: 'bold', color: isMenh ? '#92400e' : '#1c1917', fontSize: '9px' }}>
          {cung.cungName}
          {isThan && <span style={{ marginLeft: '2px', color: '#7c3aed', fontSize: '7px' }}>(Thân)</span>}
        </span>
        <span style={{ color: '#6b7280', fontSize: '7.5px', fontFamily: 'monospace' }}>
          {cung.cungCan} {cung.cungChi}
        </span>
      </div>

      <div style={{ margin: '2px 0', minHeight: '22px' }}>
        {cung.chinhTinh.length > 0 ? (
          cung.chinhTinh.map((ct, idx) => (
            <div key={idx} style={{ color: '#b45309', fontWeight: 'bold', fontSize: '7.5px' }}>
              {ct.name} {ct.dacTinh ? `(${ct.dacTinh})` : ''}
            </div>
          ))
        ) : (
          <span style={{ color: '#9ca3af', fontStyle: 'italic', fontSize: '7.5px' }}>Vô chính diệu</span>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '2px', fontSize: '7px', color: '#6b7280' }}>
        <span>ĐH: <strong style={{ color: '#92400e' }}>{cung.daiHan}</strong></span>
        <span>{cung.phuTinh.length} sao phụ</span>
      </div>
    </div>
  );
};

export const PrintableReport: React.FC<PrintableReportProps> = ({
  numerology,
  tuvi,
  aiInterpretation,
  dualBirthReport,
  isForPdf = false,
}) => {
  const { input, lifePath, nameAnalysis, timeNumbers, pyramids, birthChart, arrows, allKarmicDebts, dayNumber, attitudeNumber, maturityNumber } =
    numerology;
  const { info, cungs } = tuvi;

  const lpKey = lifePath.formatted;
  const lpInfo = (numerologyKnowledge.lifePathNumbers as any)[lpKey];

  // Tính năng lượng ngày hôm nay
  const dailyData = calculateDailyAlignment(numerology, tuvi, new Date());

  // Tìm cung Mệnh và Thân
  const menhCung = cungs.find((c) => c.isMenh);
  const thanCung = cungs.find((c) => c.isThan);

  // Lấy các cung theo vị trí 4x4
  const getCungByIndex = (idx: number) => cungs.find((c) => c.cungIndex === idx);

  return (
    <div
      id="printable-full-report"
      style={{
        width: '800px',
        backgroundColor: '#ffffff',
        color: '#1c1917',
        padding: '36px',
        boxSizing: 'border-box',
        fontFamily: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        fontSize: '11px',
        lineHeight: 1.5,
        margin: '0 auto',
      }}
    >
      {/* KHUNG VIỀN VÀNG TRANG TRỌNG */}
      <div
        style={{
          border: '2px solid #b45309',
          padding: '24px',
          borderRadius: '12px',
          backgroundColor: '#ffffff',
        }}
      >
        {/* ========================================================= */}
        {/* 1. TRANG TIÊU ĐỀ & BÌA BÁO CÁO */}
        {/* ========================================================= */}
        <div style={{ borderBottom: '3px double #b45309', paddingBottom: '16px', marginBottom: '24px', textAlign: 'center' }}>
          <div style={{ color: '#b45309', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 'bold', marginBottom: '6px' }}>
            HỆ THỐNG PHÂN TÍCH TỔNG HỢP PHƯƠNG ĐÔNG & PHƯƠNG TÂY
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#78350f', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'Georgia, serif' }}>
            BÁO CÁO TOÀN DIỆN NHÂN SỐ HỌC & TỬ VI ĐẨU SỐ
          </h1>
          <p style={{ fontSize: '11px', color: '#4b5563', margin: '0' }}>
            Tổng hợp đồng bộ theo trường phái Pythagoras (TS. David A. Phillips) & Tử Vi Đẩu Số truyền thống
          </p>
          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '10px', color: '#6b7280' }}>
            <span>Đương số: <strong style={{ color: '#1c1917' }}>{input.fullName.toUpperCase()}</strong></span>
            <span>•</span>
            <span>Ngày lập báo cáo: <strong>{new Date().toLocaleDateString('vi-VN')}</strong></span>
            <span>•</span>
            <span>Mã hồ sơ: <strong>TSH-{input.year}{input.month.toString().padStart(2, '0')}{input.day.toString().padStart(2, '0')}</strong></span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* THÔNG TIN CÁ NHÂN ĐƯƠNG SỐ */}
        {/* ========================================================= */}
        <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '14px', marginBottom: '24px' }}>
          <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px', borderBottom: '1px dashed #fcd34d', paddingBottom: '4px' }}>
            HỒ SƠ CÁ NHÂN & THIÊN BÀN ĐƯƠNG SỐ
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', columnGap: '20px', rowGap: '8px', fontSize: '10.5px' }}>
            <div><span style={{ color: '#6b7280' }}>Họ và tên khai sinh:</span> <strong style={{ color: '#1c1917', textTransform: 'uppercase' }}>{input.fullName}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Tên gọi / Biệt danh:</span> <strong>{input.aliasName || 'Không có'}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Giới tính:</span> <strong>{info.gender}</strong> ({info.amDuongNamNu})</div>
            <div><span style={{ color: '#6b7280' }}>Ngày sinh dương lịch:</span> <strong style={{ color: '#92400e' }}>{input.day}/{input.month}/{input.year}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Ngày sinh âm lịch:</span> <strong>{info.lunarDate}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Giờ sinh:</span> <strong>{info.hasBirthHour ? `${info.solarHour} (Giờ ${info.canChiHour})` : 'Không xác định chính xác'}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Bản mệnh nạp âm:</span> <strong style={{ color: '#047857' }}>{info.banMenh}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Cục số:</span> <strong style={{ color: '#b45309' }}>{info.cuc}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Sao chủ Mệnh:</span> <strong>{info.chuMenh}</strong></div>
            <div><span style={{ color: '#6b7280' }}>Sao chủ Thân:</span> <strong>{info.chuThan}</strong></div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MỤC I: TỔNG HỢP GIAO THOA ĐÔNG - TÂY */}
        {/* ========================================================= */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #b45309', paddingBottom: '6px', marginBottom: '12px' }}>
            <span style={{ backgroundColor: '#78350f', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>MỤC I</span>
            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#78350f', margin: 0, textTransform: 'uppercase' }}>
              TỔNG LUẬN GIAO THOA PHƯƠNG ĐÔNG & PHƯƠNG TÂY
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '12px' }}>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '6px', fontSize: '11px' }}>
                ⭐ Tương quan số chủ đạo & bản mệnh:
              </div>
              <p style={{ margin: 0, fontSize: '10px', color: '#374151', textAlign: 'justify' }}>
                Đương số mang Con Số Chủ Đạo <strong>{lifePath.formatted}</strong> phối hợp với Bản Mệnh Tử Vi <strong>{info.banMenh}</strong> ({info.cuc}). Sự giao hòa giữa ý chí chủ động phương Tây và dòng vận khí phương Đông tạo nên nền tảng nội lực vững vàng. Khi phát huy đúng thế mạnh, đương số sẽ sớm đạt được sự tự chủ và hanh thông.
              </p>
            </div>

            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '6px', fontSize: '11px' }}>
                🏛️ Vị trí cung Mệnh & cung Thân:
              </div>
              <p style={{ margin: 0, fontSize: '10px', color: '#374151', textAlign: 'justify' }}>
                Cung Mệnh đóng tại <strong>{menhCung?.cungChi}</strong> ({menhCung?.chinhTinh.map(c => c.name).join(', ') || 'Vô chính diệu'}), chi phối nửa đầu cuộc đời. Cung Thân đóng tại <strong>{thanCung?.cungName}</strong> (Cung {thanCung?.cungChi}), quyết định hậu vận và thành tựu sau tuổi 32.
              </p>
            </div>
          </div>

          {/* Giờ sinh phạm & Cách cục đặc biệt */}
          <div style={{ border: '1px solid #fed7aa', backgroundColor: '#fff7ed', borderRadius: '8px', padding: '10px', fontSize: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontWeight: 'bold', color: '#c2410c' }}>Khảo sát giờ sinh phạm:</span>
              <span style={{ color: '#4b5563' }}>
                {info.badHours && info.badHours.length > 0
                  ? info.badHours.map(b => `${b.name} (${b.description})`).join('; ')
                  : 'Không phạm các giờ sinh hiểm (Kim Xà, Quan Sát, Dạ Đề). Bình an cát tường.'}
              </span>
            </div>
            {info.dacBietCachs && info.dacBietCachs.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #fdba74', paddingTop: '4px', marginTop: '4px' }}>
                <span style={{ fontWeight: 'bold', color: '#047857' }}>Cách cục Tử vi nổi bật:</span>
                <span style={{ color: '#1f2937' }}>
                  {info.dacBietCachs.map(c => `${c.name}: ${c.description}`).join('; ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* PHẦN ĐẶC BIỆT: DUNG HÒA 2 NGÀY SINH (NẾU CÓ) */}
        {dualBirthReport?.hasDualBirth && dualBirthReport.docBirth && (
          <div style={{ marginBottom: '24px', border: '1.5px solid #0284c7', backgroundColor: '#f0f9ff', borderRadius: '10px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #bae6fd', paddingBottom: '6px', marginBottom: '10px' }}>
              <span style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold' }}>CHUYÊN ĐỀ</span>
              <h3 style={{ fontSize: '13px', fontWeight: 'bold', color: '#0369a1', margin: 0, textTransform: 'uppercase' }}>
                DUNG HÒA HAI TRƯỜNG NĂNG LƯỢNG NGÀY SINH (THỰC TẾ & GIẤY TỜ)
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '10px', marginBottom: '8px' }}>
              <div style={{ backgroundColor: '#ffffff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e0f2fe' }}>
                <strong style={{ color: '#0369a1' }}>• Ngày sinh thực tế (70% Cốt lõi):</strong> {dualBirthReport.realBirth.day}/{dualBirthReport.realBirth.month}/{dualBirthReport.realBirth.year}
                <br />
                Số chủ đạo: <strong style={{ color: '#92400e' }}>Số {dualBirthReport.harmonyAnalysis.realLifePath}</strong>
              </div>
              <div style={{ backgroundColor: '#ffffff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e0f2fe' }}>
                <strong style={{ color: '#0369a1' }}>• Ngày sinh giấy tờ (30% Ngoại giao):</strong> {dualBirthReport.docBirth.day}/{dualBirthReport.docBirth.month}/{dualBirthReport.docBirth.year}
                <br />
                Số chủ đạo: <strong style={{ color: '#0284c7' }}>Số {dualBirthReport.harmonyAnalysis.docLifePath}</strong>
              </div>
            </div>

            <div style={{ fontSize: '9.5px', color: '#334155', lineHeight: 1.4, textAlign: 'justify' }}>
              <strong>Trạng thái tương quan:</strong> {dualBirthReport.harmonyAnalysis.energyDynamic} (Độ tương hợp {dualBirthReport.harmonyAnalysis.harmonyScore}%).
              <br />
              {dualBirthReport.harmonyAnalysis.dualPersonaDescription}
              {dualBirthReport.harmonyAnalysis.bridgingNumbers.length > 0 && (
                <div style={{ marginTop: '4px', color: '#047857' }}>
                  <strong>Số bổ khuyết từ giấy tờ:</strong> Các con số [{dualBirthReport.harmonyAnalysis.bridgingNumbers.join(', ')}] giúp lấp đầy thế trống trong biểu đồ ngày sinh thực tế của bạn.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MỤC II: HỆ THỐNG THẦN SỐ HỌC PYTHAGORAS TOÀN DIỆN */}
        {/* ========================================================= */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #b45309', paddingBottom: '6px', marginBottom: '12px' }}>
            <span style={{ backgroundColor: '#78350f', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>MỤC II</span>
            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#78350f', margin: 0, textTransform: 'uppercase' }}>
              HỆ THỐNG CHỈ SỐ NHÂN SỐ HỌC PYTHAGORAS TOÀN DIỆN
            </h2>
          </div>

          {/* 1. Con Số Chủ Đạo chi tiết */}
          <div style={{ border: '1.5px solid #d97706', borderRadius: '10px', padding: '14px', backgroundColor: '#fef3c7', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', color: '#92400e' }}>
                  CON SỐ CHỦ ĐẠO (LIFE PATH NUMBER)
                </span>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#78350f', fontFamily: 'Lora, Georgia, serif' }}>
                  Số {lifePath.formatted} - {lpInfo?.name || 'Trục năng lượng đời người'}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '9.5px', color: '#78350f', maxWidth: '240px' }}>
                Tổng ngày sinh: {input.day} + {input.month} + {input.year}
                <br />
                {lifePath.masterNumber ? 'Con số bậc thầy (Master Number) uy lực lớn' : 'Chỉ số quyết định 60% trường năng lượng'}
              </div>
            </div>

            {lpInfo && (
              <div style={{ fontSize: '10px', color: '#374151', lineHeight: 1.5, display: 'grid', gridTemplateColumns: '1fr', gap: '6px' }}>
                <div><strong>• Đặc điểm cốt lõi:</strong> {lpInfo.traits}</div>
                <div><strong>• Sứ mệnh cuộc đời:</strong> {lpInfo.mission}</div>
                <div><strong>• Khuynh hướng cần khắc phục:</strong> {lpInfo.remedies}</div>
                <div><strong>• Nghề nghiệp tương thích:</strong> {lpInfo.careers}</div>
              </div>
            )}
          </div>

          {/* 2. Bảng 6 chỉ số năng lượng cốt lõi */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#78350f', marginBottom: '6px' }}>
              Bảng 6 chỉ số năng lượng nền tảng:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', textAlign: 'center' }}>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#f9fafb' }}>
                <div style={{ fontSize: '8px', color: '#6b7280', textTransform: 'uppercase' }}>Số ngày sinh</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1c1917', margin: '2px 0' }}>{dayNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#9ca3af' }}>Năng khiếu bẩm sinh</div>
              </div>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#f9fafb' }}>
                <div style={{ fontSize: '8px', color: '#6b7280', textTransform: 'uppercase' }}>Số linh hồn</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1c1917', margin: '2px 0' }}>{nameAnalysis.soulNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#9ca3af' }}>Khát khao thầm kín</div>
              </div>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#f9fafb' }}>
                <div style={{ fontSize: '8px', color: '#6b7280', textTransform: 'uppercase' }}>Số nhân cách</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1c1917', margin: '2px 0' }}>{nameAnalysis.personalityNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#9ca3af' }}>Hình ảnh ngoại diện</div>
              </div>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#f9fafb' }}>
                <div style={{ fontSize: '8px', color: '#6b7280', textTransform: 'uppercase' }}>Số sứ mệnh</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1c1917', margin: '2px 0' }}>{nameAnalysis.destinyNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#9ca3af' }}>Đích đến cuộc đời</div>
              </div>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#f9fafb' }}>
                <div style={{ fontSize: '8px', color: '#6b7280', textTransform: 'uppercase' }}>Số thái độ</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1c1917', margin: '2px 0' }}>{attitudeNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#9ca3af' }}>Phản xạ trước biến cố</div>
              </div>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '8px 4px', backgroundColor: '#fef3c7' }}>
                <div style={{ fontSize: '8px', color: '#92400e', textTransform: 'uppercase' }}>Số trưởng thành</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#92400e', margin: '2px 0' }}>{maturityNumber.formatted}</div>
                <div style={{ fontSize: '7.5px', color: '#b45309' }}>Năng lực sau tuổi 35</div>
              </div>
            </div>
          </div>

          {/* 3. Bốn Đỉnh Cao Kim Tự Tháp */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#78350f', marginBottom: '6px' }}>
              Bốn đỉnh cao đời người (kim tự tháp Pythagoras & thử thách):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {pyramids.map((peak) => (
                <div key={peak.peakNumber} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px 8px', textAlign: 'center', backgroundColor: '#fafaf9' }}>
                  <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '11px' }}>Đỉnh cao {peak.peakNumber}</div>
                  <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '2px' }}>
                    {peak.age} tuổi (Năm {peak.targetYear})
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#b45309', margin: '4px 0', fontFamily: 'monospace' }}>
                    Số {peak.value}
                  </div>
                  <div style={{ fontSize: '8.5px', color: '#374151', lineHeight: 1.3, minHeight: '32px' }}>
                    {peak.meaning.split(':')[0]}
                  </div>
                  <div style={{ fontSize: '8px', color: '#b91c1c', marginTop: '4px', borderTop: '1px dashed #e5e7eb', paddingTop: '3px' }}>
                    Thử thách: Số {peak.challengeValue}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Mũi tên cá tính & Nợ nghiệp */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', fontSize: '10.5px', marginBottom: '6px' }}>
                Hệ thống mũi tên cá tính (biểu đồ ngày sinh):
              </div>
              {arrows.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '9.5px', color: '#374151', lineHeight: 1.4 }}>
                  {arrows.map((arr) => (
                    <li key={arr.key} style={{ marginBottom: '3px' }}>
                      <strong style={{ color: arr.type === 'present' ? '#047857' : '#b91c1c' }}>{arr.name}</strong> ({arr.type === 'present' ? 'Thế mạnh bẩm sinh' : 'Thế trống cần rèn luyện'})
                    </li>
                  ))}
                </ul>
              ) : (
                <div style={{ fontSize: '9.5px', color: '#6b7280' }}>Biểu đồ ngày sinh phân bổ cân bằng, không xuất hiện mũi tên 3 số đặc biệt.</div>
              )}
            </div>

            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', fontSize: '10.5px', marginBottom: '6px' }}>
                Khảo sát nợ nghiệp (Karmic Debts):
              </div>
              {allKarmicDebts.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '9.5px', color: '#991b1b', lineHeight: 1.4 }}>
                  {allKarmicDebts.map((debt) => (
                    <li key={debt} style={{ marginBottom: '3px' }}>
                      <strong>Nợ nghiệp {debt}:</strong> {(numerologyKnowledge.karmicDebts as any)[debt]?.name || 'Bài học cần tích lũy công đức'}
                    </li>
                  ))}
                </ul>
              ) : (
                <div style={{ fontSize: '9.5px', color: '#047857', fontWeight: '500' }}>
                  Không phát hiện các con số nợ nghiệp 13/4, 14/5, 16/7, 19/1. Tâm tính an lành.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MỤC III: BẢN ĐỒ LÁ SỐ TỬ VI ĐẨU SỐ 12 CUNG TOÀN DIỆN */}
        {/* ========================================================= */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #b45309', paddingBottom: '6px', marginBottom: '12px' }}>
            <span style={{ backgroundColor: '#78350f', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>MỤC III</span>
            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#78350f', margin: 0, textTransform: 'uppercase' }}>
              BẢN ĐỒ LÁ SỐ TỬ VI ĐẨU SỐ 12 CUNG TRUYỀN THỐNG
            </h2>
          </div>

          {/* SƠ ĐỒ LƯỚI 4x4 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gridTemplateRows: 'repeat(4, auto)',
              gap: '6px',
              padding: '10px',
              border: '2px solid #b45309',
              borderRadius: '10px',
              backgroundColor: '#fafaf9',
              marginBottom: '16px',
            }}
          >
            {/* Hàng 0: Tỵ (5), Ngọ (6), Mùi (7), Thân (8) */}
            <CungMiniCell cung={getCungByIndex(5)} />
            <CungMiniCell cung={getCungByIndex(6)} />
            <CungMiniCell cung={getCungByIndex(7)} />
            <CungMiniCell cung={getCungByIndex(8)} />

            {/* Hàng 1: Thìn (4) ở trái | THIÊN BÀN (col 2-3, row 2-3) | Dậu (9) ở phải */}
            <CungMiniCell cung={getCungByIndex(4)} />

            {/* THIÊN BÀN TRUNG TÂM */}
            <div
              style={{
                gridColumn: 'span 2',
                gridRow: 'span 2',
                border: '1.5px solid #b45309',
                backgroundColor: '#fffbeb',
                borderRadius: '8px',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                textAlign: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '8px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#92400e', fontWeight: 'bold' }}>
                  THIÊN BÀN TỬ VI ĐẨU SỐ
                </div>
                <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#78350f', marginTop: '2px' }}>
                  {info.fullName.toUpperCase()}
                </div>
                <div style={{ fontSize: '9px', color: '#6b7280' }}>
                  {info.amDuongNamNu} • Năm {info.canChiYear}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #fde68a', borderBottom: '1px solid #fde68a', padding: '6px 0', margin: '4px 0', fontSize: '8.5px', textAlign: 'left', lineHeight: 1.4 }}>
                <div>• Dương lịch: <strong>{info.solarDate}</strong> ({info.solarHour})</div>
                <div>• Âm lịch: <strong>{info.lunarDate}</strong> ({info.canChiHour})</div>
                <div>• Bản Mệnh: <strong style={{ color: '#047857' }}>{info.banMenh}</strong></div>
                <div>• Cục số: <strong style={{ color: '#92400e' }}>{info.cuc}</strong></div>
                <div>• Chủ Mệnh: <strong>{info.chuMenh}</strong> | Chủ Thân: <strong>{info.chuThan}</strong></div>
              </div>

              <div style={{ fontSize: '7.5px', color: '#9ca3af', fontStyle: 'italic' }}>
                Bản đồ sao lập theo thuật toán Lịch Âm Hồ Ngọc Đức
              </div>
            </div>

            <CungMiniCell cung={getCungByIndex(9)} />

            {/* Hàng 2: Mão (3) | (Thiên Bàn) | Tuất (10) */}
            <CungMiniCell cung={getCungByIndex(3)} />
            <CungMiniCell cung={getCungByIndex(10)} />

            {/* Hàng 3: Dần (2), Sửu (1), Tý (0), Hợi (11) */}
            <CungMiniCell cung={getCungByIndex(2)} />
            <CungMiniCell cung={getCungByIndex(1)} />
            <CungMiniCell cung={getCungByIndex(0)} />
            <CungMiniCell cung={getCungByIndex(11)} />
          </div>

          {/* BẢNG LUẬN GIẢI CHI TIẾT 12 CUNG LÁ SỐ */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#78350f', marginBottom: '8px' }}>
              Luận giải chi tiết cấu trúc toàn bộ 12 cung:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '9.5px' }}>
              {cungs.map((c) => {
                const isM = c.isMenh;
                const isT = c.isThan;
                const desc = CUNG_DESCRIPTIONS[c.cungName] || '';
                return (
                  <div
                    key={c.cungIndex}
                    style={{
                      border: isM ? '1.5px solid #b45309' : '1px solid #e5e7eb',
                      backgroundColor: isM ? '#fef3c7' : '#ffffff',
                      borderRadius: '6px',
                      padding: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px', borderBottom: '1px solid #e5e7eb', paddingBottom: '2px' }}>
                      <span style={{ fontWeight: 'bold', color: isM ? '#92400e' : '#1c1917', fontSize: '10.5px' }}>
                        Cung {c.cungName} ({c.cungCan} {c.cungChi})
                        {isM && ' [MỆNH]'}
                        {isT && ' [THÂN]'}
                      </span>
                      <span style={{ fontSize: '8px', color: '#6b7280' }}>Khởi ĐH: {c.daiHan} tuổi</span>
                    </div>

                    <div style={{ marginBottom: '3px' }}>
                      <span style={{ color: '#4b5563', fontWeight: '500' }}>Chính tinh: </span>
                      {c.chinhTinh.length > 0 ? (
                        c.chinhTinh.map((s, idx) => (
                          <strong key={idx} style={{ color: '#b45309' }}>
                            {s.name} {s.dacTinh ? `(${s.dacTinh})` : ''}{idx < c.chinhTinh.length - 1 ? ', ' : ''}
                          </strong>
                        ))
                      ) : (
                        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>Vô chính diệu</span>
                      )}
                    </div>

                    <div style={{ marginBottom: '3px', color: '#6b7280', fontSize: '8.5px' }}>
                      <span>Phụ tinh: </span>
                      {c.phuTinh.map(s => s.name).join(', ') || 'Không có'}
                    </div>

                    <div style={{ fontSize: '8.5px', color: '#374151', lineHeight: 1.3, fontStyle: 'normal' }}>
                      {desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MỤC IV: ĐIỀU CHỈNH BẢN THÂN THEO NHỊP ĐIỆU VŨ TRỤ */}
        {/* ========================================================= */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #b45309', paddingBottom: '6px', marginBottom: '12px' }}>
            <span style={{ backgroundColor: '#78350f', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>MỤC IV</span>
            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#78350f', margin: 0, textTransform: 'uppercase' }}>
              ĐIỀU CHỈNH BẢN THÂN THEO NHỊP ĐIỆU VŨ TRỤ & PHONG THỦY
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '10px', marginBottom: '12px' }}>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '4px' }}>🌿 Chu kỳ năm cá nhân {timeNumbers.personalYearNumber}:</div>
              <div style={{ color: '#374151', fontSize: '9px', lineHeight: 1.4 }}>
                Năm hiện tại mang rung động số <strong>{timeNumbers.personalYearNumber}</strong>. Đây là giai đoạn lý tưởng để củng cố nội lực, lên kế hoạch chiến lược và thích ứng linh hoạt trước những vận hội mới.
              </div>
            </div>

            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '4px' }}>⚡ Năng lượng hôm nay (ngày số {dailyData.personalDay}):</div>
              <div style={{ color: '#374151', fontSize: '9px', lineHeight: 1.4 }}>
                <strong>{dailyData.dayTheme}</strong>: {dailyData.dayDescription}. Ngũ hành: {dailyData.elemental.relationshipTitle}.
              </div>
            </div>

            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9' }}>
              <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '4px' }}>✨ Tâm niệm khẳng định ngày:</div>
              <div style={{ color: '#374151', fontSize: '9px', lineHeight: 1.4, fontStyle: 'italic' }}>
                "{dailyData.contributionGuidance.dailyAffirmation}"
              </div>
            </div>
          </div>

          {/* 4 Trục năng lượng (Tâm trí/Hành động/Cảm xúc/Tâm linh) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', fontSize: '9.5px', marginBottom: '12px' }}>
            {Object.values(dailyData.vectors).map((v, idx) => (
              <div key={idx} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '8px', backgroundColor: '#ffffff', textAlign: 'center' }}>
                <div style={{ fontWeight: 'bold', color: '#78350f' }}>{v.label}</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: v.color || '#1c1917', margin: '2px 0' }}>{v.score}/100</div>
                <div style={{ color: '#6b7280', fontSize: '8.5px', lineHeight: 1.3 }}>{v.description}</div>
              </div>
            ))}
          </div>

          {/* Tích cực nên phát huy / Thận trọng cần lưu ý */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '9.5px', marginBottom: '12px' }}>
            <div style={{ border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px', backgroundColor: '#f0fdf4' }}>
              <div style={{ fontWeight: 'bold', color: '#15803d', marginBottom: '4px' }}>✔ Nên phát huy hôm nay</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#374151', lineHeight: 1.5 }}>
                {dailyData.positives.map((p, idx) => <li key={idx}>{p}</li>)}
              </ul>
            </div>
            <div style={{ border: '1px solid #fed7aa', borderRadius: '8px', padding: '10px', backgroundColor: '#fff7ed' }}>
              <div style={{ fontWeight: 'bold', color: '#c2410c', marginBottom: '4px' }}>⚠ Cần thận trọng</div>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#374151', lineHeight: 1.5 }}>
                {dailyData.cautions.map((c, idx) => <li key={idx}>{c}</li>)}
              </ul>
            </div>
          </div>

          {/* Bài thực hành ngắn trong ngày */}
          <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', backgroundColor: '#fafaf9', fontSize: '9.5px' }}>
            <div style={{ fontWeight: 'bold', color: '#78350f', marginBottom: '4px' }}>
              🧘 Thực hành ngắn: {dailyData.microPractice.title} ({dailyData.microPractice.duration})
            </div>
            <ol style={{ margin: 0, paddingLeft: '16px', color: '#374151', lineHeight: 1.5 }}>
              {dailyData.microPractice.steps.map((s, idx) => <li key={idx}>{s}</li>)}
            </ol>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MỤC V: BẢN LUẬN GIẢI CHUYÊN SÂU TÍCH HỢP */}
        {/* ========================================================= */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #b45309', paddingBottom: '6px', marginBottom: '12px' }}>
            <span style={{ backgroundColor: '#78350f', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>MỤC V</span>
            <h2 style={{ fontSize: '14px', fontWeight: 'bold', color: '#78350f', margin: 0, textTransform: 'uppercase' }}>
              LUẬN GIẢI CHUYÊN SÂU TÍCH HỢP & LỜI KẾT
            </h2>
          </div>

          <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '14px', backgroundColor: '#fafaf9', fontSize: '10px', color: '#374151', lineHeight: 1.6, textAlign: 'justify' }}>
            {aiInterpretation ? (
              <div style={{ whiteSpace: 'pre-line' }}>{aiInterpretation}</div>
            ) : (
              <div>
                <p style={{ marginTop: 0 }}>
                  <strong>Lời kết tham khảo:</strong> Bản mệnh và những con số Pythagoras không sinh ra để định đoạt bất biến cuộc đời con người, mà là tấm bản đồ định vị giúp đương số thấu tỏ căn nguyên tính cách, nhận biết thời vận thăng trầm và phát huy tối đa tiềm năng tiềm ẩn.
                </p>
                <p>
                  Bằng việc kết hợp tinh hoa chiêm tinh Đông phương (Tử Vi Đẩu Số) với quy ước nhân số Tây phương (Pythagoras), đương số nắm trong tay chiếc chìa khóa để "Tri Mệnh - Thuận Mệnh - Lập Mệnh". Đức năng thắng số, tu tâm dưỡng tính chính là cội nguồn của mọi phước lành lâu dài.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* CHÂN TRANG BẢN IN */}
        {/* ========================================================= */}
        <div style={{ borderTop: '2px solid #e5e7eb', paddingTop: '12px', marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '8.5px', color: '#9ca3af' }}>
          <div>
            <strong>Hồ sơ Thần số học Pythagoras & lá số Tử vi Đẩu số phương Đông</strong>
            <br />
            Bản quyền thuật toán & dữ liệu © Than-so-hoc. Báo cáo tự động theo quy ước, không phải kết luận khoa học hoặc tư vấn y tế, pháp lý, tài chính.
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>Nội dung tham khảo · Tôn trọng quyền riêng tư</div>
            <div>Trang xuất bản độc quyền</div>
          </div>
        </div>
      </div>
    </div>
  );
};
