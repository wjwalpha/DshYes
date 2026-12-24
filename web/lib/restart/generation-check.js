/* dshyes 代际自检：页面记住「自己加载自哪一代宿主」，后台轮询；
 * 宿主重启/升级（代变了）时旧页面自动刷新跟上，避免旧前端
 * 在服务端换代后踩脏状态（典型症状：ask 卡片首次提交断联）。
 * __DSHYES_GEN__ 由 injectGenerationScript() 在服务端替换。 */
(function () {
  var BASE = "__DSHYES_GEN__";
  function check() {
    fetch("/dshyes/api/host-generation", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.gen || j.gen === BASE) return;
        location.reload();
      })
      .catch(function () {});
  }
  setInterval(check, 5000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) check();
  });
})();
