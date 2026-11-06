#!/usr/bin/env node

/**
 * Self-contained script to apply the changes for Issue #508
 * Run this with: node apply-508.js
 */

const fs = require('fs');
const path = require('path');

const repoRoot = process.cwd();

// 1. Create docs/docs/guides/cursor-terminal.md
const guidePath = path.join(repoRoot, 'docs', 'docs', 'guides', 'cursor-terminal.md');
const guideContent = `---
title: Cursor Embedded Terminal and Headless Agav
description: Run interactive and headless Agav from Cursor's embedded terminal with verified checks
guideLevel: intermediate
order: 13
---

# Cursor Embedded Terminal and Headless Agav

This guide documents a reproducible walkthrough for running Agav inside Cursor's embedded terminal pane, covering both the interactive terminal user interface (TUI) and headless CLI commands.

## Scope and boundaries

- **Terminal compatibility:** This walkthrough covers executing Agav inside Cursor's integrated terminal window (\`xterm.js\` pseudoterminal).
- **Not native IDE integration:** Running Agav in the terminal is not an IDE extension, editor plugin, Codex integration, or host bridge protocol. Approval delegation, editor selection handoffs, and bidirectional IDE communication are separate architectural efforts.
- **No special flags needed:** Agav requires no special switches or modifications to run inside Cursor. Standard terminal conventions apply.

---

## 1. Prerequisites and environment setup

Before starting, ensure:
1. **Cursor installed:** Cursor IDE (based on the VS Code / \`xterm.js\` terminal engine).
2. **Agav installed and configured:** \`agav\` is available in your shell \`PATH\`, and your provider API key (e.g. \`ANTHROPIC_API_KEY\`, \`OPENAI_API_KEY\`) or local Ollama endpoint is configured.
3. **Repository root:** Open your project folder in Cursor so that the integrated terminal opens at the repository root.

To open Cursor's embedded terminal:
- Press <kbd>Ctrl</kbd> + <kbd>\`</kbd> (Windows / Linux) or <kbd>Cmd</kbd> + <kbd>\`</kbd> (macOS).
- Confirm your working directory matches the project root:
  \`\`\`bash
  pwd
  # On Windows PowerShell:
  Get-Location
  \`\`\`

---

## 2. Interactive TUI walkthrough

Run Agav interactively from the embedded terminal:

\`\`\`bash
agav
\`\`\`

Agav renders the Ink-based terminal user interface, including the banner, status line, and input prompt.

### Observable checks in Cursor

| Check | Procedure | Expected behavior in Cursor |
| --- | --- | --- |
| **Input after idle** | Leave the terminal idle for 30–60 seconds, then type a prompt. | The terminal retains raw mode. Keystrokes register immediately without latency or duplicated characters. |
| **Panel resize** | Drag the Cursor terminal pane boundary or toggle panel maximization. | Agav coalesces window resize events (\`SIGWINCH\`) and cleanly redraws the message list and input prompt to fit the new dimensions without overlapping lines. |
| **Mouse selection** | Highlight text in Agav's transcript using the mouse. | Cursor captures the selection. Right-click or standard copy shortcuts copy the highlighted text to the clipboard. Terminal Markdown links display as \`label (URL)\`. |
| **Turn cancellation** | While Agav is streaming a response or tool call, press <kbd>Esc</kbd>. | Agav cancels the active turn, preserves any applied changes, and restores the interactive input prompt without exiting the session. |
| **Clean exit** | Type \`/exit\` and press <kbd>Enter</kbd> (or press <kbd>Ctrl</kbd> + <kbd>C</kbd> with no text selected). | Agav cleans up temporary session state, restores standard terminal settings (cursor visibility and raw mode), and returns you cleanly to Cursor's shell prompt. |

---

## 3. Headless CLI walkthrough

Cursor's integrated terminal can also run Agav headlessly for scripting, background tasks, or quick review queries without entering the full-screen interactive UI.

### Review-only command (\`agav run\`)

Run a read-only investigation with write operations blocked:

\`\`\`bash
agav run "review recent changes in the working directory" --deny-writes
\`\`\`

- **Working directory:** Agav operates within the current directory where Cursor launched the shell.
- **Permissions:** \`--deny-writes\` blocks file edits, deletions, and mutating commands.

### Pipe mode with stdout / stderr separation (\`agav -P\`)

Headless pipe mode cleanly separates output streams:

\`\`\`bash
agav -P "summarize the README file in three bullet points" > summary.txt
\`\`\`

- **Standard output (\`stdout\`):** Contains only the model's textual response (clean for piping or file redirection).
- **Standard error (\`stderr\`):** Displays execution progress, token usage, and diagnostic logs without contaminating \`stdout\`.
- **Exit status:** Returns \`0\` on successful completion, or non-zero on execution error.

### Headless execution characteristics

Keep in mind the following when running headless commands in Cursor:
- Headless mode constructs the built-in tool registry directly.
- It intentionally skips interactive TUI-only components, such as the interactive model picker, session history browser, and visual background task switchers.
- Any tool approvals requiring human confirmation must be pre-authorized via flags (such as \`--auto-accept\` or \`--deny-writes\`) or run non-interactively.

---

## 4. Troubleshooting in Cursor

- **Terminal colors or glyphs:** Cursor's terminal supports 24-bit truecolor and UTF-8 by default. If icons or braille characters in the startup banner look irregular, ensure your Cursor terminal font (e.g. JetBrains Mono, Fira Code, Cascadia Code) supports Unicode symbols.
- **Hyperlinks:** Cursor renders URLs as standard clickable links. As documented in [Troubleshooting](/reference/troubleshooting), Agav formats Markdown links as \`label (URL)\` to avoid garbled escape sequences across diverse terminal emulators. Click the visible URL directly.
`;

fs.mkdirSync(path.dirname(guidePath), { recursive: true });
fs.writeFileSync(guidePath, guideContent, 'utf8');
console.log(`[+] Created: ${guidePath}`);

// 2. Update docs/docs/guides/index.md
const indexPath = path.join(repoRoot, 'docs', 'docs', 'guides', 'index.md');
if (fs.existsSync(indexPath)) {
  let indexContent = fs.readFileSync(indexPath, 'utf8');
  const targetRow = '| Operate a multi-phase task with checkpoints | [Operate a Long-Running Task](/guides/long-running-agent) |';
  const newRow = '| Operate a multi-phase task with checkpoints | [Operate a Long-Running Task](/guides/long-running-agent) |\n| Run interactive and headless Agav in Cursor IDE | [Cursor Embedded Terminal and Headless Agav](/guides/cursor-terminal) |';

  if (!indexContent.includes('cursor-terminal')) {
    if (indexContent.includes(targetRow)) {
      indexContent = indexContent.replace(targetRow, newRow);
      fs.writeFileSync(indexPath, indexContent, 'utf8');
      console.log(`[+] Updated: ${indexPath}`);
    } else {
      console.warn(`[!] Target table row not found in ${indexPath}, please check manually.`);
    }
  } else {
    console.log(`[i] Already present in ${indexPath}`);
  }
} else {
  console.warn(`[!] File not found: ${indexPath}`);
}

console.log('\\nDone! You can now run:');
console.log('  git checkout -b docs/cursor-terminal-guide');
console.log('  git add docs/docs/guides/cursor-terminal.md docs/docs/guides/index.md');
console.log('  git commit -m "docs: document Cursor embedded-terminal and headless Agav compatibility (#508)"');
console.log('  git push origin docs/cursor-terminal-guide');
