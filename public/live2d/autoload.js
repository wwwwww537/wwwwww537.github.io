/*!
 * Live2D Widget
 * https://github.com/stevenjoezhang/live2d-widget
 */
import './waifu-tips.js';

export default function initialize() {
  localStorage.removeItem('waifu-display');
  window.initWidget({
    waifuPath: '/live2d/waifu-tips.json',
    cubism2Path: '/live2d/live2d.min.js',
    cubism5Path: 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js',
    tools: ['hitokoto', 'asteroids', 'switch-model', 'switch-texture', 'quit'],
    logLevel: 'warn',
    drag: false,
  });
}
