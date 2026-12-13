import { mix } from './painter.js';

// Each map has its own palette. Seasons shift vegetation colours.
export const BIOMES = {
  tidehaven: {
    grass: '#6aae4f', dark: '#4b8a3e', path: '#cdb07c', path2: '#b89a68', sand: '#ead49c', stone: '#b3aa9c',
    dirt: '#9a6a43', water: '#3d92c6', deep: '#2a6aa6', wood: '#a26f42', cliff: '#7f776c', ruin: '#aaa39a',
    leaf: '#4f9a3f', leaf2: '#3e8a4a', trunk: '#7a5134', flowers: ['#f6d55c', '#f293b0', '#fffbe8', '#e86a6a', '#9fc6ff'],
    roofs: ['#c2524a', '#4a78b8', '#d9873a', '#6a9a5a', '#8a5aa0'], bank: '#8c6a45'
  },
  woods: {
    grass: '#4c8c42', dark: '#36693a', path: '#aa855a', path2: '#94704a', sand: '#d6c08a', stone: '#8e9088',
    dirt: '#80573a', water: '#3c8e97', deep: '#28687a', wood: '#8a5a36', cliff: '#6c6a5f', ruin: '#8f9285',
    leaf: '#3d7f3a', leaf2: '#2f6e45', trunk: '#5e3e2a', flowers: ['#ffe68a', '#d8a8ff', '#ffffff', '#ff9a6a'],
    roofs: ['#7a5a3a', '#5a7a4a'], bank: '#6d4c33'
  },
  lake: {
    grass: '#5c9a78', dark: '#467c66', path: '#b8a98c', path2: '#a39478', sand: '#d9cda6', stone: '#9b97b2',
    dirt: '#7e6a5a', water: '#3e67ad', deep: '#2b4588', wood: '#8d6a4a', cliff: '#77738a', ruin: '#aaa6c4',
    leaf: '#4f8f6a', leaf2: '#5a9a5a', trunk: '#efe9dc', flowers: ['#b9a2e8', '#8fb8ff', '#ffffff', '#f2c4ff'],
    roofs: ['#5a5a9a'], bank: '#6e6070'
  },
  coast: {
    grass: '#8dc354', dark: '#6ca544', path: '#dcbd8c', path2: '#c8a878', sand: '#f3e3b2', stone: '#c2b6a2',
    dirt: '#a88458', water: '#2fb6c2', deep: '#1d87aa', wood: '#b68250', cliff: '#9a8a72', ruin: '#c9bfa8',
    leaf: '#5aa84a', leaf2: '#3f9a5a', trunk: '#9a7048', flowers: ['#ff7aa8', '#ffd24a', '#ff8a4a', '#ffffff'],
    roofs: ['#e0a040', '#3aa8a8', '#e06a5a'], bank: '#d2b47a'
  },
  highlands: {
    grass: '#7c9a6c', dark: '#5f7c58', path: '#a59a88', path2: '#8f8676', sand: '#c9bea4', stone: '#8f9196',
    dirt: '#756455', water: '#4a85aa', deep: '#305e87', wood: '#7a5a42', cliff: '#66646c', ruin: '#9a9aa4',
    leaf: '#3f6f52', leaf2: '#4a7a5a', trunk: '#5a4234', flowers: ['#c9d8ff', '#ffffff', '#e8b8d8', '#f0e08a'],
    roofs: ['#5a6070'], bank: '#6a5f58'
  },
  home: {
    grass: '#6aae4f', dark: '#4b8a3e', path: '#cdb07c', path2: '#b89a68', sand: '#ead49c', stone: '#b3aa9c',
    dirt: '#9a6a43', water: '#3d92c6', deep: '#2a6aa6', wood: '#b07a4a', cliff: '#7f776c', ruin: '#aaa39a',
    leaf: '#4f9a3f', leaf2: '#3e8a4a', trunk: '#7a5134', flowers: ['#f6d55c', '#f293b0'], roofs: ['#c2524a'],
    floor: '#b98352', wall: '#efdcb8', wall2: '#c99a6a', bank: '#8c6a45'
  }
};

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export function seasonal(base, season, kind = 'grass') {
  if (season === 0) return mix(base, kind === 'grass' ? '#93d65e' : '#7fd06a', 0.14);
  if (season === 1) return mix(base, '#3f9e36', 0.08);
  if (season === 2) return mix(base, kind === 'grass' ? '#b9943f' : '#d9822b', kind === 'grass' ? 0.5 : 0.7);
  return mix(base, '#e8eef4', kind === 'grass' ? 0.72 : 0.4);
}

export function biome(mapId, season) {
  const b = { ...(BIOMES[mapId] || BIOMES.tidehaven) };
  b.season = season;
  b.grassS = seasonal(b.grass, season);
  b.darkS = seasonal(b.dark, season);
  b.leafS = seasonal(b.leaf, season, 'leaf');
  b.leaf2S = seasonal(b.leaf2, season, 'leaf');
  if (season === 2) b.autumnLeaves = ['#d9822b', '#c4512e', '#e3b23c', '#b8643a'];
  return b;
}
