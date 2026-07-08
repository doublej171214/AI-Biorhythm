const lottie = require('lottie-miniprogram');
const animations = require('../../utils/animation'); 

Page({
  lottieInstance: null, 

  onLoad() {
    wx.setNavigationBarTitle({ title: '' });
    this.initLottieAnimation();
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

  onShow() {
    
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#07C160'
    });
    
    
    wx.setNavigationBarTitle({
      title: ''
    });
  },

  initLottieAnimation() {
    wx.createSelectorQuery()
      .select('#lottie-canvas') 
      .node()
      .exec((res) => {
        if (!res[0] || !res[0].node) {
          console.error('找不到 canvas 节点');
          return;
        }

        const canvas = res[0].node;
        const context = canvas.getContext('2d');
        
        
        const { pixelRatio } = wx.getSystemInfoSync();
        canvas.width = 300 * pixelRatio;
        canvas.height = 300 * pixelRatio;

        lottie.setup(canvas);

        this.lottieInstance = lottie.loadAnimation({
          animationData: animations.animationGirl, 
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
      content: '本隐私政策帮助您了解以下内容：\n\n' +
               '一、我们如何收集和使用您的个人信息\n' +
               '1.1 为实现小程序基础功能，我们需要收集：\n' +
               '（1）您主动填写的姓名、出生日期等个人信息；\n' +
               '（2）基于上述信息生成的生物节律数据。\n\n' +
               '1.2 存储与使用规则：\n' +
               '（1）所有数据均采用本地存储方式；\n' +
               '（2）未经您的同意，我们不会主动上传或共享您的信息。\n\n' +
               '二、我们如何保护您的个人信息\n' +
               '2.1 数据安全技术措施\n' +
               '（1）数据仅限本地存储，避免网络传输风险；\n' +
               '（2）采用微信小程序安全框架提供的数据加密机制。\n\n' +
               '2.2 您的数据控制权\n' +
               '（1）您可以随时查看、修改或删除您的个人信息；\n' +
               '（2）您可以通过清除本地数据来移除所有信息。\n\n' +
               '三、您的权利\n' +
               '3.1 您可以通过以下方式管理您的信息：\n' +
               '（1）访问、更正、删除您的个人信息；\n' +
               '（2）撤回您的授权同意；\n' +
               '（3）注销您的小程序数据。\n\n' +
               '四、本隐私政策的更新\n' +
               '我们可能适时修订本隐私政策，如该等变更会导致您在本隐私政策下权利的实质减损，我们将在变更生效前通过小程序向您展示。\n\n' +
               '五、联系我们\n' +
               '如您对本隐私政策或个人信息保护有任何问题，可通过小程序反馈功能与我们联系。',
      showCancel: false,
      confirmText: '我知道了',
      confirmColor: '#07C160'
    });
  },

  continue() {
    
    const storedBirthdate = wx.getStorageSync('birthdate');
    
    const hasShownIntro = wx.getStorageSync('hasShownIntro');

    if (storedBirthdate) {
      
      wx.navigateTo({
        url: '../index2/index2'
      });
    } else if (hasShownIntro) {
      
      wx.navigateTo({
        url: '../index4/index4'
      });
    } else {
      
      wx.navigateTo({
        url: '../intro/intro'
      });
    }
  }
});