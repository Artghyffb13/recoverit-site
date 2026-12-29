/****************************************************
 *  project: recoverit website 2020 main pages      *
 *  description: download redirect                  *
 *  author: qinbo@wondershare.cn                    *
 *  update: 202000825                               *
 *  update description: optimized redirect          *
 ****************************************************/
var done = false;
var lanArr = ["ae", "ar", "br", "de", "es", "fr", "it", "ja", "jp", "ko", "kr", "nl", "pl", "pt-br", "ro", "ru", "id"];
var urlLang = getLan();
function getLan() {
  if (lanArr.includes(window.location.host.split(".")[window.location.host.split(".").length - 1])) {
    return (urlLang =
      window.location.host.split(".")[window.location.host.split(".").length - 1] === "br"
        ? "pt"
        : window.location.host.split(".")[window.location.host.split(".").length - 1]);
  }
  if (lanArr.includes(window.location.pathname.split("/")[1])) {
    return (urlLang =
      window.location.pathname.split("/")[1] === "br" || window.location.pathname.split("/")[1] === "pt-br" ? "pt" : window.location.pathname.split("/")[1]);
  }
  if (lanArr.includes(document.documentElement.lang.toLowerCase())) {
    return (urlLang = document.documentElement.lang.toLowerCase());
  }
  if (lanArr.includes(document.body.getAttribute("data-lan").toLowerCase())) {
    return (urlLang = document.body.getAttribute("data-lan").toLowerCase());
  }
}
var fn = function () {
  document.querySelectorAll("a").forEach(function (v) {
    if (!v.getAttribute("href") || v.getAttribute("href").match(/^#|javascript|\.html$/gm)) return;
    var link = v.getAttribute("href").toLowerCase().replace(/_/g, "-").replace(/-/g, "");
    var path = {
      check: true,
      product: "none",
      pool: [
        {
          type: "product",
          check: false,
          pool: ["recoverit", "videorepair", "repairitemail", "repairit", "ubackit"],
        },
        {
          type: "base",
          check: false,
          pool: ["download" + urlLang + ".wondershare.", "download.wondershare."],
        },
        {
          type: "format",
          check: false,
          pool: [".exe", ".dmg", ".zip", ".pkg"],
        },
      ],
    };

    path.pool.forEach(function (t1) {
      t1.pool.forEach(function (t2) {
        if (!t1.check && link.indexOf(t1.type === "product" ? t2.replace(/-/g, "") : t2) > -1) {
          t1.check = true;
          if (t1.type === "product") path.product = t2;
        }
      });

      if (path.check && !t1.check) path.check = false;
    });

    if (path.check) {
      if (navigator.userAgent.match(/IEMobile|BlackBerry|Android|iPod|iPhone|iPad/i)) {
        // Mobile recoverit download link mapping
        const mobileRecoveritLinks = {
          "recoverit.wondershare.com.br": "https://app.adjust.com/1lgbbdgf_1lxmltly",
          "recoverit.wondershare.com.ru": "https://app.adjust.com/1l8ynx6j_1ll9ffsx",
          "recoverit.wondershare.it": "https://app.adjust.com/1l50kdzg_1lzk8x7c",
          "recoverit.wondershare.es": "https://app.adjust.com/1lem6psl_1lregc17",
          "recoverit.wondershare.fr": "https://app.adjust.com/1l3ljxid_1lahc2x9",
          "recoverit.wondershare.ae": "https://app.adjust.com/1l3w5b6d_1lo0o16c",
          "recoverit.wondershare.kr": "https://app.adjust.com/1l37pox8_1lpstt69",
          "recoverit.wondershare.jp": "https://app.adjust.com/1gjs3bli_1gznskbs",
          "recoverit.wondershare.de": "https://app.adjust.com/1lfptq7y_1llhq1d8",
        };
        // Mobile repairit download link mapping
        const mobileRepairitLinks = {
          "recoverit.wondershare.kr": "https://app.adjust.com/1lqmdajp_1lyn43ol",
          "recoverit.wondershare.it": "https://app.adjust.com/1l1z3nqu_1lxsj29i",
          "recoverit.wondershare.es": "https://app.adjust.com/1lmoawcm_1lu38wgv",
          "recoverit.wondershare.com.br": "https://app.adjust.com/1gr00iyc_1gw3w2rz",
          "recoverit.wondershare.de": "https://app.adjust.com/1lfnyr6q_1ltk5aai",
          "recoverit.wondershare.jp": "https://app.adjust.com/1ga81fc0_1gj6krqs",
          "recoverit.wondershare.fr": "https://app.adjust.com/1l3ljxid_1lahc2x9",
        };

        const currentHost = window.location.host;
        var currentAppLink = "";

        if (path.product == "repairit" || path.product == "videorepair") {
          currentAppLink = mobileRepairitLinks[currentHost];
        } else {
          currentAppLink = mobileRecoveritLinks[currentHost];
        }

        if (currentAppLink) {
          v.setAttribute("href", currentAppLink);
          done = true;
          return;
        }
        if (lanArr.includes(window.location.host.split(".")[window.location.host.split(".").length - 1])) {
          v.setAttribute("href", window.location.origin + "/mobile-download-guidance.html?product=" + path.product);
        }
        if (lanArr.includes(window.location.pathname.split("/")[1])) {
          if (urlLang === "pt") v.setAttribute("href", window.location.origin + "/br/mobile-download-guidance.html?product=" + path.product);
          else v.setAttribute("href", window.location.origin + "/" + urlLang + "/mobile-download-guidance.html?product=" + path.product);
        }
      } else {
        v.onclick = function (e) {
          if (link.match(/download\.wondershare\.co\./) || link.match(/download\.wondershare\.net/)) return;
          if (path.product === "videorepair") path.product = "repairit";
          if (link.match(/\.exe/)) {
            if (link.indexOf("download.wondershare.net/") > -1 && urlLang.match(/de|fr|es|pt|it/)) {
              if (lanArr.includes(window.location.pathname.split("/")[1])) {
                if (urlLang === "pt")
                  window.open(
                    window.location.origin +
                      "/br/download-guidance.html?pro=" +
                      path.product +
                      "&download_url=" +
                      encodeURIComponent(e.currentTarget.getAttribute("href"))
                  );
                else
                  window.open(
                    window.location.origin +
                      "/" +
                      urlLang +
                      "/download-guidance.html?pro=" +
                      path.product +
                      "&download_url=" +
                      encodeURIComponent(e.currentTarget.getAttribute("href"))
                  );
              } else
                window.open(
                  window.location.origin +
                    "/download-guidance.html?pro=" +
                    path.product +
                    "&download_url=" +
                    encodeURIComponent(e.currentTarget.getAttribute("href"))
                );
            } else {
              if (lanArr.includes(window.location.pathname.split("/")[1]))
                window.open(
                  window.location.origin +
                    "/" +
                    urlLang +
                    "/download-guidance.html?pro=" +
                    path.product +
                    "&download_url=" +
                    encodeURIComponent(e.currentTarget.getAttribute("href"))
                );
              else
                window.open(
                  window.location.origin +
                    "/download-guidance.html?pro=" +
                    path.product +
                    "&download_url=" +
                    encodeURIComponent(e.currentTarget.getAttribute("href"))
                );
            }
          }

          if (link.match(/\.dmg|\.zip|\.pkg/)) {
            e.stopPropagation();
            e.preventDefault();

            if (link.indexOf("download.wondershare.net/") > -1 && urlLang.match(/de|fr|es|pt|it/)) {
              if (lanArr.includes(window.location.pathname.split("/")[1])) {
                if (urlLang === "pt")
                  window.location.href =
                    window.location.origin +
                    "/br/download-guidance.html?pro=" +
                    path.product +
                    "&download_url=" +
                    encodeURIComponent(e.currentTarget.getAttribute("href"));
                else
                  window.location.href =
                    window.location.origin +
                    "/" +
                    urlLang +
                    "/download-guidance.html?pro=" +
                    path.product +
                    "&download_url=" +
                    encodeURIComponent(e.currentTarget.getAttribute("href"));
              } else
                window.location.href =
                  window.location.origin +
                  "/download-guidance.html?pro=" +
                  path.product +
                  "&download_url=" +
                  encodeURIComponent(e.currentTarget.getAttribute("href"));
            } else {
              if (lanArr.includes(window.location.pathname.split("/")[1]))
                window.location.href =
                  window.location.origin +
                  "/" +
                  urlLang +
                  "/download-guidance.html?pro=" +
                  path.product +
                  "&download_url=" +
                  encodeURIComponent(e.currentTarget.getAttribute("href"));
              else
                window.location.href =
                  window.location.origin +
                  "/download-guidance.html?pro=" +
                  path.product +
                  "&download_url=" +
                  encodeURIComponent(e.currentTarget.getAttribute("href"));
            }
          }
        };
      }

      done = true;
    }
  });
};

var timer = null,
  checked = function () {
    timer = setTimeout(function () {
      if (!done) {
        clearTimeout(timer);
        fn();
      } else {
        checked();
      }
    }, 500);
  };

checked();
