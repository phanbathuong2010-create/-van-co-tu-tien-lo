window.TuTien = window.TuTien || {};

TuTien.DATA = {
  STORAGE_KEY: 'vanco_tutien_3d_v1',

  ELEMENTS: {
    kim:  { name: 'Kim',  hex: 0xfbbf24, css: '#fbbf24', color: 'text-amber-300',   bg: 'bg-amber-950/60 border-amber-500/50',     beats: 'moc',  weakTo: 'hoa',  gen: 'thuy' },
    moc:  { name: 'Mộc',  hex: 0x10b981, css: '#34d399', color: 'text-emerald-300', bg: 'bg-emerald-950/60 border-emerald-500/50', beats: 'tho',  weakTo: 'kim',  gen: 'hoa'  },
    thuy: { name: 'Thủy', hex: 0x38bdf8, css: '#38bdf8', color: 'text-sky-300',     bg: 'bg-sky-950/60 border-sky-500/50',         beats: 'hoa',  weakTo: 'tho',  gen: 'moc'  },
    hoa:  { name: 'Hỏa',  hex: 0xf43f5e, css: '#fb7185', color: 'text-rose-300',    bg: 'bg-rose-950/60 border-rose-500/50',       beats: 'kim',  weakTo: 'thuy', gen: 'tho'  },
    tho:  { name: 'Thổ',  hex: 0xd97706, css: '#d97706', color: 'text-yellow-400',  bg: 'bg-yellow-950/60 border-yellow-600/50',   beats: 'thuy', weakTo: 'moc',  gen: 'kim'  }
  },

  ROOT_QUALITIES: [
    { id: 'pham',   name: 'Phàm Phẩm Linh Căn', mult: 1.0,  rateBonus: 0,  color: 'text-slate-300' },
    { id: 'dia',    name: 'Địa Phẩm Linh Căn',  mult: 1.35, rateBonus: 6,  color: 'text-sky-300' },
    { id: 'thien',  name: 'Thiên Phẩm Linh Căn',mult: 1.8,  rateBonus: 14, color: 'text-purple-300' },
    { id: 'hondon', name: 'Hỗn Độn Thánh Căn',  mult: 2.4,  rateBonus: 22, color: 'text-amber-400' }
  ],

  TALENTS: [
    { id: 'kien_tam',   name: 'Đạo Tâm Kiên Định', desc: 'Giảm 50% Tâm ma tích tụ, +8% tỷ lệ đột phá.', breakBonus: 8, karmaResist: 0.5 },
    { id: 'kiem_cot',   name: 'Thiên Sinh Kiếm Cốt', desc: '+15% Công kích và +10% bạo kích.', atkPct: 0.15, critBonus: 0.10 },
    { id: 'duoc_vuong', name: 'Đan Đạo Kỳ Tài', desc: '+18% tỷ lệ luyện đan & luyện khí thành công.', craftBonus: 18 },
    { id: 'linh_the',   name: 'Tiên Thiên Linh Thể', desc: '+22% tốc độ hấp thu linh khí và +15% linh lực.', xpPct: 0.22, mpPct: 0.15 },
    { id: 'than_toc',   name: 'Ngự Phong Chi Thể', desc: '+25% Tốc độ thân pháp và né tránh.', spdPct: 0.25 }
  ],

  TITLES: [
    { id: 'tan_tu',     name: 'Phàm Trần Tán Tu',   minRealm: 0,  bonus: { atk: 0,   def: 0,   spd: 0,  xpPct: 0 } },
    { id: 'nhap_mon',   name: 'Nhập Đạo Đệ Tử',     minRealm: 3,  bonus: { atk: 12,  def: 8,   spd: 4,  xpPct: 0.05 } },
    { id: 'truc_co_tu', name: 'Trúc Cơ Chân Nhân',   minRealm: 9,  bonus: { atk: 45,  def: 30,  spd: 12, xpPct: 0.12 } },
    { id: 'kim_dan_to', name: 'Kim Đan Lão Tổ',     minRealm: 12, bonus: { atk: 140, def: 95,  spd: 28, xpPct: 0.20 } },
    { id: 'nguyen_anh', name: 'Nguyên Anh Chí Tôn', minRealm: 15, bonus: { atk: 360, def: 240, spd: 55, xpPct: 0.30 } },
    { id: 'tien_ton',   name: 'Vạn Cổ Tiên Tôn',    minRealm: 17, bonus: { atk: 900, def: 600, spd: 120, xpPct: 0.50 } },
    { id: 'hop_the_quan', name: 'Hợp Thể Đạo Quân',   minRealm: 19, bonus: { atk: 2200, def: 1500, spd: 200, xpPct: 0.70 } },
    { id: 'phi_thang_to', name: 'Phi Thăng Đạo Tổ',   minRealm: 21, bonus: { atk: 5800, def: 3400, spd: 320, xpPct: 1.00 } }
  ],

  APPEARANCES: {
    robeColors: [
      { id: 'thanh_van', name: 'Thanh Vân Bạch Bào', robe: 0xdbeafe, trim: 0x0ea5e9 },
      { id: 'huyen_vu',  name: 'Huyền Vũ Mặc Bào',   robe: 0x1e293b, trim: 0xfbbf24 },
      { id: 'xich_diem', name: 'Xích Diễm Chu Bào',  robe: 0x7f1d1d, trim: 0xf97316 },
      { id: 'phat_ngoc', name: 'Phỉ Thúy Tiên Bào',  robe: 0x064e3b, trim: 0x34d399 },
      { id: 'tu_kim',    name: 'Tử Kim Đế Bào',      robe: 0x4c1d95, trim: 0xfacc15 }
    ],
    hairStyles: [
      { id: 'bui_cao',  name: 'Búi Tóc Đạo Quán' },
      { id: 'toc_dai',  name: 'Tóc Dài Phiêu Dật' },
      { id: 'vuong_mao',name: 'Kim Quan Vương Mão' }
    ],
    auraStyles: [
      { id: 'tinh_hoa', name: 'Tinh Hoa Linh Khí' },
      { id: 'kiem_tran',name: 'Vạn Kiếm Quy Tông' },
      { id: 'lien_hoa', name: 'Thanh Liên Hộ Thể' }
    ]
  },

  REALMS: [
    { name: 'Luyện Khí Tầng 1',  reqXp: 100,     baseRate: 90, hp: 140,   mp: 50,   atk: 16,   def: 7,    spd: 12,  lifespan: 120, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 2',  reqXp: 190,     baseRate: 86, hp: 180,   mp: 65,   atk: 21,   def: 10,   spd: 14,  lifespan: 126, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 3',  reqXp: 340,     baseRate: 83, hp: 230,   mp: 80,   atk: 27,   def: 13,   spd: 16,  lifespan: 133, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 4',  reqXp: 580,     baseRate: 79, hp: 290,   mp: 100,  atk: 34,   def: 17,   spd: 18,  lifespan: 141, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 5',  reqXp: 950,     baseRate: 75, hp: 360,   mp: 125,  atk: 43,   def: 22,   spd: 21,  lifespan: 150, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 6',  reqXp: 1500,    baseRate: 71, hp: 450,   mp: 155,  atk: 54,   def: 28,   spd: 24,  lifespan: 160, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 7',  reqXp: 2400,    baseRate: 67, hp: 560,   mp: 190,  atk: 67,   def: 35,   spd: 27,  lifespan: 171, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 8',  reqXp: 3800,    baseRate: 63, hp: 700,   mp: 230,  atk: 83,   def: 43,   spd: 31,  lifespan: 183, major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 9',  reqXp: 5800,    baseRate: 59, hp: 880,   mp: 280,  atk: 102,  def: 53,   spd: 35,  lifespan: 196, major: false, tribulation: 0 },
    { name: 'Trúc Cơ Sơ Kỳ',     reqXp: 10000,   baseRate: 48, hp: 1350,  mp: 420,  atk: 155,  def: 82,   spd: 46,  lifespan: 260, major: true,  tribulation: 3 },
    { name: 'Trúc Cơ Trung Kỳ',  reqXp: 17000,   baseRate: 53, hp: 1750,  mp: 520,  atk: 195,  def: 105,  spd: 52,  lifespan: 300, major: false, tribulation: 0 },
    { name: 'Trúc Cơ Hậu Kỳ',    reqXp: 28000,   baseRate: 49, hp: 2300,  mp: 660,  atk: 250,  def: 135,  spd: 60,  lifespan: 350, major: false, tribulation: 0 },
    { name: 'Kim Đan Sơ Kỳ',     reqXp: 48000,   baseRate: 38, hp: 3400,  mp: 980,  atk: 375,  def: 200,  spd: 78,  lifespan: 600, major: true,  tribulation: 5 },
    { name: 'Kim Đan Trung Kỳ',  reqXp: 82000,   baseRate: 42, hp: 4400,  mp: 1220, atk: 475,  def: 255,  spd: 88,  lifespan: 700, major: false, tribulation: 0 },
    { name: 'Kim Đan Hậu Kỳ',    reqXp: 135000,  baseRate: 38, hp: 5700,  mp: 1550, atk: 600,  def: 325,  spd: 100, lifespan: 820, major: false, tribulation: 0 },
    { name: 'Nguyên Anh Sơ Kỳ',  reqXp: 230000,  baseRate: 30, hp: 8500,  mp: 2300, atk: 900,  def: 480,  spd: 130, lifespan: 1300, major: true,  tribulation: 7 },
    { name: 'Nguyên Anh Hậu Kỳ', reqXp: 400000,  baseRate: 32, hp: 11800, mp: 3100, atk: 1240, def: 660,  spd: 155, lifespan: 1600, major: false, tribulation: 0 },
    { name: 'Hóa Thần Chi Cảnh', reqXp: 720000,  baseRate: 25, hp: 19000, mp: 5000, atk: 1950, def: 1050, spd: 210, lifespan: 2600, major: true,  tribulation: 9 },
    { name: 'Luyện Hư Sơ Kỳ',    reqXp: 1300000, baseRate: 22, hp: 30000, mp: 8000, atk: 3000, def: 1600, spd: 270, lifespan: 4500, major: true,  tribulation: 9 },
    { name: 'Hợp Thể Chi Cảnh',  reqXp: 2400000, baseRate: 18, hp: 48000, mp: 13000,atk: 4800, def: 2600, spd: 340, lifespan: 8000, major: true,  tribulation: 9 },
    { name: 'Đại Thừa Chi Cảnh', reqXp: 4500000, baseRate: 15, hp: 78000, mp: 21000,atk: 7800, def: 4200, spd: 430, lifespan: 15000, major: true,  tribulation: 9 },
    { name: 'Độ Kiếp Phi Thăng', reqXp: 9000000, baseRate: 12, hp: 130000,mp: 36000,atk: 13000,def: 7200, spd: 560, lifespan: 30000, major: true,  tribulation: 12 }
  ],

  PLACES: [
    { id: 'thon',    name: 'Phàm Trần Linh Mạch', minRealm: 0,  mult: 1.0, desc: 'Linh khí mỏng manh nhưng yên bình, thích hợp nhập môn.' },
    { id: 'tongmon', name: 'Tông Môn Động Phủ',   minRealm: 3,  mult: 1.6, desc: 'Tụ Linh Trận sơ cấp, tăng 60% tốc độ hấp thu.' },
    { id: 'linhson', name: 'Thái Cổ Linh Sơn',    minRealm: 9,  mult: 2.5, desc: 'Linh khí nồng đậm, cần Trúc Cơ mới chịu nổi.' },
    { id: 'tientri', name: 'Dao Trì Tiên Mạch',   minRealm: 12, mult: 3.8, desc: 'Thánh địa Kim Đan, linh khí hóa lỏng.' },
    { id: 'hukhong', name: 'Hư Không Đạo Tràng',  minRealm: 18, mult: 6.2, desc: 'Đạo vận thiên địa hội tụ, chỉ bậc Luyện Hư mới cảm ngộ.' }
  ],

  ART_CATEGORIES: {
    chu_tu:    'Công Pháp Chủ Tu',
    phu_tu:    'Công Pháp Phụ Tu',
    tam_phap:  'Tâm Pháp',
    than_phap: 'Thân Pháp',
    luyen_the: 'Luyện Thể',
    bi_thuat:  'Bí Thuật',
    than_thong:'Thần Thông'
  },

  ARTS: [
    { id: 'dan_khi_quyet',   cat: 'chu_tu',    name: 'Thái Thanh Dẫn Khí Quyết', grade: 'Hoàng Giai Thượng Phẩm', el: 'moc',  minRealm: 0,  minComp: 10, baseCost: 25,  maxLv: 10, xpMult: 0.20, hp: 15,  mp: 10,  atk: 4,   def: 2,  spd: 1,  desc: 'Công pháp chủ tu nhập môn, điều hòa kinh mạch tăng tốc tu luyện.' },
    { id: 'ngu_hanh_luan',   cat: 'chu_tu',    name: 'Ngũ Hành Hỗn Nguyên Kinh', grade: 'Huyền Giai Cực Phẩm',   el: 'kim',  minRealm: 5,  minComp: 18, baseCost: 110, maxLv: 10, xpMult: 0.32, hp: 40,  mp: 28,  atk: 14,  def: 8,  spd: 3,  pre: { id: 'dan_khi_quyet', lv: 3 }, desc: 'Chủ tu ngũ hành tương sinh, bứt phá tu vi mạnh mẽ.' },
    { id: 'cuu_chuyen_tien', cat: 'chu_tu',    name: 'Cửu Chuyển Tiên Quyết',    grade: 'Thiên Giai Cực Phẩm',   el: 'thuy', minRealm: 12, minComp: 26, baseCost: 520, maxLv: 10, xpMult: 0.50, hp: 150, mp: 100, atk: 55,  def: 30, spd: 10, pre: { id: 'ngu_hanh_luan', lv: 4 }, desc: 'Công pháp tiên gia chí cao, chuyển hóa linh khí thuần khiết.' },
    { id: 'thanh_moc_phu', regen: 0.12,   cat: 'phu_tu',    name: 'Thanh Mộc Trường Sinh Công', grade: 'Huyền Giai Trung Phẩm', el: 'moc',  minRealm: 2,  minComp: 12, baseCost: 60,  maxLv: 10, xpMult: 0.16, hp: 35,  mp: 15,  atk: 5,   def: 6,  spd: 2,  desc: 'Phụ tu dưỡng sinh, tăng tốc độ hồi phục sinh lực mỗi tầng.' },
    { id: 'tu_linh_tam', karmaCut: 0.06,     cat: 'tam_phap',  name: 'Tĩnh Tâm Minh Đạo Quyết',    grade: 'Huyền Giai Thượng Phẩm',el: 'thuy', minRealm: 3,  minComp: 16, baseCost: 85,  maxLv: 10, xpMult: 0.14, hp: 20,  mp: 40,  atk: 6,   def: 5,  spd: 2,  desc: 'Ổn định đạo tâm, giảm mạnh Tâm ma và tăng giới hạn Linh lực.' },
    { id: 'luyen_phong_bo',  cat: 'than_phap', name: 'Ngự Phong Cửu Bộ',           grade: 'Địa Giai Hạ Phẩm',      el: 'moc',  minRealm: 4,  minComp: 15, baseCost: 95,  maxLv: 10, xpMult: 0.08, hp: 15,  mp: 15,  atk: 8,   def: 4,  spd: 12, desc: 'Thân pháp phiêu dật, tăng tốc độ xuất chiêu và khả năng né đòn.' },
    { id: 'bat_diet_than',   cat: 'luyen_the', name: 'Bất Diệt Kim Thân Quyết',    grade: 'Địa Giai Thượng Phẩm',  el: 'tho',  minRealm: 6,  minComp: 14, baseCost: 160, maxLv: 10, xpMult: 0.10, hp: 120, mp: 10,  atk: 12,  def: 24, spd: 2,  desc: 'Tôi luyện nhục thân kim cương bất hoại, tăng giáp và sinh lực cực lớn.' },
    { id: 'huyen_hoa_bi',    cat: 'bi_thuat',  name: 'Phần Huyết Đốt Hồn Thuật',   grade: 'Địa Giai Cực Phẩm',     el: 'hoa',  minRealm: 8,  minComp: 20, baseCost: 220, maxLv: 8,  xpMult: 0.12, hp: 25,  mp: 30,  atk: 35,  def: 6,  spd: 8,  desc: 'Bí thuật kích phát tiềm năng bùng nổ công kích trong thời gian ngắn.' },
    { id: 'cuu_tieu_loi',    cat: 'than_thong',name: 'Cửu Tiêu Thần Lôi Ấn',       grade: 'Thiên Giai Thượng Phẩm',el: 'kim',  minRealm: 10, minComp: 24, baseCost: 380, maxLv: 8,  xpMult: 0.18, hp: 60,  mp: 70,  atk: 65,  def: 18, spd: 12, desc: 'Thần thông dẫn thiên lôi giáng thế, uy lực chấn nhiếp quần ma.' },

    /* 1.6.0: công pháp cảnh giới cao (mỗi 2-3 cảnh giới một bậc) */
    { id: 'bang_phach_kinh', cat: 'chu_tu',    name: 'Huyền Băng Chân Kinh',      grade: 'Thiên Giai Cực Phẩm',   el: 'thuy', minRealm: 13, minComp: 30, baseCost: 900,   maxLv: 10, xpMult: 0.62, hp: 320,  mp: 200,  atk: 85,   def: 48,   spd: 14,  pre: { id: 'cuu_chuyen_tien', lv: 5 }, desc: 'Chủ tu hàn băng, ngưng tụ băng tâm, tốc độ hấp thu linh khí vượt xa các công pháp Kim Đan.' },
    { id: 'thanh_dang_bo',   cat: 'than_phap', name: 'Thanh Đằng Phi Vân Bộ',     grade: 'Tiên Giai Hạ Phẩm',     el: 'moc',  minRealm: 15, minComp: 32, baseCost: 2200,  maxLv: 10, xpMult: 0.10, hp: 420,  mp: 260,  atk: 160,  def: 90,   spd: 46,  pre: { id: 'luyen_phong_bo', lv: 6 }, desc: 'Mượn lực dây leo cổ thụ phóng người như mây bay, tốc độ và khả năng né đòn vượt trội.' },
    { id: 'van_moc_xuan',    cat: 'phu_tu',    name: 'Vạn Mộc Phùng Xuân Quyết',  grade: 'Tiên Giai Hạ Phẩm',     el: 'moc',  minRealm: 16, minComp: 34, baseCost: 3000,  maxLv: 10, xpMult: 0.34, hp: 900,  mp: 420,  atk: 130,  def: 120,  spd: 20,  regen: 0.18, pre: { id: 'thanh_moc_phu', lv: 6 }, desc: 'Phụ tu thuần mộc khí, sinh cơ dồi dào, hồi phục Sinh lực cực nhanh.' },
    { id: 'chien_than_the',  cat: 'luyen_the', name: 'Chiến Thần Bất Hoại Thể',   grade: 'Tiên Giai Trung Phẩm',  el: 'hoa',  minRealm: 17, minComp: 36, baseCost: 7500,  maxLv: 10, xpMult: 0.14, hp: 2600, mp: 300,  atk: 420,  def: 420,  spd: 30,  pre: { id: 'bat_diet_than', lv: 8 }, desc: 'Luyện thể theo di cốt chiến thần thượng cổ, thân bất hoại, công thủ song toàn.' },
    { id: 'hoang_tuyen_hon', cat: 'bi_thuat',  name: 'Hoàng Tuyền Phệ Hồn Thuật', grade: 'Tiên Giai Thượng Phẩm', el: 'thuy', minRealm: 19, minComp: 40, baseCost: 20000, maxLv: 8,  xpMult: 0.16, hp: 2000, mp: 1200, atk: 900,  def: 260,  spd: 60,  pre: { id: 'huyen_hoa_bi', lv: 6 }, desc: 'Bí thuật mượn lực Hoàng Tuyền nuốt hồn địch thủ, bùng nổ công kích kinh người.' },
    { id: 'bi_ngan_tam',     cat: 'tam_phap',  name: 'Bỉ Ngạn Tĩnh Tâm Kinh',     grade: 'Tiên Giai Thượng Phẩm', el: 'moc',  minRealm: 20, minComp: 42, baseCost: 26000, maxLv: 10, xpMult: 0.30, hp: 3200, mp: 3000, atk: 560,  def: 520,  spd: 48,  karmaCut: 0.08, pre: { id: 'tu_linh_tam', lv: 8 }, desc: 'Tâm pháp của người đã qua bờ bên kia, Tâm ma khó xâm nhập, Linh lực mênh mông.' },
    { id: 'loi_de_quyet',    cat: 'than_thong',name: 'Cửu Thiên Lôi Đế Quyết',    grade: 'Hỗn Độn Thánh Giai',    el: 'kim',  minRealm: 21, minComp: 46, baseCost: 70000, maxLv: 8,  xpMult: 0.20, hp: 6000, mp: 3500, atk: 2000, def: 800,  spd: 90,  pre: { id: 'cuu_tieu_loi', lv: 6 }, desc: 'Thần thông tối thượng, gọi Lôi Đế giáng thế, một đòn phá núi diệt thành.' },
    { id: 'hon_don_kinh',    cat: 'chu_tu',    name: 'Hỗn Độn Vô Thượng Kinh',    grade: 'Hỗn Độn Thánh Giai',    el: 'tho',  minRealm: 21, minComp: 48, baseCost: 90000, maxLv: 10, xpMult: 1.10, hp: 9000, mp: 5200, atk: 1500, def: 1200, spd: 120, pre: { id: 'bang_phach_kinh', lv: 6 }, desc: 'Chủ tu đỉnh cao, hóa Hỗn Độn thành đạo, tu vi tăng vọt.' },
    { id: 'tong_kim_kiem_y', cat: 'bi_thuat',  name: 'Thiên Kiếm Vô Song Quyết',  grade: 'Địa Giai Thượng Phẩm',  el: 'kim',  minRealm: 3,  minComp: 14, baseCost: 120,   maxLv: 10, xpMult: 0.15, hp: 60,   mp: 40,   atk: 42,   def: 12,   spd: 14,  sectReq: 'kim',  minRank: 1, desc: 'Công pháp bí truyền của Thiên Kiếm Tông (mở ở bậc Nội Môn).' },
    { id: 'tong_moc_truong', cat: 'phu_tu',    name: 'Thanh Mộc Trường Xuân Kinh', grade: 'Địa Giai Thượng Phẩm',  el: 'moc',  minRealm: 3,  minComp: 14, baseCost: 120,   maxLv: 10, xpMult: 0.28, hp: 140,  mp: 80,   atk: 16,   def: 18,   spd: 8,   regen: 0.14, sectReq: 'moc',  minRank: 1, desc: 'Công pháp bí truyền của Thanh Mộc Cốc (mở ở bậc Nội Môn).' },
    { id: 'tong_thuy_ngoc',  cat: 'tam_phap',  name: 'Huyền Thủy Ngưng Tâm Quyết', grade: 'Địa Giai Thượng Phẩm',  el: 'thuy', minRealm: 3,  minComp: 14, baseCost: 120,   maxLv: 10, xpMult: 0.20, hp: 80,   mp: 180,  atk: 22,   def: 20,   spd: 10,  karmaCut: 0.06, sectReq: 'thuy', minRank: 1, desc: 'Công pháp bí truyền của Huyền Thủy Cung (mở ở bậc Nội Môn).' },
    { id: 'tong_hoa_viem',   cat: 'bi_thuat',  name: 'Xích Viêm Phần Thiên Quyết', grade: 'Địa Giai Thượng Phẩm',  el: 'hoa',  minRealm: 3,  minComp: 14, baseCost: 120,   maxLv: 10, xpMult: 0.16, hp: 70,   mp: 60,   atk: 48,   def: 10,   spd: 12,  sectReq: 'hoa',  minRank: 1, desc: 'Công pháp bí truyền của Xích Viêm Môn (mở ở bậc Nội Môn).' },
    { id: 'tong_tho_son',    cat: 'luyen_the', name: 'Hậu Thổ Bất Động Thân',     grade: 'Địa Giai Thượng Phẩm',  el: 'tho',  minRealm: 3,  minComp: 14, baseCost: 120,   maxLv: 10, xpMult: 0.14, hp: 220,  mp: 50,   atk: 18,   def: 46,   spd: 4,   sectReq: 'tho',  minRank: 1, desc: 'Công pháp bí truyền của Hậu Thổ Điện (mở ở bậc Nội Môn).' }
  ],

  SKILLS: [
    { id: 'kiem_khi_tram', fx: 'slash',  cat: 'chu_dong',  name: 'Thanh Phong Kiếm Khí',  mpCost: 12, mult: 1.35, el: 'kim',  reqArt: null,            fxColor: 0xfbbf24, desc: 'Phóng ra luồng kiếm khí sắc bén chém thẳng vào địch.' },
    { id: 'hoa_lien_no', fx: 'fire',    cat: 'chu_dong',  name: 'Xích Diễm Hỏa Liên',    mpCost: 22, mult: 1.65, el: 'hoa',  reqArt: null,            fxColor: 0xf43f5e, desc: 'Ngưng tụ hỏa liên thiêu đốt mục tiêu hệ Kim/Mộc.' },
    { id: 'ho_the_linh_quang', cat: 'bi_dong',name: 'Hộ Thể Linh Quang',     mpCost: 0,  mult: 0,    el: 'tho',  reqArt: 'bat_diet_than', fxColor: 0x34d399, desc: 'Bị động: Giảm 15% sát thương nhận vào khi chiến đấu.' },
    { id: 'van_kiem_quy', fx: 'rain',   cat: 'tuyet_ky',  name: 'Vạn Kiếm Quy Tông',     mpCost: 42, mult: 2.35, el: 'kim',  reqArt: 'ngu_hanh_luan', fxColor: 0x38bdf8, desc: 'Tuyệt kỹ triệu hồi mưa kiếm giáng xuống diện rộng.' },
    { id: 'thien_loi_giang', fx: 'lightning',cat: 'than_thong',name: 'Thiên Lôi Phá Diệt',    mpCost: 65, mult: 3.10, el: 'kim',  reqArt: 'cuu_tieu_loi',  fxColor: 0xa855f7, desc: 'Thần thông tối thượng, giáng lôi phạt kèm hiệu ứng bạo kích.' },

    /* 1.6.0: kỹ năng cảnh giới cao, mở khi đã tu công pháp tương ứng */
    { id: 'bang_phong_van_ly',     fx: 'rain',      cat: 'tuyet_ky',  name: 'Băng Phong Vạn Lý',      mpCost: 90,   mult: 3.80,  el: 'thuy', reqArt: 'bang_phach_kinh', fxColor: 0x7dd3fc, desc: 'Phong tỏa cả vùng trời bằng mưa băng nhọn, khắc chế mục tiêu hệ Hỏa.' },
    { id: 'van_moc_phung_xuan',    fx: 'burst',     cat: 'chu_dong',  name: 'Vạn Mộc Phùng Xuân Ấn',  mpCost: 140,  mult: 4.40,  el: 'moc',  reqArt: 'van_moc_xuan',    fxColor: 0x4ade80, desc: 'Triệu hồi vạn dây leo cổ thụ quấn chặt và đâm xuyên kẻ địch.' },
    { id: 'than_ma_diet_the',      fx: 'slash',     cat: 'tuyet_ky',  name: 'Thần Ma Diệt Thế Trảm',  mpCost: 260,  mult: 5.60,  el: 'hoa',  reqArt: 'chien_than_the',  fxColor: 0xef4444, desc: 'Một nhát chém mang ý chí chiến thần, thiêu đốt cả hư không.' },
    { id: 'hoang_tuyen_quy_trieu', fx: 'rain',      cat: 'tuyet_ky',  name: 'Hoàng Tuyền Quỷ Triều',  mpCost: 520,  mult: 7.40,  el: 'thuy', reqArt: 'hoang_tuyen_hon', fxColor: 0x6366f1, desc: 'Gọi dòng Hoàng Tuyền cuốn trôi sinh hồn, uy lực bao trùm diện rộng.' },
    { id: 'loi_de_phat',           fx: 'lightning', cat: 'than_thong',name: 'Cửu Thiên Lôi Đế Phạt',  mpCost: 1100, mult: 10.50, el: 'kim',  reqArt: 'loi_de_quyet',    fxColor: 0xc084fc, desc: 'Lôi Đế giáng phạt, thiên lôi liên hoàn giáng xuống kèm bạo kích.' }
  ],

  EQUIP_SLOTS: {
    weapon:    'Vũ Khí',
    armor:     'Giáp Y',
    treasure:  'Pháp Bảo',
    accessory: 'Trang Sức'
  },

  EQUIP_TEMPLATES: [
    { id: 'thanh_phong_kiem', setId: 'bo_thanh_moc', sockets: 1, slot: 'weapon',    name: 'Thanh Phong Kiếm',    el: 'moc',  style: 'sword', color: 0x34d399, price: 80,  atk: 22,  def: 4,   spd: 5,  hp: 20,  mp: 10 },
    { id: 'xich_viem_dao', setId: 'bo_xich_viem', sockets: 1,    slot: 'weapon',    name: 'Xích Viêm Trọng Đao', el: 'hoa',  style: 'blade', color: 0xf43f5e, price: 240, atk: 68,  def: 10,  spd: 4,  hp: 60,  mp: 20 },
    { id: 'thai_hu_tien_kiem', setId: 'bo_thanh_moc', sockets: 2,slot: 'weapon',    name: 'Thái Hư Tiên Kiếm',   el: 'kim',  style: 'sword', color: 0xfacc15, price: 820, atk: 220, def: 30,  spd: 22, hp: 180, mp: 90 },
    { id: 'thanh_moc_giap', setId: 'bo_thanh_moc', sockets: 1,   slot: 'armor',     name: 'Thanh Mộc Đạo Bào',   el: 'moc',  style: 'robe',  color: 0x065f46, price: 85,  atk: 4,   def: 20,  spd: 3,  hp: 110, mp: 20 },
    { id: 'huyen_quy_giap', setId: 'bo_xich_viem', sockets: 1,   slot: 'armor',     name: 'Huyền Quy Huyền Giáp',el: 'tho',  style: 'robe',  color: 0x78350f, price: 290, atk: 12,  def: 75,  spd: 0,  hp: 360, mp: 50 },
    { id: 'tu_kim_tien_y', setId: 'bo_xich_viem', sockets: 2,    slot: 'armor',     name: 'Tử Kim Tiên Y',       el: 'kim',  style: 'robe',  color: 0x5b21b6, price: 850, atk: 45,  def: 210, spd: 18, hp: 980, mp: 180 },
    { id: 'bat_quai_kinh', setId: 'bo_thanh_moc', sockets: 1,    slot: 'treasure',  name: 'Bát Quái Hộ Tâm Kính',el: 'kim',  style: 'halo',  color: 0xfbbf24, price: 150, atk: 15,  def: 22,  spd: 6,  hp: 90,  mp: 40 },
    { id: 'hon_nguyen_chau', setId: 'bo_xich_viem', sockets: 2,  slot: 'treasure',  name: 'Hỗn Nguyên Linh Châu',el: 'thuy', style: 'orb',   color: 0x38bdf8, price: 540, atk: 75,  def: 75,  spd: 18, hp: 320, mp: 160 },
    { id: 'tu_linh_ngoc_boi', setId: 'bo_thanh_moc', sockets: 1, slot: 'accessory', name: 'Tụ Linh Ngọc Bội',    el: 'thuy', style: 'jade',  color: 0x2dd4bf, price: 110, atk: 8,   def: 8,   spd: 10, hp: 60,  mp: 55 },
    { id: 'phung_hoang_nhan', setId: 'bo_xich_viem', sockets: 1, slot: 'accessory', name: 'Phượng Hoàng Linh Giới',el:'hoa',  style: 'ring',  color: 0xfb7185, price: 420, atk: 58,  def: 25,  spd: 24, hp: 180, mp: 110 },

    /* 1.6.0: trang bị cảnh giới cao */
    { id: 'han_bang_kiem', setId: 'bo_huyen_bang', sockets: 2,    slot: 'weapon',    name: 'Huyền Băng Hàn Phách Kiếm', el: 'thuy', style: 'sword', color: 0x7dd3fc, price: 2600,   atk: 380,  def: 40,   spd: 30,  hp: 260,   mp: 140 },
    { id: 'bang_tinh_giap', setId: 'bo_huyen_bang', sockets: 2,   slot: 'armor',     name: 'Băng Tinh Huyền Giáp',      el: 'thuy', style: 'robe',  color: 0x0e7490, price: 2700,   atk: 60,   def: 330,  spd: 20,  hp: 1500,  mp: 260 },
    { id: 'moc_linh_chau', setId: 'bo_huyen_bang', sockets: 2,    slot: 'treasure',  name: 'Vạn Mộc Sinh Mệnh Châu',    el: 'moc',  style: 'orb',   color: 0x4ade80, price: 7200,   atk: 380,  def: 340,  spd: 40,  hp: 2800,  mp: 700 },
    { id: 'thanh_dang_boi', setId: 'bo_huyen_bang', sockets: 2,   slot: 'accessory', name: 'Thanh Đằng Hộ Mệnh Bội',    el: 'moc',  style: 'jade',  color: 0x22c55e, price: 6800,   atk: 460,  def: 220,  spd: 70,  hp: 2200,  mp: 600 },
    { id: 'chien_than_kich', setId: 'bo_huyen_bang', sockets: 2,  slot: 'weapon',    name: 'Chiến Thần Phá Thiên Kích', el: 'hoa',  style: 'blade', color: 0xef4444, price: 16000,  atk: 1100, def: 120,  spd: 90,  hp: 1800,  mp: 500 },
    { id: 'than_ma_giap', setId: 'bo_huyen_bang', sockets: 2,     slot: 'armor',     name: 'Thần Ma Chiến Giáp',        el: 'tho',  style: 'robe',  color: 0x7c2d12, price: 16500,  atk: 160,  def: 900,  spd: 60,  hp: 6500,  mp: 800 },
    { id: 'hoang_tuyen_kinh', setId: 'bo_thien_dao', sockets: 2, slot: 'treasure',  name: 'Hoàng Tuyền Luân Hồi Kính', el: 'thuy', style: 'halo',  color: 0x6366f1, price: 42000,  atk: 1900, def: 1800, spd: 150, hp: 14000, mp: 3500 },
    { id: 'bi_ngan_nhan', setId: 'bo_thien_dao', sockets: 2,     slot: 'accessory', name: 'Bỉ Ngạn Dẫn Hồn Giới',      el: 'moc',  style: 'ring',  color: 0xe879f9, price: 40000,  atk: 2100, def: 1300, spd: 200, hp: 11000, mp: 3000 },
    { id: 'thien_loi_kiem', setId: 'bo_thien_dao', sockets: 2,   slot: 'weapon',    name: 'Cửu Thiên Lôi Đế Kiếm',     el: 'kim',  style: 'sword', color: 0xc084fc, price: 110000, atk: 6200, def: 700,  spd: 300, hp: 26000, mp: 8000 },
    { id: 'thien_dao_y', setId: 'bo_thien_dao', sockets: 2,      slot: 'armor',     name: 'Thiên Đạo Vô Cấu Pháp Y',   el: 'kim',  style: 'robe',  color: 0xfde047, price: 115000, atk: 1000, def: 3800, spd: 220, hp: 52000, mp: 9000 }
  ],

  ITEMS: {
    tu_khi_dan:    { id: 'tu_khi_dan',    name: 'Tụ Khí Đan',        cat: 'pill',     price: 25,  effect: 'xp',       val: 140, desc: 'Tăng +140 Tu vi (tỉ lệ theo cảnh giới).' },
    hoi_xuan_dan:  { id: 'hoi_xuan_dan',  name: 'Hồi Xuân Đan',      cat: 'pill',     price: 30,  effect: 'heal',     val: 0.6, desc: 'Hồi 60% Sinh mệnh tối đa ngay lập tức.' },
    ho_linh_dan:   { id: 'ho_linh_dan',   name: 'Hồi Linh Đan',      cat: 'pill',     price: 35,  effect: 'mp',       val: 0.7, desc: 'Hồi 70% Linh lực tối đa.' },
    ho_mach_dan:   { id: 'ho_mach_dan',   name: 'Hộ Mạch Đan',       cat: 'pill',     price: 65,  effect: 'break',    val: 20,  desc: 'Tăng +20% tỷ lệ Đột Phá kế tiếp.' },
    truc_co_dan:   { id: 'truc_co_dan',   name: 'Trúc Cơ Đan',       cat: 'pill',     price: 220, effect: 'break',    val: 35,  desc: 'Tăng +35% tỷ lệ Đột Phá bình cảnh.' },
    thanh_tam_dan: { id: 'thanh_tam_dan', name: 'Thanh Tâm Đan',     cat: 'pill',     price: 80,  effect: 'karma',    val: 100, desc: 'Xóa sạch 100% Tâm ma.' },
    tay_tuy_dan:   { id: 'tay_tuy_dan',   name: 'Tẩy Tủy Đan',       cat: 'pill',     price: 420, effect: 'root',     val: 1,   desc: 'Thử nâng phẩm chất Linh căn lên 1 bậc.' },
    ngo_dao_tra:   { id: 'ngo_dao_tra',   name: 'Ngộ Đạo Cổ Trà',    cat: 'pill',     price: 160, effect: 'comp',     val: 2,   desc: 'Tăng +2 Ngộ tính vĩnh viễn.' },
    linh_thao:     { id: 'linh_thao',     name: 'Bách Niên Linh Thảo',cat: 'material', price: 10, desc: 'Dược liệu cơ bản luyện đan.' },
    huyet_sam:     { id: 'huyet_sam',     name: 'Xích Huyết Sâm',    cat: 'material', price: 28, desc: 'Dược liệu quý luyện đan cao cấp.' },
    ngoc_tuy:      { id: 'ngoc_tuy',      name: 'Địa Tâm Ngọc Tủy',  cat: 'material', price: 85, desc: 'Kỳ vật ngàn năm luyện Trúc Cơ Đan.' },
    tinh_thiet:    { id: 'tinh_thiet',    name: 'Huyền Thiết Khoáng',cat: 'material', price: 35, desc: 'Khoáng thạch dùng luyện khí & cường hóa.' },
    linh_tinh:     { id: 'linh_tinh',     name: 'Ngũ Hành Linh Tinh',cat: 'material', price: 90, desc: 'Kết tinh linh khí dùng khắc Trận Pháp.' },
    lenh_bai_tong: { id: 'lenh_bai_tong', name: 'Tông Môn Lệnh Bài', cat: 'quest',    price: 0,  desc: 'Nộp khi gia nhập tông môn để khởi đầu với 50 điểm cống hiến.' },
    yeu_dan_co:    { id: 'yeu_dan_co',    name: 'Yêu Đan Thượng Cổ', cat: 'quest',    price: 0,  effect: 'xp', val: 900, desc: 'Rơi từ Boss Bí Cảnh. Luyện hóa: +900 Tu vi (tỉ lệ theo cảnh giới).' },

    /* 1.6.0: Diên Thọ Đan, nguyên liệu và đan dược cảnh giới cao */
    dien_tho_dan:     { id: 'dien_tho_dan',     name: 'Diên Thọ Đan',            cat: 'pill',     price: 320,   effect: 'life',  val: 0.08, desc: 'Kéo dài Thọ nguyên thêm 8% thọ nguyên của cảnh giới hiện tại (ít nhất 30 năm). Thọ nguyên tối đa không vượt quá gấp đôi mức của cảnh giới.' },
    ngung_kim_dan:    { id: 'ngung_kim_dan',    name: 'Ngưng Kim Đan',           cat: 'pill',     price: 600,   effect: 'break', val: 38,   desc: 'Tăng +38% tỷ lệ Đột Phá lên Kim Đan.' },
    tu_linh_kim_dich: { id: 'tu_linh_kim_dich', name: 'Tụ Linh Kim Dịch',        cat: 'pill',     price: 900,   effect: 'xp',    val: 2600, desc: 'Tăng +2.600 Tu vi (tỉ lệ theo cảnh giới).' },
    pha_anh_dan:      { id: 'pha_anh_dan',      name: 'Phá Anh Đan',             cat: 'pill',     price: 2100,  effect: 'break', val: 40,   desc: 'Tăng +40% tỷ lệ Đột Phá lên Nguyên Anh.' },
    hoi_nguyen_dich:  { id: 'hoi_nguyen_dich',  name: 'Hồi Nguyên Thánh Dịch',   cat: 'pill',     price: 1200,  effect: 'heal',  val: 1.0,  desc: 'Hồi đầy 100% Sinh mệnh tối đa.' },
    hoa_than_dan:     { id: 'hoa_than_dan',     name: 'Hóa Thần Đan',            cat: 'pill',     price: 6000,  effect: 'break', val: 42,   desc: 'Tăng +42% tỷ lệ Đột Phá lên Hóa Thần.' },
    pha_hu_dan:       { id: 'pha_hu_dan',       name: 'Phá Hư Đan',              cat: 'pill',     price: 10500, effect: 'break', val: 44,   desc: 'Tăng +44% tỷ lệ Đột Phá lên Luyện Hư.' },
    hop_the_dan:      { id: 'hop_the_dan',      name: 'Hợp Thể Đan',             cat: 'pill',     price: 15500, effect: 'break', val: 45,   desc: 'Tăng +45% tỷ lệ Đột Phá lên Hợp Thể.' },
    dai_thua_dan:     { id: 'dai_thua_dan',     name: 'Đại Thừa Đan',            cat: 'pill',     price: 25000, effect: 'break', val: 46,   desc: 'Tăng +46% tỷ lệ Đột Phá lên Đại Thừa.' },
    do_kiep_dan:      { id: 'do_kiep_dan',      name: 'Độ Kiếp Đan',             cat: 'pill',     price: 35000, effect: 'break', val: 48,   desc: 'Tăng +48% tỷ lệ Đột Phá lên Độ Kiếp Phi Thăng.' },
    ngo_dao_tien_dan: { id: 'ngo_dao_tien_dan', name: 'Thiên Đạo Ngộ Đạo Đan',   cat: 'pill',     price: 52000, effect: 'comp',  val: 6,    desc: 'Tăng +6 Ngộ tính vĩnh viễn.' },
    bang_phach_tinh:  { id: 'bang_phach_tinh',  name: 'Băng Phách Tinh',         cat: 'material', price: 320,   desc: 'Tinh thể hàn băng ngàn năm ở Huyền Băng Hàn Uyên, luyện đan Kim Đan và Nguyên Anh.' },
    moc_linh_chi:     { id: 'moc_linh_chi',     name: 'Vạn Niên Mộc Linh Chi',   cat: 'material', price: 700,   desc: 'Linh chi mọc trong Thiên Mộc Cổ Lâm, dược liệu luyện đan Nguyên Anh đến Hợp Thể.' },
    chien_hon_tinh:   { id: 'chien_hon_tinh',   name: 'Chiến Hồn Tinh Phách',    cat: 'material', price: 1500,  desc: 'Tàn hồn kết tinh của chiến thần thượng cổ, luyện đan Hóa Thần đến Độ Kiếp.' },
    hoang_tuyen_dich: { id: 'hoang_tuyen_dich', name: 'Hoàng Tuyền Linh Dịch',   cat: 'material', price: 3200,  desc: 'Linh dịch của dòng Hoàng Tuyền, luyện đan Đại Thừa và Độ Kiếp.' },
    thien_loi_tinh:   { id: 'thien_loi_tinh',   name: 'Thiên Lôi Tinh Hoa',      cat: 'material', price: 7000,  desc: 'Tinh hoa lôi kiếp ngưng tụ trong Cửu Thiên Lôi Trì, luyện đan cực phẩm.' },
    giai_doc_dan:     { id: 'giai_doc_dan',     name: 'Giải Độc Đan',            cat: 'pill',     price: 40,    effect: 'cure', val: 1, desc: 'Giải trừ toàn bộ hiệu ứng Trúng Độc, Bỏng, Đóng Băng, Choáng trong trận.' },
    ngoc_kim:         { id: 'ngoc_kim',         name: 'Kim Linh Ngọc',           cat: 'gem',      el: 'kim',  price: 180,  atk: 28,  spd: 6,   desc: 'Khảm trang bị: +28 Công kích, +6 Tốc độ.' },
    ngoc_moc:         { id: 'ngoc_moc',         name: 'Mộc Linh Ngọc',           cat: 'gem',      el: 'moc',  price: 180,  hp: 160,  mp: 40,  desc: 'Khảm trang bị: +160 Sinh lực, +40 Linh lực.' },
    ngoc_thuy:        { id: 'ngoc_thuy',        name: 'Thủy Linh Ngọc',          cat: 'gem',      el: 'thuy', price: 180,  mp: 110,  def: 15,  desc: 'Khảm trang bị: +110 Linh lực, +15 Phòng ngự.' },
    ngoc_hoa:         { id: 'ngoc_hoa',         name: 'Hỏa Linh Ngọc',           cat: 'gem',      el: 'hoa',  price: 180,  atk: 34,   hp: 60,  desc: 'Khảm trang bị: +34 Công kích, +60 Sinh lực.' },
    ngoc_tho:         { id: 'ngoc_tho',         name: 'Thổ Linh Ngọc',           cat: 'gem',      el: 'tho',  price: 180,  def: 26,   hp: 140, desc: 'Khảm trang bị: +26 Phòng ngự, +140 Sinh lực.' }
  },

  ALCHEMY_RECIPES: [
    { id: 'rec_tukhi',   output: 'tu_khi_dan',   name: 'Luyện Tụ Khí Đan',   req: { linh_thao: 2 }, stoneCost: 5,  baseSuccess: 82, minRealm: 0 },
    { id: 'rec_hoixuan', output: 'hoi_xuan_dan', name: 'Luyện Hồi Xuân Đan', req: { linh_thao: 1, huyet_sam: 1 }, stoneCost: 8, baseSuccess: 78, minRealm: 0 },
    { id: 'rec_holinh',  output: 'ho_linh_dan',  name: 'Luyện Hồi Linh Đan', req: { linh_thao: 2, huyet_sam: 1 }, stoneCost: 12, baseSuccess: 75, minRealm: 1 },
    { id: 'rec_homach',  output: 'ho_mach_dan',  name: 'Luyện Hộ Mạch Đan',  req: { linh_thao: 2, huyet_sam: 2 }, stoneCost: 18, baseSuccess: 68, minRealm: 3 },
    { id: 'rec_trucco',  output: 'truc_co_dan',  name: 'Luyện Trúc Cơ Đan',  req: { huyet_sam: 2, ngoc_tuy: 1 },  stoneCost: 55, baseSuccess: 54, minRealm: 7 },

    /* 1.6.0: công thức cảnh giới cao, mỗi đan đột phá dùng nguyên liệu của bí cảnh bậc trước */
    { id: 'rec_dientho',   output: 'dien_tho_dan',     name: 'Luyện Diên Thọ Đan',          req: { linh_thao: 4, huyet_sam: 2, ngoc_tuy: 1 },                  stoneCost: 60,    baseSuccess: 60, minRealm: 6 },
    { id: 'rec_ngungkim',  output: 'ngung_kim_dan',    name: 'Luyện Ngưng Kim Đan',         req: { huyet_sam: 3, ngoc_tuy: 2, linh_tinh: 1 },                  stoneCost: 160,   baseSuccess: 50, minRealm: 10 },
    { id: 'rec_tulinhkim', output: 'tu_linh_kim_dich', name: 'Luyện Tụ Linh Kim Dịch',      req: { bang_phach_tinh: 2, huyet_sam: 2 },                         stoneCost: 120,   baseSuccess: 62, minRealm: 12 },
    { id: 'rec_phaanh',    output: 'pha_anh_dan',      name: 'Luyện Phá Anh Đan',           req: { bang_phach_tinh: 3, ngoc_tuy: 2, linh_tinh: 2 },            stoneCost: 600,   baseSuccess: 48, minRealm: 13 },
    { id: 'rec_hoinguyen', output: 'hoi_nguyen_dich',  name: 'Luyện Hồi Nguyên Thánh Dịch', req: { moc_linh_chi: 1, huyet_sam: 3 },                            stoneCost: 300,   baseSuccess: 66, minRealm: 15 },
    { id: 'rec_hoathan',   output: 'hoa_than_dan',     name: 'Luyện Hóa Thần Đan',          req: { moc_linh_chi: 3, bang_phach_tinh: 2, ngoc_tuy: 3 },         stoneCost: 2500,  baseSuccess: 45, minRealm: 15 },
    { id: 'rec_phahu',     output: 'pha_hu_dan',       name: 'Luyện Phá Hư Đan',            req: { chien_hon_tinh: 3, moc_linh_chi: 2, linh_tinh: 3 },         stoneCost: 3600,  baseSuccess: 42, minRealm: 17 },
    { id: 'rec_hopthe',    output: 'hop_the_dan',      name: 'Luyện Hợp Thể Đan',           req: { chien_hon_tinh: 4, moc_linh_chi: 3, linh_tinh: 4 },         stoneCost: 6000,  baseSuccess: 40, minRealm: 18 },
    { id: 'rec_daithua',   output: 'dai_thua_dan',     name: 'Luyện Đại Thừa Đan',          req: { hoang_tuyen_dich: 3, chien_hon_tinh: 3, linh_tinh: 4 },     stoneCost: 9000,  baseSuccess: 38, minRealm: 19 },
    { id: 'rec_dokiep',    output: 'do_kiep_dan',      name: 'Luyện Độ Kiếp Đan',           req: { hoang_tuyen_dich: 4, chien_hon_tinh: 3, ngoc_tuy: 6 },      stoneCost: 15000, baseSuccess: 35, minRealm: 20 },
    { id: 'rec_ngodao',    output: 'ngo_dao_tien_dan', name: 'Luyện Thiên Đạo Ngộ Đạo Đan', req: { thien_loi_tinh: 3, hoang_tuyen_dich: 2 },                   stoneCost: 20000, baseSuccess: 40, minRealm: 21 }
  ],

  FORMATIONS: [
    { id: 'tu_linh_tran', name: 'Tụ Linh Trận',      el: 'moc',  cost: 80,  reqMat: { linh_tinh: 1 }, xpPct: 0.25, atkPct: 0,    defPct: 0,    color: 0x10b981, desc: 'Tăng +25% tốc độ hấp thu linh khí và hiện vòng trận pháp xanh dưới chân.' },
    { id: 'bat_quai_tran',name: 'Bát Quái Hộ Trận',  el: 'tho',  cost: 160, reqMat: { linh_tinh: 2 }, xpPct: 0.10, atkPct: 0.05, defPct: 0.25, color: 0xfbbf24, desc: 'Tăng +25% Phòng ngự và +10% Tu vi.' },
    { id: 'tru_tien_tran',name: 'Tru Tiên Kiếm Trận',el: 'kim',  cost: 340, reqMat: { linh_tinh: 3 }, xpPct: 0.15, atkPct: 0.30, defPct: 0.10, color: 0x38bdf8, desc: 'Tăng +30% Công kích, sát khí lăng lệ.' }
  ],

  PETS: [
    { id: 'linh_ho',   name: 'Xích Viêm Linh Hồ',  el: 'hoa',  cost: 150, color: 0xf97316, atk: 24, def: 10, xpPct: 0.12, desc: 'Linh thú hệ Hỏa, trợ chiến và cộng +12% tốc độ tu luyện.' },
    { id: 'thanh_long',name: 'Ấu Thanh Long',      el: 'moc',  cost: 480, color: 0x10b981, atk: 65, def: 45, xpPct: 0.25, desc: 'Thần thú thượng cổ, tăng mạnh toàn diện chỉ số.' },
    { id: 'huyen_quy', name: 'Huyền Vũ Thần Quy',  el: 'thuy', cost: 360, color: 0x38bdf8, atk: 28, def: 85, xpPct: 0.18, desc: 'Hộ chủ kiên cố, tăng +85 Phòng ngự gốc.' }
  ],

  SECTS: [
    { id: 'kim',  name: 'Thiên Kiếm Tông', sectArt: 'tong_kim_kiem_y', bonusType: 'atk', desc: 'Tông môn kiếm tu, tăng Công kích theo chức vị.' },
    { id: 'moc',  name: 'Thanh Mộc Cốc', sectArt: 'tong_moc_truong',   bonusType: 'xp',  desc: 'Thánh địa đan dược, tăng tốc độ tu luyện.' },
    { id: 'thuy', name: 'Huyền Thủy Cung', sectArt: 'tong_thuy_ngoc', bonusType: 'mp',  desc: 'Tinh thông thủy pháp, tăng Linh lực & Tu vi.' },
    { id: 'hoa',  name: 'Xích Viêm Môn', sectArt: 'tong_hoa_viem',   bonusType: 'atk', desc: 'Luyện khí & Hỏa công bá đạo.' },
    { id: 'tho',  name: 'Hậu Thổ Điện', sectArt: 'tong_tho_son',    bonusType: 'def', desc: 'Chú trọng nhục thân & trận pháp phòng ngự.' }
  ],

  DUNGEONS: [
    {
      id: 'rung_yeu', name: 'Rừng Yêu Thú Ngoại Vi', recRealm: 0, desc: 'Yêu thú sơ cấp, rơi Linh thảo và Huyền thiết.',
      enemies: [
        { name: 'Thiết Giáp Lang', element: 'kim', hp: 100, atk: 14, def: 5,  rewardStone: [14, 24], rewardXp: 45,  drop: 'linh_thao',  dropRate: 0.7 },
        { name: 'Thanh Mộc Xà',    element: 'moc', hp: 125, atk: 17, def: 6,  rewardStone: [18, 30], rewardXp: 55,  drop: 'tinh_thiet', dropRate: 0.45 }
      ],
      boss: { name: 'Ngân Nguyệt Lang Vương', element: 'kim', hp: 460, atk: 28, def: 10, rewardStone: [95, 160], rewardXp: 320, drop: 'yeu_dan_co', dropRate: 1 }
    },
    {
      id: 'co_mo', name: 'Cổ Mộ Tán Tu', recRealm: 4, desc: 'Khôi lỗi cổ đại canh giữ Huyết Sâm và Linh Tinh.',
      enemies: [
        { name: 'Huyền Thủy Khôi Lỗi', element: 'thuy', hp: 310, atk: 36, def: 15, rewardStone: [35, 60], rewardXp: 160, drop: 'huyet_sam', dropRate: 0.6 },
        { name: 'Thạch Giáp Vệ Sĩ',    element: 'tho',  hp: 390, atk: 32, def: 22, rewardStone: [42, 70], rewardXp: 190, drop: 'linh_tinh', dropRate: 0.45 }
      ],
      boss: { name: 'Cổ Mộ Thi Vương', element: 'tho', hp: 1450, atk: 62, def: 32, rewardStone: [260, 420], rewardXp: 1150, drop: 'yeu_dan_co', dropRate: 1 }
    },
    {
      id: 'hoa_son', name: 'Hỏa Diệm Xích Cốc', recRealm: 9, desc: 'Bí cảnh Trúc Cơ, chứa Địa Tâm Ngọc Tủy.',
      enemies: [
        { name: 'Xích Viêm Yêu Hổ', element: 'hoa', hp: 1250, atk: 145, def: 60, rewardStone: [105, 175], rewardXp: 700, drop: 'ngoc_tuy', dropRate: 0.5 },
        { name: 'Dung Nham Cự Nhân',element: 'tho', hp: 1550, atk: 130, def: 90, rewardStone: [125, 200], rewardXp: 850, drop: 'ngoc_tuy', dropRate: 0.6 }
      ],
      boss: { name: 'Xích Viêm Hỏa Phượng', element: 'hoa', hp: 5600, atk: 235, def: 115, rewardStone: [750, 1200], rewardXp: 4400, drop: 'yeu_dan_co', dropRate: 1 }
    },

    /* 1.6.0: bí cảnh cảnh giới cao (mỗi 2-3 cảnh giới một bí cảnh). Thủ lĩnh rơi thêm nguyên liệu bậc đó (drop2). */
    {
      id: 'bang_uyen', name: 'Huyền Băng Hàn Uyên', recRealm: 12, desc: 'Bí cảnh Kim Đan, hàn khí xuyên xương, rơi Băng Phách Tinh.',
      enemies: [
        { name: 'Hàn Băng Tuyết Báo',    element: 'thuy', hp: 7000, atk: 335, def: 165, rewardStone: [240, 400], rewardXp: 2600, drop: 'bang_phach_tinh', dropRate: 0.55 },
        { name: 'Huyền Thiết Băng Giáp', element: 'kim',  hp: 8500, atk: 320, def: 235, rewardStone: [290, 470], rewardXp: 3100, drop: 'linh_tinh',       dropRate: 0.4 }
      ],
      boss: { name: 'Cửu U Băng Long', element: 'thuy', hp: 26000, atk: 580, def: 280, rewardStone: [1900, 3000], rewardXp: 16000, drop: 'yeu_dan_co', dropRate: 1, drop2: 'bang_phach_tinh', dropRate2: 1 }
    },
    {
      id: 'moc_lam', name: 'Thiên Mộc Cổ Lâm', recRealm: 15, desc: 'Bí cảnh Nguyên Anh, cổ thụ thành tinh canh giữ Vạn Niên Mộc Linh Chi.',
      enemies: [
        { name: 'Cổ Mộc Thụ Yêu',      element: 'moc', hp: 17500, atk: 800, def: 400, rewardStone: [650, 1000], rewardXp: 8500,  drop: 'moc_linh_chi', dropRate: 0.55 },
        { name: 'Liệt Diễm Thạch Hầu', element: 'hoa', hp: 21000, atk: 760, def: 520, rewardStone: [760, 1150], rewardXp: 10000, drop: 'moc_linh_chi', dropRate: 0.45 }
      ],
      boss: { name: 'Vạn Niên Mộc Linh Vương', element: 'moc', hp: 65000, atk: 1350, def: 700, rewardStone: [5200, 8000], rewardXp: 70000, drop: 'yeu_dan_co', dropRate: 1, drop2: 'moc_linh_chi', dropRate2: 1 }
    },
    {
      id: 'chien_truong', name: 'Thần Ma Cổ Chiến Trường', recRealm: 17, desc: 'Bí cảnh Hóa Thần, tàn hồn chiến thần vẫn còn giao tranh, rơi Chiến Hồn Tinh Phách.',
      enemies: [
        { name: 'Tàn Hồn Chiến Tướng', element: 'kim', hp: 44000, atk: 1700, def: 900,  rewardStone: [1500, 2300], rewardXp: 17000, drop: 'chien_hon_tinh', dropRate: 0.55 },
        { name: 'Huyết Thạch Ma Binh', element: 'tho', hp: 52000, atk: 1650, def: 1200, rewardStone: [1800, 2700], rewardXp: 20000, drop: 'chien_hon_tinh', dropRate: 0.45 }
      ],
      boss: { name: 'Thượng Cổ Chiến Thần Tàn Hồn', element: 'hoa', hp: 162000, atk: 3500, def: 1500, rewardStone: [12000, 18000], rewardXp: 190000, drop: 'yeu_dan_co', dropRate: 1, drop2: 'chien_hon_tinh', dropRate2: 1 }
    },
    {
      id: 'hoang_tuyen', name: 'Cửu U Hoàng Tuyền', recRealm: 19, desc: 'Bí cảnh Hợp Thể, dòng Hoàng Tuyền chảy ngược, rơi Hoàng Tuyền Linh Dịch.',
      enemies: [
        { name: 'U Minh Quỷ Soái', element: 'thuy', hp: 125000, atk: 4200, def: 2300, rewardStone: [3600, 5400], rewardXp: 55000, drop: 'hoang_tuyen_dich', dropRate: 0.55 },
        { name: 'Bỉ Ngạn Hoa Yêu', element: 'moc',  hp: 150000, atk: 4000, def: 3000, rewardStone: [4200, 6300], rewardXp: 65000, drop: 'hoang_tuyen_dich', dropRate: 0.45 }
      ],
      boss: { name: 'Hoàng Tuyền Quỷ Đế', element: 'thuy', hp: 465000, atk: 6200, def: 3900, rewardStone: [30000, 46000], rewardXp: 600000, drop: 'yeu_dan_co', dropRate: 1, drop2: 'hoang_tuyen_dich', dropRate2: 1 }
    },
    {
      id: 'loi_tri', name: 'Cửu Thiên Lôi Trì', recRealm: 21, desc: 'Bí cảnh Độ Kiếp, nơi thiên kiếp ngưng tụ, rơi Thiên Lôi Tinh Hoa.',
      enemies: [
        { name: 'Lôi Linh Thiên Binh', element: 'kim', hp: 430000, atk: 11000, def: 6200, rewardStone: [9000, 13000],  rewardXp: 130000, drop: 'thien_loi_tinh', dropRate: 0.5 },
        { name: 'Kiếp Hỏa Hung Thú',   element: 'hoa', hp: 520000, atk: 10500, def: 8000, rewardStone: [10500, 15000], rewardXp: 150000, drop: 'thien_loi_tinh', dropRate: 0.45 }
      ],
      boss: { name: 'Thiên Đạo Chi Linh', element: 'moc', hp: 2100000, atk: 15500, def: 10500, rewardStone: [80000, 120000], rewardXp: 2200000, drop: 'yeu_dan_co', dropRate: 1, drop2: 'thien_loi_tinh', dropRate2: 1 }
    }
  ],

  DEMONS: [
    { name: 'Tâm Ma Hóa Thân', desc: 'Một bản sao của chính bạn, mang theo mọi sợ hãi và tham niệm.' },
    { name: 'Huyết Hải Ảo Cảnh', desc: 'Biển máu cuộn trào, tiếng oan hồn gọi tên bạn.' },
    { name: 'Vấn Tâm Thiên Lộ', desc: 'Con đường dài vô tận, mỗi bước là một lần đạo tâm bị chất vấn.' }
  ],

  QUESTS: [
    { id: 'q_kill',      name: 'Trảm Yêu Trừ Ma',     stat: 'kills',     goal: 5,  stone: 45,  xpPct: 0.05 },
    { id: 'q_cultivate', name: 'Chăm Chỉ Tu Luyện',   stat: 'taps',      goal: 15, stone: 30,  xpPct: 0.04 },
    { id: 'q_craft',     name: 'Luyện Đan Sư Nhập Môn',stat: 'crafts',   goal: 2,  stone: 50,  xpPct: 0.05 },
    { id: 'q_enlighten', name: 'Tĩnh Tâm Ngộ Đạo',    stat: 'enlightens',goal: 2,  stone: 60,  xpPct: 0.06 },
    { id: 'q_break',     name: 'Đột Phá Bình Cảnh',   stat: 'breaks',    goal: 1,  stone: 120, xpPct: 0.08 },
    { id: 'q_gather',    name: 'Hái Thuốc Đào Khoáng', stat: 'gathers',   goal: 6,  stone: 40,  xpPct: 0.04 }
  ],

  ACHIEVEMENTS: [
    { id: 'ach_trucco',  name: 'Bước Vào Tiên Đồ',    desc: 'Đạt cảnh giới Trúc Cơ Sơ Kỳ.',   cond: { type: 'realm', value: 9 },  rewardStone: 150 },
    { id: 'ach_kimdan',  name: 'Kim Đan Đại Đạo',     desc: 'Đạt cảnh giới Kim Đan Sơ Kỳ.',   cond: { type: 'realm', value: 12 }, rewardStone: 500 },
    { id: 'ach_killer',  name: 'Yêu Thú Khắc Tinh',   desc: 'Tiêu diệt 20 yêu thú bí cảnh.',   cond: { type: 'stat', key: 'kills', value: 20 }, rewardStone: 200 },
    { id: 'ach_artisan', name: 'Đan Khí Song Tuyệt',  desc: 'Luyện đan hoặc cường hóa 10 lần.',cond: { type: 'stats_sum', keys: ['crafts', 'forges'], value: 10 }, rewardStone: 220 },
    { id: 'ach_gather',    name: 'Thám Hiểm Linh Mạch', desc: 'Hái thuốc, đào khoáng 30 lần trong cảnh 3D.', cond: { type: 'stat', key: 'gathers', value: 30 }, rewardStone: 150 },
    { id: 'ach_nguyenanh', name: 'Nguyên Anh Xuất Khiếu', desc: 'Đạt cảnh giới Nguyên Anh Sơ Kỳ.',            cond: { type: 'realm', value: 15 }, rewardStone: 1500 },
    { id: 'ach_hoathan',   name: 'Hóa Thần Đại Năng',     desc: 'Đạt cảnh giới Hóa Thần Chi Cảnh.',           cond: { type: 'realm', value: 17 }, rewardStone: 5000 },
    { id: 'ach_phithang',  name: 'Phi Thăng Đăng Tiên',   desc: 'Đạt cảnh giới Độ Kiếp Phi Thăng.',           cond: { type: 'realm', value: 21 }, rewardStone: 40000 },
    { id: 'ach_luanhoi',   name: 'Luân Hồi Chuyển Thế',   desc: 'Hết thọ nguyên và Luân Hồi 1 lần.',          cond: { type: 'stat', key: 'rebirths', value: 1 }, rewardStone: 400 },
    // 1.12.0: thành tựu cho khu rộng
    { id: 'ach_herb100', name: 'Hái Thuốc Nhập Môn', desc: 'Hái thuốc 100 lần trong cảnh 3D.', cond: { type: 'stat', key: 'herbs', value: 100 }, rewardStone: 300 },
    { id: 'ach_herb1000', name: 'Bách Thảo Chi Chủ', desc: 'Hái thuốc 1.000 lần.', cond: { type: 'stat', key: 'herbs', value: 1000 }, rewardStone: 3000 },
    { id: 'ach_mine100', name: 'Thợ Mỏ Cần Cù', desc: 'Đào quặng 100 lần.', cond: { type: 'stat', key: 'mines', value: 100 }, rewardStone: 300 },
    { id: 'ach_mine500', name: 'Khoáng Mạch Chi Vương', desc: 'Đào quặng 500 lần.', cond: { type: 'stat', key: 'mines', value: 500 }, rewardStone: 1500 },
    { id: 'ach_wander100', name: 'Săn Yêu Nhập Môn', desc: 'Hạ 100 quái lang thang trong khu rộng.', cond: { type: 'stat', key: 'wanderKills', value: 100 }, rewardStone: 400 },
    { id: 'ach_wander500', name: 'Vạn Yêu Khắc Tinh', desc: 'Hạ 500 quái lang thang.', cond: { type: 'stat', key: 'wanderKills', value: 500 }, rewardStone: 2000 },
    { id: 'ach_gate50', name: 'Xuyên Giới Lữ Khách', desc: 'Đi qua cổng 50 lần.', cond: { type: 'stat', key: 'gates', value: 50 }, rewardStone: 300 },
    { id: 'ach_fly600', name: 'Ngự Kiếm Phi Hành', desc: 'Ngự kiếm tổng cộng 10 phút.', cond: { type: 'stat', key: 'flyTime', value: 600 }, rewardStone: 500 },
    { id: 'ach_poison30', name: 'Bách Độc Bất Xâm', desc: 'Đứng liền 30 giây trong Đầm Độc.', cond: { type: 'stat', key: 'poisonBest', value: 30 }, rewardStone: 400 },
    { id: 'ach_poi20', name: 'Kỳ Ngộ Liên Miên', desc: 'Dùng 20 điểm bất ngờ (rương, linh tuyền, bia đá).', cond: { type: 'stat', key: 'poiUsed', value: 20 }, rewardStone: 400 },
    { id: 'ach_poi100', name: 'Thiên Địa Ban Ân', desc: 'Dùng 100 điểm bất ngờ.', cond: { type: 'stat', key: 'poiUsed', value: 100 }, rewardStone: 2000 },
    { id: 'ach_boss1', name: 'Trảm Thủ Lĩnh', desc: 'Hạ 1 thủ lĩnh lang thang.', cond: { type: 'stat', key: 'bossKills', value: 1 }, rewardStone: 500 },
    { id: 'ach_boss10', name: 'Bá Chủ Vạn Yêu', desc: 'Hạ 10 thủ lĩnh lang thang.', cond: { type: 'stat', key: 'bossKills', value: 10 }, rewardStone: 3000 },
    { id: 'ach_tide1', name: 'Phá Thú Triều', desc: 'Hạ cả 12 quái trong một Thú Triều.', cond: { type: 'stat', key: 'tideClears', value: 1 }, rewardStone: 800 },
    { id: 'ach_tide100', name: 'Trấn Thủ Biên Cương', desc: 'Hạ 100 quái trong Thú Triều.', cond: { type: 'stat', key: 'tideKills', value: 100 }, rewardStone: 2000 },
    { id: 'ach_explore', name: 'Đạp Phá Sơn Hà', desc: 'Khám phá đủ 90% bản đồ một khu.', cond: { type: 'explore', value: 1 }, rewardStone: 800, title: 'Khám Phá Tiên Đồ' },
  ],

  /* 1.6.0: điểm tương tác trong cảnh 3D. Có `item` thì hái/đào (min-max, hồi sau `cd` giây, `bonus` rơi thêm theo xác suất),
     có `tab` thì mở tab tương ứng (và cuộn tới `anchor` nếu có). x, z là vị trí trong vùng đi lại (bán kính 3,3). */
  WORLD_SPOTS: [
    { id: 'herb',    name: 'Bụi Linh Thảo',  hint: 'Hái Linh Thảo',   x: -2.3, z: -1.5, color: 0x34d399, shape: 'bush',  item: 'linh_thao', min: 1, max: 3, cd: 40,
      bonus: [{ item: 'huyet_sam', rate: 0.3, minRealm: 3 }, { item: 'ngoc_tuy', rate: 0.12, minRealm: 9 }] },
    { id: 'ore',     name: 'Mỏ Huyền Thiết', hint: 'Đào Huyền Thiết', x: 2.4,  z: -1.6, color: 0x7dd3fc, shape: 'rock',  item: 'tinh_thiet', min: 1, max: 2, cd: 60,
      bonus: [{ item: 'linh_tinh', rate: 0.25, minRealm: 6 }] },
    { id: 'furnace', name: 'Đan Lô',         hint: 'Mở Đan Lô',       x: -2.3, z: 1.7,  color: 0xf97316, shape: 'urn',   tab: 'bag', anchor: 'sec-alchemy' },
    { id: 'forge',   name: 'Lò Rèn',         hint: 'Mở Lò Rèn',       x: 2.3,  z: 1.8,  color: 0xfacc15, shape: 'anvil', tab: 'equip' },
    { id: 'gate',    name: 'Cổng Bí Cảnh',   hint: 'Vào Bí Cảnh',     x: 0,    z: -2.9, color: 0xa855f7, shape: 'gate',  tab: 'world' }
  ],

  /* 1.9.0: vùng nguy hiểm rải trên khu rộng (world.js), vẽ thành đĩa màu trên nền và chấm trên bản đồ nhỏ.
     places: { id địa điểm: số vùng }; r: [bán kính nhỏ nhất, lớn nhất]; dps: tỷ lệ sinh lực tối đa mất mỗi giây (0 = không gây sát thương, sinh lực không xuống dưới 1);
     slip: độ trơn khi đứng trong vùng (0 = không trơn, gần 1 = trượt rất xa). Sửa được bằng Mod (bảng HAZARDS). */
  HAZARDS: [
    { id: 'poison', name: 'Đầm Độc',   color: 0x84cc16, dps: 0.02, slip: 0,   r: [2.2, 3.4], places: { thon: 1, tongmon: 2, linhson: 3, tientri: 2 } },
    { id: 'lava',   name: 'Nham Nóng', color: 0xf97316, dps: 0.03, slip: 0,   r: [1.8, 3.0], places: { linhson: 2, hukhong: 3 } },
    { id: 'ice',    name: 'Băng Trơn', color: 0x7dd3fc, dps: 0,    slip: 0.8, r: [2.4, 3.8], places: { tongmon: 1, tientri: 3, hukhong: 2 } }
  ],

  /* 1.12.0: điểm bất ngờ rải trong khu rộng (world.js): 4-6 điểm mỗi khu, hồi sau cd giây (lưu theo save).
     weight: { id địa điểm: trọng số } (thiếu hoặc 0 = không xuất hiện ở đó). Sửa được bằng Mod (bảng WORLD_POIS).
     effect: loot = linh thạch [thấp, cao] nhân theo bậc địa điểm + count món ngẫu nhiên trong items (mỗi món amount cái, khu cao có thể ra nguyên liệu bậc cao);
             restore = hồi đầy sinh lực và linh lực; cultivate = cộng tu vi bằng `minutes` phút tu luyện (không vượt mức viên mãn). */
  WORLD_POIS: [
    { id: 'chest',  name: 'Rương Cổ',   hint: 'Mở Rương Cổ',     shape: 'chest',  color: 0xfbbf24, cd: 1200, weight: { thon: 3, tongmon: 3, linhson: 3, tientri: 3, hukhong: 3 },
      effect: { type: 'loot', stones: [40, 90], items: ['linh_thao', 'tinh_thiet', 'huyet_sam', 'ngoc_tuy', 'linh_tinh'], count: [1, 2], amount: [1, 3] } },
    { id: 'spring', name: 'Linh Tuyền', hint: 'Uống Linh Tuyền', shape: 'spring', color: 0x38bdf8, cd: 1200, weight: { thon: 2, tongmon: 2, linhson: 2, tientri: 2, hukhong: 2 }, effect: { type: 'restore' } },
    { id: 'stele',  name: 'Bia Đá Cổ',  hint: 'Cảm Ngộ Bia Đá',  shape: 'stele',  color: 0xa78bfa, cd: 1200, weight: { thon: 2, tongmon: 2, linhson: 2, tientri: 2, hukhong: 2 }, effect: { type: 'cultivate', minutes: 3 } }
  ],

  /* Cảnh theo địa điểm (khớp id của PLACES): màu nền đá, vòng trận, trúc, đèn, màu trời (CSS, đỉnh và chân),
     màu sương và núi xa, và bộ trang trí riêng (decor: village | sect | spirit | immortal | void). */
  PLACE_THEMES: {
    thon:    { preset: 'green_day',     floor: 0x1e3a2f, rings: [0x10b981, 0x2dd4bf], leaf: 0x10b981, petal: 0xf472b6, stream: 0x2dd4bf, bridge: 0x92400e, moss: 0x84cc16, glow: 0xfbbf24, sky: ['#38bdf8', '#e0f2fe'], fog: 0xbae6fd, fogD: 0.022, hemi: [0xe0f2fe, 0x10b981, 1.15], sun: [0xfffbeb, 1.55], mtn: [0x7dd3fc, 0x38bdf8], decor: 'village' },
    tongmon: { preset: 'sunset_temple', floor: 0x1e293b, rings: [0xfde047, 0xe11d48], leaf: 0xe11d48, petal: 0xe11d48, stream: 0x94a3b8, bridge: 0x1e293b, moss: 0x78350f, glow: 0xfde047, sky: ['#c2410c', '#fde047'], fog: 0x94a3b8, fogD: 0.026, hemi: [0xfde047, 0x1e293b, 1.1],  sun: [0xfde047, 1.65], mtn: [0x78350f, 0x92400e], decor: 'sect' },
    linhson: { preset: 'green_day',     floor: 0x1b3b2b, rings: [0x84cc16, 0x2dd4bf], leaf: 0x10b981, petal: 0xf472b6, stream: 0x2dd4bf, bridge: 0x92400e, moss: 0x84cc16, glow: 0xfde047, sky: ['#38bdf8', '#e0f2fe'], fog: 0xbae6fd, fogD: 0.022, hemi: [0xe0f2fe, 0x10b981, 1.2],  sun: [0xfffbeb, 1.6],  mtn: [0x7dd3fc, 0x38bdf8], decor: 'spirit' },
    tientri: { preset: 'sunset_temple', floor: 0x1e293b, rings: [0xfde047, 0xe11d48], leaf: 0xe11d48, petal: 0xe11d48, stream: 0x94a3b8, bridge: 0x1e293b, moss: 0x78350f, glow: 0xfde047, sky: ['#c2410c', '#fde047'], fog: 0x94a3b8, fogD: 0.026, hemi: [0xfde047, 0x1e293b, 1.15], sun: [0xfde047, 1.7],  mtn: [0x78350f, 0x92400e], decor: 'immortal' },
    hukhong: { preset: 'void',          floor: 0x151332, rings: [0xa855f7, 0x38bdf8], leaf: 0x6366f1, petal: 0xc4b5fd, stream: 0x4f46e5, bridge: 0x312e81, moss: 0x8b5cf6, glow: 0xc4b5fd, sky: ['#312e81', '#0f172a'], fog: 0x312e81, fogD: 0.025, hemi: [0xc4b5fd, 0x1e1b4b, 1.05], sun: [0xe0e7ff, 1.4],  mtn: [0x312e81, 0x4338ca], decor: 'void' }
  },

  /* 1.6.0: Luân Hồi. Hết thọ nguyên: nhận Đạo Vận = (cảnh giới đạt được + 1) ^ gainPow, giữ lại baseKeep công pháp (+ bonus dv_keep). */
  REBIRTH_RULES: { gainPow: 1.35, baseKeep: 1 },

  /* Bonus vĩnh viễn mua bằng Đạo Vận. Giá cấp kế = cost[0] + cost[1] x cấp hiện tại.
     stat: xpPct, hpPct, mpPct, atkPct, defPct, spdPct (cộng theo tỉ lệ), breakFlat (điểm %), karmaCut, regen, lifeStart (năm), keepArts (công pháp).
     fmt: cách hiện số (pct: x100 rồi thêm %, pt: thêm %, yr: năm, n: số). */
  REBIRTH_BONUSES: [
    { id: 'dv_xp',    name: 'Thiên Địa Cộng Hưởng',  stat: 'xpPct',     per: 0.05, fmt: 'pct', maxLv: 10, cost: [4, 3],   desc: 'Mỗi cấp +5% tốc độ tu luyện.' },
    { id: 'dv_break', name: 'Phá Cảnh Đạo Tâm',      stat: 'breakFlat', per: 2,    fmt: 'pt',  maxLv: 10, cost: [5, 4],   desc: 'Mỗi cấp +2% tỷ lệ Đột Phá.' },
    { id: 'dv_hp',    name: 'Bất Diệt Thể Phách',    stat: 'hpPct',     per: 0.05, fmt: 'pct', maxLv: 10, cost: [3, 2],   desc: 'Mỗi cấp +5% Sinh lực tối đa.' },
    { id: 'dv_mp',    name: 'Tử Phủ Khuếch Trương',  stat: 'mpPct',     per: 0.05, fmt: 'pct', maxLv: 10, cost: [3, 2],   desc: 'Mỗi cấp +5% Linh lực tối đa.' },
    { id: 'dv_atk',   name: 'Kiếm Tâm Thông Minh',   stat: 'atkPct',    per: 0.04, fmt: 'pct', maxLv: 10, cost: [4, 3],   desc: 'Mỗi cấp +4% Công kích.' },
    { id: 'dv_def',   name: 'Hộ Đạo Kim Quang',      stat: 'defPct',    per: 0.04, fmt: 'pct', maxLv: 10, cost: [4, 3],   desc: 'Mỗi cấp +4% Phòng ngự.' },
    { id: 'dv_spd',   name: 'Phong Hành Vô Ảnh',     stat: 'spdPct',    per: 0.04, fmt: 'pct', maxLv: 8,  cost: [3, 2],   desc: 'Mỗi cấp +4% Tốc độ.' },
    { id: 'dv_karma', name: 'Đạo Tâm Bất Nhiễm',     stat: 'karmaCut',  per: 0.05, fmt: 'pct', maxLv: 6,  cost: [4, 3],   desc: 'Mỗi cấp giảm 5% Tâm ma tích tụ.' },
    { id: 'dv_regen', name: 'Sinh Cơ Bất Tuyệt',     stat: 'regen',     per: 0.10, fmt: 'pct', maxLv: 5,  cost: [3, 2],   desc: 'Mỗi cấp +10% tốc độ hồi Sinh lực.' },
    { id: 'dv_life',  name: 'Trường Sinh Đạo Quả',   stat: 'lifeStart', per: 15,   fmt: 'yr',  maxLv: 10, cost: [3, 2],   desc: 'Mỗi cấp +15 năm thọ nguyên khởi đầu mỗi kiếp.' },
    { id: 'dv_keep',  name: 'Đạo Pháp Truyền Thừa',  stat: 'keepArts',  per: 1,    fmt: 'n',   maxLv: 2,  cost: [12, 10], desc: 'Mỗi cấp giữ thêm 1 công pháp khi Luân Hồi.' }
  ]
,

  WORLD_NPCS: [
    { id: 'npc_merchant', role: 'merchant', name: 'Thương Nhân Du Hành', hint: 'Chợ Lưu Động', x: -3.4, z: -2.8, color: 0xfbbf24, robe: 0x92400e, desc: 'Bán 5 vật phẩm đặc biệt đổi mới mỗi ngày.' },
    { id: 'npc_elder',    role: 'elder',    name: 'Trưởng Lão Thủ Hộ', hint: 'Nhận Nhiệm Vụ', x: 3.4,  z: -2.8, color: 0x38bdf8, robe: 0x1e3a8a, desc: 'Giao nhiệm vụ ngắn tại khu vực (hái thuốc, diệt yêu).' }
  ],

  EQUIP_SETS: {
    bo_thanh_moc:  { name: 'Bộ Thanh Mộc',  b2: { hpPct: 0.10 }, b4: { atkPct: 0.18, xpPct: 0.15 }, desc2: '+10% Sinh lực', desc4: '+18% Công kích, +15% Tu luyện' },
    bo_xich_viem:  { name: 'Bộ Xích Viêm',  b2: { atkPct: 0.12 }, b4: { atkPct: 0.22, defPct: 0.20 }, desc2: '+12% Công kích', desc4: '+22% Công kích, +20% Phòng ngự' },
    bo_huyen_bang: { name: 'Bộ Huyền Băng', b2: { defPct: 0.15 }, b4: { atkPct: 0.28, hpPct: 0.25 }, desc2: '+15% Phòng ngự', desc4: '+28% Công kích, +25% Sinh lực' },
    bo_thien_dao:  { name: 'Bộ Thiên Đạo',  b2: { hpPct: 0.20, mpPct: 0.20 }, b4: { atkPct: 0.35, defPct: 0.35, hpPct: 0.35, xpPct: 0.30 }, desc2: '+20% Sinh/Linh lực', desc4: '+35% Công/Thủ/Máu, +30% Tu luyện' }
  },

  SECT_RANKS: [
    { id: 0, name: 'Ngoại Môn Đệ Tử',   minContrib: 0,    minRealm: 0,  salary: 35 },
    { id: 1, name: 'Nội Môn Đệ Tử',     minContrib: 120,  minRealm: 3,  salary: 90 },
    { id: 2, name: 'Chân Truyền Đệ Tử', minContrib: 450,  minRealm: 9,  salary: 240 },
    { id: 3, name: 'Tông Môn Trưởng Lão',minContrib: 1200, minRealm: 12, salary: 650 }
  ],

  COMPANIONS: [
    { id: 'to_thanh_tuyet', name: 'Tô Thanh Tuyết', el: 'thuy', color: 0x7dd3fc, skillName: 'Thanh Liên Trị Liệu', skillType: 'heal', val: 0.14, desc: 'Trong trận có 35% hồi 14% Sinh lực; hảo cảm tăng +Tu luyện.' },
    { id: 'luc_vo_song',    name: 'Lục Vô Song',    el: 'hoa',  color: 0xf43f5e, skillName: 'Kiếm Khí Trợ Chiến',  skillType: 'atk',  val: 0.35, desc: 'Trong trận có 35% đánh bồi thêm 35% sát thương; hảo cảm tăng +Công kích.' },
    { id: 'mac_ly',         name: 'Mạc Ly',         el: 'moc',  color: 0x34d399, skillName: 'Linh Mộc Hộ Thuẫn',   skillType: 'mp',   val: 0.12, desc: 'Trong trận có 35% hồi 12% Linh lực; hảo cảm tăng +Phòng ngự.' }
  ],

  NATAL_TREASURES: [
    { id: 'hon_don_chung',    name: 'Hỗn Độn Chung',    el: 'tho', color: 0xfbbf24, skill: 'Chấn Hồn Chung (giảm 15% sát thương nhận + phản chấn)', hp: 80, def: 14, atk: 8,  mp: 40, desc: 'Phòng ngự kiên cố, bảo vệ đạo tâm.' },
    { id: 'tru_tien_kiem_bp', name: 'Tru Tiên Kiếm Phôi',el: 'kim', color: 0x38bdf8, skill: 'Tru Tiên Kiếm Ý (+12% sát thương kỹ năng)',             hp: 40, def: 6,  atk: 20, mp: 30, desc: 'Kiếm khí sắc bén, công kích vô song.' },
    { id: 'cuu_pham_lien',    name: 'Cửu Phẩm Liên Đài',el: 'moc', color: 0x10b981, skill: 'Thanh Liên Tụ Khí (+8% tốc độ tu luyện & hồi linh)',    hp: 60, def: 10, atk: 10, mp: 70, desc: 'Sinh cơ dồi dào, tu luyện thần tốc.' }
  ],

  DAILY_QUEST_POOL: [
    { id: 'dq_gather', name: 'Hái Thuốc Đào Quặng', stat: 'gathers', goal: 20, stone: 120, desc: 'Hái thuốc hoặc đào quặng 20 điểm.' },
    { id: 'dq_kill',   name: 'Trừ Yêu Diệt Ma',     stat: 'kills',   goal: 15, stone: 150, desc: 'Hạ 15 yêu thú bất kỳ.' },
    { id: 'dq_fly',    name: 'Ngự Kiếm Du Ngoạn',   stat: 'flyTime', goal: 180, stone: 140, desc: 'Ngự kiếm phi hành tổng cộng 3 phút (180 giây).' },
    { id: 'dq_gate',   name: 'Xuyên Qua Linh Giới', stat: 'gates',   goal: 5,  stone: 110, desc: 'Đi qua cổng chuyển khu 5 lần.' }
  ],

  WEEKLY_QUEST_POOL: [
    { id: 'wq_wander', name: 'Tuần Săn Yêu Diệt Ma', stat: 'wanderKills', goal: 60, stone: 650, desc: 'Hạ 60 quái lang thang trong tuần.' },
    { id: 'wq_gather', name: 'Tuần Thu Thập Linh Vật', stat: 'gathers',   goal: 80, stone: 600, desc: 'Hái thuốc/đào quặng 80 lần trong tuần.' }
  ]
};
