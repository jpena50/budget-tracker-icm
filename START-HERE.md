# Start Here — How to Use This Workspace

This is an ICM workspace. The folders are the workflow. You run one stage
at a time, review the result, and only then move on.

## What each file does
| File | Layer | Question it answers | When the AI reads it |
|------|-------|--------------------|----------------------|
| `CLAUDE.md` | 0 | Where am I? What are the rules? | Always |
| `CONTEXT.md` | 1 | Which stage is active? | On entry |
| `stages/NN/CONTEXT.md` | 2 | What do I do in this stage? | Per stage |
| `_shared/*`, `stages/NN/references/` | 3 | What rules/material apply? | Only if the stage lists it |
| `stages/NN/output/`, `/app` | 4 | What am I working with? | Only if the stage lists it |

The key idea: **each stage's Inputs table controls what the AI sees.** Less
noise means better work.

## Your first run (about 30 minutes)
1. **Fill in** `stages/01-requirements/references/my-notes.md`. Messy is fine.
2. **Optionally edit** `_shared/style-guide.md` (colors, feel).
3. **Open the folder** in Claude Code (or Claude with the folder connected).
4. **Say:** `Run the active stage.`
5. Claude reads CLAUDE.md → CONTEXT.md → stage 01 contract, asks questions, writes `spec.md`.
6. **Review `spec.md` yourself.** Edit it directly if something's off. This is your gate.
7. **Approve:** open `CONTEXT.md`, change Active stage to `02-data-model`.
8. **Start a fresh session** and say `Run the active stage.` again. Repeat through stage 05.

## Habits that make ICM work
- **Fresh session per stage.** The files carry the memory, not the chat.
- **Edit outputs by hand.** Your edits to spec.md or schema.md flow downstream automatically.
- **When output is bad, fix the contract, not just the output.** If stage 03 keeps
  forgetting empty states, make that rule clearer in its CONTEXT.md. That's how the
  system gets better over time.
- **Watch the Inputs tables.** If a stage needs something it can't see, add it there.
  If it's distracted, remove things.
- **Use git.** Commit after each approved stage: `git commit -m "stage 02 approved"`.

## Exercises to learn the method
1. After stage 01, add a 6th line to Must-have and re-run stage 02. See how the change ripples.
2. Try running stage 03 *without* the style guide in its Inputs. Compare. That's context isolation.
3. When v1 is done, add "savings goals" as a feature: copy `stages/` into
   `features/savings-goals/` and run the pipeline for just that.
