(() => {
  const tiles = [...document.querySelectorAll('.tile')];
  const descriptions = [
    '吊り輪と端正な文字盤が残る銀色の懐中時計。',
    '箱型の本体にレンズとファインダーが並ぶカメラ。',
    '長い時間を経た革装丁。縁の模様と表面の質感が見える。',
    '花と鳥の文様が描かれた磁器の受け皿。',
    'ゼンマイで動く緑の模型車。丸みのある車体が特徴。',
    'キャップを外した黄色い万年筆。ペン先まで見える。',
    '円形のイヤーカップを備えた黒いヘッドホン。',
    '母岩の上に紫色のアメシストの結晶が群生する。',
    '黒い円盤に黄色いラベルが映えるレコード。',
  ];
  const artworks = tiles.map((tile, index) => {
    const image = tile.querySelector('.mat img');
    const artwork = {
      id: image.getAttribute('src').split('/').pop().replace('.webp', ''),
      image: image.getAttribute('src'),
      alt: image.alt,
      title: tile.querySelector('.name').textContent,
      description: descriptions[index],
      liked: false,
      saved: false,
    };
    const link = document.createElement('a');
    link.className = 'work-link';
    link.href = '#work-' + artwork.id;
    link.setAttribute('aria-label', artwork.title + 'の詳細');
    link.append(...tile.childNodes);
    tile.append(link);
    return artwork;
  });

  const detail = document.querySelector('.work-detail');
  const viewer = document.querySelector('.photo-viewer');
  const get = id => document.getElementById(id);
  const stage = get('detail-stage');
  const detailImage = get('detail-photo');
  const viewerImage = get('viewer-photo');
  const viewport = get('viewer-viewport');
  const links = tiles.map(tile => tile.querySelector('a'));
  let active = 0;
  let returnLink;

  function render() {
    const work = artworks[active];
    const wallpaper = get('wall').value;
    const frame = get('frame').value;
    const mat = get('mat').value;
    detail.style.setProperty('--surface', theme.palettes[wallpaper].surface);
    detail.style.setProperty('--wall', `url('${theme.assets[wallpaper]}')`);
    detail.style.setProperty('--frame-image', `url('${theme.assets[frame]}')`);
    detail.style.setProperty('--frame-slice', frame === 'frame-antique' ? '28%' : '24%');
    detail.style.setProperty('--mat-image', `url('${theme.assets[mat]}')`);
    detailImage.src = work.image;
    detailImage.alt = work.alt;
    get('detail-title').textContent = work.title;
    get('detail-description').textContent = work.description;
    get('detail-count').textContent = `${active + 1} / ${artworks.length}`;
    get('detail-like').setAttribute('aria-pressed', work.liked);
    get('detail-save').setAttribute('aria-pressed', work.saved);
    get('detail-menu').open = false;
  }

  function syncRoute() {
    const index = artworks.findIndex(work => '#work-' + work.id === location.hash);
    if (index < 0) {
      if (viewer.open) closeViewer();
      if (detail.open) {
        detail.close();
        returnLink?.focus({ preventScroll: true });
      }
      return;
    }
    active = index;
    render();
    if (!detail.open) {
      const origin = artworks.findIndex(work => work.id === history.state?.originWork);
      returnLink = links[origin < 0 ? index : origin];
      detail.showModal();
      detail.scrollTop = 0;
    }
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ originWork: link.hash.slice(6) }, '', link.hash);
      syncRoute();
    });
  }

  function returnToGallery() {
    if (history.state?.originWork) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      syncRoute();
    }
  }

  function navigate(offset) {
    const next = (active + offset + artworks.length) % artworks.length;
    history.replaceState(history.state, '', links[next].hash);
    syncRoute();
  }

  addEventListener('popstate', syncRoute);
  addEventListener('hashchange', syncRoute);
  get('detail-back').addEventListener('click', returnToGallery);
  get('detail-author').addEventListener('click', event => {
    event.preventDefault();
    returnToGallery();
  });
  detail.addEventListener('cancel', event => {
    event.preventDefault();
    returnToGallery();
  });
  get('detail-previous').addEventListener('click', () => navigate(-1));
  get('detail-next').addEventListener('click', () => navigate(1));
  detail.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || viewer.open) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  let swipe;
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { swipe = undefined; });
  for (const [buttonId, property] of [['detail-like', 'liked'], ['detail-save', 'saved']]) {
    get(buttonId).addEventListener('click', event => {
      const work = artworks[active];
      work[property] = !work[property];
      event.currentTarget.setAttribute('aria-pressed', work[property]);
    });
  }
  get('detail-plain').addEventListener('click', event => {
    const plain = stage.toggleAttribute('data-plain');
    event.currentTarget.setAttribute('aria-pressed', plain);
  });

  let zoom = 1;
  const pointers = new Map();
  let pinch;
  function setZoom(value) {
    const next = Math.min(4, Math.max(1, value));
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / zoom;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / zoom;
    zoom = next;
    viewport.style.setProperty('--zoom', zoom);
    viewport.scrollLeft = centerX * zoom - viewport.clientWidth / 2;
    viewport.scrollTop = centerY * zoom - viewport.clientHeight / 2;
    get('viewer-scale').textContent = Math.round(zoom * 100) + '%';
    get('viewer-smaller').disabled = zoom === 1;
    get('viewer-larger').disabled = zoom === 4;
  }

  function openViewer() {
    viewerImage.src = detailImage.src;
    viewerImage.alt = detailImage.alt;
    viewer.showModal();
    setZoom(1);
    viewer.requestFullscreen?.()?.catch(() => {});
  }

  function closeViewer() {
    if (document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
    viewer.close();
    pointers.clear();
    pinch = undefined;
  }

  get('detail-fullscreen').addEventListener('click', openViewer);
  get('viewer-close').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', event => {
    event.preventDefault();
    closeViewer();
  });
  get('viewer-larger').addEventListener('click', () => setZoom(zoom + .5));
  get('viewer-smaller').addEventListener('click', () => setZoom(zoom - .5));
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  viewport.addEventListener('pointerdown', event => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    viewport.setPointerCapture(event.pointerId);
    if (pointers.size === 2) pinch = { distance: Math.max(1, distance()), zoom };
  });
  viewport.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2 && pinch) setZoom(pinch.zoom * distance() / pinch.distance);
    else if (pointers.size === 1 && zoom > 1) {
      viewport.scrollLeft += previous.x - event.clientX;
      viewport.scrollTop += previous.y - event.clientY;
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, event => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = undefined;
    });
  }
  syncRoute();
})();
