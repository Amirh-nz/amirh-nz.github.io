# Personal Website + Interactive Flood Simulation

## Project Structure

```text
index.html
projects.html
publications.html
about.html
    Main website pages

admin.html
    Content management panel (no coding required)

content/
    content.js
    All website text and content (generated and managed by the admin panel)

assets/
    css/
        site.css
        admin.css

    js/
        site.js       Renders navigation, footer, and pages using content.js
        hero.js       Water animation using Three.js (homepage)
        weather.js    Weather widget (IP-based or precise location)
        admin.js      Admin panel functionality

apps/
    flood-simulator/
        index.html
        css/
            simulator.css
        data/
            flood-data.js    HEC-RAS simulation results

        js/
            loader.js        Decodes simulation data and loads modules in sequence
            dem.js
            mesh-grid.js
            scene.js
            terrain.js
            water.js
            particles.js
            vegetation.js
            markers.js
            playback.js
            chart.js
            controls.js
            probe.js
            main.js
```

## Running the Website

Upload the files to any static hosting platform, such as GitHub Pages, Netlify, or Vercel.

Alternatively, run the project locally for testing from its root directory:

```bash
python3 -m http.server 8000
```

Then open:

http://localhost:8000

Precise browser geolocation requires HTTPS.

## Content Management

1. Open `admin.html` to edit website text, projects, and publications. Changes are immediately saved as drafts in your browser and can be previewed on the website.
2. To publish your changes, go to the **Publish** tab and choose one of the following options:
   - Download the updated `content.js` file and replace the existing file in the repository.
   - Publish directly to GitHub using a GitHub token.

**Security Note:** The `admin.html` page is not password-protected. Anyone can open it, but edits are saved only as drafts in their own browser. Nothing is published without your GitHub token.

For direct publishing, create a GitHub token with **Contents** permissions, restricted to this specific repository only.

## Weather and Privacy

The approximate location of visitors is determined using their IP address through the `ipwho.is` service, with `ipapi.co` as a fallback if the primary service fails.

Weather information is retrieved from Open-Meteo.

This means visitors' IP addresses are sent to these external services. If necessary, disclose this data processing in the website's Privacy Policy.
