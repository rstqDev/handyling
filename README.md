# Handyling website

One page for the five apps. `python3 build.py` fills `src/` in from `config.json`
and writes `dist/`. Nothing to install.

| Setting | |
|---|---|
| `price` | Shown as written, such as `€20` |
| `salePrice` | The opening price. Empty for none |
| `saleEnds` | Its last day, such as `2027-01-14`, in UTC. The page goes back to `price` by itself afterwards. While it is empty, the page says "for the first two weeks" |
| `checkoutUrl` | The shop's link. While it is empty, the page says "Not on sale yet" |
| `refundDays` | The refund promise. `0` leaves it out |
| `supportEmail` | Shown in the footer once filled in |
| `siteUrl` | The public address without a slash at the end, for search engines and link previews |
| `draft` | `true` keeps the page out of search engines and adds a draft line to the footer |

Pushing to `main` publishes it with GitHub Pages: under Settings, Pages, set the
source to GitHub Actions once.

The Typling and Copyling demos carry the apps' own keyboard tables and link rules,
from `layout.rs` and `Cleaner.swift`. Montserrat is used under the
[SIL Open Font License](src/fonts/OFL.txt).

`src/language-files/` holds the word data inside Typling, published because its
licence, CC BY-SA 4.0, asks for that. When a Typling release changes its models,
copy the new `.rkm` files here before it goes out.

Handyling looks for its updates in this repository's releases. Keep the repository
public and its name unchanged, and publish nothing else as a release.
