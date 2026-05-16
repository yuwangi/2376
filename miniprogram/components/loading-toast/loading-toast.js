// Loading Toast 组件逻辑
Component({
  properties: {
    // 是否显示
    visible: {
      type: Boolean,
      value: false
    },
    // 类型: loading, success, error
    type: {
      type: String,
      value: 'loading'
    },
    // 提示消息
    message: {
      type: String,
      value: '加载中...'
    }
  }
});
