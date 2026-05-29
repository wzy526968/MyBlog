const POSTS = [
  {
    title: "二分查找的边界模型",
    category: "数据结构与算法",
    tags: ["算法", "数据结构", "复杂度"],
    date: "2026-05-21",
    minutes: 8,
    excerpt: "用循环不变量解释二分查找，避免 left/right 边界在题解中反复出错。"
  },
  {
    title: "MySQL 评论表从 0 到可上线",
    category: "MySQL 实践",
    tags: ["MySQL", "后端", "Express"],
    date: "2026-05-20",
    minutes: 6,
    excerpt: "设计 comments 表、处理输入校验、连接池和接口返回结构。"
  },
  {
    title: "定积分的几何意义与工程直觉",
    category: "高数笔记",
    tags: ["高数", "积分", "数学"],
    date: "2026-05-18",
    minutes: 10,
    excerpt: "把积分看作连续累加，并用可视化思路理解面积、平均值和误差。"
  },
  {
    title: "一次前端项目的性能预算",
    category: "工程复盘",
    tags: ["前端", "性能", "工程化"],
    date: "2026-05-16",
    minutes: 7,
    excerpt: "从首屏资源、字体加载、图片策略和缓存四个角度约束页面速度。"
  },
  {
    title: "栈与单调栈：从括号匹配到每日温度",
    category: "数据结构与算法",
    tags: ["算法", "栈", "数据结构"],
    date: "2026-05-14",
    minutes: 9,
    excerpt: "用同一个状态机视角理解栈类问题，提炼可迁移的模板。"
  },
  {
    title: "极限定义中的 epsilon 为什么重要",
    category: "高数笔记",
    tags: ["高数", "极限", "数学"],
    date: "2026-05-12",
    minutes: 11,
    excerpt: "从严格定义出发，解释函数逼近、误差控制和证明结构。"
  }
];

const FALLBACK_PROJECTS = [
  {
    name: "algorithm-notes",
    html_url: "https://github.com/wzy526968",
    description: "算法学习笔记与题解沉淀。",
    stargazers_count: 0,
    forks_count: 0,
    language: "C++",
    languages: { "C++": 72, JavaScript: 18, Markdown: 10 }
  },
  {
    name: "mysql-practice",
    html_url: "https://github.com/wzy526968",
    description: "MySQL 表设计、查询优化和后端接口练习。",
    stargazers_count: 0,
    forks_count: 0,
    language: "SQL",
    languages: { SQL: 70, JavaScript: 30 }
  },
  {
    name: "calculus-lab",
    html_url: "https://github.com/wzy526968",
    description: "高数公式、例题和学习路线记录。",
    stargazers_count: 0,
    forks_count: 0,
    language: "Markdown",
    languages: { Markdown: 82, HTML: 18 }
  }
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

async function fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
}

function initAvatarFallback() {
  const avatar = $("[data-avatar]");
  if (!avatar) return;

  avatar.addEventListener("error", () => {
    avatar.style.display = "none";
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = savedTheme || (prefersDark ? "dark" : "light");
  document.documentElement.dataset.theme = theme;

  $("#themeToggle").addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
  });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function highlightCode(line) {
  const keywordSet = new Set(["return", "while", "if", "else", "const", "static_cast", "vector"]);
  const typeSet = new Set(["int", "size_t", "string", "bool", "void", "long", "double"]);
  const commentIndex = line.indexOf("//");
  const codePart = commentIndex >= 0 ? line.slice(0, commentIndex) : line;
  const commentPart = commentIndex >= 0 ? line.slice(commentIndex) : "";

  const highlightPlain = (segment) =>
    escapeHtml(segment).replace(/\b(static_cast|vector|return|while|if|else|const|int|size_t|string|bool|void|long|double|\d+)\b/g, (token) => {
      if (/^\d+$/.test(token)) return `<span class="token-number">${token}</span>`;
      if (typeSet.has(token)) return `<span class="token-type">${token}</span>`;
      if (keywordSet.has(token)) return `<span class="token-keyword">${token}</span>`;
      return token;
    });

  const highlightedCode = codePart
    .split(/(".*?"|'.*?')/g)
    .map((segment) => {
      if ((segment.startsWith('"') && segment.endsWith('"')) || (segment.startsWith("'") && segment.endsWith("'"))) {
        return `<span class="token-string">${escapeHtml(segment)}</span>`;
      }
      return highlightPlain(segment);
    })
    .join("");

  const highlightedComment = commentPart
    ? `<span class="token-comment">${escapeHtml(commentPart)}</span>`
    : "";

  return highlightedCode + highlightedComment || " ";
}

function enhanceCodeBlocks() {
  $$(".code-block").forEach((pre) => {
    const code = $("code", pre);
    const raw = code.textContent.replace(/\n$/, "");
    const language = pre.dataset.language || "Code";
    const shell = document.createElement("div");
    const topbar = document.createElement("div");
    const label = document.createElement("span");
    const copyButton = document.createElement("button");

    shell.className = "code-shell";
    topbar.className = "code-topbar";
    label.textContent = language;
    copyButton.className = "copy-code";
    copyButton.type = "button";
    copyButton.textContent = "复制";
    copyButton.addEventListener("click", async () => {
      await navigator.clipboard.writeText(raw);
      copyButton.textContent = "已复制";
      window.setTimeout(() => {
        copyButton.textContent = "复制";
      }, 1400);
    });

    code.innerHTML = raw
      .split("\n")
      .map((line, index) => `<span class="code-line" data-line="${index + 1}"><span>${highlightCode(line)}</span></span>`)
      .join("");

    topbar.append(label, copyButton);
    pre.parentNode.insertBefore(shell, pre);
    shell.append(topbar, pre);
  });
}

function initToc() {
  const source = $("[data-toc-source]");
  const toc = $("#toc");
  if (!source || !toc) return;

  const headings = $$("h3", source);
  headings.forEach((heading) => {
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    toc.appendChild(link);
  });

  const links = $$("a", toc);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
      });
    },
    { rootMargin: "-20% 0px -65% 0px" }
  );

  headings.forEach((heading) => observer.observe(heading));
}

function initPosts() {
  const grid = $("#postGrid");
  const input = $("#searchInput");
  const filters = $("#tagFilters");
  const tags = ["全部", ...Array.from(new Set(POSTS.flatMap((post) => post.tags)))];
  let activeTag = "全部";

  tags.forEach((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tag-button";
    button.textContent = tag;
    button.addEventListener("click", () => {
      activeTag = tag;
      $$(".tag-button", filters).forEach((item) => item.classList.toggle("active", item.textContent === tag));
      render();
    });
    filters.appendChild(button);
  });
  $(".tag-button", filters).classList.add("active");

  function render() {
    const keyword = input.value.trim().toLowerCase();
    const visiblePosts = POSTS.filter((post) => {
      const tagMatch = activeTag === "全部" || post.tags.includes(activeTag);
      const haystack = [post.title, post.category, post.excerpt, ...post.tags].join(" ").toLowerCase();
      return tagMatch && haystack.includes(keyword);
    });

    grid.innerHTML = "";
    if (!visiblePosts.length) {
      grid.innerHTML = '<p class="muted">没有找到匹配的文章。</p>';
      return;
    }

    visiblePosts.forEach((post) => {
      const article = document.createElement("article");
      article.className = "post-card";
      article.innerHTML = `
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt)}</p>
        <div class="card-meta">
          <span>${escapeHtml(post.category)}</span>
          <span>${post.date}</span>
          <span>${post.minutes} min</span>
          ${post.tags.map((tag) => `<span class="badge">${escapeHtml(tag)}</span>`).join("")}
        </div>
      `;
      grid.appendChild(article);
    });
  }

  input.addEventListener("input", render);
  render();
}

function formatLanguageData(languages) {
  const entries = Object.entries(languages || {});
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  return entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, bytes]) => ({
      name,
      percent: total ? Math.round((bytes / total) * 100) : 0
    }));
}

function renderProjects(projects) {
  const grid = $("#projectGrid");
  grid.innerHTML = "";

  projects.forEach((repo) => {
    const languages = formatLanguageData(repo.languages || { [repo.language || "Other"]: 1 });
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <h3><a href="${repo.html_url}" target="_blank" rel="noreferrer">${escapeHtml(repo.name)}</a></h3>
      <p>${escapeHtml(repo.description || "暂无描述，适合补充项目目标、技术栈与 Demo 链接。")}</p>
      <div class="project-stats">
        <span>Star ${repo.stargazers_count}</span>
        <span>Fork ${repo.forks_count}</span>
        <span>${escapeHtml(repo.language || "Mixed")}</span>
      </div>
      <div class="language-bars">
        ${languages
          .map(
            (lang) => `
              <div class="language-row">
                <span>${escapeHtml(lang.name)}</span>
                <span class="bar-track"><span class="bar-fill" style="--value:${lang.percent}%"></span></span>
                <span>${lang.percent}%</span>
              </div>
            `
          )
          .join("")}
      </div>
    `;
    grid.appendChild(card);
  });
}

async function loadGitHubProjects() {
  try {
    const response = await fetchWithTimeout("https://api.github.com/users/wzy526968/repos?sort=updated&per_page=6", {}, 3500);
    if (!response.ok) throw new Error("GitHub request failed");
    const repos = await response.json();
    const enrichedRepos = await Promise.all(
      repos.map(async (repo) => {
        try {
          const languageResponse = await fetchWithTimeout(repo.languages_url, {}, 1800);
          repo.languages = languageResponse.ok ? await languageResponse.json() : null;
        } catch (_error) {
          repo.languages = null;
        }
        return repo;
      })
    );
    renderProjects(enrichedRepos);
  } catch (_error) {
    renderProjects(FALLBACK_PROJECTS);
  }
}

function commentElement(comment) {
  const item = document.createElement("article");
  item.className = "comment-item";

  const header = document.createElement("header");
  const name = document.createElement("strong");
  const time = document.createElement("time");
  const content = document.createElement("p");

  name.textContent = comment.username;
  time.textContent = new Date(comment.created_at).toLocaleString("zh-CN");
  content.textContent = comment.content;

  header.append(name, time);
  item.append(header, content);
  return item;
}

async function loadComments() {
  const list = $("#commentList");
  list.innerHTML = '<p class="muted">正在读取评论...</p>';

  try {
    const response = await fetchWithTimeout("/api/comments", {}, 3500);
    if (!response.ok) throw new Error("comments unavailable");
    const data = await response.json();
    list.innerHTML = "";

    if (!data.comments.length) {
      list.innerHTML = '<p class="muted">还没有评论，欢迎留下第一条。</p>';
      return;
    }

    data.comments.forEach((comment) => list.appendChild(commentElement(comment)));
  } catch (_error) {
    list.innerHTML = '<p class="muted">评论服务尚未连接。请先安装依赖、配置 .env，并执行 schema.sql 创建 MySQL 表。</p>';
  }
}

function initComments() {
  const form = $("#commentForm");
  const status = $("#commentStatus");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "正在提交...";

    const formData = new FormData(form);
    const payload = {
      username: formData.get("username"),
      content: formData.get("content")
    };

    try {
      const response = await fetchWithTimeout("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }, 5000);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "submit failed");

      $("#commentList").prepend(commentElement(data.comment));
      form.reset();
      status.textContent = "评论已发布。";
    } catch (error) {
      status.textContent = error.message || "提交失败，请检查后端和数据库连接。";
    }
  });

  loadComments();
}

document.addEventListener("DOMContentLoaded", () => {
  initAvatarFallback();
  initTheme();
  enhanceCodeBlocks();
  initToc();
  initPosts();
  loadGitHubProjects();
  initComments();
});
