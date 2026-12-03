(() => {
  "use strict";

  const repository = "mhaozhang/moonlightstar";
  const filePattern = /^\d{4}-\d{2}-\d{2}\.html$/;

  function makeIssueCard(filename, label) {
    const date = filename.slice(0, 10);
    const [year, month, day] = date.split("-").map(Number);
    const card = document.createElement("a");
    card.className = "list-card archive-issue";
    card.href = filename;
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-label", `${date} ${label}`);

    const kicker = document.createElement("p");
    kicker.className = "kicker";
    kicker.textContent = `归档期数 · ${date}`;

    const heading = document.createElement("h2");
    heading.textContent = `${year}年${month}月${day}日`;

    const description = document.createElement("p");
    description.textContent = `${label} · 查看本期内容 →`;

    card.append(kicker, heading, description);
    return card;
  }

  async function loadArchive(target) {
    const category = target.dataset.category;
    const label = target.dataset.label || "栏目内容";
    const status = document.getElementById("archive-status");

    try {
      const endpoint = `https://api.github.com/repos/${repository}/contents/${encodeURIComponent(category)}?ref=main`;
      const response = await fetch(endpoint, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-cache"
      });
      if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

      const files = await response.json();
      const archives = files
        .filter(file => file.type === "file" && filePattern.test(file.name))
        .map(file => file.name)
        .sort((a, b) => b.localeCompare(a));

      if (archives.length) {
        target.replaceChildren(...archives.map(filename => makeIssueCard(filename, label)));
      } else {
        const empty = document.createElement("p");
        empty.className = "source-note";
        empty.textContent = "暂无符合 YYYY-MM-DD.html 命名规则的归档。";
        target.replaceChildren(empty);
      }
      target.setAttribute("aria-busy", "false");
      if (status) status.remove();
    } catch (error) {
      target.setAttribute("aria-busy", "false");
      if (status) status.textContent = "暂时无法自动同步归档；当前仍显示页面内已知期数，请稍后刷新。";
    }
  }

  document.querySelectorAll("[data-archive-list]").forEach(loadArchive);
})();
