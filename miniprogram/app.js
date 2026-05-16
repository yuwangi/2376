// app.js
App({
  onLaunch() {
    console.log('照片墙小程序启动');
    // 读取已存储的 token 和用户信息
    const token = wx.getStorageSync('token');
    const username = wx.getStorageSync('username');
    const userId = wx.getStorageSync('userId');

    this.globalData.token = token || '';
    this.globalData.username = username || '';
    this.globalData.userId = userId || null;
    this.globalData.isLoggedIn = !!token;
  },

  /**
   * 退出登录
   */
  logout() {
    wx.removeStorageSync('token');
    wx.removeStorageSync('username');
    wx.removeStorageSync('userId');
    this.globalData.token = '';
    this.globalData.username = '';
    this.globalData.userId = null;
    this.globalData.isLoggedIn = false;
    wx.reLaunch({ url: '/pages/login/login' });
  },

  globalData: {
    // 后端API地址 - 根据实际情况修改
    // 真机测试时需要改为局域网IP，如 http://192.168.1.100:8376
    baseUrl: 'http://localhost:8376',
    token: '',
    username: '',
    userId: null,
    isLoggedIn: false
  }
})
