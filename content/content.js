/* Default site content. The admin panel edits a copy of this and can publish it back to this file. */
window.SITE_CONTENT = {
  "version": 1,
  "site": {
    "name": "Amirhossein Nazari",
    "role": "Water resources engineer and researcher",
    "intro": "I study how floods move through catchments and build tools that make the results easy to explore.",
    "email": "you@example.com",
    "location": "Amsterdam, Netherlands",
    "socials": [
      { "label": "Google Scholar", "url": "https://scholar.google.com/" },
      { "label": "ORCID", "url": "https://orcid.org/" },
      { "label": "LinkedIn", "url": "https://www.linkedin.com/" },
      { "label": "GitHub", "url": "https://github.com/" }
    ]
  },
  "pages": {
    "projects": { "lede": "Models, tools and visualisations from my work on hydrology and flood risk." },
    "publications": { "lede": "Journal articles, conference papers and reports." },
    "about": { "lede": "A short introduction to who I am and what I work on." }
  },
  "about": {
    "paragraphs": [
      "I am a researcher working on flood hydraulics and water resources. My work combines two-dimensional hydrodynamic modelling, remote sensing and interactive visualisation.",
      "I like turning model output into something people can open, scrub through and question. That is why many of my projects end as small web tools."
    ],
    "interests": ["Flood modelling", "HEC-RAS 2D", "Hydrology", "Remote sensing", "Data visualisation"],
    "timeline": [
      { "period": "2024 to now", "title": "Researcher", "place": "Your institution" },
      { "period": "2021 to 2024", "title": "MSc, Water Resources Engineering", "place": "Your university" }
    ]
  },
  "projects": [
    {
      "id": "flood-interactive-simulation",
      "title": "Flood Interactive Simulation",
      "year": "2025",
      "status": "Live demo",
      "summary": "A 3D playback of a HEC-RAS 2D unsteady flood simulation that runs in the browser.",
      "description": "The model results are packed into a single compressed file and drawn as a terrain with a moving water surface. You can switch between depth and velocity colouring, follow flow streaks, scrub the hydrograph, and click anywhere on the map to read water depth and speed at that point.",
      "tags": ["HEC-RAS 2D", "Three.js", "WebGL", "Flood modelling"],
      "link": "apps/flood-simulator/index.html",
      "linkLabel": "Open the simulation"
    }
  ],
  "publications": [
    {
      "title": "Your first publication title goes here",
      "authors": "Your Name, Co-author Name",
      "venue": "Journal or conference name",
      "year": "2025",
      "type": "Journal article",
      "link": "https://doi.org/"
    }
  ]
};
