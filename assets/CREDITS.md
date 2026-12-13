# Asset credits

- `marshes-1972.png`: USGS EROS Earthshots, Landsat 1 MSS false-colour mosaic acquired **1–2 August 1972**, paths/rows 178/38 and 179/39, covering the Mesopotamian Marshes and surrounds. Credit U.S. Geological Survey. [Earthshots record](https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq) · [Original unlabelled PNG](https://eros.usgs.gov/sites/eros.usgs.gov/files/2022-09/1972_IraqIntro.png) · [USGS reuse policy](https://www.usgs.gov/faqs/are-usgs-reportspublications-copyrighted). USGS-produced material is in the US public domain. The source file is unchanged, with SHA-256 `1D3A7B286503835B8881F497DF0DCC5D95C0EDBCD1CC3CBEC21856C3D1D4F695`. The campaign habitat masks are separate artistic illustrations. They do not classify the 1972 image.

- Office illustration (`office.png`): generated for this project with OpenAI ImageGen and downsampled at runtime. Fictional scene. Content licence pending team confirmation.
- Wetland scene, portraits, schematic and interface sounds: generated at runtime by project code with AI assistance.
- `marshes-2002.jpg` and `marshes-2007.jpg`: NASA Earth Observatory satellite images by Robert Simmon and Jesse Allen using NASA Goddard LAADS data. Delivered at reduced width, with no other edits. [Source and original captions](https://science.nasa.gov/earth/earth-observatory/reclaiming-mesopotamias-marshes-38409/) · [NASA media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).

## Country overview

The overview uses NASA GIBS Blue Marble Next Generation, an August 2004 MODIS composite credited to Reto Stöckli, NASA Earth Observatory. The local JPEG is a geographic WMS export (EPSG:4326, 33–54°E and 25–40°N). It provides geographical context. The 1972 mosaic appears only in the historical record.

[NASA GIBS map export](https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=BlueMarble_NextGeneration&STYLES=&FORMAT=image/jpeg&CRS=EPSG:4326&BBOX=25,33,40,54&WIDTH=1344&HEIGHT=960) · [NASA imagery usage](https://www.nasa.gov/nasa-brand-center/images-and-media/)

The overview boundary is from [Natural Earth 1:110m Admin 0](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/), public domain.

The surrounding atlas imagery uses the same GIBS layer and date. The lower-resolution EPSG:4326 export extends from 11.5–75.5°E and 11.5–53.5°N so tall screens retain geographical context.

## Continuous map

The playable map uses one August 2004 Blue Marble composite in EPSG:4326. Local WebP tiles cover the existing wide and country footprints plus a detail request at 45–49°E, 30–33°N, sampled at 200 pixels per degree. Zoom beyond that grid magnifies the same observations. The 1972 image remains historical evidence. Habitat boundaries and numbered locations illustrate the campaign.

Character portraits are original procedural illustrations of fictional characters, drawn by project code with AI assistance.

## Interface type

[Cinzel](https://github.com/google/fonts/tree/main/ofl/cinzel) and [Source Sans 3](https://github.com/google/fonts/tree/main/ofl/sourcesans3) are bundled as local variable TTF fonts. Their SIL Open Font License notices are included in [assets/fonts](fonts/). Map interface glyphs and seeded habitat textures are original project graphics.

The field interface also includes [Alegreya Sans](https://github.com/google/fonts/tree/main/ofl/alegreyasans) and [IBM Plex Sans Condensed](https://github.com/google/fonts/tree/main/ofl/ibmplexsanscondensed). Both are bundled locally with their SIL Open Font License notices.

## Report audio and detail layer

The eight English dialogue clips were synthesized locally using sherpa-onnx and Piper en_GB-vctk-medium. Speaker IDs are 95 (Hassan), 107 (Noor), 90 (Mariam), and 82 (Omar). The crowd cue mixes filtered fragments of these clips. Training corpus: [CSTR VCTK Corpus, Yamagishi, Veaux and MacDonald](https://datashare.ed.ac.uk/handle/10283/3443), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

detail-2004.png is a 1600 by 1200 [NASA GIBS Blue Marble export](https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=BlueMarble_NextGeneration&STYLES=&FORMAT=image/png&CRS=EPSG:4326&BBOX=30,45,33,49&WIDTH=1600&HEIGHT=1200) at the same geographic bounds as the detail tiles above. The larger export samples the same MODIS composite.

Additional Piper VCTK visitors: Layla (85), Sami (60). Camel and sheep calls are original synthesized effects.

Mina’s cow call, the seasonal and completion cues and the original background score are synthesized for this game. Report speech is rendered in phrases with individual pacing.

## After the Headlines film and demo

The film reuses the credited USGS and NASA plates above. Opening gameplay uses the 2004 NASA GIBS imagery and fictional overlays. Roman capitals are rasterised at runtime from the local Cinzel font. Body copy uses IBM Plex Sans Condensed. Both include local OFL notices.

The production used AI assistance for code, writing and design. The English narrator in ending-speech.mp3 is synthesized using the same local Piper VCTK model and corpus credit above, speaker 107. The recording uses custom timing and sequencing. The original score in ending-score.mp3 uses procedurally generated tones with decaying harmonics. The demo combines browser footage with the film audio tracks. No third-party music or game artwork was imported.
