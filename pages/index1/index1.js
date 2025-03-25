const lottie = require('lottie-miniprogram');
const animations = require('../../utils/animation'); // 确保此路径下animation.js存在且导出animationGirl

Page({
  lottieInstance: null, // 直接作为页面实例属性

  onLoad() {
    wx.setNavigationBarTitle({ title: '生物节律的AI次方' });
    this.initLottieAnimation();
  },

  initLottieAnimation() {
    wx.createSelectorQuery()
      .select('#lottie-canvas') // 确保WXML中存在id为lottie-canvas的<canvas>组件
      .node()
      .exec((res) => {
        if (!res[0] || !res[0].node) {
          console.error('找不到 canvas 节点');
          return;
        }

        const canvas = res[0].node;
        const context = canvas.getContext('2d');
        
        // 使用同步方法获取系统信息，简化代码
        const { pixelRatio } = wx.getSystemInfoSync();
        canvas.width = 300 * pixelRatio;
        canvas.height = 300 * pixelRatio;

        lottie.setup(canvas);

        this.lottieInstance = lottie.loadAnimation({
          animationData: animations.animationGirl, // 确保animation.js中导出了animationGirl对象
          loop: true,
          autoplay: true,
          rendererSettings: { context }
        });
      });
  },

  onUnload() {
    if (this.lottieInstance) {
      this.lottieInstance.destroy();
    }
  },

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
    wx.navigateTo({ url: '../index2/index2' });
  }
});