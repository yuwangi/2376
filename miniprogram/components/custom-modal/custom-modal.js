// 自定义弹窗组件逻辑
Component({
  properties: {
    // 是否显示
    visible: {
      type: Boolean,
      value: false
    },
    // 标题
    title: {
      type: String,
      value: '提示'
    },
    // 消息内容
    message: {
      type: String,
      value: ''
    },
    // 是否显示取消按钮
    showCancel: {
      type: Boolean,
      value: true
    },
    // 确认按钮文字
    confirmText: {
      type: String,
      value: '确定'
    },
    // 取消按钮文字
    cancelText: {
      type: String,
      value: '取消'
    }
  },

  methods: {
    // 阻止遮罩层滚动穿透
    preventTouchMove() {
      return false;
    },

    // 阻止事件冒泡
    stopPropagation() {},

    // 点击遮罩层
    onMaskTap() {
      // 可选：点击遮罩层关闭
      // this.triggerEvent('cancel');
    },

    // 点击取消
    onCancel() {
      this.triggerEvent('cancel');
    },

    // 点击确认
    onConfirm() {
      this.triggerEvent('confirm');
    }
  }
});
