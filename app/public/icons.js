// Cairn's own line icons, drawn on a 24-unit grid.
const PATHS = {
  marker: 'M4 20h7M14 4l6 6-9 9H7l-2-2v-4zM11 7l6 6', more_: 'M5 6h14M5 11h14M5 16h7M17 14v6M14 17h6', user: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 21c0-4 3-6 8-6s8 2 8 6',
  site: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9',
  target: 'M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M12 11.500v1',
  palette: 'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.4-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12v.1M10 7.500v.1M15 7.500v.1',
  planner: 'M5 5h14v15H5zM5 9.500h14M9 3v4M15 3v4M8.500 14.500l2.200 2.200 4.300-4.300',
  menu: 'M4 7h16M4 12h16M4 17h16',
  medal: 'M8 3l3 6M16 3l-3 6M12 9a6 6 0 1 0 .1 0M12 13v4', mix: 'M4 7h4l8 10h4M4 17h4l2.500-3M13.500 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2',
  search: 'M10.5 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13M15.500 15.500L20 20', desk: 'M5 4h10l4 4v12H5zM9 9h3M9 13h6M9 17h6M15 4v4h4', print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', check: 'M5 12l5 5 9-10',
  timer: 'M12 8v5l3 2M12 5a8 8 0 1 0 0 16a8 8 0 0 0 0-16M9 2h6',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4', record: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3', paste: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 12h8M8 16h5',
  youtube: 'M3 6h18v12H3zM10.5 9.5v5l4-2.5z', topic: 'M12 3a6 6 0 0 1 3.5 10.9V17h-7v-3.1A6 6 0 0 1 12 3M9.5 21h5', blank: 'M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3',
  folder: 'M3 6h7l2 3h9v11H3z', board: 'M3 4h18v12H3zM12 16v4M8 21l4-3 4 3M7 12l3-3 2 2 4-4',
  lab: 'M9 3h6M10 3v6L4.500 19a1.500 1.500 0 0 0 1.300 2h12.400a1.500 1.500 0 0 0 1.300-2L14 9V3M7.500 15h9', route: 'M5 20c9 0 1-9 8-9s6-7 6-7M5 20m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M16 4h3v3', notes: 'M5 4h14v16H5zM9 9h6M9 13h6', quiz: 'M4 7l2 2 3-4M4 16l2 2 3-4M13 7h7M13 16h7', cards: 'M4 8h12v12H4zM8 8V4h12v12h-4',
  podcast: 'M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4', tutor: 'M4 5h16v11h-9l-4 4v-4H4zM8 10h8', sources: 'M12 4l9 4.5-9 4.5-9-4.5zM3 13l9 4.5 9-4.5', moon: 'M19 14.5A8 8 0 0 1 9.5 5a7.5 7.5 0 1 0 9.500 9.500',
  games: 'M7 8h10a5 5 0 0 1 4 8l-1 1c-1 1-2 0-4-2H8c-2 2-3 3-4 2l-1-1a5 5 0 0 1 4-8M7.500 10.500v3M6 12h3M16 11h.01M18 13h.01', watch: 'M3 5h18v12H3zM8 21h8M10.500 8.500v5l4-2.500z', book: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2v14', spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', plus: 'M12 5v14M5 12h14',
};
export function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', `icon i-${name}`); s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', PATHS[name]); s.append(p);
  return s;
}
