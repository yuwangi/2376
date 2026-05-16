// 上传照片页面逻辑
const { uploadFile } = require('../../utils/request.js');
const app = getApp();

Page({
  data: {
    imagePath: '',
    title: '',
    description: '',
    errors: {},
    loadingVisible: false,
    loadingType: 'loading',
    loadingMessage: '上传中...',
    showSuccessModal: false
  },

  onLoad() {
    // 未登录则跳转登录页
    if (!app.globalData.isLoggedIn) {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  /**
   * 选择图片
   */
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          imagePath: res.tempFilePaths[0],
          'errors.image': ''
        });
      }
    });
  },

  /**
   * 标题输入
   */
  onTitleInput(e) {
    this.setData({
      title: e.detail.value,
      'errors.title': ''
    });
  },

  /**
   * 描述输入
   */
  onDescriptionInput(e) {
    this.setData({
      description: e.detail.value
    });
  },

  /**
   * 表单验证
   */
  validateForm() {
    const errors = {};
    let isValid = true;

    // 验证图片
    if (!this.data.imagePath) {
      errors.image = '请选择照片';
      isValid = false;
    }

    // 验证标题
    if (!this.data.title || !this.data.title.trim()) {
      errors.title = '请输入照片标题';
      isValid = false;
    } else if (this.data.title.trim().length > 100) {
      errors.title = '标题不能超过100字';
      isValid = false;
    }

    this.setData({ errors });
    return isValid;
  },

  /**
   * 提交上传
   */
  async submitUpload() {
    // 验证表单
    if (!this.validateForm()) {
      return;
    }

    // 显示加载提示
    const toast = this.selectComponent('#loadingToast');
    if (toast) {
      toast.setData({
        visible: true,
        type: 'loading',
        message: '上传中...'
      });
    }

    try {
      // 上传文件
      await uploadFile('/api/photos/', this.data.imagePath, {
        title: this.data.title.trim(),
        description: this.data.description.trim()
      });

      // 显示成功提示
      if (toast) {
        toast.setData({
          type: 'success',
          message: '上传成功'
        });
      }

      // 延迟显示成功弹窗
      setTimeout(() => {
        if (toast) {
          toast.setData({ visible: false });
        }
        this.setData({
          showSuccessModal: true
        });
      }, 1500);

    } catch (error) {
      // 显示失败提示
      if (toast) {
        toast.setData({
          type: 'error',
          message: '上传失败，请重试'
        });
      }

      setTimeout(() => {
        if (toast) {
          toast.setData({ visible: false });
        }
      }, 1500);

      console.error('上传失败:', error);
    }
  },

  /**
   * 返回主页
   */
  backToHome() {
    wx.navigateBack();
  }
});
