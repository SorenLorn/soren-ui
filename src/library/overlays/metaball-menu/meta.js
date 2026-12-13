export default {
  name: "Metaball Menu",
  description: "三个快捷操作从加号圆钮中分离，收起时融为一体。",
  poster: '/leibox/metaball-menu.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 MetaballMenuEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
