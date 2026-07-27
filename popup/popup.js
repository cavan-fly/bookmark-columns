const grid = document.getElementById("grid");
const folderSelect = document.getElementById("folderSelect");
const searchInput = document.getElementById("search");
const emptyBox = document.getElementById("empty");
const backBtn = document.getElementById("back");

let currentFolderId = null;   // id of the folder currently shown
let currentParentId = null;   // parent id of the current folder (for "Up")
let currentChildren = [];     // direct children of the current folder

/* ---------- Bookmark tree & folder dropdown ---------- */

// Collect every "folder" node from the bookmark tree, with indent depth, into the dropdown
function collectFolders(node, depth, out) {
  for (const child of node.children || []) {
    if (child.children) {                       // having children means it's a folder
      out.push({ id: child.id, title: child.title || "(Untitled)", depth });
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
    opt.textContent = "  ".repeat(f.depth) + f.title;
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

/* ---------- Rendering ---------- */

function faviconUrl(pageUrl) {
  const u = new URL(chrome.runtime.getURL("/_favicon/"));
  u.searchParams.set("pageUrl", pageUrl);
  u.searchParams.set("size", "16");
  return u.toString();
}

function makeItem(node) {
  // Folder nodes from getChildren carry no children field, so detect by absence of url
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
  title.textContent = node.title || (isFolder ? "(Untitled folder)" : node.url);
  el.appendChild(title);

  const activate = (e, background) => {
    if (isFolder) {
      goToFolder(node.id);   // clicking a subfolder = drill into it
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

// Single entry point for "switch to a folder": update id, dropdown, storage, then load
function goToFolder(id) {
  currentFolderId = id;
  folderSelect.value = id;
  chrome.storage.local.set({ folderId: id });
  searchInput.value = "";
  loadFolder();
}

async function loadFolder() {
  if (!currentFolderId) { render([]); currentParentId = null; updateBack(); return; }

  // Get the current folder's parent id ("0" is the absolute root of the bookmark tree — can't go higher)
  const [self] = await chrome.bookmarks.get(currentFolderId);
  currentParentId = (self && self.parentId && self.parentId !== "0") ? self.parentId : null;
  updateBack();

  currentChildren = await chrome.bookmarks.getChildren(currentFolderId);
  render(currentChildren);
}

function updateBack() {
  backBtn.disabled = !currentParentId;
}

/* ---------- Events ---------- */

folderSelect.addEventListener("change", () => goToFolder(folderSelect.value));

backBtn.addEventListener("click", () => {
  if (currentParentId) goToFolder(currentParentId);
});

searchInput.addEventListener("input", () => render(currentChildren));

/* ---------- Startup ---------- */

(async () => {
  await buildFolderSelect();
  await loadFolder();
  searchInput.focus();
})();
