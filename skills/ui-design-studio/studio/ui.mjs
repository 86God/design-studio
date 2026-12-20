export const $ = (id) => document.getElementById(id);
export const all = (selector) => [...document.querySelectorAll(selector)];
export function node(tag, text = "", cls = "") {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  return e;
}
export function btn(label, fn, on, cls = "") {
  const b = node("button", label, cls);
  b.type = "button";
  b.onclick = fn;
  if (on !== undefined) b.setAttribute("aria-pressed", String(on));
  return b;
}
export async function read(path, body) {
  const res = await fetch(
    path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const value = await res.json();
  if (!res.ok) throw Error(value.error);
  return value;
}
export function toast(text) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($("toast").hidden = true), 3400);
}
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("已复制设计指令");
  } catch {
    window.prompt("请复制指令", text);
  }
}
export function linkTo(id, title) {
  const el = node("a", title);
  el.href = "/?case=" + encodeURIComponent(id);
  el.target = "_blank";
  el.rel = "noopener";
  return el;
}
export function restoreFocus() {
  const el = document.activeElement;
  if (!el?.dataset) return () => {};
  const pair = Object.entries(el.dataset).find(([k]) =>
    ["page", "part", "option", "palette", "token", "direction", "pin"].includes(
      k,
    ),
  );
  return () => {
    if (pair && !el.isConnected)
      document
        .querySelector("[data-" + pair[0] + '="' + CSS.escape(pair[1]) + '"]')
        ?.focus({ preventScroll: true });
  };
}
