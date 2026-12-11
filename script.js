(() => {
  'use strict';

  const owner = 'hadsadkdbhh';
  const categories = { research: 'Research', tools: 'Tools', web: 'Web', other: 'Other' };
  const curated = [
    {
      name: 'evigraph-rag', category: 'research', language: 'Python',
      description: 'An experimental RAG project that searches candidate evidence states, checks numerical support and generates answers from a compact support subgraph.',
      tags: ['RAG', 'Evidence verification']
    },
    {
      name: 'XIPU-MCP-Windows', category: 'tools', language: 'TypeScript',
      description: 'A Windows port of XIPU MCP for Learning Mall courses, downloadable materials and deadlines. School sign-in is required; the upstream project is credited in the repository.',
      tags: ['Electron', 'MCP']
    },
    {
      name: 'csi205tc-portfolio', category: 'web', language: 'HTML',
      description: 'This GitHub Pages portfolio, connecting public projects with coursework in networking and distributed computing.',
      tags: ['CSS', 'GitHub Pages']
    }
  ];
  const known = new Map(curated.map(project => [project.name.toLowerCase(), project]));
  let projects = curated.map(project => ({ ...project, url: `https://github.com/${owner}/${project.name}` }));
  let category = 'all';
  let query = '';
  let isRefreshing = false;

  const controls = document.getElementById('directory-controls');
  const filters = document.getElementById('project-filters');
  const search = document.getElementById('project-search');
  const refresh = document.getElementById('refresh-projects');
  const list = document.getElementById('project-list');
  const count = document.getElementById('result-count');
  const note = document.getElementById('directory-note');
  const empty = document.getElementById('empty-state');
  const reset = document.getElementById('reset-filters');
  if (!controls || !filters || !search || !refresh || !list || !count || !note || !empty || !reset) return;

  const normalized = value => String(value || '').normalize('NFKC').toLocaleLowerCase();

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function projectRow(project) {
    const row = element('article', 'repo-row');
    const detail = element('div', 'repo-details');
    const heading = element('h3');
    const title = element('a', '', project.name);
    title.href = project.url;
    heading.append(title);
    detail.append(heading, element('p', '', project.description || 'Explore the repository for project details and documentation.'));
    const tags = element('div', 'repo-tags');
    const labels = [project.language, ...(project.tags || []), project.fork ? 'Fork' : '', project.archived ? 'Archived' : ''].filter(Boolean);
    [...new Set(labels)].slice(0, 5).forEach(label => tags.append(element('span', '', label)));
    if (tags.childElementCount) detail.append(tags);
    const link = element('a', 'repo-link', 'Repository');
    link.href = project.url;
    link.setAttribute('aria-label', `View ${project.name} on GitHub`);
    row.append(element('div', 'repo-category', categories[project.category] || categories.other), detail, link);
    return row;
  }

  function render() {
    const matches = projects.filter(project => {
      const categoryMatch = category === 'all' || category === project.category;
      const searchable = normalized([project.name, project.description, project.language, categories[project.category], ...(project.tags || [])].join(' '));
      return categoryMatch && searchable.includes(query);
    });
    const fragment = document.createDocumentFragment();
    matches.forEach(project => fragment.append(projectRow(project)));
    list.replaceChildren(fragment);
    empty.hidden = matches.length !== 0;
    const noun = projects.length === 1 ? 'public project' : 'public projects';
    count.textContent = matches.length === projects.length ? `${projects.length} ${noun}` : `${matches.length} of ${projects.length} ${noun}`;
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
      if (button.dataset.category === 'other') button.hidden = !projects.some(project => project.category === 'other');
    });
  }

  function safePublicProject(repo) {
    if (!repo || repo.private !== false || typeof repo.name !== 'string' || !/^[a-zA-Z0-9_.-]+$/.test(repo.name)) return null;
    if (normalized(repo.owner && repo.owner.login) !== owner) return null;
    let url;
    try { url = new URL(repo.html_url); } catch { return null; }
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password || url.port || url.search || url.hash) return null;
    if (normalized(url.pathname) !== normalized(`/${owner}/${repo.name}`)) return null;
    const editorial = known.get(repo.name.toLowerCase());
    const topics = Array.isArray(repo.topics) ? repo.topics.filter(value => typeof value === 'string').slice(0, 3) : [];
    return {
      name: repo.name,
      url: url.href,
      description: editorial ? editorial.description : typeof repo.description === 'string' ? repo.description : '',
      category: editorial ? editorial.category : 'other',
      language: typeof repo.language === 'string' ? repo.language : '',
      tags: editorial ? editorial.tags : topics,
      fork: repo.fork === true,
      archived: repo.archived === true
    };
  }

  async function refreshProjects() {
    if (isRefreshing) return;
    isRefreshing = true;
    refresh.disabled = true;
    refresh.textContent = 'Checking GitHub…';
    list.setAttribute('aria-busy', 'true');
    note.textContent = 'Checking the public GitHub repository list…';
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const fetched = new Map();
      let complete = false;
      for (let page = 1; page <= 20; page += 1) {
        const response = await fetch(`https://api.github.com/users/${owner}/repos?type=owner&sort=updated&per_page=100&page=${page}`, {
          headers: { Accept: 'application/vnd.github+json' },
          credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal
        });
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Unexpected repository response');
        data.forEach(repo => {
          const project = safePublicProject(repo);
          if (project) fetched.set(project.name.toLowerCase(), project);
        });
        if (data.length < 100) { complete = true; break; }
      }
      if (!complete) throw new Error('Repository listing is incomplete');
      const order = new Map(curated.map((project, index) => [project.name.toLowerCase(), index]));
      projects = [...fetched.values()].sort((a, b) => {
        const rankA = order.has(a.name.toLowerCase()) ? order.get(a.name.toLowerCase()) : 100;
        const rankB = order.has(b.name.toLowerCase()) ? order.get(b.name.toLowerCase()) : 100;
        return rankA - rankB || a.name.localeCompare(b.name);
      });
      if (category === 'other' && !projects.some(project => project.category === 'other')) category = 'all';
      render();
      note.textContent = 'Public repository list refreshed from GitHub just now. Featured summaries are curated; see each repository for current details.';
    } catch {
      note.textContent = 'GitHub could not be reached or its public request limit was reached. The existing project list is still available; you can try again or visit GitHub directly.';
    } finally {
      window.clearTimeout(timeout);
      isRefreshing = false;
      refresh.disabled = false;
      refresh.textContent = 'Refresh from GitHub';
      list.removeAttribute('aria-busy');
    }
  }

  controls.hidden = false;
  filters.hidden = false;
  note.textContent = 'Public repositories only. Use refresh to check GitHub for newly published projects.';
  search.addEventListener('input', () => { query = normalized(search.value.trim()); render(); });
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-category]');
    if (!button || !filters.contains(button)) return;
    category = button.dataset.category;
    render();
  });
  reset.addEventListener('click', () => {
    category = 'all'; query = ''; search.value = ''; render(); search.focus();
  });
  refresh.addEventListener('click', refreshProjects);
  render();
})();
