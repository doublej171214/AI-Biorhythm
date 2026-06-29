


















const TRIGRAMS = [
  { bin: 0, name: '坤', nature: '地', symbol: '☷' }, 
  { bin: 1, name: '震', nature: '雷', symbol: '☳' }, 
  { bin: 2, name: '坎', nature: '水', symbol: '☵' }, 
  { bin: 3, name: '兑', nature: '泽', symbol: '☱' }, 
  { bin: 4, name: '艮', nature: '山', symbol: '☶' }, 
  { bin: 5, name: '离', nature: '火', symbol: '☲' }, 
  { bin: 6, name: '巽', nature: '风', symbol: '☴' }, 
  { bin: 7, name: '乾', nature: '天', symbol: '☰' }  
];



const HEXAGRAMS = {
  '乾_乾': { name: '乾为天',   judge: '元亨利贞。天行健，君子自强不息，大吉而宜守正。' },
  '坤_坤': { name: '坤为地',   judge: '元亨，利牝马之贞。厚德载物，宜随顺、宜守、先迷后得。' },
  '坎_震': { name: '水雷屯',   judge: '万事起头难，盘桓未通；利建侯，宜储势勿急进。' },
  '艮_坎': { name: '山水蒙',   judge: '蒙昧待启，初筮告；宜虚心求教、培本固元。' },
  '坎_乾': { name: '水天需',   judge: '云上于天，需待时机；有孚光亨，宜等待、宜饮食安养。' },
  '乾_坎': { name: '天水讼',   judge: '上刚下险，争讼之象；宜止争和解，终凶慎诉。' },
  '坤_坎': { name: '地水师',   judge: '兵众之象，师出有名；宜任贤纪律严明，可成。' },
  '坎_坤': { name: '水地比',   judge: '亲比辅成，水地相亲；宜择善而从、广结善缘。' },
  '巽_乾': { name: '风天小畜', judge: '密云不雨，小有积蓄；宜小处用力、积小成大。' },
  '乾_兑': { name: '天泽履',   judge: '履虎尾不咥人，谨慎而行；宜守礼循序则吉。' },
  '坤_乾': { name: '地天泰',   judge: '天地交而万物通，泰然亨吉；宜把握良机、上下同心。' },
  '乾_坤': { name: '天地否',   judge: '天地不交，闭塞不通；宜守正待变、勿轻举妄动。' },
  '乾_离': { name: '天火同人', judge: '与人同心，同人于野；宜合作开诚、利涉大川。' },
  '离_乾': { name: '火天大有', judge: '火在天上，大有所获；元亨，宜顺天休命、谦守其盛。' },
  '坤_艮': { name: '地山谦',   judge: '地中有山，谦谦君子；亨，宜谦下守成，有终大吉。' },
  '震_坤': { name: '雷地豫',   judge: '雷出地奋，和乐之象；宜顺势而动、利建侯行师。' },
  '兑_震': { name: '泽雷随',   judge: '随时而动，泽中有雷；元亨利贞，宜顺随合宜则无咎。' },
  '艮_巽': { name: '山风蛊',   judge: '振敝治乱，山下有风；宜整治积弊、先甲后甲慎行。' },
  '坤_兑': { name: '地泽临',   judge: '泽上有地，居高临下；元亨利贞，宜趁势而进，戒骄。' },
  '巽_坤': { name: '风地观',   judge: '风行地上，观风察势；宜静观自省、以德服人。' },
  '离_震': { name: '火雷噬嗑', judge: '颐中有物，啮合去梗；宜明法决断、排除阻碍。' },
  '艮_离': { name: '山火贲',   judge: '山下有火，文饰之象；亨，宜修饰得体、文质相宜。' },
  '艮_坤': { name: '山地剥',   judge: '群阴剥阳，剥落之象；不利有攸往，宜守静待复。' },
  '坤_震': { name: '地雷复',   judge: '一阳来复，生机重现；亨，宜顺天时、反复其道吉。' },
  '乾_震': { name: '天雷无妄', judge: '动而健，无妄之灾；宜守正勿贪，不可妄为。' },
  '艮_乾': { name: '山天大畜', judge: '天在山中，大有蓄养；利贞，宜厚积笃实、利涉大川。' },
  '艮_震': { name: '山雷颐',   judge: '颐养之道，山下有雷；贞吉，宜慎言节食、养正自养。' },
  '兑_巽': { name: '泽风大过', judge: '大过栋桡，非常之时；宜刚柔权变、独立不惧。' },
  '坎_坎': { name: '坎为水',   judge: '重险相叠，水流不盈；宜诚信处险、行险而有功。' },
  '离_离': { name: '离为火',   judge: '明两作离，附丽光明；利贞亨，宜柔顺中正、守明则吉。' },
  '兑_艮': { name: '泽山咸',   judge: '山泽通气，交感相应；亨利贞，宜以虚受人、感而遂通。' },
  '震_巽': { name: '雷风恒',   judge: '雷风相与，恒久之道；亨无咎，宜守常持久、利有攸往。' },
  '乾_艮': { name: '天山遁',   judge: '天下有山，退避之象；宜及时引退、远小人则亨。' },
  '震_乾': { name: '雷天大壮', judge: '雷在天上，壮盛之象；利贞，宜守正用壮、不可恃强。' },
  '离_坤': { name: '火地晋',   judge: '明出地上，晋升之象；宜进德修业、昼日三接受福。' },
  '坤_离': { name: '地火明夷', judge: '明入地中，光明受伤；艰贞，宜韬光养晦、守正避祸。' },
  '巽_离': { name: '风火家人', judge: '风自火出，家道之象；利女贞，宜正家有序、各守其分。' },
  '离_兑': { name: '火泽睽',   judge: '上火下泽，乖离之象；小事吉，宜异中求同、求同存异。' },
  '坎_艮': { name: '水山蹇',   judge: '山上有水，行止维艰；利西南，宜见险能止、待援解困。' },
  '震_坎': { name: '雷水解',   judge: '雷雨作而险解；利西南，宜趁势纾难、宥过赦罪。' },
  '艮_兑': { name: '山泽损',   judge: '损下益上，惩忿窒欲；有孚元吉，宜节制自损、损中有得。' },
  '巽_震': { name: '风雷益',   judge: '损上益下，益民之象；利有攸往，宜见善则迁、利涉大川。' },
  '兑_乾': { name: '泽天夬',   judge: '泽上于天，决而能和；宜决断去恶、扬善于庭，戒恃强。' },
  '乾_巽': { name: '天风姤',   judge: '天下有风，不期而遇；女壮勿娶，宜防微杜渐、慎所遇。' },
  '兑_坤': { name: '泽地萃',   judge: '泽上于地，荟萃之象；亨，宜聚合人心、利见大人。' },
  '坤_巽': { name: '地风升',   judge: '地中生木，上升之象；元亨，宜循序渐进、积小以高大。' },
  '兑_坎': { name: '泽水困',   judge: '泽中无水，困穷之象；贞大人吉，宜守正自处、处困不失志。' },
  '坎_巽': { name: '水风井',   judge: '木上有水，井养不穷；宜修德养民、汲深济众，戒废井。' },
  '兑_离': { name: '泽火革',   judge: '泽中有火，变革之象；己日乃孚，宜顺时改革、革故鼎新。' },
  '离_巽': { name: '火风鼎',   judge: '木上有火，鼎新之象；元吉亨，宜稳重养贤、革旧立新。' },
  '震_震': { name: '震为雷',   judge: '洊雷震动，惊而后定；亨，宜临危不乱、恐惧修省。' },
  '艮_艮': { name: '艮为山',   judge: '兼山为艮，止其所止；宜安分知止、动静合时则无咎。' },
  '巽_艮': { name: '风山渐',   judge: '山上有木，循序渐进；女归吉，宜按部就班、积渐而成。' },
  '震_兑': { name: '雷泽归妹', judge: '泽上有雷，归妹之象；征凶无攸利，宜守正持恒、慎始虑终。' },
  '震_离': { name: '雷火丰',   judge: '雷电皆至，丰大之象；亨，宜把握盛时、日中则昃当戒满。' },
  '离_艮': { name: '火山旅',   judge: '山上有火，行旅之象；小亨，宜柔顺谨慎、客处守分。' },
  '巽_巽': { name: '巽为风',   judge: '随风相随，顺以巽入；小亨，宜申命行事、谦顺得宜。' },
  '兑_兑': { name: '兑为泽',   judge: '丽泽相说，和悦之象；亨利贞，宜以诚悦人、朋友讲习。' },
  '巽_坎': { name: '风水涣',   judge: '风行水上，涣散之象；亨，宜涣释疑难、聚散有道、利涉大川。' },
  '坎_兑': { name: '水泽节',   judge: '泽上有水，节制之象；亨，宜节用守度、苦节不可贞。' },
  '巽_兑': { name: '风泽中孚', judge: '泽上有风，诚信之象；豚鱼吉，宜以诚感物、利涉大川。' },
  '震_艮': { name: '雷山小过', judge: '山上有雷，小有过越；宜小事可为、谦恭俭约，不宜大举。' },
  '坎_离': { name: '水火既济', judge: '水火相济，事已成；亨小利贞，宜守成防变、慎终如始。' },
  '离_坎': { name: '火水未济', judge: '火水未交，事未成；亨，宜审慎图进、慎辨而后动则终成。' }
};



function tossOneLine(rng) {
  const rand = typeof rng === 'function' ? rng : (() => (Math.random() < 0.5 ? 0 : 1));
  let sum = 0;
  const coins = [];
  for (let i = 0; i < 3; i++) {
    const face = rand() ? 1 : 0; 
    coins.push(face);
    sum += face ? 3 : 2;
  }
  
  
  let yin1; 
  let moving;
  let label;
  switch (sum) {
    case 6: yin1 = 0; moving = true;  label = '老阴'; break; 
    case 7: yin1 = 1; moving = false; label = '少阳'; break; 
    case 8: yin1 = 0; moving = false; label = '少阴'; break; 
    case 9: yin1 = 1; moving = true;  label = '老阳'; break; 
    default: yin1 = 1; moving = false; label = '少阳'; break; 
  }
  return {
    coins: coins,    
    sum: sum,        
    yang: yin1,      
    moving: moving,  
    label: label     
  };
}



function hexagramFromYang(yangArr) {
  
  const lowerBin = (yangArr[0] ? 1 : 0) | (yangArr[1] ? 2 : 0) | (yangArr[2] ? 4 : 0);
  const upperBin = (yangArr[3] ? 1 : 0) | (yangArr[4] ? 2 : 0) | (yangArr[5] ? 4 : 0);
  const lower = TRIGRAMS[lowerBin];
  const upper = TRIGRAMS[upperBin];
  const key = upper.name + '_' + lower.name;
  const hx = HEXAGRAMS[key] || { name: upper.name + '上' + lower.name + '下', judge: '' };
  return {
    code: upperBin * 8 + lowerBin, 
    upper: upper,
    lower: lower,
    name: hx.name,
    judge: hx.judge
  };
}


function castHexagram(options) {
  const opts = options || {};
  let lines;
  if (Array.isArray(opts.lines) && opts.lines.length === 6) {
    lines = opts.lines;
  } else {
    lines = [];
    for (let i = 0; i < 6; i++) lines.push(tossOneLine(opts.rng));
  }

  
  const benYang = lines.map(l => (l.yang ? 1 : 0));
  const ben = hexagramFromYang(benYang);

  
  const movingPositions = [];
  lines.forEach((l, i) => { if (l.moving) movingPositions.push(i + 1); });

  
  let bian = null;
  if (movingPositions.length > 0) {
    const bianYang = lines.map(l => (l.moving ? (l.yang ? 0 : 1) : (l.yang ? 1 : 0)));
    bian = hexagramFromYang(bianYang);
  }

  
  const yaoLabelsTopDown = lines.slice().reverse().map((l, idx) => {
    const pos = 6 - idx; 
    return `第${pos}爻 ${l.label}${l.moving ? '（动）' : ''}`;
  });

  let summary =
    `本卦【${ben.name}】（${ben.upper.nature}${ben.lower.nature === ben.upper.nature ? '' : '上' + ben.lower.nature + '下'}）。`;
  if (movingPositions.length === 0) {
    summary += `六爻安静，无动爻，以本卦卦辞断之。`;
  } else if (bian) {
    summary += `动爻在第 ${movingPositions.join('、')} 爻，变为【${bian.name}】。本卦主当下之势，变卦示发展之向。`;
  }

  return {
    lines: lines,                 
    yaoLabelsTopDown: yaoLabelsTopDown,
    benGua: ben,                  
    bianGua: bian,                
    movingPositions: movingPositions,
    summary: summary
  };
}


function buildLiuyaoPrompt(question, cast) {
  const ben = cast.benGua;
  let txt =
    `【占问事项】${question || '（未填写具体事项）'}\n` +
    `【起卦方式】模拟三枚铜钱摇六次起卦\n` +
    `【本卦】${ben.name}　上卦${ben.upper.name}(${ben.upper.nature}) 下卦${ben.lower.name}(${ben.lower.nature})\n` +
    `【本卦卦辞】${ben.judge}\n`;
  if (cast.movingPositions.length > 0 && cast.bianGua) {
    txt +=
      `【动爻】第 ${cast.movingPositions.join('、')} 爻（自初爻起算）\n` +
      `【变卦】${cast.bianGua.name}　上卦${cast.bianGua.upper.name} 下卦${cast.bianGua.lower.name}\n` +
      `【变卦卦辞】${cast.bianGua.judge}\n`;
  } else {
    txt += `【动爻】无（六爻安静，专以本卦论断）\n`;
  }
  txt += `【六爻明细（自上而下）】${cast.yaoLabelsTopDown.join('；')}`;
  return txt;
}

module.exports = {
  castHexagram,
  tossOneLine,
  hexagramFromYang,
  buildLiuyaoPrompt,
  TRIGRAMS,
  HEXAGRAMS
};
