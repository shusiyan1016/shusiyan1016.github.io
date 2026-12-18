const paths={
return:'<path d="M21.5 12H2.8m9-9-9 9 9 9"/>',
cross:'<path d="M5 5 19 19M19 5 5 19"/>',
wheel:'<circle cx="12" cy="10" r="8.1"/><circle cx="12" cy="10" r="1.35"/><path d="M12 2v6.5M4 10h6.5m3 0H20m-14 12 6-11 6 11M4 22h16M6.4 4.4 11 9m2 0 4.6-4.6M6 16l5-5m2 0 5 5"/><g stroke-width="1"><circle cx="12" cy="3.2" r="1"/><circle cx="5.3" cy="10.6" r="1"/><circle cx="18.7" cy="10.6" r="1"/></g>',
quill:'<path d="M2 22 16 8M5 19C5 12 8 5 21 2l-1 7-4 1 3 .7c-3 5-9 6-14 8Z"/>',
house:'<path d="M2 11 12 2l10 9M4 10v11h6v-7h4v7h6V10"/>',
headset:'<path d="M3 14v-4a9 9 0 0118 0v4M3 13h3v7H3q-2 0-2-2v-3q0-2 2-2ZM21 13h-3v7h3q2 0 2-2v-3q0-2-2-2Z"/>',
call:'<path d="M8 8q1-1-3-6C0 2 1 10 8 16s14 8 14 2l-5-4-3 2Q9 14 7 9Z"/>',
chat:'<path d="M5 3H19Q22 3 22 6V15Q22 18 19 18H11L6 22V18H5Q2 18 2 15V6Q2 3 5 3Z"/><path d="M7 10h.1M12 10h.1M17 10h.1"/>',
image:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m2 18 6-5 3 3 6-6 5 6"/>',
music:'<path d="M8 18V5l12-3v14M8 9l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
audio:'<path d="m2 9 4 0 5-5v16l-5-5H2ZM15 8q4 4 0 8M18 5q7 7 0 14"/>',
user:'<circle cx="12" cy="7" r="5"/><path d="M3 22q0-8 9-8t9 8Z"/>',
info:'<circle cx="12" cy="12" r="10"/><path d="M12 7v.2M12 11v6"/>',
pen:'<path d="M3 21l1-5L17 3q2-2 4 2L8 20ZM15 5l4 4M3 21h18"/>',
camera:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 1v11H2V8q0-1 1-1Z"/><circle cx="12" cy="13" r="4"/>',

  cards:
    '<path d="M6 6 3 7l3 15 4-.9"/><rect x="8" y="2" width="13" height="18" rx="2" fill="#f9e6c4"/><path d="M14.5 6q1 4 4 5-3 1-4 5-1-4-4-5 3-1 4-5" fill="#aaa46e"/>',
  mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6"/>',
  gift: '<path d="M4 10h16v11H4z" fill="#f6dfb5"/><path d="M2 6h20v5H2z" fill="#eebd9d"/><path d="M12 6v15M12 6C3 7 5-1 9 2q2 1 3 4C21 7 19-1 15 2q-2 1-3 4Z"/>',
  bell: '<path d="M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8ZM10 20q2 3 4 0M12 1v2"/>',
  moments:
    '<circle cx="12" cy="12" r="10" fill="#dce1c1"/><path d="m12 7 4.4 2.5v5L12 17l-4.4-2.5v-5Z" fill="#fff6da"/><path d="m12 7 8 .1m-3.6 2.4 4 6.8m-4-1.8-4 7.2M12 17H4m3.6-2.5-4-7m4 2 4-7"/>',
  leaf: '<path d="M4 22Q12 14 16 5M10 15Q1 16 3 6Q11 8 10 15M14 10Q11 2 22 2Q22 10 14 10M9 17Q13 10 22 15Q17 22 9 17" fill="currentColor" stroke-width=".6"/>',
  switch: '<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="#ffe1a1"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  heart:
    '<path fill="#e89c99" d="M12 21C9 18 1 13 1.5 7.5Q3 0 12 6Q21 0 22.5 7.5C23 13 15 18 12 21Z"/>',
  smile: '<circle cx="12" cy="12" r="10" fill="#f7d39a"/><path d="M8.5 9v1m7-1v1M8 14q4 6 8 0"/>',
  bolt: '<path d="M14 1 4 14h6l-1 9 11-13h-7Z" fill="#aac5b0"/>',
  mobile:
    '<rect x="5" y="1.5" width="14" height="21" rx="3"/><path d="M10 5h4m-3 14h2"/><path d="M9 11q0-3 3-1 3-2 3 1l-3 3Z" fill="currentColor"/>',
  chat: '<path d="M20 16Q23 11 20 7C15 0 2 3 2 12Q2 20 13 20l5 2-1-3Z"/><path stroke-width="2.4" d="M7 12h.1m4.5 0h.1m4.5 0h.1"/>',
  send: '<path d="M2 10 22 2l-7 20-4-8 6-7-8 6Z" fill="currentColor" stroke-width="1"/>',
  book: '<path fill="#faebcd" d="M2 4Q7 2 12 6Q17 2 22 4V21Q16 19 12 22Q7 19 2 21Z"/><path d="M12 6v15M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/><path d="M16 5v10l1-2 1 1V4" fill="#c88060" stroke="#b16e52"/>',
  hand: '<path fill="#f5d7b6" d="M6 13V5a1.8 1.8 0 0 1 3.6 0v5-7a1.8 1.8 0 0 1 3.6 0v7-5a1.8 1.8 0 0 1 3.6 0v6-3a1.8 1.8 0 0 1 3.6 0v6Q20 22 13 22Q8 22 6 19l-4-6Q1 9 4 11Z"/><path d="M6 13q4 0 5 3"/>',
  memory:
    '<g transform="rotate(-10 12 12)"><rect x="4" y="2" width="16" height="20" rx="2" fill="#fff6da"/><rect x="6.5" y="5" width="11" height="11" rx="1" fill="#96a688"/><path d="M12 14Q5 9 10 8L12 9L14 8Q19 9 12 14" stroke="none" fill="white"/></g>',
  gear: '<path fill="#d5cab8" d="m10 2 4 0 .8 2.7 2.1.9 2.6-1.1 2 3.4-2 2.1v4l2 2.1-2 3.4-2.6-1.1-2.1.9L14 22h-4l-.8-2.7-2.1-.9-2.6 1.1-2-3.4 2-2.1v-4l-2-2.1 2-3.4 2.6 1.1 2.1-.9Z"/><circle cx="12" cy="12" r="4" fill="#fff6da"/>',
  play: '<path d="M8 5v14l11-7Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
  left: '<path d="m15 4-8 8 8 8"/>',
  right: '<path d="m9 4 8 8-8 8"/>',
}
export function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">' +
    paths[name] +
    '</svg>'
  )
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
