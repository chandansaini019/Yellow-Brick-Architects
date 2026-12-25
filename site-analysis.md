# Yellow Brick Architects — Website Analysis & Extracted Data

Source URL: `https://www.yellowbrickarchitects.com/home`  
Platform: Google Sites (custom HTML/CSS widgets embedded via `atari-embeds` iframes)

---

## 1. Site Architecture & Page Inventory

The site has **5 top-level pages** in the navigation bar (`HOME`, `ABOUT US`, `OUR SERVICES`, `PROJECTS`, `CONTACT`):

1. **Home (`/home`)** — Full single-page overview containing every major section:
   - **Header & Hero Banner**: Top bar with brand logo (`brand-logo-navbar.png`), 5 navigation links, and search icon; full-width 3-panel elevation collage (`hero-banner-home.jpg`) with centered `Yellow Brick Architects` overlay (`brand-logo-hero-overlay.png`) and animated accent (`accent-hero-home.gif`).
   - **Start Your Order**: Warm light-gray (`#EFEEEA`) section with heading `START YOUR ORDER` and 2 wide CTA buttons linking to Razorpay checkout:
     - `FLOOR PLAN DESIGN` → `https://rzp.io/rzp/hvb4U5ix`
     - `ELEVATION DESIGN` → `https://rzp.io/rzp/oWedk1j`
   - **Portfolio Showcase — 3D Elevations**: 6 high-res elevation renders arranged in two 3-column rows (`elevation-01` to `elevation-06`).
   - **Portfolio Showcase — 2D Floor Plans**: 3 architectural floor plan sheets (`floor-plan-01` to `floor-plan-03`), arranged 2 on top and 1 centered below.
   - **Vision Tagline Banner**: Full-width `#D4C874` band reading *"ARCHITECTURE THAT REFLECTS YOUR VISION AND ELEVATES YOUR LIFESTYLE."* paired with `accent-city-buildings.gif`.
   - **About Us**: 2-column section with `about-bricks-home.gif` on the left and 3 paragraphs of studio copy on the right.
   - **Our Services**: `#D4C874` section header + 8 numbered dark cards (`01.` to `08.`) in a 3+3+2 grid.
   - **Contact Us**: `#D4C874` section header + 2 dark cards (`Office Address` and `Call Us`).
   - **Footer CTA Banner**: `#D4C874` band with *"READY TO BUILD YOUR DREAM SPACE?"*, phone numbers, `accent-footer-smiley.gif`, a floating **Start Your Project Today** WhatsApp button, and a **Call Us Now** button.
   - **Copyright Footer**: `© 2026 by Yellow Brick Architects.`
2. **About Us (`/about-us`)**: Subpage hero (`ABOUT US` animated title + gold underline + `accent-hero-about.gif`) + About Us split section (`about-bricks-page.gif`) + footer.
3. **Our Services (`/our-services`)**: Subpage hero (`OUR SERVICES` + `accent-hero-services.gif`) + `OUR SERVICES` heading + all 8 service cards (`01.` to `08.`) + footer.
4. **Projects (`/projects`)**: Subpage hero (`PROJECTS` + `accent-hero-projects.gif`) + currently empty content area + footer.
5. **Contact (`/contact`)**: Subpage hero (`CONTACT` + `accent-hero-contact.gif`) + 2 contact cards (`Office Address: Mohkampur, Dehradun, Uttarakhand, India 248005` and `Call Us`) + footer.

---

## 2. Current Design & UX Weaknesses (Why the Redesign Helps)

1. **Fragmented Visual Language**: The site mixes Google Sites' dated flat beige/olive defaults (`#EFEEEA`, `#D4C874`, `Open Sans` / `Roboto Condensed`) with dark modern embedded HTML widgets (`#1D1D1D` / `#252525`, `#FFC400` gold, `Outfit` / `Poppins` / `Montserrat`), creating jarring transitions between sections.
2. **Iframe Clipping & Broken Responsiveness**: All service cards, page titles, contact cards, and CTA buttons live inside separate Google Sites `atari-embeds` iframes. On `/our-services`, cards `04–06` are clipped at the bottom edge of their iframe container and `07–08` are pushed below the visible fold. Fixed widths (`340px`) and hardcoded heights don't scale smoothly across breakpoints.
3. **Low Visual Polish & Missing Interactivity on Portfolio**: The 6 elevation images and 3 floor plans have no lightbox/zoom modal (essential for reading room dimensions on floor plans!), inconsistent aspect ratios, and no project labels or hover details.
4. **Subtle Content Inconsistencies**:
   - Home's `Office Address` card lists `Dehradun, Uttarakhand, India 248005`, while `/contact` includes `Mohkampur, Dehradun, Uttarakhand, India 248005`.
   - `/projects` is currently an empty placeholder page even though 9 portfolio images already exist on `/home`.
   - Multiple mismatched fonts (`Open Sans`, `Roboto Condensed`, `Outfit`, `Montserrat`, `Poppins`, `Arial`) and unstyled `Google Sites` footer/info badge.
   - `brand-logo-navbar.png` uses white lettering with thin dark outline that can lose contrast depending on navbar background/scroll state.

---

## 3. Extracted Copy & Links

- **Studio Description (About Us)**:
  > Yellow Brick Architects is an architecture studio focused on creating modern, functional, and timeless spaces. We believe great architecture begins with thoughtful planning, where design meets purpose.
  >
  > From residential homes to commercial projects, we deliver smart architectural solutions with attention to detail, efficient space planning, and contemporary design. Every project is crafted to reflect our client's vision while ensuring practicality, quality, and lasting value.
  >
  > **Designing spaces. Building trust. Creating architecture that lasts.**
- **Services (01–08)**:
  1. `01.` House Planning
  2. `02.` House Elevation
  3. `03.` Structure Design
  4. `04.` Vastu Consultation
  5. `05.` Interior Design
  6. `06.` 3D Visualization
  7. `07.` Walkthrough Animation
  8. `08.` Electrical & Plumbing
- **Order & Action Links**:
  - Floor Plan Design (Razorpay): `https://rzp.io/rzp/hvb4U5ix`
  - Elevation Design (Razorpay): `https://rzp.io/rzp/oWedk1j`
  - WhatsApp CTA (`Start Your Project Today`): `https://wa.me/917983284081?text=Hello%20Yellow%20Brick%20Architects,%20I%20want%20to%20discuss%20my%20project.`
  - Phone 1: `+91 79832 84081` (`tel:+917983284081`)
  - Phone 2: `+91 70175 67407` (`tel:+917017567407`)
  - Address: `Mohkampur, Dehradun, Uttarakhand, India 248005`

---

## 4. Extracted Original-Quality Images (`assets/images/`)

All **23 unique images** were fetched directly at their full original resolution (`=s0`, bypassing Google Sites' `=w1280` downscaling):

| File | Role | Dimensions | Size |
| :--- | :--- | :--- | :--- |
| `brand-icon.png` | Brick logo mark / favicon | 2048×2048 | 193 KB |
| `brand-logo-navbar.png` | Navbar wordmark + brick icon | 2048×364 | 131 KB |
| `brand-logo-hero-overlay.png` | Hero center wordmark overlay | 2048×796 | 1.49 MB |
| `hero-banner-home.jpg` | Home hero 3-elevation collage | 2048×610 | 195 KB |
| `hero-banner-subpages.jpg` | Subpage hero collage + floor plan | 2048×610 | 206 KB |
| `elevation-01.jpg` | Elevation render 1 | 1638×1810 | 609 KB |
| `elevation-02.jpg` | Elevation render 2 | 1431×1580 | 545 KB |
| `elevation-03-kothari-villa.jpg` | Elevation render 3 (Kothari Villa) | 944×1042 | 229 KB |
| `elevation-04.jpg` | Elevation render 4 | 1613×2048 | 2.25 MB |
| `elevation-05.jpg` | Elevation render 5 | 851×1080 | 192 KB |
| `elevation-06.jpg` | Elevation render 6 | 1638×2048 | 1.97 MB |
| `floor-plan-01.jpg` | Floor plan sheet 1 | 2048×1329 | 447 KB |
| `floor-plan-02.jpg` | Floor plan sheet 2 | 2048×1329 | 391 KB |
| `floor-plan-03.jpg` | Floor plan sheet 3 | 2048×1329 | 454 KB |
| `about-bricks-home.gif` | Animated brick stack (Home) | 729×720 | 1.12 MB |
| `about-bricks-page.gif` | Animated brick stack (About page) | 827×720 | 1.27 MB |
| `accent-hero-home.gif` | Home hero animated accent | 91×150 | 85 KB |
| `accent-city-buildings.gif` | Vision banner isometric city | 121×120 | 577 KB |
| `accent-footer-smiley.gif` | Footer CTA smiley | 111×150 | 161 KB |
| `accent-hero-about.gif` | About hero blue bird | 150×147 | 363 KB |
| `accent-hero-services.gif` | Services hero isometric cube | 150×148 | 167 KB |
| `accent-hero-projects.gif` | Projects hero worker | 141×96 | 456 KB |
| `accent-hero-contact.gif` | Contact hero paper plane | 150×127 | 31 KB |
