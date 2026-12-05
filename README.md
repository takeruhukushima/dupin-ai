# AI for Dupin

A [Dupin](https://github.com/dupinapp/dupin) extension that hands a prompt to the web versions of ChatGPT, Claude, Gemini and Muse. Type `ai`, a space and your prompt.

> **Unofficial.** This extension is not affiliated with, endorsed by or sponsored by OpenAI, Anthropic, Google or Muse. All product names belong to their owners.

- **No API key.** It only opens each service's website in your browser, where you are already signed in.
- **No network, no storage, no capabilities.** The extension makes no HTTP requests, keeps nothing and declares no permissions. Your prompt leaves your Mac only when you choose a row and open a site.

## How it works

| Service | Enter | ⌘Enter | Action list (⌘K) |
| --- | --- | --- | --- |
| ChatGPT | Opens `https://chatgpt.com/?q=<prompt>` | – | Copy Prompt, Open ChatGPT |
| Claude | Opens `https://claude.ai/new?q=<prompt>` | – | Copy Prompt, Open Claude |
| Gemini | Opens `https://gemini.google.com/app` | Copies the prompt | Open URL, Copy Prompt |
| Muse | Opens `https://muse.ai/` | Copies the prompt | Open URL, Copy Prompt |

With nothing typed after `ai`, the four rows open each site's home page.

### ChatGPT and Claude: the prompt goes in the URL

For ChatGPT and Claude the prompt is percent-encoded into the URL's `?q=` parameter, so it is sent to that site (and may be kept in your browser history) when the page opens. `?q=` is **not an officially documented or guaranteed API**; either site may change or drop it at any time, and this extension would then open the site without your prompt. *Copy Prompt* stays available in the action list as a fallback.

Dupin accepts URLs of up to 2,048 bytes. When the encoded URL would be longer (measured in UTF-8 bytes, not characters — Japanese text grows about nine-fold when percent-encoded), the extension never returns a broken link: the row switches to the same two steps as Gemini and Muse below (⌘Enter copies, then Enter opens), and its subtitle says so.

### Gemini and Muse: copy, then open

Neither site offers a known URL parameter for pre-filling a prompt, so sending a prompt takes two steps:

1. Type `ai <prompt>` and press **⌘Enter** on the Gemini or Muse row. The prompt is copied and Dupin's panel closes.
2. Open Dupin again, type `ai` and press **Enter** on the same row. The site opens; paste the prompt with **⌘V**.

Pressing Enter alone just opens the site, without copying anything. Each row's subtitle shows this order.

Dupin can't copy and open with one Enter through its public API: an Enter runs exactly one action, and an action handler can't open a URL. Doing it anyway would need extra permissions (clipboard or shell), which this extension deliberately avoids.

## Install

From GitHub:

```sh
dupin ext install github:takeruhukushima/dupin-ai
```

## Develop

From the parent directory of this folder:

```sh
dupin ext dev dupin-ai
```

`dev` checks the package and publishes a development copy to Dupin's extensions folder whenever a file changes. Turn on **Extensions folder** in Settings → Extensions to try it in the launcher.

```sh
dupin ext check .
dupin ext test .
dupin ext run . --query 'hello world'
npx -p typescript tsc --noEmit
```

`fixtures/` covers an empty query, English and Japanese prompts, spaces, tabs and `# / ? &`, and a prompt too long for a URL. Dupin queries are a single line, so line breaks never reach the extension. `dupin ext test . --update` rewrites the expectations from what the extension answers now.

[`dupin.d.ts`](./dupin.d.ts) describes the Dupin API; after updating Dupin, `dupin ext types .` replaces it.
