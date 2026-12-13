export default {
  name: "Blister Dropdown",
  description: "选中一行，胶囊会弹出药槽并飞进顶部，铝箔留下撕开的空槽。",
  poster: '/leibox/blister-dropdown.webp',
  status: 'new',
  since: '2026-12',
  props: [
    { name: 'options', type: 'object', description: '运行时选项，字段见 BlisterDropdownEngine.d.ts。' },
    { name: 'className', type: 'string', description: '附加在宿主节点的类名。' }
  ]
};
