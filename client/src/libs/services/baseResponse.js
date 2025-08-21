import { message } from 'antd';

const BaseResponse = {
  showMessage: (type, content, duration = 3) => {
    message[type]({
      content,
      duration,
    });
  },

  success: (content, duration) => {
    BaseResponse.showMessage('success', content, duration);
  },

  error: (content, duration) => {
    BaseResponse.showMessage('error', content, duration);
  },

  warning: (content, duration) => {
    BaseResponse.showMessage('warning', content, duration);
  },

  info: (content, duration) => {
    BaseResponse.showMessage('info', content, duration);
  },

  loading: (content, duration = 0) => {
    return message.loading(content, duration);
  },

  destroy: () => {
    message.destroy();
  },
};

export default BaseResponse;
