// Generated from src/client by scripts/build.mjs; do not edit.
;(function () {
  var registry = window.__ModuleLoader__
  if (registry === undefined || typeof registry.load !== 'function') {
    console.error('dsh-ui-runlist: window.__ModuleLoader__ is unavailable')
    return
  }
  var previous = document.getElementById('dsh-ui-runlist-style')
  if (previous !== null) previous.remove()
  var style = document.createElement('style')
  style.id = 'dsh-ui-runlist-style'
  style.textContent = "/* Running-Sessions seat occupant: a header with the count and a scrolling body\n   of Session references. The section never grows — the sidebar keeps the\n   browser's height — and the body caps itself against the viewport, because\n   the seat is an auto-height flex item where a percentage cap cannot resolve.\n   Injected once by lib/client.js under the id dsh-ui-runlist-style. */\n.dsh-runlist-section {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  padding-top: 4px;\n  /* Cancel the shell's wide inset so the nested scrollbar sits at the sidebar\n     edge, as the browser's list does; rows restore the inset themselves. */\n  margin-right: calc(-1 * var(--dsh-sidebar-inline-padding, 8px));\n}\n\n.dsh-runlist-header {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: var(--dsh-sidebar-label-gap, 6px);\n  width: 100%;\n  height: 32px;\n  box-sizing: border-box;\n  padding: 0 var(--dsh-sidebar-row-padding, 12px);\n  border: none;\n  border-radius: var(--dsw-radius-md, 8px);\n  background: transparent;\n  cursor: pointer;\n  text-align: left;\n  font-size: 13px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-tertiary, inherit);\n}\n\n@media (hover: hover) {\n  .dsh-runlist-header:hover {\n    color: var(--dsw-alias-label-secondary, inherit);\n  }\n}\n\n.dsh-runlist-header:focus-visible,\n.dsh-runlist-row:focus-visible {\n  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, currentColor);\n  outline-offset: -2px;\n}\n\n.dsh-runlist-chevron {\n  flex: none;\n  color: inherit;\n  transition: transform 120ms var(--ds-ease-in-out, ease);\n}\n\n.dsh-runlist-chevron-open {\n  transform: rotate(90deg);\n}\n\n.dsh-runlist-heading {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-runlist-count {\n  flex: none;\n  margin-left: auto;\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-runlist-body {\n  flex: none;\n  max-height: min(45vh, 420px);\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  scrollbar-gutter: stable;\n  display: flex;\n  flex-direction: column;\n  padding-right: var(--dsh-sidebar-inline-padding, 8px);\n  padding-bottom: 4px;\n}\n\n.dsh-runlist-body[hidden] {\n  display: none;\n}\n\n.dsh-runlist-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.dsh-runlist-item {\n  min-width: 0;\n}\n\n.dsh-runlist-row {\n  display: flex;\n  align-items: center;\n  gap: var(--dsh-sidebar-label-gap, 6px);\n  width: 100%;\n  height: 32px;\n  box-sizing: border-box;\n  border-inline: var(--dsh-sidebar-paint-inset, 3px) solid transparent;\n  border-radius: var(--dsw-radius-md, 8px);\n  background: transparent;\n  background-clip: padding-box;\n  padding: 0 var(--dsh-sidebar-row-padding, 12px);\n  padding-inline-start: calc(var(--dsh-sidebar-row-padding, 12px) - var(--dsh-sidebar-paint-inset, 3px));\n  cursor: pointer;\n  text-align: left;\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary, inherit);\n}\n\n@media (hover: hover) {\n  .dsh-runlist-row:hover {\n    background-color: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));\n  }\n}\n\n/* The two state marks differ by 4px; one fixed leading cell keeps every title\n   on the same text axis. */\n.dsh-runlist-mark {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 14px;\n  height: 14px;\n}\n\n.dsh-runlist-title {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-runlist-pending {\n  flex: none;\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-secondary, inherit);\n}\n\n.dsh-runlist-time {\n  flex: none;\n  font-size: 11px;\n  line-height: 16px;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-tertiary, inherit);\n}\n\n.dsh-runlist-more {\n  padding: 2px var(--dsh-sidebar-row-padding, 12px) 0;\n  font-size: 12px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-tertiary, inherit);\n}\n\n/* Ongoing mark: a quiet full ring behind a centered breathing arc, both on one\n   1.5s period. Local so the plugin carries no component-library dependency. */\n.dsh-runlist-spinner {\n  display: block;\n  color: var(--dsw-alias-label-tertiary, inherit);\n}\n\n.dsh-runlist-spinner-motion {\n  transform-origin: center;\n  animation: dsh-runlist-spin 1.5s linear infinite;\n}\n\n.dsh-runlist-spinner-track,\n.dsh-runlist-spinner-arc {\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n}\n\n.dsh-runlist-spinner-track {\n  opacity: 0.25;\n}\n\n.dsh-runlist-spinner-arc {\n  stroke-dasharray: 12 150;\n  animation: dsh-runlist-dash 1.5s ease-in-out infinite;\n}\n\n@keyframes dsh-runlist-spin {\n  to { transform: rotate(360deg); }\n}\n\n@keyframes dsh-runlist-dash {\n  0% { stroke-dasharray: 12 150; stroke-dashoffset: 0; }\n  50% { stroke-dasharray: 24 150; stroke-dashoffset: -6; }\n  100% { stroke-dasharray: 12 150; stroke-dashoffset: 0; }\n}\n\n/* Pending mark: the theme's attention step, painted as one 10px core. */\n.dsh-runlist-dot {\n  display: inline-block;\n  flex: none;\n  width: 10px;\n  height: 10px;\n  border-radius: 50%;\n  background: var(--dsw-alias-state-warn-primary, #f59e0b);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .dsh-runlist-chevron {\n    transition: none;\n  }\n\n  .dsh-runlist-spinner-motion,\n  .dsh-runlist-spinner-arc {\n    animation: none;\n  }\n\n  .dsh-runlist-spinner-arc {\n    stroke-dasharray: 18 150;\n    stroke-dashoffset: -3;\n  }\n}\n"
  document.head.appendChild(style)
  registry.load({
    id: 'dsh-ui-runlist',
    factory: function (require) {
      var module = { exports: {} }
      var exports = module.exports
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/RunlistSection.tsx
var import_react = require("react");

// src/client/rows.ts
function stateOf(status) {
  if (status === void 0) return void 0;
  if (status.pendingInteraction !== void 0) return "pending";
  return status.running === true ? "running" : void 0;
}
function rank(row) {
  return row.state === "pending" ? 0 : 1;
}
function titleOf(summary) {
  return summary.displayTitle ?? summary.title ?? summary.id;
}
function selectRunning(byId, status) {
  const rows = [];
  for (const summary of Object.values(byId)) {
    if (summary.parentId !== void 0 || summary.blank === true) continue;
    const state = stateOf(status.get(summary.id));
    if (state === void 0) continue;
    rows.push({ id: summary.id, title: titleOf(summary), state });
  }
  return rows.sort((left, right) => rank(left) - rank(right) || left.title.localeCompare(right.title) || left.id.localeCompare(right.id));
}
function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1e3));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  const seconds = total % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

// src/client/timer.ts
function projectionOf(summary) {
  const values = summary.projectionValues;
  return typeof values !== "object" || values === null ? void 0 : Reflect.get(values, "sessionTimer");
}
function readTimer(value) {
  if (typeof value !== "object" || value === null) return void 0;
  const rootId = Reflect.get(value, "rootId");
  const activeMs = Reflect.get(value, "activeMs");
  const openSince = Reflect.get(value, "openSince");
  if (typeof rootId !== "string" || rootId === "") return void 0;
  if (typeof activeMs !== "number" || !Number.isFinite(activeMs) || activeMs < 0) return void 0;
  if (openSince !== null && (typeof openSince !== "number" || !Number.isFinite(openSince))) return void 0;
  return { rootId, activeMs, openSince };
}
function readTreeClock(byId, sessionId) {
  const own = byId[sessionId];
  const rootId = (own === void 0 ? void 0 : readTimer(projectionOf(own)))?.rootId ?? sessionId;
  let found = false;
  let activeMs = 0;
  let openSince = null;
  for (const summary of Object.values(byId)) {
    const timer = readTimer(projectionOf(summary));
    if (timer === void 0 || timer.rootId !== rootId) continue;
    found = true;
    if (timer.activeMs > activeMs) {
      activeMs = timer.activeMs;
      openSince = timer.openSince;
      continue;
    }
    if (timer.activeMs === activeMs && openSince === null && timer.openSince !== null) {
      openSince = timer.openSince;
    }
  }
  return found ? { activeMs, openSince } : void 0;
}
function timerValue(clock, now) {
  return clock.openSince !== null && now > clock.openSince ? clock.activeMs + (now - clock.openSince) : clock.activeMs;
}

// src/client/StateDot.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var SIZE = 14;
function StateDot({ state }) {
  if (state === "ongoing") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "svg",
      {
        className: "dsh-runlist-spinner",
        width: SIZE,
        height: SIZE,
        viewBox: "0 0 24 24",
        "aria-hidden": "true",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { className: "dsh-runlist-spinner-motion", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { className: "dsh-runlist-spinner-track", cx: "12", cy: "12", r: "9.5" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { className: "dsh-runlist-spinner-arc", cx: "12", cy: "12", r: "9.5" })
        ] })
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-runlist-dot", "aria-hidden": "true" });
}

// src/client/icons.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function ChevronRight({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "svg",
    {
      className,
      width: 14,
      height: 14,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": "true",
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "path",
        {
          d: "m9 5 7 7-7 7",
          stroke: "currentColor",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    }
  );
}

// src/client/RunlistSection.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var MAX_ROWS = 50;
var TICK_MS = 1e3;
function cx(...names) {
  return names.filter((name) => name !== false && name !== void 0 && name !== "").join(" ");
}
function RunlistSection(props) {
  const { t, actions } = props;
  const byId = props.useSessions((snapshot) => snapshot.byId);
  const status = props.useSessionStatus((snapshot) => snapshot);
  const collapsed = props.useStore((state) => state.collapsed);
  const rows = (0, import_react.useMemo)(() => selectRunning(byId, status), [byId, status]);
  const clocks = (0, import_react.useMemo)(() => {
    const found = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const clock = readTreeClock(byId, row.id);
      if (clock !== void 0) found.set(row.id, clock);
    }
    return found;
  }, [byId, rows]);
  const [now, setNow] = (0, import_react.useState)(() => Date.now());
  (0, import_react.useEffect)(() => {
    if (clocks.size === 0) return;
    setNow(Date.now());
    const timer = setInterval(() => {
      setNow(Date.now());
    }, TICK_MS);
    return () => {
      clearInterval(timer);
    };
  }, [clocks]);
  const bodyId = (0, import_react.useId)();
  if (rows.length === 0) return null;
  const visible = rows.slice(0, MAX_ROWS);
  const hidden = rows.length - visible.length;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "dsh-runlist-section", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        type: "button",
        className: "dsh-runlist-header",
        "aria-expanded": !collapsed,
        "aria-controls": bodyId,
        "aria-label": t(collapsed ? "section.expand" : "section.collapse"),
        onClick: () => {
          actions.toggle();
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChevronRight, { className: cx("dsh-runlist-chevron", !collapsed && "dsh-runlist-chevron-open") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-heading", children: t("section.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-count", children: t("section.count", { count: rows.length }) })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { id: bodyId, className: "dsh-runlist-body", hidden: collapsed, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("ul", { className: "dsh-runlist-list", children: [
      visible.map((row) => {
        const title = row.title === "" ? t("row.untitled") : row.title;
        const clock = clocks.get(row.id);
        const time = clock === void 0 ? void 0 : formatDuration(timerValue(clock, now));
        const label = row.state === "pending" ? `${t("row.open", { title })}, ${t("row.pending")}` : t("row.open", { title });
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("li", { className: "dsh-runlist-item", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            className: "dsh-runlist-row",
            title,
            "aria-label": label,
            onClick: () => {
              props.openSession(row.id);
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-mark", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StateDot, { state: row.state === "pending" ? "warning" : "ongoing" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-title", children: title }),
              row.state === "pending" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-pending", children: t("row.pending") }),
              time !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-runlist-time", title: t("row.time", { duration: time }), children: time })
            ]
          }
        ) }, row.id);
      }),
      hidden > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("li", { className: "dsh-runlist-more", children: t("list.more", { count: hidden }) })
    ] }) })
  ] });
}

// src/client/stores.ts
var import_dsh_client_store = require("@deepseek-ai/dsh-client-store");
function createRunlistStore() {
  return (0, import_dsh_client_store.defineStore)({
    init: () => ({ collapsed: false }),
    persist: "runlist.view",
    actions: {
      toggle: (draft) => {
        draft.collapsed = !draft.collapsed;
      }
    }
  });
}

// src/client/locales.ts
var NS = "runlist";
var zh = {
  "section.title": "\u8FDB\u884C\u4E2D",
  "section.count": "{count}",
  "section.collapse": "\u6536\u8D77\u8FDB\u884C\u4E2D\u7684\u4F1A\u8BDD",
  "section.expand": "\u5C55\u5F00\u8FDB\u884C\u4E2D\u7684\u4F1A\u8BDD",
  "row.open": "\u6253\u5F00\u4F1A\u8BDD {title}",
  "row.pending": "\u7B49\u5F85\u786E\u8BA4",
  "row.time": "\u5DF2\u8FDB\u884C {duration}",
  "row.untitled": "\u672A\u547D\u540D\u4F1A\u8BDD",
  "list.more": "\u8FD8\u6709 {count} \u4E2A"
};
var en = {
  "section.title": "In progress",
  "section.count": "{count}",
  "section.collapse": "Collapse in-progress sessions",
  "section.expand": "Expand in-progress sessions",
  "row.open": "Open session {title}",
  "row.pending": "Waiting for you",
  "row.time": "Running for {duration}",
  "row.untitled": "Untitled session",
  "list.more": "{count} more"
};
var ja = {
  "section.title": "\u9032\u884C\u4E2D",
  "section.count": "{count}",
  "section.collapse": "\u9032\u884C\u4E2D\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u6298\u308A\u305F\u305F\u3080",
  "section.expand": "\u9032\u884C\u4E2D\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u5C55\u958B\u3059\u308B",
  "row.open": "\u30BB\u30C3\u30B7\u30E7\u30F3 {title} \u3092\u958B\u304F",
  "row.pending": "\u5BFE\u5FDC\u5F85\u3061",
  "row.time": "\u5B9F\u884C\u6642\u9593 {duration}",
  "row.untitled": "\u7121\u984C\u306E\u30BB\u30C3\u30B7\u30E7\u30F3",
  "list.more": "\u4ED6 {count} \u4EF6"
};
var es = {
  "section.title": "En curso",
  "section.count": "{count}",
  "section.collapse": "Contraer las sesiones en curso",
  "section.expand": "Expandir las sesiones en curso",
  "row.open": "Abrir la sesi\xF3n {title}",
  "row.pending": "Esperando tu respuesta",
  "row.time": "En curso desde hace {duration}",
  "row.untitled": "Sesi\xF3n sin t\xEDtulo",
  "list.more": "{count} m\xE1s"
};
var fr = {
  "section.title": "En cours",
  "section.count": "{count}",
  "section.collapse": "R\xE9duire les sessions en cours",
  "section.expand": "D\xE9velopper les sessions en cours",
  "row.open": "Ouvrir la session {title}",
  "row.pending": "En attente de votre r\xE9ponse",
  "row.time": "En cours depuis {duration}",
  "row.untitled": "Session sans titre",
  "list.more": "{count} de plus"
};
var de = {
  "section.title": "L\xE4uft",
  "section.count": "{count}",
  "section.collapse": "Laufende Sitzungen einklappen",
  "section.expand": "Laufende Sitzungen ausklappen",
  "row.open": "Sitzung {title} \xF6ffnen",
  "row.pending": "Wartet auf deine Antwort",
  "row.time": "L\xE4uft seit {duration}",
  "row.untitled": "Unbenannte Sitzung",
  "list.more": "Noch {count}"
};
var ru = {
  "section.title": "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  "section.count": "{count}",
  "section.collapse": "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u0438 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  "section.expand": "\u0420\u0430\u0437\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u0438 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  "row.open": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E {title}",
  "row.pending": "\u0416\u0434\u0451\u0442 \u043E\u0442\u0432\u0435\u0442\u0430",
  "row.time": "\u0418\u0434\u0451\u0442 {duration}",
  "row.untitled": "\u0421\u0435\u0441\u0441\u0438\u044F \u0431\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F",
  "list.more": "\u0415\u0449\u0451 {count}"
};
var pt = {
  "section.title": "Em andamento",
  "section.count": "{count}",
  "section.collapse": "Recolher as sess\xF5es em andamento",
  "section.expand": "Expandir as sess\xF5es em andamento",
  "row.open": "Abrir a sess\xE3o {title}",
  "row.pending": "Aguardando sua resposta",
  "row.time": "Em andamento h\xE1 {duration}",
  "row.untitled": "Sess\xE3o sem t\xEDtulo",
  "list.more": "Mais {count}"
};

// src/client/index.ts
var inject = ["slots", "uiWorkspace", "locale"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), "ui-runlist: dictionaries");
  const runlistStore = createRunlistStore();
  ctx.slots.inject("sidebar.running", () => ctx.slots.register({
    name: "sidebar.running",
    locale: NS,
    store: runlistStore,
    inject: () => ({
      openSession: (sessionId) => {
        ctx.uiWorkspace.openSession(sessionId);
      }
    })
  }, RunlistSection));
}

      return module.exports
    },
  })
})()
