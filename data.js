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
    { id: 'tien_ton',   name: 'Vạn Cổ Tiên Tôn',    minRealm: 17, bonus: { atk: 900, def: 600, spd: 120, xpPct: 0.50 } }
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
    { name: 'Luyện Khí Tầng 1',  reqXp: 100,     baseRate: 90, hp: 140,   mp: 50,   atk: 16,   def: 7,    spd: 12,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 2',  reqXp: 190,     baseRate: 86, hp: 180,   mp: 65,   atk: 21,   def: 10,   spd: 14,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 3',  reqXp: 340,     baseRate: 83, hp: 230,   mp: 80,   atk: 27,   def: 13,   spd: 16,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 4',  reqXp: 580,     baseRate: 79, hp: 290,   mp: 100,  atk: 34,   def: 17,   spd: 18,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 5',  reqXp: 950,     baseRate: 75, hp: 360,   mp: 125,  atk: 43,   def: 22,   spd: 21,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 6',  reqXp: 1500,    baseRate: 71, hp: 450,   mp: 155,  atk: 54,   def: 28,   spd: 24,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 7',  reqXp: 2400,    baseRate: 67, hp: 560,   mp: 190,  atk: 67,   def: 35,   spd: 27,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 8',  reqXp: 3800,    baseRate: 63, hp: 700,   mp: 230,  atk: 83,   def: 43,   spd: 31,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Luyện Khí Tầng 9',  reqXp: 5800,    baseRate: 59, hp: 880,   mp: 280,  atk: 102,  def: 53,   spd: 35,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Trúc Cơ Sơ Kỳ',     reqXp: 10000,   baseRate: 48, hp: 1350,  mp: 420,  atk: 155,  def: 82,   spd: 46,  lifespanAdd: 100,  major: true,  tribulation: 3 },
    { name: 'Trúc Cơ Trung Kỳ',  reqXp: 17000,   baseRate: 53, hp: 1750,  mp: 520,  atk: 195,  def: 105,  spd: 52,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Trúc Cơ Hậu Kỳ',    reqXp: 28000,   baseRate: 49, hp: 2300,  mp: 660,  atk: 250,  def: 135,  spd: 60,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Kim Đan Sơ Kỳ',     reqXp: 48000,   baseRate: 38, hp: 3400,  mp: 980,  atk: 375,  def: 200,  spd: 78,  lifespanAdd: 250,  major: true,  tribulation: 5 },
    { name: 'Kim Đan Trung Kỳ',  reqXp: 82000,   baseRate: 42, hp: 4400,  mp: 1220, atk: 475,  def: 255,  spd: 88,  lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Kim Đan Hậu Kỳ',    reqXp: 135000,  baseRate: 38, hp: 5700,  mp: 1550, atk: 600,  def: 325,  spd: 100, lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Nguyên Anh Sơ Kỳ',  reqXp: 230000,  baseRate: 30, hp: 8500,  mp: 2300, atk: 900,  def: 480,  spd: 130, lifespanAdd: 500,  major: true,  tribulation: 7 },
    { name: 'Nguyên Anh Hậu Kỳ', reqXp: 400000,  baseRate: 32, hp: 11800, mp: 3100, atk: 1240, def: 660,  spd: 155, lifespanAdd: 0,    major: false, tribulation: 0 },
    { name: 'Hóa Thần Chi Cảnh', reqXp: 720000,  baseRate: 25, hp: 19000, mp: 5000, atk: 1950, def: 1050, spd: 210, lifespanAdd: 1000, major: true,  tribulation: 9 },
    { name: 'Luyện Hư Sơ Kỳ',    reqXp: 1300000, baseRate: 22, hp: 30000, mp: 8000, atk: 3000, def: 1600, spd: 270, lifespanAdd: 1500, major: true,  tribulation: 9 },
    { name: 'Hợp Thể Chi Cảnh',  reqXp: 2400000, baseRate: 18, hp: 48000, mp: 13000,atk: 4800, def: 2600, spd: 340, lifespanAdd: 2500, major: true,  tribulation: 9 },
    { name: 'Đại Thừa Chi Cảnh', reqXp: 4500000, baseRate: 15, hp: 78000, mp: 21000,atk: 7800, def: 4200, spd: 430, lifespanAdd: 4000, major: true,  tribulation: 9 },
    { name: 'Độ Kiếp Phi Thăng', reqXp: 9000000, baseRate: 12, hp: 130000,mp: 36000,atk: 13000,def: 7200, spd: 560, lifespanAdd: 9000, major: true,  tribulation: 12 }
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
    { id: 'cuu_tieu_loi',    cat: 'than_thong',name: 'Cửu Tiêu Thần Lôi Ấn',       grade: 'Thiên Giai Thượng Phẩm',el: 'kim',  minRealm: 10, minComp: 24, baseCost: 380, maxLv: 8,  xpMult: 0.18, hp: 60,  mp: 70,  atk: 65,  def: 18, spd: 12, desc: 'Thần thông dẫn thiên lôi giáng thế, uy lực chấn nhiếp quần ma.' }
  ],

  SKILLS: [
    { id: 'kiem_khi_tram', fx: 'slash',  cat: 'chu_dong',  name: 'Thanh Phong Kiếm Khí',  mpCost: 12, mult: 1.35, el: 'kim',  reqArt: null,            fxColor: 0xfbbf24, desc: 'Phóng ra luồng kiếm khí sắc bén chém thẳng vào địch.' },
    { id: 'hoa_lien_no', fx: 'fire',    cat: 'chu_dong',  name: 'Xích Diễm Hỏa Liên',    mpCost: 22, mult: 1.65, el: 'hoa',  reqArt: null,            fxColor: 0xf43f5e, desc: 'Ngưng tụ hỏa liên thiêu đốt mục tiêu hệ Kim/Mộc.' },
    { id: 'ho_the_linh_quang', cat: 'bi_dong',name: 'Hộ Thể Linh Quang',     mpCost: 0,  mult: 0,    el: 'tho',  reqArt: 'bat_diet_than', fxColor: 0x34d399, desc: 'Bị động: Giảm 15% sát thương nhận vào khi chiến đấu.' },
    { id: 'van_kiem_quy', fx: 'rain',   cat: 'tuyet_ky',  name: 'Vạn Kiếm Quy Tông',     mpCost: 42, mult: 2.35, el: 'kim',  reqArt: 'ngu_hanh_luan', fxColor: 0x38bdf8, desc: 'Tuyệt kỹ triệu hồi mưa kiếm giáng xuống diện rộng.' },
    { id: 'thien_loi_giang', fx: 'lightning',cat: 'than_thong',name: 'Thiên Lôi Phá Diệt',    mpCost: 65, mult: 3.10, el: 'kim',  reqArt: 'cuu_tieu_loi',  fxColor: 0xa855f7, desc: 'Thần thông tối thượng, giáng lôi phạt kèm hiệu ứng bạo kích.' }
  ],

  EQUIP_SLOTS: {
    weapon:    'Vũ Khí',
    armor:     'Giáp Y',
    treasure:  'Pháp Bảo',
    accessory: 'Trang Sức'
  },

  EQUIP_TEMPLATES: [
    { id: 'thanh_phong_kiem', slot: 'weapon',    name: 'Thanh Phong Kiếm',    el: 'moc',  style: 'sword', color: 0x34d399, price: 80,  atk: 22,  def: 4,   spd: 5,  hp: 20,  mp: 10 },
    { id: 'xich_viem_dao',    slot: 'weapon',    name: 'Xích Viêm Trọng Đao', el: 'hoa',  style: 'blade', color: 0xf43f5e, price: 240, atk: 68,  def: 10,  spd: 4,  hp: 60,  mp: 20 },
    { id: 'thai_hu_tien_kiem',slot: 'weapon',    name: 'Thái Hư Tiên Kiếm',   el: 'kim',  style: 'sword', color: 0xfacc15, price: 820, atk: 220, def: 30,  spd: 22, hp: 180, mp: 90 },
    { id: 'thanh_moc_giap',   slot: 'armor',     name: 'Thanh Mộc Đạo Bào',   el: 'moc',  style: 'robe',  color: 0x065f46, price: 85,  atk: 4,   def: 20,  spd: 3,  hp: 110, mp: 20 },
    { id: 'huyen_quy_giap',   slot: 'armor',     name: 'Huyền Quy Huyền Giáp',el: 'tho',  style: 'robe',  color: 0x78350f, price: 290, atk: 12,  def: 75,  spd: 0,  hp: 360, mp: 50 },
    { id: 'tu_kim_tien_y',    slot: 'armor',     name: 'Tử Kim Tiên Y',       el: 'kim',  style: 'robe',  color: 0x5b21b6, price: 850, atk: 45,  def: 210, spd: 18, hp: 980, mp: 180 },
    { id: 'bat_quai_kinh',    slot: 'treasure',  name: 'Bát Quái Hộ Tâm Kính',el: 'kim',  style: 'halo',  color: 0xfbbf24, price: 150, atk: 15,  def: 22,  spd: 6,  hp: 90,  mp: 40 },
    { id: 'hon_nguyen_chau',  slot: 'treasure',  name: 'Hỗn Nguyên Linh Châu',el: 'thuy', style: 'orb',   color: 0x38bdf8, price: 540, atk: 75,  def: 75,  spd: 18, hp: 320, mp: 160 },
    { id: 'tu_linh_ngoc_boi', slot: 'accessory', name: 'Tụ Linh Ngọc Bội',    el: 'thuy', style: 'jade',  color: 0x2dd4bf, price: 110, atk: 8,   def: 8,   spd: 10, hp: 60,  mp: 55 },
    { id: 'phung_hoang_nhan', slot: 'accessory', name: 'Phượng Hoàng Linh Giới',el:'hoa',  style: 'ring',  color: 0xfb7185, price: 420, atk: 58,  def: 25,  spd: 24, hp: 180, mp: 110 }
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
    yeu_dan_co:    { id: 'yeu_dan_co',    name: 'Yêu Đan Thượng Cổ', cat: 'quest',    price: 0,  effect: 'xp', val: 900, desc: 'Rơi từ Boss Bí Cảnh. Luyện hóa: +900 Tu vi (tỉ lệ theo cảnh giới).' }
  },

  ALCHEMY_RECIPES: [
    { id: 'rec_tukhi',   output: 'tu_khi_dan',   name: 'Luyện Tụ Khí Đan',   req: { linh_thao: 2 }, stoneCost: 5,  baseSuccess: 82, minRealm: 0 },
    { id: 'rec_hoixuan', output: 'hoi_xuan_dan', name: 'Luyện Hồi Xuân Đan', req: { linh_thao: 1, huyet_sam: 1 }, stoneCost: 8, baseSuccess: 78, minRealm: 0 },
    { id: 'rec_holinh',  output: 'ho_linh_dan',  name: 'Luyện Hồi Linh Đan', req: { linh_thao: 2, huyet_sam: 1 }, stoneCost: 12, baseSuccess: 75, minRealm: 1 },
    { id: 'rec_homach',  output: 'ho_mach_dan',  name: 'Luyện Hộ Mạch Đan',  req: { linh_thao: 2, huyet_sam: 2 }, stoneCost: 18, baseSuccess: 68, minRealm: 3 },
    { id: 'rec_trucco',  output: 'truc_co_dan',  name: 'Luyện Trúc Cơ Đan',  req: { huyet_sam: 2, ngoc_tuy: 1 },  stoneCost: 55, baseSuccess: 54, minRealm: 7 }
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
    { id: 'kim',  name: 'Thiên Kiếm Tông', bonusType: 'atk', desc: 'Tông môn kiếm tu, tăng Công kích theo chức vị.' },
    { id: 'moc',  name: 'Thanh Mộc Cốc',   bonusType: 'xp',  desc: 'Thánh địa đan dược, tăng tốc độ tu luyện.' },
    { id: 'thuy', name: 'Huyền Thủy Cung', bonusType: 'mp',  desc: 'Tinh thông thủy pháp, tăng Linh lực & Tu vi.' },
    { id: 'hoa',  name: 'Xích Viêm Môn',   bonusType: 'atk', desc: 'Luyện khí & Hỏa công bá đạo.' },
    { id: 'tho',  name: 'Hậu Thổ Điện',    bonusType: 'def', desc: 'Chú trọng nhục thân & trận pháp phòng ngự.' }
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
    { id: 'q_break',     name: 'Đột Phá Bình Cảnh',   stat: 'breaks',    goal: 1,  stone: 120, xpPct: 0.08 }
  ],

  ACHIEVEMENTS: [
    { id: 'ach_trucco',  name: 'Bước Vào Tiên Đồ',    desc: 'Đạt cảnh giới Trúc Cơ Sơ Kỳ.',   cond: { type: 'realm', value: 9 },  rewardStone: 150 },
    { id: 'ach_kimdan',  name: 'Kim Đan Đại Đạo',     desc: 'Đạt cảnh giới Kim Đan Sơ Kỳ.',   cond: { type: 'realm', value: 12 }, rewardStone: 500 },
    { id: 'ach_killer',  name: 'Yêu Thú Khắc Tinh',   desc: 'Tiêu diệt 20 yêu thú bí cảnh.',   cond: { type: 'stat', key: 'kills', value: 20 }, rewardStone: 200 },
    { id: 'ach_artisan', name: 'Đan Khí Song Tuyệt',  desc: 'Luyện đan hoặc cường hóa 10 lần.',cond: { type: 'stats_sum', keys: ['crafts', 'forges'], value: 10 }, rewardStone: 220 }
  ]
};
