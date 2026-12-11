# Updating the site

A cheat sheet for the three things you'll change most: **photos**, **the story map**, and **the words**. After any change, commit and push; GitHub Pages updates in a minute or two.

> GitHub Pages file names are **case-sensitive**: `Eng1.JPG` and `eng1.jpg` are different files. When something doesn't show up, check the spelling and capitalization first.

---

## 1. Photos

Everything goes in the `photos/` folder:

```
photos/
├── engagement/   home page photo row
├── party/        wedding party portraits
├── story/        story map stops
└── scenery/      Blue Ridge photos used around the site
```

### Engagement photos (home page)

Drop files with these exact names into `photos/engagement/`:

| File | Where it shows |
| --- | --- |
| `eng1` | left |
| `eng2` | middle |
| `eng3` | right |

- Any of `.jpg`, `.jpeg`, `.png`, or `.webp` works (e.g. `eng1.png`).
- A slot with no photo is simply hidden, and the whole row stays hidden until at least one exists.
- Portrait (tall) photos fit best; they're cropped to a 4:5 frame.

### Wedding party portraits

1. Put the photo in `photos/party/`, e.g. `photos/party/jane.jpg`.
2. In `content.md`, add a `Photo:` line to that person:

   ```
   ### Jane Smith
   Role: Maid of Honor
   Photo: photos/party/jane.jpg
   ```

### Story map photos

1. Put the photo in `photos/story/`, e.g. `photos/story/bowlero.jpg`.
2. In `map.csv`, put that path in the row's **Photo** column: `photos/story/bowlero.jpg`.

You can also paste the GitHub link to the file (the `https://github.com/heatherbaier/heatherandjack/blob/master/photos/story/bowlero.jpg` you get from clicking the file on GitHub); the site turns it into a working image link.

### Keep photos a reasonable size

Phone photos can be 5–10 MB each, which makes the site slow. Aim for about **2000 px on the long side** and under **1 MB**. (On a Mac, Preview → Tools → Adjust Size; or any online "resize image" tool.)

---

## 2. The story map: `map.csv`

Each row is one stop, in the order they appear. Edit it in Excel, Numbers, or Google Sheets (File → Download → CSV) and replace the file. Keep the header row exactly as is.

| Column | Required? | What it does |
| --- | --- | --- |
| **Location Name** | yes | Card title and the pin's label. |
| **Description** | yes | The italic line under the title. |
| **Coordinate** | yes | `latitude, longitude` (e.g. `38.3358, -78.4848`). Right-click a spot in Google Maps to copy it. |
| **Zoom** | yes | `General` (regional view, zoom 9) or `Exact` (street level, zoom 16). Or a web-map zoom number from 3 (whole country) to 18 (single buildings); 12–13 shows a whole town. |
| **Date** | yes | Small heading above the title (e.g. `Fall 2022`). |
| **Photo** | optional | Path to a photo, e.g. `photos/story/midland.jpg`. Leave blank for no photo. |
| **Story** | optional | A paragraph for the card. Markdown works (`**bold**`, `*italic*`, links). |
| **Big Photo** | optional | `yes` adds a full-screen photo moment right after this stop, using its Photo. |
| **Route From** | optional | Blank = the dashed route comes from the row above. `start` = begin a new line here (used for Jack's birthplace). Names separated by `;` = draw a line from each of those stops (used to join both lines at William & Mary). |

- **Adding a stop:** add a row where it belongs in the order.
- **Removing a stop:** delete the row. If another row's Route From names it, update that too.
- The **last row** is treated as the wedding: it gets the copper pin and the Travel & Stay button.

---

## 2b. The weekend map: `stay-map.csv`

The interactive map on the Travel & Stay page (events and wedding party cabins) reads `stay-map.csv`. One row per place:

| Column | What it does |
| --- | --- |
| **Name** | Shown in the list and the pin's popup. |
| **Type** | `Event` (copper circle) or `Cabin` (blue square). |
| **Label** | The line under the name, e.g. who's staying there or the event's day and time. |
| **Coordinate** | `latitude, longitude`. Right-click the spot in Google Maps and click the numbers to copy them. Leave blank and the place is listed as "location coming soon" and left off the map. |
| **Link** | Optional link for the popup, e.g. the cabin's listing page. |

Places with the same coordinate share one pin (the Welcome Party and Reception are both at the pavilion). The map zooms to fit whatever has coordinates.

Keep reservation numbers and anything private out of this file: the site is public.

## 3. The words: `content.md`

Every heading, paragraph, schedule item, wedding party member, hotel, and FAQ-style list on the site comes from `content.md`. The comment at the top of that file explains the format. Short version:

- `## key` starts a section. Don't rename these.
- `Field: value` lines at the top fill in short bits (headings, dates, button labels).
- Then normal Markdown for paragraphs.
- `### Heading` starts a repeated item (one person, one event, one hotel). Add or delete freely.

Common jobs:

- **Vendors:** under `## party.vendors`, replace each `[Business name]` and add `Link:` with their website or Instagram so the name becomes clickable.
- **Schedule times:** under `## home.schedule`, add `Time: 4:30 pm` to an event. Until then it shows "Time to come".
- **Turn the RSVP button on:** in each page's header, the real RSVP link is commented out next to the "RSVP coming soon" label. Swap them once the form exists. The label text itself is `## nav` → `RSVP:` in `content.md`.

---

## 3b. Things to Do page

Each place is a `###` item under `## todo.places` in `content.md`:

```
### Example Trail
Category: Hiking
Distance: 25 min drive from the venue
Photos: photos/todo/trail-1.jpg, photos/todo/trail-2.jpg, photos/todo/trail-3.jpg
Link: https://www.example.com

A short description.
```

- Put the photos in `photos/todo/`. One, two or three photos each; with none, the card shows "Photos coming soon".
- Instead of `Distance:`, you can give `Coordinate: latitude, longitude` and the page shows the straight-line miles from the venue.
- Places that share a `Category` get a filter button at the top of the page.

## 4. Checking changes before you push

The site reads its files with `fetch`, so it won't work by double-clicking `index.html`. From the repo folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
