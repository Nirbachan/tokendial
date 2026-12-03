# TokenDial

**Turn down the tokens. Keep the intelligence.**

TokenDial is a free Chrome extension that suggests the right AI model for each prompt on **Claude** and **ChatGPT**, so your usage limits last longer.

Not every prompt needs your biggest model. TokenDial reads your prompt as you type and suggests the model or reasoning level the task actually needs.

| Task | Claude | ChatGPT |
|---|---|---|
| Simple edits (grammar, rewording, reformatting) | Haiku | Instant |
| Longer tasks (summaries, drafts, standard code) | Sonnet | Thinking |
| Hard problems (code with errors, deep analysis) | Opus | Pro |

- **On Claude:** one click on **Switch** changes the model.
- **On ChatGPT:** TokenDial suggests, and you choose.

## Why

Most model-picker tools focus on finding more capable models. TokenDial is built around making your usage last. It steps up when a task needs it, and tells you when a lighter model will do.

## Install

**From the Chrome Web Store:** _link coming soon_

**From source:**
1. Download this repo (Code → Download ZIP) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the unzipped folder.
4. Open claude.ai or chatgpt.com and start typing.

## Privacy

TokenDial runs entirely in your browser.

- Prompts are analysed locally and are never stored, sent or shared.
- It makes no AI or network calls of its own.
- Settings and anonymous counts are kept in Chrome's local storage, on your device only.

Full policy: [Privacy Policy](https://nirbachan.github.io/tokendial/privacy.html)

## How it works

A small rule-based classifier (`classifier.js`) scores each prompt on signals like length, code, error messages, task keywords and number of questions, then picks a tier. No AI is used to make the suggestion.

## Feedback

Found a prompt it gets wrong? [Open an issue](../../issues) with the prompt and what you expected. That's how the next version gets better.

## Disclaimer

TokenDial is an independent personal project, not affiliated with or endorsed by Anthropic or OpenAI. Claude and ChatGPT are trademarks of their respective owners.

---

Built by [Nirbachan Pattanaik](https://www.linkedin.com/in/nirbachan) · Built with Claude
