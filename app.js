const topicInput = document.getElementById('topicInput');
const searchBtn = document.getElementById('searchBtn');
const results = document.getElementById('results');
const topicTitle = document.getElementById('topicTitle');
const liveResults = document.getElementById('liveResults');
const notes = document.getElementById('notes');
const saveBtn = document.getElementById('saveBtn');
const archiveList = document.getElementById('archiveList');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const starterTopics = document.getElementById('starterTopics');
const postTitle = document.getElementById('postTitle');
const postBody = document.getElementById('postBody');
const postBtn = document.getElementById('postBtn');
const boardPosts = document.getElementById('boardPosts');

const STARTER = [
  "COVID-19 origins lab leak",
  "election integrity 2024",
  "UFO UAP disclosure",
  "vaccine mandates",
  "Great Reset WEF",
  "social media censorship",
  "JFK assassination",
  "9/11",
  "Epstein network",
  "CBDC central bank digital currency"
];

// ========== LIVE FETCHER (Hacker News) ==========
async function fetchHN(query) {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=12`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    return data.hits || [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

function renderLiveResults(hits) {
  liveResults.innerHTML = '';

  if (hits.length === 0) {
    liveResults.innerHTML = `<div class="result-card"><p class="muted">> no signals found on this frequency</p></div>`;
    return;
  }

  hits.forEach(hit => {
    const card = document.createElement('div');
    card.className = 'result-card';

    const title = hit.title || hit.story_title || 'Untitled';
    const url = hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`;
    const points = hit.points || 0;
    const comments = hit.num_comments || 0;
    const author = hit.author || 'anon';
    const date = hit.created_at ? new Date(hit.created_at).toLocaleDateString() : '';

    card.innerHTML = `
      <a href="${url}" target="_blank" rel="noopener">${title}</a>
      <div class="result-meta">${points} points · ${comments} comments · ${author} · ${date}</div>
      <div class="result-snippet">${hit.story_text ? hit.story_text.slice(0, 220) + '...' : ''}</div>
      <button onclick="saveFinding('${title.replace(/'/g, "\\'")}', '${url}')">[ SAVE FINDING ]</button>
    `;
    liveResults.appendChild(card);
  });
}

async function exploreTopic(topic) {
  if (!topic.trim()) return;

  topicTitle.textContent = `// TARGET: ${topic.toUpperCase()}`;
  liveResults.innerHTML = `<div class="result-card"><p class="muted">> scanning network...</p></div>`;
  results.classList.remove('hidden');
  results.scrollIntoView({ behavior: 'smooth' });

  const hits = await fetchHN(topic);
  renderLiveResults(hits);
  notes.value = '';
}

// ========== LOCAL ARCHIVE ==========
function getArchive() {
  try {
    return JSON.parse(localStorage.getItem('controversyArchive') || '[]');
  } catch {
    return [];
  }
}

function saveArchive(data) {
  localStorage.setItem('controversyArchive', JSON.stringify(data));
  renderArchive();
}

function renderArchive() {
  const data = getArchive();
  archiveList.innerHTML = '';

  if (data.length === 0) {
    archiveList.innerHTML = '<p class="muted">> no entries in local memory</p>';
    return;
  }

  data.slice().reverse().forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'archive-item';
    div.innerHTML = `
      <h3>${item.topic}</h3>
      <div class="meta">// ${new Date(item.date).toLocaleString()}</div>
      <div class="notes">${item.notes || '> no notes'}</div>
      <button onclick="removeArchiveItem(${data.length - 1 - idx})">[ DELETE ]</button>
    `;
    archiveList.appendChild(div);
  });
}

window.removeArchiveItem = function(index) {
  const data = getArchive();
  data.splice(index, 1);
  saveArchive(data);
};

window.saveFinding = function(title, url) {
  const data = getArchive();
  data.push({
    topic: title,
    notes: `Source: ${url}`,
    date: new Date().toISOString()
  });
  saveArchive(data);
  alert('// FINDING SAVED TO LOCAL ARCHIVE');
};

// ========== LOCAL BOARD (anonymous) ==========
function getBoard() {
  try {
    return JSON.parse(localStorage.getItem('localBoard') || '[]');
  } catch {
    return [];
  }
}

function saveBoard(data) {
  localStorage.setItem('localBoard', JSON.stringify(data));
  renderBoard();
}

function renderBoard() {
  const posts = getBoard();
  boardPosts.innerHTML = '';

  if (posts.length === 0) {
    boardPosts.innerHTML = '<p class="muted">> board is empty. be the first signal.</p>';
    return;
  }

  posts.slice().reverse().forEach((post, idx) => {
    const div = document.createElement('div');
    div.className = 'board-post';
    div.innerHTML = `
      <div class="subject">${post.subject || 'Anonymous'}</div>
      <div class="meta">// ${new Date(post.date).toLocaleString()} · No.${posts.length - idx}</div>
      <div class="body">${post.body}</div>
    `;
    boardPosts.appendChild(div);
  });
}

// ========== EVENTS ==========
searchBtn.addEventListener('click', () => {
  exploreTopic(topicInput.value.trim());
});

topicInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') exploreTopic(topicInput.value.trim());
});

saveBtn.addEventListener('click', () => {
  const topic = topicTitle.textContent.replace('// TARGET: ', '');
  if (!topic) return;

  const data = getArchive();
  data.push({
    topic,
    notes: notes.value.trim(),
    date: new Date().toISOString()
  });
  saveArchive(data);
  alert('// SCAN SAVED TO LOCAL ARCHIVE');
});

postBtn.addEventListener('click', () => {
  const body = postBody.value.trim();
  if (!body) return;

  const posts = getBoard();
  posts.push({
    subject: postTitle.value.trim(),
    body,
    date: new Date().toISOString()
  });
  saveBoard(posts);

  postTitle.value = '';
  postBody.value = '';
});

exportBtn.addEventListener('click', () => {
  const payload = {
    archive: getArchive(),
    board: getBoard(),
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `controversy-dump-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', () => {
  if (confirm('// CONFIRM: WIPE ALL LOCAL DATA?')) {
    localStorage.removeItem('controversyArchive');
    localStorage.removeItem('localBoard');
    renderArchive();
    renderBoard();
  }
});

// Starter chips
STARTER.forEach(t => {
  const chip = document.createElement('button');
  chip.className = 'chip';
  chip.textContent = t;
  chip.addEventListener('click', () => {
    topicInput.value = t;
    exploreTopic(t);
  });
  starterTopics.appendChild(chip);
});

// Init
renderArchive();
renderBoard();
