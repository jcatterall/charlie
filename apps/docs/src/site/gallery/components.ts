export type Component = {
  name: string;
  /** Its page, and the heading there that starts its part. */
  slug: string;
  anchor: string;
  line: string;
  /** What people from other design systems call it. */
  words: string;
};

export const components: Component[] = [
  { name: 'Block', slug: 'components-blocks-and-marks', anchor: 'block', line: 'A soft colour card for one glanceable figure', words: 'card tile panel tap stat widget' },
  { name: 'BlockTitle', slug: 'components-blocks-and-marks', anchor: 'blocktitle', line: "A block's first row: shape, name and small action", words: 'card title heading label' },
  { name: 'Mark', slug: 'components-blocks-and-marks', anchor: 'mark-and-markbadge', line: "An area's shape, drawn in its colour", words: 'shape symbol logo glyph blob' },
  { name: 'MarkBadge', slug: 'components-blocks-and-marks', anchor: 'mark-and-markbadge', line: "An area's shape on a patch of colour", words: 'shape badge icon round' },
  { name: 'Tag', slug: 'components-blocks-and-marks', anchor: 'tag', line: 'A small label that names a kind or state', words: 'badge label pill status lozenge' },
  { name: 'PhotoTile', slug: 'components-blocks-and-marks', anchor: 'phototile-and-photogrid', line: 'A photo with an optional caption under it', words: 'image picture card thumbnail' },
  { name: 'PhotoGrid', slug: 'components-blocks-and-marks', anchor: 'phototile-and-photogrid', line: 'Lays out photo tiles two to a row', words: 'gallery images pictures masonry' },
  { name: 'Button', slug: 'components-buttons', anchor: 'button', line: 'A pill button that starts an action', words: 'cta action submit save press primary danger' },
  { name: 'MoreButton', slug: 'components-buttons', anchor: 'morebutton', line: 'A dashed row that adds one more', words: 'add new plus show more load more dashed' },
  { name: 'IconButton', slug: 'components-buttons', anchor: 'iconbutton', line: 'A round button shown only as a picture', words: 'round close toolbar fab action' },
  { name: 'Icon', slug: 'components-buttons', anchor: 'icon-and-chevron', line: 'A symbol beside words, native to each phone', words: 'symbol glyph picture sf symbols material' },
  { name: 'Chevron', slug: 'components-buttons', anchor: 'icon-and-chevron', line: 'A small arrow showing which way something goes', words: 'arrow caret next' },
  { name: 'Chip', slug: 'components-choices', anchor: 'chip-and-chipgroup', line: 'A short option people tap to choose', words: 'filter option radio pill toggle choose' },
  { name: 'ChipGroup', slug: 'components-choices', anchor: 'chip-and-chipgroup', line: 'Wraps or scrolls a set of chips', words: 'filters options radio group toggle pills' },
  { name: 'Segmented', slug: 'components-choices', anchor: 'segmented', line: 'Switches between two to four views', words: 'tabs tab bar toggle switch view control radio' },
  { name: 'Tile', slug: 'components-choices', anchor: 'tile', line: 'A large option for the choice that matters', words: 'option card radio picker choose image' },
  { name: 'ChoiceList', slug: 'components-choices', anchor: 'choicelist', line: 'One answer from a longer list', words: 'dropdown select radio picker options menu combobox' },
  { name: 'SwitchRow', slug: 'components-choices', anchor: 'switchrow', line: 'Turns one setting on or off at once', words: 'toggle switch checkbox on off setting' },
  { name: 'ToastBar', slug: 'components-feedback', anchor: 'toast', line: "The toast's bar, for building your own provider", words: 'snackbar message notification undo' },
  { name: 'useToast', slug: 'components-feedback', anchor: 'toast', line: 'Says what just happened, with Undo', words: 'snackbar toast notification alert undo message hook' },
  { name: 'Skeleton', slug: 'components-feedback', anchor: 'skeleton', line: 'A placeholder shaped like what is loading', words: 'loading placeholder shimmer wait' },
  { name: 'Spinner', slug: 'components-feedback', anchor: 'spinner', line: 'Shows a short wait, such as connecting', words: 'loading loader progress busy wait activity indicator' },
  { name: 'EmptyState', slug: 'components-feedback', anchor: 'emptystate', line: 'Says what is missing and offers to add it', words: 'empty nothing blank zero no results placeholder illustration' },
  { name: 'Notice', slug: 'components-feedback', anchor: 'notice', line: 'A message that stays until dealt with', words: 'alert banner callout message info warning error inline' },
  { name: 'FigureCard', slug: 'components-figures-and-charts', anchor: 'figurecard', line: 'One figure beside what it is compared with', words: 'stat metric kpi number card compare' },
  { name: 'Meter', slug: 'components-figures-and-charts', anchor: 'meter', line: 'Progress towards a goal the person set', words: 'progress bar goal gauge' },
  { name: 'SplitBar', slug: 'components-figures-and-charts', anchor: 'splitbar', line: 'Shows how a whole divides into parts', words: 'stacked bar proportion percentage pie donut breakdown' },
  { name: 'BarChart', slug: 'components-figures-and-charts', anchor: 'barchart-and-chartlegend', line: 'A figure for each day, week or step', words: 'graph chart histogram column plot' },
  { name: 'ChartLegend', slug: 'components-figures-and-charts', anchor: 'barchart-and-chartlegend', line: 'Names each series and line in a chart', words: 'key graph series labels' },
  { name: 'RangeBar', slug: 'components-figures-and-charts', anchor: 'rangebar', line: 'Shows when things happened along one stretch', words: 'range gantt timeline span chart hours' },
  { name: 'MiniBars', slug: 'components-figures-and-charts', anchor: 'minibars', line: 'A week of small bars on a card', words: 'sparkline graph chart week small' },
  { name: 'BlockCard', slug: 'components-grid', anchor: 'blockcard', line: 'One half or full width card for the grid', words: 'widget dashboard card home' },
  { name: 'BlockGrid', slug: 'components-grid', anchor: 'blockgrid-and-editbar', line: 'Cards people move, resize and remove themselves', words: 'dashboard drag drop sortable reorder widgets home cards' },
  { name: 'EditBar', slug: 'components-grid', anchor: 'blockgrid-and-editbar', line: 'Offers cards to add while editing the grid', words: 'dashboard toolbar add widgets edit dock' },
  { name: 'TextField', slug: 'components-inputs', anchor: 'textfield', line: 'A box for typing words or numbers', words: 'input text box form textarea number type keyboard' },
  { name: 'AutoSaveField', slug: 'components-inputs', anchor: 'autosavefield', line: 'A text field that saves when you leave', words: 'input text autosave form save' },
  { name: 'FormError', slug: 'components-inputs', anchor: 'formerror', line: 'Says what a form still needs', words: 'validation error message invalid required' },
  { name: 'Stepper', slug: 'components-inputs', anchor: 'stepper-stepperrow-and-stepbutton', line: 'Changes one main figure with large buttons', words: 'number quantity counter plus minus increment spinbutton' },
  { name: 'StepperRow', slug: 'components-inputs', anchor: 'stepper-stepperrow-and-stepbutton', line: 'Changes one of several figures in a row', words: 'number quantity counter plus minus increment' },
  { name: 'StepButton', slug: 'components-inputs', anchor: 'stepper-stepperrow-and-stepbutton', line: 'One plus or minus button that nudges a value', words: 'plus minus increment nudge number' },
  { name: 'SearchField', slug: 'components-inputs', anchor: 'searchfield', line: 'Filters a list as each letter is typed', words: 'filter find input lookup' },
  { name: 'ListGroup', slug: 'components-lists', anchor: 'lists', line: 'Holds like rows on one rounded card', words: 'table card rows items menu' },
  { name: 'GroupRow', slug: 'components-lists', anchor: 'grouprow', line: 'One thing in a list, often opening it', words: 'list item cell row swipe delete navigation' },
  { name: 'ListRow', slug: 'components-lists', anchor: 'listrow', line: 'A label on the left, value on the right', words: 'list item cell key value description' },
  { name: 'Disclosure', slug: 'components-lists', anchor: 'disclosure', line: 'Opens extra detail in place', words: 'accordion collapse expand details faq dropdown' },
  { name: 'SettingRow', slug: 'components-lists', anchor: 'settingrow', line: "A setting's name beside its control", words: 'preference option settings form' },
  { name: 'MenuTile', slug: 'components-lists', anchor: 'menutile', line: 'A large row for one place to go', words: 'navigation link menu card' },
  { name: 'NoteRow', slug: 'components-notes', anchor: 'noterow', line: 'One note in a list, with a preview', words: 'list item memo preview' },
  { name: 'NoteEditorView', slug: 'components-notes', anchor: 'noteeditorview', line: 'A full screen for writing one note', words: 'rich text editor wysiwyg markdown writing memo' },
  { name: 'Screen', slug: 'components-pages-and-sheets', anchor: 'screen', line: 'The frame for every page, sheet and form', words: 'page layout container scroll safe area view modal keyboard' },
  { name: 'Header', slug: 'components-pages-and-sheets', anchor: 'header-and-sheetheader', line: "A page's large title and its action", words: 'title heading top bar app bar navbar' },
  { name: 'SheetHeader', slug: 'components-pages-and-sheets', anchor: 'header-and-sheetheader', line: "A sheet's title with a close button", words: 'modal title bottom sheet close dialog' },
  { name: 'Section', slug: 'components-pages-and-sheets', anchor: 'section', line: 'A titled group with an optional action', words: 'group heading title' },
  { name: 'BackButton', slug: 'components-pages-and-sheets', anchor: 'backbutton-and-pager', line: 'A text link to the page before', words: 'navigation return previous' },
  { name: 'Pager', slug: 'components-pages-and-sheets', anchor: 'backbutton-and-pager', line: 'Steps back and forward through days or weeks', words: 'pagination previous next date calendar arrows' },
  { name: 'ChoiceSheet', slug: 'components-pages-and-sheets', anchor: 'choicesheet-and-useconfirm', line: 'Asks a short question from the bottom', words: 'modal dialog popup alert confirm bottom sheet useConfirm question' },
  { name: 'ActionSheet', slug: 'components-pages-and-sheets', anchor: 'actionsheet', line: 'Lists what can be done to one item', words: 'menu dropdown modal popup context menu overflow bottom sheet dialog' },
  { name: 'WarningBanner', slug: 'components-pages-and-sheets', anchor: 'warningbanner', line: 'Shows a state of the whole app', words: 'alert offline status bar system message' },
  { name: 'IconLine', slug: 'components-patterns', anchor: 'iconline', line: 'One quiet line with a small symbol', words: 'icon text line row meta' },
  { name: 'StepList', slug: 'components-patterns', anchor: 'steplist', line: 'Numbered instructions, one short line each', words: 'instructions numbered ordered how to list steps wizard' },
  { name: 'Fact', slug: 'components-patterns', anchor: 'fact-and-factrow', line: 'A small labelled figure with context', words: 'stat metric figure label value' },
  { name: 'FactRow', slug: 'components-patterns', anchor: 'fact-and-factrow', line: 'Lays small facts out side by side', words: 'stats metrics figures columns' },
  { name: 'Avatar', slug: 'components-people-and-days', anchor: 'avatar-and-avatarstack', line: "A person's initials on a coloured patch", words: 'user profile person initials picture' },
  { name: 'AvatarStack', slug: 'components-people-and-days', anchor: 'avatar-and-avatarstack', line: 'Overlapping avatars for a group of people', words: 'users people facepile group profile' },
  { name: 'PeopleCard', slug: 'components-people-and-days', anchor: 'peoplecard', line: 'Everybody who shares something, as round faces', words: 'members family team users invite faces' },
  { name: 'CanList', slug: 'components-people-and-days', anchor: 'canlist', line: 'What somebody may and may not do', words: 'permissions access role tick cross' },
  { name: 'WeekStrip', slug: 'components-people-and-days', anchor: 'weekstrip', line: 'Picks one day from a week', words: 'calendar date picker day week' },
  { name: 'Text', slug: 'components-text-and-layout', anchor: 'text', line: 'Every word on screen, in the type scale', words: 'typography type font heading paragraph label' },
  { name: 'Stack', slug: 'components-text-and-layout', anchor: 'stack-row-and-grow', line: 'Stacks children in a column with even gaps', words: 'column vertical flex vstack spacing gap layout' },
  { name: 'Row', slug: 'components-text-and-layout', anchor: 'stack-row-and-grow', line: 'Puts children side by side with even gaps', words: 'horizontal flex hstack inline spacing gap layout' },
  { name: 'Grow', slug: 'components-text-and-layout', anchor: 'stack-row-and-grow', line: 'Fills the space left in a row', words: 'spacer flex fill layout' },
  { name: 'Card', slug: 'components-text-and-layout', anchor: 'card', line: 'A plain surface for mixed content', words: 'panel surface box container' },
  { name: 'Hint', slug: 'components-text-and-layout', anchor: 'hint', line: 'A muted line that explains a control', words: 'help text helper caption description' },
  { name: 'Divider', slug: 'components-text-and-layout', anchor: 'divider', line: 'A thin line, with an optional word', words: 'separator line rule hr or' },
  { name: 'Timeline', slug: 'components-timeline', anchor: 'timeline', line: "A day's events in order down a rail", words: 'history log feed activity events schedule calendar' },
  { name: 'TimelineItem', slug: 'components-timeline', anchor: 'timelineitem', line: 'One event: done, upcoming or overdue', words: 'event entry history log due overdue schedule' },
  { name: 'TimelineNow', slug: 'components-timeline', anchor: 'timelinenow', line: 'Marks the present moment on a timeline', words: 'current time marker now line' },
];

const parts = (name: string) => name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

/**
 * How well a component answers what was typed, 0 for not at all: its name first, then what others call it, then its line.
 * Every word typed has to be found somewhere.
 */
export function scoreComponent(c: Component, typed: string): number {
  const query = typed.trim().toLowerCase();
  if (!query) return 0;
  const name = c.name.toLowerCase();
  const joined = query.replace(/[\s-]+/g, '');
  if (name === joined || name === `use${joined}`) return 100;
  if (name.startsWith(joined)) return 80;
  let total = 0;
  for (const word of query.split(/\s+/)) {
    const starts = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).some((w) => w.startsWith(word));
    const best = starts(parts(c.name)) ? 65 : c.words.split(' ').includes(word) ? 60 : starts(c.words) ? 50 : word.length > 2 && name.includes(word) ? 40 : starts(c.line) ? 20 : 0;
    if (!best) return 0;
    total += best;
  }
  return total / query.split(/\s+/).length;
}
