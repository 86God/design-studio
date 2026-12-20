import { $, node, btn, read, linkTo, toast, restoreFocus } from "./ui.mjs";
import { sections } from "./model.mjs";
import { moreLayouts } from "./patterns.mjs";
import { ideaQuery, rankOptions } from "./ideas.mjs";
import { reduced } from "./widgets.mjs";
function mini(part, key, pic) {
  if (part !== "layout" || key === "art")
    return node("span", pic, "mini shape-" + key);
  const img = node("img");
  img.alt = "";
  img.src =
    Object.hasOwn(moreLayouts, key) ||
    ["stack", "strip", "grid", "list"].includes(key)
      ? "mini/" + key + ".jpg"
      : "/api/media/" + encodeURIComponent("motion:" + pic) + "/0";
  return img;
}
function updated(map, patch) {
  const key = patch.part + "\n" + patch.id;
  if (map.has(key)) map.delete(key);
  else map.set(key, patch);
  return [...map.values()];
}
export function advisor({ current, choose, change, createDirection }) {
  let generation = 0,
    index = 0,
    lastQuery = "",
    matches = [],
    ranking = [];
  const cache = new Map();
  const request = async (q, fresh = false) => {
    const k = JSON.stringify(q);
    if (fresh) cache.clear();
    if (!cache.has(k))
      cache.set(
        k,
        read("/api/ideas", { ...q, refresh: fresh }).catch((e) => {
          cache.delete(k);
          throw e;
        }),
      );
    return cache.get(k);
  };
  function renderChoices() {
    const { s, part } = current(),
      recover = restoreFocus();
    const filtered = sections(s);
    const [name, opts] = filtered[part];
    $("name").textContent = name;
    $("count").textContent = Object.keys(opts).length + " 种候选";
    $("layers").replaceChildren(
      ...Object.entries(filtered).map(([k, [title, choices]], i) => {
        const b = btn("", () => choose(k), k === part);
        b.dataset.part = k;
        b.append(
          node("span", String(i + 1).padStart(2, "0")),
          node("b", title),
          node("small", choices[s[k]][0]),
        );
        return b;
      }),
    );
    if (!ranking.length) return;
    $("choices").replaceChildren(
      ...ranking.map(({ id, value: [title, detail, pic], reason }, i) => {
        const b = btn(
          "",
          () => {
            if (s[part] !== id) change({ [part]: id }, part);
            if (innerWidth <= 720)
              $("preview").scrollIntoView({ block: "center" });
          },
          s[part] === id,
          "choice",
        );
        b.dataset.option = id;
        const words = node("div"),
          heading = node("b", title);
        if (i === 0 && ranking.length > 1) {
          heading.append(node("em", "推荐"));
          b.title = reason;
        }
        words.append(heading, node("small", detail));
        b.append(mini(part, id, pic), words);
        return b;
      }),
    );
    $("why").textContent = ranking[0].reason;
    recover();
  }
  function showMatches() {
    const { s, part } = current(),
      opts = sections(s)[part][1];
    const list = $("matches");
    const shown = matches.slice(index, index + 3);
    $("moreMatches").hidden = matches.length <= 3;
    const map = new Map((s.pinned || []).map((c) => [c.part + "\n" + c.id, c]));
    list.replaceChildren(
      ...shown.map((r) => {
        const card = node("div", "", "idea");
        const a = linkTo(r.id, "");
        const title = node("b", r.title);
        a.append(title, node("small", r.reason || r.section || "相关参考"));
        if (r.preview) {
          const img = node("img");
          img.src = r.preview;
          img.alt = "";
          a.prepend(img);
        }
        const cta = node("div", "", "idea-actions");
        const pinned = map.has(part + "\n" + r.id);
        const pin = btn(
          pinned ? "✓ 已选参考" : "＋ 选作参考",
          () => {
            change(
              {
                pinned: updated(map, {
                  id: r.id,
                  title: r.title,
                  part,
                  reason: r.reason,
                }),
              },
              "pins",
            );
            toast(pinned ? "已移除这条参考" : "已带入当前方向的实现指令");
          },
          pinned,
        );
        pin.dataset.pin = r.id;
        cta.append(pin);
        if (r.option && Object.hasOwn(opts, r.option)) {
          const same = s[part] === r.option;
          const apply = btn(
            (same ? "已用" : "试") + " · " + opts[r.option][0],
            () => change({ [part]: r.option }, part),
          );
          apply.disabled = same;
          cta.append(apply);
        }
        card.append(a, cta);
        return card;
      }),
    );
    if (!shown.length)
      list.append(node("p", "还没有匹配的材料，可先选上面的候选。"));
    $("recommend").lastChild.textContent = $("ideas").hidden
      ? matches.length
        ? "相关参考 " + matches.length + " ›"
        : "推荐依据"
      : "收起 ↑";
  }
  async function render(fresh = false) {
    const tick = ++generation;
    const { s, part } = current(),
      query = ideaQuery(s, part),
      id = JSON.stringify(query);
    if (id !== lastQuery || fresh) {
      index = 0;
      matches = [];
      lastQuery = id;
    }
    const cached = cache.has(id) && !fresh;
    ranking = rankOptions(s, part, matches, reduced());
    renderChoices();
    showMatches();
    try {
      const refs = await request(query, fresh);
      if (tick !== generation) return;
      const before = ranking.map((r) => r.id).join(",");
      matches = refs;
      ranking = rankOptions(s, part, refs, reduced());
      if (
        before !== ranking.map((r) => r.id).join(",") ||
        $("why").textContent !== ranking[0].reason
      )
        renderChoices();
      if (!cached || !$("ideas").hidden || refs.length) showMatches();
      if (fresh) toast("已重新读取当前参考库。");
    } catch {
      if (tick === generation)
        $("matches").replaceChildren(
          node("p", "参考库暂时不可用，当前保留组件建议。"),
        );
    }
  }
  $("refresh").onclick = () => render(true);
  $("recommend").onclick = () => {
    const show = $("ideas").hidden;
    $("ideas").hidden = !show;
    $("recommend").setAttribute("aria-expanded", String(show));
    showMatches();
    if (show) $("ideas").scrollIntoView({ block: "nearest" });
  };
  $("moreMatches").onclick = () => {
    index = index + 3 >= matches.length ? 0 : index + 3;
    showMatches();
  };
  $("useSet").onclick = async () => {
    const { s } = current(),
      tick = generation;
    $("useSet").disabled = true;
    try {
      const patch = Object.fromEntries(
        await Promise.all(
          Object.keys(sections(s)).map(async (part) => {
            const refs = await request(ideaQuery(s, part)).catch(() => []);
            return [part, rankOptions(s, part, refs, reduced())[0].id];
          }),
        ),
      );
      if (tick !== generation) return;
      if (Object.entries(patch).every(([k, v]) => s[k] === v))
        return toast("已经在用这组推荐。可逐项切换其他候选。");
      createDirection(patch, "推荐组合");
    } finally {
      $("useSet").disabled = false;
    }
  };
  return { render };
}
