/* =====================================================================
 * 零点击纯视觉自主演出编导（ambient-director.js · V3.5 默认全程静音）
 * ---------------------------------------------------------------------
 * 规范出处：references/04-motion-and-stage3d.md §4.5
 * 职责：
 *   EditionsSceneDirector：零点击纯视觉自主演出循环编导
 *   - 严守 V3.5「3s arrival + 7s stillness」节拍：待 3s 开场抵达落定后（默认 3400ms），
 *     以 6–8s（默认 7000ms）低频克制长呼吸间隔交替触发有物理因果的微动链路
 *   - 尊重 prefers-reduced-motion 与页面后台隐藏（document.hidden）
 *   - V3.3/V3.5 铁律：彻底移除旧版 Web Audio 振荡器合成背景音，全站默认全程静音
 * ===================================================================== */
(function () {
  "use strict";

  var REDUCED = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function EditionsSceneDirector(options) {
    var opts = options || {};
    var intervalMs = Number(opts.intervalMs || 7000);
    var firstDelayMs = Number(opts.firstDelayMs || 3400);
    var onAmbient = typeof opts.onAmbient === "function" ? opts.onAmbient : function () {};
    var onAction = typeof opts.onAction === "function" ? opts.onAction : function () {};

    var timer = 0;
    var step = 0;
    var running = false;

    function runStep() {
      if (!running || document.hidden || REDUCED) return;
      if (step % 2 === 0) {
        onAmbient(step);
      } else {
        onAction(step);
      }
      step += 1;
      timer = window.setTimeout(runStep, intervalMs);
    }

    function start() {
      if (running || REDUCED) return;
      running = true;
      timer = window.setTimeout(runStep, firstDelayMs);
    }

    function stop() {
      running = false;
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    }

    function triggerAction() {
      onAction(step);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (timer) {
          window.clearTimeout(timer);
          timer = 0;
        }
      } else if (running && !timer) {
        timer = window.setTimeout(runStep, 1200);
      }
    });

    return {
      start: start,
      stop: stop,
      triggerAction: triggerAction
    };
  }

  window.EditionsSceneDirector = EditionsSceneDirector;
})();
