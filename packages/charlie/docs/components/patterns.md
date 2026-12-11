# Patterns

Small compositions that recur across apps.

## IconLine

One quiet line with an icon, or with `area` that area's shape. Tappable lines get an arrow, and a tap area of 48 points even though they look 32 tall. A line that goes nowhere is one plain stop for a screen reader, never a button switched off.

<!-- example: icon-line -->

```tsx
<IconLine icon="calendar" text="Seed swap, Sat 10:00" onPress={openCalendar} />
<IconLine area="water" text="3 plants due today" />
```

## StepList

Numbered steps of one short line each, such as how to export from another app. Each step is read aloud with its number.

<!-- example: step-list -->

```tsx
<StepList area="sow" steps={['Open Settings', 'Tap Export', 'Choose Spreadsheet']} />
```

**Do** use the other app's own button names, in its words.

## Fact and FactRow

A small label over a figure, with an optional line of context, read aloud as one sentence. `FactRow` lays facts side by side and wraps them at large text sizes. `inline` puts the label and figure on one right-aligned line, for the side of a card; at the largest text sizes it starts at the left and wraps instead, so nothing is cut off.

```tsx
<FactRow>
  <Fact label="Longest gap" value="6 days" detail="In March" />
  <Fact label="Average" value="3 days" />
</FactRow>
```

**Do** put the usual figure or the period before beside a figure, in muted text, never in colour: a change is not good or bad by itself.
