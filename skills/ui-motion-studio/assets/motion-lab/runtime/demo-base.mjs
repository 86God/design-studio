export function demoFrame(container, { label, description }) {
  container.replaceChildren();
  const shell = document.createElement("section");
  shell.className = "demo-frame";
  shell.setAttribute("aria-label", label);
  shell.innerHTML = `<p class="demo-kicker">INTERACTIVE DEMO</p><h3>${label}</h3><p>${description}</p><div class="demo-surface"></div><p class="demo-status" role="status" aria-live="polite"></p>`;
  container.append(shell);
  return {
    surface: shell.querySelector(".demo-surface"),
    announce(message) { shell.querySelector(".demo-status").textContent = message; }
  };
}

export function button(label, action, className = "demo-button") {
  const element = document.createElement("button");
  element.type = "button";
  element.className = className;
  element.textContent = label;
  element.addEventListener("click", action);
  return element;
}
