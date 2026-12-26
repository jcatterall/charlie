/**
 * Ready-made area colours. Each swatch is a soft block colour and a strong mark colour of the same hue, in light and dark.
 * They are already checked: ink and muted text reach 4.5:1 on every block, and each mark reaches 3:1 on its block.
 * Give an area one with `{ shape: 'drop', ...swatches.milk }`, or write your own pair and let `checkThemeContrast` test it.
 */
export type AreaColours = {
  /** The soft fill of the area's cards. */
  block: string;
  /** A strong tone of the same hue, for the area's shape drawn on its block. */
  mark: string;
  /** A paler block, for a guess or a suggestion rather than a fact. Worked out from `block` when left out. */
  soft?: string;
  /** The large shape in a block's corner. Worked out from the block when left out. */
  shape?: string;
};

export type Swatch = { light: AreaColours; dark: AreaColours };

export const swatches = {
  milk: { light: { block: '#A9C4FF', mark: '#2550D8' }, dark: { block: '#22306A', mark: '#8FB0FF' } },
  lilac: { light: { block: '#CBBBFF', mark: '#5632CF', soft: '#E7E0FF' }, dark: { block: '#33267A', mark: '#BBA8FF', soft: '#251F45' } },
  marmalade: { light: { block: '#FFCD7A', mark: '#A85A05' }, dark: { block: '#4D3410', mark: '#FFC46B' } },
  rhubarb: { light: { block: '#FFB3CF', mark: '#B02A63' }, dark: { block: '#57233C', mark: '#FF9CC4' } },
  pea: { light: { block: '#9FE0B4', mark: '#1B6E46' }, dark: { block: '#1D4A30', mark: '#86E0B4' } },
  coral: { light: { block: '#FFB8A6', mark: '#B4441C' }, dark: { block: '#57291D', mark: '#FFA78C' } },
  mint: { light: { block: '#A5DCCB', mark: '#0F6B5A' }, dark: { block: '#17463C', mark: '#7FD9C3' } },
  apricot: { light: { block: '#FFC9B0', mark: '#B4441C' }, dark: { block: '#5A2A18', mark: '#FFB89A' } },
  butter: { light: { block: '#FFE27A', mark: '#8A6500' }, dark: { block: '#4A3D10', mark: '#FFE27A' } },
  heather: { light: { block: '#DCD3FF', mark: '#5632CF' }, dark: { block: '#2E2760', mark: '#BBA8FF' } },
  sky: { light: { block: '#A8E4F0', mark: '#0E6F80' }, dark: { block: '#154A55', mark: '#8FDDEB' } },
  lime: { light: { block: '#D3EB8F', mark: '#4F6B12' }, dark: { block: '#33461A', mark: '#C7E583' } },
  sand: { light: { block: '#EAD7B7', mark: '#7A5524' }, dark: { block: '#4A3A22', mark: '#E8C996' } },
  slate: { light: { block: '#CBD5E6', mark: '#3B4F70' }, dark: { block: '#2A3448', mark: '#B5C4DE' } },
  orchid: { light: { block: '#ECBDF3', mark: '#8A2E9A' }, dark: { block: '#4A2552', mark: '#E3A6EE' } },
  rose: { light: { block: '#FFC4C4', mark: '#A3302F' }, dark: { block: '#5A2426', mark: '#FFA8A8' } },
  cloudy: { light: { block: '#E2E0EA', mark: '#4E4963' }, dark: { block: '#2E2B38', mark: '#CFCADB' } },
  sage: { light: { block: '#C9D8B6', mark: '#4B6331' }, dark: { block: '#2C3A22', mark: '#C3DB9F' } },
  honey: { light: { block: '#FAD7AE', mark: '#B35A00' }, dark: { block: '#4D3413', mark: '#FFA94D' } },
  berry: { light: { block: '#F8CADB', mark: '#B3246F' }, dark: { block: '#52203A', mark: '#FF8FC0' } },
  teal: { light: { block: '#BEE8DB', mark: '#0B7A55' }, dark: { block: '#1B4539', mark: '#5FE0B0' } },
} as const satisfies Record<string, Swatch>;

export type SwatchName = keyof typeof swatches;
