(() => {
  const D = window.PORTFOLIO;
  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const bind = (key) => $(`[data-bind="${key}"]`);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // มุมที่แสดงมาจากลิงก์: ?for=client คือลูกค้า นอกนั้นคือมหาวิทยาลัย
  const mode = new URLSearchParams(location.search).get("for") === "client" ? "client" : "uni";
  root.dataset.mode = mode;

  const pairs = (rows) => rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  // ซ่อนส่วนที่ยังไม่มีข้อมูล พร้อมลิงก์ทุกอันที่ชี้ไปหา
  const hideIfEmpty = (id, hasContent) => {
    if (hasContent) return;
    document.getElementById(id).hidden = true;
    document.querySelectorAll(`a[href="#${id}"]`).forEach((a) => { a.hidden = true; });
  };

  /* ---------- identity ---------- */
  bind("mark").textContent = D.name.nick || D.name.first;
  bind("first").textContent = D.name.first;
  bind("last").textContent = D.name.last;
  bind("latin").textContent = D.name.latin;
  bind("year").textContent = new Date().getFullYear();
  document.title = `${D.name.first} ${D.name.last} | แฟ้มผลงาน`;
  bind("intro").textContent = D.intro[mode];
  bind("facts").innerHTML = pairs(D.facts[mode]);

  /* ---------- works ---------- */
  bind("works").innerHTML = [...D.projects]
    .sort((a, b) => a.order[mode] - b.order[mode])
    .map((p) => {
      const story = mode === "uni" ? p.uni : [["เหมาะกับงานแบบไหน", p.client]];
      return `<li class="work">
        <div class="work__head">
          <h3 class="work__title">${esc(p.title)}</h3>
          <p class="work__type">${esc(p.type)}, ${esc(p.year)}</p>
        </div>
        <img class="work__media" src="${esc(p.image)}" alt="${esc(p.alt)}">
        <div class="work__text">
          <p class="work__summary">${esc(p.summary)}</p>
          <dl class="work__meta">${pairs([["บทบาท", p.role], ["เครื่องมือ", p.tools.join(", ")]])}</dl>
          ${p.link ? `<a class="btn" href="${esc(p.link)}" target="_blank" rel="noopener">เปิดดูของจริง</a>` : ""}
        </div>
        <dl class="work__story">${pairs(story)}</dl>
      </li>`;
    }).join("");

  /* ---------- about, record, services ---------- */
  bind("about-heading").textContent = D.about.heading;
  bind("about-body").innerHTML = D.about.body.map((p) => `<p>${esc(p)}</p>`).join("");
  bind("skills").innerHTML = pairs(D.about.skills);

  bind("record").innerHTML = D.record
    .map((r) => `<li><span class="record__year">${esc(r.year)}</span><div><h3>${esc(r.title)}</h3><p>${esc(r.detail)}</p></div></li>`)
    .join("");
  hideIfEmpty("record", D.record.length);

  const hasPrice = D.services.some((s) => s.price);
  bind("services-title").textContent = hasPrice ? "บริการและราคา" : "บริการ";
  $('.nav a[href="#services"]').textContent = hasPrice ? "บริการและราคา" : "บริการ";
  bind("price-note").hidden = !hasPrice;
  bind("services").innerHTML = D.services
    .map((s) => `<li><div><h3>${esc(s.name)}</h3><p>${esc(s.detail)}</p></div>
      ${s.price || s.time ? `<div class="prices__meta">${s.price ? `<span class="prices__price">${esc(s.price)}</span>` : ""}${s.time ? `<span>${esc(s.time)}</span>` : ""}</div>` : ""}</li>`)
    .join("");

  /* ---------- contact ---------- */
  const { email, line, phone, links } = D.contact;
  const mail = bind("email");
  mail.hidden = !email;
  if (email) { mail.href = `mailto:${email}`; mail.textContent = email; }
  const lineBtn = bind("line");
  lineBtn.hidden = !line;
  if (line) lineBtn.href = line.startsWith("@") ? `https://line.me/R/ti/p/${encodeURIComponent(line)}` : `https://line.me/ti/p/~${encodeURIComponent(line)}`;
  bind("contact").innerHTML = pairs([["LINE ID", line], ["โทร", phone]]) + links
    .map(([k, url]) => `<div><dt>${esc(k)}</dt><dd><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a></dd></div>`)
    .join("");
  const hasContact = Boolean(email || line || phone || links.length);
  hideIfEmpty("contact-body", hasContact);
  document.querySelectorAll('a[href="#contact"]').forEach((a) => { a.hidden = !hasContact; });

  $('[data-action="print"]').addEventListener("click", () => window.print());

  /* ---------- hero name: any name, long or short, fills its column ---------- */
  const nameEl = $(".hero__name");
  const fitName = () => {
    nameEl.style.fontSize = "100px";
    const widest = Math.max(...[...nameEl.children].map((s) => s.getBoundingClientRect().width));
    const size = Math.min(216, (nameEl.clientWidth / widest) * 98);
    nameEl.style.fontSize = `${size}px`;
    // A4 minus margins is about 672px wide
    nameEl.style.setProperty("--print-name", `${Math.min(139, (672 / widest) * 98)}px`);
  };
  fitName();
  document.fonts.ready.then(fitName);
  addEventListener("resize", fitName);
})();
