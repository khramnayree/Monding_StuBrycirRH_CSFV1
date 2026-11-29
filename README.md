# [Nickname]'s Portfolio — JSON-Driven Portfolio Website

## Author
[Full Name]

## Repository
[https://github.com/your-username/your-repository]

## Live Site
[https://your-username.github.io/your-repository/]

## Description
A personal portfolio styled like a black, white and red poster collage: giant condensed type, a red sun with crosshair lines, a sticker-style portrait, a polaroid, and Japanese accents. All content (profile, interests, goals, skills, projects, education, contact details and social links) is stored in `data/portfolio.json`. JavaScript loads it with `fetch()` and builds every section dynamically, so new projects, skills, education records or social links are added by editing the JSON only. The site has six sections (Home, About, Skills, Work, Education and Contact), a dark and a light theme, and works on desktop, tablet and phone.

## Technologies
- HTML5 (semantic structure)
- CSS3 (Flexbox, Grid, media queries, custom properties, container query units)
- Vanilla JavaScript (`fetch()`, `async/await`, `try/catch`, DOM rendering, `IntersectionObserver`, Clipboard API, `localStorage`)
- JSON (static data file)
- GitHub and GitHub Pages

## Features
- All portfolio content rendered from JSON, with loading and error messages
- Responsive layout for desktop, tablet and phone, with a mobile menu
- Dark / light theme toggle that remembers your choice
- Active navigation that highlights the current section while scrolling
- Floating "back to top" button
- Keyboard focus styles and reduced-motion support

## Screenshots

**Desktop**

![Desktop view](images/screenshot-desktop.png)

**Mobile**

![Mobile view](images/screenshot-mobile.png)
