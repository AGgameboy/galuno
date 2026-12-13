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
  const squareCanvas = get('editor-square-canvas');
  const squareFrame = get('editor-square-frame');
  const squareMat = get('editor-square-mat');
  const ratios = { square: 1, portrait: 3 / 4, landscape: 4 / 3 };
  let original;
  let selection = 0;

  function status(message) {
    get('editor-status').textContent = message;
  }

  function showMode(review) {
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
    cropControls.hidden = crop.value === 'original';
    get('editor-empty').hidden = Boolean(original);
    get('editor-preview').hidden = !original;
    get('editor-finish').disabled = !original;
    if (!original) return;

    const [left, top, right, bottom] = theme.frameOpenings[frame.value];
    editor.style.setProperty('--frame-image', `url('${theme.assets[frame.value]}')`);
    editor.style.setProperty('--frame-slice', frame.value === 'frame-antique' ? '28%' : '24%');
    editor.style.setProperty('--mat-image', `url('${theme.assets[mat.value]}')`);
    squareFrame.src = theme.assets[frame.value];
    Object.assign(squareMat.style, {
      left: `${(left - .008) * 100}%`, top: `${(top - .008) * 100}%`,
      width: `${(right - left + .016) * 100}%`, height: `${(bottom - top + .016) * 100}%`,
      backgroundImage: `url('${theme.assets[mat.value]}')`,
    });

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
  for (const control of [frame, mat, crop, region, horizontal, vertical, brightness, saturation]) {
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
  resetDraft();
  entry.hidden = false;
  get('editor-entry-static').hidden = true;
  syncEditor();
})();
