import { commandCenter } from "./pages/command-center";
import { workQueue, setWorkQueueRender, resetWorkQueuePage, setWorkQueuePageSize, setWorkQueueSort, moveWorkQueuePage } from "./pages/work-queue";
import { newCase, mountNewCase } from "./pages/new-case";
import { pricingCase, setPricingCaseRender, invalidatePricingCase } from "./pages/pricing-case";
import { technology } from "./pages/technology-assessment";
import { calculations, mountCalculations } from "./pages/pricing-calculations";
import { inquiries } from "./pages/inquiries";
import { releases } from "./pages/release-revisions";
import { workflow } from "./pages/workflow";
import { requirementsPage } from "./pages/requirements";
import { state } from "./state";
import { notice } from "./ui";

const navigation = [
  ["command-center", "Command center", "⌂"],
  ["work-queue", "Work queue", "≡"],
  ["new-case", "Open new case", "+"],
  ["pricing-case", "Pricing case", "◇"],
  ["inquiries", "Inquiries & revisions", "?"],
  ["release-revisions", "Release revisions", "↻"],
  ["workflow", "Workflow & data", "⌘"],
  ["requirements", "Requirements", "▤"]
];

let root;

const pageTitles = { "technology-assessment": "Technology assessment", "pricing-calculations": "Pricing calculations" };
function route() {
  const name = location.hash.slice(1).split("?")[0];
  return Object.hasOwn(pages, name) ? name : "command-center";
}

const pages = { "command-center": commandCenter, "work-queue": workQueue, "new-case": newCase, "pricing-case": pricingCase, "technology-assessment": technology, "pricing-calculations": calculations, "inquiries": inquiries, "release-revisions": releases, "workflow": workflow, "requirements": requirementsPage };

function render() {
  const current = route();
  const pageNotice = current === "new-case" || current === "work-queue" ? "" : current === "pricing-case"
    ? `<div class="demo-notice"><strong>Case workspace</strong><span>Overview shows case data from the API. Other workspace features may be preview-only.</span></div>`
    : notice;
  root.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand" href="#command-center"><span class="brand-mark">MP</span><span><strong>Medicare Pricing</strong><small>Pricing Workspace</small></span></a><div class="nav-label">WORKSPACE</div><nav aria-label="Main navigation">${navigation.map(([id, label, icon]) => `<a href="#${id}" class="${id === current ? "active" : ""}" ${id === current ? 'aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span></a>`).join("")}</nav><div class="sidebar-profile"><span class="avatar">PA</span><div><strong>Pricing Advisor</strong><small>Preview workspace</small></div><span class="profile-more">···</span></div></aside><div class="main"><header class="topbar"><span><i></i> Pricing workflow review</span><span>Medicare Pricing Workspace <b> / </b> ${pageTitles[current] || navigation.find(([id]) => id === current)[1]}</span></header><main id="main-content"><div class="page">${pageNotice}${pages[current]()}</div></main></div></div>`;
  if (current === "new-case") mountNewCase(root);
  if (current === "pricing-calculations") mountCalculations(root, render);
}

function updateSearch(input, key) {
  const position = input.selectionStart;
  state[key] = input.value;
  render();
  const replacement = root.querySelector(`#${input.id}`);
  replacement.focus();
  if (position !== null) replacement.setSelectionRange(position, position);
}

function renderPreservingFields() {
  const values = new Map();
  root.querySelectorAll(".field").forEach((label) => {
    const control = label.querySelector("input, select, textarea");
    const name = label.querySelector("span");
    if (control && name) values.set(name.textContent, control.value);
  });
  render();
  root.querySelectorAll(".field").forEach((label) => {
    const control = label.querySelector("input, select, textarea");
    const name = label.querySelector("span");
    if (!control || !name || !values.has(name.textContent)) return;
    const value = values.get(name.textContent);
    if (control.tagName !== "SELECT" || Array.from(control.options).some((option) => option.value === value)) control.value = value;
  });
}

export function startApp(element) {
  root = element;
  
  // Register render callback for pricing-case async loading
  setPricingCaseRender(() => { if (route() === "pricing-case") render(); });
  setWorkQueueRender(() => { if (route() === "work-queue") render(); });
  
  root.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.hasAttribute("data-case-retry")) {
      invalidatePricingCase();
      render();
    } else if (target.dataset.caseSort) {
      const key = target.dataset.caseSort;
      setWorkQueueSort(key);
      render();
      root.querySelector(`[data-case-sort="${key}"]`).focus();
    } else if (target.dataset.casePage) {
      const direction = target.dataset.casePage;
      moveWorkQueuePage(Number(direction));
      render();
      const replacement = root.querySelector(`[data-case-page="${direction}"]`);
      (replacement.disabled ? root.querySelector("#case-page-status") : replacement).focus();
    } else if (target.dataset.route) {
      if (target.dataset.caseId) {
        invalidatePricingCase();
        state.selectedCaseId = target.dataset.caseId;
        state.caseTab = "Overview";
      }
      if (route() === target.dataset.route) render();
      else location.hash = target.dataset.route;
    } else if (target.dataset.caseTab) {
      state.caseTab = target.dataset.caseTab;
      render();
    } else if (target.dataset.techTab) {
      state.techTab = target.dataset.techTab;
      render();
    }
  });
  root.addEventListener("change", (event) => {
    if (event.target.id === "stage-filter") {
      state.stage = event.target.value;
      resetWorkQueuePage();
    }
    else if (event.target.id === "case-page-size") {
      setWorkQueuePageSize(event.target.value);
      render();
      root.querySelector("#case-page-size").focus();
      return;
    }
    else if (event.target.id === "requirement-filter") state.requirementArea = event.target.value;
    else if (event.target.id === "work-type") state.workType = event.target.value;
    else if (event.target.id === "code-status") state.codeStatus = event.target.value;
    else return;
    renderPreservingFields();
  });
  root.addEventListener("input", (event) => {
    if (event.target.id === "case-search") {
      resetWorkQueuePage();
      updateSearch(event.target, "query");
    }
    if (event.target.id === "requirement-search") updateSearch(event.target, "requirementQuery");
  });
  window.addEventListener("hashchange", render);
  render();
}