
App({
  onLaunch() {
    
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    
    wx.login({
      success: res => {
        
      }
    })
  },
  globalData: {
    userInfo: null,
    physical: 0,
    emotional: 0,
    intellectual: 0,
    spirit: 0,
    aesthetics: 0,
    average: 0
  }
})
