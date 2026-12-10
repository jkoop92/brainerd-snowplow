# SiteHeader

The top bar of every page: the full colour logo at left (84px tall, which keeps it at `logo-min-width`), up to five nav links, and one primary Button. Consumer provides `logoSrc` (the colour logo SVG in `brand/logos/`), `logoSrcDark` (the white logo, swapped in for the dark theme), `links` and `cta`.

Keep the header on `surface` with a `line` bottom border; add `shadow-raised` once the page scrolls. The logo is never smaller than `logo-min-width`. Below 720px the nav collapses and only the logo and CTA remain — pair it with a menu of your own if the site has more than four pages.
