

import uCharts from '../../components/src/u-charts.js';
const { computeBazi } = require('../../utils/BaziCalculator.js');
const { computeLifeKline } = require('../../utils/LifeKlineCalculator.js');

var uChartsInstance = {};


const DEEPSEEK_CONFIG = {
  API_KEY: "YOUR_DEEPSEEK_API_KEY",
  API_URL: "https://api.deepseek.com/chat/completions",
  MODEL: "deepseek-chat"
};


const WEEKLY_SYSTEM_PROMPT = `你是一位温暖、睿智、接地气的生活状态顾问。
我会给你某人的生辰对应的五行特质、生肖，以及本自然周（周一至周日）的日期范围。
请你为他写一段"本周状态参考"，要求：
- 口吻温暖、有鼓励性，可结合五行特质给出作息、心态、节奏方面的建议，让普通人听得懂。
- 内容覆盖四个方面，用以下四个小标题分段输出，每段2-3句，不要用markdown符号：
本周总览：
事业学业：
感情人际：
健康提醒：
- 末尾再加一句"本周小提示："作为本周行动建议，简短有力。
- 避免出现"算命、占卜、运势、命理、大师、八字、卦"等字样，用通俗的五行特质与生活化建议表达。
- 不要复述数据本身，不要寒暄开场白；内容仅供娱乐与自我参考。`;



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
      out += String.fromCharCode(((c & 0x0F) << 12) | ((char2 & 0x3F) << 6) | ((char3 & 0x3F) << 0));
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


function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();                 
  const offset = (day === 0) ? 6 : day - 1; 
  d.setDate(d.getDate() - offset);
  return fmtDate(d);
}
function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(s => parseInt(s, 10));
  const dt = new Date(y, m - 1, d + n);
  return fmtDate(dt);
}
function fmtDate(d) {
  const y = d.getFullYear();
  const m = ('0' + (d.getMonth() + 1)).slice(-2);
  const dd = ('0' + d.getDate()).slice(-2);
  return `${y}-${m}-${dd}`;
}




const SECTION_COLORS = ['#07C160', '#576B95', '#FF9900', '#9C27B0', '#E53935'];
function parseSections(text) {
  if (!text) return [];
  const sections = [];
  
  const lines = text.replace(/\r/g, '').split('\n');
  
  const titleRe = /^\s*([^：:\n]{2,12})[：:]\s*(.*)$/;
  let cur = null;
  for (let raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (cur && cur.body) cur.body += '\n';
      continue;
    }
    const m = line.match(titleRe);
    
    if (m && m[1].length <= 8) {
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
  cleaned.forEach((s, i) => { s.color = SECTION_COLORS[i % SECTION_COLORS.length]; });
  return cleaned;
}

// ===== 人生K线：数据下限50/上限100 + 指数纵轴（高区拉伸）=====
const KLINE_EXP = 2; // 指数系数，越大高区越拉伸
// 原始分值(约0-100) 线性压缩到 [50,100]
function klineCompress(raw) {
  const r = Math.max(0, Math.min(100, Number(raw) || 0));
  return 50 + r * 0.5;
}
// [0,100] 刻度值 → 指数轴上的绘图值(0-100，供线性坐标系使用)
function klineExpPlot(u) {
  const v = Math.max(0, Math.min(100, Number(u) || 0));
  return Math.pow(v / 100, KLINE_EXP) * 100;
}
// 绘图值(0-100) → 反算回 [0,100] 真实刻度值（用于y轴标签）
function klineExpUnplot(w) {
  const v = Math.max(0, Math.min(100, Number(w) || 0));
  return Math.pow(v / 100, 1 / KLINE_EXP) * 100;
}
// 原始分值 → 最终绘图值（先压缩到[50,100]，再做指数变形）
function klinePlotValue(raw) {
  return klineExpPlot(klineCompress(raw));
}

Page({
  data: {
    hasBirthday: false,    
    userName: '',
    birthDate: '',
    birthTime: '',
    birthPlace: '',
    gender: '未填写',
    currentAge: null,
    nominalAge: null,

    bazi: null,            
    lifeKline: null,       
    klineReady: false,     
    klineNowLeft: -1,      

    
    klineNarrative: '',

    
    weekRange: '',
    weeklyText: '',
    weeklySections: [],
    weeklyLoading: false,

    animationData: {},

    klineOpts: {
      color: ['#FF9900'],
      padding: [10, 12, 6, 12],
      enableScroll: false,
      legend: { show: false },
      xAxis: {
        labelCount: 6, itemCount: 16, disableGrid: true,
        gridColor: '#EEEEEE', fontColor: '#999999', fontSize: 10
      },
      yAxis: {
        gridType: 'dash', dashLength: 4, gridColor: '#F0F0F0',
        splitNumber: 4, min: 0, max: 100,
        data: [{ min: 0, max: 100, fontColor: '#999999', fontSize: 10 }]
      },
      extra: {
        candle: {
          color: {
            upLine: '#E53935', upFill: '#E53935',
            downLine: '#07C160', downFill: '#07C160'
          },
          average: { show: true, name: ['3年能量均线'], day: [3], color: ['#FF9900'] }
        },
        markLine: { type: 'dash' }
      }
    }
  },

  onLoad() {
    const hasShownIntro = wx.getStorageSync('hasShownMingpanIntro');
    if (!hasShownIntro) {
      this.showInfoModal();
      wx.setStorageSync('hasShownMingpanIntro', true);
    }
  },

  onShow() {
    wx.setNavigationBarColor({ frontColor: '#ffffff', backgroundColor: '#07C160' });
    wx.setNavigationBarTitle({ title: '' });
    this.loadMingpan();
  },

  onShareAppMessage() {
    return {
      title: '人生能量曲线 · 五行特质 / 成长节奏',
      path: '/pages/index1/index1'
    };
  },

  onShareTimeline() {
    return { title: '人生能量曲线 · 五行特质 / 成长节奏' };
  },

  showInfoModal() {
    wx.showModal({
      title: '人生能量曲线介绍',
      content: '🌱 结合生辰五行为你生成成长参考：\n\n' +
               '📊 五行特质·生辰解读\n' +
               '展示年月日时天干地支与五行分布\n\n' +
               '📈 人生K线·能量趋势\n' +
               '以K线图直观呈现历年状态起伏\n\n' +
               '📝 本周状态·暖心提示\n' +
               '结合五行特质给出本周的状态提点\n\n' +
               '💡 小提示：内容基于传统文化整理，仅供娱乐与自我参考。',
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
  },

  
  tapKline(e) {
    if (uChartsInstance['klineChart']) {
      uChartsInstance['klineChart'].showToolTip(e);
    }
  },

  shareLifeKline() {
    if (!this.data.lifeKline || !this.data.lifeKline.points || !this.data.lifeKline.points.length) {
      wx.showToast({ title: '暂无可分享的K线图', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '生成分享图...' });
    const width = 750;
    const height = 1450;
    const scale = 2;
    const query = wx.createSelectorQuery().in(this);

    query.select('#klineShareCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvas = res && res[0] && res[0].node;
        if (!canvas) {
          wx.hideLoading();
          wx.showToast({ title: '分享图生成失败', icon: 'none' });
          return;
        }

        const ctx = canvas.getContext('2d');
        canvas.width = width * scale;
        canvas.height = height * scale;
        ctx.scale(scale, scale);

        this.drawLifeKlineShareBase(ctx, width, height);
        this.drawLifeKlineShareQRCode(canvas, ctx, width, height, () => {
          this.exportLifeKlineShareImage(canvas, width, height, scale);
        });
      });
  },

  drawLifeKlineShareBase(ctx, width, height) {
    const kline = this.data.lifeKline;
    const point = kline.currentPoint || {};
    const userName = this.data.userName || '未设置姓名';
    const dateStr = fmtDate(new Date());
    const trendText = kline.currentTrend === '上行' ? '红烛上行' : '绿烛守势';
    const trendColor = kline.currentTrend === '上行' ? '#E53935' : '#07C160';

    ctx.fillStyle = '#F5F7FA';
    ctx.fillRect(0, 0, width, height);

    const headerGradient = ctx.createLinearGradient(0, 0, width, 210);
    headerGradient.addColorStop(0, '#07C160');
    headerGradient.addColorStop(1, '#0D8F58');
    ctx.fillStyle = headerGradient;
    ctx.fillRect(0, 0, width, 210);

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 52px Microsoft YaHei, sans-serif';
    ctx.fillText('我的人生K线图', width / 2, 78);
    ctx.font = '26px Microsoft YaHei, sans-serif';
    ctx.fillText('一根烛火，一岁年华', width / 2, 124);

    ctx.textAlign = 'left';
    ctx.font = '28px Microsoft YaHei, sans-serif';
    ctx.fillText(userName, 48, 178);
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, width - 48, 178);

    this.drawKlineRoundRect(ctx, 36, 242, width - 72, 560, 24, '#FFFFFF');

    ctx.fillStyle = '#333333';
    ctx.textAlign = 'left';
    ctx.font = 'bold 34px Microsoft YaHei, sans-serif';
    ctx.fillText('人生K线 · 能量趋势', 68, 302);

    ctx.textAlign = 'right';
    ctx.font = '24px Microsoft YaHei, sans-serif';
    ctx.fillStyle = '#07C160';
    ctx.fillText(`${this.data.currentAge}周岁 · 虚岁${this.data.nominalAge}`, width - 68, 302);

    this.drawKlineChartOnShare(ctx, kline, 76, 340, width - 152, 330);

    ctx.fillStyle = '#FAFAF5';
    this.drawKlineRoundRect(ctx, 68, 706, width - 136, 64, 14, '#FAFAF5');
    ctx.fillStyle = '#555555';
    ctx.textAlign = 'left';
    ctx.font = '24px Microsoft YaHei, sans-serif';
    const chartNote = `今年 ${point.age || kline.nominalAge}岁 · ${trendText} · 综合约 ${kline.currentFortune} 分`;
    ctx.fillText(chartNote, 92, 748);

    this.drawKlineRoundRect(ctx, 36, 832, width - 72, 250, 24, '#FFFFFF');
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 32px Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('当前年岁', 68, 892);

    this.drawShareMetric(ctx, '走势', trendText, trendColor, 76, 928);
    this.drawShareMetric(ctx, '当年', point.ganZhi || '未定', '#576B95', 278, 928);
    this.drawShareMetric(ctx, '阶段', point.daYun || '未定', '#FF9900', 480, 928);

    const summaryText = `虚岁 ${this.data.nominalAge} 岁，${trendText}，综合约 ${kline.currentFortune} 分。`;
    ctx.fillStyle = '#666666';
    ctx.font = '25px Microsoft YaHei, sans-serif';
    this.drawWrappedText(ctx, summaryText, 68, 1030, width - 136, 34, 2);

    this.drawKlineRoundRect(ctx, 36, 1112, width - 72, 258, 24, '#FFFFFF');
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 30px Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('扫码查看你的生物节律', 68, 1172);
    ctx.fillStyle = '#777777';
    ctx.font = '24px Microsoft YaHei, sans-serif';
    this.drawWrappedText(ctx, '生成自己的生物节律曲线与人生K线图。', 68, 1218, 370, 34, 3);
  },

  drawKlineChartOnShare(ctx, kline, x, y, width, height) {
    const points = kline.points || [];
    if (!points.length) return;

    const chartLeft = x + 38;
    const chartTop = y + 16;
    const chartWidth = width - 62;
    const chartHeight = height - 56;
    const valueToY = (value) => {
      const frac = Math.pow(Math.max(0, Math.min(100, value)) / 100, KLINE_EXP);
      return chartTop + chartHeight - frac * chartHeight;
    };
    const axisTicks = [0, 25, 75, 100];
    const slot = chartWidth / points.length;
    const candleWidth = Math.max(12, Math.min(24, slot * 0.48));

    ctx.strokeStyle = '#E8EAED';
    ctx.lineWidth = 1;
    ctx.font = '20px Microsoft YaHei, sans-serif';
    ctx.fillStyle = '#999999';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    axisTicks.forEach((value) => {
      const lineY = valueToY(value);
      ctx.beginPath();
      ctx.moveTo(chartLeft, lineY);
      ctx.lineTo(chartLeft + chartWidth, lineY);
      ctx.stroke();
      ctx.fillText(String(value), chartLeft - 8, lineY);
    });

    ctx.strokeStyle = '#DADCE0';
    ctx.beginPath();
    ctx.moveTo(chartLeft, chartTop);
    ctx.lineTo(chartLeft, chartTop + chartHeight);
    ctx.lineTo(chartLeft + chartWidth, chartTop + chartHeight);
    ctx.stroke();

    points.forEach((item, index) => {
      const centerX = chartLeft + slot * index + slot / 2;
      const openY = valueToY(klineCompress(item.open));
      const closeY = valueToY(klineCompress(item.close));
      const highY = valueToY(klineCompress(item.high));
      const lowY = valueToY(klineCompress(item.low));
      const isUp = item.close >= item.open;
      const color = isUp ? '#E53935' : '#07C160';
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(4, Math.abs(closeY - openY));

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX, highY);
      ctx.lineTo(centerX, lowY);
      ctx.stroke();
      ctx.fillRect(centerX - candleWidth / 2, bodyTop, candleWidth, bodyHeight);

      if (index === kline.todayIndex) {
        ctx.save();
        if (ctx.setLineDash) ctx.setLineDash([8, 8]);
        ctx.strokeStyle = 'rgba(229,57,53,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, chartTop - 4);
        ctx.lineTo(centerX, chartTop + chartHeight);
        ctx.stroke();
        if (ctx.setLineDash) ctx.setLineDash([]);
        ctx.restore();

        this.drawKlineRoundRect(ctx, centerX - 34, chartTop - 34, 68, 28, 14, '#E53935');
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px Microsoft YaHei, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('今年', centerX, chartTop - 20);
      }
    });

    const maData = kline.maData || [];
    if (maData.length) {
      ctx.strokeStyle = '#FF9900';
      ctx.lineWidth = 4;
      ctx.beginPath();
      maData.forEach((value, index) => {
        const centerX = chartLeft + slot * index + slot / 2;
        const centerY = valueToY(value);
        if (index === 0) ctx.moveTo(centerX, centerY);
        else ctx.lineTo(centerX, centerY);
      });
      ctx.stroke();
    }

    ctx.fillStyle = '#999999';
    ctx.font = '20px Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    points.forEach((item, index) => {
      if (index === 0 || index === kline.todayIndex || index === points.length - 1 || index % 4 === 0) {
        const centerX = chartLeft + slot * index + slot / 2;
        ctx.fillText(`${item.age}岁`, centerX, chartTop + chartHeight + 30);
      }
    });

    ctx.fillStyle = '#E53935';
    ctx.fillRect(chartLeft + chartWidth - 136, chartTop - 4, 18, 10);
    ctx.fillStyle = '#666666';
    ctx.textAlign = 'left';
    ctx.font = '20px Microsoft YaHei, sans-serif';
    ctx.fillText('进', chartLeft + chartWidth - 112, chartTop + 6);
    ctx.fillStyle = '#07C160';
    ctx.fillRect(chartLeft + chartWidth - 72, chartTop - 4, 18, 10);
    ctx.fillStyle = '#666666';
    ctx.fillText('守', chartLeft + chartWidth - 48, chartTop + 6);
  },

  drawShareMetric(ctx, label, value, color, x, y) {
    this.drawKlineRoundRect(ctx, x, y, 170, 72, 16, '#F7F8FA');
    ctx.fillStyle = '#888888';
    ctx.font = '20px Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, x + 18, y + 27);
    ctx.fillStyle = color;
    ctx.font = 'bold 25px Microsoft YaHei, sans-serif';
    ctx.fillText(String(value), x + 18, y + 58);
  },

  drawLifeKlineShareQRCode(canvas, ctx, width, height, done) {
    const qrSize = 190;
    const qrX = width - 68 - qrSize;
    const qrY = 1158;

    const drawFallback = () => {
      ctx.strokeStyle = '#DADCE0';
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX, qrY, qrSize, qrSize);
      ctx.fillStyle = '#999999';
      ctx.font = '22px Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('小程序码', qrX + qrSize / 2, qrY + qrSize / 2);
      done();
    };

    try {
      const qrImage = canvas.createImage();
      qrImage.onload = () => {
        this.drawKlineRoundRect(ctx, qrX - 14, qrY - 14, qrSize + 28, qrSize + 28, 16, '#FFFFFF');
        ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
        done();
      };
      qrImage.onerror = drawFallback;
      qrImage.src = '/images/QR_code.jpg';
    } catch (e) {
      drawFallback();
    }
  },

  exportLifeKlineShareImage(canvas, width, height, scale) {
    wx.canvasToTempFilePath({
      canvas,
      width,
      height,
      destWidth: width * scale,
      destHeight: height * scale,
      fileType: 'jpg',
      quality: 1,
      success: (res) => {
        wx.hideLoading();
        this.openLifeKlineShareMenu(res.tempFilePath);
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('人生K线分享图导出失败:', err);
        wx.showToast({ title: '分享图导出失败', icon: 'none' });
      }
    });
  },

  openLifeKlineShareMenu(filePath) {
    if (wx.showShareImageMenu) {
      wx.showShareImageMenu({
        path: filePath,
        fail: (err) => {
          if (err && err.errMsg && err.errMsg.indexOf('cancel') >= 0) return;
          this.saveLifeKlineShareImage(filePath);
        }
      });
      return;
    }

    this.saveLifeKlineShareImage(filePath);
  },

  saveLifeKlineShareImage(filePath) {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum']) {
          this.doSaveLifeKlineShareImage(filePath);
          return;
        }

        wx.authorize({
          scope: 'scope.writePhotosAlbum',
          success: () => this.doSaveLifeKlineShareImage(filePath),
          fail: () => {
            wx.showModal({
              title: '提示',
              content: '需要授权保存图片到相册',
              confirmText: '去授权',
              success: (modalRes) => {
                if (modalRes.confirm) wx.openSetting();
              }
            });
          }
        });
      },
      fail: () => this.doSaveLifeKlineShareImage(filePath)
    });
  },

  doSaveLifeKlineShareImage(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath,
      success: () => wx.showToast({ title: '分享图已保存', icon: 'success' }),
      fail: (err) => {
        console.error('保存人生K线分享图失败:', err);
        wx.showToast({ title: '保存失败', icon: 'none' });
      }
    });
  },

  drawKlineRoundRect(ctx, x, y, width, height, radius, fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
    ctx.fill();
  },

  drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = String(text || '').split('');
    let line = '';
    let lines = 0;

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        lines++;
        if (maxLines && lines >= maxLines) {
          ctx.fillText(line.slice(0, Math.max(0, line.length - 1)) + '…', x, y);
          return;
        }
        ctx.fillText(line, x, y);
        line = chars[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }

    if (line) ctx.fillText(line, x, y);
  },

  
  loadMingpan() {
    const birthday = wx.getStorageSync('currentBirthday') || null;
    const birthDateRaw = wx.getStorageSync('birthdate') || '';
    const birthDate = (birthday && birthday.date) || birthDateRaw || '';
    const birthTime = (birthday && birthday.birthTime) || '';
    const birthPlace = (birthday && birthday.birthPlace) || '';
    const gender = (birthday && birthday.gender) || '未填写';
    const userName = (birthday && birthday.name) || '';
    
    console.log('[命盘诊断] currentBirthday=', JSON.stringify(birthday),
      '| birthdate=', birthDateRaw, '| 最终用=', birthDate);

    if (!birthDate) {
      this.setData({ hasBirthday: false, bazi: null, lifeKline: null });
      try { wx.removeStorageSync('currentBaziProfile'); } catch (e) {}
      return;
    }

    let bazi = null, kline = null;
    try { bazi = computeBazi(birthDate, birthTime); } catch (e) { console.error('八字排盘失败:', e); }
    
    try {
      kline = computeLifeKline(birthDate, {
        birthTime,
        gender,
        birthPlace,
        birthCity: birthday && (birthday.birthCity || birthday.city),
        longitude: birthday && birthday.longitude,
        latitude: birthday && birthday.latitude,
        pastYears: 5,
        futureYears: 10,
        today: new Date()
      });
    } catch (e) { console.error('K线计算失败:', e); }
    console.log('[命盘诊断] birthDate=', birthDate, '| K线 currentAge=', kline && kline.currentAge,
      '| 八字=', bazi && bazi.baziText);

    const narrative = kline ? this.buildKlineNarrative(kline) : '';
    if (bazi && bazi.valid) {
      this.saveBaziProfile(birthday || {}, bazi, kline, birthDate, birthTime, birthPlace, gender);
    }

    this.setData({
      hasBirthday: true,
      userName, birthDate, birthTime, birthPlace, gender,
      currentAge: kline ? kline.currentAge : null,
      nominalAge: kline ? kline.nominalAge : null,
      bazi, lifeKline: kline,
      klineNarrative: narrative,
      klineReady: false,
      klineNowLeft: -1
    }, () => {
      if (kline) wx.nextTick(() => this.initKlineChart(kline));
      this.loadWeeklyFortune(bazi); 
    });
  },

  saveBaziProfile(birthday, bazi, kline, birthDate, birthTime, birthPlace, gender) {
    const wuxingText = bazi.wuxingStats.map(s => `${s.name}${s.count}`).join(' ');
    const dayMasterText = `${bazi.dayMaster}（${bazi.dayMasterYinYang}${bazi.dayMasterWuxing}）`;
    const pillars = {
      year: bazi.pillars && bazi.pillars.year ? bazi.pillars.year.ganZhi : '',
      month: bazi.pillars && bazi.pillars.month ? bazi.pillars.month.ganZhi : '',
      day: bazi.pillars && bazi.pillars.day ? bazi.pillars.day.ganZhi : '',
      hour: bazi.pillars && bazi.pillars.hour ? bazi.pillars.hour.ganZhi : ''
    };
    const pillarsText = [pillars.year, pillars.month, pillars.day, pillars.hour || '时辰未知'].join(' ');
    const now = Date.now();
    const profile = {
      version: 2,
      name: birthday.name || this.data.userName || '',
      gender: gender || '未填写',
      birthDate: birthDate || '',
      birthTime: birthTime || '',
      birthPlace: birthPlace || '',
      birthProvince: birthday.birthProvince || '',
      birthCity: birthday.birthCity || '',
      longitude: birthday.longitude || null,
      latitude: birthday.latitude || null,
      baziText: bazi.baziText,
      pillarsText,
      pillars,
      dayMaster: bazi.dayMaster,
      dayMasterText,
      dayMasterYinYang: bazi.dayMasterYinYang,
      dayMasterWuxing: bazi.dayMasterWuxing,
      shengXiao: bazi.shengXiao,
      wuxingStats: bazi.wuxingStats,
      wuxingText,
      lacking: bazi.lacking || [],
      lackingText: bazi.lacking && bazi.lacking.length ? bazi.lacking.join('、') : '无明显偏缺',
      note: bazi.note,
      currentAge: kline ? kline.currentAge : null,
      nominalAge: kline ? kline.nominalAge : null,
      ageUpdatedAt: kline ? kline.ageUpdatedAt : now,
      currentDaYun: kline && kline.currentPoint ? kline.currentPoint.daYun : '',
      currentGanZhi: kline && kline.currentPoint ? kline.currentPoint.ganZhi : '',
      updatedAt: now
    };
    try { wx.setStorageSync('currentBaziProfile', profile); } catch (e) {}
  },

  
  buildKlineNarrative(kline) {
    if (!kline) return '';
    const trend = kline.currentTrend || '上行';
    const score = kline.currentFortune;
    const age = kline.currentAge;
    const nominalAge = kline.nominalAge;
    const point = kline.currentPoint || {};
    const ganZhi = point.ganZhi || '';
    const daYun = point.daYun || '';
    let tier;
    if (score >= 70) tier = '状态正旺，红光满面';
    else if (score >= 55) tier = '状态平顺中带起色';
    else if (score >= 45) tier = '状态不温不火，宜稳';
    else tier = '状态暂入低谷，宜养精蓄锐';

    return (
      `这一根根烛火，是岁月为你刻下的年度印记，一根管一岁：烛的"开盘"是那年生日当天的状态起点，"收盘"是那年走到头时的落点；` +
      `收盘高过开盘便结红烛，主"进"，那年元气上扬、可乘势而为；收盘低于开盘便结绿烛，主"守"，那年宜收敛锋芒、稳中求安。` +
      `烛身（最高到最低）越长，那年起落越大；橙色那条均线，则是你整体状态的来龙去脉。\n` +
      `图中标「今年」红标、并打★的「${point.age || age}岁」那根，便是你当下这一年；虚岁为${nominalAge}岁，当年${ganZhi || '未定'}，阶段${daYun || '未定'}。` +
      `今岁结${trend === '上行' ? '红' : '绿'}烛，${tier}（综合约 ${score} 分）。` +
      `老夫一句话：顺势时莫张狂，低谷时莫气馁——人生这盘K线，长看终是向阳而生。`
    );
  },

  initKlineChart(kline) {
    if (!kline || !kline.categories || kline.categories.length === 0) return;
    
    const categories = kline.categories.map((c, i) => (i === kline.todayIndex ? '★' + c : c));
    const query = wx.createSelectorQuery().in(this);
    query.select('#klineChart').boundingClientRect((rect) => {
      const ctx = wx.createCanvasContext('klineChart', this);
      const width = (rect && rect.width) ? rect.width : 320;
      const height = (rect && rect.height) ? rect.height : 200;
      try {
        const warpedSeries = (kline.series || []).map(function (s) {
          return Object.assign({}, s, {
            data: (s.data || []).map(function (candle) {
              return Array.isArray(candle) ? candle.map(klinePlotValue) : candle;
            })
          });
        });
        const opts = Object.assign({
          type: 'candle',
          context: ctx,
          width: width,
          height: height,
          categories: categories,
          series: warpedSeries,
          animation: true,
          background: '#FFFFFF'
        }, this.data.klineOpts);
        // 指数纵轴：数据已做指数变形，y轴标签反算回真实刻度（0-100）
        const baseYData = (this.data.klineOpts.yAxis && this.data.klineOpts.yAxis.data && this.data.klineOpts.yAxis.data[0]) || { min: 0, max: 100 };
        opts.yAxis = Object.assign({}, this.data.klineOpts.yAxis, {
          data: [Object.assign({}, baseYData, {
            formatter: function (val) { return String(Math.round(klineExpUnplot(val))); }
          })]
        });
        uChartsInstance['klineChart'] = new uCharts(opts);
        this.setData({ klineReady: true });
        
        this.placeNowMarker(kline, width);
      } catch (e) {
        console.error('K线绘制失败:', e);
      }
    }).exec();
  },

  
  placeNowMarker(kline, width) {
    const opts = this.data.klineOpts;
    const padLeft = (opts.padding && opts.padding[3]) || 12;
    const padRight = (opts.padding && opts.padding[1]) || 12;
    
    const yAxisWidth = 22;
    const areaLeft = padLeft + yAxisWidth;
    const areaWidth = width - areaLeft - padRight;
    
    const itemCount = (opts.xAxis && opts.xAxis.itemCount) || kline.categories.length;
    const slots = Math.max(itemCount, kline.categories.length);
    const eachSpacing = areaWidth / slots;
    const centerX = areaLeft + eachSpacing * (kline.todayIndex + 0.5);
    
    this.setData({ klineNowLeft: Math.round(centerX) });
  },

  
  loadWeeklyFortune(bazi) {
    const today = new Date();
    const monday = getMondayOfWeek(today);
    const sunday = addDays(monday, 6);
    const weekRange = this.fmtRange(monday, sunday);
    this.setData({ weekRange });

    if (!bazi || !bazi.valid) {
      this.setData({ weeklyText: '尚未读取到生辰信息，暂无法生成本周状态。请先在生日录入中补全出生年月日。', weeklySections: [] });
      return;
    }

    
    const cacheKey = `weekly_${this.data.userName || 'anon'}_${this.data.birthDate}_${monday}`;
    const cached = wx.getStorageSync(cacheKey);
    if (cached) {
      this.setData({ weeklyText: cached, weeklySections: parseSections(cached) });
      return;
    }

    
    this.setData({ weeklyLoading: true, weeklyText: '', weeklySections: [] });
    const wx5 = bazi.wuxingStats.map(s => `${s.name}${s.count}`).join(' ');
    const msg =
      `【八字四柱】${bazi.baziText}\n` +
      `【日主】${bazi.dayMaster}（${bazi.dayMasterYinYang}${bazi.dayMasterWuxing}）　生肖：${bazi.shengXiao}\n` +
      `【五行分布】${wx5}${bazi.lacking.length ? `　偏缺：${bazi.lacking.join('、')}` : ''}\n` +
      `【本周日期】${weekRange}（自然周：周一至周日）\n` +
      `请为他写本周状态参考。`;

    callDeepSeek(WEEKLY_SYSTEM_PROMPT, msg, (piece) => {
      const t = this.data.weeklyText + piece;
      this.setData({ weeklyText: t, weeklySections: parseSections(t) });
    }).then((full) => {
      this.setData({ weeklyLoading: false, weeklySections: parseSections(full) });
      try { wx.setStorageSync(cacheKey, full); } catch (e) {}
    }).catch((err) => {
      console.error('本周运势失败:', err);
      this.setData({ weeklyLoading: false, weeklyText: '本周状态生成失败，请稍后下拉重试。', weeklySections: [] });
    });
  },

  fmtRange(monday, sunday) {
    const a = monday.split('-').map(s => parseInt(s, 10));
    const b = sunday.split('-').map(s => parseInt(s, 10));
    return `${a[1]}月${a[2]}日 ~ ${b[1]}月${b[2]}日`;
  },

  goAddBirthday() {
    wx.reLaunch({ url: '/pages/index1/index1' });
  }
});
