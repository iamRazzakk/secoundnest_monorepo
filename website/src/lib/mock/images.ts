/**
 * Generated placeholder "photos" for the demo portal: SVG data URIs, so nothing is loaded from
 * an external host. Each one is a simple drawing of the subject with a camera-style stamp.
 */

type Subject =
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'dashboard'
  | 'brake_pad'
  | 'oil'
  | 'tyre'
  | 'new_pad'
  | 'dent'

const body = (paint: string) => `
  <ellipse cx="400" cy="470" rx="300" ry="22" fill="#000" opacity=".35"/>
  <path d="M120 400 L140 330 Q160 300 210 295 L290 290 L350 235 Q370 220 410 220 L520 220 Q560 220 585 245 L640 295 L680 302 Q700 308 700 340 L700 400 Z" fill="${paint}"/>
  <path d="M305 290 L360 245 Q372 236 395 236 L455 236 L455 290 Z" fill="#cfe3f0" opacity=".85"/>
  <path d="M470 236 L525 236 Q550 236 568 254 L605 290 L470 290 Z" fill="#cfe3f0" opacity=".85"/>
  <rect x="120" y="355" width="580" height="8" fill="#000" opacity=".18"/>
  <circle cx="235" cy="405" r="52" fill="#1c1f24"/><circle cx="235" cy="405" r="24" fill="#9aa3ad"/>
  <circle cx="585" cy="405" r="52" fill="#1c1f24"/><circle cx="585" cy="405" r="24" fill="#9aa3ad"/>`

const scenes: Record<Subject, (paint: string) => string> = {
  left: (p) => body(p),
  right: (p) => `<g transform="translate(800 0) scale(-1 1)">${body(p)}</g>`,
  front: (p) => `
    <ellipse cx="400" cy="470" rx="230" ry="20" fill="#000" opacity=".35"/>
    <path d="M190 440 L190 330 Q195 300 225 290 L270 215 Q280 200 300 200 L500 200 Q520 200 530 215 L575 290 Q605 300 610 330 L610 440 Z" fill="${p}"/>
    <path d="M285 285 L310 225 L490 225 L515 285 Z" fill="#cfe3f0" opacity=".85"/>
    <rect x="215" y="320" width="85" height="32" rx="10" fill="#fff6d8"/>
    <rect x="500" y="320" width="85" height="32" rx="10" fill="#fff6d8"/>
    <rect x="320" y="330" width="160" height="40" rx="6" fill="#1c1f24" opacity=".7"/>
    <rect x="335" y="392" width="130" height="30" rx="3" fill="#fff"/>
    <rect x="190" y="430" width="60" height="40" rx="6" fill="#1c1f24"/>
    <rect x="550" y="430" width="60" height="40" rx="6" fill="#1c1f24"/>`,
  rear: (p) => `
    <ellipse cx="400" cy="470" rx="230" ry="20" fill="#000" opacity=".35"/>
    <path d="M190 440 L190 320 Q195 295 230 285 L275 215 Q285 200 305 200 L495 200 Q515 200 525 215 L570 285 Q605 295 610 320 L610 440 Z" fill="${p}"/>
    <path d="M292 282 L315 228 L485 228 L508 282 Z" fill="#cfe3f0" opacity=".7"/>
    <rect x="205" y="315" width="95" height="28" rx="8" fill="#c8312b"/>
    <rect x="500" y="315" width="95" height="28" rx="8" fill="#c8312b"/>
    <rect x="335" y="370" width="130" height="30" rx="3" fill="#fff"/>
    <rect x="190" y="430" width="60" height="40" rx="6" fill="#1c1f24"/>
    <rect x="550" y="430" width="60" height="40" rx="6" fill="#1c1f24"/>`,
  dashboard: () => `
    <rect x="80" y="150" width="640" height="330" rx="40" fill="#1c1f24"/>
    <circle cx="290" cy="320" r="110" fill="#0d0f12" stroke="#6b7480" stroke-width="6"/>
    <circle cx="510" cy="320" r="110" fill="#0d0f12" stroke="#6b7480" stroke-width="6"/>
    <line x1="290" y1="320" x2="350" y2="270" stroke="#ff7a45" stroke-width="7" stroke-linecap="round"/>
    <line x1="510" y1="320" x2="455" y2="280" stroke="#ff7a45" stroke-width="7" stroke-linecap="round"/>
    <rect x="345" y="400" width="110" height="34" rx="4" fill="#2b3a2e"/>
    <text x="400" y="424" font-family="monospace" font-size="20" fill="#9ef0a8" text-anchor="middle">48,213 km</text>
    <rect x="378" y="230" width="44" height="12" rx="3" fill="#f5c542"/>`,
  brake_pad: () => `
    <circle cx="400" cy="320" r="190" fill="#7d858f"/>
    <circle cx="400" cy="320" r="150" fill="#9aa3ad"/>
    <circle cx="400" cy="320" r="55" fill="#4a4f57"/>
    <path d="M520 190 Q610 260 610 330 Q610 400 545 450 L500 410 Q545 370 545 330 Q545 285 480 235 Z" fill="#c8312b"/>
    <path d="M552 222 Q585 270 585 330 Q585 390 545 430" stroke="#2a2a2a" stroke-width="10" fill="none"/>
    <circle cx="590" cy="330" r="62" fill="none" stroke="#f5c542" stroke-width="6" stroke-dasharray="14 10"/>`,
  new_pad: () => `
    <circle cx="400" cy="320" r="190" fill="#8a929c"/>
    <circle cx="400" cy="320" r="150" fill="#b4bcc5"/>
    <circle cx="400" cy="320" r="55" fill="#4a4f57"/>
    <path d="M520 190 Q610 260 610 330 Q610 400 545 450 L500 410 Q545 370 545 330 Q545 285 480 235 Z" fill="#c8312b"/>
    <path d="M548 215 Q600 270 600 330 Q600 395 548 442" stroke="#2a2a2a" stroke-width="26" fill="none"/>`,
  oil: () => `
    <rect x="140" y="150" width="520" height="320" rx="24" fill="#3a3f47"/>
    <rect x="380" y="120" width="40" height="300" rx="8" fill="#c7ccd2"/>
    <rect x="388" y="300" width="24" height="110" rx="4" fill="#2a1f12"/>
    <line x1="370" y1="330" x2="430" y2="330" stroke="#f5c542" stroke-width="4"/>
    <line x1="370" y1="380" x2="430" y2="380" stroke="#f5c542" stroke-width="4"/>
    <circle cx="250" cy="250" r="45" fill="#f5c542"/><circle cx="250" cy="250" r="22" fill="#3a3f47"/>`,
  tyre: () => `
    <circle cx="400" cy="320" r="200" fill="#1c1f24"/>
    <circle cx="400" cy="320" r="120" fill="#9aa3ad"/>
    <circle cx="400" cy="320" r="40" fill="#5b636d"/>
    <ellipse cx="545" cy="215" rx="44" ry="30" fill="#2c3038" stroke="#f5c542" stroke-width="5" stroke-dasharray="12 8"/>`,
  dent: (p) => `
    <rect x="100" y="160" width="600" height="300" rx="30" fill="${p}"/>
    <ellipse cx="420" cy="320" rx="90" ry="55" fill="#000" opacity=".22"/>
    <ellipse cx="410" cy="310" rx="60" ry="32" fill="#fff" opacity=".12"/>
    <circle cx="420" cy="320" r="115" fill="none" stroke="#f5c542" stroke-width="6" stroke-dasharray="14 10"/>`,
}

export function placeholderPhoto(
  subject: Subject,
  { label, paint = '#8f9aa6', stamp }: { label: string; paint?: string; stamp: string },
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d434c"/><stop offset=".62" stop-color="#555c66"/><stop offset=".62" stop-color="#6a717b"/><stop offset="1" stop-color="#4b5159"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#g)"/>
  ${scenes[subject](paint)}
  <rect x="24" y="528" width="${label.length * 13 + 32}" height="44" rx="8" fill="#000" opacity=".55"/>
  <text x="40" y="557" font-family="system-ui,sans-serif" font-size="22" font-weight="600" fill="#fff">${escapeXml(label)}</text>
  <text x="776" y="44" font-family="monospace" font-size="18" fill="#fff" opacity=".8" text-anchor="end">${escapeXml(stamp)}</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
