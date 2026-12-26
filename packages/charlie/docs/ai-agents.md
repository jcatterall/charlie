# AI agents

Give a coding agent charlie's design rules, so it builds screens the way charlie intends. Claude Code is the main target, and the same files work for any agent that reads Markdown.

## Give Claude the design skill

Run this from your app's root:

```bash
npx charlie skill
```

It writes `.claude/skills/charlie-design/`, which holds:

- `SKILL.md`: the rules, the table for choosing a component, and the checks, stamped with your installed charlie version.
- `references/`: every page of these docs, so Claude reads the version that matches your code.

Claude Code then loads the skill whenever it works on the app's screens. Commit the folder, so every session and every machine has it.

After upgrading charlie, run `npx charlie skill` again. `npx charlie skill --check` exits with an error if the installed skill is from a different version. Run it in CI or a git hook to catch a skill left behind after an upgrade.

## Keep app rules in the app's own skill

The charlie skill holds only the rules every app shares. Put what belongs to one app in that app's own skill, for example `.claude/skills/myapp-design/SKILL.md`:

- Who uses the app and when. This answers most design questions.
- The app's areas, and what each one means.
- The app's own design decisions, one line each, so later changes do not undo them.
- Any limits that come with its subject, such as rules about health or money.

Start the file with a line that points to the shared skill: "Follow the charlie-design skill; this file adds what is particular to this app."

## Docs for any agent

- Every docs page ships inside the package, at `node_modules/@jcatterall/charlie/docs/`.
- The docs site publishes `llms.txt` (an index) and `llms-full.txt` (every page in one file).
- The TypeScript source ships too, in `src/`. Every component has a comment above it saying what it is for, and the Props tables in these docs describe every prop.

## What an agent should do

1. Read the skill before changing any screen. Read the twelve rules of [the essence](design-language.md#the-essence) before building one.
2. Decide what the screen holds before writing it: its title and one pill button, its few blocks, its one list, its one action. A screen made of the right components can still be cluttered.
3. Build screens only from charlie components. Never style a screen.
4. When nothing fits, add or extend a component in charlie, with a test and a docs page. Don't work around it in the app.
5. Run the app's tests, type check and lint. Look at the change on an iPhone simulator and an Android emulator. Say what was not checked on a device (see [Linting and testing](linting-and-testing.md)).

## Several agents on one app

Several agents can build a redesign at once, one for each group of screens. Three things must be true first:

- **One screen is already built and checked on both platforms**, and every agent is told to copy it. Agents given only rules each invent a layout. Agents given a file to copy match it.
- **Every agent gets the same written brief**: what to read and in what order, the essence in a paragraph, which components to use, what must still work, which files are its own, how to check, and what to report. [Migrating an existing app](migrating.md) lists the parts.
- **One lead checks the devices.** Agents run the type check, and never start, stop or drive a simulator or a server. The lead looks at every screen on both platforms and sends faults back.

Tell each agent what not to do in the shared working folder as plainly as what to do: no commits, nothing that throws away another agent's uncommitted work, and no formatter run over a file it did not write.
