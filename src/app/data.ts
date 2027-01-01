export type Kind = 'World' | 'Space' | 'Game' | 'Model';
export interface Item { id: number; title: string; kind: Kind; by: string; tag: string; text: string; likes: number; days: number; img?: string }
export const creators = [
  { name: 'Ira Venn', craft: 'Environment artist', bio: 'Builds quiet places with enormous skies.' },
  { name: 'Kofi Sato', craft: 'Game maker', bio: 'Small games about speed, gravity and good cameras.' },
  { name: 'Noor Hale', craft: 'Character modeller', bio: 'Hard-surface relics and expressive creatures.' },
  { name: 'Teo Marin', craft: 'Spatial designer', bio: 'Galleries and rooms made for meeting people.' },
];
const rows: [string, Kind, number, string, string][] = [
  ['Ember Reach', 'World', 0, 'Fantasy', 'Autumn cliffs and old gates suspended above cloud.'],
  ['The Violet Stair', 'Space', 3, 'Sci-fi', 'A spiral hall lit from beneath the floor.'],
  ['Ridge Runners', 'Game', 1, 'Stylized', 'Drift a mountain pass before the light goes.'],
  ['Helix Sentinel', 'Model', 2, 'Sci-fi', 'A rig-ready guardian with a ceramic faceplate.'],
  ['Saltglass Bay', 'World', 0, 'Realism', 'Tidal flats, lighthouses and slow weather.'],
  ['Orbit Conservatory', 'Space', 3, 'Stylized', 'A domed garden for small gatherings.'],
  ['Low Gravity Club', 'Game', 1, 'Sci-fi', 'Arena tag where every jump goes long.'],
  ['Horned Relic', 'Model', 2, 'Fantasy', 'Weathered skull study with layered materials.'],
  ['Hollow Archive', 'World', 2, 'Dystopian', 'A buried library that still has power.'],
  ['Red Room Gallery', 'Space', 3, 'Realism', 'Vaulted exhibition hall with warm side light.'],
  ['Paper Kingdom', 'Game', 1, 'Fantasy', 'A folding-map puzzle adventure.'],
  ['Desk Clock 708', 'Model', 2, 'Realism', 'Product model with a working dial.'],
];
export const items: Item[] = rows.map(([title, kind, c, tag, text], id) => ({ id, title, kind, by: creators[c].name, tag, text, likes: 2400 - ((id * 617) % 2100), days: (id * 5) % 17 + 1 }));
