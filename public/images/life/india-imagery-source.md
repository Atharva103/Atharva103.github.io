# Retained source reference only

These regional assets and the historical reconstruction below are no longer used by the transition. Entry now keeps the exact original launch video throughout the zoom and cloud reveal, without a replacement Earth or regional map.

# Maharashtra approach imagery

Local NASA GIBS image exports, downloaded 13 December 2026. No runtime external requests.

- `india-nasa-blue-marble.jpg`: NASA Blue Marble shaded relief/bathymetry composite, 2048 × 1786, about 505 KB.
- `india-nasa-night-lights.jpg`: NASA/NOAA Suomi NPP VIIRS City Lights 2012 composite, matching bounds and resolution, about 397 KB. Historical composite, not live lighting.
- Desktop sources `india-nasa-blue-marble-4k.jpg` and `india-nasa-night-lights-4k.jpg` use the same request with WIDTH=4096, HEIGHT=3572 (1.74 MB and 1.39 MB). The real-time renderer uses these regional detail textures on desktop and phones; the 2048 px exports are retained as source assets. Both use the 4K global Earth texture to limit upload stalls.
- Service: https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi
- Documentation: https://nasa-gibs.github.io/gibs-api-docs/access-basics/
- Attribution: Imagery provided by NASA GIBS, operated by NASA/GSFC/ESDIS. Night lights from NASA/NOAA Suomi NPP VIIRS.

Both requests use WMS 1.1.1, EPSG:4326, BBOX=54,-2,101,39, WIDTH=2048, HEIGHT=1786, FORMAT=image/jpeg. Layer names: `BlueMarble_ShadedRelief_Bathymetry` and `VIIRS_CityLights_2012`.

The transition now renders a sphere in real time instead of displaying a flat map. A curved camera approaches the target from the west/northwest. Shader compilation is asynchronous, repeated hidden frames are skipped, and the original video zoom runs as a compositor animation so texture preparation does not control its frame rate. The global Earth texture (4K) blends into the regional texture through longitude/latitude sampling. Day and night detail share the same coordinates. A directional light establishes a dusk terminator; a separate cloud shell adds depth. All rendering follows the existing transition clock, with no extra animation loop. Location captions are removed. The original launch renderer/video and its playback settings are not changed.

The camera targets the Pune area of Maharashtra, approximately 73.8567°E, 18.5204°N. Its matching image anchor is 42.2483% across and 49.9502% down. Both composites share this anchor, so terrain and city lights remain registered during the zoom.

The launch video is unchanged and continues playing through the first zoom. Cloud cover masks the transition from that existing footage into the georeferenced regional composite. Dusk lighting, moving clouds and the final descent are cinematic compositing, not a claim that the source video is a continuous live flight over Maharashtra. The final cloud pass blends into the existing sunset landscape. Existing cloud texture attribution is in `../space/README.md`.
