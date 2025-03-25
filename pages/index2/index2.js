const { DateCalculator, BioRhythm } = require('../../utils/BioRhythmCalculator');
const app = getApp();

Page({
  data: {
    birthdate: '选择出生日期',
    pickerBirthdaySt: "",
    pickerBirthdayEt: "",
    pickerBirthdayDefault: "",
    showPhysical: true,
    showEmotional: true,
    showIntellectual: true,
    showSpirit: false,
    showAesthetics: false,
    showAverage: false,
    isPhysicalClicked: true,
    isEmotionalClicked: true,
    isIntellectualClicked: true,
    isSpiritClicked: false,
    isAestheticsClicked: false,
    isAverageClicked: false,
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
        show: true,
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
        itemGap: 10
      },
      xAxis: {
        disableGrid: true,
        disabled: false,
        axisLine: true,
        axisLineColor: "#CCCCCC",
        calibration: true,
        fontColor: "#666666",
        fontSize: 13,
        lineHeight: 20,
        marginTop: 3,
        rotateLabel: false,
        rotateAngle: 45,
        itemCount: 30,
        boundaryGap: "center",
        splitNumber: 5,
        gridColor: "#CCCCCC",
        gridType: "solid",
        dashLength: 4,
        gridEval: 1,
        scrollShow: true,
        scrollAlign: "left",
        scrollColor: "#A6A6A6",
        scrollBackgroundColor: "#EFEBEF",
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
          width: 3,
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
    const storedBirthdate = wx.getStorageSync('birthdate');
    if (storedBirthdate) {
      this.setData({ birthdate: storedBirthdate });
      this.generateSinData();
    }
    const se = wx.getStorageSync('emotional');
    if (se) {
      this.setData({ 'biorhythms.emotional': se });
    }
    const sp = wx.getStorageSync('physical');
    if (sp) {
      this.setData({ 'biorhythms.physical': sp });
    }
    const si = wx.getStorageSync('intellectual');
    if (si) {
      this.setData({ 'biorhythms.intellectual': si });
    }
    const sa = wx.getStorageSync('average');
    if (sa) {
      this.setData({ 'biorhythms.average': sa });
    }
    this.setData({
      showPhysical: true,
      showEmotional: true,
      showIntellectual: true,
      showSpirit: false,
      showAesthetics: false,
      showAverage: false,
      isPhysicalClicked: true,
      isEmotionalClicked: true,
      isIntellectualClicked: true,
      isSpiritClicked: false,
      isAestheticsClicked: false,
      isAverageClicked: false
    });
  },

  generateSinData() {
    const birthdate = this.data.birthdate;
    // 检查是否已选择出生日期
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

    for (let i = -14; i < 65; i++) {
      if (i===0){
        categories.push('');
      }else if (i === 1) {
          categories.push('今日');
      } else if (i % 3 === 0) {
          categories.push(i);
      } else {
          categories.push('');
      }
      // 计算体能数据
      const physicalRadians = (2 * Math.PI * (lifeDays + i-1)) / physicalCycle;
      const physicalValue = Math.sin(physicalRadians) * amplitude + offset;
      physicalData.push(physicalValue);

      // 计算情绪数据
      const emotionalRadians = (2 * Math.PI * (lifeDays + i-1)) / emotionalCycle;
      const emotionalValue = Math.sin(emotionalRadians) * amplitude + offset;
      emotionalData.push(emotionalValue);

      // 计算智力数据
      const intellectualRadians = (2 * Math.PI * (lifeDays + i-1)) / intellectualCycle;
      const intellectualValue = Math.sin(intellectualRadians) * amplitude + offset;
      intellectualData.push(intellectualValue);

      // 计算精神数据
      const spiritRadians = (2 * Math.PI * (lifeDays + i-1)) / spiritCycle;
      const spiritValue = Math.sin(spiritRadians) * amplitude + offset;
      spiritData.push(spiritValue);

      // 计算美感数据
      const aestheticsRadians = (2 * Math.PI * (lifeDays + i-1)) / aestheticsCycle;
      const aestheticsValue = Math.sin(aestheticsRadians) * amplitude + offset;
      aestheticsData.push(aestheticsValue);

      // 计算平均数据
      const averageValue = (physicalValue + emotionalValue + intellectualValue + spiritValue + aestheticsValue) / 5;
      averageData.push(averageValue);
    }

    // 保存原始数据
    this.setData({
      originalData: {
        physical: physicalData,
        emotional: emotionalData,
        intellectual: intellectualData,
        spirit: spiritData,
        aesthetics: aestheticsData
      }
    });

    // 设置图表数据时进行四舍五入
    this.setData({
      chartData: {
        categories,
        series: [
          {
            name: '体能',
            data: physicalData.map(value => value.toFixed(1))
        },
        {
            name: '情绪',
            data: emotionalData.map(value => value.toFixed(1))
        },
        {
            name: '智力',
            data: intellectualData.map(value => value.toFixed(1))
        },
        {
            name: '精神',
            data: spiritData.map(value => value.toFixed(1))
        },
        {
            name: '美感',
            data: aestheticsData.map(value => value.toFixed(1))
        },
        {
            name: '平均',
            data: averageData.map(value => value.toFixed(1))
        }
        ]
      },
      biorhythms: {
        physical: Math.round(Math.sin(2 * Math.PI * lifeDays / 23) * 30 + 70),
        emotional: Math.round(Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70),
        intellectual: Math.round(Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70),
        spirit: Math.round(Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70),
        aesthetics: Math.round(Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70),
        average: Math.round(((Math.sin(2 * Math.PI * lifeDays / 23) * 30+70) + (Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70)) / 5)
      }
    });

    // 更新图表显示
    this.updateChartData();

    // Update global variables
    app.globalData.physical = this.data.biorhythms.physical;
    app.globalData.emotional = this.data.biorhythms.emotional;
    app.globalData.intellectual = this.data.biorhythms.intellectual;
    app.globalData.spirit = this.data.biorhythms.spirit;
    app.globalData.aesthetics = this.data.biorhythms.aesthetics;
    app.globalData.average = this.data.biorhythms.average;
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
    this.setData({ birthdate });
    wx.setStorageSync('birthdate', birthdate); 

    const birthDateObj = new Date(birthdate);
    const targetDate = new Date(); 
    const lifeDays = this.calculateLifeDays(birthDateObj, targetDate);
    const biorhythms = this.getBiorhythms(lifeDays);
    this.setData({ biorhythms });
    wx.setStorageSync('emotional', biorhythms.emotional);
    wx.setStorageSync('physical', biorhythms.physical);
    wx.setStorageSync('intellectual', biorhythms.intellectual);
    wx.setStorageSync('average', biorhythms.average);

    // Update global variables
    app.globalData.physical = biorhythms.physical;
    app.globalData.emotional = biorhythms.emotional;
    app.globalData.intellectual = biorhythms.intellectual;
    app.globalData.spirit = biorhythms.spirit;
    app.globalData.aesthetics = biorhythms.aesthetics;
    app.globalData.average = biorhythms.average;

    // 选择日期后重新生成图表数据
    this.generateSinData(); 
  },

  // 计算存活天数（改为类方法，方便调用）
  calculateLifeDays(birthDate, targetDate) {
    const timeDiff = targetDate - birthDate;
    return Math.floor(timeDiff / (24 * 3600 * 1000));
  },

  // 计算三大周期状态（改为类方法，方便调用）
  getBiorhythms(lifeDays) {
    
    return {
      physical: Math.round(Math.sin(2 * Math.PI * lifeDays / 23) * 30 + 70),
      emotional: Math.round(Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70),
      intellectual: Math.round(Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70),
      spirit: Math.round(Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70),
      aesthetics: Math.round(Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70),
      average: Math.round(((Math.sin(2 * Math.PI * lifeDays / 23) * 30+70) + (Math.sin(2 * Math.PI * lifeDays / 28) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 33) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 53) * 30 + 70) + (Math.sin(2 * Math.PI * lifeDays / 43) * 30 + 70)) / 5)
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
        explanation = '易疲劳，抵抗力弱。优先选择低强度活动。';
      } else if (value <= cycle * 0.8) {
        explanation = '体力正常，免疫力一般，身体状态良好。';
      } else if (value <= cycle ) {
        explanation = '体力充沛，抵抗力强，抗疲劳能力达峰值。';
      }
    } else if (type === '情绪') {
      if (value <= cycle * 0.6) {
        explanation = '情绪低落，易陷入自我怀疑。建议独处反思';
      } else if (value <= cycle * 0.8) {
        explanation = '心态乐观，情绪稳定，社交状态很好。';
      } else if (value <= cycle ) {
        explanation = '乐观积极，共情能力强，艺术创造力旺盛。';
      } 
    } else if (type === '智力') {
      if (value <= cycle * 0.6) {
        explanation = '注意力涣散。不宜进行过高强度脑力劳动。';
      } else if (value <= cycle * 0.8) {
        explanation = '思维敏捷，足以游刃有余地解决各种问题。';
      } else if (value <= cycle ) {
        explanation = '记忆巅峰，逻辑分析能力强。适合攻克难题。';
      } 
    } else if (type === '精神') {
      if (value <= cycle * 0.6) {
        explanation = '精神疲惫，应注重放松心情，适当休息。';
      } else if (value <= cycle * 0.8) {
        explanation = '精神状态稳定，能保持良好的专注度。';
      } else if (value <= cycle ) {
        explanation = '精神饱满，思维清晰，适合冥想和深度思考。';
      }
    } else if (type === '美感') {
      if (value <= cycle * 0.6) {
        explanation = '美感较弱，对美的判断和把握不敏锐。';
      } else if (value <= cycle * 0.8) {
        explanation = '美感敏锐，对艺术和时尚有较强感知。';
      } else if (value <= cycle ) {
        explanation = '美感迸发，适合创作和欣赏艺术作品。';
      }
    } else if (type === '平均') {
      if (value <= cycle * 0.6) {
        explanation = '状态不佳，建议休息，进行一些轻松的活动。';
      } else if (value <= cycle * 0.8) {
        explanation = '状态良好，可以很好的应对生活中各种活动。';
      } else if (value <= cycle ) {
        explanation = '状态极佳，可以进行一些有挑战性的活动。';
      }
    }
    return explanation;
  },
  navigateToIndex3: function() {
      wx.navigateTo({
      url: '/pages/index3/index3'
    });
  },

  // 修改切换显示的方法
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

  // 更新图表数据的方法
  updateChartData: function() {
    const series = [];
    const { showPhysical, showEmotional, showIntellectual, showSpirit, showAesthetics, showAverage, originalData } = this.data;
    
    if (showPhysical) {
      series.push({
        name: '体能',
        data: originalData.physical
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
        data: originalData.emotional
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
        data: originalData.intellectual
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
        data: originalData.spirit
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
        data: originalData.aesthetics
      });
    } else {
      series.push({
        name: '美感',
        data: originalData.aesthetics.map(() => 0)
      });
    }
    if (showAverage) {
      series.push({
        name: '平均',
        data: originalData.physical.map((_, index) => {
          const values = [
            originalData.physical[index],
            originalData.emotional[index],
            originalData.intellectual[index],
            originalData.spirit[index],
            originalData.aesthetics[index]
          ];
          return values.reduce((a, b) => a + b, 0) / values.length;
        })
      });
    } else {
      series.push({
        name: '平均',
        data: originalData.physical.map(() => 0)
      });
    }

    this.setData({
      'chartData.series': series,
      });
    }
  });