(() => {
  const get = id => document.getElementById(id);
  const editor = get('work-editor');
  const entry = get('editor-entry');
  const sourceInput = get('editor-file');
  const frame = get('editor-frame');
  const mat = get('editor-mat');
  const crop = get('editor-crop');
  const cropControls = get('editor-crop-controls');
  const region = get('editor-region');
  const horizontal = get('editor-x');
  const vertical = get('editor-y');
  const brightness = get('editor-brightness');
  const saturation = get('editor-saturation');
  const detailCanvas = get('editor-detail-canvas');
  const detailFrame = get('editor-detail-frame');
  const frameLayer = get('editor-frame-layer');
  const stage = detailFrame.parentElement;
  const detailMatImage = get('editor-detail-mat-image');
  const squareCanvas = get('editor-square-canvas');
  const squareFrame = get('editor-square-frame');
  const squareMat = get('editor-square-mat');
  const ratios = { square: 1, portrait: 3 / 4, landscape: 4 / 3 };
  let original;
  let selection = 0;
  let pendingDecoration;
  let cancelChoiceGesture;
  let closeChoicePanel;
  let paintedDecoration;
  const decodedAssets = new Map();
  const syncChoiceLabels = [];

  function status(message) {
    get('editor-status').textContent = message;
  }

  function showMode(review) {
    if (review) closeChoicePanel?.();
    get('editor-controls').hidden = review;
    get('editor-review').hidden = !review;
    get('editor-square-preview').hidden = !review;
    get('editor-finish').hidden = review;
    get('editor-title').textContent = review ? '一時プレビュー' : '作品を編集';
  }

  function resetAdjustments() {
    crop.value = 'original';
    region.value = '100';
    horizontal.value = vertical.value = '50';
    brightness.value = saturation.value = '100';
  }

  function resetDraft() {
    selection++;
    original = undefined;
    pendingDecoration = paintedDecoration = undefined;
    frameLayer.width = frameLayer.height = 1;
    detailMatImage.removeAttribute('src');
    squareFrame.removeAttribute('src');
    squareMat.style.removeProperty('background-image');
    for (const canvas of [detailCanvas, squareCanvas]) canvas.width = canvas.height = 1;
    frame.value = theme.defaultFrame;
    mat.value = theme.defaultMat;
    sourceInput.value = '';
    resetAdjustments();
    status('');
    showMode(false);
    render();
  }

  function draw(canvas, image, x, y, width, height) {
    const scale = Math.min(1, 960 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d').drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height);
  }

  function render() {
    syncChoiceLabels.forEach(sync => sync());
    cropControls.hidden = crop.value === 'original';
    get('editor-empty').hidden = Boolean(original);
    get('editor-preview').hidden = !original;
    get('editor-finish').disabled = !original || paintedDecoration?.key !== decorationKey();
    if (!original) return;

    const { naturalWidth, naturalHeight } = original;
    const ratio = ratios[crop.value];
    const fraction = ratio ? Number(region.value) / 100 : 1;
    const width = (ratio ? Math.min(naturalWidth, naturalHeight * ratio) : naturalWidth) * fraction;
    const height = ratio ? width / ratio : naturalHeight;
    const x = (naturalWidth - width) * Number(horizontal.value) / 100;
    const y = (naturalHeight - height) * Number(vertical.value) / 100;
    draw(detailCanvas, original, x, y, width, height);
    draw(squareCanvas, detailCanvas, 0, 0, detailCanvas.width, detailCanvas.height);
    const filter = `brightness(${brightness.value}%) saturate(${saturation.value}%)`;
    detailCanvas.style.filter = squareCanvas.style.filter = filter;
    updateDecoration();
  }

  function decorationKey() {
    return frame.value + '/' + mat.value;
  }

  function decodeAsset(key) {
    if (!decodedAssets.has(key)) {
      const asset = new Image();
      asset.src = theme.assets[key];
      const ready = asset.decode().then(() => asset).catch(error => {
        decodedAssets.delete(key);
        throw error;
      });
      decodedAssets.set(key, ready);
    }
    return decodedAssets.get(key);
  }

  function drawFrame() {
    if (!paintedDecoration || !editor.open) return;
    const { image, frameKey } = paintedDecoration;
    if (!stage.clientWidth) return;
    const sourceSize = image.naturalWidth;
    const slice = Math.round(sourceSize * (frameKey === 'frame-antique' ? .28 : .24));
    const [left, top, right, bottom] = theme.frameOpenings[frameKey];
    const ratios = [left, top, 1 - right, 1 - bottom].map(part => part * sourceSize / slice);
    const horizontalInset = ratios[0] + ratios[2];
    const verticalInset = ratios[1] + ratios[3];
    const ratio = detailCanvas.width / detailCanvas.height;
    const photoFit = parseFloat(getComputedStyle(editor).getPropertyValue('--editor-photo-fit')) / 100;
    const maxOpeningHeight = editor.clientHeight * .34 / photoFit;
    // Keep corners from overlapping even for very wide or narrow photos.
    const edge = Math.min(
      Math.max(28, Math.min(innerWidth * .09, 64)),
      stage.clientWidth / 2,
      stage.clientWidth / (horizontalInset + ratio * (2 - verticalInset)),
      maxOpeningHeight * ratio / (2 - horizontalInset),
      maxOpeningHeight / (2 - verticalInset),
    );
    const insets = ratios.map(part => part * edge);
    const [openingLeft, openingTop, openingRight, openingBottom] = insets;
    const openingWidth = Math.min(stage.clientWidth - openingLeft - openingRight, maxOpeningHeight * ratio);
    const width = openingWidth + openingLeft + openingRight;
    const height = openingWidth / ratio + openingTop + openingBottom;
    detailFrame.style.width = `${width}px`;
    detailFrame.style.height = `${height}px`;
    ['left', 'top', 'right', 'bottom'].forEach((side, index) => {
      detailFrame.style.setProperty(`--opening-${side}`, `${insets[index]}px`);
    });
    const resolution = Math.min(devicePixelRatio || 1, 2);
    frameLayer.width = Math.max(1, Math.round(width * resolution));
    frameLayer.height = Math.max(1, Math.round(height * resolution));
    const context = frameLayer.getContext('2d');
    context.scale(frameLayer.width / width, frameLayer.height / height);

    // Uniformly scale each corner and repeat only the edge strips.
    const far = sourceSize - slice;
    const middle = far - slice;
    const tile = middle * edge / slice;
    for (const [sourceX, x] of [[0, 0], [far, width - edge]]) {
      for (const [sourceY, y] of [[0, 0], [far, height - edge]]) {
        context.drawImage(image, sourceX, sourceY, slice, slice, x, y, edge, edge);
      }
    }

    const middleWidth = width - 2 * edge;
    const middleHeight = height - 2 * edge;
    for (let x = 0; x < middleWidth; x += tile) {
      const drawn = Math.min(tile, middleWidth - x);
      const sourceLength = drawn * slice / edge;
      for (const [sourceY, y] of [[0, 0], [far, height - edge]]) {
        context.drawImage(image, slice, sourceY, sourceLength, slice, edge + x, y, drawn, edge);
      }
    }
    for (let y = 0; y < middleHeight; y += tile) {
      const drawn = Math.min(tile, middleHeight - y);
      const sourceLength = drawn * slice / edge;
      for (const [sourceX, x] of [[0, 0], [far, width - edge]]) {
        context.drawImage(image, sourceX, slice, slice, sourceLength, x, edge + y, edge, drawn);
      }
    }
  }

  async function updateDecoration() {
    const key = decorationKey();
    if (paintedDecoration?.key === key) {
      pendingDecoration = undefined;
      drawFrame();
      get('editor-finish').disabled = false;
      return;
    }
    if (pendingDecoration?.key === key) return;
    const frameKey = frame.value;
    const matKey = mat.value;
    const request = { key };
    pendingDecoration = request;
    get('editor-finish').disabled = true;
    try {
      const [image, matImage] = await Promise.all([decodeAsset(frameKey), decodeAsset(matKey)]);
      if (pendingDecoration !== request || !original) return;
      paintedDecoration = { key, image, frameKey };
      const [left, top, right, bottom] = theme.frameOpenings[frameKey];
      squareFrame.src = image.src;
      detailMatImage.src = matImage.src;
      Object.assign(squareMat.style, {
        left: `${left * 100}%`, top: `${top * 100}%`,
        width: `${(right - left) * 100}%`, height: `${(bottom - top) * 100}%`,
        backgroundImage: `url('${matImage.src}')`,
      });
      drawFrame();
      get('editor-finish').disabled = false;
    } catch {
      if (pendingDecoration === request) status('額縁または台紙を表示できません。選び直してください。');
    } finally {
      if (pendingDecoration === request) pendingDecoration = undefined;
    }
  }

  async function choose(source, isFile = false) {
    const request = ++selection;
    const image = new Image();
    const url = isFile ? URL.createObjectURL(source) : source;
    try {
      image.src = url;
      await image.decode();
      if (request !== selection) return;
      if (image.naturalWidth * image.naturalHeight > 48_000_000) {
        status('画像が大きすぎます。4800万画素以下の写真を選んでください。');
        return;
      }
      original = image;
      resetAdjustments();
      status('写真を選択しました。');
      render();
    } catch {
      if (request === selection) status('画像を読み込めません。JPEG、PNG、WebPの写真を選んでください。');
    } finally {
      if (isFile) URL.revokeObjectURL(url);
    }
  }

  function syncEditor() {
    if (location.hash !== '#edit') {
      closeChoicePanel?.();
      if (editor.open) {
        selection++;
        sourceInput.value = '';
        editor.close();
        entry.focus({ preventScroll: true });
      }
      return;
    }
    if (editor.open) return;
    const wall = get('wall').value;
    editor.style.setProperty('--surface', theme.palettes[wall].surface);
    editor.style.setProperty('--wall', `url('${theme.assets[wall]}')`);
    editor.showModal();
    render();
  }

  function leave() {
    if (history.state?.galleryEditor) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      syncEditor();
    }
  }

  entry.addEventListener('click', () => {
    history.pushState({ galleryEditor: true }, '', '#edit');
    syncEditor();
  });
  addEventListener('popstate', syncEditor);
  addEventListener('hashchange', syncEditor);
  editor.addEventListener('cancel', event => {
    event.preventDefault();
    leave();
  });
  get('editor-back').addEventListener('click', leave);
  get('editor-skip').addEventListener('click', leave);
  get('editor-discard').addEventListener('click', () => {
    resetDraft();
    leave();
  });
  get('editor-reset').addEventListener('click', () => {
    frame.value = theme.defaultFrame;
    mat.value = theme.defaultMat;
    resetAdjustments();
    render();
    status('編集をリセットしました。');
  });
  get('editor-finish').addEventListener('click', () => {
    showMode(true);
    get('editor-edit-again').focus();
  });
  get('editor-edit-again').addEventListener('click', () => {
    showMode(false);
    get('editor-finish').focus();
  });

  sourceInput.addEventListener('change', () => {
    const file = sourceInput.files[0];
    sourceInput.value = '';
    if (!file) return;
    selection++;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20_000_000) {
      status('20 MB以下のJPEG、PNG、WebPの写真を選んでください。');
      return;
    }
    choose(file, true);
  });
  get('editor-sample').addEventListener('change', event => {
    if (event.currentTarget.value) choose(event.currentTarget.value);
    event.currentTarget.value = '';
  });
  for (const control of [frame, mat, crop]) {
    control.addEventListener('change', render);
  }
  for (const control of [region, horizontal, vertical, brightness, saturation]) {
    control.addEventListener('input', render);
  }
  for (const id of ['editor-frame', 'editor-mat']) {
    const source = get(id === 'editor-frame' ? 'frame' : 'mat');
    get(id).append(...[...source.options].map(option => option.cloneNode(true)));
  }
  for (const tile of document.querySelectorAll('main .tile')) {
    const option = document.createElement('option');
    option.value = tile.querySelector('.mat img').getAttribute('src');
    option.textContent = tile.querySelector('.name').textContent;
    get('editor-sample').append(option);
  }
  function setupChoice(select) {
    const label = select.getAttribute('aria-label');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = select.id + '-trigger';
    trigger.className = 'editor-choice-trigger';
    trigger.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('div');
    panel.id = select.id + '-options';
    panel.className = 'editor-choice-options';
    panel.hidden = true;
    trigger.setAttribute('aria-controls', panel.id);
    select.after(trigger, panel);
    const options = [...select.options].filter(option => option.value);
    const buttons = options.map(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option.text;
      panel.append(button);
      bindIntent(button, () => {
        select.value = option.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        close(true);
      });
      return button;
    });

    function sync() {
      const option = select.selectedOptions[0];
      trigger.textContent = option?.text || label;
      trigger.setAttribute('aria-label', label + '：' + trigger.textContent);
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', String(select.value === options[index].value));
      });
    }

    function close(restoreFocus = false) {
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      closeChoicePanel = undefined;
      cancelChoiceGesture?.();
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }

    bindIntent(trigger, () => {
      if (!panel.hidden) {
        close();
        return;
      }
      closeChoicePanel?.();
      closeChoicePanel = close;
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
    });

    select.parentElement.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || panel.hidden) return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    });
    syncChoiceLabels.push(sync);
  }

  function bindIntent(button, activate) {
    let gesture;
    let ready = false;
    function cancel() {
      gesture = undefined;
      ready = false;
    }
    button.addEventListener('pointerdown', event => {
      cancelChoiceGesture?.();
      if (!event.isPrimary || event.button !== 0) return;
      cancelChoiceGesture = cancel;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    });
    function moved(event) {
      return Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10;
    }
    button.addEventListener('pointermove', event => {
      if (gesture?.id === event.pointerId && moved(event)) cancel();
    });
    button.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      ready = !moved(event) && performance.now() - gesture.time < 500 &&
        button.contains(document.elementFromPoint(event.clientX, event.clientY));
      gesture = undefined;
    });
    button.addEventListener('pointerleave', () => { if (gesture) cancel(); });
    for (const type of ['pointercancel', 'contextmenu']) button.addEventListener(type, cancel);
    button.addEventListener('click', event => {
      const intentional = event.isTrusted && (event.detail === 0 || ready);
      cancel();
      if (intentional) activate();
    });
  }

  for (const id of ['editor-sample', 'editor-frame', 'editor-mat', 'editor-crop']) setupChoice(get(id));
  addEventListener('resize', () => { cancelChoiceGesture?.(); drawFrame(); });
  editor.addEventListener('scroll', () => cancelChoiceGesture?.(), { capture: true });
  new ResizeObserver(drawFrame).observe(stage);
  resetDraft();
  entry.hidden = false;
  get('editor-entry-static').hidden = true;
  syncEditor();
})();
