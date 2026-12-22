// The public front page of 0000th.ai while the studio site is being built.
// The Worker returns it for "/" so it needs no build step. The desk is at /desk.
export const PLACEHOLDER = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#ffffff">
<title>0000</title>
<link rel="icon" href="/0000.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage-grotesque-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:"Bricolage Grotesque";font-weight:700;font-display:swap;src:url("/fonts/bricolage-grotesque-latin-700-normal.woff2") format("woff2")}
:root{--page:#fff;--ink:#111;--splash:#1a2fb0;--mar:clamp(20px,4.5vw,64px)}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:var(--page);color:var(--ink);font-family:"Bricolage Grotesque",ui-sans-serif,system-ui,sans-serif;font-weight:700;display:grid;grid-template-rows:auto 1fr;min-height:100svh}
header{display:flex;justify-content:space-between;align-items:center;padding:var(--mar) var(--mar) 0}
.device{width:44px;height:44px;display:block}
.mail{display:grid;place-items:center;width:44px;height:44px;font-size:26px;line-height:1;text-decoration:none;border-radius:4px}
.mail:focus-visible{outline:3px solid var(--splash);outline-offset:3px}
main{display:flex;align-items:flex-end;padding:0 var(--mar) var(--mar)}
h1{margin:0;font-size:clamp(96px,27vw,440px);line-height:.8;letter-spacing:-.04em;display:flex;align-items:flex-end}
.cur{display:inline-block;width:.3em;height:.72em;margin-left:.08em;background:var(--splash);animation:blink 1.1s steps(1) .6s 4}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.cur{animation:none}}
</style>
</head>
<body>
<header>
<svg class="device" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 4v40M31 4v40M4 17h40M4 31h40" stroke="#111" stroke-width="2.5" stroke-linecap="square"/><g fill="none" stroke="#1a2fb0" stroke-width="2.5"><ellipse cx="9" cy="9" rx="3.4" ry="4.6"/><ellipse cx="39" cy="9" rx="3.4" ry="4.6"/><ellipse cx="9" cy="39" rx="3.4" ry="4.6"/><ellipse cx="39" cy="39" rx="3.4" ry="4.6"/></g></svg>
<a class="mail" href="mailto:bronsonr@umich.edu" aria-label="Email 0000">&#9993;&#65039;</a>
</header>
<main><h1>0000<span class="cur" aria-hidden="true"></span></h1></main>
</body>
</html>
`;
