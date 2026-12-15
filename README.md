# Atharva Lokhande — React portfolio

The original HTML project remains in the parent folder. This folder is the standalone React/Vite site.

## Run locally

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. Stop the server with Ctrl+C.

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

For Netlify, Vercel or another static host, use `react-portfolio` as the project root, `npm run build` as the build command, and `dist` as the publish directory. Use a Node.js version supported by the installed Vite release (this project was checked with Node 26.10.0). No server or environment secrets are needed.

Only publish `dist`, not the entire repository or the `.qa` folder. The main document uses in-page links, so no routing rewrite is needed for a root-domain deployment.

## Universe entrance

The first visit shows a brief cursor-only uplink status, followed by a command console floating above a photographic, slowly rotating Earth horizon with clouds and blue atmospheric glow. Visitors can type `python atharva.py`, choose **Launch it for yourself**, or skip the intro (Escape also works during the uplink). Curiosity and inference form the introduction's central theme. The intro is remembered for the browser tab's session; the hero's **Replay launch** button opens it again. Deep links and reduced-motion preferences bypass the entrance. The command field is a local visual interaction and never executes system commands or runs a model.

A T-03/T-02/T-01 countdown leads into an interstellar flight: a 7.7-second post-countdown journey: 1.6-second departure, 1.3-second solar approach, 3.5-second interstellar passage and 1.3-second arrival. The launch now uses the same original Earth video shown by Edolus: a local, unmodified 1920 x 1080, 20-second MP4, looped at 0.68x playback speed. The diagonal limb, clouds, lighting and motion are in the footage itself. It is muted and plays inline on phones, pauses when inactive/hidden or reduced motion is requested, and has a matching extracted poster while loading. Original surface maps are retained but no longer loaded. The source and its unspecified reuse-licence status are documented in `public/images/space/earth-orbit-source.md`. The portfolio retains its dark starfield background. One projected starfield remains mounted behind both the intro and portfolio, so the background does not reset at arrival. Depth-based star motion accelerates, creates short exposure streaks, and smoothly decelerates as the original landing composition fades in. Skip Intro, Escape, sound controls, session memory and live reduced-motion changes remain supported. The command and navigation never execute system code.

A quiet entry cue is synthesised locally with Web Audio after a visitor chooses to enter. The sound control remembers a muted preference for the tab's session; nothing autoplays during the uplink and no audio service is contacted.

`LivingStarfield.jsx` renders a shared projected star volume for the entire experience, with slow forward drift, subtle pointer interaction and a small navigation-speed lift. During launch, an additional distant layer adds 420 stars on desktop or 190 on phones; brighter launch stars fade smoothly back to the quieter interior sky on arrival. The background is near-black with restrained blue/coral lighting and no nebula image or WebGL texture pass. Stars pause in hidden tabs, freeze under reduced motion and run at up to 30 fps on touch devices with capped pixel density. No video, GIF, 3D engine or new dependency is needed.

Run the focused launch checks against an existing dev server with:

```powershell
$env:PLAYWRIGHT_BASE_URL = 'http://localhost:5173'
npx.cmd playwright test tests/space-journey.spec.js
```

## Beyond the code

The launch screen offers **Beyond the code**, also available with `python atharva_life.py`. The exact same launch Earth video stays mounted and playing through a gentle compositor-driven zoom capped at 1.65×. Earlier cloud cover and a restrained warm horizon wash bridge into a two-second reveal of the prepared sunset scene, avoiding the former 4.8× enlargement and grey veil. No regional map, replacement globe, second Earth renderer or location caption is used. The roughly 4.2-second entry opens `#life`; Escape, Skip Intro and reduced motion remain supported. The source is fixed-camera footage, so this version does not claim a geographically steerable flight to India. The technical `python atharva.py` route and resting launch playback remain unchanged.

The new scene uses Three.js, instanced city geometry, a branching tree and wind-driven leaves/grass. Moving atmospheric clouds and restrained sunset grading surround a closer rear-view figure and black Scorpio N. The figure keeps the supplied photo's appearance and follows the separate hands-in-pockets pose reference. Photographic transparent assets sit in the 3D landscape, with contact shadows, a soft neck-joint turn and breathing motion; they are not full volumetric human/car models. Desktop and phone use separate physical placements rather than stretching the subjects. Hidden tabs stop rendering, phones render at up to 30 fps, reduced motion freezes ambient movement and skips the zoom, and **Pause wind**, **Skip intro** / Escape during entry, keyboard navigation and links back to the technical portfolio are provided. See [asset notes and generation prompts](public/images/life/ASSETS.md). This is a custom reconstruction of the reference's visual treatment, rather than its original landscape asset.

Focused checks: `npx.cmd playwright test tests/life-portfolio.spec.js tests/earth-cinema.spec.js` (set `PLAYWRIGHT_BASE_URL` to the existing dev server URL when one is running).

The personal scene arranges the left-facing SUV and figure around the sunset, with dense moving grass concealing their ground-contact edges. Distant city lights and stars twinkle independently at restrained speeds. The scene checks cover desktop/phone framing, GPU shader errors, the sunset/sky/night camera journey, and rendered animation stopping/resuming with the pause control and live reduced-motion preference.

The mountain slopes and valley receive shared directional sunset light, sky fill and warm aerial scattering, fading to night with the scroll journey. Near-black foreground grass contrasts with the lit landscape. World-aligned wind gusts bend the blades coherently while leaving roots fixed, and denser grass along the ridge makes the breeze visible against the valley. All ambient effects use the same pausable clock.

Settlements now occupy defined pockets instead of covering the valley: buildings and window lights share the same density mask, leaving open terrain beneath a wider sunset wash. Fine procedural land variation gives the clearings texture. The personal scene's starfield contains 18,000 stars on desktop and 10,000 on phones, with varied colours, brightness and soft point sizes. A restrained drift and scroll-driven sky rotation accompany the existing camera tilt; ambient drift and twinkling respect Pause wind, hidden tabs and reduced motion. The person, SUV, hero text and original launch are preserved.

Phone layouts use a compact introduction above the scenery, fluid name sizing, a shorter **My work** header label, 44 px touch targets, safe-area spacing and less empty space between story sections. The original technical-portfolio label remains available to assistive technology. Small-phone and large-phone touch-navigation checks supplement the existing desktop and 390 px scene tests. Phone framing fits the person and SUV together using the desktop wheel-to-person spacing and relative perspective, with a projected front-tyre contact shadow. Desktop and phones share exactly the same mountain geometry, sampling and world scale. The portrait viewport crops the landscape instead of reshaping its ridges. The phone tree keeps its desktop physical proportions relative to the figure and uses its own left-edge canopy crop, remaining tall without shrinking the person or SUV. The city, sun, person and SUV use their existing framing. Horizontal scrolling is constrained to the viewport. The desktop sun retains its original heading and elevation. On phones it sits left of the figure, aligned with his gaze, rather than matching a screen coordinate that puts it behind him. Phone-only, broken settlement ribbons and scattered homes add restrained depth to the valley. Mobile horizon grading adds a broad, soft sunset glow and subtle distant haze. These mobile shader adjustments do not change the desktop rendering. Desktop city layout, brightness and density are unchanged. The mobile person and SUV sit slightly farther right; the camera retains its existing framing. The SUV body height is calibrated against Mahindra dimensions and the 1.82 m figure, accounting for transparent image padding. The figure retains its established depth and size, with a subtle leftward offset for a roughly 1–2 ft visible gap. Vehicle calibration does not reposition it. The phone contact and footer share a single minimal closing viewport.

## Contact behaviour

**Delivery update:** Netlify builds now use **Netlify Forms**, configured through `netlify.toml` (`VITE_FORM_PROVIDER=netlify`). The hidden declarations in `index.html` register `portfolio-contact` and `life-thought`; these are invisible and do not change the page design. In Netlify, enable **Forms → Enable form detection**, then deploy/redeploy. Add **Forms → Submission notifications → Email** for **atharva10103@gmail.com** for both forms (or all forms), and confirm the recipient if prompted. Check the Forms dashboard as well as email for submissions. These dashboard steps cannot be completed from an undeployed local project. Native Netlify submissions work on the deployed site, not the ordinary Vite development server.

Local development and builds outside Netlify retain FormSubmit. Both providers now use URL-encoded requests, avoiding JSON CORS preflights. A live FormSubmit diagnostic timed out after 35 seconds without a response; frontend changes cannot guarantee its availability. The client stops waiting after 15 seconds, preserves the text, and does not automatically resend an uncertain request. A timeout does not establish that a service discarded the request, so retrying can duplicate a message. The anonymous region lookup remains separately bounded to three seconds and falls back to Unavailable.

The following FormSubmit details apply to the local/fallback provider:

The existing contact form submits to FormSubmit (`https://formsubmit.co/ajax/atharva10103@gmail.com`) in place, without opening an email app or leaving the portfolio. It works on static hosts such as Netlify; no backend, API key, or environment secret is required. `src/ContactForm.jsx` contains the recipient and submission logic. Existing CSS classes, fields, and layout are preserved.

After deploying, send one message through the live form and check **atharva10103@gmail.com**, including Spam, for FormSubmit's activation email. Click its confirmation link if prompted, then submit another message to verify delivery. Service acceptance is not proof of inbox delivery before activation. FormSubmit handles email delivery; submissions and sender details are sent to that third-party service. Its documentation is at https://formsubmit.co/documentation.

Requests time out after 25 seconds, duplicate clicks are blocked while sending, and failed submissions preserve the visitor's message for retry. The sender's email is set as Reply-To. An invisible honeypot filters simple bots. Feedback uses the existing form styles. Automated checks mock the service and do not send real email; live activation and inbox delivery must be confirmed after deployment.

### Anonymous Life notes

The Life page's contact and phone footer socials include **Anonymous note**, opening a separate, themed form view over the existing scene. `src/life/AnonymousThought.jsx` accepts one message (up to 200 whitespace-separated words and 3,000 characters), with no name, email, or Reply-To field. It uses the same FormSubmit recipient and activation process. Both requests omit credentials and browser referrer. The page clearly discloses before the Send button that submission includes an IP-estimated city/region. `src/life/approximateRegion.js` calls `https://free.freeipapi.com/api/v1/json` only on submission, retaining only coarse city, region, and country names for an `approximate_origin` email field. The application does not add raw IP, coordinates, postal codes, or device identifiers to the email, and does not cache the lookup in browser storage. A three-second lookup timeout, blocked request, invalid response, or rate limit produces an Unavailable field without preventing the message from being sent. Closing the form aborts its requests.

This location is an approximate, unverified network estimate and may reflect a VPN or mobile carrier instead of the writer. It cannot establish identity or an exact address, and client-side values can be modified by a visitor. The external providers and host still process network requests; this is not a guarantee of untraceable anonymity. The disclosure links to both providers' privacy policies. FreeIPAPI documents its keyless free endpoint and usage limits at https://freeipapi.com/docs/api-reference/get-ip-info. Tests mock both providers, verify the location-disclosure text and coarse output, and check successful message submission when the lookup is rate limited. They send no real email and perform no live visitor-location lookup.

## Visual checks

```powershell
npx.cmd playwright test
```

The checks use an existing Microsoft Edge installation, start Vite on localhost port 5178 if necessary, and cover desktop, tablet, mobile, image loading, overflow, the hero/header boundary, project filters, keyboard dialogs and navigation. Screenshots are written to `.qa` and are not part of the deployed site. Tests do not send messages.

## Content and assets

- The original edited landscape artwork is `public/images/new1.jpeg`; its file is unchanged.
- Transformers Movie is used for the brand and display headings. Body copy and controls use Manrope/DM Mono with system fallbacks. The supporting fonts load from Google Fonts.
- Font attribution is in `public/fonts/README.txt`; this credit is not itself a grant of licensing rights.
- Certificate labels reflect the actual supplied images; `tech.jpg` is a TechSaksham certificate.
- Project details deliberately have no invented repository/demo links.
- Project cards use locally bundled previews and original project screenshots; engineering screenshots keep their entire image visible.
- Skill detail panels use local Devicon SVGs with attribution/license in `public/icons/tech`; concepts and soft skills use inline line icons. No icon CDN or runtime package is required.


### Mission Archive

Three wide scenes lead: the Smart India Hackathon translation engine, TeamFit and Weapon Recognition. Nine more projects remain under View more. Filters retain all 12 projects, descriptions, technology tags and existing galleries. Projects alternate image and text on desktop, then stack in a single column on tablets and phones with 16:10 previews. Engineering screenshots retain contain sizing and their full image. Hover and keyboard focus provide restrained feedback; existing reveals respect reduced-motion preferences. No dependencies were added. Background stars are sparser throughout the portfolio, with large decorative charts and orbit drawings removed from content sections.

Project-specific external links can be supplied as `githubUrl` and `liveUrl` on each project object in `src/main.jsx`. Valid URLs appear as separate GitHub and Live demo links on cards and in details. Projects without supplied destinations keep their working detail buttons and do not show placeholder external links.

### Skills constellation

The Skills chapter uses `SkillConstellation.jsx` with a lightweight canvas for connections and particles, and native HTML buttons for every skill. Perspective projection, gentle floating and pointer attraction give the map depth without a 3D engine or extra dependencies. `skill-network.js` contains the curated relationships, editable descriptions and overview positions; the existing skill categories remain the source for the complete catalogue.

Hover or keyboard focus previews a skill; click, Enter or Space pins it. Arrow keys move spatially between nodes. Twelve desktop overview nodes (nine on phones), a compact discipline selector and search expose the full catalogue, including skills that share multiple groups. The 220px desktop insight panel shows a short description, three connections and one actual project; on phones it sits below the graph. Project highlighting uses exact technology matches, preserving distinctions between C, C++ and C#.

The phone overview is smaller, with filtered layouts adapting down to 320 px. The map preserves vertical touch scrolling, pauses off screen or in a hidden tab, renders at 30 fps on touch devices, and supports both a pause control and live reduced-motion preferences.

### Interior atmosphere

The shared backdrop uses the launch page's `--space-blue-rgb` for broad blue light, balanced by soft coral light on the opposite edges. Projects, the compact Skills panel, certificate frames and the contact form carry the same restrained surface accents. These lights live in the persistent backdrop and existing surfaces, preserving transparent section joins and the original motion budget.

`src/interior-atmosphere.css` unifies every content section with the launch console: near-black navy, soft blue atmospheric light, muted coral details and translucent-looking dark panels. The former white About, Projects and Certifications backgrounds now join the same sky. Interior headings use clean Manrope typography while the existing hero and brand keep their display face. About facts use an open layout, and original certificate artwork remains unchanged inside dark frames. Section backgrounds and separator rules are transparent so one fixed atmosphere continues through the page. The hero keeps its original portrait asset and framing, with only the lower edge fading into the shared sky. The About photo uses a wider 2:3 portrait frame with a 65% vertical focus, trimming empty roof and some lower shirt area while retaining the face and hair; soft CSS edge masks remove the rectangular photo-card treatment. The launch command, controls and original landing composition are preserved. A single viewport-sized star renderer replaces the former per-section renderers, with hidden-tab pausing and reduced-motion support; no packages are added.

### Achievement milestones and career connections

SIH 2023, Smiths Detection and Endava InSync 2026 lead as three featured milestones. InSync explicitly identifies the Top 10 result and team leadership. The E-Cell competition win remains visible as a compact supporting milestone; existing dates, locations, photographs and video dialogs are retained. `src/milestones.css` controls this hierarchy and subtle pointer lighting.

The previously supplied Shivalesca nebula assets are retained locally but are no longer displayed or loaded by the site. Source, artist and usage terms remain recorded in `public/images/space/achievement-nebula-credits.md`. The launch and portfolio share a near-black starfield with subtle blue/coral lighting, preserving seamless section joins.

`CareerConstellation.jsx` measures actual timeline markers on resize and adds a quiet branching route beside the spaceship. Its drawn progress inherits the existing timeline scroll variable, with no extra scroll loop. Shared stars respond to nearby mouse movement with a small displacement/brightness change and no spawned trail particles. All pointer effects are disabled for reduced motion and touch, and the existing off-screen/hidden-tab behaviour is retained. No dependencies were added.


### Scroll-directed interior

The interior takes inspiration from [Edolus](https://edolus.com/) for spatial continuity, restrained typography and a camera journey through content. The launch page, Earth renderer, command and controls are unchanged by this interior pass. Its solar arrival eases the whole landing composition in with a single continuous fade, keeping the portrait from appearing as a separate entrance.

`InteriorUniverse.jsx` projects an original continuous volume of faint dust behind the existing stars. Native scroll sets the camera position; it eases toward that position and retraces the same space on reverse scroll. Lighting moves with the camera. No wheel or touch gestures are intercepted, and no satellites, planets or new decorative objects are added. The renderer starts only when the portfolio is revealed and is cleared when replaying the launch.

`universe-film.css` restyles the interior chapters with larger, lighter headings, open spacing and consistent blue/coral surfaces. Existing portraits, section order, all skill interactions, certification previews, achievement media and all 12 project records are preserved. Project imagery has bounded parallax; on desktop, the three opening project images briefly stay in frame while their descriptions scroll beside them. Expanded archives remain in normal flow. Engineering screenshots retain their entire image. Motion is disabled under reduced motion; the environment pauses in hidden tabs, caps pixel density at 1.25, and runs up to 30 fps on desktop and 20 fps on touch. No packages or external assets were added.


### Held cinematic chapters

`FilmChapter.jsx` gives each interior chapter a 200-viewport-percent shot (180 on phones). Its stage stays pinned for one screen of scrolling while the camera moves through space. Scroll position controls title arrival, the hold, the departure and camera acceleration; reverse scrolling retraces the shot. Seven introductions preserve the existing content order. Native scrolling remains available throughout, with a Skip this scene link to the chapter content. Direct deep links open the requested content, and reduced motion removes these cinematic introductions entirely.

The existing launch page is unchanged. These are interior scroll scenes, not added satellites or decorative models. The shared space volume has scroll-dependent short exposure trails during camera travel. Existing galleries, skill controls, project filters and certificate verification links remain in the reading sections following each shot.


### Solar arrival

Only the post-launch flight changes: after the existing countdown, a transition-only WebGL camera turns left and moves away from Earth. `DepartureFlight.jsx` reprojects the existing footage onto a spherical depth proxy fitted to its horizon, rather than translating an image rectangle. The photographed sky is excluded from the departure renderer to avoid copying a second horizon; the surface and atmospheric rim share a continuous alpha blend. The original clouds and surface detail stay on the curved surface; nearby photographed surface colours continue outside the source camera capture instead of adding a dark band or stretching video pixels. Near and far stars rotate in 3D and accelerate at different apparent speeds, retaining their new positions after the turn. After a brief stretch of open sky, `SolarPassage.jsx` reveals a distant white Sun on the new heading; Earth and Sun are never shown together. An offset approach carries the Sun's limb past the left edge, rather than travelling into its centre. The Sun retains a pale yellow-white cinematic grade, without shifting into the hero's coral colour. [NASA/SOHO](https://soho.nascom.nasa.gov/explore/faq.html) explains that the Sun is actually white in space; the mild yellow is an artistic choice. The Sun and its remaining glow exit in the first 0.5 seconds of cruise. Three seconds of accelerated travel then lead to the nebula encounter, with longer depth-based star streaks, a restrained widening of the view and smooth deceleration. The separate deep-space leg uses: `InterstellarPassage.jsx` adds projected foreground dust and a softly structured coral-blue nebula. A single small cloud texture is generated locally during the existing countdown and cached for replay; only its perspective and opacity animate. The cloud expands ahead, then fades over the original landing composition as the shared stars decelerate. No downloaded artwork, dependencies, white flash or separate portrait zoom is added. `solar-passage.css` targets only warp/transit/reveal, leaving the ready-state Earth video, 0.68 playback speed, terminal and controls unchanged.

The Sun shader is texture-free. The departure reuses the already-loaded local Earth video; no new image or package is fetched. Both render at native pixel density and roughly 30 fps and pause in hidden tabs. If WebGL is unavailable or lost, a gentle forward zoom/fade replaces the departure, and a gradient replaces the Sun. Skip Intro, Escape, replay and live reduced-motion preferences still exit the sequence. No dependency or image asset was added.


One elapsed flight clock keeps the four stages continuous when rendering is delayed. The 1.6-second departure includes the left turn and distant-source acquisition; apparent solar size then grows with inverse relative distance on final approach. A logarithmic distance path and eased flight progress prevent sudden size changes. Close-up warmth is exposure/colour grading to meet the portfolio palette, not a claim that distance turns sunlight orange. Travel time and distance are compressed for the cinematic transition; this is not a physical Earth-to-Sun flight-time simulation. Desktop/mobile browser checks sample the flight frame by frame to verify perspective-camera rendering without horizontal CSS translation, the gap between Earth and Sun, and the solar limb exiting before the arrival ends.

The solar renderer uses a luminous near-white core, restrained fine granulation, soft limb shading and a layered corona. The arrival uses complementary scene/hero opacity from the same eased flight progress, rather than separate CSS animations, so the landing does not restart its fade on completion or replay. The launch screen and Earth playback are unchanged.

The solar approach maintains forward velocity into the flyby. Decorative star clusters are removed. A gesture-unlocked filtered-noise travel whoosh builds with acceleration and fades on arrival, using the existing sound/mute control and closing with the intro audio context.
