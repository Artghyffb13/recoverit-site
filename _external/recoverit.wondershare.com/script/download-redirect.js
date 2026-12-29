/****************************************************
 *  project: recoverit website 2020 main pages      *
 *  description: download redirect                  *
 *  author: qinbo@wondershare.cn                    *
 *  update: 202400409                                *
 *  update description: optimized redirect          *
 ****************************************************/
var done = false;
var fn = function() {
    var pathReg = /^\/(th)\//;

    function getPath() {
        var match = window.location.pathname.match(pathReg);
        if (match) {
            return match[0].replace(/\/$/, "");
        }
        return "";
    }

    document.querySelectorAll("a").forEach(function(v) {
        if (v.getAttribute("href") !== null && v.getAttribute("href") !== undefined) {
            if (v.getAttribute("href").indexOf("#") < 0 && v.getAttribute("href").indexOf("javascript") < 0 && v.getAttribute("href").indexOf(".html") < 0) {
                var link = v.getAttribute("href").toLowerCase().replace(/_/g, "-").replace(/-/g, "");
                var path = {
                    check: true,
                    product: "none",
                    pool: [{
                            type: "product",
                            check: false,
                            pool: ["recoverit", "ubackit", "rifull", "repairit"],
                        },
                        {
                            type: "base",
                            check: false,
                            pool: ["download.wondershare.com/", "download.wondershare.net/"],
                        },
                        {
                            type: "format",
                            check: false,
                            pool: [".exe", ".dmg", ".zip", ".pkg"],
                        },
                    ],
                };

                path.pool.forEach(function(t1) {
                    t1.pool.forEach(function(t2) {
                        if (!t1.check && link.indexOf(t1.type === "product" ? t2.replace(/-/g, "") : t2) > -1) {
                            t1.check = true;
                            if (t1.type === "product") path.product = t2;
                        }
                    });

                    if (path.check && !t1.check) path.check = false;
                });

                if (path.check) {
                    if (navigator.userAgent.match(/IEMobile|BlackBerry|Android|iPod|iPhone|iPad|CrOS|Linux|Ubuntu|Tizen/i)) {
                        // 移动设备和Linux系统统一跳转到RepairIt应用页面
                        v.setAttribute("href", "https://repairit.wondershare.com/app/");
                    } else {
                        v.onclick = function(e) {
                            if (path.product === "rifull") {
                                path.product = "recoverit";
                            }
                            if (link.match(/download\.wondershare\.net/)) return;
                            if (link.match(/\.exe/)) {
                                window.open(
                                    window.location.origin +
                                    getPath() +
                                    "/download-guidance.html?pro=" +
                                    path.product +
                                    "&download_url=" +
                                    encodeURIComponent(e.currentTarget.getAttribute("href"))
                                );
                            }

                            if (link.match(/\.dmg|\.zip|\.pkg/)) {
                                e.stopPropagation();
                                e.preventDefault();

                                window.location.href =
                                    window.location.origin +
                                    getPath() +
                                    "/download-guidance.html?pro=" +
                                    path.product +
                                    "&download_url=" +
                                    encodeURIComponent(e.currentTarget.getAttribute("href"));
                            }
                        };
                    }

                    done = true;
                }
            }
        }
    });
};

var timer = null;
var checked = function() {
    timer = setTimeout(function() {
        if (!done) {
            clearTimeout(timer);
            fn();
        } else {
            checked();
        }
    }, 500);
};

checked();
