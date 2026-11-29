# heatherandjack

Wedding website for Heather Baier and Jack Gabriel, October 30, 2027, at Lydia Mountain Pavilion in Stanardsville, Virginia.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `story.html` | Our Story: scrolling story map |
| `party.html` | Wedding Party |
| `stay.html` | Travel & Stay |

**See [UPDATING.md](UPDATING.md) for how to add photos, edit the story map, and change the text.**

## Editing the words

All of the site's text lives in **`content.md`**. Edit it and refresh; no HTML needed. The comment at the top of that file explains the format:

- `## key` starts a section (don't rename keys).
- `Field: value` lines at the top of a section fill in headings, dates, button labels.
- Everything after is normal Markdown.
- `### Heading` starts a repeated item (a person, an event, a hotel). Add or remove as many as you like.

## Other files

- `site.css`: shared styles and colors.
- `site.js`: the watercolor mountain headers, the small maps, and the `content.md` loader.
- `storymap-data.json`: Census state and county outlines (Albers USA) used by the maps.
- `map.csv`: the story map's stops (places, dates, zoom, photos, story text).
- `photos/`: engagement, wedding party, story map, and scenery photos.

## Running locally

The pages load `content.md` and the map data with `fetch`, so open them through a local server rather than by double-clicking:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Publishing

The site is plain static files, so GitHub Pages works as-is: Settings → Pages → deploy from the branch, root folder. `.nojekyll` makes sure `content.md` is served as a raw file.
