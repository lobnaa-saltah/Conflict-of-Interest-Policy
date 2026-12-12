"use strict";

function initPrintButton() {
  const printBtn = document.getElementById("print-btn");
  if (!printBtn) {
    return;
  }
  printBtn.addEventListener("click", () => {
    window.print();
  });
}

function initWorkflowTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn[data-tab]");
  const stepsPanel = document.getElementById("panel-steps");
  const notesPanel = document.getElementById("panel-notes");

  if (!tabButtons.length || !stepsPanel || !notesPanel) {
    return;
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      tabButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      stepsPanel.hidden = target !== "steps";
      notesPanel.hidden = target !== "notes";
    });
  });
}

function initDetailsToggle() {
  const detailsToggle = document.getElementById("show-details-toggle");
  const detailsRow = document.getElementById("workflow-details-row");
  if (!detailsToggle || !detailsRow) {
    return;
  }

  const workflowFooter = detailsToggle.closest(".workflow-footer");

  function syncDetailsState() {
    detailsRow.hidden = !detailsToggle.checked;
    if (workflowFooter) {
      workflowFooter.classList.toggle("is-checked", detailsToggle.checked);
    }
  }

  syncDetailsState();
  detailsToggle.addEventListener("change", syncDetailsState);
}

function initCustomSelects() {
  const customSelects = [];
  const parentSelectors = [".section-card", ".disclosure-card", ".field-group"];

  function closeAllSelects(except) {
    customSelects.forEach((instance) => {
      if (instance !== except) {
        instance.close();
      }
    });
  }

  document.querySelectorAll(".select-wrap").forEach((wrap) => {
    const nativeSelect = wrap.querySelector("select.field-select");
    const chevron = wrap.querySelector(".select-chevron");
    if (!nativeSelect) {
      return;
    }

    nativeSelect.classList.add("native-select-hidden");
    nativeSelect.tabIndex = -1;
    nativeSelect.setAttribute("aria-hidden", "true");

    const container = document.createElement("div");
    container.className = "custom-select";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "custom-select-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "listbox");

    const valueSpan = document.createElement("span");
    valueSpan.className = "custom-select-value";
    trigger.appendChild(valueSpan);
    if (chevron) {
      trigger.appendChild(chevron);
    }

    const menu = document.createElement("ul");
    menu.className = "custom-select-menu";
    menu.setAttribute("role", "listbox");

    const optionNodes = [];
    let focusedIndex = Math.max(0, nativeSelect.selectedIndex);

    function syncDisplay() {
      const selectedOption = nativeSelect.options[nativeSelect.selectedIndex];
      if (!selectedOption) {
        return;
      }
      valueSpan.textContent = selectedOption.textContent;
      valueSpan.classList.toggle("is-placeholder", selectedOption.value === "");

      optionNodes.forEach((li, idx) => {
        const isSelected = idx === nativeSelect.selectedIndex;
        li.classList.toggle("is-selected", isSelected);
        li.setAttribute("aria-selected", isSelected ? "true" : "false");
      });
    }

    function setFocused(index) {
      focusedIndex = (index + optionNodes.length) % optionNodes.length;
      optionNodes.forEach((li, idx) => {
        li.classList.toggle("is-focused", idx === focusedIndex);
      });
    }

    function toggleParentState(isOpen) {
      parentSelectors.forEach((selector) => {
        const parent = wrap.closest(selector);
        if (parent) {
          parent.classList.toggle("has-open-select", isOpen);
        }
      });
    }

    function open() {
      closeAllSelects(instance);
      container.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      toggleParentState(true);
      setFocused(Math.max(0, nativeSelect.selectedIndex));
    }

    function close() {
      container.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      toggleParentState(false);
      optionNodes.forEach((li) => {
        li.classList.remove("is-focused");
      });
    }

    function selectIndex(index) {
      if (nativeSelect.selectedIndex !== index) {
        nativeSelect.selectedIndex = index;
        nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      syncDisplay();
      close();
    }

    Array.from(nativeSelect.options).forEach((opt, idx) => {
      const li = document.createElement("li");
      li.className = "custom-select-option";
      if (opt.value === "") {
        li.classList.add("is-placeholder-option");
      }
      li.setAttribute("role", "option");
      li.dataset.value = opt.value;

      const text = document.createElement("span");
      text.textContent = opt.textContent;

      const check = document.createElement("span");
      check.className = "custom-select-check";
      check.setAttribute("aria-hidden", "true");

      li.appendChild(text);
      li.appendChild(check);

      li.addEventListener("click", (e) => {
        e.stopPropagation();
        selectIndex(idx);
        trigger.focus();
      });

      menu.appendChild(li);
      optionNodes.push(li);
    });

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (container.classList.contains("is-open")) {
        close();
      } else {
        open();
      }
    });

    trigger.addEventListener("keydown", (e) => {
      const isOpen = container.classList.contains("is-open");
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "Tab" && isOpen) {
        close();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        return;
      }
      e.preventDefault();
      if (!isOpen) {
        open();
      } else if (e.key === "ArrowDown") {
        setFocused(focusedIndex + 1);
      } else if (e.key === "ArrowUp") {
        setFocused(focusedIndex - 1);
      } else {
        selectIndex(focusedIndex);
      }
    });

    if (nativeSelect.id) {
      const matchingLabel = document.querySelector(`label[for="${nativeSelect.id}"]`);
      if (matchingLabel) {
        trigger.setAttribute("aria-label", matchingLabel.textContent.replaceAll("*", "").trim());
        matchingLabel.addEventListener("click", (e) => {
          e.preventDefault();
          trigger.focus();
          open();
        });
      }
    }

    container.appendChild(trigger);
    container.appendChild(menu);
    wrap.appendChild(container);
    syncDisplay();

    const instance = { container, close };
    customSelects.push(instance);
  });

  document.addEventListener("click", (e) => {
    customSelects.forEach((instance) => {
      if (!instance.container.contains(e.target)) {
        instance.close();
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPrintButton();
  initWorkflowTabs();
  initDetailsToggle();
  initCustomSelects();
});
