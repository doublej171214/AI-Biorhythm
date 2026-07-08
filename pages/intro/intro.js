
Page({
  data: {
    currentPage: 0,
    pages: [
      {
        title: "数据可视",
        content: "查看今日状态，让\"生物节律\"一目了然",
        imagePath: "/images/Biorhythm Curve.png"
      },
      {
        title: "智能决策",
        content: "根据生物节律为你做科学决策",
        imagePath: "/images/AIfenxi.png"
      },
      {
        title: "面板对比",
        content: "对比你和别人的生物节律，帮助你更好地合作和竞争",
        imagePath: "/images/Biorhythm Dashboard.png"
      },
      {
        title: "人生能量曲线",
        content: "五行特质、人生能量曲线、每周状态，读懂你的成长节奏",
        imagePath: "/images/mingpan.png"
      }
    ]
  },

  
  onLoad(options) {
    
  },

  
  onShow() {
    
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160'
    });
    
    
    wx.setNavigationBarTitle({
      title: ''
    });
  },

  onShareAppMessage() {
    return {
      title: '生物节律的AI次方 · 遇见更好的自己',
      path: '/pages/index1/index1'
    };
  },

  onShareTimeline() {
    return { title: '生物节律的AI次方 · 遇见更好的自己' };
  },


  onSwiperChange(e) {
    this.setData({
      currentPage: e.detail.current
    });
  },

  
  goToPage(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentPage: index
    });
  },

  
  nextPage() {
    const { currentPage, pages } = this.data;
    
    if (currentPage < pages.length - 1) {
      this.setData({
        currentPage: currentPage + 1
      });
    } else {
      this.completeIntro();
    }
  },

  
  skipIntro() {
    
    console.log('跳过功能已被禁用');
    return;
  },

  
  completeIntro() {
    
    wx.setStorageSync('hasShownIntro', true);
    
    
    wx.navigateTo({
      url: '../index4/index4'
    });
  }
}); 