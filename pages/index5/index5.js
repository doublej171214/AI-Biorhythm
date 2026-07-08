Page({
  data: {},

  navigateToLearning() {
    wx.reLaunch({
      url: '/pages/learning/learning'
    });
  },

  navigateToStats() {
    wx.navigateTo({
      url: '/pages/index6/index6'
    });
  },

  navigateToSettings() {
    
    wx.navigateTo({
      url: '/pages/index7/index7'
    });
  },

  navigateToNew() {
    wx.reLaunch({
      url: '/pages/new/new'  
    });
  },
  
  navigateToEvaluation() {
    wx.navigateTo({
      url: '/pages/index3/index3'  
    });
  },
  
  navigateToBiorhythm() {
    wx.navigateTo({
      url: '/pages/index2/index2'  
    });
  },
  
  navigateToIndex1() {
    wx.reLaunch({
      url: '/pages/index1/index1'  
    });
  },
  
  
  navigateBack() {
    wx.navigateBack({
      delta: 1  
    });
  },
  
  onLoad: function() {
    
    const pages = getCurrentPages();
    console.log('当前页面栈长度:', pages.length);
  },

  
  onShow() {
    
    const pages = getCurrentPages();
    console.log('当前页面栈长度:', pages.length);
    
    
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
      title: '生物节律的AI次方 · 功能一览',
      path: '/pages/index1/index1'
    };
  },

  onShareTimeline() {
    return { title: '生物节律的AI次方 · 功能一览' };
  }
}); 