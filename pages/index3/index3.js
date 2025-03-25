import uCharts from '../../components/src/u-charts.js';
var uChartsInstance = {};
const COZE_CONFIG = {
  BOT_ID: "7480782105035702298", // 在Coze平台获取
  API_KEY: "pat_ZgJN6nlEnPY0KbRdkYTQ4EHyXQopJC2QaSuu7jxJYXeCctLUzWcvYlBPwuuKKczT", // 在Coze平台生成
  API_URL: "https://api.coze.cn/v3/chat"
};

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

function callCozeAPI(message, onUpdate) {
  return new Promise((resolve, reject) => {
      const requestTask = wx.request({
          url: COZE_CONFIG.API_URL,
          method: 'POST',
          header: {
              'Authorization': `Bearer ${COZE_CONFIG.API_KEY}`,
              'content-type': 'application/json',
              'Accept': 'text/event-stream'
          },
          data: {
              bot_id: COZE_CONFIG.BOT_ID,
              user_id: "user_id",
              stream: true,
              additional_messages: [{
                  role: "user",
                  content: message,
                  content_type: "text"
              }]
          },
          responseType: 'arraybuffer',
          enableChunked: true,
          success: () => console.log('请求已发送'),
          fail: reject
      });

      let buffer = '';
      let fullContent = '';

      requestTask.onChunkReceived((response) => {
          try {
              const chunkArray = new Uint8Array(response.data);
              const chunk = utf8ArrayToStr(chunkArray);
              buffer += chunk;
              const events = buffer.split('\n\n');
              buffer = events.pop() || '';

              for (const event of events) {
                  if (!event.trim()) continue;
                  const lines = event.split('\n');
                  if (lines.length < 2) continue;

                  const eventType = lines[0].replace('event:', '').trim();
                  const dataStr = lines[1].replace('data:', '').trim();

                  try {
                      const data = JSON.parse(dataStr);

                      if (eventType === 'conversation.message.delta' && data.role === 'assistant' && data.type === 'answer') {
                          fullContent += data.content;
                          onUpdate(data.content);
                      } else if (eventType === 'done') {
                          resolve(fullContent);
                      }
                  } catch (e) {
                      console.error('JSON解析失败:', e);
                  }
              }
          } catch (error) {
              reject(error);
          }
      });
  });
}

Page({
  data: {
    cWidth: 750,
    cHeight: 500,
    todos: ['', '', ''], // 初始显示三个输入框
    evaluationResult: '',
    isLoading: false,
    showEvaluationResult: false,
    scrollIntoView: '', // 用于滚动到新添加的待办事项
    animationData: null,
    startY: 0, // 记录触摸起始位置
    currentTranslateY: 0, // 当前的Y轴偏移量
    iconPath: '@up_icon.png', // 展开时显示向下箭头
    evaluationResultStyle: 'z-index: 9999;'
  },
  onReady() {
    //这里的第一个 750 对应 css .charts 的 width
    const cWidth = 750 / 750 * wx.getSystemInfoSync().windowWidth;
    //这里的 500 对应 css .charts 的 height
    const cHeight = 500 / 750 * wx.getSystemInfoSync().windowWidth;
    this.setData({ cWidth, cHeight });
    this.getServerData();
  },
  getServerData() {
    // 获取index2中的状态数据
    const app = getApp();
    const physical = app.globalData.physical || 0;
    const emotional = app.globalData.emotional || 0;
    const intellectual = app.globalData.intellectual || 0;
    const spirit = app.globalData.spirit || 0;
    const aesthetics = app.globalData.aesthetics || 0;
    const average = app.globalData.average || 0;

    // 使用index2中的数据更新雷达图
    const res = {
      categories: ["平均","体能", "情绪", "智力", "精神", "美感"],
      series: [
        {
          name: "今日状态",
          data: [average,physical, emotional, intellectual, spirit, aesthetics]
        }
      ]
    };
    this.drawCharts('wUNJISwaNsLWcmYfYEnDmVrlZJwnIjQR', res);
  },
  drawCharts(id,data){
    const ctx = wx.createCanvasContext(id, this);
    uChartsInstance[id] = new uCharts({
        type: "radar",
        context: ctx,
        width: this.data.cWidth,
        height: this.data.cHeight,
        categories: data.categories,
        series: data.series,
        animation: true,
        timing: "easeOut",
        duration: 1000,
        rotate: false,
        rotateLock: false,
        background: "#FFFFFF",
        color: ["#1890FF","#91CB74","#FAC858","#EE6666","#73C0DE","#3CA272","#FC8452","#9A60B4","#ea7ccc"],
        padding: [5,5,5,5],
        fontSize: 15,
        fontColor: "#666666",
        dataLabel: false,
        dataPointShape: true,
        dataPointShapeType: "solid",
        touchMoveLimit: 60,
        enableScroll: false,
        enableMarkLine: false,
        legend: {
          show: true,
          position: "right",
          lineHeight: 25,
          float: "center",
          padding: 5,
          margin: 5,
          backgroundColor: "rgba(0,0,0,0)",
          borderColor: "rgba(0,0,0,0)",
          borderWidth: 0,
          fontSize: 13,
          fontColor: "#666666",
          hiddenColor: "#CECECE",
          itemGap: 10
        },
        extra: {
          radar: {
            gridType: "radar",
            gridColor: "#CCCCCC",
            gridCount: 3,
            opacity: 0.2,
            max: 100,
            labelShow: true,
            gridEval: 1,
            radius: 0,
            axisLabel: false,
            axisLabelTofix: 0,
            labelColor: "#666666",
            labelPointShow: false,
            labelPointRadius: 3,
            labelPointColor: "#CCCCCC",
            border: false,
            borderWidth: 2,
            linearType: "none"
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
            fontSize: 15,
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
          }
        }
      });
  },
  tap(e){
    uChartsInstance[e.target.id].touchLegend(e);
    uChartsInstance[e.target.id].showToolTip(e);
  },

  toggleTagStatus(e) {
      const index = e.currentTarget.dataset.index;
      const tags = this.data.tags.map((tag, i) => {
          if (i === index) {
              tag.selected = !tag.selected;
          }
          return tag;
      });
      this.setData({ tags });
  },

  onTodoInput(e) {
      const index = e.currentTarget.dataset.index;
      const value = e.detail.value;
      const todos = this.data.todos;
      todos[index] = value;
      this.setData({ todos });

      // 检查是否有至少三个待办事项被填写，并且当前输入框数量小于10
      const filledTodos = todos.filter(todo => todo.trim() !== '').length;
      if (filledTodos >= 3 && todos.length < 10) {
          if (index === todos.length - 1 && value.trim() !== '') {
              this.setData({ todos: [...todos, ''], scrollIntoView: `todo-${todos.length}` });
          }
      }

      // 移除空的输入框
      if (value.trim() === '' && todos.length > 3) {
          todos.splice(index, 1);
          this.setData({ todos });
      }

      // 移除自动评估调用
      // this.evaluateAI();
  },

  onLoad() {
    // 恢复状态
    this.restoreState();
    // 定时清理
    this.clearDataAtMidnight();
  },

  onShow() {
    // 每次显示页面时恢复状态
    this.restoreState();
    
    // 如果有存储的评估结果，以最小化状态显示
    if (this.data.evaluationResult) {
      const screenHeight = wx.getSystemInfoSync().windowHeight;
      const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-in-out',
      });
      animation.translateY(-screenHeight / 6).step();  // 改为最小化状态
      this.setData({
        showEvaluationResult: true,
        animationData: animation.export(),
        currentTranslateY: -screenHeight / 6,  // 更新当前位置
        iconPath: '@up_icon.png'
      });
    }
  },

  // 新增恢复状态的方法
  restoreState() {
    const storedTodos = wx.getStorageSync('todos') || ['', '', ''];
    const storedResult = wx.getStorageSync('evaluationResult') || '';
    this.setData({ 
      todos: storedTodos, 
      evaluationResult: storedResult,
      showEvaluationResult: !!storedResult
    });
  },

  evaluateAI() {
    if (this.data.isLoading) return;
    
    const todos = this.data.todos.filter(todo => todo.trim() !== '');
    if (todos.length === 0) {
      wx.showToast({
        title: '请先添加待办事项',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    const app = getApp();
    const physical = app.globalData.physical || 0;
    const emotional = app.globalData.emotional || 0;
    const intellectual = app.globalData.intellectual || 0;
    const average = app.globalData.average || 0;

    const message = `待办事项: ${todos.join(', ')}; 生物节律: 体能: ${physical}, 情绪: ${emotional}, 智慧: ${intellectual}, 平均: ${average}`;

    wx.showLoading({ title: 'AI分析中...', mask: true });

    callCozeAPI(message, (content) => {
      this.setData({ evaluationResult: this.data.evaluationResult + content });
    }).then(result => {
      this.setData({ 
        evaluationResult: result, 
        showEvaluationResult: true 
      });
      
      // 保存状态
      wx.setStorageSync('todos', this.data.todos);
      wx.setStorageSync('evaluationResult', result);

      wx.hideLoading();

      // 显示评估结果
      const screenHeight = wx.getSystemInfoSync().windowHeight;
      const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-in-out',
      });
      animation.translateY(-screenHeight).step();
      this.setData({
        animationData: animation.export(),
        currentTranslateY: -screenHeight,
        iconPath: '@down_icon.png',
        evaluationResultStyle: 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999; background-color: #FFFFFF;'
      });
    }).catch(error => {
      wx.hideLoading();
      wx.showToast({
        title: '分析失败，请重试',
        icon: 'none'
      });
    }).finally(() => {
      this.setData({ isLoading: false });
    });
  },

  clearDataAtMidnight() {
    const now = new Date();
    const millisTillMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0) - now;
    setTimeout(() => {
      this.setData({ todos: ['', '', ''], evaluationResult: '', showEvaluationResult: false });
      wx.setStorageSync('todos', ['', '', '']);
      wx.setStorageSync('evaluationResult', '');
      this.clearDataAtMidnight(); // 重新设置定时器
    }, millisTillMidnight);
  },

  onTouchStart(e) {
    this.setData({ startY: e.touches[0].clientY });
  },
  onTouchMove(e) {
    const moveY = e.touches[0].clientY;
    const distance = moveY - this.data.startY;
    if (distance < 0) { // 向上滑动
      const animation = wx.createAnimation({
        duration: 0,
        timingFunction: 'linear',
      });
      animation.translateY(distance + this.data.currentTranslateY).step();
      this.setData({
        animationData: animation.export()
      });
    } else if (distance > 0) { // 向下滑动
      const animation = wx.createAnimation({
        duration: 0,
        timingFunction: 'linear',
      });
      animation.translateY(distance + this.data.currentTranslateY).step();
      this.setData({
        animationData: animation.export()
      });
    }
  },
  onTouchEnd(e) {
    const moveY = e.changedTouches[0].clientY;
    const distance = moveY - this.data.startY;
    const screenHeight = wx.getSystemInfoSync().windowHeight;
    const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-in-out',
    });

    if (distance > 50) { // 向下滑动超过50px则缩小
        animation.translateY(-screenHeight / 6).step();
        this.setData({
            animationData: animation.export(),
            currentTranslateY: -screenHeight / 6,
            iconPath: '@up_icon.png' // 缩小时显示向上箭头
        });
    } else if (distance < -50) { // 向上滑动超过50px则放大
        animation.translateY(-screenHeight).step();
        this.setData({
            animationData: animation.export(),
            currentTranslateY: -screenHeight,
            iconPath: '@down_icon.png' // 放大时显示向下箭头
        });
    }
  },

  // 添加一个新的方法来处理按钮点击事件
  onEvaluateButtonClick() {
    this.evaluateAI();
  }
});
  