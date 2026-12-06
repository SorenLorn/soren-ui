import { Share2, Download, Wand2, Trash2 } from 'lucide-react';

import RadialButton from '../RadialButton';

/** 自定义入口：2 个普通按钮 + 2 个回调按钮，品牌色决定悬停填充与环带 */
export default function RadialButtonCustom() {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        height: 300,
        borderRadius: 14,
        background: 'radial-gradient(circle at 50% 40%, #f8f8f9 0%, #e9e9ea 55%, #dfdfe1 100%)'
      }}
    >
      <RadialButton
        defaultOpen
        offset={64}
        actions={[
          { label: '分享', icon: <Share2 size={26} />, color: '#7c5cff', onClick: () => {} },
          { label: '下载', icon: <Download size={26} />, color: '#12b886', onClick: () => {} },
          { label: '生成', icon: <Wand2 size={26} />, color: '#f08c00', onClick: () => {} },
          { label: '删除', icon: <Trash2 size={26} />, color: '#e03131', onClick: () => {} }
        ]}
      />
    </div>
  );
}
