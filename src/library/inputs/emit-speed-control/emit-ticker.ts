/**
 * 出雾速度的打点音效（原生 Web Audio，无第三方依赖）。
 *
 * 用途：在烟雾本身已经浓到看不出速度时，用"打点频率"直接表达快慢。
 * - 速度越快：音高越高、单点越短、重复间隔越密
 * - 仅在用户操作面板时发声（浏览器要求手势后才能播放音频），不做自动播放
 */
export class EmitTicker {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private until = 0;
  private speed = 1;
  enabled = true;

  private ensureContext() {
    if (!this.ctx) {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      const master = ctx.createGain();
      master.gain.value = 0.055;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  /** 需在用户手势回调中调用一次，解锁音频上下文 */
  unlock() {
    if (!this.enabled) return;
    this.ensureContext();
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) this.stop();
  }

  setSpeed(speed: number) {
    this.speed = Math.min(2.5, Math.max(0.3, speed));
  }

  /** 单次打点 */
  tick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const master = this.master;
    if (!master) return;

    const now = ctx.currentTime;
    const speed = this.speed;
    const frequency = 360 + speed * 230;
    const length = 0.052 - speed * 0.008;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.55, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + length);

    osc.connect(env).connect(master);
    osc.start(now);
    osc.stop(now + length + 0.02);
  }

  /**
   * 连续打点一段时间：间隔由速度决定（620ms / speed），
   * 让"出雾快慢"变成可听的节奏，而不是一次性提示音。
   */
  strobe(speed: number, holdMs = 1400) {
    this.setSpeed(speed);
    if (!this.enabled) return;
    this.ensureContext();
    this.until = performance.now() + holdMs;

    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }

    const period = Math.max(90, Math.round(620 / this.speed));
    const loop = () => {
      this.tick();
      if (performance.now() >= this.until) {
        this.timer = null;
        return;
      }
      this.timer = window.setTimeout(loop, period);
    };
    loop();
  }

  stop() {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  dispose() {
    this.stop();
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.master = null;
  }
}
