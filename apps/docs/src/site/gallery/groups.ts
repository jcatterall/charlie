import { JOBS, type Look } from '../nav';

/**
 * `w` and `h` are columns of twelve and rows; `t` is columns of six on a tablet and `p` of two on a phone, each worked out from `w`
 * unless given. `ground` is what the picture stands on, and `low` lets it run off the tile's foot. `max` is its widest, in pixels, and
 * `zoom` draws a small component larger than life.
 */
export type Spot = { name: string; w: number; h?: 2; t?: number; p?: 1 | 2; ground?: 'soft' | 'plain' | 'deep'; low?: true; max?: number; zoom?: number };
export type Group = Look & { id: keyof typeof JOBS; title: string; words: string; w: number; t?: number; spots: Spot[] };

export const groups: Group[] = [
  { id: 'do', title: 'Do something', words: 'action press tap', ...JOBS.do, w: 6, t: 6, spots: [
    { name: 'Button', w: 6, max: 380, zoom: 1.12 },
    { name: 'IconButton', w: 3, ground: 'soft', zoom: 1.35 }, { name: 'Icon', w: 3, max: 190, zoom: 1.2 }, { name: 'Chevron', w: 3, ground: 'soft' }, { name: 'BackButton', w: 3, max: 120, zoom: 1.35 },
    { name: 'MenuTile', w: 4, max: 320 }, { name: 'MoreButton', w: 4, ground: 'soft', max: 320 }, { name: 'ActionSheet', w: 4, h: 2, t: 6, ground: 'deep', low: true },
    { name: 'Pager', w: 8, ground: 'soft', max: 420, zoom: 1.2 },
  ] },
  { id: 'choose', title: 'Choose', words: 'pick select', ...JOBS.choose, w: 5, spots: [
    { name: 'WeekStrip', w: 7, max: 480, zoom: 1.2 },
    { name: 'Chip', w: 3, p: 2, ground: 'soft', zoom: 1.35 }, { name: 'Segmented', w: 5, max: 360, zoom: 1.15 }, { name: 'ChoiceSheet', w: 4, h: 2, ground: 'deep', low: true },
    { name: 'SwitchRow', w: 4, max: 320 }, { name: 'Tile', w: 4, ground: 'soft', max: 280 },
    { name: 'ChipGroup', w: 4, ground: 'soft', max: 280 }, { name: 'ChoiceList', w: 4, max: 320 }, { name: 'SettingRow', w: 4, ground: 'soft', max: 320 },
  ] },
  { id: 'fill', title: 'Fill it in', words: 'type form enter input', ...JOBS.fill, w: 6, t: 6, spots: [
    { name: 'Stepper', w: 6, max: 400 },
    { name: 'TextField', w: 4, max: 320 }, { name: 'NoteEditorView', w: 4, h: 2, ground: 'deep', low: true }, { name: 'SearchField', w: 4, ground: 'soft', max: 320 },
    { name: 'AutoSaveField', w: 4, ground: 'soft', max: 320 }, { name: 'StepButton', w: 4, zoom: 1.4 },
    { name: 'StepperRow', w: 6, max: 400, zoom: 1.1 }, { name: 'FormError', w: 6, ground: 'soft', max: 360, zoom: 1.1 },
  ] },
  { id: 'list', title: 'List things', words: 'show rows', ...JOBS.list, w: 8, t: 6, spots: [
    { name: 'Timeline', w: 4, h: 2, low: true, max: 340, zoom: 1.12 }, { name: 'ListGroup', w: 4, max: 320, low: true }, { name: 'PhotoTile', w: 4, ground: 'soft', max: 250, low: true },
    { name: 'GroupRow', w: 4, ground: 'soft', max: 330 }, { name: 'ListRow', w: 4, max: 320 }, { name: 'Disclosure', w: 4, ground: 'soft', max: 320 },
    { name: 'PhotoGrid', w: 4, h: 2, low: true, max: 330 }, { name: 'NoteRow', w: 5, ground: 'soft', max: 380, zoom: 1.1 }, { name: 'Avatar', w: 3, zoom: 1.2 },
    { name: 'AvatarStack', w: 3, zoom: 1.1 }, { name: 'PeopleCard', w: 5, ground: 'soft', max: 340 }, { name: 'CanList', w: 4, max: 320 }, { name: 'StepList', w: 5, t: 3, ground: 'soft', max: 280 },
    { name: 'TimelineItem', w: 6, ground: 'soft', max: 380, zoom: 1.2 }, { name: 'TimelineNow', w: 6, max: 380, zoom: 1.2 },
  ] },
  { id: 'glance', title: 'See at a glance', words: 'show look dashboard', ...JOBS.glance, w: 5, spots: [
    { name: 'Block', w: 4, max: 280 }, { name: 'Mark', w: 3, ground: 'soft', zoom: 1.35 },
    { name: 'BlockGrid', w: 5, h: 2, ground: 'soft', max: 420, zoom: 1.1 }, { name: 'MarkBadge', w: 3, zoom: 1.2 }, { name: 'BlockTitle', w: 4, ground: 'soft', max: 300 },
    { name: 'BlockCard', w: 7, max: 430, zoom: 1.15 },
    { name: 'Tag', w: 4, t: 6, zoom: 1.6 }, { name: 'EditBar', w: 8, ground: 'soft', max: 440, zoom: 1.05 },
  ] },
  { id: 'figures', title: 'Show figures', words: 'chart number data', ...JOBS.figures, w: 5, spots: [
    { name: 'BarChart', w: 7, h: 2, max: 600 }, { name: 'FigureCard', w: 5, ground: 'soft', max: 340, zoom: 1.15 },
    { name: 'Fact', w: 3, p: 2, max: 200, zoom: 1.25 }, { name: 'Meter', w: 4, ground: 'soft', max: 320, zoom: 1.1 }, { name: 'MiniBars', w: 5, max: 340, zoom: 1.15 },
    { name: 'SplitBar', w: 6, ground: 'soft', max: 400, zoom: 1.05 }, { name: 'RangeBar', w: 6, max: 420, zoom: 1.15 },
    { name: 'FactRow', w: 6, max: 400, zoom: 1.2 }, { name: 'ChartLegend', w: 6, ground: 'soft', max: 400, zoom: 1.15 },
  ] },
  { id: 'tell', title: 'Tell people', words: 'say feedback message', ...JOBS.tell, w: 6, t: 6, spots: [
    { name: 'useToast', w: 6, max: 400, zoom: 1.1 },
    { name: 'EmptyState', w: 4, h: 2, ground: 'soft', max: 360 }, { name: 'Notice', w: 5, max: 380 }, { name: 'Spinner', w: 3, ground: 'soft', zoom: 1.2 },
    { name: 'Skeleton', w: 3 }, { name: 'WarningBanner', w: 5, ground: 'soft', max: 340, zoom: 1.15 },
    { name: 'IconLine', w: 4, ground: 'soft', max: 220, zoom: 1.2 }, { name: 'Hint', w: 4, max: 240, zoom: 1.15 }, { name: 'ToastBar', w: 4, t: 6, ground: 'soft', max: 300 },
  ] },
  { id: 'lay', title: 'Lay it out', words: 'layout page structure', ...JOBS.lay, w: 5, spots: [
    { name: 'Screen', w: 4, h: 2, ground: 'deep', low: true }, { name: 'Card', w: 3, ground: 'soft', max: 230, zoom: 1.05 },
    { name: 'Header', w: 5, max: 360, zoom: 1.15 }, { name: 'Divider', w: 3, ground: 'soft', max: 200, zoom: 1.2 },
    { name: 'SheetHeader', w: 6, ground: 'soft', max: 400, zoom: 1.1 }, { name: 'Section', w: 6, max: 400, zoom: 1.08 },
    { name: 'Text', w: 3 }, { name: 'Stack', w: 3, ground: 'soft', max: 170 }, { name: 'Row', w: 3 }, { name: 'Grow', w: 3, ground: 'soft', max: 230 },
  ] },
];

const looks = new Map<string, Look>(groups.flatMap(({ tint, shape, spots }) => spots.map((s) => [s.name, { tint, shape }])));
/** A component's own look: the same in the gallery and in search. */
export const componentLook = (name: string): Look => looks.get(name) ?? JOBS.do;
