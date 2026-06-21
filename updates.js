(() => {
  const list = document.querySelector("[data-updates-list]");
  const status = document.querySelector("[data-updates-status]");
  const count = document.querySelector("[data-updates-count]");
  if (!list || !status) return;

  const typeLabels = {
    PDF: "PDF",
    DOCX: "Word",
    JPG: "תמונה",
    JPEG: "תמונה",
    PNG: "תמונה",
  };

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("he-IL", {
      dateStyle: "long",
      timeZone: "Asia/Jerusalem",
    }).format(date);
  };

  const renderFile = (file) => {
    const article = document.createElement("article");
    article.className = "updates-file-card";

    const badge = document.createElement("span");
    badge.className = "updates-file-type";
    badge.textContent = typeLabels[file.type] || file.type || "קובץ";

    const heading = document.createElement("h2");
    heading.textContent = file.title || file.originalFilename || "קובץ חדש";

    const meta = document.createElement("p");
    meta.className = "updates-file-meta";
    const details = [formatDate(file.date), file.sender].filter(Boolean);
    meta.textContent = details.join(" | ");

    const filename = document.createElement("p");
    filename.className = "updates-file-name";
    filename.textContent = file.originalFilename || file.filename || "";

    const link = document.createElement("a");
    link.className = "btn btn-primary updates-download";
    link.href = file.url;
    link.download = file.originalFilename || "";
    link.textContent = "להורדת הקובץ";

    article.append(badge, heading, meta, filename, link);
    return article;
  };

  fetch("public/uploads/beit-din/files.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("index");
      return response.json();
    })
    .then((data) => {
      const files = Array.isArray(data.files) ? data.files : [];
      list.replaceChildren(...files.map(renderFile));
      status.hidden = files.length > 0;
      status.textContent = files.length ? "" : "עדיין לא פורסמו קבצים חדשים.";
      if (count) count.textContent = String(files.length);
    })
    .catch(() => {
      status.hidden = false;
      status.textContent = "לא ניתן לטעון כעת את רשימת הקבצים.";
    });
})();
