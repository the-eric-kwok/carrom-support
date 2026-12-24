const paths = {
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  shield: '<path d="M12 2c-3 2-6 3-9 3 0 9 2 13 9 17 7-4 9-8 9-17-3 0-6-1-9-3Z"/><path d="m8 12 3 3 5-6"/>',
  crown: '<path fill="currentColor" stroke="none" d="m1 6 6 4 5-7 5 7 6-4-3 11H4Z"/><path d="M5 20h14"/>',
  player: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="m12 5 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  chat: '<path d="M12 3C6 3 2 7 2 12q0 4 4 7l-1 3 6-2h1c6 0 10-3 10-8s-4-9-10-9Z"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.3Q12 12 12 13.3M12 16h.01"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  map: '<rect x="9" y="2" width="6" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>'
}

export const icon = name => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
