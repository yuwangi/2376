// 登录/注册页面
const { request } = require('../../utils/request.js');
const app = getApp();

Page({
  data: {
    mode: 'login',        // 'login' | 'register'
    username: '',
    password: '',
    confirmPassword: '',
    errors: {},
    loading: false
  },

  onLoad() {
    // 已登录直接跳转首页
    if (app.globalData.isLoggedIn) {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },

  /**
   * 切换登录/注册模式
   */
  switchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ mode, errors: {}, username: '', password: '', confirmPassword: '' });
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value, 'errors.username': '' });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value, 'errors.password': '' });
  },

  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value, 'errors.confirmPassword': '' });
  },

  /**
   * 表单验证
   */
  validate() {
    const { mode, username, password, confirmPassword } = this.data;
    const errors = {};

    if (!username || username.trim().length < 2) {
      errors.username = '用户名至少2个字符';
    }
    if (!password || password.length < 6) {
      errors.password = '密码至少6位';
    }
    if (mode === 'register' && password !== confirmPassword) {
      errors.confirmPassword = '两次密码不一致';
    }

    this.setData({ errors });
    return Object.keys(errors).length === 0;
  },

  /**
   * 登录
   */
  async handleLogin() {
    if (!this.validate()) return;
    this.setData({ loading: true });

    try {
      const res = await request({
        url: '/api/users/login',
        method: 'POST',
        data: {
          username: this.data.username.trim(),
          password: this.data.password
        }
      });

      this._saveAuth(res);
    } catch (err) {
      const msg = err.data?.detail || '登录失败，请检查用户名和密码';
      this.setData({ 'errors.password': msg });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 注册
   */
  async handleRegister() {
    if (!this.validate()) return;
    this.setData({ loading: true });

    try {
      const res = await request({
        url: '/api/users/register',
        method: 'POST',
        data: {
          username: this.data.username.trim(),
          password: this.data.password
        }
      });

      this._saveAuth(res);
    } catch (err) {
      const msg = err.data?.detail || '注册失败，请稍后重试';
      this.setData({ 'errors.username': msg });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 保存认证信息并跳转首页
   */
  _saveAuth(res) {
    wx.setStorageSync('token', res.access_token);
    wx.setStorageSync('username', res.username);
    wx.setStorageSync('userId', res.user_id);
    app.globalData.token = res.access_token;
    app.globalData.username = res.username;
    app.globalData.userId = res.user_id;
    app.globalData.isLoggedIn = true;

    wx.showToast({ title: '登录成功', icon: 'success', duration: 800 });
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/index/index' });
    }, 800);
  },

  /**
   * 提交（根据当前模式）
   */
  handleSubmit() {
    if (this.data.mode === 'login') {
      this.handleLogin();
    } else {
      this.handleRegister();
    }
  }
});
