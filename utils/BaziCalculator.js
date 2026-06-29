












const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const SHENG_XIAO = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];


const GAN_WUXING = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
  '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
};

const ZHI_WUXING = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
  '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

const GAN_YINYANG = {
  '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴', '戊': '阳',
  '己': '阴', '庚': '阳', '辛': '阴', '壬': '阳', '癸': '阴'
};

const WUXING_COLOR = {
  '金': '#FFB300', 
  '木': '#43A047', 
  '水': '#1E88E5', 
  '火': '#E53935', 
  '土': '#8D6E63'  
};



function hourToZhiIndex(hour24) {
  
  
  return Math.floor(((hour24 + 1) % 24) / 2);
}


function parseShichenToZhiIndex(birthTime) {
  if (!birthTime || typeof birthTime !== 'string') return -1;
  const t = birthTime.trim();
  if (!t || t.indexOf('未知') !== -1 || t.indexOf('不确定') !== -1) return -1;
  
  for (let i = 0; i < DI_ZHI.length; i++) {
    if (t.indexOf(DI_ZHI[i] + '时') !== -1) return i;
  }
  
  const m = t.match(/(\d{1,2})\s*[:：]/);
  if (m) {
    const h = parseInt(m[1], 10);
    if (!isNaN(h) && h >= 0 && h <= 23) return hourToZhiIndex(h);
  }
  return -1;
}




function getMonthGanStart(yearGanIndex) {
  
  
  const startMap = [2, 4, 6, 8, 0]; 
  return startMap[yearGanIndex % 5];
}



function getHourGanStart(dayGanIndex) {
  
  
  const startMap = [0, 2, 4, 6, 8];
  return startMap[dayGanIndex % 5];
}




const MONTH_JIE_DAY = {
  1: 6,   
  2: 4,   
  3: 6,   
  4: 5,   
  5: 6,   
  6: 6,   
  7: 7,   
  8: 8,   
  9: 8,   
  10: 8,  
  11: 7,  
  12: 7   
};



function getMonthZhiIndex(gMonth) {
  
  
  return gMonth % 12; 
}



function getMonthOrderFromZhi(monthZhiIndex) {
  
  return ((monthZhiIndex - 2 + 12) % 12) + 1;
}


function toLocalMidnight(y, m, d) {
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}


function diffDays(fromDate, toDate) {
  const MS = 24 * 60 * 60 * 1000;
  
  return Math.round((toDate.getTime() - fromDate.getTime()) / MS);
}



const DAY_BASE = {
  year: 2000, month: 1, day: 1,
  ganIndex: 6,  
  zhiIndex: 4   
};


const DAY_BASE_JZ = 16;

function ganZhiByIndex(jzIndex) {
  const n = ((jzIndex % 60) + 60) % 60;
  return {
    gan: TIAN_GAN[n % 10],
    zhi: DI_ZHI[n % 12],
    ganIndex: n % 10,
    zhiIndex: n % 12
  };
}

function makePillar(ganIndex, zhiIndex) {
  const gan = TIAN_GAN[ganIndex];
  const zhi = DI_ZHI[zhiIndex];
  return {
    gan: gan,
    zhi: zhi,
    ganZhi: gan + zhi,
    ganWuxing: GAN_WUXING[gan],
    zhiWuxing: ZHI_WUXING[zhi],
    ganColor: WUXING_COLOR[GAN_WUXING[gan]],
    zhiColor: WUXING_COLOR[ZHI_WUXING[zhi]]
  };
}


function computeBazi(birthDate, birthTime) {
  if (!birthDate || typeof birthDate !== 'string') return null;
  const parts = birthDate.split(/[-/.]/).map(s => parseInt(s, 10));
  if (parts.length < 3 || parts.some(isNaN)) return null;
  let [gy, gm, gd] = parts;
  if (gy < 1900 || gy > 2100 || gm < 1 || gm > 12 || gd < 1 || gd > 31) return null;

  
  let baziYear = gy;
  
  if (gm < 2 || (gm === 2 && gd < MONTH_JIE_DAY[2])) {
    baziYear = gy - 1;
  }
  
  
  const yearJz = ((baziYear - 1984) % 60 + 60) % 60;
  const yearGanIndex = yearJz % 10;
  const yearZhiIndex = yearJz % 12;
  const yearPillar = makePillar(yearGanIndex, yearZhiIndex);
  const shengXiao = SHENG_XIAO[yearZhiIndex];

  
  
  let belongMonth = gm;
  if (gd < MONTH_JIE_DAY[gm]) {
    belongMonth = gm - 1;
    if (belongMonth < 1) belongMonth = 12; 
  }
  const monthZhiIndex = getMonthZhiIndex(belongMonth);
  const monthOrder = getMonthOrderFromZhi(monthZhiIndex); 
  const monthGanStart = getMonthGanStart(yearGanIndex);   
  const monthGanIndex = (monthGanStart + (monthOrder - 1)) % 10;
  const monthPillar = makePillar(monthGanIndex, monthZhiIndex);

  
  const baseDate = toLocalMidnight(DAY_BASE.year, DAY_BASE.month, DAY_BASE.day);
  const targetDate = toLocalMidnight(gy, gm, gd);
  const dayDelta = diffDays(baseDate, targetDate);
  const dayJz = ((DAY_BASE_JZ + dayDelta) % 60 + 60) % 60;
  const dayGz = ganZhiByIndex(dayJz);
  const dayPillar = makePillar(dayGz.ganIndex, dayGz.zhiIndex);
  const dayMaster = dayGz.gan;            
  const dayMasterWuxing = GAN_WUXING[dayMaster];
  const dayMasterYinYang = GAN_YINYANG[dayMaster];

  
  let hourPillar = null;
  let hourKnown = false;
  const hourZhiIndex = parseShichenToZhiIndex(birthTime);
  if (hourZhiIndex >= 0) {
    hourKnown = true;
    const hourGanStart = getHourGanStart(dayGz.ganIndex); 
    const hourGanIndex = (hourGanStart + hourZhiIndex) % 10;
    hourPillar = makePillar(hourGanIndex, hourZhiIndex);
  }

  
  const wuxingCount = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
  const collect = (p) => {
    if (!p) return;
    wuxingCount[GAN_WUXING[p.gan]]++;
    wuxingCount[ZHI_WUXING[p.zhi]]++;
  };
  collect(yearPillar);
  collect(monthPillar);
  collect(dayPillar);
  collect(hourPillar);

  const totalChars = hourKnown ? 8 : 6;
  const wuxingStats = Object.keys(wuxingCount).map(k => ({
    name: k,
    count: wuxingCount[k],
    color: WUXING_COLOR[k],
    percent: totalChars > 0 ? Math.round((wuxingCount[k] / totalChars) * 100) : 0
  }));
  
  const lacking = wuxingStats.filter(w => w.count === 0).map(w => w.name);

  
  const baziText =
    `${yearPillar.ganZhi}年 ${monthPillar.ganZhi}月 ${dayPillar.ganZhi}日` +
    (hourKnown ? ` ${hourPillar.ganZhi}时` : ' （时辰未知）');

  const note = hourKnown
    ? '八字四柱齐全，月柱/年柱按节气近似分界，临近交节日期（如立春、月初节令）可能有±1天误差。'
    : '未提供出生时辰，仅排年月日三柱，时柱从略，结果仅供参考。';

  return {
    valid: true,
    hourKnown: hourKnown,
    
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar
    },
    
    pillarList: [
      { label: '年柱', pillar: yearPillar },
      { label: '月柱', pillar: monthPillar },
      { label: '日柱', pillar: dayPillar },
      { label: '时柱', pillar: hourPillar } 
    ],
    shengXiao: shengXiao,
    dayMaster: dayMaster,
    dayMasterWuxing: dayMasterWuxing,
    dayMasterYinYang: dayMasterYinYang,
    wuxingStats: wuxingStats,
    lacking: lacking,
    baziText: baziText,
    note: note
  };
}

module.exports = {
  computeBazi,
  
  TIAN_GAN,
  DI_ZHI,
  SHENG_XIAO,
  GAN_WUXING,
  ZHI_WUXING,
  WUXING_COLOR,
  parseShichenToZhiIndex,
  ganZhiByIndex
};
