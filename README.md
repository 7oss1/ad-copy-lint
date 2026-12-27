# ad-copy-lint

[اقرأ بالعربي](README.ar.md)

Checks ad copy against the text limits of Google Ads, Microsoft Advertising, Meta, LinkedIn and TikTok, so you find the headline that is one character too long before the platform rejects it.

- Every limit links to its official source, with the date it was last checked.
- Reads CSV, Google Ads Editor exports and JSON.
- Handles Arabic, Chinese, Japanese and Korean text.
- No dependencies.

## Check a file

You need [Node.js](https://nodejs.org) 20 or later.

```sh
npx github:7oss1/ad-copy-lint ads.csv --format google-rsa
```

```
ads.csv: Winter sale (google-rsa)
  error    headlines 1: 5 over the limit of 30 [35/30]
           "Handmade leather bags made in Cairo"
  warning  headlines 3: repeats punctuation, which can get the ad disapproved
           "Order today!!"

Ads: 2, errors: 1, warnings: 1
```

Column titles follow the ones in Google Ads Editor: `Headline 1`, `Headline 2`, `Description 1`, `Path 1`. Add a `Format` column to mix platforms in one file. There is a sample in [`examples/ads.csv`](examples/ads.csv).

In Excel, save the file as **CSV UTF-8**. The plain CSV option breaks Arabic.

| Option | What it does |
| --- | --- |
| `--format <id>` | Format for ads that do not name one |
| `--strict` | Fail on warnings too |
| `--json` | Print the result as JSON |
| `--list` | Show the formats, their limits and sources |

The command ends with code 0 when there is nothing to fix, 1 when it finds issues and 2 when it could not run, so it works in a script or in CI.

## Use it in code

```sh
npm install github:7oss1/ad-copy-lint
```

```js
import { lintAd } from 'ad-copy-lint';

const issues = lintAd({
  format: 'google-rsa',
  headlines: ['Handmade leather bags', 'Free delivery in Cairo', 'Order online today'],
  descriptions: ['Every bag is cut and sewn by hand.', 'Return within 14 days.'],
});
// [] when there is nothing to fix
```

Each issue has a `level` (`error` or `warning`), a `rule`, a `message` and the field it is about. TypeScript types are included.

The limits are also plain JSON files, for use from any language: `ad-copy-lint/specs/google-rsa.json`.

## Formats

| Id | Platform |
| --- | --- |
| `google-rsa` | Google Ads, responsive search ad |
| `google-pmax` | Google Ads, Performance Max text assets |
| `microsoft-rsa` | Microsoft Advertising, responsive search ad |
| `meta-feed-image` | Meta, Facebook Feed image ad |
| `linkedin-single-image` | LinkedIn, single image ad |
| `linkedin-video` | LinkedIn, video ad |
| `tiktok-in-feed` | TikTok, in-feed ad (non-Spark) |

Missing one? See [CONTRIBUTING.md](CONTRIBUTING.md). A new format is one JSON file.

## What it checks

An **error** breaks a published limit: text that is too long, too many or too few texts, a character the field does not accept.

A **warning** needs a look: text longer than the platform recommends, duplicates, invisible characters copied from a document, and on Google a phone number or repeated punctuation.

A clean result does not mean the platform will approve the ad. Policy review is up to the platform.

## How characters are counted

- Each Unicode character counts as one. Arabic vowel marks count too.
- Chinese, Japanese and Korean characters count as two on Google, Microsoft and TikTok.
- Spaces at the start and end do not count on TikTok.
- Emoji count as two on Microsoft. An emoji built from several characters, such as a family, counts each part, so the result can be higher than the platform's.
- `{KeyWord:Default text}` counts as its default text. A countdown is not counted, and you get a warning.

## How the limits are checked

Each file in [`specs`](specs) lists its sources. `verified` means the official page was read on that date. `needs-confirmation` means the number came from an excerpt of the official page and someone should open the page and confirm it. Platforms change their limits, so [report one that is out of date](https://github.com/7oss1/ad-copy-lint/issues/new/choose).

The first version was written with the help of Claude, an AI model.

## License

[MIT](LICENSE)
