const { castHexagram } = require('../../utils/LiuyaoCalculator.js');

const DEEPSEEK_CONFIG = {
  API_KEY: "YOUR_DEEPSEEK_API_KEY",
  API_URL: "https://api.deepseek.com/chat/completions",
  MODEL: "deepseek-chat"
};

const SYSTEM_PROMPT = `你是一位熟悉周易五行、生辰特质与生物节律分析的决策参考顾问。
我会给你一位用户已经由系统排好的生辰八字四柱结果、性别、出生地、今日及未来一周生物节律数据，以及他当下想占问的一件事。
我还会给你用三枚铜钱摇六次起出的本卦、变卦、动爻信息、卦辞和六爻明细。

请注意：
- 八字四柱已经由系统完成排盘，请直接基于输入的排盘结果分析，不要重新计算四柱。
- 出生地和性别用于辅助判断命局语境与建议措辞；若缺失，请说明参考限制。
- 六爻用于判断所问事项的当前处境、变化趋势、阻力与机会。
- 生物节律（含今日数值与未来一周走势）用于判断当下及近期推进此事时的身心状态、节奏和风险点。
- 输出请用现代、生活化的语言，避免出现"占卜、算命、命盘、卦、六爻、八字、铜钱、运势、吉凶、命运、大师"等字样，把传统文化的推演结论转述为通俗的性格、态势与建议表达。

输出格式必须严格使用以下五个小标题，每个小标题后写 2-4 句，不要使用 markdown 符号，不要输出开场白或结尾寒暄：

性格底色：
（基于已排好的四柱、日主、生肖、五行分布和偏缺，说明用户做这件事的个人底盘与当日气质。）

态势分析：
（结合本卦、动爻、变卦和卦辞，说明所问事项的当前处境、发展趋势与关键变量。）

节律分析：
（结合今日的体能、情绪、智慧、精神、美感、平均值，以及未来一周（今日/三天后/七天后）的节律变化趋势，说明当下及近期推进此事的身心状态、节奏与风险窗口，并点明近期哪几天状态更佳、宜择时推进。）

综合建议：
（明确给出宜做、忌做、适合的推进节奏、沟通方式或时间窗口。）

易经雅言：
（在综合前面对生物节律与命盘的分析之后，引用一句贴切的《易经》原文名句，并用一句话点明它对当下所问之事的指引意味。务必把易经名句用中文双引号""括起来（如"天行健，君子以自强不息""潜龙勿用""亢龙有悔"等），先给出该名句，再简短点出指引。）

内容仅作传统文化娱乐与自我管理参考，避免承诺确定结果，避免医疗、法律、投资等高风险结论。`;

const SECTION_COLORS = ['#07C160', '#576B95', '#FF9900', '#9C27B0', '#E53935'];
const SECTION_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八'];
const SECTION_TITLES = ['性格底色', '态势分析', '节律分析', '综合建议', '易经雅言'];

function utf8ArrayToStr(array) {
  let out = "", i = 0, len = array.length;
  while (i < len) {
    let c = array[i++];
    if (c >> 4 <= 7) {
      out += String.fromCharCode(c);
    } else if (c >> 4 === 12 || c >> 4 === 13) {
      let char2 = array[i++];
      out += String.fromCharCode(((c & 0x1F) << 6) | (char2 & 0x3F));
    } else if (c >> 4 === 14) {
      let char2 = array[i++];
      let char3 = array[i++];
      out += String.fromCharCode(((c & 0x0F) << 12) | ((char2 & 0x3F) << 6) | (char3 & 0x3F));
    }
  }
  return out;
}

function callDeepSeek(systemPrompt, userMessage, onUpdate) {
  return new Promise((resolve, reject) => {
    const requestTask = wx.request({
      url: DEEPSEEK_CONFIG.API_URL,
      method: 'POST',
      header: {
        'Authorization': `Bearer ${DEEPSEEK_CONFIG.API_KEY}`,
        'content-type': 'application/json',
        'Accept': 'text/event-stream'
      },
      data: {
        model: DEEPSEEK_CONFIG.MODEL,
        stream: true,
        temperature: 1.0,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ]
      },
      responseType: 'arraybuffer',
      enableChunked: true,
      success: () => console.log('DeepSeek 请求已发送'),
      fail: reject
    });

    let pendingBytes = [];
    let consumedText = '';
    let fullContent = '';
    let done = false;

    requestTask.onChunkReceived((response) => {
      if (done) return;
      try {
        const chunkArray = new Uint8Array(response.data);
        for (let i = 0; i < chunkArray.length; i++) pendingBytes.push(chunkArray[i]);
        const decoded = utf8ArrayToStr(pendingBytes);
        const lastNewline = decoded.lastIndexOf('\n');
        if (lastNewline === -1) return;

        const completePart = decoded.slice(consumedText.length, lastNewline);
        consumedText = decoded.slice(0, lastNewline + 1);
        const lines = completePart.split('\n');

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          const dataStr = trimmed.slice(5).trim();
          if (dataStr === '[DONE]') {
            done = true;
            resolve(fullContent);
            return;
          }
          try {
            const data = JSON.parse(dataStr);
            const delta = data.choices && data.choices[0] && data.choices[0].delta;
            const piece = delta && delta.content;
            if (piece) {
              fullContent += piece;
              if (onUpdate) onUpdate(piece);
            }
          } catch (e) {
            console.error('JSON解析失败:', e, dataStr);
          }
        }
      } catch (error) {
        reject(error);
      }
    });
  });
}

function parseSections(text) {
  if (!text) return [];
  text = normalizeNumbers(text);
  const sections = [];
  const lines = text.replace(/\r/g, '').split('\n');
  const titleRe = /^\s*([^：:\n]{2,12})[：:]\s*(.*)$/;
  let cur = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (cur && cur.body) cur.body += '\n';
      continue;
    }
    const m = line.match(titleRe);
    if (m && SECTION_TITLES.indexOf(m[1].trim()) !== -1) {
      cur = { title: m[1].trim(), body: (m[2] || '').trim() };
      sections.push(cur);
    } else if (cur) {
      cur.body += (cur.body ? '\n' : '') + line;
    } else {
      cur = { title: '', body: line };
      sections.push(cur);
    }
  }

  const cleaned = sections.filter(s => s.title || s.body);
  cleaned.forEach((s, i) => {
    s.color = SECTION_COLORS[i % SECTION_COLORS.length];
    s.no = SECTION_NUMS[i] || String(i + 1);
    // 将 body 文本转换为富文本数组，双引号内的文字加粗
    s.bodyRich = parseRichText(s.body);
  });
  return cleaned;
}

// 新增：将文本中 "..." 内容解析为富文本数组
function parseRichText(text) {
  if (!text) return [];
  const parts = [];
  // 同时匹配英文直引号 "" 和中文全角引号 “”
  const regex = /"([^"]+)"|“([^”]+)”/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // 双引号前的普通文本
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    // 双引号内的文本（加粗），保留原引号
    const quotedText = match[0]; // 包含引号的完整匹配
    parts.push({ text: quotedText, bold: true });
    lastIndex = regex.lastIndex;
  }

  // 最后剩余的普通文本
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), bold: false });
  }

  return parts.length > 0 ? parts : [{ text: text, bold: false }];
}

// 新增：统一数字格式，去掉仅包裹数字的括号，如 （78）/(78) 统一为 78
function normalizeNumbers(text) {
  if (!text) return text;
  // 匹配中英文括号内仅为数字（可含小数、百分号）的情况，去掉括号只留数字
  return text.replace(/[（(]\s*(\d+(?:\.\d+)?\s*%?)\s*[）)]/g, '$1');
}

function fmtToday() {
  const now = new Date();
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
}

function safeValue(value, fallback) {
  return value || fallback || '未填写';
}

function formatWuxing(profile) {
  if (profile.wuxingText) return profile.wuxingText;
  if (Array.isArray(profile.wuxingStats)) {
    return profile.wuxingStats.map(s => `${s.name}${s.count}`).join(' ');
  }
  return '未提供';
}

function normalizeRhythmValue(value) {
  const num = Number(value) || 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

// 按 app 统一公式计算某“出生天数”下的节律值（百分制，与今日节律同一量纲）
function computeRhythmAt(lifeDays, period) {
  return Math.round(Math.sin((2 * Math.PI * lifeDays) / period) * 30 + 70);
}

// 根据出生日期，生成未来一周（今日/三天后/七天后）各维度节律走势文本
function buildRhythmTrend(birthDate) {
  if (!birthDate) return '';
  const birthObj = new Date(String(birthDate).replace(/-/g, '/'));
  if (isNaN(birthObj.getTime())) return '';
  const MS = 24 * 3600 * 1000;
  const baseDays = Math.floor((new Date() - birthObj) / MS);
  const cycles = [
    { name: '体能', period: 23 },
    { name: '情绪', period: 28 },
    { name: '智慧', period: 33 },
    { name: '精神', period: 53 },
    { name: '美感', period: 43 }
  ];
  const offsets = [0, 3, 7];
  return cycles.map(({ name, period }) => {
    const vals = offsets.map(o => computeRhythmAt(baseDays + o, period));
    const trend = vals[2] > vals[0] ? '上升' : (vals[2] < vals[0] ? '下降' : '持平');
    return `${name}：今日${vals[0]} → 三天后${vals[1]} → 七天后${vals[2]}（总体${trend}）`;
  }).join('\n');
}

function buildEvaluationPrompt(profile, biorhythms, question, cast) {
  const ben = cast.benGua;
  const birthTime = safeValue(profile.birthTime, '未填写');
  const birthPlace = safeValue(profile.birthPlace, '未填写');
  const gender = safeValue(profile.gender, '未填写');
  const rhythmTrend = buildRhythmTrend(profile.birthDate);
  let text =
    `【用户信息】\n` +
    `姓名：${safeValue(profile.name, '匿名用户')}\n` +
    `性别：${gender}\n` +
    `出生年月日：${safeValue(profile.birthDate, '未填写')}\n` +
    `出生时辰：${birthTime}\n` +
    `出生地：${birthPlace}\n` +
    `今天日期：${fmtToday()}\n\n` +
    `【生辰特质数据】\n` +
    `八字四柱：${safeValue(profile.baziText, '未提供')}\n` +
    `日主：${safeValue(profile.dayMasterText || profile.dayMaster, '未提供')}\n` +
    `生肖：${safeValue(profile.shengXiao, '未提供')}\n` +
    `五行分布：${formatWuxing(profile)}\n` +
    `偏缺五行：${profile.lackingText || (Array.isArray(profile.lacking) && profile.lacking.length ? profile.lacking.join('、') : '无明显偏缺')}\n` +
    `排盘说明：${safeValue(profile.note, '未提供')}\n\n` +
    `【今日生物节律】\n` +
    `体能：${biorhythms.physical}\n` +
    `情绪：${biorhythms.emotional}\n` +
    `智慧：${biorhythms.intellectual}\n` +
    `精神：${biorhythms.spirit}\n` +
    `美感：${biorhythms.aesthetics}\n` +
    `平均：${biorhythms.average}\n\n` +
    (rhythmTrend ? `【未来一周节律走势】（百分制，与今日节律同一量纲，用于判断近期趋势）\n${rhythmTrend}\n\n` : '') +
    `【占问事项】\n${question}\n\n` +
    `【起卦方式】\n模拟三枚铜钱摇六次起卦\n\n` +
    `【本卦】\n${ben.name}　上卦${ben.upper.name}(${ben.upper.nature}) 下卦${ben.lower.name}(${ben.lower.nature})\n\n` +
    `【本卦卦辞】\n${ben.judge || '未提供'}\n\n`;

  if (cast.movingPositions.length > 0 && cast.bianGua) {
    text +=
      `【动爻】\n第 ${cast.movingPositions.join('、')} 爻（自初爻起算）\n\n` +
      `【变卦】\n${cast.bianGua.name}　上卦${cast.bianGua.upper.name} 下卦${cast.bianGua.lower.name}\n\n` +
      `【变卦卦辞】\n${cast.bianGua.judge || '未提供'}\n\n`;
  } else {
    text += `【动爻】\n无（六爻安静，专以本卦论断）\n\n`;
  }

  text += `【六爻明细（自上而下）】\n${cast.yaoLabelsTopDown.join('；')}`;
  return text;
}

Page({
  data: {
    userName: '',
    baziProfile: null,
    baziReady: false,
    biorhythms: {
      physical: 0,
      emotional: 0,
      intellectual: 0,
      spirit: 0,
      aesthetics: 0,
      average: 0
    },
    liuyaoQuestion: '',
    casting: false,
    coins: [0, 0, 0],
    coinFlip: false,
    castStep: 0,
    revealedYao: [],
    castResult: null,
    evaluationText: '',
    evaluationSections: [],
    evaluationLoading: false,
    animationData: {}
  },

  onLoad() {
    const hasShownIntro = wx.getStorageSync('hasShownLiuyaoEvaluationIntro');
    if (!hasShownIntro) {
      this.showInfoModal();
      wx.setStorageSync('hasShownLiuyaoEvaluationIntro', true);
    }
  },

  onShow() {
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160'
    });
    wx.setNavigationBarTitle({ title: '' });
    this.loadBaziProfile();
    this.loadBiorhythms();
    this.restoreEvaluation();
  },

  onShareAppMessage() {
    return {
      title: '五行·节律·智能评估，帮你择时决策',
      path: '/pages/index1/index1'
    };
  },

  onShareTimeline() {
    return { title: '五行·节律·智能评估，帮你择时决策' };
  },

  loadBaziProfile() {
    const currentBirthday = wx.getStorageSync('currentBirthday') || {};
    const profile = wx.getStorageSync('currentBaziProfile') || null;
    const profileMatches = profile &&
      (!currentBirthday.date || profile.birthDate === currentBirthday.date) &&
      (!currentBirthday.name || profile.name === currentBirthday.name);

    this.setData({
      userName: (currentBirthday && currentBirthday.name) || (profile && profile.name) || '',
      baziProfile: profileMatches ? profile : null,
      baziReady: !!profileMatches
    });
  },

  loadBiorhythms() {
    const app = getApp();
    const globalRhythms = app.globalData.biorhythms || {};
    let physical = app.globalData.physical || globalRhythms.physical || 0;
    let emotional = app.globalData.emotional || globalRhythms.emotional || 0;
    let intellectual = app.globalData.intellectual || globalRhythms.intellectual || 0;
    let spirit = app.globalData.spirit || globalRhythms.spirit || globalRhythms.spiritual || 0;
    let aesthetics = app.globalData.aesthetics || globalRhythms.aesthetics || globalRhythms.aesthetic || 0;
    let average = app.globalData.average || globalRhythms.average || globalRhythms.overall || 0;

    if (!physical && !emotional && !intellectual) {
      try {
        const storedBiorhythm = wx.getStorageSync('biorhythm') || wx.getStorageSync('biorhythms');
        if (storedBiorhythm) {
          physical = storedBiorhythm.physical || 0;
          emotional = storedBiorhythm.emotional || 0;
          intellectual = storedBiorhythm.intellectual || 0;
          spirit = storedBiorhythm.spirit || storedBiorhythm.spiritual || 0;
          aesthetics = storedBiorhythm.aesthetics || storedBiorhythm.aesthetic || 0;
          average = storedBiorhythm.average || storedBiorhythm.overall || 0;
        } else {
          physical = wx.getStorageSync('physical') || 0;
          emotional = wx.getStorageSync('emotional') || 0;
          intellectual = wx.getStorageSync('intellectual') || 0;
          average = wx.getStorageSync('average') || 0;
        }
      } catch (e) {
        console.error('获取生物节律数据失败', e);
      }
    }

    this.setData({
      biorhythms: {
        physical: normalizeRhythmValue(physical),
        emotional: normalizeRhythmValue(emotional),
        intellectual: normalizeRhythmValue(intellectual),
        spirit: normalizeRhythmValue(spirit),
        aesthetics: normalizeRhythmValue(aesthetics),
        average: normalizeRhythmValue(average)
      }
    });
  },

  onLiuyaoInput(e) {
    this.setData({ liuyaoQuestion: e.detail.value });
  },

  goMingpan() {
    wx.navigateTo({ url: '/pages/index7/index7' });
  },

  startCasting() {
    if (this.data.casting || this.data.evaluationLoading) return;
    if (!this.data.baziReady) {
      wx.showToast({ title: '请先完成生辰解读', icon: 'none' });
      return;
    }

    const question = (this.data.liuyaoQuestion || '').trim();
    if (!question) {
      wx.showToast({ title: '请先写下要占问的事', icon: 'none' });
      return;
    }

    this.setData({
      casting: true,
      castStep: 0,
      revealedYao: [],
      castResult: null,
      evaluationText: '',
      evaluationSections: [],
      coins: [0, 0, 0]
    });

    this._pendingCast = castHexagram({ rng: () => (Math.random() < 0.5 ? 0 : 1) });
    this.castNextYao(0);
  },

  castNextYao(idx) {
    if (idx >= 6) {
      this.finishCasting();
      return;
    }

    const cast = this._pendingCast;
    const line = cast.lines[idx];
    let flips = 0;
    const maxFlips = 6;
    const flipTimer = setInterval(() => {
      flips++;
      if (flips >= maxFlips) {
        clearInterval(flipTimer);
        this.setData({ coins: line.coins.slice(), coinFlip: false });
        const revealed = this.data.revealedYao.concat([{
          pos: idx + 1,
          label: line.label,
          yang: line.yang,
          moving: line.moving
        }]);
        this.setData({ revealedYao: revealed, castStep: idx + 1 });
        setTimeout(() => this.castNextYao(idx + 1), 360);
      } else {
        this.setData({
          coins: [
            Math.random() < 0.5 ? 0 : 1,
            Math.random() < 0.5 ? 0 : 1,
            Math.random() < 0.5 ? 0 : 1
          ],
          coinFlip: !this.data.coinFlip
        });
      }
    }, 110);
  },

  finishCasting() {
    const cast = this._pendingCast;
    const question = this.data.liuyaoQuestion.trim();
    const prompt = buildEvaluationPrompt(this.data.baziProfile, this.data.biorhythms, question, cast);

    this.setData({
      casting: false,
      castResult: cast,
      evaluationLoading: true,
      evaluationText: '',
      evaluationSections: []
    });

    callDeepSeek(SYSTEM_PROMPT, prompt, (piece) => {
      const text = this.data.evaluationText + piece;
      this.setData({
        evaluationText: text,
        evaluationSections: parseSections(text)
      });
    }).then((full) => {
      const normalized = normalizeNumbers(full);
      this.setData({
        evaluationLoading: false,
        evaluationText: normalized,
        evaluationSections: parseSections(normalized)
      });
      this.saveEvaluation(question, cast, this.data.revealedYao, normalized);
    }).catch((err) => {
      console.error('六爻评估失败:', err);
      this.setData({
        evaluationLoading: false,
        evaluationText: '分析已生成，但智能评估失败了，请稍后再试。',
        evaluationSections: []
      });
    });
  },

  evaluationCacheKey() {
    const profile = this.data.baziProfile || wx.getStorageSync('currentBaziProfile') || {};
    return `liuyao_eval_${profile.name || 'anon'}_${profile.birthDate || 'nodate'}`;
  },

  saveEvaluation(question, cast, revealedYao, fullText) {
    try {
      wx.setStorageSync(this.evaluationCacheKey(), {
        question,
        castResult: cast,
        revealedYao,
        evaluationText: fullText
      });
    } catch (e) {}
  },

  restoreEvaluation() {
    try {
      const saved = wx.getStorageSync(this.evaluationCacheKey());
      if (saved && saved.castResult) {
        this.setData({
          liuyaoQuestion: saved.question || '',
          castResult: saved.castResult,
          revealedYao: saved.revealedYao || [],
          evaluationText: saved.evaluationText || '',
          evaluationSections: parseSections(saved.evaluationText || ''),
          castStep: 6
        });
      }
    } catch (e) {}
  },

  showInfoModal() {
    wx.showModal({
      title: '智能评估',
      content: '先在“人生能量曲线”中完成生辰解读，再回到评估页写下你想参考的一件事。\n\n系统会结合你的生辰特质、传统文化与今日生物节律，给出当天推进此事的综合参考建议。',
      confirmText: '我知道了',
      confirmColor: '#07C160',
      showCancel: false,
      success: (res) => {
        if (res.confirm) {
          const animation = wx.createAnimation({
            duration: 500,
            timingFunction: 'ease-in-out',
          });
          animation.translateY(-10).step().translateY(0).step();
          this.setData({
            animationData: animation.export()
          });
        }
      }
    });
  }
});
