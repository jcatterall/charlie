# AI agents

Charlie is written to be used by coding agents as much as by people. Claude Code is the main target; the same files work for any agent that reads Markdown.

## Give Claude the design skill

From your app's root:

```bash
npx charlie skill
```

This writes `.claude/skills/charlie-design/` with:

- `SKILL.md`: the rules, the component chooser and the checks, stamped with the charlie version you have installed;
- `references/`: every page of these docs, so Claude reads the version that matches your code.

Claude Code then loads the skill whenever it works on UI in the app. Commit the folder, so every session and every machine has it.

After upgrading charlie, run `npx charlie skill` again. `npx charlie skill --check` exits with an error if the installed skill is from a different version, so you can run it in CI or a git hook.

## Keep app rules in the app's own skill

The charlie skill holds only the rules every app shares. Put what is particular to one app in that app's own skill, for example `.claude/skills/myapp-design/SKILL.md`:

- who uses the app and when, which settles most design questions;
- the app's areas and what each one means;
- its own decisions, one line each, so later changes do not undo them;
- any limits of its field, such as health or money rules.

Start it with a line pointing to the shared skill: "Follow the charlie-design skill; this file adds what is particular to this app."

## Docs for any agent

- Every docs page ships inside the package, at `node_modules/@jcatterall/charlie/docs/`.
- The docs site publishes `llms.txt` (an index) and `llms-full.txt` (every page in one file).
- Every component file starts with a comment saying what it is for, and every prop has a one-line comment.

## What an agent should do

1. Read the skill before changing any screen.
2. Compose screens only from charlie components. Never style a screen.
3. When nothing fits, add or extend a component in charlie, with a test and a docs page, rather than working around it in the app.
4. Run the app's tests, type check and lint, and say what was not checked on a device.
