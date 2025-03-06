Page({
  showPrivacyPolicy() {
    wx.showModal({
      title: '隐私政策',
      content: '这里是隐私政策的内容。',
      showCancel: false,
      confirmText: '确定',
      confirmColor: '#07C160'
    });
  },
  continue() {
    wx.navigateTo({
      url: '../index2/index2'
    });
  }
});