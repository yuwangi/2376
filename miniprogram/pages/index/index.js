// 照片墙主页逻辑
const { request } = require('../../utils/request.js');
const app = getApp();

Page({
  data: {
    photos: [],
    loading: false,
    baseUrl: '',
    username: '',
    showDeleteModal: false,
    deletePhotoId: null,
    deletePhotoTitle: ''
  },

  onLoad() {
    // 未登录跳转到登录页
    if (!app.globalData.isLoggedIn) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.setData({
      baseUrl: app.globalData.baseUrl,
      username: app.globalData.username
    });
    this.loadPhotos();
  },

  onShow() {
    // 从上传页返回时刷新列表
    this.loadPhotos();
  },

  onPullDownRefresh() {
    this.loadPhotos().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 加载照片列表
   */
  async loadPhotos() {
    this.setData({ loading: true });
    
    try {
      const photos = await request({
        url: '/api/photos/',
        method: 'GET'
      });
      
      // 格式化上传时间
      const formattedPhotos = photos.map(photo => ({
        ...photo,
        upload_time_display: this.formatTime(photo.upload_time)
      }));
      
      this.setData({
        photos: formattedPhotos,
        loading: false
      });
    } catch (error) {
      this.setData({ loading: false });
      this.showToast('加载失败', 'error');
      console.error('加载照片失败:', error);
    }
  },

  /**
   * 格式化时间
   */
  formatTime(timeStr) {
    if (!timeStr) return '';
    
    try {
      // 后端返回格式: 2026-03-16 14:03:57
      // 小程序 Date.parse 在某些安卓机型上对 '-' 兼容性较差，替换为 '/'
      const date = new Date(timeStr.replace(/-/g, '/'));
      const now = new Date();
      
      const diff = now - date;
      const minute = 60 * 1000;
      const hour = 60 * minute;
      const day = 24 * hour;
      
      if (diff < minute) return '刚刚';
      if (diff < hour) return Math.floor(diff / minute) + '分钟前';
      if (diff < day) {
        if (now.getDate() === date.getDate()) {
          return `今天 ${this.padZero(date.getHours())}:${this.padZero(date.getMinutes())}`;
        }
        return '昨天';
      }
      
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const dayOfMonth = date.getDate();
      
      if (year === now.getFullYear()) {
        return `${month}月${dayOfMonth}日 ${this.padZero(date.getHours())}:${this.padZero(date.getMinutes())}`;
      }
      
      return `${year}年${month}月${dayOfMonth}日`;
    } catch (err) {
      return timeStr;
    }
  },

  /**
   * 补零
   */
  padZero(num) {
    return num < 10 ? '0' + num : num;
  },

  /**
   * 跳转到上传页面
   */
  goToUpload() {
    wx.navigateTo({
      url: '/pages/upload/upload'
    });
  },

  /**
   * 预览照片
   */
  previewPhoto(e) {
    const index = e.currentTarget.dataset.index;
    const urls = this.data.photos.map(photo => this.data.baseUrl + photo.file_path);
    
    wx.previewImage({
      current: urls[index],
      urls: urls
    });
  },

  /**
   * 确认删除
   */
  confirmDelete(e) {
    const { id, title } = e.currentTarget.dataset;
    this.setData({
      showDeleteModal: true,
      deletePhotoId: id,
      deletePhotoTitle: title
    });
  },

  /**
   * 取消删除
   */
  cancelDelete() {
    this.setData({
      showDeleteModal: false,
      deletePhotoId: null,
      deletePhotoTitle: ''
    });
  },

  /**
   * 删除照片
   */
  async deletePhoto() {
    this.setData({ showDeleteModal: false });
    this.setData({ loading: true });

    try {
      await request({
        url: `/api/photos/${this.data.deletePhotoId}`,
        method: 'DELETE'
      });

      this.showToast('删除成功', 'success');
      
      // 延迟刷新列表
      setTimeout(() => {
        this.loadPhotos();
      }, 1000);

    } catch (error) {
      this.setData({ loading: false });
      this.showToast('删除失败', 'error');
      console.error('删除照片失败:', error);
    }
  },

  /**
   * 退出登录
   */
  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout();
        }
      }
    });
  },

  /**
   * 显示提示
   */
  showToast(message, type = 'success') {
    const toast = this.selectComponent('#loadingToast');
    if (toast) {
      toast.setData({
        visible: true,
        type: type,
        message: message
      });
    }

    setTimeout(() => {
      if (toast) {
        toast.setData({
          visible: false
        });
      }
    }, 2000);
  }
});
