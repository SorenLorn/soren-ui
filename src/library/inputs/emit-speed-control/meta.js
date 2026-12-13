export default {
  name: 'Emit Speed Control',
  description: '出雾速度面板：4 档预设 + 连续滑杆，读数、节奏脉冲与打点音效三重反馈，用于驱动 Smoke Field。',
  poster: '/posters/emit-speed-control.webp',
  icon: 'SlidersHorizontal',
  status: 'stable',
  since: '2026-11',
  related: ['backgrounds/smoke-field', 'inputs/text-input'],
  notes: [
    {
      title: '三处可调入口',
      text: '顶部 4 个档位按钮（缓 0.5 / 常 1 / 急 1.8 / 极 2.5）一键跳到常用值；下方滑杆在 0.3 ~ 2.5 之间以 0.05 步进连续调节；两者都调用同一个 onChange，是受控组件。'
    },
    {
      title: '可感知反馈',
      text: '每次改动会同步更新「出雾量 / 秒」读数、右下角脉冲点的闪烁频率、流动箭头速度，并在音效开启时由 Web Audio 打出一声提示音（音高与间隔随速度变化）；音效必须先由用户手势解锁，因此只在点按或拖动时发声。'
    },
    {
      title: '与 Smoke Field 的关系',
      text: '组件不直接依赖 Smoke Field，倍数与「出雾量 / 秒」的换算是通过 outputPerSecond 传入的（默认 28 × 0.122 ≈ 3.42，与 Smoke Field 的喷口配置一致）。把 value 接到 Smoke Field 的 emitSpeed 即形成闭环。'
    }
  ],
  props: [
    { name: 'value', type: 'number', required: true, description: '当前倍率，建议区间 0.3 ~ 2.5' },
    { name: 'onChange', type: '(value: number) => void', required: true, description: '倍率变化回调，档位与滑杆共用' },
    { name: 'outputPerSecond', type: 'number', default: '3.42', description: '每秒送烟量基准，用于把倍率换算成出雾量读数' }
  ]
};
