
















const CYCLES = {
  physical: 23,
  emotional: 28,
  intellectual: 33,
  spirit: 53,
  aesthetics: 43
};

const WEIGHTS = {
  physical: 1.0,
  emotional: 1.0,
  intellectual: 1.0,
  spirit: 0.6,
  aesthetics: 0.6
};


function fortuneAtDay(day) {
  let sum = 0;
  let wsum = 0;
  for (const key in CYCLES) {
    const v = Math.sin((2 * Math.PI * day) / CYCLES[key]); 
    sum += v * WEIGHTS[key];
    wsum += WEIGHTS[key];
  }
  const avg = sum / wsum;          
  return (avg + 1) * 50;           
}


function diffDaysLocal(from, to) {
  const MS = 24 * 60 * 60 * 1000;
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / MS);
}


function computeLifeKline(birthDate, options) {
  if (!birthDate || typeof birthDate !== 'string') return null;
  const parts = birthDate.split(/[-/.]/).map(s => parseInt(s, 10));
  if (parts.length < 3 || parts.some(isNaN)) return null;
  const [by, bm, bd] = parts;

  const opts = options || {};
  const today = opts.today instanceof Date ? opts.today : new Date();
  const pastYears = typeof opts.pastYears === 'number' ? opts.pastYears : 6;
  const futureYears = typeof opts.futureYears === 'number' ? opts.futureYears : 4;

  const birth = new Date(by, bm - 1, bd);
  if (isNaN(birth.getTime())) return null;

  
  let currentAge = today.getFullYear() - by;
  const hadBirthdayThisYear =
    (today.getMonth() + 1 > bm) ||
    (today.getMonth() + 1 === bm && today.getDate() >= bd);
  if (!hadBirthdayThisYear) currentAge -= 1;
  if (currentAge < 0) currentAge = 0;

  
  let startAge = currentAge - pastYears;
  if (startAge < 0) startAge = 0;
  const endAge = currentAge + futureYears;

  const categories = [];
  const candleData = [];   
  const maData = [];       
  let todayIndex = 0;

  for (let age = startAge; age <= endAge; age++) {
    
    const yearStart = new Date(by + age, bm - 1, bd);
    const yearEnd = new Date(by + age + 1, bm - 1, bd - 1);

    const startDay = diffDaysLocal(birth, yearStart);
    const endDay = diffDaysLocal(birth, yearEnd);

    const open = fortuneAtDay(startDay);
    const close = fortuneAtDay(endDay);

    
    let high = -Infinity, low = Infinity, total = 0, n = 0;
    for (let d = startDay; d <= endDay; d++) {
      const f = fortuneAtDay(d);
      if (f > high) high = f;
      if (f < low) low = f;
      total += f;
      n++;
    }
    const mid = n > 0 ? total / n : (open + close) / 2;

    
    high = Math.max(high, open, close);
    low = Math.min(low, open, close);

    const round1 = (x) => Math.round(x * 10) / 10;
    categories.push(age + '岁');
    candleData.push([round1(open), round1(close), round1(low), round1(high)]);
    maData.push(round1(mid));

    if (age === currentAge) todayIndex = categories.length - 1;
  }

  
  const cur = candleData[todayIndex] || [50, 50, 50, 50];
  const curTrend = cur[1] >= cur[0] ? '上行' : '下行';
  const curFortune = Math.round(fortuneAtDay(diffDaysLocal(birth, today)));

  const series = [
    {
      name: '人生K线',
      data: candleData
    }
  ];

  return {
    categories: categories,
    series: series,
    maData: maData,         
    todayIndex: todayIndex,
    currentAge: currentAge,
    currentFortune: curFortune,
    currentTrend: curTrend,
    summary:
      `当前 ${currentAge} 岁，今日综合运势约 ${curFortune} 分，本年度走势${curTrend}。` +
      `图中展示 ${startAge}~${endAge} 岁的人生运势 K 线（红涨绿跌），橙线为年度运势均线。`
  };
}

module.exports = {
  computeLifeKline,
  fortuneAtDay,
  CYCLES,
  WEIGHTS
};
