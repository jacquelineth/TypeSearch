function formatSize(size) {
  if (size < 0) {
    return '';
  }
  if (size < 1024) {
    return `${size} b`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} k`;
  }
  if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} m`;
  }
  return `${(size / (1024 * 1024 * 1024)).toFixed(1)} g`;
}

function formatDate(value) {
  if (!value) {
    return '';
  }
  const d = new Date(value);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function setupUi() {
  const rootPath = document.getElementById('rootPath');
  const filePattern = document.getElementById('filePattern');
  const searchTerm = document.getElementById('searchTerm');
  const goBtn = document.getElementById('goBtn');
  const stopBtn = document.getElementById('stopBtn');
  const browseBtn = document.getElementById('browseBtn');
  const exploringField = document.getElementById('exploringField');
  const matchesField = document.getElementById('matchesField');
  const rendererSelect = document.getElementById('renderer');
  const table = document.getElementById('resultsTable');
  const tableBody = table.querySelector('tbody');
  const list = document.getElementById('resultsList');

  let matches = 0;

  const setSearching = (searching) => {
    goBtn.disabled = searching;
    stopBtn.disabled = !searching;
  };

  const setRenderer = (renderer) => {
    const tableMode = renderer === 'table';
    table.classList.toggle('hidden', !tableMode);
    list.classList.toggle('hidden', tableMode);
  };

  const addMatch = (event) => {
    matches += 1;
    matchesField.value = String(matches);

    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${event.element.text}</td><td>${formatSize(event.element.size)}</td><td>${formatSize(event.element.compressedSize)}</td><td>${formatDate(event.element.lastModified)}</td><td>${event.element.attributes}</td>`;
    tr.addEventListener('dblclick', () => {
      if (event.element.isFile || event.element.isArchiveEntry) {
        window.typeSearchApi.openPath(event.element.text).catch(() => {
          // Ignored.
        });
      }
    });
    tableBody.appendChild(tr);

    const li = document.createElement('li');
    li.textContent = event.element.text;
    list.appendChild(li);
  };

  const clearResults = () => {
    tableBody.innerHTML = '';
    list.innerHTML = '';
    matches = 0;
    matchesField.value = '0';
  };

  const persistState = () =>
    window.typeSearchApi.saveUiState({
      rootPath: rootPath.value,
      filePattern: filePattern.value,
      searchTerm: searchTerm.value,
      renderer: rendererSelect.value,
    });

  window.typeSearchApi.loadUiState().then((state) => {
    rootPath.value = state.rootPath || rootPath.value;
    filePattern.value = state.filePattern || '*';
    searchTerm.value = state.searchTerm || '';
    rendererSelect.value = state.renderer || 'table';
    setRenderer(rendererSelect.value);
  });

  browseBtn.addEventListener('click', async () => {
    const selected = await window.typeSearchApi.chooseFolder();
    if (selected) {
      rootPath.value = selected;
      await persistState();
    }
  });

  rendererSelect.addEventListener('change', async () => {
    setRenderer(rendererSelect.value);
    await persistState();
  });

  goBtn.addEventListener('click', async () => {
    setSearching(true);
    clearResults();
    exploringField.value = '';
    await persistState();

    try {
      await window.typeSearchApi.startSearch({
        rootPath: rootPath.value,
        filePattern: filePattern.value || '*',
        searchTerm: searchTerm.value,
      });
    } finally {
      setSearching(false);
    }
  });

  stopBtn.addEventListener('click', async () => {
    await window.typeSearchApi.stopSearch();
  });

  window.typeSearchApi.onSearchEvent((event) => {
    switch (event.type) {
      case 'START':
        clearResults();
        exploringField.style.color = '#2c2620';
        break;
      case 'EXPLORING':
        exploringField.value = event.element.text;
        break;
      case 'MATCH':
        addMatch(event);
        break;
      case 'END':
        if (matches === 0) {
          exploringField.value = 'No match found';
          exploringField.style.color = '#b02a37';
        } else {
          exploringField.value = '';
        }
        break;
      default:
        break;
    }
  });
}

setupUi();
