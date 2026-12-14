// why: Lamb's `size` tokens (tokens.json); only the ones a component reads.
export const size = {
  drawer: 1000,
  drawerTablet: 620,
  sidebar: 240,
  sidebarCollapsed: 64,
  contentMax: 1440,
  // why: Figma Início skeletons (796:40798, 796:40934) keep a fixed height.
  taskCardHero: 138,
  taskCardSupport: 186
} as const
