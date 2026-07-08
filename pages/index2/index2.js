const { DateCalculator, BioRhythm } = require('../../utils/BioRhythmCalculator');
const app = getApp();

const { drawQRCode } = require('../../images/qrcode');

Page({
  data: {
    birthdate: '选择出生日期',
    pickerBirthdaySt: "",
    pickerBirthdayEt: "",
    pickerBirthdayDefault: "",
    userAvatar: '',
    currentBirthday: { name: '', date: '' },
    showPhysical: true,
    showEmotional: true,
    showIntellectual: true,
    showSpirit: false,
    showAesthetics: false,
    showAverage: true,
    isPhysicalClicked: true,
    isEmotionalClicked: true,
    isIntellectualClicked: true,
    isSpiritClicked: false,
    isAestheticsClicked: false,
    isAverageClicked: true,
    showScreenshotTips: false,
    originalData: {
      physical: [],
      emotional: [],
      intellectual: [],
      spirit: [],
      aesthetics: []
    },
    chartData: {
      categories: ["today",], 
      series: []      
    },
    biorhythms: {
      physical: 0,
      emotional: 0,
      intellectual: 0,
      spirit: 0,
      aesthetics: 0,
      average: 0
    },
    trends: {
      physical: '',
      emotional: '',
      intellectual: '',
      spirit: '',
      aesthetics: '',
      average: ''
    },
    explanations: {
      physical: '',
      emotional: '',
      intellectual: '',
      spirit: '',
      aesthetics: '',
      average: ''
    },
    opts: {
      timing: "easeOut",
      duration: 1000,
      rotate: false,
      rotateLock: false,
      color: ["#07C160","#FF9900","#576B95","rgb(115, 119, 119)","#73C0DE","#fc0000","#3CA272","#FC8452","#9A60B4","#ea7ccc"],
      padding: [15,10,0,15],
      fontSize: 13,
      fontColor: "#666666",
      dataLabel: false,
      dataPointShape: true,
      dataPointShapeType: "solid",
      touchMoveLimit: 60,
      enableScroll: true,
      enableMarkLine: false,
      legend: {
        show: false,
        position: "bottom",
        float: "center",
        padding: 5,
        margin: 5,
        backgroundColor: "rgba(0,0,0,0)",
        borderColor: "rgba(0,0,0,0)",
        borderWidth: 0,
        fontSize: 13,
        fontColor: "#666666",
        lineHeight: 11,
        hiddenColor: "#CECECE",
        itemGap: 8
      },
      xAxis: {
        disableGrid: true,
        disabled: false,
        axisLine: true,
        axisLineColor: "#CCCCCC",
        calibration: true,
        fontColor: "#666666",
        fontSize: 9,
        lineHeight: 20,
        marginTop: 3,
        rotateLabel: false,
        rotateAngle: -45,
        itemCount: 20,
        boundaryGap: "center",
        splitNumber: 10,
        gridColor: "#CCCCCC",
        gridType: "solid",
        dashLength: 4,
        gridEval: 1,
        scrollShow: true,
        scrollAlign: "left",
        scrollBackgroundColor: "#EFEBEF",
        scrollColor: "#A6A6A6",
        scrollPadding: 4,
        scrollRangeMin: 0,
        scrollRangeMax: 100,
        scrollThickness: 4,
        title: "",
        titleFontSize: 13,
        titleOffsetY: 0,
        titleOffsetX: 0,
        titleFontColor: "#666666",
        format: "",
      },
      yAxis: {
        gridType: "dash",
        dashLength: 2,
        disabled: false,
        disableGrid: false,
        splitNumber: 4,
        gridColor: "#CCCCCC",
        padding: 10,
        showTitle: false,
        data: [{
          min: 0,
          max: 100
        }]
      },
      extra: {
        line: {
          type: "curve",
          width: 2,
          activeType: "hollow",
          linearType: "none",
          onShadow: false,
          animation: "horizontal"
        },
        tooltip: {
          showBox: true,
          showArrow: true,
          showCategory: false,
          borderWidth: 0,
          borderRadius: 0,
          borderColor: "#000000",
          borderOpacity: 0.7,
          bgColor: "#000000",
          bgOpacity: 0.7,
          gridType: "solid",
          dashLength: 4,
          gridColor: "#CCCCCC",
          boxPadding: 3,
          fontSize: 13,
          lineHeight: 20,
          fontColor: "#FFFFFF",
          legendShow: true,
          legendShape: "auto",
          splitLine: true,
          horizentalLine: false,
          xAxisLabel: false,
          yAxisLabel: false,
          labelBgColor: "#FFFFFF",
          labelBgOpacity: 0.7,
          labelFontColor: "#666666"
        },
        markLine: {
          type: "solid",
          dashLength: 4,
          data: []
        }
      }
    }
  },

  onLoad() {
    
    const isFirstVisit = wx.getStorageSync('isFirstVisit');
    if (isFirstVisit === '') {
      this.showInfoModal();
      wx.setStorageSync('isFirstVisit', false);
    }
    
    const storedBirthdate = wx.getStorageSync('birthdate');
    const currentBirthday = wx.getStorageSync('currentBirthday');
    
    if (storedBirthdate) {
      this.setData({ 
        birthdate: storedBirthdate,
        currentBirthday: currentBirthday || { name: '未设置姓名', date: storedBirthdate }
      });
      
      this.generateSinData();
    }
    
    
    this.setData({
      showPhysical: true,
      showEmotional: true,
      showIntellectual: true,
      showSpirit: false,
      showAesthetics: false,
      showAverage: true,
      isPhysicalClicked: true,
      isEmotionalClicked: true,
      isIntellectualClicked: true,
      isSpiritClicked: false,
      isAestheticsClicked: false,
      isAverageClicked: true,
    });
  },

  onShareAppMessage() {
    return {
      title: '我的生物节律曲线，来看看你的今日状态',
      path: '/pages/index1/index1'
    };
  },

  onShareTimeline() {
    return { title: '我的生物节律曲线，来看看你的今日状态' };
  },

  onShow() {

    const birthdayDeleted = wx.getStorageSync('birthdayDeleted');
    
    if (birthdayDeleted) {
      
      wx.removeStorageSync('birthdayDeleted');
      
      
      this.setData({
        birthdate: '选择出生日期',
        currentBirthday: { name: '', date: '' },
        userAvatar: '',
        biorhythms: {
          physical: 0,
          emotional: 0,
          intellectual: 0,
          spirit: 0,
          aesthetics: 0,
          average: 0
        },
        trends: {
          physical: '',
          emotional: '',
          intellectual: '',
          spirit: '',
          aesthetics: '',
          average: ''
        },
        explanations: {
          physical: '',
          emotional: '',
          intellectual: '',
          spirit: '',
          aesthetics: '',
          average: ''
        },
        chartData: {
          categories: ["today",],
          series: []
        }
      });
    }
    
    
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160'
    });
    
    
    wx.setNavigationBarTitle({
      title: ''
    });
  },

  generateSinData() {
    const birthdate = this.data.birthdate;
    
    if (birthdate === '选择出生日期') {
      return;
    }

    const birthDateObj = new Date(birthdate);
    const targetDate = new Date(); 
    const lifeDays = this.calculateLifeDays(birthDateObj, targetDate);
    const categories = [];
    const physicalData = [];
    const emotionalData = [];
    const intellectualData = [];
    const spiritData = [];
    const aestheticsData = [];
    const averageData = [];
    const physicalCycle = 23;
    const emotionalCycle = 28;
    const intellectualCycle = 33;
    const spiritCycle = 53;
    const aestheticsCycle = 43;
    const amplitude = 30; 
    const offset = 70; 

    for (let i =-4; i < 30; i++) {
      if (i<0 & (i-1)%2 === 0){
        categories.push(1-i+'日前');
      }
      else if (i>0 &i===0){
        categories.push('');
      }else if (i>0 &i === 1) {
          categories.push('今日');
      } else if (i>0 &i % 3 === 0) {
          categories.push(i-1+'日后');
      } else {
          categories.push('');
      }
      
      const physicalRadians = (2 * Math.PI * (lifeDays + i-1)) / physicalCycle;
      const physicalValue = Math.sin(physicalRadians) * amplitude + offset;
      physicalData.push(physicalValue);

      
      const emotionalRadians = (2 * Math.PI * (lifeDays + i-1)) / emotionalCycle;
      const emotionalValue = Math.sin(emotionalRadians) * amplitude + offset;
      emotionalData.push(emotionalValue);

      
      const intellectualRadians = (2 * Math.PI * (lifeDays + i-1)) / intellectualCycle;
      const intellectualValue = Math.sin(intellectualRadians) * amplitude + offset;
      intellectualData.push(intellectualValue);

      
      const spiritRadians = (2 * Math.PI * (lifeDays + i-1)) / spiritCycle;
      const spiritValue = Math.sin(spiritRadians) * amplitude + offset;
      spiritData.push(spiritValue);

      
      const aestheticsRadians = (2 * Math.PI * (lifeDays + i-1)) / aestheticsCycle;
      const aestheticsValue = Math.sin(aestheticsRadians) * amplitude + offset;
      aestheticsData.push(aestheticsValue);

      
      const averageValue = (physicalValue + emotionalValue + intellectualValue + (spiritValue + aestheticsValue)*0.1) / ((3+2*0.1));
      averageData.push(averageValue);
    }

    
    this.setData({
      originalData: {
        physical: physicalData,
        emotional: emotionalData,
        intellectual: intellectualData,
        spirit: spiritData,
        aesthetics: aestheticsData
      }
    });

    
    
    const yesterdayPhysical = Math.round(physicalData[4]);
    const todayPhysical = Math.round(physicalData[5]);
    const physicalTrend = todayPhysical > yesterdayPhysical ? '↑' : '↓';

    const yesterdayEmotional = Math.round(emotionalData[4]);
    const todayEmotional = Math.round(emotionalData[5]);
    const emotionalTrend = todayEmotional > yesterdayEmotional ? '↑' : '↓';

    const yesterdayIntellectual = Math.round(intellectualData[4]);
    const todayIntellectual = Math.round(intellectualData[5]);
    const intellectualTrend = todayIntellectual > yesterdayIntellectual ? '↑' : '↓';

    const yesterdaySpirit = Math.round(spiritData[4]);
    const todaySpirit = Math.round(spiritData[5]);
    const spiritTrend = todaySpirit > yesterdaySpirit ? '↑' : '↓';

    const yesterdayAesthetics = Math.round(aestheticsData[4]);
    const todayAesthetics = Math.round(aestheticsData[5]);
    const aestheticsTrend = todayAesthetics > yesterdayAesthetics ? '↑' : '↓';

    const yesterdayAverage = Math.round(averageData[4]);
    const todayAverage = Math.round(averageData[5]);
    const averageTrend = todayAverage > yesterdayAverage ? '↑' : '↓';

    
    this.setData({
      chartData: {
        categories,
        series: [
          {
            name: '体能',
            data: physicalData.map(value => Math.round(value))
          },
          {
            name: '情绪',
            data: emotionalData.map(value => Math.round(value))
          },
          {
            name: '智力',
            data: intellectualData.map(value => Math.round(value))
          },
          {
            name: '精神',
            data: spiritData.map(value => Math.round(value))
          },
          {
            name: '美感',
            data: aestheticsData.map(value => Math.round(value))
          },
          {
            name: '平均',
            data: averageData.map(value => Math.round(value))
          }
        ]
      },
      biorhythms: {
        physical: Math.round(Math.sin(2 * Math.PI * lifeDays / 23) * 30 + 70),
        emotional: Math.round(Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70),
        intellectual: Math.round(Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70),
        spirit: Math.round(Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70),
        aesthetics: Math.round(Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70),
        average: Math.round(((Math.sin(2 * Math.PI * lifeDays / 23) * 30+70) + (Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70) + ((Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70))*0.1) / (3+2*0.1))
      },
      trends: {
        physical: physicalTrend,
        emotional: emotionalTrend,
        intellectual: intellectualTrend,
        spirit: spiritTrend,
        aesthetics: aestheticsTrend,
        average: averageTrend
      }
    });

    
    this.updateChartData();

    
    app.globalData.physical = this.data.biorhythms.physical;
    app.globalData.emotional = this.data.biorhythms.emotional;
    app.globalData.intellectual = this.data.biorhythms.intellectual;
    app.globalData.spirit = this.data.biorhythms.spirit;
    app.globalData.aesthetics = this.data.biorhythms.aesthetics;
    app.globalData.average = this.data.biorhythms.average;
    
    
    this.updateUserAvatar(this.data.biorhythms.average);
    
    this.setData({
      explanations: {
        physical: this.getPhase(this.data.biorhythms.physical, 23, '体力'),
        emotional: this.getPhase(this.data.biorhythms.emotional, 28, '情绪'),
        intellectual: this.getPhase(this.data.biorhythms.intellectual, 33, '智力'),
        spirit: this.getPhase(this.data.biorhythms.spirit, 53, '精神'),
        aesthetics: this.getPhase(this.data.biorhythms.aesthetics, 43, '美感'),
        average: this.getPhase(this.data.biorhythms.average, 3, '平均')
      }
    });
  },

  onDateChange(e) {
    const birthdate = e.detail.value;
    
    
    const currentBirthday = this.data.currentBirthday || {};
    
    
    this.setData({ 
      birthdate,
      currentBirthday: {
        ...currentBirthday,
        date: birthdate  
      }
    });
    
    
    wx.setStorageSync('birthdate', birthdate);
    wx.setStorageSync('currentBirthday', this.data.currentBirthday);

    const birthDateObj = new Date(birthdate);
    const targetDate = new Date(); 
    const lifeDays = this.calculateLifeDays(birthDateObj, targetDate);
    const biorhythms = this.getBiorhythms(lifeDays);
    this.setData({ biorhythms });
    wx.setStorageSync('emotional', biorhythms.emotional);
    wx.setStorageSync('physical', biorhythms.physical);
    wx.setStorageSync('intellectual', biorhythms.intellectual);
    wx.setStorageSync('average', biorhythms.average);

    
    this.updateUserAvatar(biorhythms.average);

    
    app.globalData.physical = biorhythms.physical;
    app.globalData.emotional = biorhythms.emotional;
    app.globalData.intellectual = biorhythms.intellectual;
    app.globalData.spirit = biorhythms.spirit;
    app.globalData.aesthetics = biorhythms.aesthetics;
    app.globalData.average = biorhythms.average;

    
    
    this.generateSinData();
  },

  
  calculateLifeDays(birthDate, targetDate) {
    const timeDiff = targetDate - birthDate;
    return Math.floor(timeDiff / (24 * 3600 * 1000));
  },

  
  getBiorhythms(lifeDays) {
    
    return {
      physical: Math.round(Math.sin(2 * Math.PI * lifeDays / 23) * 30 + 70),
      emotional: Math.round(Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70),
      intellectual: Math.round(Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70),
      spirit: Math.round(Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70),
      aesthetics: Math.round(Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70),
      average: Math.round(((Math.sin(2 * Math.PI * lifeDays / 23) * 30+70) + (Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70) + ((Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70))*0.1) / (3+2*0.1))
    };
  },

  showPhysicalExplanation() {
    const phase = this.getPhase(this.data.biorhythms.physical, 23, '体力');
    wx.showModal({
      title: '体力周期',
      content: phase,
      showCancel: false
    });
  },

  showEmotionalExplanation() {
    const phase = this.getPhase(this.data.biorhythms.emotional, 28, '情绪');
    wx.showModal({
      title: '情绪周期',
      content: phase,
      showCancel: false
    });
  },

  showIntellectualExplanation() {
    const phase = this.getPhase(this.data.biorhythms.intellectual, 33, '智力');
    wx.showModal({
      title: '智力周期',
      content: phase,
      showCancel: false
    });
  },

  showSpiritExplanation() {
    const phase = this.getPhase(this.data.biorhythms.spirit, 53, '精神');
    wx.showModal({
      title: '精神周期',
      content: phase,
      showCancel: false
    });
  },

  showAestheticsExplanation() {
    const phase = this.getPhase(this.data.biorhythms.aesthetics, 43, '美感');
    wx.showModal({
      title: '美感周期',
      content: phase,
      showCancel: false
    });
  },

  showaverageExplanation() {
    const phase = this.getPhase(this.data.biorhythms.average,3, '平均');
    wx.showModal({
      title: '平均周期',
      content: phase,
      showCancel: false
    });
  },

  getPhase(value, cycle, type) {
    cycle=100;
    let explanation = '';
    if (type === '体力') {
      if (value <= cycle * 0.6) {
        explanation = '易疲劳，抵抗力弱。优先选择低强度活动';
      } else if (value <= cycle * 0.8) {
        explanation = '体力正常，免疫力一般，身体状态良好';
      } else if (value <= cycle ) {
        explanation = '体力充沛，抵抗力强，抗疲劳能力达峰值';
      }
    } else if (type === '情绪') {
      if (value <= cycle * 0.6) {
        explanation = '情绪低落，易陷入自我怀疑，建议独处反思';
      } else if (value <= cycle * 0.8) {
        explanation = '心态乐观，情绪稳定，社交状态很好';
      } else if (value <= cycle ) {
        explanation = '乐观积极，共情能力强，艺术创造力旺盛';
      } 
    } else if (type === '智力') {
      if (value <= cycle * 0.6) {
        explanation = '注意力涣散。不宜进行过高强度脑力劳动';
      } else if (value <= cycle * 0.8) {
        explanation = '思维敏捷，足以游刃有余地解决各种问题';
      } else if (value <= cycle ) {
        explanation = '记忆巅峰，逻辑分析能力强。适合攻克难题';
      } 
    } else if (type === '精神') {
      if (value <= cycle * 0.6) {
        explanation = '精神疲惫，应注重放松心情，适当休息';
      } else if (value <= cycle * 0.8) {
        explanation = '精神状态稳定，能保持良好的专注度';
      } else if (value <= cycle ) {
        explanation = '精神饱满，思维清晰，适合冥想和深度思考';
      }
    } else if (type === '美感') {
      if (value <= cycle * 0.6) {
        explanation = ' 美感较弱，对美的判断和把握不敏锐';
      } else if (value <= cycle * 0.8) {
        explanation = ' 美感敏锐，对艺术和时尚有较强感知';
      } else if (value <= cycle ) {
        explanation = ' 美感迸发，适合创作和欣赏艺术作品';
      }
    } else if (type === '平均') {
      if (value <= cycle * 0.6) {
        explanation = ' 状态不佳，建议休息，进行一些轻松的活动';
      } else if (value <= cycle * 0.8) {
        explanation = ' 状态良好，可以很好的应对生活中各种活动';
      } else if (value <= cycle ) {
        explanation = '状态极佳，可以进行一些有挑战性的活动';
      }
    }
    return explanation;
  },
  navigateToIndex5() {
    wx.reLaunch({
      url: '/pages/index5/index5'
    });
  },

  
  navigateToIndex3: function() {
    wx.navigateTo({
      url: '/pages/index3/index3',
    })
  },

  
  navigateToIndex6: function() {
    
    const storedBirthdate = wx.getStorageSync('birthdate');
    const currentBirthday = wx.getStorageSync('currentBirthday');
    
    if (!storedBirthdate || !currentBirthday) {
      
      wx.setStorageSync('fromEmptyState', true);
    }
    
      wx.navigateTo({
      url: '/pages/index6/index6'
    });
  },

  
  togglePhysical: function() {
    this.setData({
      showPhysical: !this.data.showPhysical,
      isPhysicalClicked: true
    });
    this.updateChartData();
  },

  toggleEmotional: function() {
    this.setData({
      showEmotional: !this.data.showEmotional,
      isEmotionalClicked: true
    });
    this.updateChartData();
  },

  toggleIntellectual: function() {
    this.setData({
      showIntellectual: !this.data.showIntellectual,
      isIntellectualClicked: true
    });
    this.updateChartData();
  },

  toggleSpirit: function() {
    this.setData({
      showSpirit: !this.data.showSpirit,
      isSpiritClicked: true
    });
    this.updateChartData();
  },

  toggleAesthetics: function() {
    this.setData({
      showAesthetics: !this.data.showAesthetics,
      isAestheticsClicked: true
    });
    this.updateChartData();
  },

  toggleAverage: function() {
    this.setData({
      showAverage: !this.data.showAverage,
      isAverageClicked: true
    });
    this.updateChartData();
  },

  
  updateChartData: function() {
    const series = [];
    const { showPhysical, showEmotional, showIntellectual, showSpirit, showAesthetics, showAverage, originalData } = this.data;
    
    if (showPhysical) {
      series.push({
        name: '体能',
        data: originalData.physical.map(value => Math.round(value))
      });
    } else {
      series.push({
        name: '体能',
        data: originalData.physical.map(() => 0)
      });
    }
    if (showEmotional) {
      series.push({
        name: '情绪',
        data: originalData.emotional.map(value => Math.round(value))
      });
    } else {
      series.push({
        name: '情绪',
        data: originalData.emotional.map(() => 0)
      });
    }
    if (showIntellectual) {
      series.push({
        name: '智力',
        data: originalData.intellectual.map(value => Math.round(value))
      });
    } else {
      series.push({
        name: '智力',
        data: originalData.intellectual.map(() => 0)
      });
    }
    if (showSpirit) {
      series.push({
        name: '精神',
        data: originalData.spirit.map(value => Math.round(value))
      });
    } else {
      series.push({
        name: '精神',
        data: originalData.spirit.map(() => 0)
      });
    }
    if (showAesthetics) {
      series.push({
        name: '美感',
        data: originalData.aesthetics.map(value => Math.round(value))
      });
    } else {
      series.push({
        name: '美感',
        data: originalData.aesthetics.map(() => 0)
      });
    }
    if (showAverage) {
      series.push({
        name: '综合',
        data: originalData.physical.map((_, index) => {
          const values = [
            originalData.physical[index],
            originalData.emotional[index],
            originalData.intellectual[index],
            originalData.spirit[index],
            originalData.aesthetics[index]
          ];
          
          return Math.round((values[0] + values[1] + values[2] + (values[3] + values[4])*0.1) / (3+2*0.1));
        })
      });
    } else {
      series.push({
        name: '综合',
        data: originalData.physical.map(() => 0)
      });
    }

    this.setData({
      'chartData.series': series,
    });
  },

  
  showInfoModal() {
    wx.showModal({
      title: '欢迎使用生物节律AI',
      content: '👋 欢迎来到您的个人生物节律助手！\n\n' + 
               '📈 曲线图操作指南\n' +
               '· 每条彩色曲线代表一项生理指标\n' +
               '· 点击下方对应颜色的按钮可显示/隐藏曲线\n' +
               '· 可同时查看多条曲线进行对比分析\n\n' +
               '✨ 主要功能\n' +
               '· 体能指数：反映您的体力和精力状态\n' +
               '· 情绪指数：展示您的心情和感受波动\n' +
               '· 智力指数：表现您的思维和学习能力\n' +
               '· 精神指数：反映您的意志力和心灵平静度\n' +
               '· 美感指数：展示您对艺术和美的感知能力\n' +
               '· 综合指数：全面衡量您的整体状态\n\n' +
               '📊 数据解读\n' +
               '· ↑ 表示该指标较昨日上升\n' +
               '· ↓ 表示该指标较昨日下降\n' +
               '· 通过箭头方向，您可以了解生物节律的变化趋势\n\n' +
               '💡 使用建议\n' +
               '选择合适的时机做合适的事，让生活更有规律，工作更有效率！',
      confirmText: '开始探索',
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

  
  updateUserAvatar(averageValue) {
    let avatarPath = '/images/normal.png';  
    
    if (averageValue > 80) {
      avatarPath = '/images/good.png';
    } else if (averageValue > 60) {
      avatarPath = '/images/normal.png';
    } else {
      avatarPath = '/images/low.png';
    }
    
    this.setData({
      userAvatar: avatarPath
    });
  },

  
  performScreenshot: function() {
    wx.showLoading({
      title: '正在生成截图...',
    });
    
    try {
      
      this.capturePageContent();
    } catch (error) {
      console.error('页面截图失败，尝试使用Canvas方式:', error);
      
      this.performScreenshotCompatible();
    }
  },
  
  
  capturePageContent: function() {
    
    console.log('系统不支持页面直接截图，使用Canvas方式');
    this.performScreenshotWithCanvas2D();
  },
  
  
  performScreenshotWithCanvas2D: function() {
    const width = 750;
    const height = 1450;
    const scale = 2;
    
    const query = wx.createSelectorQuery();
    query.select('#shareCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) {
          console.log('获取Canvas节点失败，使用兼容模式');
          this.performScreenshotCompatible();
          return;
        }
        
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        
        
        canvas.width = width * scale;
        canvas.height = height * scale;
        
        
        ctx.scale(scale, scale);
        
        
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        
        const bgImage = canvas.createImage();
        bgImage.src = '/images/bg1.png';
        
        bgImage.onload = () => {
          
          const headerGradient = ctx.createLinearGradient(0, 0, 0, 200);
          headerGradient.addColorStop(0, '#07C160');
          headerGradient.addColorStop(1, '#05a050');
          ctx.fillStyle = headerGradient;
          ctx.fillRect(0, 0, width, 200);
          
          
          ctx.drawImage(bgImage, 0, 200, width, height - 200);
          
          
          ctx.font = 'bold 56px Microsoft YaHei';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText('我的生物节律', width/2, 60);
          
          
          ctx.font = '32px Microsoft YaHei';
          const username = this.data.currentBirthday.name || '未设置姓名';
          
          
          ctx.textAlign = 'left';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`${username}`, 30, 140);
          
          
          const currentDate = new Date();
          const dateStr = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`;
          ctx.textAlign = 'right';
          ctx.fillText(`${dateStr}`, width - 30, 140);
          
          
          const bigCircleRadius = 120;
          const bigCircleX = width/2 - bigCircleRadius;
          const bigCircleY = 380;
          const bigCircleLineWidth = 20;
          
          this.drawCircularProgress(
            ctx, 
            bigCircleX, 
            bigCircleY, 
            bigCircleRadius, 
            bigCircleLineWidth, 
            this.data.biorhythms.average, 
            '#fc0000', 
            this.data.biorhythms.average, 
            '综合状态'
          );
          
          
          const smallCircleRadius = 65;
          const smallCircleLineWidth = 12;
          const circleSpacing = 10;
          const startY = bigCircleY + bigCircleRadius * 2 + 30;
          
          
          this.drawCircularProgress(
            ctx,
            width/2 - smallCircleRadius * 3 - circleSpacing * 1.5,
            startY,
            smallCircleRadius,
            smallCircleLineWidth,
            this.data.biorhythms.physical,
            '#07C160',
            this.data.biorhythms.physical,
            '体能'
          );
          
          this.drawCircularProgress(
            ctx,
            width/2 - smallCircleRadius * 1 - circleSpacing * 0.5,
            startY,
            smallCircleRadius,
            smallCircleLineWidth,
            this.data.biorhythms.emotional,
            '#FF9900',
            this.data.biorhythms.emotional,
            '情绪'
          );
          
          this.drawCircularProgress(
            ctx,
            width/2 + smallCircleRadius * 1 + circleSpacing * 0.5,
            startY,
            smallCircleRadius,
            smallCircleLineWidth,
            this.data.biorhythms.intellectual,
            '#576B95',
            this.data.biorhythms.intellectual,
            '智慧'
          );
          
          
          this.drawCircularProgress(
            ctx,
            width/2 - smallCircleRadius * 2 - circleSpacing,
            startY + smallCircleRadius * 2 + 30,
            smallCircleRadius,
            smallCircleLineWidth,
            this.data.biorhythms.spirit,
            'rgb(115, 119, 119)',
            this.data.biorhythms.spirit,
            '精神'
          );
          
          this.drawCircularProgress(
            ctx,
            width/2,
            startY + smallCircleRadius * 2 + 30,
            smallCircleRadius,
            smallCircleLineWidth,
            this.data.biorhythms.aesthetics,
            '#73C0DE',
            this.data.biorhythms.aesthetics,
            '美感'
          );
          
          
          const averageValue = this.data.biorhythms.average;
          let statusText = '';
          let blessingText = '';
          
          if (averageValue >= 90) {
            statusText = '今日状态极好';
            blessingText = '充满活力的一天，把握每个机会！';
          } else if (averageValue >= 70) {
            statusText = '今日状态良好';
            blessingText = '状态不错，相信自己能做得更好！';
          } else {
            statusText = '今日状态一般';
            blessingText = '调整节奏，保持平和心态，静待好时机！';
          }
          
          
          const assessmentY = startY + smallCircleRadius * 2 + 220;
          
          
          ctx.font = 'bold 48px sans-serif';
          ctx.fillStyle = '#333333';
          ctx.textAlign = 'center';
          ctx.fillText(statusText, width/2, assessmentY);
          
          
          ctx.font = '32px sans-serif';
          ctx.fillStyle = '#666666';
          ctx.fillText(blessingText, width/2, assessmentY + 60);
          
          
          try {
            const qrImage = canvas.createImage();
            qrImage.src = '/images/QR_code.jpg';
            
            qrImage.onload = () => {
              const qrSize = 180;
              const qrX = width/2 - qrSize/2;
              
              const qrY = height - 300;
              
              
              ctx.fillStyle = '#FFFFFF'; 
              this.drawRoundedRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 10);
              
              
              ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
              
              
              ctx.font = '16px sans-serif';
              ctx.fillStyle = '#666666';
              ctx.textAlign = 'center';
              ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
              
              
              this.saveCanvasToPhoto(canvas, width, height, scale);
            };
            
            qrImage.onerror = (err) => {
              console.error('二维码图片加载失败:', err);
              
              const qrSize = 180;
              const qrX = width/2 - qrSize/2;
              const qrY = height - 300;
              
              
              ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; 
              this.drawRoundedRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 10);
              
              
              ctx.strokeStyle = '#dddddd';
              ctx.lineWidth = 2;
              ctx.strokeRect(qrX, qrY, qrSize, qrSize);
              
              
              ctx.font = '16px sans-serif';
              ctx.fillStyle = '#666666';
              ctx.textAlign = 'center';
              ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
              
              
              this.saveCanvasToPhoto(canvas, width, height, scale);
            };
          } catch (error) {
            console.error('绘制二维码区域失败:', error);
            this.saveCanvasToPhoto(canvas, width, height, scale);
          }
        };
        
        bgImage.onerror = (err) => {
          console.error('背景图加载失败，使用纯色背景', err);
          
          ctx.fillStyle = '#f8f8f8';
          ctx.fillRect(0, 200, width, height - 200);
          
          
          this.continueDrawingWithoutBgImage(ctx, canvas, width, height, scale);
        };
      });
  },
  
  
  continueDrawingWithoutBgImage: function(ctx, canvas, width, height, scale) {
    
    const headerGradient = ctx.createLinearGradient(0, 0, 0, 200);
    headerGradient.addColorStop(0, '#07C160');
    headerGradient.addColorStop(1, '#05a050');
    ctx.fillStyle = headerGradient;
    ctx.fillRect(0, 0, width, 200);
    
    
    ctx.font = 'bold 48px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('我的生物节律', width/2, 60);
    
    
    ctx.font = '22px sans-serif';
    const username = this.data.currentBirthday.name || '未设置姓名';
    
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${username}`, 30, 140);
    
    
    const currentDate = new Date();
    const dateStr = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${dateStr}`, width - 30, 140);
    
    
    const bigCircleRadius = 120;
    const bigCircleX = width/2 - bigCircleRadius;
    const bigCircleY = 380;
    const bigCircleLineWidth = 20;
    
    this.drawCircularProgress(
      ctx, 
      bigCircleX, 
      bigCircleY, 
      bigCircleRadius, 
      bigCircleLineWidth, 
      this.data.biorhythms.average, 
      '#fc0000', 
      this.data.biorhythms.average, 
      '综合状态'
    );
    
    
    const smallCircleRadius = 65;
    const smallCircleLineWidth = 12;
    const circleSpacing = 10;
    const startY = bigCircleY + bigCircleRadius * 2 + 30;
    
    
    this.drawCircularProgress(
      ctx,
      width/2 - smallCircleRadius * 3 - circleSpacing * 1.5,
      startY,
      smallCircleRadius,
      smallCircleLineWidth,
      this.data.biorhythms.physical,
      '#07C160',
      this.data.biorhythms.physical,
      '体能'
    );
    
    this.drawCircularProgress(
      ctx,
      width/2 - smallCircleRadius * 1 - circleSpacing * 0.5,
      startY,
      smallCircleRadius,
      smallCircleLineWidth,
      this.data.biorhythms.emotional,
      '#FF9900',
      this.data.biorhythms.emotional,
      '情绪'
    );
    
    this.drawCircularProgress(
      ctx,
      width/2 + smallCircleRadius * 1 + circleSpacing * 0.5,
      startY,
      smallCircleRadius,
      smallCircleLineWidth,
      this.data.biorhythms.intellectual,
      '#576B95',
      this.data.biorhythms.intellectual,
      '智慧'
    );
    
    
    this.drawCircularProgress(
      ctx,
      width/2 - smallCircleRadius * 2 - circleSpacing,
      startY + smallCircleRadius * 2 + 30,
      smallCircleRadius,
      smallCircleLineWidth,
      this.data.biorhythms.spirit,
      'rgb(115, 119, 119)',
      this.data.biorhythms.spirit,
      '精神'
    );
    
    this.drawCircularProgress(
      ctx,
      width/2,
      startY + smallCircleRadius * 2 + 30,
      smallCircleRadius,
      smallCircleLineWidth,
      this.data.biorhythms.aesthetics,
      '#73C0DE',
      this.data.biorhythms.aesthetics,
      '美感'
    );
    
    
    const averageValue = this.data.biorhythms.average;
    let statusText = '';
    let blessingText = '';
    
    if (averageValue >= 90) {
      statusText = '今日状态极好';
      blessingText = '充满活力的一天，把握每个机会！';
    } else if (averageValue >= 80) {
      statusText = '今日状态良好';
      blessingText = '状态不错，相信自己能做得更好！';
    } else {
      statusText = '今日状态一般';
      blessingText = '调整节奏，保持平和心态，静待好时机！';
    }
    
    
    const assessmentY = startY + smallCircleRadius * 2 + 220;
    
    
    ctx.font = 'bold 48px sans-serif';
    ctx.fillStyle = '#333333';
    ctx.textAlign = 'center';
    ctx.fillText(statusText, width/2, assessmentY);
    
    
    ctx.font = '32px sans-serif';
    ctx.fillStyle = '#666666';
    ctx.fillText(blessingText, width/2, assessmentY + 60);
    
    
    try {
      const qrImage = canvas.createImage();
      qrImage.src = '/images/QR_code.jpg';
      
      qrImage.onload = () => {
        const qrSize = 180;
        const qrX = width/2 - qrSize/2;
        
        const qrY = height - 300;
        
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; 
        this.drawRoundedRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 10);
        
        
        ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
        
        
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#666666';
        ctx.textAlign = 'center';
        ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
      };
      
      qrImage.onerror = (err) => {
        console.error('二维码图片加载失败:', err);
        
        const qrSize = 180;
        const qrX = width/2 - qrSize/2;
        const qrY = height - 300;
        
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; 
        this.drawRoundedRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 10);
        
        
        ctx.strokeStyle = '#dddddd';
        ctx.lineWidth = 2;
        ctx.strokeRect(qrX, qrY, qrSize, qrSize);
        
        
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#666666';
        ctx.textAlign = 'center';
        ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
      };
    } catch (error) {
      console.error('绘制二维码区域失败:', error);
      this.saveCanvasToPhoto(canvas, width, height, scale);
    }
  },
  
  
  saveCanvasToPhoto: function(canvas, width, height, scale) {
    wx.canvasToTempFilePath({
      canvas: canvas,
      width: width,
      height: height,
      destWidth: width * scale,
      destHeight: height * scale,
      fileType: 'jpg',
      quality: 1,
      success: (res) => {
        
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.hideLoading();
            
            this.setData({
              showScreenshotTips: true
            });
            
            setTimeout(() => {
              this.setData({
                showScreenshotTips: false
              });
            }, 2000);
            
            wx.showToast({
              title: '截图已保存到相册',
              icon: 'success',
              duration: 2000
            });
          },
          fail: (err) => {
            wx.hideLoading();
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            });
            console.error('保存失败:', err);
          }
        });
      },
      fail: (err) => {
        wx.hideLoading();
        wx.showToast({
          title: '截图生成失败',
          icon: 'none'
        });
        console.error('截图失败:', err);
      }
    });
  },
  
  
  drawRoundedRect: function(ctx, x, y, width, height, radius) {
    ctx.fillStyle = '#f8f8f8';
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arc(x + width - radius, y + radius, radius, Math.PI * 1.5, 0, false);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arc(x + width - radius, y + height - radius, radius, 0, Math.PI * 0.5, false);
    ctx.lineTo(x + radius, y + height);
    ctx.arc(x + radius, y + height - radius, radius, Math.PI * 0.5, Math.PI, false);
    ctx.lineTo(x, y + radius);
    ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
    ctx.closePath();
    ctx.fill();
  },
  
  
  drawCircularProgress: function(ctx, x, y, radius, lineWidth, percentage, color, text, label) {
    const centerX = x + radius;
    const centerY = y + radius;
    
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - lineWidth/2, 0, 2 * Math.PI);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    
    
    const startAngle = -0.5 * Math.PI; 
    const endAngle = startAngle + (percentage / 100) * 2 * Math.PI;
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - lineWidth/2, startAngle, endAngle);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    
    ctx.font = 'bold ' + (radius * 0.6) + 'px sans-serif';
    ctx.fillStyle = '#333333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, centerX, centerY - radius * 0.1);
    
    
    ctx.font = (radius * 0.28) + 'px sans-serif';
    ctx.fillStyle = '#666666';
    ctx.fillText(label, centerX, centerY + radius * 0.25);
  },
  
  
  drawCompatCircularProgress: function(ctx, x, y, radius, lineWidth, percentage, color, text, label) {
    const centerX = x + radius;
    const centerY = y + radius;
    
    
    ctx.beginPath();
    ctx.setStrokeStyle('#e0e0e0');
    ctx.setLineWidth(lineWidth);
    ctx.arc(centerX, centerY, radius - lineWidth/2, 0, 2 * Math.PI);
    ctx.stroke();
    
    
    const startAngle = -0.5 * Math.PI; 
    const endAngle = startAngle + (percentage / 100) * 2 * Math.PI;
    
    ctx.beginPath();
    ctx.setStrokeStyle(color);
    ctx.setLineCap('round');
    ctx.arc(centerX, centerY, radius - lineWidth/2, startAngle, endAngle);
    ctx.stroke();
    
    
    ctx.setFontSize(radius * 0.6);
    ctx.setFillStyle('#333333');
    ctx.setTextAlign('center');
    ctx.setTextBaseline('middle');
    ctx.fillText(text, centerX, centerY - radius * 0.1);
    
    
    ctx.setFontSize(radius * 0.28);
    ctx.setFillStyle('#666666');
    ctx.fillText(label, centerX, centerY + radius * 0.25);
  },

  stopPropagation: function(e) {
    
    this.navigateToIndex6();
  },

  
  takeScreenshot: function(e) {
    
    
    
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.writePhotosAlbum']) {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success: () => {
              this.performScreenshot();
            },
            fail: () => {
              wx.showModal({
                title: '提示',
                content: '需要您授权保存图片到相册',
                confirmText: '去授权',
                success: (res) => {
                  if (res.confirm) {
                    wx.openSetting();
                  }
                }
              });
            }
          });
        } else {
          this.performScreenshot();
        }
      }
    });
  },

  
  navigateBack() {
    wx.navigateBack({
      delta: 1
    });
  },

  
  performScreenshotCompatible: function() {
    wx.showLoading({
      title: '正在生成截图...',
    });
    
    const width = 750;
    const height = 1450;
    
    
    const ctx = wx.createCanvasContext('shareCanvas');
    
    
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(0, 0, width, height);
    
    
    const drawWithBgImage = () => {
      
      ctx.drawImage('/images/bg.png', 0, 200, width, height - 200);
      
      
      ctx.setFillStyle('#07C160');
      ctx.fillRect(0, 0, width, 200);
      
      
      ctx.setFontSize(48);
      ctx.setTextAlign('center');
      ctx.setFillStyle('#ffffff');
      ctx.fillText('我的生物节律', width/2, 60);
      
      
      ctx.setFontSize(22);
      const username = this.data.currentBirthday.name || '未设置姓名';
      
      
      ctx.setTextAlign('left');
      ctx.setFillStyle('#ffffff');
      ctx.fillText(`${username}`, 30, 140);
      
      
      const currentDate = new Date();
      const dateStr = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()}`;
      ctx.setTextAlign('right');
      ctx.fillText(`${dateStr}`, width - 30, 140);
      
      
      const bigCircleRadius = 120;
      const bigCircleX = width/2 - bigCircleRadius;
      const bigCircleY = 380;
      const bigCircleLineWidth = 20;
      
      this.drawCompatCircularProgress(
        ctx,
        bigCircleX,
        bigCircleY,
        bigCircleRadius,
        bigCircleLineWidth,
        this.data.biorhythms.average,
        '#fc0000',
        this.data.biorhythms.average,
        '综合状态'
      );
      
      
      const smallCircleRadius = 65;
      const smallCircleLineWidth = 12;
      const circleSpacing = 10;
      const startY = bigCircleY + bigCircleRadius * 2 + 30;
      
      
      this.drawCompatCircularProgress(
        ctx,
        width/2 - smallCircleRadius * 3 - circleSpacing * 1.5,
        startY,
        smallCircleRadius,
        smallCircleLineWidth,
        this.data.biorhythms.physical,
        '#07C160',
        this.data.biorhythms.physical,
        '体能'
      );
      
      this.drawCompatCircularProgress(
        ctx,
        width/2 - smallCircleRadius * 1 - circleSpacing * 0.5,
        startY,
        smallCircleRadius,
        smallCircleLineWidth,
        this.data.biorhythms.emotional,
        '#FF9900',
        this.data.biorhythms.emotional,
        '情绪'
      );
      
      this.drawCompatCircularProgress(
        ctx,
        width/2 + smallCircleRadius * 1 + circleSpacing * 0.5,
        startY,
        smallCircleRadius,
        smallCircleLineWidth,
        this.data.biorhythms.intellectual,
        '#576B95',
        this.data.biorhythms.intellectual,
        '智慧'
      );
      
      
      this.drawCompatCircularProgress(
        ctx,
        width/2 - smallCircleRadius * 2 - circleSpacing,
        startY + smallCircleRadius * 2 + 30,
        smallCircleRadius,
        smallCircleLineWidth,
        this.data.biorhythms.spirit,
        'rgb(115, 119, 119)',
        this.data.biorhythms.spirit,
        '精神'
      );
      
      this.drawCompatCircularProgress(
        ctx,
        width/2,
        startY + smallCircleRadius * 2 + 30,
        smallCircleRadius,
        smallCircleLineWidth,
        this.data.biorhythms.aesthetics,
        '#73C0DE',
        this.data.biorhythms.aesthetics,
        '美感'
      );
      
      
      const averageValue = this.data.biorhythms.average;
      let statusText = '';
      let blessingText = '';
      
      if (averageValue >= 90) {
        statusText = '今日状态极好';
        blessingText = '充满活力的一天，把握每个机会！';
      } else if (averageValue >= 80) {
        statusText = '今日状态良好';
        blessingText = '状态不错，相信自己能做得更好！';
      } else {
        statusText = '今日状态一般';
        blessingText = '调整节奏，保持平和心态，静待好时机！';
      }
      
      
      const assessmentY = startY + smallCircleRadius * 2 + 220;
      
      
      ctx.setFontSize(48);
      ctx.setFillStyle('#333333');
      ctx.setTextAlign('center');
      ctx.fillText(statusText, width/2, assessmentY);
      
      
      ctx.setFontSize(32);
      ctx.setFillStyle('#666666');
      ctx.fillText(blessingText, width/2, assessmentY + 60);
      
      
      try {
        const qrSize = 180;
        const qrX = width/2 - qrSize/2;
        
        const qrY = height - 300;
        
        
        ctx.setFillStyle('rgba(255, 255, 255, 0.8)');
        
        ctx.fillRect(qrX - 15, qrY - 15, qrSize + 30, qrSize + 30);
        
        
        ctx.drawImage('/images/QR_code.jpg', qrX, qrY, qrSize, qrSize);
        
        
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#666666';
        ctx.textAlign = 'center';
        ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
      } catch (error) {
        console.error('绘制二维码区域失败:', error);
        
        const qrSize = 180;
        const qrX = width/2 - qrSize/2;
        const qrY = height - 300;
        
        
        ctx.setFillStyle('rgba(255, 255, 255, 0.8)');
        ctx.fillRect(qrX - 15, qrY - 15, qrSize + 30, qrSize + 30);
        
        
        ctx.setStrokeStyle('#dddddd');
        ctx.setLineWidth(2);
        ctx.strokeRect(qrX, qrY, qrSize, qrSize);
        
        
        ctx.font = '16px sans-serif';
        ctx.fillStyle = '#666666';
        ctx.textAlign = 'center';
        ctx.fillText('扫码使用生物节律小程序', width/2, qrY + qrSize + 25);
      }
      
      
      ctx.draw(true, () => {
        
        setTimeout(() => {
          
          wx.canvasToTempFilePath({
            canvasId: 'shareCanvas',
            width: width,
            height: height,
            destWidth: width * 2,
            destHeight: height * 2,
            quality: 1,
            success: (res) => {
              
              wx.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () => {
                  wx.hideLoading();
                  
                  this.setData({
                    showScreenshotTips: true
                  });
                  
                  setTimeout(() => {
                    this.setData({
                      showScreenshotTips: false
                    });
                  }, 2000);
                  
                  wx.showToast({
                    title: '截图已保存到相册',
                    icon: 'success',
                    duration: 2000
                  });
                },
                fail: (err) => {
                  wx.hideLoading();
                  wx.showToast({
                    title: '保存失败',
                    icon: 'none'
                  });
                  console.error('保存失败:', err);
                }
              });
            },
            fail: (err) => {
              wx.hideLoading();
              wx.showToast({
                title: '截图生成失败',
                icon: 'none'
              });
              console.error('截图失败:', err);
            }
          });
        }, 500); 
      });
    };
    
    
    wx.getImageInfo({
      src: '/images/bg.png',
      success: () => {
        
        drawWithBgImage();
      },
      fail: () => {
        console.error('背景图加载失败，使用纯色背景');
        
        ctx.setFillStyle('#f8f8f8');
        ctx.fillRect(30, 230, width-60, 1200);
        
        drawWithBgImage();
      }
    });
  },
});