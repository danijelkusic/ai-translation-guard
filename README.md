# AI Translation Guard

Catch changed model numbers, measurements and links in translated Markdown, HTML and plain text. Runs offline on Node.js 22+ with no runtime dependencies or API key. Works with human and machine translations.

| Original | Translation | Result |
| --- | --- | --- |
| Panel AX-500 | Ploča AX-50 | Model changed |
| 1200 mm | 1200 cm | Unit changed |
| 2 m² | 2 m³ | Area became volume |
| Hello {{name}} | Zdravo {{name}} | Placeholder preserved |

## Try it

Clone this repository and run these commands from its root. The second comparison intentionally fails.

```sh
node cli.js examples/source.md examples/valid.md
node cli.js examples/source.md examples/invalid.md
npm test
```

Supply two UTF-8 files. Exit codes are 0 for a match, 1 for differences and 2 for input errors. The CLI emits JSON with the differing fragments. Keep logs private for sensitive input. Files are never modified.

## Library

```js
import { checkTranslation } from './index.js'

const result = checkTranslation('Panel AX-500, 2 m²', 'Ploča AX-50, 2 m³')
console.log(result.issues)
```

The checker compares counts of numbers, common metric units, uppercase model codes, placeholders, inline code and link destinations. It also checks the sequence of HTML tags and common Markdown markers. HTML title, alt and aria-label values may be translated.

## GitHub Actions

After checking out your repository and setting up Node.js 22 or newer on an Ubuntu runner, add this step. Pin the action to a reviewed commit for production.

```yaml
- uses: danijelkusic/ai-translation-guard@main
  with:
    source: docs/en.md
    target: docs/sr.md
```

The action suppresses fragment output. Run the CLI locally to inspect differences.

## Limits

This is a heuristic review aid. It does not assess meaning or fluency. Moving a number to the wrong sentence may pass. Localized number formatting and changed whitespace in measurements may trigger review. Complex nested Markdown, scripts, full HTML documents and ICU messages need dedicated parsers. Use short corresponding segments for best results.

## License and commercial enquiries

Copyright © 2026 Danijel Kusić. Released under [GNU AGPL version 3 only](LICENSE).
Commercial use is permitted under its terms. For separate commercial terms see [NOTICE](NOTICE). Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting feedback.
