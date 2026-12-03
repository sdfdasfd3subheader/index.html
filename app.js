const VIDEO_KEY = 'tubespace-shared-library';
const BOOKMARK_KEY = 'tubespace-bookmarks';
const HISTORY_KEY = 'tubespace-history';
const $ = (selector) => document.querySelector(selector);
const grid = $('#video-grid');
const bookmarkGrid = $('#bookmark-grid');
const searchInput = $('#video-search');
const videoDialog = $('#link-dialog');
const bookmarkDialog = $('#bookmark-dialog');
const linkInput = $('#youtube-url');
const playerSection = $('#player-section');
const player = $('#yt');
const websiteSection = $('#website-section');
const embedFrame = $('#site-embed-frame');
let videos = loadArray(VIDEO_KEY).filter(validVideo);
let bookmarks = loadArray(BOOKMARK_KEY).filter(validBookmark).map(normalizeBookmark);
let historyItems = loadArray(HISTORY_KEY).filter((item) => item && typeof item.title === 'string');
let activeView = 'videos';
let favoritesOnly = false;
let toastTimer;

const catalog = [{
    name: 'YouTube',
    category: 'Video',
    status: 'Direct preview',
    detail: 'Videos, Shorts, and live streams have an official embeddable player.',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
  },
  {
    name: 'Vimeo',
    category: 'Video',
    status: 'Direct preview',
    detail: 'Public videos can be played with Vimeo’s player.',
    url: 'https://vimeo.com/76979871'
  },
  {
    name: 'Twitch',
    category: 'Video',
    status: 'Direct preview',
    detail: 'Twitch clips have a player; Twitch requires the page domain in the embed.',
    url: 'https://clips.twitch.tv/'
  },
  {
    name: 'Dailymotion',
    category: 'Video',
    status: 'Direct preview',
    detail: 'Public videos offer an official Dailymotion player.',
    url: 'https://www.dailymotion.com/video/x7zn9s4'
  },
  {
    name: 'Internet Archive',
    category: 'Video & audio',
    status: 'Direct preview',
    detail: 'Archive item pages can use the Archive embed player.',
    url: 'https://archive.org/details/BigBuckBunny_328'
  },
  {
    name: 'Spotify',
    category: 'Music & podcasts',
    status: 'Direct preview',
    detail: 'Tracks, albums, playlists, and podcasts have Spotify embeds.',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'
  },
  {
    name: 'SoundCloud',
    category: 'Music & podcasts',
    status: 'Direct preview',
    detail: 'Public tracks and playlists can use the SoundCloud player widget.',
    url: 'https://soundcloud.com/monstercat/pegboard-nerds-fire-in-the-hole'
  },
  {
    name: 'TED',
    category: 'Talks',
    status: 'Direct preview',
    detail: 'TED Talks provide an official embedded video player.',
    url: 'https://www.ted.com/talks'
  },
  {
    name: 'Google Maps',
    category: 'Maps',
    status: 'Direct preview',
    detail: 'Map and place searches can be displayed with Google Maps embed URLs.',
    url: 'https://www.google.com/maps?q=Golden+Gate+Bridge'
  },
  {
    name: 'Google Docs',
    category: 'Documents',
    status: 'Official embed',
    detail: 'Use the document’s Share or Publish-to-web embed link; access permissions still apply.',
    url: 'https://docs.google.com/document/'
  },
  {
    name: 'Google Sheets',
    category: 'Documents',
    status: 'Official embed',
    detail: 'Published sheets can be embedded from the file’s sharing options.',
    url: 'https://docs.google.com/spreadsheets/'
  },
  {
    name: 'Google Slides',
    category: 'Presentations',
    status: 'Official embed',
    detail: 'Use Publish to web → Embed to get the presentation player URL.',
    url: 'https://docs.google.com/presentation/'
  },
  {
    name: 'Figma',
    category: 'Design',
    status: 'Official embed',
    detail: 'Use Figma’s Share → Copy link or embed option; files must be shared appropriately.',
    url: 'https://www.figma.com/'
  },
  {
    name: 'CodePen',
    category: 'Code & demos',
    status: 'Official embed',
    detail: 'CodePen offers a dedicated Embed option for public pens.',
    url: 'https://codepen.io/'
  },
  {
    name: 'Canva',
    category: 'Design',
    status: 'Official embed',
    detail: 'Public designs can be embedded from Canva’s Share menu when enabled.',
    url: 'https://www.canva.com/'
  },
  {
    name: 'Bandcamp',
    category: 'Music & podcasts',
    status: 'Official embed',
    detail: 'Artists and releases provide player embed codes on Bandcamp.',
    url: 'https://bandcamp.com/'
  },
  {
    name: 'Apple Music',
    category: 'Music & podcasts',
    status: 'Official embed',
    detail: 'Many albums and playlists provide official web player embed codes.',
    url: 'https://music.apple.com/'
  },
  {
    name: 'Mixcloud',
    category: 'Music & podcasts',
    status: 'Official embed',
    detail: 'Shows and mixes have an official player embed option.',
    url: 'https://www.mixcloud.com/'
  },
  {
    name: 'Sketchfab',
    category: '3D & interactive',
    status: 'Official embed',
    detail: 'Public 3D models have a Share → Embed player.',
    url: 'https://sketchfab.com/'
  },
  {
    name: 'Miro',
    category: 'Design',
    status: 'Official embed',
    detail: 'Boards can be embedded when sharing permissions allow it.',
    url: 'https://miro.com/'
  },
  {
    name: 'GIPHY',
    category: 'GIFs',
    status: 'Direct preview',
    detail: 'Public GIFs can be shown with GIPHY’s embed player.',
    url: 'https://giphy.com/gifs/cat'
  },
  {
    name: 'Pinterest',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Pins and boards can use Pinterest’s official widget embed code.',
    url: 'https://www.pinterest.com/'
  },
  {
    name: 'Reddit',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Some public posts offer an official embed option; availability varies.',
    url: 'https://www.reddit.com/'
  },
  {
    name: 'X',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Public posts can be embedded with X’s official embed tools.',
    url: 'https://x.com/'
  },
  {
    name: 'Instagram',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Some public posts provide an official embed code; login and privacy rules apply.',
    url: 'https://www.instagram.com/'
  },
  {
    name: 'TikTok',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Public videos can be embedded using TikTok’s official embed code.',
    url: 'https://www.tiktok.com/'
  },
  {
    name: 'Facebook',
    category: 'Social & community',
    status: 'Official embed',
    detail: 'Public posts and videos may use Meta’s official social plugins.',
    url: 'https://www.facebook.com/'
  },
  {
    name: 'Loom',
    category: 'Video',
    status: 'Official embed',
    detail: 'Loom recordings provide an embed link in Share settings.',
    url: 'https://www.loom.com/'
  },
  {
    name: 'Wistia',
    category: 'Video',
    status: 'Official embed',
    detail: 'Wistia videos have an official share/embed player.',
    url: 'https://wistia.com/'
  },
  {
    name: 'Streamable',
    category: 'Video',
    status: 'Official embed',
    detail: 'Public clips provide a dedicated embed link.',
    url: 'https://streamable.com/'
  },
  {
    name: 'Daily.dev',
    category: 'Reading',
    status: 'Link / reader mode',
    detail: 'Save articles here, then use your browser’s built-in reader mode when available.',
    url: 'https://daily.dev/'
  },
  {
    name: 'Substack',
    category: 'Reading',
    status: 'Link / reader mode',
    detail: 'Newsletters are best opened directly; posts can be saved with notes here.',
    url: 'https://substack.com/'
  },
  {
    name: 'Medium',
    category: 'Reading',
    status: 'Link / reader mode',
    detail: 'Save a story and open it directly; use your browser’s reader mode if offered.',
    url: 'https://medium.com/'
  },
  {
    name: 'The New York Times',
    category: 'Reading',
    status: 'Link / reader mode',
    detail: 'Articles are saved as links; subscriptions and site settings still apply.',
    url: 'https://www.nytimes.com/'
  },
  {
    name: 'Wikipedia',
    category: 'Reading',
    status: 'Link / reader mode',
    detail: 'Keep reference pages and open them directly whenever you need them.',
    url: 'https://www.wikipedia.org/'
  },
  {
    name: 'Product Hunt',
    category: 'Discovery',
    status: 'Link / official embed',
    detail: 'Save launches as links; some product makers publish official demo embeds.',
    url: 'https://www.producthunt.com/'
  }
];

function loadArray(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
}

function validVideo(item) {
  if (!item || typeof item !== 'object') return false;
  const provider = item.provider || 'youtube';
  if (provider === 'youtube') return /^[\w-]{11}$/.test(item.id || '');
  if (provider === 'vimeo') return /^\d+$/.test(item.id || '');
  if (provider === 'dailymotion') return /^[\w]+$/.test(item.id || '');
  if (provider === 'twitch') return /^[\w-]+$/.test(item.id || '');
  if (provider === 'archive') return /^[\w.-]+$/.test(item.id || '');
  if (provider === 'direct') {
    try {
      return ['http:', 'https:'].includes(new URL(item.url).protocol);
    } catch {
      return false;
    }
  }
  return false;
}

function validBookmark(item) {
  if (!item || typeof item.url !== 'string') return false;
  try {
    return ['http:', 'https:'].includes(new URL(item.url).protocol);
  } catch {
    return false;
  }
}

function normalizeBookmark(item) {
  return {
    ...item,
    id: item.id || makeId(),
    title: item.title || hostOf(item.url),
    note: item.note || '',
    collection: item.collection || '',
    tags: Array.isArray(item.tags) ? item.tags : [],
    favorite: !!item.favorite,
    readLater: !!item.readLater,
    read: !!item.read,
    addedAt: item.addedAt || new Date().toISOString()
  };
}

function makeId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function providerName(video) {
  return ({
    youtube: 'YouTube',
    vimeo: 'Vimeo',
    twitch: 'Twitch',
    dailymotion: 'Dailymotion',
    archive: 'Internet Archive',
    direct: 'Video file'
  })[video.provider || 'youtube'] || 'Video';
}

function parseVideoInput(value) {
  let url;
  const raw = value.trim();
  if (!raw) return null;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  let match;
  if (['youtu.be', 'youtube.com', 'youtube-nocookie.com'].includes(host)) {
    const id = host === 'youtu.be' ? url.pathname.split('/').filter(Boolean)[0] : url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?]+)/)?.[1];
    return /^[\w-]{11}$/.test(id || '') ? {
      provider: 'youtube',
      id,
      url: `https://www.youtube.com/watch?v=${id}`
    } : null;
  }
  if (['vimeo.com', 'player.vimeo.com'].includes(host)) {
    match = url.pathname.match(/\/(?:video\/)?(\d+)/);
    return match ? {
      provider: 'vimeo',
      id: match[1],
      url: `https://vimeo.com/${match[1]}`
    } : null;
  }
  if (['dailymotion.com', 'dai.ly'].includes(host)) {
    match = url.pathname.match(/(?:\/video\/|\/)([a-zA-Z0-9]+)(?:_[^/]*)?$/);
    return match ? {
      provider: 'dailymotion',
      id: match[1],
      url: `https://www.dailymotion.com/video/${match[1]}`
    } : null;
  }
  if (['clips.twitch.tv', 'twitch.tv'].includes(host)) {
    match = host === 'clips.twitch.tv' ? url.pathname.match(/^\/([\w-]+)/) : url.pathname.match(/\/clip\/([\w-]+)/);
    return match ? {
      provider: 'twitch',
      id: match[1],
      url: `https://clips.twitch.tv/${match[1]}`
    } : null;
  }
  if (host === 'archive.org') {
    match = url.pathname.match(/^\/(?:details|download)\/([\w.-]+)/);
    if (match) return {
      provider: 'archive',
      id: match[1],
      url: `https://archive.org/details/${match[1]}`
    };
  }
  if (['http:', 'https:'].includes(url.protocol) && /\.(mp4|webm|ogv|ogg|m4v)$/i.test(url.pathname)) return {
    provider: 'direct',
    id: url.href,
    url: url.href
  };
  return null;
}
async function fetchDetails(video) {
  let title = video.provider === 'direct' ? decodeURIComponent(video.url.split('/').pop().split('?')[0]) || 'Video file' : `${providerName(video)} video`,
    thumbnail = '';
  try {
    let endpoint = '';
    if (video.provider === 'youtube') endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(video.url)}&format=json`;
    if (video.provider === 'vimeo') endpoint = `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(video.url)}`;
    if (video.provider === 'dailymotion') endpoint = `https://www.dailymotion.com/services/oembed?url=${encodeURIComponent(video.url)}&format=json`;
    if (video.provider === 'twitch') endpoint = `https://clips.twitch.tv/oembed?url=${encodeURIComponent(video.url)}`;
    if (endpoint) {
      const response = await fetch(endpoint);
      if (response.ok) {
        const data = await response.json();
        title = data.title || title;
        thumbnail = data.thumbnail_url || '';
      }
    }
    if (video.provider === 'archive') {
      const response = await fetch(`https://archive.org/metadata/${encodeURIComponent(video.id)}`);
      if (response.ok) {
        const data = await response.json();
        title = data.metadata?.title || title;
        thumbnail = `https://archive.org/services/img/${encodeURIComponent(video.id)}`;
        const file = (data.files || []).find((entry) => /\.(mp4|webm|ogv|m4v)$/i.test(entry.name || '') && entry.source !== 'metadata');
        if (file) video.playbackUrl = `https://archive.org/download/${encodeURIComponent(video.id)}/${file.name.split('/').map(encodeURIComponent).join('/')}`;
      }
    }
  } catch {
    /* Provider metadata is optional. */ }
  return {
    title,
    thumbnail
  };
}

function embedFor(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
  let match;
  if (['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? url.pathname.split('/').filter(Boolean)[0] : url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    return /^[\w-]{11}$/.test(id || '') ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    match = url.pathname.match(/\/(?:video\/)?(\d+)/);
    return match ? `https://player.vimeo.com/video/${match[1]}` : null;
  }
  if (host === 'dailymotion.com' || host === 'dai.ly') {
    match = url.pathname.match(/(?:\/video\/|\/)([\w]+)(?:_[^/]*)?$/);
    return match ? `https://www.dailymotion.com/embed/video/${match[1]}` : null;
  }
  if (host === 'clips.twitch.tv' || host === 'twitch.tv') {
    match = host === 'clips.twitch.tv' ? url.pathname.match(/^\/([\w-]+)/) : url.pathname.match(/\/clip\/([\w-]+)/);
    return match ? `https://clips.twitch.tv/embed?clip=${encodeURIComponent(match[1])}&parent=${encodeURIComponent(location.hostname)}&autoplay=false` : null;
  }
  if (host === 'open.spotify.com') {
    match = url.pathname.match(/^\/(track|album|playlist|episode|show)\/([\w]+)/);
    return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null;
  }
  if (host === 'soundcloud.com' || host === 'm.soundcloud.com') return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.href)}&color=%23ff4b4b&auto_play=false&hide_related=true`;
  if (host === 'archive.org') {
    match = url.pathname.match(/^\/(?:details|embed)\/([\w.-]+)/);
    return match ? `https://archive.org/embed/${encodeURIComponent(match[1])}` : null;
  }
  if (host === 'ted.com') {
    match = url.pathname.match(/\/talks\/([\w-]+)/);
    return match ? `https://embed.ted.com/talks/${match[1]}` : null;
  }
  if (host === 'giphy.com') {
    match = url.pathname.match(/\/gifs\/(?:[^-]+-)?([\w]+)/);
    return match ? `https://giphy.com/embed/${match[1]}` : null;
  }
  if (host === 'google.com' && url.pathname.startsWith('/maps')) return `https://www.google.com/maps?q=${encodeURIComponent(url.searchParams.get('q') || url.href)}&output=embed`;
  if (host === 'docs.google.com') {
    match = url.pathname.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);
    return match ? `https://docs.google.com/${match[1]}/d/${match[2]}/${match[1]==='presentation'?'embed':'preview'}` : null;
  }
  if (host === 'figma.com' && url.pathname.includes('/file/')) return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url.href)}`;
  if (host === 'codepen.io') {
    match = url.pathname.match(/^\/([\w-]+)\/(?:pen|embed)\/([\w-]+)/);
    return match ? `https://codepen.io/${match[1]}/embed/${match[2]}?default-tab=result` : null;
  }
  return null;
}

function remember(type, item) {
  historyItems = [{
    type,
    title: item.title || (type === 'video' ? 'Video' : hostOf(item.url)),
    url: item.url || (item.provider === 'youtube' ? `https://youtube.com/watch?v=${item.id}` : ''),
    at: new Date().toISOString()
  }, ...historyItems].slice(0, 30);
  saveArray(HISTORY_KEY, historyItems);
}

function getThumbnail(video) {
  return video.thumbnail || (video.provider === 'archive' ? `https://archive.org/services/img/${encodeURIComponent(video.id)}` : '');
}

function renderVideos() {
  const query = searchInput.value.trim().toLowerCase();
  const matches = videos.filter((video) => `${video.title} ${video.id} ${providerName(video)}`.toLowerCase().includes(query)).sort((a, b) => sortItems(a, b));
  grid.replaceChildren();
  for (const video of matches) {
    const card = document.createElement('article');
    const thumb = getThumbnail(video);
    const provider = video.provider || 'youtube';
    card.className = 'group min-w-0';
    card.innerHTML = `<button class="video-card relative block w-full overflow-hidden rounded-xl text-left" data-id="${escapeHtml(video.id)}" data-provider="${escapeHtml(provider)}" aria-label="Play ${escapeHtml(video.title||'video')}"><div class="video-preview relative flex aspect-video items-center justify-center overflow-hidden bg-[var(--color-surface)]">${thumb?`<img class="absolute inset-0 h-full w-full object-cover" src="${escapeHtml(thumb)}" alt="" loading="lazy" onerror="this.remove()">`:''}<span class="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-xl">▶</span><span class="absolute bottom-3 left-3 rounded-md bg-black/70 px-2 py-1 text-[11px] text-white">${escapeHtml(providerName(video))}</span></div></button><div class="mt-3 flex gap-3"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">▶</span><div class="min-w-0 flex-1"><h2 class="line-clamp-2 text-sm font-semibold leading-5">${escapeHtml(video.title||'Video')}</h2><p class="mt-1.5 truncate text-xs text-[var(--color-muted)]">${escapeHtml(providerName(video))} · In your library</p></div><button class="remove-video rounded-full p-2 text-xs text-[var(--color-muted)] hover:bg-white/10" data-id="${escapeHtml(video.id)}" data-provider="${escapeHtml(provider)}" aria-label="Remove video">✕</button></div>`;
    grid.append(card);
  }
  const noMatches = videos.length > 0 && !matches.length;
  $('#empty-state').classList.toggle('hidden', matches.length > 0);
  $('#empty-title').textContent = noMatches ? 'No videos found' : 'Your video library starts here';
  $('#empty-copy').textContent = noMatches ? 'Try another title, source, or video ID.' : 'Save a video and it will be ready here whenever you need it.';
  $('#result-note').textContent = videos.length ? `${matches.length} of ${videos.length} video${videos.length===1?'':'s'}` : '';
}

function sortItems(a, b) {
  const sort = $('#sort-select').value;
  if (sort === 'title') return (a.title || '').localeCompare(b.title || '');
  const dateA = Date.parse(a.addedAt || 0) || 0,
    dateB = Date.parse(b.addedAt || 0) || 0;
  return sort === 'oldest' ? dateA - dateB : dateB - dateA;
}

function filteredBookmarks() {
  const query = searchInput.value.trim().toLowerCase(),
    collection = $('#collection-filter').value,
    tag = $('#tag-filter').value;
  return bookmarks.filter((item) => {
    const queryMatch = `${item.title} ${item.url} ${item.note} ${item.collection} ${(item.tags||[]).join(' ')}`.toLowerCase().includes(query);
    const matchesCollection = !collection || item.collection === collection;
    const matchesTag = !tag || (item.tags || []).includes(tag);
    const matchesFavorite = !favoritesOnly || item.favorite;
    const matchesView = activeView !== 'reading' || (item.readLater && !item.read);
    return queryMatch && matchesCollection && matchesTag && matchesFavorite && matchesView;
  }).sort(sortItems);
}

function renderBookmarks() {
  const matches = filteredBookmarks();
  bookmarkGrid.replaceChildren();
  for (const item of matches) {
    const host = hostOf(item.url),
      icon = `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(item.url)}&sz=64`;
    const tags = (item.tags || []).map((tag) => `<span class="rounded-full bg-white/[.07] px-2 py-1 text-[10px] text-[var(--color-muted)]">#${escapeHtml(tag)}</span>`).join('');
    const card = document.createElement('article');
    card.className = 'bookmark-card group flex min-h-[244px] flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition hover:border-white/20';
    card.innerHTML = `<div class="flex items-start gap-3"><img class="h-11 w-11 shrink-0 rounded-xl bg-white/5 p-2" src="${icon}" alt="" loading="lazy" onerror="this.style.display='none'"><div class="min-w-0 flex-1"><h2 class="line-clamp-2 font-semibold leading-5">${escapeHtml(item.title||host)}</h2><p class="mt-1 truncate text-xs text-[var(--color-muted)]">${escapeHtml(host)}${item.collection?` · ${escapeHtml(item.collection)}`:''}</p></div><button class="toggle-favorite rounded-full p-2 text-lg ${item.favorite?'text-yellow-300':'text-[var(--color-muted)]'}" data-id="${escapeHtml(item.id)}" aria-label="${item.favorite?'Remove from':'Add to'} favorites">${item.favorite?'★':'☆'}</button><button class="remove-bookmark -mr-2 -mt-2 rounded-full p-2 text-[var(--color-muted)] hover:bg-white/10" data-id="${escapeHtml(item.id)}" aria-label="Remove bookmark">✕</button></div><p class="mt-4 line-clamp-2 text-sm leading-5 text-[var(--color-muted)]">${item.note?escapeHtml(item.note):'Saved website'}</p><div class="mt-3 flex flex-wrap gap-1.5">${tags}${item.readLater?`<span class="rounded-full bg-[var(--color-primary)]/15 px-2 py-1 text-[10px] text-[var(--color-primary)]">${item.read?'Read':'Read later'}</span>`:''}</div><p class="mt-auto break-all pt-4 text-xs text-[var(--color-muted)]">${escapeHtml(item.url)}</p><div class="mt-4 flex gap-2"><button class="preview-bookmark flex-1 rounded-xl bg-[var(--color-primary)] px-3 py-2.5 text-sm font-bold text-white hover:brightness-110" data-id="${escapeHtml(item.id)}">${embedFor(item.url)?'Preview':'Open link'} ↗</button>${item.readLater?`<button class="toggle-read rounded-xl bg-white/[.08] px-3 py-2.5 text-sm font-semibold hover:bg-white/[.14]" data-id="${escapeHtml(item.id)}">${item.read?'Unread':'Mark read'}</button>`:`<button class="read-later rounded-xl bg-white/[.08] px-3 py-2.5 text-sm font-semibold hover:bg-white/[.14]" data-id="${escapeHtml(item.id)}">Read later</button>`}</div></article>`;
    bookmarkGrid.append(card);
  }
  const noMatches = bookmarks.length > 0 && !matches.length;
  $('#empty-state').classList.toggle('hidden', matches.length > 0);
  $('#empty-title').textContent = noMatches ? 'Nothing matches those filters' : activeView === 'reading' ? 'You are all caught up' : 'Your saved websites start here';
  $('#empty-copy').textContent = noMatches ? 'Clear a filter or try a different search.' : activeView === 'reading' ? 'Add a saved link to your Read later list and it will wait here.' : 'Save a website link to keep it handy. Open it in a new tab, or preview it when its provider supports embeds.';
  $('#result-note').textContent = bookmarks.length ? `${matches.length} of ${bookmarks.length} website${bookmarks.length===1?'':'s'}` : '';
}

function renderCatalog() {
  const q = $('#catalog-search').value.trim().toLowerCase();
  const items = catalog.filter((item) => `${item.name} ${item.category} ${item.detail} ${item.status}`.toLowerCase().includes(q));
  $('#catalog-grid').innerHTML = items.map((item) => `<article class="catalog-card"><div class="flex items-start justify-between gap-3"><div><p class="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">${escapeHtml(item.category)}</p><h3 class="mt-1 font-semibold">${escapeHtml(item.name)}</h3></div><span class="shrink-0 rounded-full ${item.status==='Direct preview'?'bg-emerald-400/10 text-emerald-300':'bg-white/[.08] text-[var(--color-muted)]'} px-2.5 py-1 text-[10px] font-semibold">${escapeHtml(item.status)}</span></div><p class="mt-2 min-h-10 text-xs leading-5 text-[var(--color-muted)]">${escapeHtml(item.detail)}</p><div class="mt-3 flex gap-2"><button class="catalog-save flex-1 rounded-lg bg-white/[.07] px-3 py-2 text-xs font-semibold hover:bg-white/[.12]" data-url="${escapeHtml(item.url)}" data-title="${escapeHtml(item.name)}">Save link</button><a class="rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-white/[.06]" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Visit ↗</a></div></article>`).join('');
}

function renderFilters() {
  const collectionSelect = $('#collection-filter'),
    tagSelect = $('#tag-filter'),
    oldCollection = collectionSelect.value,
    oldTag = tagSelect.value;
  const collections = [...new Set(bookmarks.map((item) => item.collection).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const tags = [...new Set(bookmarks.flatMap((item) => item.tags || []))].sort((a, b) => a.localeCompare(b));
  collectionSelect.innerHTML = '<option value="">All collections</option>' + collections.map((value) => `<option>${escapeHtml(value)}</option>`).join('');
  tagSelect.innerHTML = '<option value="">All tags</option>' + tags.map((value) => `<option>${escapeHtml(value)}</option>`).join('');
  collectionSelect.value = collections.includes(oldCollection) ? oldCollection : '';
  tagSelect.value = tags.includes(oldTag) ? oldTag : '';
}

function renderHistory() {
  $('#history-list').innerHTML = historyItems.slice(0, 12).map((item) => `<a class="history-row" href="${escapeHtml(item.url||'#')}" target="_blank" rel="noopener noreferrer"><span class="text-[var(--color-primary)]">${item.type==='video'?'▶':'↗'}</span><span class="min-w-0 flex-1 truncate">${escapeHtml(item.title)}</span><span class="text-[10px] text-[var(--color-muted)]">${new Date(item.at).toLocaleDateString()}</span></a>`).join('') || '<p class="text-sm text-[var(--color-muted)]">Nothing opened recently.</p>';
}

function renderStats() {
  $('#stat-videos').textContent = videos.length;
  $('#stat-bookmarks').textContent = bookmarks.length;
  $('#stat-favorites').textContent = bookmarks.filter((item) => item.favorite).length;
  $('#stat-reading').textContent = bookmarks.filter((item) => item.readLater && !item.read).length;
}

function render() {
  const isVideos = activeView === 'videos',
    isHistory = activeView === 'history',
    isBookmarks = !isVideos && !isHistory;
  grid.classList.toggle('hidden', !isVideos);
  bookmarkGrid.classList.toggle('hidden', !isBookmarks);
  $('#history-panel').classList.toggle('hidden', !isHistory);
  $('#dashboard').classList.toggle('hidden', isHistory);
  $('#collection-tools').classList.toggle('hidden', isVideos || isHistory);
  $('#site-catalog').classList.toggle('hidden', isVideos || isHistory);
  $('#section-kicker').textContent = isVideos ? 'Your personal library' : activeView === 'reading' ? 'A little time for yourself' : isHistory ? 'Your recent activity' : 'Your personal collection';
  $('#section-title').textContent = isVideos ? 'Videos added by you' : activeView === 'reading' ? 'Read later' : isHistory ? 'Recently opened' : 'Websites & links';
  $('#section-description').textContent = isVideos ? 'Your videos, useful links, and things worth coming back to.' : activeView === 'history' ? 'Pick up where you left off.' : activeView === 'reading' ? 'Articles and pages you saved for another moment.' : 'Keep useful corners of the internet close at hand.';
  $('#add-label').textContent = isVideos ? 'Add a video' : 'Save a website';
  $('#add-label-mobile').textContent = isVideos ? 'Add' : 'Save';
  $('#nav-videos').classList.toggle('active', isVideos);
  $('#nav-bookmarks').classList.toggle('active', activeView === 'bookmarks');
  $('#nav-reading').classList.toggle('active', activeView === 'reading');
  $('#nav-history').classList.toggle('active', isHistory);
  $('#favorites-filter').setAttribute('aria-pressed', String(favoritesOnly));
  $('#favorites-filter').classList.toggle('selected', favoritesOnly);
  renderFilters();
  renderStats();
  renderHistory();
  if (isVideos) renderVideos();
  else if (isBookmarks) renderBookmarks();
  else {
    $('#result-note').textContent = '';
    $('#empty-state').classList.toggle('hidden', isHistory || historyItems.length > 0);
  }
  $('#catalog-grid').childElementCount || renderCatalog();
  $('#empty-add').textContent = isVideos ? 'Add your first video' : 'Save your first website';
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('opacity-0', 'translate-y-4'), 2800);
}

function openVideoDialog() {
  videoDialog.showModal();
  setTimeout(() => linkInput.focus(), 40);
}

function openBookmarkDialog(prefillUrl = '', title = '') {
  $('#bookmark-form').reset();
  $('#bookmark-url').value = prefillUrl;
  $('#bookmark-title').value = title;
  $('#bookmark-dialog').showModal();
  setTimeout(() => $('#bookmark-url').focus(), 40);
}

function openAddDialog() {
  activeView === 'videos' ? openVideoDialog() : openBookmarkDialog();
}

function playVideo(video) {
  const provider = video.provider || 'youtube';
  let content;
  if (provider === 'direct' || provider === 'archive') {
    content = document.createElement('video');
    content.className = 'absolute inset-0 h-full w-full bg-black';
    content.controls = true;
    content.autoplay = true;
    content.playsInline = true;
    content.src = video.playbackUrl || video.url;
  } else {
    content = document.createElement('iframe');
    content.className = 'absolute inset-0 h-full w-full border-0';
    content.title = video.title || `${providerName(video)} video`;
    const urls = {
      youtube: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1`,
      vimeo: `https://player.vimeo.com/video/${encodeURIComponent(video.id)}?autoplay=1`,
      dailymotion: `https://www.dailymotion.com/embed/video/${encodeURIComponent(video.id)}?autoplay=1`,
      twitch: `https://clips.twitch.tv/embed?clip=${encodeURIComponent(video.id)}&parent=${encodeURIComponent(location.hostname)}&autoplay=true`
    };
    content.src = urls[provider] || '';
    content.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    content.allowFullscreen = true;
    content.referrerPolicy = 'strict-origin-when-cross-origin';
  }
  player.replaceChildren(content);
  $('#playing-title').textContent = video.title || 'Video';
  const url = video.url || (provider === 'youtube' ? `https://youtube.com/watch?v=${video.id}` : '#');
  $('#open-youtube').href = url;
  $('#open-youtube').textContent = `Open on ${providerName(video)} ↗`;
  playerSection.classList.remove('hidden');
  websiteSection.classList.add('hidden');
  remember('video', {
    ...video,
    url
  });
  renderHistory();
  playerSection.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

function openWebsite(item) {
  if (!item || !validBookmark(item)) return;
  const host = hostOf(item.url),
    embed = embedFor(item.url);
  $('#website-title').textContent = item.title || host;
  $('#website-open-original').href = item.url;
  $('#website-open-original').textContent = `Visit ${host} ↗`;
  $('#website-open-fallback').href = item.url;
  embedFrame.title = `Official embedded content: ${item.title||host}`;
  if (embed) {
    embedFrame.src = embed;
    embedFrame.classList.remove('hidden');
    $('#website-fallback').classList.add('hidden');
    $('#website-status').textContent = 'This provider offers an embed player. If it does not load, open the original link.';
  } else {
    embedFrame.src = 'about:blank';
    embedFrame.classList.add('hidden');
    $('#website-fallback').classList.remove('hidden');
    $('#website-status').textContent = 'This site does not have a compatible direct preview here.';
    $('#website-fallback-title').textContent = item.title || 'Ready when you are';
    $('#website-fallback-copy').textContent = 'This site does not provide a supported direct preview here, or may block embedding. Your saved link is safe; open it directly for the full experience.';
  }
  playerSection.classList.add('hidden');
  websiteSection.classList.remove('hidden');
  remember('website', item);
  renderHistory();
  websiteSection.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

function saveBookmark(urlValue, titleValue = '', noteValue = '', collectionValue = '', tagsValue = '', readLaterValue = false) {
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(urlValue.trim()) ? urlValue.trim() : `https://${urlValue.trim()}`);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
  } catch {
    return null;
  }
  const normalized = url.href;
  const existing = bookmarks.find((item) => item.url === normalized);
  if (existing) {
    if (titleValue) existing.title = titleValue;
    if (noteValue) existing.note = noteValue;
    if (collectionValue) existing.collection = collectionValue;
    if (tagsValue) existing.tags = [...new Set(tagsValue.split(',').map((tag) => tag.trim()).filter(Boolean))];
    existing.readLater = existing.readLater || readLaterValue;
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
    return existing;
  }
  const item = normalizeBookmark({
    id: makeId(),
    url: normalized,
    title: titleValue.trim() || hostOf(normalized),
    note: noteValue.trim(),
    collection: collectionValue.trim(),
    tags: [...new Set(tagsValue.split(',').map((tag) => tag.trim()).filter(Boolean))],
    readLater: readLaterValue,
    addedAt: new Date().toISOString()
  });
  bookmarks.unshift(item);
  saveArray(BOOKMARK_KEY, bookmarks);
  render();
  return item;
}

function renderReaderNotes() {
  const items = bookmarks.filter((item) => item.readLater || item.note);
  $('#reader-list').innerHTML = items.map((item) => `<article class="rounded-xl border border-[var(--color-border)] bg-black/10 p-4"><div class="flex items-start justify-between gap-4"><div><h3 class="font-semibold">${escapeHtml(item.title)}</h3><p class="mt-1 text-xs text-[var(--color-muted)]">${escapeHtml(hostOf(item.url))}${item.readLater?` · ${item.read?'Read':'Unread'}`:''}</p></div><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="shrink-0 text-xs font-bold text-[var(--color-primary)]">Open ↗</a></div><p class="mt-3 text-sm leading-6 text-[var(--color-muted)]">${item.note?escapeHtml(item.note):'No note yet — edit this saved link to add a reminder.'}</p></article>`).join('') || '<p class="text-sm text-[var(--color-muted)]">Saved link notes will appear here.</p>';
}

function renderCatalog() {
  const input = $('#catalog-search');
  if (input) input.dispatchEvent(new Event('input'));
}

$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});
$('#video-discovery-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = $('#discovery-query').value.trim();
  if (!query) return;
  const encoded = encodeURIComponent(query);
  const searchUrls = {
    youtube: `https://www.youtube.com/results?search_query=${encoded}`,
    vimeo: `https://vimeo.com/search?q=${encoded}`,
    dailymotion: `https://www.dailymotion.com/search/${encoded}/videos`,
    twitch: `https://www.twitch.tv/search?term=${encoded}`,
    archive: `https://archive.org/search?query=${encoded}&and%5B%5D=mediatype%3A%22movies%22`
  };
  window.open(searchUrls[$('#discovery-provider').value] || searchUrls.youtube, '_blank', 'noopener,noreferrer');
});
$('#discovery-bookmarklet').addEventListener('click', () => $('#bookmarklet-dialog').showModal());
searchInput.addEventListener('input', render);
$('#add-video').addEventListener('click', openAddDialog);
$('#sidebar-add').addEventListener('click', openAddDialog);
$('#empty-add').addEventListener('click', openAddDialog);
$('#close-dialog').addEventListener('click', () => videoDialog.close());
$('#close-bookmark-dialog').addEventListener('click', () => bookmarkDialog.close());
$('#nav-videos').addEventListener('click', () => {
  activeView = 'videos';
  searchInput.value = '';
  render();
});
$('#nav-bookmarks').addEventListener('click', () => {
  activeView = 'bookmarks';
  searchInput.value = '';
  render();
});
$('#nav-reading').addEventListener('click', () => {
  activeView = 'reading';
  searchInput.value = '';
  render();
});
$('#nav-history').addEventListener('click', () => {
  activeView = 'history';
  render();
});
$('#sidebar-toggle').addEventListener('click', (event) => {
  const sidebar = $('#sidebar'),
    open = event.currentTarget.getAttribute('aria-expanded') === 'true';
  event.currentTarget.setAttribute('aria-expanded', String(!open));
  sidebar.classList.toggle('-translate-x-full', open);
  if (innerWidth >= 1024) sidebar.classList.toggle('lg:translate-x-0', open);
});
$('#sort-select').addEventListener('change', render);
$('#collection-filter').addEventListener('change', render);
$('#tag-filter').addEventListener('change', render);
$('#favorites-filter').addEventListener('click', () => {
  favoritesOnly = !favoritesOnly;
  render();
});
$('#catalog-search').addEventListener('input', renderCatalog);
$('#close-website').addEventListener('click', () => {
  embedFrame.src = 'about:blank';
  websiteSection.classList.add('hidden');
});
$('#bookmarklet-open').addEventListener('click', () => $('#bookmarklet-dialog').showModal());
$('#reader-button').addEventListener('click', () => {
  renderReaderNotes();
  $('#reader-dialog').showModal();
});
 $('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
 $('#transfer-help').addEventListener('click', () => $('#transfer-dialog').showModal());
 $('#transfer-export').addEventListener('click', () => {
   $('#transfer-dialog').close();
   $('#export-button').click();
 });
 $('#transfer-import').addEventListener('click', () => {
   $('#transfer-dialog').close();
   $('#import-button').click();
 });
 document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $('#' + button.dataset.close).close()));
$('#clear-history').addEventListener('click', () => {
  historyItems = [];
  saveArray(HISTORY_KEY, historyItems);
  renderHistory();
  showToast('Recent history cleared.');
});
$('#link-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const source = parseVideoInput(linkInput.value);
  const message = $('#form-message');
  if (!source) {
    message.textContent = 'Paste a supported YouTube, Vimeo, Twitch clip, Dailymotion, Archive, MP4, or WebM link.';
    message.classList.add('text-[var(--color-primary)]');
    return;
  }
  const existing = videos.find((video) => (video.provider || 'youtube') === source.provider && video.id === source.id);
  if (existing) {
    videoDialog.close();
    playVideo(existing);
    showToast('That video is already in your library.');
    return;
  }
  message.textContent = `Adding ${providerName(source)} and finding its title…`;
  const details = await fetchDetails(source);
  const added = {
    ...source,
    ...details,
    title: details.title || `${providerName(source)} video`,
    addedAt: new Date().toISOString()
  };
  videos.unshift(added);
  const stored = saveArray(VIDEO_KEY, videos);
  render();
  videoDialog.close();
  linkInput.value = '';
  playVideo(added);
  showToast(stored ? 'Video added to your library.' : 'Added for this session; browser storage is full.');
});
$('#bookmark-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const item = saveBookmark($('#bookmark-url').value, $('#bookmark-title').value, $('#bookmark-note').value, $('#bookmark-collection').value, $('#bookmark-tags').value, $('#bookmark-read-later').checked);
  if (!item) {
    $('#bookmark-message').textContent = 'Enter a valid web address, such as https://example.com.';
    $('#bookmark-message').classList.add('text-[var(--color-primary)]');
    return;
  }
  bookmarkDialog.close();
  activeView = 'bookmarks';
  render();
  openWebsite(item);
  showToast('Website saved to your library.');
});
grid.addEventListener('click', (event) => {
  const remove = event.target.closest('.remove-video');
  if (remove) {
    videos = videos.filter((video) => !((video.provider || 'youtube') === remove.dataset.provider && video.id === remove.dataset.id));
    saveArray(VIDEO_KEY, videos);
    render();
    showToast('Video removed.');
    return;
  }
  const button = event.target.closest('.video-card');
  if (button) {
    const item = videos.find((video) => (video.provider || 'youtube') === button.dataset.provider && video.id === button.dataset.id);
    if (item) playVideo(item);
  }
});
bookmarkGrid.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  const item = bookmarks.find((entry) => entry.id === target.dataset.id);
  if (!item) return;
  if (target.matches('.remove-bookmark')) {
    bookmarks = bookmarks.filter((entry) => entry.id !== item.id);
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
    showToast('Link removed.');
  } else if (target.matches('.toggle-favorite')) {
    item.favorite = !item.favorite;
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
  } else if (target.matches('.preview-bookmark')) openWebsite(item);
  else if (target.matches('.read-later')) {
    item.readLater = true;
    item.read = false;
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
    showToast('Added to Read later.');
  } else if (target.matches('.toggle-read')) {
    item.read = !item.read;
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
  }
});
$('#catalog-grid').addEventListener('click', (event) => {
  const button = event.target.closest('.catalog-save');
  if (button) {
    const item = saveBookmark(button.dataset.url, button.dataset.title);
    if (item) {
      activeView = 'bookmarks';
      render();
      openWebsite(item);
      showToast(`${button.dataset.title} saved.`);
    }
  }
});
$('#export-button').addEventListener('click', () => {
  const data = {
    app: 'TubeSpace',
    version: 1,
    exportedAt: new Date().toISOString(),
    videos,
    bookmarks,
    history: historyItems
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `tubespace-backup-${new Date().toISOString().slice(0,10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('Library backup downloaded.');
});
$('#import-button').addEventListener('click', () => $('#import-file').click());
$('#import-file').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const incomingVideos = Array.isArray(data) ? data : (data.videos || []);
    const incomingBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
    for (const item of incomingVideos) {
      if (validVideo(item) && !videos.some((video) => (video.provider || 'youtube') === (item.provider || 'youtube') && video.id === item.id)) videos.push(item);
    }
    for (const raw of incomingBookmarks) {
      if (validBookmark(raw) && !bookmarks.some((item) => item.url === raw.url)) bookmarks.push(normalizeBookmark(raw));
    }
    saveArray(VIDEO_KEY, videos);
    saveArray(BOOKMARK_KEY, bookmarks);
    render();
    showToast('Backup merged into your library.');
  } catch {
    showToast('Could not read that backup file.');
  }
  event.target.value = '';
});
const bookmarkletCode = `javascript:(()=>{const u=location.href,t=document.title;const a='${location.origin}/';window.open(a+'?save='+encodeURIComponent(u)+'&title='+encodeURIComponent(t)+'&saveVideo=1','_blank')})()`;
$('#bookmarklet-link').href = bookmarkletCode;
window.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key.toLowerCase() === 'a' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) && !document.querySelector('dialog[open]')) openAddDialog();
  if (event.key === '?' && !document.querySelector('dialog[open]')) $('#help-dialog').showModal();
});
window.addEventListener('storage', (event) => {
  if (event.key === VIDEO_KEY) videos = loadArray(VIDEO_KEY).filter(validVideo);
  if (event.key === BOOKMARK_KEY) bookmarks = loadArray(BOOKMARK_KEY).filter(validBookmark).map(normalizeBookmark);
  render();
});
try {
  const params = new URLSearchParams(location.search),
    saveUrl = params.get('save');
  if (saveUrl) {
    const title = params.get('title') || '';
    const preferVideo = params.get('saveVideo') === '1';
    history.replaceState({}, '', location.pathname);
    const source = preferVideo ? parseVideoInput(saveUrl) : null;
    if (source) {
      const existing = videos.find((video) => (video.provider || 'youtube') === source.provider && video.id === source.id);
      if (existing) {
        activeView = 'videos';
        render();
        playVideo(existing);
        showToast('That video is already in your library.');
      } else {
        fetchDetails(source).then((details) => {
          const added = { ...source, ...details, title: title || details.title || `${providerName(source)} video`, addedAt: new Date().toISOString() };
          videos.unshift(added);
          saveArray(VIDEO_KEY, videos);
          activeView = 'videos';
          render();
          playVideo(added);
          showToast('Video saved from your browser.');
        });
      }
    } else {
      openBookmarkDialog(saveUrl, title);
    }
  }
} catch {
  /* Ignore malformed bookmarklet query values. */ }
renderCatalog();
render();
