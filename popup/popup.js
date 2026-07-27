const grid = document.getElementById("grid");
const folderSelect = document.getElementById("folderSelect");
const searchInput = document.getElementById("search");
const emptyBox = document.getElementById("empty");
const backBtn = document.getElementById("back");

let currentFolderId = null;   // 当前展示的文件夹 id
let currentParentId = null;   // 当前文件夹的父级 id（用于“上一级”）
let currentChildren = [];     // 当前文件夹的直接子节点

/* ---------- 收藏夹树 & 文件夹下拉 ---------- */

// 把书签树里所有“文件夹”节点收集出来，带缩进层级，填进下拉框
function collectFolders(node, depth, out) {
  for (const child of node.children || []) {
    if (child.children) {                       // 有 children 即为文件夹
      out.push({ id: child.id, title: child.title || "(未命名)", depth });
      collectFolders(child, depth + 1, out);
    }
  }
}

async function buildFolderSelect() {
  const [root] = await chrome.bookmarks.getTree();
  const folders = [];
  collectFolders(root, 0, folders);

  folderSelect.innerHTML = "";
  for (const f of folders) {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = "  ".repeat(f.depth) + f.title;
    folderSelect.appendChild(opt);
  }

  const { folderId } = await chrome.storage.local.get("folderId");
  if (folderId && folders.some(f => f.id === folderId)) {
    currentFolderId = folderId;
  } else {
    currentFolderId = folders[0] ? folders[0].id : null;
  }
  folderSelect.value = currentFolderId || "";
}

/* ---------- 渲染 ---------- */

function faviconUrl(pageUrl) {
  const u = new URL(chrome.runtime.getURL("/_favicon/"));
  u.searchParams.set("pageUrl", pageUrl);
  u.searchParams.set("size", "16");
  return u.toString();
}

function makeItem(node) {
  // getChildren 返回的文件夹节点不带 children 字段，只能靠有没有 url 判断
  const isFolder = !node.url;
  const el = document.createElement(isFolder ? "div" : "a");
  el.className = "item" + (isFolder ? " folder" : "");
  el.tabIndex = 0;

  if (isFolder) {
    const icon = document.createElement("span");
    icon.className = "fallback";
    el.appendChild(icon);
  } else {
    el.href = node.url;
    const img = document.createElement("img");
    img.src = faviconUrl(node.url);
    img.onerror = () => {
      const fb = document.createElement("span");
      fb.className = "fallback";
      img.replaceWith(fb);
    };
    el.appendChild(img);
    el.title = node.title + "\n" + node.url;
  }

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = node.title || (isFolder ? "(未命名文件夹)" : node.url);
  el.appendChild(title);

  const activate = (e, background) => {
    if (isFolder) {
      goToFolder(node.id);   // 点子文件夹 = 进入该文件夹
    } else {
      e.preventDefault();
      chrome.tabs.create({ url: node.url, active: !background });
      if (!background) window.close();
    }
  };

  el.addEventListener("click", e => { if (e.button === 0) activate(e, e.ctrlKey || e.metaKey); });
  el.addEventListener("auxclick", e => { if (e.button === 1) { e.preventDefault(); activate(e, true); } });
  el.addEventListener("keydown", e => {
    if (e.key === "Enter") activate(e, false);
  });
  return el;
}

function render(children) {
  const q = searchInput.value.trim().toLowerCase();
  const list = q
    ? children.filter(n =>
        (n.title || "").toLowerCase().includes(q) ||
        (n.url || "").toLowerCase().includes(q))
    : children;

  grid.innerHTML = "";
  for (const node of list) grid.appendChild(makeItem(node));
  emptyBox.hidden = list.length > 0;
  grid.hidden = list.length === 0;
}

// 统一的“切换到某文件夹”入口：更新 id、下拉、存储，再加载
function goToFolder(id) {
  currentFolderId = id;
  folderSelect.value = id;
  chrome.storage.local.set({ folderId: id });
  searchInput.value = "";
  loadFolder();
}

async function loadFolder() {
  if (!currentFolderId) { render([]); currentParentId = null; updateBack(); return; }

  // 取当前文件夹的父级 id（"0" 是书签树的绝对根，不能再往上）
  const [self] = await chrome.bookmarks.get(currentFolderId);
  currentParentId = (self && self.parentId && self.parentId !== "0") ? self.parentId : null;
  updateBack();

  currentChildren = await chrome.bookmarks.getChildren(currentFolderId);
  render(currentChildren);
}

function updateBack() {
  backBtn.disabled = !currentParentId;
}

/* ---------- 事件 ---------- */

folderSelect.addEventListener("change", () => goToFolder(folderSelect.value));

backBtn.addEventListener("click", () => {
  if (currentParentId) goToFolder(currentParentId);
});

searchInput.addEventListener("input", () => render(currentChildren));

/* ---------- 启动 ---------- */

(async () => {
  await buildFolderSelect();
  await loadFolder();
  searchInput.focus();
})();
