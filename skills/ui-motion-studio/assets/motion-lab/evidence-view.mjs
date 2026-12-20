import { localizeGrade, localizeSource } from "./localization.mjs";

export function renderEvidence(container, pattern) {
  const sources = pattern.provenance.source_ids.map((id) => `<li>${localizeSource(id)}</li>`).join("");
  container.innerHTML = `<dl class="evidence-list">
    <div><dt>证据等级</dt><dd><span class="grade">${localizeGrade(pattern.evidence_grade)}</span></dd></div>
    <div><dt>设计意图</dt><dd>${pattern.intent}</dd></div>
    <div><dt>状态模型</dt><dd>${pattern.states.join(" → ")}</dd></div>
    <div><dt>减少动效方案</dt><dd>${pattern.accessibility.reduced_motion}</dd></div>
    <div><dt>替代输入方式</dt><dd>${pattern.accessibility.alternate_input}</dd></div>
    <div><dt>参与动画的属性</dt><dd>${pattern.performance.properties.join("、")}</dd></div>
  </dl><h3>参考来源</h3><ul class="source-list">${sources}</ul><div class="boundary"><strong>验证边界</strong><p>这个浏览器实验室只证明动效方案已在网页中实现。它不能证明原生平台能够编译、真机交互可靠，也不能证明方案适合具体产品。</p></div>`;
}
