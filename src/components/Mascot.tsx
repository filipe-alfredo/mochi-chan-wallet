type Mood = 'happy' | 'wow' | 'curious' | 'guard';
let n = 0;
function mascotSVG(mood: Mood = 'happy') {
  const id = 'mc' + (++n);
  const mouth = mood === 'wow'
    ? `<path d="M55 83 Q60 79 65 83 Q65 92 60 92 Q55 92 55 83 Z" fill="#ff5ca8" stroke="#221246" stroke-width="2.1"/><ellipse cx="60" cy="89" rx="3.4" ry="2.2" fill="#ffc2df"/>`
    : mood === 'curious'
    ? `<path d="M56 85 Q60 82 64 85" fill="none" stroke="#221246" stroke-width="2.4" stroke-linecap="round"/><circle cx="66" cy="81" r="2.2" fill="#ff85c2"/>`
    : mood === 'guard'
    ? `<path d="M53 85 Q60 81 67 85" fill="none" stroke="#221246" stroke-width="2.5" stroke-linecap="round"/>`
    : `<path d="M52 82.5 q4 4.8 8 0 q4 4.8 8 0" fill="none" stroke="#221246" stroke-width="2.4" stroke-linecap="round"/>`;
  const browOrCrown = mood === 'guard'
    ? `<path d="M33 54 L49 58 M87 54 L71 58" stroke="#221246" stroke-width="2.3" stroke-linecap="round"/><path d="M60 13 L73 19 V29 C73 36.5 66.8 41.5 60 43.5 C53.2 41.5 47 36.5 47 29 V19 Z" fill="#38d6ff" stroke="#fff" stroke-width="2.1"/><path d="M56 28 L59 31 L65 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
    : mood === 'curious'
    ? `<path d="M33 54 Q41 49 49 54" fill="none" stroke="#7c4dff" stroke-width="2.2" stroke-linecap="round"/><path d="M72 52 Q79 47 86 53" fill="none" stroke="#ff5ca8" stroke-width="2.4" stroke-linecap="round"/><path d="M60 24 L63.2 31 L70.8 31.8 L65 36.8 L66.6 44.2 L60 40.4 L53.4 44.2 L55 36.8 L49.2 31.8 L56.8 31 Z" fill="#ffd36e" stroke="#ff9f1c" stroke-width="1.5" stroke-linejoin="round"/>`
    : `<path d="M60 24 L63.2 31 L70.8 31.8 L65 36.8 L66.6 44.2 L60 40.4 L53.4 44.2 L55 36.8 L49.2 31.8 L56.8 31 Z" fill="#ffd36e" stroke="#ff9f1c" stroke-width="1.5" stroke-linejoin="round"/>`;
  const eyes = mood === 'wow'
    ? `<g class="eye"><circle cx="41" cy="68" r="9.5" fill="#221246"/><circle cx="41" cy="70" r="6" fill="#ff5ca8"/><polygon points="41,64 42.6,67.5 46.5,68 43.5,70.5 44.3,74.2 41,72.2 37.7,74.2 38.5,70.5 35.5,68 39.4,67.5" fill="#fff"/><circle cx="45" cy="62" r="2.8" fill="#fff"/></g><g class="eye"><circle cx="79" cy="68" r="9.5" fill="#221246"/><circle cx="79" cy="70" r="6" fill="#ff5ca8"/><polygon points="79,64 80.6,67.5 84.5,68 81.5,70.5 82.3,74.2 79,72.2 75.7,74.2 76.5,70.5 73.5,68 77.4,67.5" fill="#fff"/><circle cx="83" cy="62" r="2.8" fill="#fff"/></g>`
    : `<g class="eye"><ellipse cx="41" cy="68.5" rx="8.2" ry="10.8" fill="#221246"/><ellipse cx="41" cy="72.5" rx="5.6" ry="4.8" fill="url(#${id}Iris)"/><circle cx="44.2" cy="63.5" r="3.4" fill="#fff"/><circle cx="38" cy="72.5" r="1.7" fill="#fff"/><path d="M32.5 64 Q41 57.5 49.5 64" fill="none" stroke="#221246" stroke-width="2.2" stroke-linecap="round"/></g><g class="eye"><ellipse cx="79" cy="68.5" rx="8.2" ry="10.8" fill="#221246"/><ellipse cx="79" cy="72.5" rx="5.6" ry="4.8" fill="url(#${id}Iris)"/><circle cx="82.2" cy="63.5" r="3.4" fill="#fff"/><circle cx="76" cy="72.5" r="1.7" fill="#fff"/><path d="M70.5 64 Q79 57.5 87.5 64" fill="none" stroke="#221246" stroke-width="2.2" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="${id}Fur" cx=".38" cy=".25" r=".88"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f5ecff"/><stop offset="1" stop-color="#d8c3ff"/></radialGradient><linearGradient id="${id}EarInner" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffc7e3"/><stop offset="1" stop-color="#ff77ba"/></linearGradient><linearGradient id="${id}Iris" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9d6bff"/><stop offset="1" stop-color="#ff5ca8"/></linearGradient></defs><path d="M23 48 C14 31 18 16 29 17 C40 18 45 31 43 44 Z" fill="url(#${id}Fur)" stroke="#bfa8ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 44 C20 33 23 23 30 23.5 C36.5 24 39 33 38 42 Z" fill="url(#${id}EarInner)"/><path d="M97 48 C106 31 102 16 91 17 C80 18 75 31 77 44 Z" fill="url(#${id}Fur)" stroke="#bfa8ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M94 44 C100 33 97 23 90 23.5 C83.5 24 81 33 82 42 Z" fill="url(#${id}EarInner)"/><ellipse cx="60" cy="72" rx="44.5" ry="39" fill="url(#${id}Fur)" stroke="#bfa8ff" stroke-width="2.5"/><path d="M48 35 Q60 46 72 35 Q65 48 60 50 Q55 48 48 35 Z" fill="#e6d6ff"/>${browOrCrown}${eyes}<ellipse cx="25.5" cy="79.5" rx="8.8" ry="4.6" fill="#ff6eb4" opacity=".58"/><ellipse cx="94.5" cy="79.5" rx="8.8" ry="4.6" fill="#ff6eb4" opacity=".58"/><path d="M22 79.5 L29 79.5" stroke="#d93882" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M91 79.5 L98 79.5" stroke="#d93882" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>${mouth}</svg>`;
}

export function Mascot({ mood = 'happy' }: { mood?: Mood }) {
  // Input is a closed union of internal moods; no repository/user data reaches this HTML.
  // Defensive guard keeps future changes from turning it into an XSS sink.
  const html = mascotSVG(mood);
  if (/<script|javascript:|\son[a-z]+\s*=/i.test(html)) return <div className="mas" aria-hidden="true" />;
  return <div className="mas" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
