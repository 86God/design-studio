// Only read visible UI strings and structural hints. This is not a parser or a renderer.
const uiFiles =
  /\.(?:html?|vue|svelte|mjs|jsx?|tsx?|swift|dart|kt|xml|wxml|astro)$/i;
export const allowedSource = (name) =>
  uiFiles.test(name) && !/[\u0000-\u001f]/.test(name);
const text = (value) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
function safe(value) {
  const t = text(value);
  return t &&
    !/[{}<>$@]|:\/\/|[\\=]|[a-zA-Z0-9_-]{28,}|\d{8}|password\s*[:：]|bearer |api[_ -]?key|token\s*[:：]/i.test(
      t,
    )
    ? t
    : "";
}
function collect(...matches) {
  return [
    ...new Set(
      matches
        .flatMap((it) => Array.from(it, (m) => safe(m[1])))
        .filter(Boolean),
    ),
  ].slice(0, 12);
}
export function inspectSource(name, source) {
  if (
    !allowedSource(name) ||
    typeof source !== "string" ||
    source.length > 800000 ||
    source.includes("\0")
  )
    throw Error("请选择 800 KB 以内的页面源码文件。");
  const html = source.replace(
    /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    " ",
  );
  const titles = collect(
    html.matchAll(/<(?:h1|title)\b[^>]*>\s*([^<>{}\n]{1,90})\s*</gi),
    html.matchAll(
      /(?:navigationTitle|setTitle|titleText)\s*\(\s*["']([^"'\n]+)["']/g,
    ),
  );
  const headings = collect(
    html.matchAll(
      /<(?:h[2-5]|legend|summary|label)\b[^>]*>\s*([^<>{}\n]{1,80})\s*</gi,
    ),
    html.matchAll(/\b(?:Text|Section)\s*\(\s*["']([^"'\n]+)["']/g),
  );
  const actions = collect(
    html.matchAll(
      /<(?:button|a|option|Link)\b[^>]*>\s*([^<>{}\n]{1,80})\s*</gi,
    ),
    html.matchAll(/(?:Button|Link|Toggle|Picker)\s*\(\s*["']([^"'\n]+)["']/g),
    html.matchAll(
      /\b(?:aria-label|android:text|accessibilityLabel)\s*(?:=|\()\s*["']([^"'\n]+)["']/g,
    ),
    html.matchAll(
      /\?\s*['"][^'"]{1,30}['"]\s*:\s*['"]([^'"]{1,24})['"]\s*}\s*<\/button>/gi,
    ),
  );
  const inputs = collect(
    html.matchAll(
      /\b(?:placeholder|android:hint|hintText)\s*[:=]\s*["']([^"'\n]+)["']/gi,
    ),
    html.matchAll(/\b(?:TextField|SecureField)\s*\(\s*["']([^"'\n]+)["']/g),
  );
  const features = [
    ["文本输入", /<(?:input|textarea)|Text(?:Area|Field|Editor)|EditText/],
    ["筛选与选择", /<select|Picker\(|<option|filterBy/],
    ["列表", /<(?:li|ul|ol)\b|\.map\(|ForEach\(|LazyColumn|ListView/],
    ["图片", /<img\b|Image\(|ImageView/],
    ["失败恢复", /重试|失败|retry|onError/i],
    ["加载状态", /isLoading|提交中|加载中|pending|submitting/i],
    ["页面导航", /<nav\b|<Link\b|NavigationLink|NavigationStack/],
    ["开关", /Toggle\(|type=["']checkbox|Switch\(/],
  ]
    .filter(([, re]) => re.test(html))
    .map(([key]) => key);
  return {
    file: name,
    title: titles[0] || "",
    headings,
    inputs,
    actions,
    features,
  };
}
export function evidenceLabels(source) {
  return [
    ...new Set(
      [
        source?.title,
        ...(source?.headings || []),
        ...(source?.inputs || []),
        ...(source?.actions || []),
        ...(source?.features || []),
      ].filter(Boolean),
    ),
  ];
}
export const maxSnapshot = 8 * 1024 * 1024;
export function imageURL(image) {
  if (image?.sample === "journal" || image?.sample === "booking")
    return "/studio/originals/" + image.sample + ".jpg";
  return /^[a-f0-9-]{36}$/i.test(image?.id || "")
    ? "/api/original/" + image.id
    : null;
}
