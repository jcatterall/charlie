/**
 * The neutral colours every theme starts from, in a light and a dim dark set with the same names.
 * `ink` and `muted` are for reading and meet 4.5:1 on `bg`, `surface` and `fill`; `subtle` is for rules only.
 */
export const lightNeutrals = {
  /** The page. */
  bg: '#F4F3EE',
  /** Cards and list groups. */
  surface: '#FFFFFF',
  /** Quiet controls: a secondary button, a segmented track, an icon button. */
  fill: '#E9E7DF',
  /** Hairlines and outlines. */
  line: '#DDDACF',
  ink: '#1E1A2E',
  muted: '#4E4963',
  /** Secondary text on a block of colour: darker than `muted` in light mode, so it still reads over the block's corner shape. */
  onBlockMuted: '#38344B',
  /** Decorative rules and quiet chevrons. Never text: it does not reach 4.5:1. */
  subtle: '#9793A6',
  /** The name shown inside an empty optional field. It is that field's only visible label, so it reads at 4.5:1 on a card. */
  placeholder: '#6E6A80',
  /** The edge of a control that is not chosen (a field, chip, option tile, radio ring, switch track): 3:1 against a card and the page. */
  outline: '#7A7689',
  /** The main button. */
  primary: '#1E1A2E',
  onPrimary: '#FFFFFF',
  /** A bar that floats over the page, such as a toast: dark on light; on dark a dim raised surface, never the cream of `primary`, which glares in a dark room. */
  bar: '#1E1A2E',
  onBar: '#FFFFFF',
  shadow: '#000000',
  /** The dimmed page behind a sheet. */
  scrim: '#00000059',
  /** Soft press feedback, such as an Android ripple. */
  press: '#1E1A2E14',
  /** The one accent: links, quiet buttons and "now" markers. An area colour never stands in for it. */
  accent: '#4B3FE4',
  ok: '#1B6E46',
  /** A confirming button: solid green in light mode, a tonal green in dark so several do not glare. */
  okButton: '#1B6E46',
  onOkButton: '#FFFFFF',
  warn: '#9A4F0A',
  danger: '#B42318',
};

export type Neutrals = { [K in keyof typeof lightNeutrals]: string };
export type NeutralName = keyof Neutrals;

/** Dim rather than black, so the screen does not glare in a dark room. */
export const darkNeutrals: Neutrals = {
  bg: '#15121F',
  surface: '#1F1B2C',
  fill: '#2C2740',
  line: '#3A3450',
  ink: '#F3EEE6',
  muted: '#B9B3CA',
  onBlockMuted: '#B9B3CA',
  subtle: '#77718A',
  placeholder: '#9690A8',
  outline: '#807A93',
  // A dimmer cream than `ink`: a full-width main button in full cream is the brightest thing on a night screen.
  primary: '#CFC8BA',
  onPrimary: '#15121F',
  bar: '#352F4D',
  onBar: '#F3EEE6',
  shadow: '#000000',
  scrim: '#00000099',
  press: '#F3EEE61F',
  accent: '#A99BFF',
  ok: '#86E0B4',
  okButton: '#1E4634',
  onOkButton: '#86E0B4',
  warn: '#F0A45D',
  danger: '#FF8A7A',
};

/**
 * `share` of the way from colour `a` to colour `b`, both "#RRGGBB". Use it for steps of one hue that must each stay visible.
 * On the web a colour may also be a CSS `var(...)`, whose value is not known here, so the browser is left to mix the two.
 */
export function mix(a: string, b: string, share: number): string {
  // Written as the fallback of a variable nobody sets, because react-native-web only lets a colour it cannot read through as `var(`.
  if (!a.startsWith('#') || !b.startsWith('#')) return `var(--charlie-mix, color-mix(in srgb, ${b} ${Math.round(share * 100)}%, ${a}))`;
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - share) + channel(b, i) * share).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}
