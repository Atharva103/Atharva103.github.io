# Earth imagery and reference footage

The current launch uses the original 20-second Earth clip from Edolus, bundled locally as `earth-orbit-edolus.mp4`. Its full-HD imagery, clouds, diagonal horizon and motion are preserved at playback rate 1. See `earth-orbit-source.md` for the exact source, attribution and licence status.

The following maps are retained from the previous shader-based Earth; the launch no longer loads them.

`earth-day-4k.jpg` and `earth-clouds-4k.jpg` use the detailed Earth day and cloud maps from Solar System Scope. These maps are based on NASA imagery and geo-data. Local versions are reduced from 8192 x 4096 to 4096 x 2048 using high-quality bicubic resampling and JPEG quality 94. The shader preserves natural surface colour and continuous cloud-mask gradients, with anisotropic filtering for detail along the horizon.

- Source and attribution: Solar System Scope / INOVE, https://www.solarsystemscope.com/textures/
- Day map: https://www.solarsystemscope.com/textures/download/8k_earth_daymap.jpg
- Cloud map: https://www.solarsystemscope.com/textures/download/8k_earth_clouds.jpg
- License: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/
- Changes: resized and re-encoded; projected onto a globe with atmospheric lighting. No endorsement implied.

`earth-day-8k.webp` is an 8192 x 4096 WebP conversion of the original day map at quality 94. Capable desktop GPUs use it for finer surface detail; phones and lower-memory devices retain the 4K source. Source and CC BY 4.0 attribution are the same as above.

`EarthHorizon.jsx` projects this texture onto a sphere using a small WebGL shader. The globe turns once every 300 seconds; blue atmospheric scattering and a soft outer halo follow the horizon. Only the visible cap is rendered, at up to 2x device pixel density. Rendering pauses when the tab is hidden; rotation pauses when inactive or reduced motion is requested.

`earth-apollo17.webp` remains the rotating photographic fallback when WebGL is unavailable or its context is lost. It is NASA's The Blue Marble, photographed by the Apollo 17 crew on 7 December 1972.

- Original: https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg
- File: https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg
- Credit: NASA / Apollo 17 crew. Public domain; no endorsement implied.
- Resized from 3000 x 3002 to 2398 x 2400 and encoded as WebP.
