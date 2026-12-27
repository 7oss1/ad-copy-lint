# Contributing

Thanks for helping. Platforms change their limits often, so the most useful thing you can do is confirm a number or add a missing format. You can write issues in Arabic or English.

## Fix or confirm a limit

1. Open the file for the format in [`specs`](specs).
2. Open the official page listed under `sources` and compare.
3. Change the number if it is wrong. Set `checkedOn` to today and `status` to `verified`.
4. Open a pull request with the link and what the page says.

You can do all of this on the GitHub website, with no setup. If you change a number that way, a maintainer will rebuild `src/formats.js` for you.

## Add a format

Copy the closest file in `specs`, rename it to the new id and fill it in:

| Key | Meaning |
| --- | --- |
| `id` | Same as the file name, for example `tiktok-in-feed` |
| `doubleWidth` | What counts as two characters: `cjk`, `emoji`, or an empty list |
| `dynamicText` | `true` if the platform supports `{KeyWord:Default}` |
| `ignoreOuterSpaces` | `true` if spaces at the start and end are not counted. Optional |
| `fields` | One entry per text field |
| `rules` | Extra checks: `duplicate`, `phone-number`, `repeated-punctuation` |
| `sources` | Official pages, what each one covers and when you read it |

For each field:

| Key | Meaning |
| --- | --- |
| `column` | Column title in a CSV, without the number |
| `min`, `max` | How many texts are allowed. Leave out `max` if the source gives none |
| `maxLength` | Hard limit. Going over it is an error |
| `recommendedLength` | Suggested length. Going over it is a warning |
| `atLeastOneWithin` | At least one text must be this short |
| `forbidden`, `unsupported` | Characters that give an error or a warning |
| `noEmoji` | `true` if emoji are not accepted |

Two rules keep the data useful:

- **Only official sources.** Blog posts often repeat old numbers. If the official page does not give a number, leave it out.
- **A recommendation is not a limit.** Use `recommendedLength` when the platform only suggests a length.

## Run the tests

```sh
npm test
```

This rebuilds `src/formats.js` from the specs and runs every test. Commit the rebuilt file with your change. There is nothing to install.

## Pull requests

Keep each one to a single change that makes the tool more correct or more useful. AI help is fine as long as you have checked the result yourself, including opening the source.
