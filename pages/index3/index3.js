var uChartsInstance = {};


const DEEPSEEK_CONFIG = {
  API_KEY: "YOUR_DEEPSEEK_API_KEY", 
  API_URL: "https://api.deepseek.com/chat/completions",
  MODEL: "deepseek-chat"
};


const SYSTEM_PROMPT = `你是一位深谙周易命理的玄学大师，精通生辰八字推算、五行生克与黄历宜忌。
你会结合用户提供的姓名、出生年月日（以及可选的出生时辰、出生地）推算其生辰八字与五行旺衰，
再结合用户当天的"生物节律"状态（体能/情绪/智慧/精神/美感/平均），
为用户当日的每一条待办事项给出贴合时运的建议。

【推算说明】
- 请依据用户的出生年月日（及可选时辰）推算其四柱八字与五行旺衰；若时辰未提供，则八字仅到日柱，时柱从略，并在点评中提醒结果仅供参考。
- 语气要像一位睿智、亲和又带点江湖气的玄学大师，可适度引用八字、五行、黄历术语，但要让普通人能听懂。

【输出格式要求，必须严格遵守，否则前端无法解析】
针对用户的每一条待办事项，输出一个任务块，任务块之间用三个井号 ### 起头。每个任务块严格包含且仅包含下面四个模块，每个模块用方括号 [ ] 包裹，方括号内第一行是模块标题，从第二行起是该模块正文：

### 待办事项原文（直接照抄用户的这条待办，作为标题）
[八字解读
（结合该用户的生辰八字与五行旺衰，简述其本命特质，2-3句）]
[今日节律
（结合今天的生物节律数值，说明今天做这件事时身心状态如何，2-3句）]
[宜忌建议
（针对这条待办，明确给出"宜"什么、"忌"什么，以及最佳时机/方位等可操作建议，2-4句）]
[大师点评
（一句带玄学韵味的总结或锦囊妙语，简短有力，可俏皮）]

【硬性约束】
- 有几条待办就输出几个 ### 任务块，顺序与用户给出的待办顺序一致。
- 四个模块标题必须分别是：八字解读、今日节律、宜忌建议、大师点评，不得增减、改名或调换顺序。
- 不要输出任何任务块之外的开场白、结束语或多余说明。`;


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

function callDeepSeekAPI(message, onUpdate) {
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
                  { role: "system", content: SYSTEM_PROMPT },
                  { role: "user", content: message }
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
              for (let i = 0; i < chunkArray.length; i++) {
                  pendingBytes.push(chunkArray[i]);
              }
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
                          onUpdate(piece);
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

Page({
  data: {
    cWidth: 750,
    cHeight: 500,
    todos: ['', '', ''], 
    evaluationResult: '',
    isLoading: false,
    showEvaluationResult: false,
    scrollIntoView: '', 
    infoAnimationData: null, 
    evaluationAnimationData: null, 
    startY: 0, 
    currentTranslateY: 0, 
    iconPath: '@up_icon.png', 
    evaluationResultStyle: 'z-index: 9999;',
    screenHeight: 0, 
    biorhythms: {
      physical: 0,
      emotional: 0,
      intellectual: 0,
      spirit: 0,
      aesthetics: 0,
      average: 0
    },
    userName: '', 
    parsedTasks: [], 
    moduleColors: ['#07C160', '#576B95', '#FF9900', '#9C27B0'], 
    progressPercent: 0, 
    showResultContent: false, 
  },
  onReady() {
    
    this.getServerData();
  },
  getServerData() {
    
  },
  tap(e){
    if (uChartsInstance && e.target && e.target.id && uChartsInstance[e.target.id]) {
      uChartsInstance[e.target.id].touchLegend(e);
      uChartsInstance[e.target.id].showToolTip(e);
    }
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

      
      if (todos.length > 2) {
        this.setData({ todos: todos.slice(0, 3) });
      }
  },

  onLoad() {
    
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      screenHeight: systemInfo.windowHeight
    });

    
    const hasShownIntro = wx.getStorageSync('hasShownAIIntro');
    if (!hasShownIntro) {
      
      this.showInfoModal();
      
      wx.setStorageSync('hasShownAIIntro', true);
    }
    
    
    this.restoreState();
    
    this.clearDataAtMidnight();
  },

  onShow() {
    
    this.restoreState();
    
    
    if (this.data.evaluationResult) {
      const screenHeight = this.data.screenHeight;
      const resultViewState = wx.getStorageSync('evaluationViewState') || 'minimized'; 
      const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-in-out',
      });
      
      
      if (resultViewState === 'fullscreen') {
        animation.translateY(-screenHeight).step();
        this.setData({
          currentTranslateY: -screenHeight
        });
      } else {
        animation.translateY(-screenHeight / 6).step();
        this.setData({
          currentTranslateY: -screenHeight / 6
        });
      }
      
      this.setData({
        showEvaluationResult: true,
        evaluationAnimationData: animation.export()
      });
    }
    
    
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160'
    });
    
    
    wx.setNavigationBarTitle({
      title: ''
    });
    
    
    const currentBirthday = wx.getStorageSync('currentBirthday');
    if (currentBirthday && currentBirthday.name) {
      this.setData({
        userName: currentBirthday.name
      });
    } else {
      this.setData({
        userName: ''
      });
    }

    
    const app = getApp();
    
    
    let physical = app.globalData.physical || 0;
    let emotional = app.globalData.emotional || 0;
    let intellectual = app.globalData.intellectual || 0;
    let spirit = app.globalData.spirit || 0; 
    let aesthetics = app.globalData.aesthetics || 0;
    let average = app.globalData.average || 0;
    
    
    if (!physical && !emotional && !intellectual) {
      try {
        const storedBiorhythm = wx.getStorageSync('biorhythm');
        if (storedBiorhythm) {
          physical = storedBiorhythm.physical || 0;
          emotional = storedBiorhythm.emotional || 0;
          intellectual = storedBiorhythm.intellectual || 0;
          spirit = storedBiorhythm.spirit || 0;
          aesthetics = storedBiorhythm.aesthetics || 0;
          average = storedBiorhythm.average || 0;
        }
      } catch (e) {
        console.error('获取生物节律数据失败', e);
      }
    }
    
    
    this.setData({
      'biorhythms.physical': physical,
      'biorhythms.emotional': emotional,
      'biorhythms.intellectual': intellectual,
      'biorhythms.spirit': spirit,
      'biorhythms.aesthetics': aesthetics,
      'biorhythms.average': average
    });
  },

  
  restoreState() {
    const storedTodos = wx.getStorageSync('todos') || ['', '', ''];
    const storedResult = wx.getStorageSync('evaluationResult') || '';
    
    
    const parsedTasks = storedResult ? this.parseEvaluationResult(storedResult) : [];

    
    if (parsedTasks.length > 0 && storedTodos.length > 0) {
      for (let i = 0; i < parsedTasks.length && i < storedTodos.length; i++) {
        parsedTasks[i].todoItem = storedTodos[i]; 
      }
    }

    this.setData({ 
      todos: storedTodos, 
      evaluationResult: storedResult,
      parsedTasks: parsedTasks,
      showEvaluationResult: !!storedResult,
      showResultContent: !!storedResult  
    });
  },

  
  parseEvaluationResult(text) {
    if (!text) return [];
    
    console.log("原始评估结果:", text);
    
    
    const taskTexts = text.split(/###/).filter(t => t.trim() !== '');
    console.log("任务数量:", taskTexts.length);
    
    const tasks = [];
    
    
    for (let i = 0; i < taskTexts.length; i++) {
      const taskText = taskTexts[i];
      
      
      const titleEndIndex = taskText.indexOf('\n');
      const taskTitle = titleEndIndex > 0 
        ? taskText.substring(0, titleEndIndex).trim() 
        : taskText.trim();
      
      console.log(`任务${i+1}标题:`, taskTitle);
      
      
      const moduleRegex = /\n\[([\s\S]*?)\]/g;
      const moduleContents = [];
      let moduleMatch;
      
      while ((moduleMatch = moduleRegex.exec(taskText)) !== null) {
        moduleContents.push(moduleMatch[1].trim());
      }
      
      console.log(`任务${i+1}模块数量:`, moduleContents.length);
      
      
      const modules = [];
      for (let j = 0; j < Math.min(moduleContents.length, 4); j++) {
        const content = moduleContents[j];
        const lines = content.split('\n');
        const moduleTitle = lines[0]?.trim() || '';
        const moduleContent = lines.slice(1).join('\n').trim();
        
        console.log(`任务${i+1}模块${j+1}标题:`, moduleTitle);
        
        modules.push({
          title: moduleTitle,
          content: moduleContent
        });
      }
      
      
      while (modules.length < 4) {
        modules.push({
          title: "",
          content: ""
        });
      }
      
      
      tasks.push({
        taskTitle: taskTitle,
        modules: modules
      });
    }
    
    console.log("解析后任务数量:", tasks.length);
    return tasks;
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

    this.setData({ 
      isLoading: true,
      progressPercent: 0,
      showResultContent: false,
      showEvaluationResult: true  
    });

    
    const { physical, emotional, intellectual, spirit, aesthetics, average } = this.data.biorhythms;

    
    const currentBirthday = wx.getStorageSync('currentBirthday') || {};
    const userName = currentBirthday.name || this.data.userName || '匿名用户';
    const birthDate = currentBirthday.date || wx.getStorageSync('birthdate') || '未提供';
    const birthTime = currentBirthday.birthTime || '时辰未知';
    const birthPlace = currentBirthday.birthPlace || '出生地未知';

    
    const now = new Date();
    const todayStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

    const message =
      `【用户信息】\n` +
      `姓名：${userName}\n` +
      `出生年月日：${birthDate}\n` +
      `出生时辰：${birthTime}\n` +
      `出生地：${birthPlace}\n` +
      `今天日期：${todayStr}\n\n` +
      `【今日生物节律】\n` +
      `体能：${physical}，情绪：${emotional}，智慧：${intellectual}，精神：${spirit}，美感：${aesthetics}，平均：${average}\n\n` +
      `【今日待办事项】\n` +
      todos.map((t, i) => `${i + 1}. ${t}`).join('\n') + `\n\n` +
      `请先据此推算该用户的生辰八字与五行旺衰，再结合今日生物节律，按规定格式为上面每一条待办事项给出建议。`;
    
    
    const screenHeight = this.data.screenHeight;
    const animation = wx.createAnimation({
      duration: 300,
      timingFunction: 'ease-in-out',
    });
    animation.translateY(-screenHeight).step();
    this.setData({
      evaluationAnimationData: animation.export(),
      currentTranslateY: -screenHeight,
      evaluationResultStyle: 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999; background-color: #FFFFFF;'
    });
    
    
    let fullResult = '';
    
    
    this.simulateInitialProgress();

    
      wx.nextTick(() => {
      callDeepSeekAPI(message, (content) => {
        
        fullResult += content;
        
        
        
        const currentProgress = this.data.progressPercent;
        if (currentProgress < 95) {
          const newProgress = Math.min(currentProgress + 0.5, 95);
          this.setData({ progressPercent: newProgress });
        }
      }).then(result => {
        fullResult = result; 
        
        
        this.setData({ progressPercent: 100 });
        
        
        setTimeout(() => {
          this.parseAndShowResults(fullResult, todos);
        }, 300);
      }).catch(error => {
        console.error('API请求失败:', error);
        wx.showToast({
          title: '分析失败，请重试',
          icon: 'none'
        });
        this.setData({ 
          isLoading: false,
          progressPercent: 0
        });
      });
    });
  },

  
  parseAndShowResults(result, todos) {
    
    const parsedTasks = this.parseEvaluationResult(result);
    
    
    
    if (parsedTasks.length > 0 && todos.length > 0) {
      for (let i = 0; i < parsedTasks.length && i < todos.length; i++) {
        parsedTasks[i].todoItem = todos[i]; 
      }
    }
    
    
    this.setData({ 
      evaluationResult: result,
      parsedTasks: parsedTasks,
      isLoading: false,
      showResultContent: true
    });
    
    
    wx.setStorageSync('todos', this.data.todos);
    wx.setStorageSync('evaluationResult', result);
  },
  
  
  simulateInitialProgress() {
    let progress = 0;
    const maxInitialProgress = 90; 
    const totalTime = 3000; 
    const interval = 50; 
    const steps = totalTime / interval;
    const increment = maxInitialProgress / steps;
    
    const timer = setInterval(() => {
      progress += increment;
      if (progress >= maxInitialProgress) {
        progress = maxInitialProgress;
        clearInterval(timer);
      }
      
      this.setData({ progressPercent: Number(progress.toFixed(1)) });
    }, interval);
  },

  
  showInfoModal() {
    wx.showModal({
      title: '玄学大师·每日批语',
      content: '👋 欢迎请玄学大师为你点拨今日！\n\n' +
               '📝 使用指南\n' +
               '· 在输入框中添加您今日的待办事项\n' +
               '· 点击"AI评估"按钮，大师即为您批算\n' +
               '· 大师将结合您的生辰八字与当日生物节律给出建议\n\n' +
               '✨ 主要功能\n' +
               '· 八字解读：依生辰推算本命特质\n' +
               '· 今日节律：结合生物节律看身心状态\n' +
               '· 宜忌建议：每条待办的宜做、忌做与时机\n' +
               '· 大师点评：一句玄学锦囊\n\n' +
               '🔮 小贴士：在"节律面板/生日录入"中补全出生时辰与出生地，批算会更精准（选填）。',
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
            infoAnimationData: animation.export()
          });
        }
      }
    });
  },

  clearDataAtMidnight() {
    const now = new Date();
    const millisTillMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0) - now;
    setTimeout(() => {
      this.setData({ 
        todos: ['', '', ''], 
        evaluationResult: '', 
        parsedTasks: [],
        showEvaluationResult: false 
      });
      wx.setStorageSync('todos', ['', '', '']);
      wx.setStorageSync('evaluationResult', '');
      this.clearDataAtMidnight(); 
    }, millisTillMidnight);
  },

  onTouchStart(e) {
    this.setData({ startY: e.touches[0].clientY });
  },
  onTouchMove(e) {
    const moveY = e.touches[0].clientY;
    const distance = moveY - this.data.startY;
    if (distance < 0) { 
      const animation = wx.createAnimation({
        duration: 0,
        timingFunction: 'linear',
      });
      animation.translateY(distance + this.data.currentTranslateY).step();
      this.setData({
        evaluationAnimationData: animation.export()
      });
    } else if (distance > 0) { 
      const animation = wx.createAnimation({
        duration: 0,
        timingFunction: 'linear',
      });
      animation.translateY(distance + this.data.currentTranslateY).step();
      this.setData({
        evaluationAnimationData: animation.export()
      });
    }
  },
  onTouchEnd(e) {
    const moveY = e.changedTouches[0].clientY;
    const distance = moveY - this.data.startY;
    const screenHeight = this.data.screenHeight;
    const animation = wx.createAnimation({
        duration: 300,
        timingFunction: 'ease-in-out',
    });

    if (distance > 50) { 
        animation.translateY(-screenHeight / 6).step();
        this.setData({
            evaluationAnimationData: animation.export(),
            currentTranslateY: -screenHeight / 6
        });
        
        wx.setStorageSync('evaluationViewState', 'minimized');
    } else if (distance < -50) { 
        animation.translateY(-screenHeight).step();
        this.setData({
            evaluationAnimationData: animation.export(),
            currentTranslateY: -screenHeight
        });
        
        wx.setStorageSync('evaluationViewState', 'fullscreen');
    }
  },

  
  onEvaluateButtonClick() {
    this.evaluateAI();
  },

  
  navigateToIndex5() {
    wx.reLaunch({
      url: '/pages/index5/index5'
    });
  },

  
  navigateBack() {
    wx.navigateBack({
      delta: 1
    });
  },
});
  