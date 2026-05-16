/**
 * 网络请求封装
 * 通用工具模块，自动注入 JWT Authorization 头
 */
const app = getApp();

/**
 * 发起请求
 * 自动在请求头中注入 Authorization: Bearer <token>
 * 若服务端返回 401，自动清除登录状态并跳转登录页
 */
function request(options) {
  const token = app.globalData.token || '';
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header: Object.assign({
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      }, options.header || {}),
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // Token 失效，自动退出登录（登录/注册接口除外）
          if (options.url !== '/api/users/login' && options.url !== '/api/users/register') {
            _handleUnauthorized();
          }
          reject(res);
        } else {
          reject(res);
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

/**
 * 上传文件
 * @param {string} url - 接口路径，如 '/api/photos/'
 * @param {string} filePath - 本地文件路径
 * @param {object} formData - 附加表单数据
 * 自动在请求头中注入 Authorization: Bearer <token>
 */
function uploadFile(url, filePath, formData) {
  const token = app.globalData.token || '';
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: `${app.globalData.baseUrl}${url}`,
      filePath: filePath,
      name: 'file',
      formData: formData || {},
      header: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const data = JSON.parse(res.data);
          resolve(data);
        } else if (res.statusCode === 401) {
          _handleUnauthorized();
          reject(res);
        } else {
          reject(res);
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

/**
 * 处理 401 未授权：清除登录状态并跳转登录页
 */
function _handleUnauthorized() {
  wx.removeStorageSync('token');
  wx.removeStorageSync('username');
  wx.removeStorageSync('userId');
  app.globalData.token = '';
  app.globalData.username = '';
  app.globalData.isLoggedIn = false;
  wx.showToast({ title: '登录已过期，请重新登录', icon: 'none', duration: 1500 });
  setTimeout(() => {
    wx.reLaunch({ url: '/pages/login/login' });
  }, 1500);
}

module.exports = {
  request,
  uploadFile
};
