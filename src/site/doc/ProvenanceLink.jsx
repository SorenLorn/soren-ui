import { ArrowUpRight } from 'lucide-react';

/**
 * 组件溯源入口：贴在示例舞台右上角的小胶囊，指向组件来源页。
 *
 * 数据来自 registry 的 component.source（sources.js / meta.source），
 * 未配置来源的组件不会渲染任何东西，因此自有组件不受影响。
 *
 * 可访问性：
 * - 使用原生 <a>，键盘可聚焦、可回车打开；
 * - 可见文本已写明来源与是否二次开发，aria-label 再补全「新标签页」语义；
 * - 点击区域最小高度 26px（满足 WCAG 2.5.8 的 24px 目标尺寸）。
 */
export default function ProvenanceLink({ source, className = '' }) {
  if (!source?.url) return null;

  const name = source.name;
  const text = source.derived ? `${name} · 二次开发` : `源自 ${name}`;
  const summary = source.derived ? `基于 ${name} 二次开发的组件` : `来自 ${name} 的组件`;
  const hint = `${summary}${source.note ? `：${source.note}` : ''}，点击在新标签页查看来源页`;

  return (
    <a
      className={`provenance${className ? ` ${className}` : ''}`}
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={hint}
      aria-label={hint}
    >
      <span className="provenance__dot" aria-hidden="true" />
      <span className="provenance__text">{text}</span>
      <ArrowUpRight className="provenance__icon" size={11} aria-hidden="true" />
    </a>
  );
}
