import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * 路由级 / 示例级错误边界。
 * 动态 chunk 失败、组件初始化异常时给出可重试的 UI，而不是整页白屏或空白舞台。
 */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  handleRetry = () => {
    this.props.onRetry?.();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    const compact = this.props.variant === 'compact';

    return (
      <div className={`error-fallback${compact ? ' error-fallback--compact' : ''}`} role="alert">
        <AlertTriangle size={compact ? 15 : 20} />
        <div className="error-fallback-text">
          <strong>{compact ? '演示加载失败' : '页面加载失败'}</strong>
          <p>可能是网络波动或资源版本变化，请重试。</p>
        </div>
        <div className="error-fallback-actions">
          <button type="button" className="sp-ghost" onClick={this.handleRetry}>
            重试
          </button>
          <button type="button" className="sp-ghost" onClick={() => window.location.reload()}>
            刷新页面
          </button>
        </div>
      </div>
    );
  }
}
