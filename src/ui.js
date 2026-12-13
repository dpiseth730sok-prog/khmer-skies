import './ui.css'
const icons = {
  temple:
    'M2 21h28M3 18h26M6 18v-5l2-4 2 4v5m4 0V8l2-6 2 6v10m4 0v-5l2-4 2 4v5M5 14h6m10 0h6M13 9h6M12 13h8M8 16h16',
  sound: 'M3 10h4l5-5v14l-5-5H3zM16 9q3 3 0 6M19 5q7 7 0 14',
  muted: 'M3 10h4l5-5v14l-5-5H3zM16 10l5 5m0-5-5 5',
  bag: 'M4 21V9a4 4 0 014-4h8a4 4 0 014 4v12H4ZM9 5V2h6v3M8 21v-7h8v7M8.5 10h7',
  help: 'M9 8.5a3.2 3.2 0 116.1 1.4c-.8 1.7-3.1 1.8-3.1 4M12 17.4v.2M22 12a10 10 0 11-20 0 10 10 0 1120 0',
  full: 'M9 4H4v5m16 0V4h-5m0 16h5v-5M4 15v5h5',
  ticket: 'M2 6h20v4a2 2 0 000 4v4H2v-4a2 2 0 000-4zM15 6v2m0 3v2m0 3v2',
  plane: 'M2 14l8-5V4q2-5 4 0v5l8 5v2l-8-2v5l2 2v1l-4-1-4 1v-1l2-2v-5l-8 2z',
  pin: 'M19 10q0 5-7 12Q5 15 5 10a7 7 0 1114 0M15 10a3 3 0 11-6 0 3 3 0 116 0',
  mouse: 'M5 9a7 7 0 1114 0v6a7 7 0 11-14 0ZM12 6v4',
  check: 'M4 12l5 5L20 6',
  close: 'M5 5l14 14m0-14L5 19',
  arrow: 'M3 12h18M14 5l7 7-7 7',
  route: 'M9 5l6 3 6-3v14l-6 3-6-3-6 3V8zM9 5v14m6-11v14',
  ring: 'M21 12a9 9 0 11-18 0 9 9 0 1118 0M17 12a5 5 0 11-10 0 5 5 0 1110 0',
}
export const icon = (id) =>
  '<svg aria-hidden="true" viewBox="' +
  (id === 'temple' ? '0 0 32 24' : '0 0 24 24') +
  '"><path d="' +
  icons[id] +
  '"/></svg>'
export const $ = (s) => document.getElementById(s)
export function mount() {
  let ui = document.createElement('main')
  ui.id = 'hud'
  document.body.append(ui)
  ui.innerHTML = `
<header><div id="crest">${icon('temple')}</div><div><small id="region">Phnom Penh · Cambodia</small><h1 id="place">Techo International</h1></div></header>
<div id="compass"><div id="ticks"></div><b></b></div>
<nav>${[
    ['bag', 'Travel bag (B)'],
    ['sound', 'Enable sound (M)'],
    ['help', 'How to play (H)'],
    ['full', 'Fullscreen (F)'],
  ]
    .map(
      ([i, n]) =>
        '<button id="' +
        i +
        '" title="' +
        n +
        '" aria-label="' +
        n +
        '">' +
        icon(i === 'sound' ? 'muted' : i) +
        '</button>',
    )
    .join('')}</nav>
<div id="point"></div>
<section id="goal"><div id="symbol"></div><div><small id="mission"></small><strong id="task"></strong></div><div id="progress"></div></section>
<div id="tips"></div><div id="hint" hidden></div>
<button id="marker"><span class="diamond"><span id="glyph"></span></span><em id="distance"></em></button>
<div id="toast" role="status" hidden></div><div id="meters" hidden></div>
<div id="pad"><div id="stick"></div></div><button id="action"></button><button id="drop" hidden>Drop bag</button>
<div id="shade" hidden><article><button id="close" aria-label="Close">${icon('close')}</button><div id="content"></div></article></div>
`
}
