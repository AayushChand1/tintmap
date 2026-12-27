<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logo/tintmap-logo-on-dark.svg">
    <img src="logo/tintmap-logo.svg" alt="Tintmap" width="320">
  </picture>
</p>

<p align="center"><b>Turn any logo or flag into a map poster of any place in the world.</b></p>

<p align="center"><a href="https://aayushchand1.github.io/tintmap/"><b>Open Tintmap</b></a></p>

![Tintmap showing a poster of Kathmandu in the colors of Nepal's flag](images/screenshot.jpg)

Tintmap finds the three main colors in an image and uses them to draw a map. Pick a place, adjust the look, and download a PNG ready to print. It's free, with no account or API key.

## What you can do

- **Use any colors.** Upload, drop or paste a logo, choose a country's flag, or set each color yourself.
- **Go anywhere.** Search for a city, an address or coordinates. The colors switch to that country's flag.
- **Blend two homes.** Put two places in one poster, each half in its own flag's colors.
- **Change the style.** Pop, Bold, Noir, Atlas, Ink or Blueprint, with control over roads, labels and buildings.
- **Choose the layout.** Full page, framed or circle, portrait or landscape, in 2:3, 3:4, 4:5, A size or square.
- **Make the text yours.** Edit the title and subtitle, and pick from six title fonts.
- **Print it.** Download sizes go up to 5400 × 7200 px, which prints at 18 × 24 in.

It works on computers and phones, in light and dark mode. Your design is saved in your browser, and you can undo any change.

![Two homes: Kathmandu and New York blended into one poster](images/two-homes.jpg)

## Run it on your computer

Download this repository and double-click `index.html`. There's nothing to install or build, but you need an internet connection for the maps.

## Privacy

Images you upload stay in your browser. What you type in the place search is sent to the search services listed below, and the maps, fonts and some flags load from other websites.

## How it's built

Plain HTML, CSS and JavaScript, with no framework.

| Path | What's in it |
|---|---|
| `index.html` | The page |
| `css/styles.css` | The design, with its main colors at the top |
| `js/` | One file for each part of the tool, such as `palette.js`, `map.js`, `two-homes.js` and `download.js` |
| `logo/` | The Tintmap logo in several versions |
| `images/` | The street background and these screenshots |

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Map tiles by [OpenFreeMap](https://openfreemap.org), based on [OpenMapTiles](https://openmaptiles.org)
- Map drawing by [MapLibre GL JS](https://maplibre.org)
- Place search by [Photon](https://photon.komoot.io) and [Nominatim](https://nominatim.org)
- Flags from [flag-icons](https://github.com/lipis/flag-icons)

Please keep the map credit line that's printed on each poster.

Made by [Aayush Chand](https://aayush-chand.com.np/).
