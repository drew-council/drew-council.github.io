type Family = "red" | "green" | "blue";

const FAMILY: Record<string, Family> = {
  Tess: "red",
  Elliot: "red",
  Evan: "green",
  Cole: "green",
  Bryce: "green",
  Drew: "blue",
  Maggie: "blue",
  Ben: "blue",
};

const GIVERS = Object.keys(FAMILY);

const CYCLE_START = 2017;

// One full 18-year cycle, transcribed from the original rotation table.
// Each row lists recipients in GIVERS order.
// The cycle repeats forever, so CYCLE_START + 18 is the same as CYCLE_START.
// Over any 18 consecutive years, Tess and Elliot each give to every cousin 3 times,
// and everyone else gives to each red-family cousin 3 times
// and to each cousin in the other family 4 times.
// Nobody gets the same person in consecutive years,
// and nobody is paired with the person giving to them.
//
// The green<->blue pairings are a hand-picked choice among valid options,
// not a formula, so this table MUST NOT be regenerated or reordered.
const CYCLE: readonly string[][] = [
  ["Evan", "Drew", "Ben", "Elliot", "Maggie", "Cole", "Tess", "Bryce"],
  ["Cole", "Maggie", "Drew", "Ben", "Elliot", "Bryce", "Evan", "Tess"],
  ["Bryce", "Ben", "Elliot", "Drew", "Maggie", "Tess", "Cole", "Evan"],
  ["Drew", "Evan", "Maggie", "Tess", "Ben", "Bryce", "Elliot", "Cole"],
  ["Maggie", "Cole", "Ben", "Drew", "Tess", "Evan", "Bryce", "Elliot"],
  ["Ben", "Bryce", "Tess", "Maggie", "Drew", "Elliot", "Evan", "Cole"],
  ["Evan", "Drew", "Maggie", "Ben", "Elliot", "Bryce", "Cole", "Tess"],
  ["Cole", "Maggie", "Elliot", "Drew", "Ben", "Tess", "Bryce", "Evan"],
  ["Bryce", "Ben", "Maggie", "Elliot", "Drew", "Evan", "Tess", "Cole"],
  ["Drew", "Evan", "Ben", "Maggie", "Tess", "Cole", "Bryce", "Elliot"],
  ["Maggie", "Cole", "Tess", "Ben", "Drew", "Elliot", "Evan", "Bryce"],
  ["Ben", "Bryce", "Drew", "Tess", "Maggie", "Cole", "Elliot", "Evan"],
  ["Evan", "Drew", "Elliot", "Maggie", "Ben", "Tess", "Bryce", "Cole"],
  ["Cole", "Maggie", "Ben", "Elliot", "Drew", "Evan", "Tess", "Bryce"],
  ["Bryce", "Ben", "Drew", "Maggie", "Elliot", "Cole", "Evan", "Tess"],
  ["Drew", "Evan", "Tess", "Ben", "Maggie", "Elliot", "Cole", "Bryce"],
  ["Maggie", "Cole", "Drew", "Tess", "Ben", "Bryce", "Elliot", "Evan"],
  ["Ben", "Bryce", "Maggie", "Drew", "Tess", "Evan", "Cole", "Elliot"],
];

function recipientsFor(year: number): string[] {
  const n = CYCLE.length;
  return CYCLE[(((year - CYCLE_START) % n) + n) % n];
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function chip(name: string): HTMLSpanElement {
  return el("span", { className: `cg-chip cg-${FAMILY[name]}` }, name);
}

function yearFromHash(): number | undefined {
  const y = Number.parseInt(location.hash.slice(1), 10);
  return Number.isFinite(y) && y >= CYCLE_START ? y : undefined;
}

function mount(root: HTMLElement): void {
  const thisYear = new Date().getFullYear();
  let year = yearFromHash() ?? thisYear;

  const prev = el("button", {
    type: "button",
    className: "cg-nav",
    ariaLabel: "Previous year",
    textContent: "‹",
  });
  const next = el("button", {
    type: "button",
    className: "cg-nav",
    ariaLabel: "Next year",
    textContent: "›",
  });
  const title = el("h2", { className: "cg-year" });
  const badge = el("span", { className: "cg-badge" });
  const back = el("button", { type: "button", className: "cg-back" });
  const list = el("ul", { className: "cg-list" });
  list.setAttribute("aria-live", "polite");

  root.replaceChildren(
    el(
      "div",
      { className: "cg-header" },
      prev,
      el("div", { className: "cg-title" }, title, badge),
      next,
    ),
    list,
    el("div", { className: "cg-footer" }, back),
  );

  function render(): void {
    title.textContent = String(year);
    badge.textContent =
      year === thisYear ? "this year" : year < thisYear ? "past" : "upcoming";
    badge.dataset.kind = badge.textContent;
    back.textContent = `Back to ${thisYear}`;
    back.hidden = year === thisYear;
    prev.disabled = year <= CYCLE_START;

    const recipients = recipientsFor(year);
    list.replaceChildren(
      ...GIVERS.map((giver, i) =>
        el(
          "li",
          { className: "cg-row" },
          chip(giver),
          el("span", { className: "cg-arrow", ariaHidden: "true" }, "→"),
          el("span", { className: "cg-sr" }, " gives to "),
          chip(recipients[i]),
        ),
      ),
    );

    const hash = year === thisYear ? "" : `#${year}`;
    history.replaceState(null, "", location.pathname + location.search + hash);
  }

  function go(delta: number): void {
    year = Math.max(CYCLE_START, year + delta);
    render();
  }

  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  back.addEventListener("click", () => {
    year = thisYear;
    render();
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  });

  render();
}

const root = document.getElementById("widget-cousin-gifts");
if (root) mount(root);
