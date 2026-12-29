;(function () {
  // 防止脚本被重复加载执行（页面内联 + 动态注入同时存在时会触发两次）
  if (window.__sensors_track_v1_loaded__) return
  window.__sensors_track_v1_loaded__ = true

  // var project = 'UA_Filmora_Win_test', tid = 'UA-Filmora-Win'
  // if (location.href.indexOf('mac') !== -1) {
  //   project = 'UA_Filmora_Qt_Mac_test'
  //   tid = 'UA-Filmora-Qt-Mac'
  // }
  var currencySymbolMap = {
    $: "USD",
    US$: "USD",
    "$ US": "USD",
    us$: "USD",
    "€": "EUR",
    "£": "GBP",
    "CAD $": "CAD",
    CAD$: "CAD",
    A$: "AUD",
    NIS: "ILS",
    RM: "MYR",
    S$: "SGD",
    "₹": "INR",
    "₱": "PHP",
    "S/": "PEN",
    CH$: "CLP",
    CLP$: "CLP",
    COL$: "COP",
    CHF: "CHF",
    SR: "SAR",
    "MXN $": "MXN",
    MXN$: "MXN",
    "₽": "RUB",
    "руб.": "RUB",
    "₫": "VND",
    Rs: "PKR",
    Rp: "IDR",
    円: "JPY",
    R$: "BRL",
    "₩": "KRW",
    "KRW ₩": "KRW",
    HK$: "HKD",
    NT$: "TWD",
    "฿": "THB"
  }

  var project = "UA_Cart_Web"
  var tid = "UA-Cart-Web"
  insertSensorScript()
  function insertSensorScript() {
    if (
      ["filmora.wondershare.cn", "cms40.wondershare.cn"].includes(location.host)
    ) {
      project = "UA_Cart_Web_test"
    }
    var para = {
      sdk_url:
        "https://dc-static.wondershare.com/wsid/com/static/sensors/sensors.js",
      name: "sensors",
      // 数据上报地址，生产环境需要替换为生产环境的数据上报地址
      server_url: "https://analytics.wondershare.cc:8106/sa?project=" + project,
      is_track_single_page: false, // 单页面配置，默认开启，若页面中有锚点设计，需要将该配置删除，否则触发锚点会多触发 $pageview 事件
      use_client_time: true,
      send_type: "beacon",
      heatmap: {
        //是否开启点击图，default 表示开启，自动采集 $WebClick 事件，可以设置 'not_collect' 表示关闭。
        clickmap: "not_collect",
        //是否开启触达图，not_collect 表示关闭，不会自动采集 $WebStay 事件，可以设置 'default' 表示开启。
        scroll_notice_map: "not_collect"
      },
      show_log: true
    }
    // 如果没有监测到引入vconsole.min.js，则说明是生产环境
    //   if (!window.VConsole) {
    // 	para.server_url =
    // 	  "https://analytics.wondershare.cc:8106/sa?project=UA_Cart_Web";
    // 	para.show_log = false;
    //   }
    //   console.log("para.server_url", para.server_url);
    var p = para.sdk_url,
      n = para.name,
      w = window,
      d = document,
      s = "script",
      x = null,
      y = null
    if (typeof w["sensorsDataAnalytic201505"] !== "undefined") {
      return false
    }
    w["sensorsDataAnalytic201505"] = n
    w[n] =
      w[n] ||
      function (a) {
        return function () {
          ;(w[n]._q = w[n]._q || []).push([a, arguments])
        }
      }
    var ifs = [
      "track",
      "quick",
      "register",
      "registerPage",
      "registerOnce",
      "clearAllRegister",
      "trackSignup",
      "trackAbtest",
      "setProfile",
      "setOnceProfile",
      "appendProfile",
      "incrementProfile",
      "deleteProfile",
      "unsetProfile",
      "identify",
      "login",
      "logout",
      "trackLink",
      "deleteItem",
      "setItem"
    ]
    for (var i = 0; i < ifs.length; i++) {
      w[n][ifs[i]] = w[n].call(null, ifs[i])
    }
    if (!w[n]._t) {
      ;(x = d.createElement(s)), (y = d.getElementsByTagName(s)[0])
      x.async = 1
      x.src = p
      x.setAttribute("charset", "UTF-8")
      w[n].para = para
      y.parentNode.insertBefore(x, y)
    }
  }
  function setCookie(cname, cvalue, exdays) {
    const d = new Date()
    d.setTime(d.getTime() + exdays * 24 * 60 * 60 * 1000)
    let expires = "expires=" + d.toUTCString()
    document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/"
  }
  function handleCookie(c_name) {
    //获取cookie
    if (document.cookie.length > 0) {
      var c_start = document.cookie.indexOf(c_name + "=")
      if (c_start != -1) {
        c_start = c_start + c_name.length + 1
        var c_end = document.cookie.indexOf(";", c_start)
        if (c_end == -1) c_end = document.cookie.length
        return decodeURIComponent(document.cookie.substring(c_start, c_end))
      }
    }
  }
  function getQueryParams(url) {
    if (url.indexOf("?") === -1) return {}
    var params = {}
    var urlObj = new URL(url)
    var queryParams = new URLSearchParams(urlObj.search)
    for (var pair of queryParams.entries()) {
      params[pair[0]] = pair[1]
    }
    return params
  }
  function createShoppingId() {
    try {
      if (create_shopping_id) {
        return create_shopping_id()
      }
    } catch (error) {
      var pureUrl = location.origin + location.pathname
      var base64PureUrl = window.btoa(pureUrl).replace(/=/g, "~")
      var ShoppingIdkey = "shopping_" + base64PureUrl
      var existShoppingIdCkv = handleCookie(ShoppingIdkey)
      if (existShoppingIdCkv) {
        return existShoppingIdCkv
      }
      var ShoppingIdvalue =
        new Date().getTime() + "_" + Math.random().toString().slice(-6)
      setCookie(ShoppingIdkey, ShoppingIdvalue, 1)
      return ShoppingIdvalue
    }
  }

  // 生成唯一曝光ID
  function generateExposeId() {
    return "expose_" + new Date().getTime() + "_" + Math.random().toString(36).substr(2, 9)
  }
  // 页面曝光id
  var page_expose_id = "page_" + new Date().getTime() + "_" + Math.random().toString(36).substr(2, 9)

  function sensorsClick(obj) {
    // var data = {
    //   code_type: code_type,
    //   shopping_id: shopping_id,
    //   shop_url: shop_url,
    //   ab_testing: "",
    //   plan_group_id: plan_group_id,
    //   plan_name_id: "",
    //   plan_sku_id: "",
    //   has_selected_additional_plan: 0,
    //   selected_quantity: 1,
    //   button_name: "",
    //   click_time: getBjTime(),
    //   ...obj
    // }
    var data = {
      plan_group_id: plan_group_id,
      ...obj
    }
    try {
      sensors.track(data.click_type, data)
    } catch (error) {}
  }

  var extraParamCkv = handleCookie("extra_param")
  extraParamCkv &&
    (extraParamCkv = JSON.parse(window.atob(decodeURIComponent(extraParamCkv))))
  var clientParams = new URLSearchParams(window.location.search)
  var custom =
    (clientParams.get("custom") &&
      JSON.parse(atob(clientParams.get("custom")))) ||
    {}
  var uid = custom.uid || clientParams.get("uid")
  var pid = custom.pid || clientParams.get("pid")
  var did = custom.device_id || clientParams.get("device_id")
  var code_type = custom.code_type || clientParams.get("code_type")
  var custom_params = clientParams.get("custom_params")
  var shopping_id =
    custom.shopping_id ||
    clientParams.get("shopping_id") ||
    // (extraParamCkv && extraParamCkv.shopping_id) ||
    createShoppingId()
  var shop_url = window.location.hostname + window.location.pathname
  var buy_type = custom.buy_type || clientParams.get("buy_type")
  var buy_source = custom.buy_source || clientParams.get("buy_source")
  var plan_group_id = ""
  var buyUrlRegex =
    /^(https:\/\/store\.wondershare\.|https:\/\/store\.edrawsoft\.|https:\/\/store\.iskysoft\.|https:\/\/store\.aimersoft\.)/
  var isIframe = getQueryParams(location.href).iframe
  var missKey = ""

  if (Object.keys(custom).length) {
    !custom.shopping_id && (missKey = "shopping_id,")
    !buy_type && (missKey += "buy_type,")
    !buy_source && (missKey += "buy_source,")
    !code_type && (missKey += "code_type,")
    !pid && (missKey += "pid,")
    !did && (missKey += "device_id,")
    !custom.tid && (missKey += "app_tid,")
    !custom.ab_testing && (missKey += "app_ab_testing,")
    !custom.code_type_new && (missKey += "code_type_new,")
    !custom.uid && !custom.wsid && (missKey += "app_uid,")
    custom.buy_type = !buy_type ? "app_to_web" : buy_type
    custom.buy_source = !buy_source ? document.referrer : buy_source
  } else { 
    buy_type = "only_web"
    buy_source = document.referrer
    custom.shopping_id = shopping_id
    custom.type = "web_client_info"
    custom.buy_type = "only_web"
    custom.buy_source = document.referrer
    // setCookie('extra_param', custom, 24 * 7, true)
  }

  // if (window === window.parent && !isIframe) {
  //   if (Object.keys(custom).length) {
  //     buy_type = "app_to_web" 
  //     click_type = "app_to_web_buy_click"
  //     !custom.shopping_id && (missKey = 'shopping_id')
  //   } else {
  //     buy_type = "only_web"
  //     click_type = "only_web_buy_click"
  //     custom.buy_type = buy_type
  //     custom.shopping_id = shopping_id
  //     custom.type = 'web_client_info'
  //     custom = btoa(JSON.stringify(custom))
  //     setCookie('extra_param', custom, 24)
  //   }
  // } else {
  //   buy_type = "app_to_in_web"
  //   click_type = "app_to_in_web_buy_click"
  //   !custom.shopping_id && (missKey = 'shopping_id')
  // }
  $(".nav-border .tab div").each(function () {
    if (this.classList.contains("active")) {
      plan_group_id = getPlanName(
        this.querySelector("a") && this.querySelector("a").className
      )
    }
  })
  if (!plan_group_id) {
    if (
      location.href.indexOf("business") > -1 ||
      location.href.indexOf("team") > -1
    ) {
      plan_group_id = "Team&Business"
    } else if (
      location.href.indexOf("education") > -1 ||
      location.href.indexOf("-edu") > -1
    ) {
      plan_group_id = "Education"
    } else if (location.href.indexOf("bundles") > -1) {
      plan_group_id = "Bundles"
    } else if (location.href.indexOf("integral-pack") > -1) {
      plan_group_id = "Integral"
    } else if (location.href.indexOf("effects") > -1) {
      plan_group_id = "Creative Assets"
    } else {
      plan_group_id = "Individuals"
    }
  }
  if (handleCookie("user_identity")) {
    uid = JSON.parse(handleCookie("user_identity")).id
  } else if (handleCookie("__mediaio_token")) {
    uid = JSON.parse(atob(handleCookie("__mediaio_token").split(".")[1])).wsId
  }

  var commonParams = {
    tid: tid,
    uid: uid,
    pid: pid,
    did: did,
    shopping_id: shopping_id,
    type: custom.type || "web_client_info",
    buy_type: buy_type,
    buy_source: buy_source,
    code_type: code_type,
    app_ab_testing:
      custom.qt_abtest || custom.inapp_ab_testing || custom.ab_testing,
    app_tid: custom.tid,
    code_type_new: custom.code_type_new,
    page_url: shop_url,
    app_uid: custom.uid || custom.wsid,
    missKey: missKey,
    app_pver: custom.pver,
    user_type: custom.user_type,
    ytid: custom.ytid
  }
  try {
    sensors.registerPage(commonParams)
    sensors.login(uid)
    $(function () {
      sensors.track("web_buypage_display", {
        loading_time: new Date().getTime() - performance.timing.navigationStart
      })
      // console.log(performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart, 123123)
    })
  } catch (error) {}

  var payIdMap = {
    65: "btn_NaverPay",
    35: "btn_Amazon"
  }
  var isPlatformShow = false

  // $("a[href^='https://store.wondershare.']").each(function() {
  //   var params = ''
  //   if (this.href.indexOf('&extra_param=') === -1) {
  //     params = clientParams.get("custom") ? '&extra_param=' + clientParams.get("custom") : custom && typeof custom === 'string' ? '&extra_param=' + custom : ''
  //   }
  //   did ? params += '&distinct_id=' + did : ''
  //   uid ? params += '&uid=' + uid : ''
  //   shopping_id ? params += '&shopping_id=' + shopping_id : ''
  //   this.href = this.href + params
  //   params && $(this).siblings('.paypal-smart-button').attr('buy-url', this.href)
  // })
  // $("a[href^='https://store.'], .assets-footer a").click(function () {
  function linkQueryValue(href, key) {
    var q = href.indexOf("?")
    if (q === -1) return null
    var search = href.slice(q + 1)
    var hash = search.indexOf("#")
    if (hash >= 0) search = search.slice(0, hash)
    var parts = search.split("&")
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue
      var eq = parts[i].indexOf("=")
      var name = eq >= 0 ? parts[i].slice(0, eq) : parts[i]
      if (name === key) return eq >= 0 ? parts[i].slice(eq + 1) : ""
    }
    return null
  }

  function extraCartSourceType(extraParam) {
    if (!extraParam) return ""
    try {
      var raw = decodeURIComponent(String(extraParam))
        .replace(/[\r\n\t]/g, "")
        .replace(/ /g, "+")
      var obj = JSON.parse(window.atob(raw))
      return (obj && obj.cart_source_type) || ""
    } catch (e) {
      return ""
    }
  }

  $(document).click(function (event) {
    var target = $(event.target).parents("a").get(0) || event.target
    if (target.tagName === "A" && target.href.match(buyUrlRegex)) {
      var params = ""
      var extraObj = {}
      this.href = target.href
      if (this.href.indexOf("&extra_param=") === -1) {
        custom.cart_source_type = "web_to"
        custom.cart_source = location.href
        params = "&extra_param=" + btoa(JSON.stringify(custom))
      }
      if (clientParams.get('share_code') && clientParams.get('referral_id')) {
        var ipnValue = [{
          type: 'callback_to_wgp',
          value: 'report_referral',
          referral_id: Number(clientParams.get('referral_id')),
          referral_code: clientParams.get('share_code')
        }]
        extraObj.platform_params = JSON.stringify(ipnValue)
      }
      if (custom_params) {
        extraObj.custom_params = custom_params
      }
      if (Object.keys(extraObj).length && this.href.indexOf("&extra=") === -1) {
        params += "&extra=" + btoa(JSON.stringify(extraObj))
      }
      did && this.href.indexOf("&did=") === -1
        ? (params += "&distinct_id=" + did)
        : ""
      uid && this.href.indexOf("&uid=") === -1 ? (params += "&uid=" + uid) : ""
      shopping_id && this.href.indexOf("&shopping_id=") === -1 ? (params += "&shopping_id=" + shopping_id) : ""
      target.href = this.href = this.href + params
      params &&
        $(target).siblings(".paypal-smart-button").attr("buy-url", this.href)

      var hrefParams = getQueryParams(this.href)
      var sku_id =
        hrefParams.sku_id || hrefParams.pid + "-" + hrefParams.license_id
      var is_addition = hrefParams.additional_sku && !hrefParams.recommend_type
      var parents =
        ($(target).parents(".col").length && $(target).parents(".col")) ||
        ($(target).parents(".buy-col").length &&
          $(target).parents(".buy-col")) ||
        ($(target).parents("td.align-top").length &&
          $(target).parents("td.align-top")) ||
        ($(".buy-item.active").length && $(".buy-item.active")) ||
        ($(target).parents(".buy-container").length &&
          $(target).parents(".buy-container"))
      var plan_name =
        (parents &&
          (parents.find("h4:visible").length
            ? parents.find("h4:visible").eq(0).text()
            : parents.find(".font-size-huge").length
            ? parents.find(".font-size-huge").eq(0).text()
            : "")) ||
        ""
      if ($(target).parents(".table-header").length) {
        var index = $(target)
          .parents("tr")
          .find("td:visible")
          .index($(target).parents("td"))
        var nth = $(target).parents(".table-header").find("tr").length - 2
        nth > 0 &&
          (plan_name =
            ($(target)
              .parents(".table-header")
              .find("tr:nth-child(" + nth + ") td:visible")
              .eq(index)
              .find("h4:visible").length &&
              $(target)
                .parents(".table-header")
                .find("tr:nth-child(" + nth + ") td")
                .eq(index)
                .find("h4:visible")
                .get(0).innerText) ||
            "")
      }
      if ($(target).parents(".buy-wrapper").length) {
        plan_name = $(target).parents(".buy-wrapper").parent().find("h6").text()
      }
      if ($(target).parents("#cont-plan").length) {
        plan_name = $(target)
          .parents("#cont-plan")
          .find("p.font-size-huge")
          .text()
      }
      if ($(target).parents(".col-sm-4").siblings(".col-sm-5").length) {
        plan_name = $(target)
          .parents(".col-sm-4")
          .siblings(".col-sm-5")
          .find(".font-size-super")
          .text()
      }
      if ($(target).parents("#buy-list").length) {
        plan_name = $(target).parents("#buy-list").find("h4").text()
      }
      var ab_testing = hrefParams.url_ab_testing || ""
      var button_name =
        this.href.indexOf("&flush=paypal") > -1 ? "btn_Paypal" : "btn_BuyNow"
      var payId = $(target).attr("buy-key")
      payIdMap[payId] && (button_name = payIdMap[payId])
      var area_name = $(target).parents(".table-header").length
        ? "feature_compare"
        : "plan_compare"
      var engaged_coupon
      if ($(".retrieve-count-container").is(":visible")) {
        engaged_coupon =
          "real_time_" + (10 - parseFloat($(".retrieve-discount").text()) / 10)
      }
      sensorsClick({
        click_type: "web_buypage_buy_click",
        plan_sku_id: sku_id,
        plan_name: plan_name.trim(),
        has_selected_additional_plan: is_addition ? 1 : 0,
        button_name: button_name,
        button_name_text:
          button_name === "btn_Paypal" ? "Paypal" : target.innerText.trim(),
        ab_testing: ab_testing,
        area_name: area_name,
        engaged_coupon: engaged_coupon,
        status: 0
      })
    }
  })
  // 资源勾选
  $('[id^="customCheck"]').on("change", function () {
    if (
      $(this).parents(".buy-col").length === 0 &&
      $(this).parents(".table-responsive").length === 0 &&
      $(this).parents(".col").length === 0
    )
      return
    var sku_id = ""
    if ($(this).parents(".buy-col").length || $(this).parents(".col").length) {
      sku_id = getQueryParams(
        $(this).parents(".col").find("a.buy-link:visible").attr("href")
      ).sku_id
    } else {
      $(this)
        .parents(".table-responsive")
        .find('a[href^="https://store.wondershare"]:visible')
        .each(function () {
          sku_id += getQueryParams(this.href).sku_id + ","
        })
    }
    if (this.checked) {
      sensorsClick({
        button_name: "btn_select_additional_plan",
        plan_name: $(this).parents(".buy-col").find("h4:visible").text().trim(),
        plan_sku_id: sku_id || "",
        has_selected_additional_plan: 1,
        click_type: "web_buypage_button_click"
      })
    } else {
      sensorsClick({
        button_name: "btn_unselect_additional_plan",
        plan_name: $(this).parents(".buy-col").find("h4:visible").text().trim(),
        plan_sku_id: sku_id || "",
        has_selected_additional_plan: 0,
        click_type: "web_buypage_button_click"
      })
    }
  })
  $('.content-box input[type="checkbox"]').on("change", function () {
    var sku_id = ""
    $(this)
      .parents(".content-box")
      .find('a[href^="https://store.wondershare"]:visible')
      .each(function () {
        sku_id += getQueryParams(this.href).sku_id + ","
      })
    if (this.checked) {
      sensorsClick({
        button_name: "btn_select_additional_plan",
        plan_name: $(this).parents(".content-box").find("h3").get(0),
        plan_sku_id: sku_id || "",
        has_selected_additional_plan: 1,
        click_type: "web_buypage_button_click"
      })
    } else {
      sensorsClick({
        button_name: "btn_unselect_additional_plan",
        plan_name: $(this).parents(".content-box").find("h3").get(0),
        plan_sku_id: sku_id || "",
        has_selected_additional_plan: 0,
        click_type: "web_buypage_button_click"
      })
    }
  })
  // 购买类型切换
  $(".nav-border a, .nav-tabs-border a").click(function () {
    var originalHref = $(this).attr('href');
    if (originalHref && !originalHref.startsWith('#')) {
      sensorsClick({
        button_name: "btn_switch_plan_group",
        button_name_text: getPlanName(this.href),
        click_type: "web_buypage_button_click"
      })
    }
  })
  $("#menu-list a").click(function () {
    sensorsClick({
      button_name: "btn_switch_plan_group",
      button_name_text: getPlanName(this.href),
      click_type: "web_buypage_button_click"
    })
  })
  // 币种切换
  $(".currency-list > div").click(function () {
    sensorsClick({
      button_name: "btn_currency",
      button_name_text:
        $(this).find("span").text().trim() ||
        $(this).text().trim().split(" ")[1],
      click_type: "web_buypage_button_click"
    })
  })
  // 操作系统切换
  $(".sys-list > div, .buy-switch-sys").click(function () {
    sensorsClick({
      button_name: "btn_switch_system",
      button_name_text: this.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })
  var sysDom =
    ($(".container > h1").siblings("div").find("a").length &&
      $(".container > h1").siblings("div").find("a")) ||
    $(".container > h1").siblings("a.text-action")
  sysDom.click(function () {
    sensorsClick({
      button_name: "btn_switch_system",
      button_name_text: this.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })
  // 切换平台
  $(".platform-tab span").click(function () {
    sensorsClick({
      button_name: "btn_switch_platform",
      button_name_text: this.innerText.split("\n")[0].trim(),
      click_type: "web_buypage_button_click"
    })
    !isPlatformShow &&
      setTimeout(function () {
        exposeCardContent()
      }, 100)
    isPlatformShow = true
  })
  // 切换plan
  $("select#teamPlan, select#switch-plan").on("change", function () {
    sensorsClick({
      button_name: "btn_switch_plan",
      button_name_text: $(this).find("option:selected").text().trim(),
      click_type: "web_buypage_button_click"
    })
  })
  $(".select-list").click(function (event) {
    sensorsClick({
      button_name: "btn_switch_plan",
      button_name_text: event.target.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })
  $(".time-select").click(function () {
    var button_name_text = ""
    if ($(this).find(".switch-block").hasClass("open-switch")) {
      button_name_text = $(this).prev().text()
    } else {
      button_name_text = $(this).next().text()
    }
    sensorsClick({
      button_name: "btn_switch_plan",
      button_name_text: button_name_text,
      click_type: "web_buypage_button_click"
    })
  })
  var isTabPerpet = false
  var isTabClick = false
  $(".baseTab > div").click(function () {
    !isTabPerpet &&
      setTimeout(function () {
        exposeCardContent()
      }, 100)
    isTabPerpet = true
    isTabClick = !isTabClick
  })
  $('#nav-tab .nav-item:not(:first-child) a[href^="#"]').one('shown.bs.tab', function() {
    exposeCardContent(); // 内容已经完全显示
  });
  // 选择数量
  $("select#teamUser").on("change", function () {
    sensorsClick({
      button_name: "btn_switch_quantity",
      button_name_text: $(this).find("option:selected").text().trim(),
      click_type: "web_buypage_button_click"
    })
  })
  $('select[name="pc_name"]').on("change", function () {
    sensorsClick({
      button_name: "btn_switch_quantity",
      button_name_text: $(this).find("option:selected").text().trim(),
      click_type: "web_buypage_button_click"
    })
  })
  // 提交表单
  $('form[action^="https://go.pardot.com"]').on("submit", function () {
    sensorsClick({
      button_name: "btn_ContactSales",
      button_name_text: $(this).find("button").text().trim(),
      click_type: "web_buypage_button_click"
    })
  })
  // documentcloud点击
  $(
    ".buy-col .mt-n2 .dashed-border-bottom, .col .mt-n2 .text-decoration-underline"
  ).click(function () {
    if (this.href.indexOf("/document-cloud") === -1) return
    sensorsClick({
      button_name: "btn_pdfelement_cloud_storage",
      button_name_text: this.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })
  // 环球音乐切换
  $(".pro-card .toggle-box").on("click", function () {
    var btnName = ""
    if ($(this).attr("data-platform") == "use") {
      btnName = "btn_switch_universalcommercial_off"
    } else {
      btnName = "btn_switch_universalcommercial_on"
    }
    sensorsClick({
      button_name: btnName,
      button_name_text: this.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })
  // pdf aitoken点击
  $(".pdf-aitoken").click(function () {
    sensorsClick({
      button_name: "btn_AiPurchase",
      button_name_text: this.innerText.trim(),
      click_type: "web_buypage_button_click"
    })
  })

  $('.toggle-name ~ .toggle-box').one('click', function () {
    exposeCardContent();
  });

  window.addEventListener("message", function (event) {
    if (
      (event.data &&
        Object.prototype.toString.call(event.data) === "[object Object]" &&
        event.data["ws-paypal-smart-button"] === "create" &&
        event.data.btn) ||
      event.data["ws-apple-pay"] === "click"
    ) {
      var target =
        event.data["ws-paypal-smart-button"] === "create"
          ? $(event.data.btn)
          : $(".apple-pay-button").eq(event.data.index)
      var href =
        event.data["ws-paypal-smart-button"] === "create"
          ? target.attr("buy-url")
          : target.attr("buy-url")
      if (href) {
        var hrefParams = getQueryParams(href)
        var sku_id =
          hrefParams.sku_id || hrefParams.pid + "-" + hrefParams.license_id
        var is_addition =
          hrefParams.additional_sku && !hrefParams.recommend_type
        var parents =
          (target.parents(".col").length && target.parents(".col")) ||
          (target.parents(".buy-col").length && target.parents(".buy-col")) ||
          (target.parents("td.align-top").length &&
            target.parents("td.align-top"))
        var plan_name =
          (parents &&
            (parents.find("h4:visible").length
              ? parents.find("h4:visible").eq(0).text()
              : parents.find(".font-size-huge").length
              ? parents.find(".font-size-huge").eq(0).text()
              : "")) ||
          ""
        var ab_testing = hrefParams.url_ab_testing || ""
        var area_name = target.parents(".table-header").length
          ? "feature_compare"
          : "plan_compare"
        var engaged_coupon
        if ($(".retrieve-count-container").is(":visible")) {
          engaged_coupon =
            "real_time_" +
            (10 - parseFloat($(".retrieve-discount").text()) / 10)
        }
        if (target.parents(".buy-wrapper").length) {
          plan_name = target.parents(".buy-wrapper").parent().find("h6").text()
        }
        var button_name =
          event.data["ws-paypal-smart-button"] === "create"
            ? "btn_Paypal"
            : "btn_ApplePay"
        var button_name_text =
          event.data["ws-paypal-smart-button"] === "create"
            ? "Paypal"
            : "ApplePay"
        sensorsClick({
          click_type: "web_buypage_buy_click",
          plan_sku_id: sku_id,
          plan_name: plan_name.trim(),
          plan_group_id: plan_group_id,
          has_selected_additional_plan: is_addition ? 1 : 0,
          button_name: button_name,
          button_name_text: button_name_text,
          ab_testing: ab_testing,
          area_name: area_name,
          engaged_coupon: engaged_coupon
        })
      }
    }
  })

  function getPlanName(className) {
    var type = ""
    if (className.indexOf("business") > -1 || className.indexOf("team") > -1) {
      type = "Team&Business"
    } else if (
      className.indexOf("education") > -1 ||
      className.indexOf("-edu") > -1
    ) {
      type = "Education"
    } else if (className.indexOf("bundles") > -1) {
      type = "Bundles"
    } else if (className.indexOf("effect") > -1) {
      type = "Effect"
    } else {
      type = "Individuals"
    }
    return type
  }

  // 1、折扣弹窗曝光 5、折扣倒计时曝光
  $(document).ready(function () {
    // 购买页实时挽回折扣弹窗
    // 2、弹窗点击获取折扣
    $(".retrieve-dialog .get-retrieve").click(function () {
      sensorsClick({
        event_type: "click_on_get",
        click_type: "web_buypage_realtime_coupon",
        recording_time: new Date().getTime()
      })
    })

    // 3、弹窗点击关闭
    $(".retrieve-dialog .retrieve-close").click(function () {
      sensorsClick({
        event_type: "click_on_close",
        click_type: "web_buypage_realtime_coupon",
        recording_time: new Date().getTime()
      })
    })

    // 4、页面点击获取折扣-是指文档里面的【点击了一键加回的按钮领取折扣】
    $(".retrieve-get-container .get-discount").click(function () {
      sensorsClick({
        event_type: "click_on_getback",
        click_type: "web_buypage_realtime_coupon",
        recording_time: new Date().getTime()
      })
    })

    //  1、折扣弹窗曝光
    // 监听 .retrieve-dialog 的 display 变化
    observeDisplayChange(".retrieve-dialog", function () {
      console.log("监听到 .retrieve-dialog 弹窗打开了")
      sensorsClick({
        event_type: "coupon_expose",
        click_type: "web_buypage_realtime_coupon",
        recording_time: new Date().getTime()
      })
    })
    // 5、折扣倒计时曝光
    // 监听 .retrieve-count-container 的 display 变化
    observeDisplayChange(".retrieve-count-container", function () {
      console.log("监听到 .retrieve-count-container 显示了")
      sensorsClick({
        event_type: "coupon_countdown_expose",
        click_type: "web_buypage_realtime_coupon",
        recording_time: new Date().getTime()
      })
    })

    // 本地化切换弹窗
    observeDisplayChange("#dc_lc_m_pop", function () {
      // 获取 currency 信息
      var defaultCurrency = document.querySelector(".dc_lc_m_default_currency")
        ? document.querySelector(".dc_lc_m_default_currency").textContent
        : ""
      var localCurrency = document.querySelector(".dc_lc_m_local_currency")
        ? document.querySelector(".dc_lc_m_local_currency").textContent
        : ""

      console.log("监听到 #dc_lc_m_pop(本地化切换弹窗) 显示了")
      sensorsClick({
        event_type: "expose",
        default_currency: defaultCurrency,
        local_currency: localCurrency,
        click_type: "web_buypage_currency_notice",
        recording_time: new Date().getTime()
      })
      // 监听 #dc_lc_m_switch 的点击事件
      document
        .getElementById("dc_lc_m_switch")
        .addEventListener("click", function () {
          console.log("点击了 #dc_lc_m_switch")
          sensorsClick({
            event_type: "select_local",
            default_currency: defaultCurrency,
            local_currency: localCurrency,
            selected_currency: localCurrency,
            click_type: "web_buypage_currency_notice",
            recording_time: new Date().getTime()
          })
        })

      // 监听 #dc_lc_m_default 的点击事件
      document
        .getElementById("dc_lc_m_default")
        .addEventListener("click", function () {
          console.log("点击了 #dc_lc_m_default")
          sensorsClick({
            event_type: "select_default",
            click_type: "web_buypage_currency_notice",
            default_currency: defaultCurrency,
            local_currency: localCurrency,
            selected_currency: defaultCurrency,
            recording_time: new Date().getTime()
          })
        })

      // 监听关闭按钮的点击事件
      var isCloseButtonClicked = false
      document
        .querySelector("#dc_lc_m_pop .close")
        .addEventListener("click", function () {
          console.log("点击了关闭按钮")
          isCloseButtonClicked = true
          sensorsClick({
            event_type: "click_on_close",
            click_type: "web_buypage_currency_notice",
            recording_time: new Date().getTime(),
            default_currency: defaultCurrency,
            local_currency: localCurrency
          })
        })
      // 监听点击空白处关闭事件
      $("#dc_lc_m_pop").on("hidden.bs.modal", function () {
        if (!isCloseButtonClicked) {
          console.log("点击空白处关闭")
          sensorsClick({
            event_type: "click_on_close",
            click_type: "web_buypage_currency_notice",
            recording_time: new Date().getTime(),
            default_currency: defaultCurrency,
            local_currency: localCurrency
          })
        }
        // 重置标志位
        isCloseButtonClicked = false
      })
    })

    var isIndivil = false
    var observer // 用于保存观察器的引用
    if ($(".indivil-content.price-content .buy-item").length) {
      document
        .querySelector("a.paypal-smart-button")
        .addEventListener("click", function () {
          isIndivil = true
          assetsBoxShow()
        })
      document
        .querySelector("a.buy-btn")
        .addEventListener("click", function () {
          isIndivil = false
          assetsBoxShow()
        })
    } else {
      assetsBoxShow()
      assetsNewBoxShow()
    }

    var titleText =
      $("#jump-box")
        .find(".font-size-large")
        .text()
        .trim()
        .replace(/\n\s+/g, " ") || $(".assets-box h5").first().text()
    function assetsBoxShow() {
      // 每次调用时重新初始化观察器
      if (observer) {
        observer.disconnect() // 停止之前的观察器
      }

      // 资源捆绑弹窗监听
      observer = observeDisplayChange(".assets-box", function () {
        console.log("监听到 .assets-box 显示了")
        // 弹窗曝光
        if ($(".assets-box").hasClass("assets-dialog")) {
          sensorsClick({
            event_type: "popup_expose",
            click_type: "web_buypage_additional_plan_popup",
            trigger_button: isIndivil ? "btn_Paypal" : "btn_BuyNow",
            include_activity: titleText,
            recording_time: new Date().getTime()
          })
        }

        // 监听 .assets-thanks 的点击事件
        const assetsThanks = document.querySelector(".assets-thanks")
        if (!assetsThanks.hasAttribute("data-listener-added")) {
          assetsThanks.addEventListener("click", function () {
            handleAssetsThanksClick(isIndivil)
          })
          assetsThanks.setAttribute("data-listener-added", "true")
        }

        // 监听 .assets-buy 的点击事件
        const assetsBuy = document.querySelector(".assets-buy")
        if (!assetsBuy.hasAttribute("data-listener-added")) {
          assetsBuy.addEventListener("click", function () {
            handleAssetsBuyClick(isIndivil)
          })
          assetsBuy.setAttribute("data-listener-added", "true")
        }

        // 监听关闭按钮的点击事件
        const assetsClose = document.querySelector(".assets-close")
        if (!assetsClose.hasAttribute("data-listener-added")) {
          assetsClose.addEventListener("click", function () {
            handleAssetsCloseClick(isIndivil)
          })
          assetsClose.setAttribute("data-listener-added", "true")
        }
      })
    }
    // 改版资源二次弹窗
    function assetsNewBoxShow() {
      // 每次调用时重新初始化观察器
      if (observer) {
        observer.disconnect() // 停止之前的观察器
      }

      // 资源捆绑弹窗监听
      observer = observeDisplayChange("#jump-box", function () {
        console.log("监听到 #jump-box 显示了")
        // 弹窗曝光
        sensorsClick({
          event_type: "popup_expose",
          click_type: "web_buypage_additional_plan_popup",
          trigger_button: isIndivil ? "btn_Paypal" : "btn_BuyNow",
          include_activity: titleText,
          recording_time: new Date().getTime()
        })

        // 监听 .jump-thanks 的点击事件
        const assetsThanks = document.querySelector(".jump-thanks")
        if (!assetsThanks.hasAttribute("data-listener-added")) {
          assetsThanks.addEventListener("click", function () {
            handleAssetsThanksClick(isIndivil)
          })
          assetsThanks.setAttribute("data-listener-added", "true")
        }

        // 监听 .jump-buy 的点击事件
        const assetsBuy = document.querySelector(".jump-buy")
        if (!assetsBuy.hasAttribute("data-listener-added")) {
          assetsBuy.addEventListener("click", function () {
            handleAssetsBuyClick(isIndivil)
          })
          assetsBuy.setAttribute("data-listener-added", "true")
        }

        // 监听关闭按钮的点击事件
        const assetsClose = $("#jump-box").find(".close").get(0)
        if (!assetsClose.hasAttribute("data-listener-added")) {
          assetsClose.addEventListener("click", function () {
            handleAssetsCloseClick(isIndivil)
          })
          assetsClose.setAttribute("data-listener-added", "true")
        }
      })
    }

    // 定义事件处理函数
    function handleAssetsThanksClick(isIndivil) {
      console.log("点击了 .assets-thanks")
      sensorsClick({
        event_type: "click_on_no",
        click_type: "web_buypage_additional_plan_popup",
        trigger_button: isIndivil ? "btn_Paypal" : "btn_BuyNow",
        include_activity: titleText,
        recording_time: new Date().getTime()
      })
    }

    function handleAssetsBuyClick(isIndivil) {
      console.log("点击了 .assets-buy")
      sensorsClick({
        event_type: "click_on_add",
        click_type: "web_buypage_additional_plan_popup",
        trigger_button: isIndivil ? "btn_Paypal" : "btn_BuyNow",
        include_activity: titleText,
        recording_time: new Date().getTime()
      })
    }

    function handleAssetsCloseClick(isIndivil) {
      console.log("点击了 .assets-close")
      sensorsClick({
        event_type: "click_on_close",
        click_type: "web_buypage_additional_plan_popup",
        trigger_button: isIndivil ? "btn_Paypal" : "btn_BuyNow",
        include_activity: titleText,
        recording_time: new Date().getTime()
      })
    }

    // 如果有其他需要监听的元素。。。
    // observeDisplayChange('.another-element', function() {
    //   console.log("监听到 .another-element 弹窗打开了")
    // })
  })

  function observeDisplayChange(selector, callback, isHiddenCheck = false) {
    // 选择需要观察变动的节点
    var targetNode = document.querySelector(selector)
    if (!targetNode) {
      console.warn(`Element with selector "${selector}" not found.`)
      return
    }
    // 配置观察选项
    var config = {
      attributes: true,
      attributeFilter: ["style", "class"],
      childList: false,
      subtree: false
    }

    // 当观察到变动时执行的回调函数
    var mutationCallback = function (mutationsList, observer) {
      for (var mutation of mutationsList) {
        if (
          mutation.type === "attributes" &&
          (mutation.attributeName === "style" ||
            mutation.attributeName === "class")
        ) {
          var display = $(mutation.target).css("display")
          console.log(`Display style changed to: ${display}`) // 添加调试信息
          // 根据 isHiddenCheck 判断是显示还是隐藏
          if (isHiddenCheck) {
            if (display === "none") {
              callback() // 如果是隐藏，调用回调
            }
          } else {
            if (display !== "none") {
              callback() // 如果是显示，调用回调
            }
          }
        }
      }
    }

    // 创建一个观察器实例并传入回调函数
    var observer = new MutationObserver(mutationCallback)
    // 以上述配置开始观察目标节点
    observer.observe(targetNode, config)

    // 初始检查一次元素的显示状态
    var initialDisplay = $(targetNode).css("display")
    console.log(`Initial display style: ${initialDisplay}`) // 添加调试信息
    if (isHiddenCheck) {
      if (initialDisplay === "none") {
        callback() // 如果初始状态是隐藏，调用回调
      }
    } else {
      if (initialDisplay !== "none") {
        callback() // 如果初始状态是显示，调用回调
      }
    }
  }

  var pageShownAt = new Date().getTime()
  function stayDurationMs() {
    var start = pageShownAt
    try {
      if (
        window.performance &&
        performance.timing &&
        performance.timing.navigationStart
      ) {
        start = performance.timing.navigationStart
      }
    } catch (error) {}
    var duration = new Date().getTime() - start
    return duration > 0 ? duration : 0
  }
  function reportPageLeave(leaveType) {
    sensorsClick({
      leave_type: leaveType,
      click_type: "web_buypage_leave",
      recording_time: stayDurationMs()
    })
  }
  // 一次跳转离开只保留一个 leave_type。
  // 刷新和关闭都记 page_close；外链跳出记 page_jump_out 后，
  // 不再让随后的 visibilitychange / beforeunload 追加 page_change 或 page_close。
  function reduceBuypageLeave(state, event) {
    var next = {
      jumpedOut: state.jumpedOut,
      unloading: state.unloading,
      reloading: state.reloading
    }
    if (event === "reload") {
      next.reloading = true
      return { state: next, leaveType: null }
    }
    if (event === "visible") {
      next.jumpedOut = false
      next.reloading = false
      return { state: next, leaveType: null }
    }
    if (event === "jump") {
      if (next.jumpedOut || next.unloading) {
        return { state: next, leaveType: null }
      }
      next.jumpedOut = true
      return { state: next, leaveType: "page_jump_out" }
    }
    if (event === "hidden") {
      if (next.unloading || next.reloading || next.jumpedOut) {
        return { state: next, leaveType: null }
      }
      return { state: next, leaveType: "page_change" }
    }
    if (event === "beforeunload") {
      next.unloading = true
      if (next.jumpedOut) {
        return { state: next, leaveType: null }
      }
      return { state: next, leaveType: "page_close" }
    }
    return { state: next, leaveType: null }
  }
  function isTrackableLeaveHref(href) {
    return (
      !!href &&
      href !== "#" &&
      href !== "javascript:void(0)" &&
      href !== "javascript:;"
    )
  }
  function linkNavigatesAway(anchor, baseHref) {
    var href = anchor.getAttribute ? anchor.getAttribute("href") : ""
    if (!href || /^(mailto:|tel:|sms:)/i.test(href)) return false
    if (anchor.target === "_blank") return true
    if (href.charAt(0) === "#") return false
    var base = baseHref
    if (!base) {
      try {
        base = window.location.href
      } catch (error) {
        return true
      }
    }
    try {
      var url = new URL(href, base)
      var current = new URL(base)
      if (
        url.origin === current.origin &&
        url.pathname === current.pathname &&
        url.search === current.search
      ) {
        return false
      }
    } catch (error) {
      return false
    }
    return true
  }

  // 用户离开页面监听、页面内容曝光监听
  $(document).ready(function () {
    let idleTime = 0
    const idleLimit = 60 // 1分钟
    let intervalId
    var leaveState = { jumpedOut: false, unloading: false, reloading: false }
    function applyLeave(event) {
      var result = reduceBuypageLeave(leaveState, event)
      leaveState = result.state
      if (result.leaveType) reportPageLeave(result.leaveType)
      return result.leaveType
    }
    // 跳转或刷新标记后页面仍停留在原地时，解开锁定，避免误伤后续的切标签上报
    function releaseLeaveLockIfStillHere() {
      setTimeout(function () {
        if (!leaveState.unloading && !document.hidden) {
          leaveState = reduceBuypageLeave(leaveState, "visible").state
        }
      }, 1000)
    }
    function trackJumpOut(anchor) {
      var href = anchor.getAttribute("href")
      if (!isTrackableLeaveHref(href)) return
      console.log("Detected link click: " + href)
      if (linkNavigatesAway(anchor)) {
        applyLeave("jump")
        releaseLeaveLockIfStillHere()
      } else {
        reportPageLeave("page_jump_out")
      }
    }
    // 重置计时器
    function resetTimer() {
      idleTime = 0
      if (!intervalId) {
        startInterval()
      }
    }
    // 计时器到期时执行的操作
    function onIdle() {
      reportPageLeave("page_noengage")
      stopListening()
    }
    // 每秒检查一次计时器
    function startInterval() {
      stopInterval() // 确保之前的计时器被清除
      intervalId = setInterval(function () {
        idleTime++
        if (idleTime >= idleLimit) {
          onIdle()
        }
      }, 1000)
    }
    // 停止计时器
    function stopInterval() {
      clearInterval(intervalId)
      intervalId = null
    }
    // 开始监听用户操作事件
    function startListening() {
      $(document).on("mousemove keydown wheel touchstart", handleUserActivity)
      startInterval()
    }
    // 停止监听用户操作事件
    function stopListening() {
      $(document).off("mousemove keydown wheel touchstart", handleUserActivity)
      stopInterval()
    }
    // 处理用户活动
    function handleUserActivity() {
      resetTimer()
      // 重新绑定事件监听器
      $(document).off("mousemove keydown wheel touchstart", handleUserActivity)
      $(document).on("mousemove keydown wheel touchstart", resetTimer)
    }
    // 处理页面可见性变化
    function handleVisibilityChange() {
      if (document.hidden) {
        var leaveType = applyLeave("hidden")
        if (leaveType) {
          console.log("用户切换到其他页面或最小化页面")
        }
        stopListening()
      } else {
        applyLeave("visible")
        resetTimer()
        stopListening()
        startListening()
      }
    }
    // 处理页面关闭或刷新。刷新与关闭都上报 page_close。
    function handleBeforeUnload() {
      applyLeave("beforeunload")
      console.log("页面关闭或刷新")
    }
    function markReload() {
      applyLeave("reload")
      releaseLeaveLockIfStillHere()
    }
    // 监听页面可见性变化
    document.addEventListener("visibilitychange", handleVisibilityChange)
    // 监听页面关闭或刷新
    window.addEventListener("beforeunload", handleBeforeUnload)
    if (window.navigation && window.navigation.addEventListener) {
      window.navigation.addEventListener("navigate", function (event) {
        if (event.navigationType === "reload") markReload()
      })
    }
    window.addEventListener("keydown", function (event) {
      var key = event.key
      if (
        key === "F5" ||
        ((event.ctrlKey || event.metaKey) && (key === "r" || key === "R"))
      ) {
        markReload()
      }
    })
    // 监听所有 <a> 标签的点击事件
    document.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        if (anchor.closest(".effect-unneed")) {
          var isAssets = false
          observeDisplayChange(".assets-box", function () {
            isAssets = true
            // 不上报
            console.log("监听到 捆绑弹窗了")
          })

          setTimeout(function () {
            if (!isAssets) trackJumpOut(anchor)
          }, 100)
        } else {
          // 不是点effect-unneed的a标签，都上报
          trackJumpOut(anchor)
        }
      })
    })
    // 还需要加上第三方支付的，如果需要可以加载window.addEventListener("message"那里对应的paypal和apple里面

    // 初始化监听
    startListening()

    // 监听页面内容模块曝光
    const sections = [
      { selector: "header", message: "top_manu：头部菜单区域" },
      {
        selector: ".buy-container",
        message: "plan_compare：首屏不同SKU套餐的对比区域；",
        multiple: true
      },
      {
        selector: ".table-responsive",
        message: "plan_compare：首屏不同SKU套餐的对比区域；"
      },
      {
        selector: "#cont-plan",
        message: "plan_compare：首屏不同SKU套餐的对比区域；"
      },
      {
        selector: "#buy-list",
        message: "plan_compare：首屏不同SKU套餐的对比区域；"
      },
      {
        selector: "#vue-container",
        message: "plan_compare：首屏不同SKU套餐的对比区域；"
      },
      {
        selector: ".indivil-content",
        message: "plan_compare：首屏不同SKU套餐的对比区域；"
      },
      {
        selector: ".table-container",
        message: "feature_compare：权益对比区域",
        multiple: true
      },
      {
        selector: ".rights-container",
        message: "feature_compare：权益对比区域"
      },
      { selector: "#comparison", message: "feature_compare：权益对比区域" },
      { selector: ".credit-avail", message: "feature_compare：权益对比区域" },
      {
        selector: ".resources-container",
        message: "feature_introduce：特性介绍区域"
      },
      {
        selector: "#resoure-wrapper",
        message: "feature_introduce：特性介绍区域"
      },
      { selector: '[id^="ask"]', message: "FAQ_area：FAQ区域" },
      { selector: "#faq", message: "FAQ_area：FAQ区域" },
      { selector: ".usage-rule", message: "FAQ_area：FAQ区域" },
      { selector: "footer", message: "buttom_area：底部块文件区域" }
    ]

    const options = {
      root: null,
      rootMargin: "0px",
      threshold: [0.1, 0.25, 0.5, 0.75, 1.0]
    }

    const observedMessages = new Set() // 用于跟踪已曝光的消息

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const section = sections.find((sec) =>
            entry.target.matches(sec.selector)
          )
          if (section && !observedMessages.has(section.message)) {
            console.log(section.message)
            sensorsClick({
              area_name: section.message,
              click_type: "web_buypage_area_view",
              recording_time: new Date().getTime()
            })
            observedMessages.add(section.message) // 标记为已曝光
            observer.unobserve(entry.target) // 停止观察
          }
        }
      })
    }, options)

    sections.forEach((section) => {
      if (observedMessages.has(section.message)) {
        return // 如果该消息已曝光，跳过
      }

      if (section.multiple) {
        const elements = document.querySelectorAll(section.selector)
        elements.forEach((element) => {
          observer.observe(element)
        })
      } else {
        const element = document.querySelector(section.selector)
        if (element) {
          observer.observe(element)
        }
      }
    })
  })

  // 处理排序问题
  function getVisualOrderedBuyCols(buyCols) {
    if (buyCols.length === 0) return $();
    
    var elementsArray = buyCols.toArray();
    
    // 获取每个元素对应的 buy-col 容器
    function getBuyColContainer(element) {
      if ($(element).hasClass('buy-col')) {
        return element;
      }
      var buyColParent = $(element).closest('.buy-col')[0];
      return buyColParent || element;
    }
    
    // 找到最近的分组容器（row 或 container）
  function findGroupContainer(buyCol) {
    var current = buyCol;
    
    while (current && current !== document.body) {
      // 检查当前元素是否包含 row 或 container 类名
      if (current.classList.contains('row') || 
          current.classList.contains('container') ||
          current.classList.contains('container-fluid') ||
          current.classList.contains('price-container') ||
          current.classList.contains('buy-wrapper') ||
          current.classList.contains('table-responsive')) {
        return current;
      }
      current = current.parentNode;
    }
    
    // 如果没找到合适的容器，返回直接父元素
    return buyCol.parentNode;
  }
  
  // 按分组容器分组
  var parentGroups = {};
  
  elementsArray.forEach(function(element) {
    var buyCol = getBuyColContainer(element);
    var groupContainer = findGroupContainer(buyCol);
    
    // 使用容器的唯一标识作为key
    var parentKey = generateParentKey(groupContainer);
    
    if (!parentGroups[parentKey]) {
      parentGroups[parentKey] = {
        parent: groupContainer,
        elements: [],
        rect: groupContainer.getBoundingClientRect()
      };
    }
    
    parentGroups[parentKey].elements.push(element);
  });
    
    function generateParentKey(parent) {
      // 使用父元素在其父节点中的索引和类名来生成唯一key
      var index = Array.prototype.indexOf.call(parent.parentNode.children, parent);
      return parent.tagName + '_' + index + '_' + (parent.className || 'no-class');
    }
    
    var groups = Object.values(parentGroups);
    
    console.log('检测到', groups.length, '个卡片区域');
    
    if (groups.length === 1) {
      // 情况1：只有一个卡片区域（如：只有主套餐区域）
      console.log('单一卡片区域，按正常规则排序');
      
      elementsArray.sort(function(a, b) {
        return sortWithinGroup(a, b);
      });
      
    } else {
      // 情况2：多个卡片区域（如：主套餐区域 + 子产品区域）
      console.log('多个卡片区域，按区域位置排序');
      
      // 按父容器的Y轴位置排序（上面的区域优先）
      groups.sort(function(groupA, groupB) {
        return groupA.rect.top - groupB.rect.top;
      });
      
      var sortedElements = [];
      
      groups.forEach(function(group, groupIndex) {
        console.log('处理第', groupIndex + 1, '个区域（', group.parent.className, '），包含', group.elements.length, '个元素');
        
        // 对每个区域内的元素进行排序
        group.elements.sort(function(a, b) {
          return sortWithinGroup(a, b);
        });
        
        sortedElements = sortedElements.concat(group.elements);
      });
      
      elementsArray = sortedElements;
    }
    
    // 区域内排序函数
    function sortWithinGroup(a, b) {
      var rectA = a.getBoundingClientRect();
      var rectB = b.getBoundingClientRect();
       
      // 直接按实际位置排序
      if (Math.abs(rectA.top - rectB.top) > 5) {
        return rectA.top - rectB.top;
      }
      
      return rectA.left - rectB.left;
    }
    return $(elementsArray);
  }

  // 曝光新页面每个卡片的内容
  function exposeCardContent() {
    var platformTab = $(".platform-tab:visible")
    var plan_second_group_id = ""
    // 如果找到了 .platform-tab
    if (platformTab.length) {
      // 查找 .active 子节点的 innerText
      plan_second_group_id = platformTab.find(".active").text()
    }
    // $('.price-container .buy-col') 常规页面
    // $('.buy-container:visible') effects页面
    // 内嵌
    var buyCols = $(".price-container .buy-col:visible, .part-store .buy-col:visible").length
      ? $(".price-container .buy-col:visible, .part-store .buy-col:visible")
      : $(".buy-container:visible").length
      ? $(".buy-container:visible")
      : $(".sku-license:visible").length
      ? $(".sku-license:visible")
      : $(".indivil-content.price-content .buy-item")
    buyCols = getVisualOrderedBuyCols(buyCols)
    var plan_num = 1
    var expose_id = generateExposeId() // 生成唯一曝光ID
    buyCols.each(function (index, buyCol) {
      if (
        $(buyCol).hasClass("buy-container") &&
        $(buyCol).get(0).nodeName === "TABLE"
      ) {
        return
      }
      if (($(this).is('.yearBox, .perpetBox') && $(this).find('.buy-col').length > 0) || $(this).find('.buy-col').length > 0) {
        return
      }
      // 1. 获取第一个h4标签的innerText
      var plan_name = $(buyCol).find("h4:visible, .content-box h3, .plan-name").first().text().trim()
      // 2. 获取展示的顺序，顺序加上plan_name
      var plan_index = plan_num++
      // 3. 获取.most-popular的内容
      var plan_highlight_text =
        $(buyCol).find(".most-popular:visible").text().trim() ||
        $(buyCol).find(".best-value-title:visible").text().trim() ||
        $(buyCol).find(".discount-tag:visible").text().trim()

      // 4、获取plan_sku_id
      var hrefParams =
        $(buyCol).find("a.buy-link:visible") &&
        $(buyCol).find("a.buy-link:visible").attr("href")
          ? getQueryParams($(buyCol).find("a.buy-link:visible").attr("href"))
          : null
      if (!hrefParams && $(buyCol).find(".btn.btn-action").length) {
        hrefParams = getQueryParams(
          $(buyCol).find(".btn.btn-action").attr("href")
        )
      }
      if (!hrefParams || Object.keys(hrefParams).length === 0) {
        plan_num--
        return
      }
      var plan_sku_id, plan_additional_sku_id, ab_testing, is_addition
      if (hrefParams) {
        plan_sku_id =
          hrefParams.sku_id || hrefParams.pid + "-" + hrefParams.license_id
        plan_additional_sku_id = hrefParams.additional_sku
          ? hrefParams.additional_sku
          : ""
        ab_testing = hrefParams.url_ab_testing || ""
        is_addition = hrefParams.additional_sku && !hrefParams.recommend_type
      }
      // 5、获取初始价格
      var priceArea = $(buyCol).find('.price-area:visible, .price-item:visible, .buy-select-container:visible, .display-4:visible, .buy-license').first();
      
      var priceContent
      var del_price = ""
      if (priceArea.length) {
        priceContent = $(priceArea)
          .find(".price:visible")
          .not(".del-price, del")
          .clone() // 克隆元素以便修改

        // // 如果是月显示价格
        // if ($(priceArea).find('.month-price:visible').length) {
        //   priceContent = $(priceArea).find('.month-price:visible').clone()
        // }

        // 移除 del 标签
        priceContent.find("del").remove()
        if (plan_group_id === "Creative Assets" || priceContent.first().hasClass('month-price')) {
          priceContent = priceContent.last()
        } else {
          priceContent = priceContent.first()
        }

        if (priceContent.length === 0) {
          priceContent = priceArea.clone()
        }
        
      }
      if (priceArea.length) {
        del_price = $(priceArea).find(".del-price:visible").length
          ? $(priceArea)
              .find(".del-price:visible")
              .text()
              .match(/\d+([,.]\d+)?/g) &&
            $(priceArea)
              .find(".del-price:visible")
              .text()
              .match(/\d+([,.]\d+)?/g)[0]
              .trim()
          : $(priceArea).find("del:visible").length
          ? $(priceArea)
              .find("del:visible")
              .text()
              .match(/\d+([,.]\d+)?/g) &&
            $(priceArea)
              .find("del:visible")
              .text()
              .match(/\d+([,.]\d+)?/g)[0]
              .trim()
          : ""
        del_price = parseAmount(del_price)
      }
      var clonePriceContent = priceContent && priceContent.clone()
      clonePriceContent && clonePriceContent.find('.hide').remove()
      var plan_price = clonePriceContent
        ? clonePriceContent
            .text()
            .split("/")[0]
            .replace(/\s+/g, "")
            .replace(/\//g, "")
            .trim()
        : ""
      var plan_price_pure = parseAmount(plan_price.replace(/[^0-9.,]/g, ""))
      if (!plan_price_pure) {
        plan_price_pure = parseAmount(clonePriceContent.text().replace(/[^0-9.,]/g, ""))
      }

      var currencySymbol =
        priceContent &&
        priceContent.find(".symbol").length &&
        priceContent.find(".symbol").text()
          ? priceContent.find(".symbol").text().split("/")[0].trim()
          : plan_price.replace(/[\d\s,\.]+/g, "").trim()
          ? plan_price
              .replace(/[\d\s,\.]+/g, "")
              .split("/")[0]
              .trim()
          : $(priceArea).find(".period:visible").length
          ? $(priceArea).find(".period:visible").text().split("/")[0].trim()
          : $(priceArea).find(".symbol:visible").text().trim()
      if (!currencySymbol) {
        currencySymbol = priceArea.find(".currency_symbol:visible").text().trim()
      }
      currencySymbol = currencySymbolMap[currencySymbol]
        ? currencySymbolMap[currencySymbol]
        : currencySymbol
      // 5、获取
      var plan_additional_sku_name
      var $pluginSku = $(this).find(".plugin-sku")
      // 检查是否找到 plugin-sku
      if ($pluginSku.length) {
        var $checkLabel = $pluginSku.find(".check-label:visible").length
          ? $pluginSku.find(".check-label:visible")
          : $pluginSku.prev().find(".check-label:visible").length
          ? $pluginSku.prev().find(".check-label:visible")
          : []
        if ($checkLabel.length) {
          plan_additional_sku_name = $checkLabel
            .next()
            .text()
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line)
            .join(" ")
        }
        if ($pluginSku.length >= 2 && !plan_additional_sku_name) {
          plan_additional_sku_name = $pluginSku
            .find(".check-label")
            .siblings('[href="#resoure-wrapper"]')
            .text()
        }
        if (
          $pluginSku.hasClass("check-box-control-us") &&
          !plan_additional_sku_name
        ) {
          plan_additional_sku_name = $pluginSku
            .find(".check-label")
            .siblings('[href="#resoure-wrapper"]')
            .text()
        }
        if (
          !plan_additional_sku_name &&
          $pluginSku.find(".checkbox-label").length
        ) {
          plan_additional_sku_name = $pluginSku
            .find(".checkbox-label")
            .text()
            .trim()
        }
      } else if ($(this).find(".custom-control-label").length) {
        plan_additional_sku_name = $(this)
          .find(".custom-control-label .check-label")
          .text()
          .trim()
      }
      // 如果是内嵌购买页，获取捆绑sku
      if (
        $(".indivil-content.price-content .buy-item").length &&
        !plan_sku_id
      ) {
        // $('.buy-item.active')
        const indivilHrefParams = getQueryParams(
          $(".buy-btn-box").find("a.buy-btn:visible").attr("href")
        )
        if (indivilHrefParams && $(buyCol).hasClass("active")) {
          plan_sku_id =
            indivilHrefParams.sku_id ||
            indivilHrefParams.pid + "-" + indivilHrefParams.license_id
          // plan_additional_sku_id = indivilHrefParams.additional_sku ? indivilHrefParams.additional_sku : '';
          ab_testing = indivilHrefParams.url_ab_testing || ""
        }
      }
      if (window.buyModule && !plan_price_pure) {
        return
      }

      var is_tab = $(buyCol).find('.baseTab').is(':visible') ? 1 : 0

      // 新页面
      sensorsClick({
        click_type: "web_buypage_plan_expose",
        expose_id: expose_id,
        page_expose_id: page_expose_id,
        plan_group_id: plan_group_id,
        plan_second_group_id: plan_second_group_id,
        plan_name: plan_name,
        plan_index: plan_index,
        plan_sku_id: plan_sku_id,
        plan_initial_price: plan_price_pure,
        has_selected_additional_plan: is_addition ? 1 : 0,
        plan_recommend_price: del_price,
        plan_price_currency: currencySymbol,
        plan_highlight_text: plan_highlight_text,
        plan_additional_sku_name: plan_additional_sku_id
          ? plan_additional_sku_name
          : "",
        plan_additional_sku_id: plan_additional_sku_id,
        ab_testing: ab_testing,
        is_tab: is_tab,
        is_tab_price: is_tab && isTabClick ? 1 : 0
      })
    })
  }
  function init() {
    if (
      plan_group_id !== "Individuals" &&
      plan_group_id !== "Creative Assets" &&
      plan_group_id !== "Integral"
    )
      return
    if (
      ($(".new-buy-container").length &&
        $(".new-buy-container .buy-col").length) ||
      $(".buy-container").length ||
      $(".sku-license").length ||
      ($(".price-container").length && $(".price-container .buy-col").length) ||
      $(".indivil-content.price-content .buy-item").length ||
      $(".part-store").length
    ) {
      observeDisplayChange(".save-off-money", function () {
        exposeCardContent()
        console.log("监听到 折扣文案显示了")
      })
      var dataCountryExpose = false
      // 监听 data-country="default" 的元素隐藏
      if ($('[data-country="default"]').length) {
        observeDisplayChange(
          '[data-country="default"]',
          function () {
            dataCountryExpose = true
            exposeCardContent()
            console.log("监听到 data-country='default' 的元素隐藏了")
          },
          true
        )
      } else if ($('[data-country="other"]').length) {
        observeDisplayChange(
          '[data-country="other"]',
          function () {
            dataCountryExpose = true
            exposeCardContent()
            console.log("监听到 data-country='other' 的元素隐藏了")
          },
          true
        )
      }
      var excludeCountries = ['default', 'other'];
      var processedCountries = new Set(); // 用于记录已处理的 data-country 值
      var allDataCountryElements = $('[data-country]').filter(function() {
        var countryValue = $(this).attr('data-country');
        return !excludeCountries.includes(countryValue);
      });
      if (allDataCountryElements.length) {
        allDataCountryElements.each(function() {
          var countryValue = $(this).attr('data-country');
          // 检查该 country 值是否已经处理过
          if (processedCountries.has(countryValue)) {
            return; // 跳过已处理的 country 值
          }
          // 将该 country 值标记为已处理
          processedCountries.add(countryValue);
          // 监听该 country 值的所有元素
          observeDisplayChange(`[data-country="${countryValue}"]`, function () {
            dataCountryExpose = true;
            exposeCardContent();
            console.log(`监听到 data-country='${countryValue}' 的元素显示了`);
          });
        });
      }

      var tarElements = ['tar-mx', 'tar-other', 'tar-alt', 'tar-nor', 'tar-es'];
      tarElements.forEach(function(tarClass) {
        var selector = `[class*="${tarClass}"]`;
        if ($(selector).length) {
          observeDisplayChange(selector, function () {
            dataCountryExpose = true;
            exposeCardContent();
            console.log(`监听到 ${tarClass} 的元素显示了`);
          });
        }
      });

      if (window.buyModule) {
        dataCountryExpose = true
        proxyPriceData()
      }

      $(".retrieve-dialog .get-retrieve").click(function () {
        setTimeout(function () {
          exposeCardContent()
        }, 3000)
      })
      $(".retrieve-get-container .get-discount").click(function () {
        setTimeout(function () {
          exposeCardContent()
        }, 3000)
      })

      let isCheckedReported = false // 标志变量
      // 捆绑字段勾选之后变价，延迟一秒再上报一次
      $(document).on("change", '[id^="customCheck"]', function () {
        if (!isCheckedReported) {
          // 检查标志变量
          isCheckedReported = true // 立即设置标志变量为 true
          setTimeout(function () {
            exposeCardContent()
          }, 1000)
        }
      })
      if (!dataCountryExpose) {
        exposeCardContent()
      }
      // 监听弹窗的显示事件
      $("#dc_lc_m_pop").on("shown.bs.modal", function () {
        // 监听弹窗的关闭事件，包括点击空白处关闭
        //    $('#dc_lc_m_pop').on('hidden.bs.modal', function () {
        //      exposeCardContent();
        //    });
        // 监听弹窗的关闭事件
        $("#dc_lc_m_switch").on("click", function () {
          // 等待弹窗完全关闭后再执行曝光逻辑
          $("#dc_lc_m_pop").on("hidden.bs.modal", function () {
            exposeCardContent()
          })
        })
      })
    } else {
      // 监听 data-country="default" 的元素隐藏
      var dataCountryExpose = false
      if ($('[data-country="default"]').length) {
        observeDisplayChange(
          '[data-country="default"]',
          function () {
            dataCountryExpose = true
            exposeCardContentOld()
            console.log("监听到 data-country='default' 的元素隐藏了")
          },
          true
        )
      } else if ($('[data-country="other"]').length) {
        observeDisplayChange(
          '[data-country="other"]',
          function () {
            dataCountryExpose = true
            exposeCardContentOld()
            console.log("监听到 data-country='other' 的元素隐藏了")
          },
          true
        )
      }

      var excludeCountries = ['default', 'other'];
      var processedCountries = new Set(); // 用于记录已处理的 data-country 值
      var allDataCountryElements = $('[data-country]').filter(function() {
        var countryValue = $(this).attr('data-country');
        return !excludeCountries.includes(countryValue);
      });
      if (allDataCountryElements.length) {
        allDataCountryElements.each(function() {
          var countryValue = $(this).attr('data-country');
          // 检查该 country 值是否已经处理过
          if (processedCountries.has(countryValue)) {
            return; // 跳过已处理的 country 值
          }
          // 将该 country 值标记为已处理
          processedCountries.add(countryValue);
          // 监听该 country 值的所有元素
          observeDisplayChange(`[data-country="${countryValue}"]`, function () {
            dataCountryExpose = true;
            exposeCardContentOld();
            console.log(`监听到 data-country='${countryValue}' 的元素显示了`);
          });
        });
      }

      const checkboxDom = $(".custom-control.custom-checkbox [type=checkbox]")
      // 捆绑字段勾选之后变价，延迟一秒再上报一次
      checkboxDom.on("change", function () {
        setTimeout(function () {
          exposeCardContentOld()
        }, 1000)
      })

      // 旧页面获取挽回上报
      $(".retrieve-dialog .get-retrieve").click(function () {
        setTimeout(function () {
          exposeCardContentOld()
        }, 3000)
      })
      $(".retrieve-get-container .get-discount").click(function () {
        setTimeout(function () {
          exposeCardContentOld()
        }, 3000)
      })
      if (!dataCountryExpose) {
        exposeCardContentOld()
      }

      // 监听弹窗的显示事件
      $("#dc_lc_m_pop").on("shown.bs.modal", function () {
        // 监听弹窗的关闭事件，包括点击空白处关闭
        //    $('#dc_lc_m_pop').on('hidden.bs.modal', function () {
        //      exposeCardContentOld();
        //    });
        // 监听弹窗的关闭事件
        $("#dc_lc_m_switch").on("click", function () {
          // 等待弹窗完全关闭后再执行曝光逻辑
          $("#dc_lc_m_pop").on("hidden.bs.modal", function () {
            exposeCardContentOld()
          })
        })
      })
    }
  }

  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    // 如果 DOM 已经加载完毕，直接执行初始化代码
    init()
  } else {
    // 否则，等待 DOMContentLoaded 事件
    document.addEventListener("DOMContentLoaded", () => {
      console.log("DOMContentLoaded 事件被触发")
      init()
    })
  }

  // 旧页面卡片曝光
  function exposeCardContentOld() {
    var platformTab = $(".platform-tab")
    var plan_second_group_id = ""
    // 如果找到了 .platform-tab
    if (platformTab.length) {
      // 查找 .active 子节点的 innerText
      plan_second_group_id = platformTab.find(".active").text()
      //    plan_second_group_id = platformTab.find('.active').contents().filter(function() {
      //      return this.nodeType === 3;
      //    }).text().trim()
    }
    const plan_additional_sku_name = $(".table-responsive:visible")
      .find("a")
      .text()
      .replace(/\s+/g, " ")
      .trim()
    $(".table-responsive")
      .find('a[href^="https://store.wondershare"]:visible')
      .not(".effect_btn_text")
      .each(function (index) {
        // 1. 获取第一个h4标签的innerText(旧页面没有h4)
        var plan_name = $(this)
          .closest("td")
          .find(".font-size-huge")
          .first()
          .text()
          .trim()
        // 2. 获取展示的顺序，顺序加上plan_name
        var plan_index = index + 1
        // 3. 获取.most-popular的内容
        var plan_highlight_text = $(this).closest("td").find(".price-recommand")
          .length
          ? $(this).closest("td").find(".price-recommand").text().trim()
          : $(this).closest("td").find(".discount-tag1").length
          ? $(this).closest("td").find(".discount-tag1").text().trim()
          : ""
        // 4、获取plan_sku_id
        var hrefParams = getQueryParams(this.href)
        var is_addition =
          hrefParams.additional_sku && !hrefParams.recommend_type
        var plan_sku_id =
          hrefParams.sku_id || hrefParams.pid + "-" + hrefParams.license_id
        var plan_additional_sku_id = hrefParams.additional_sku
          ? hrefParams.additional_sku
          : ""
        var ab_testing = hrefParams.url_ab_testing || ""

        // 5、获取初始价格
        var priceElement = $(this).closest("td").find(".price:visible")
        var price = priceElement
          .contents()
          .filter(function () {
            return this.nodeType === 3 // 只获取文本节点
          })
          .text()
          .trim()
        // 过滤掉'/'
        price = price.replace(/\//g, "").trim()

        var currencySymbol =
          price
            .replace(/[\d\s,\.]+/g, "")
            .split("/")[0]
            .trim() || priceElement.find(".symbol").text().split("/")[0].trim()
        currencySymbol = currencySymbolMap[currencySymbol]
          ? currencySymbolMap[currencySymbol]
          : currencySymbol
        var plan_price_pure = parseAmount(price.replace(/[^0-9.,]/g, ""))
        // 6、划线价
        var del_price = $(this).closest("td").find(".del-price:visible").length
          ? $(this)
              .closest("td")
              .find(".del-price:visible")
              .text()
              .replace(/[^0-9.,]/g, "")
              .trim()
          : $(this).closest("td").find("del:visible").length
          ? $(this)
              .closest("td")
              .find("del:visible")
              .text()
              .replace(/[^0-9.,]/g, "")
              .trim()
          : ""
        del_price = parseAmount(del_price)
        // 旧页面
        sensorsClick({
          click_type: "web_buypage_plan_expose",
          plan_group_id: plan_group_id,
          plan_second_group_id: plan_second_group_id,
          plan_name: plan_name,
          plan_index: plan_index,
          plan_sku_id: plan_sku_id,
          has_selected_additional_plan: is_addition ? 1 : 0,
          plan_initial_price: plan_price_pure,
          plan_recommend_price: del_price,
          plan_price_currency: currencySymbol,
          plan_highlight_text: plan_highlight_text,
          plan_additional_sku_name: plan_additional_sku_id
            ? plan_additional_sku_name
            : "",
          plan_additional_sku_id: plan_additional_sku_id,
          ab_testing: ab_testing
        })
      })
    // hipdf旧页面
    if ($(".content-sec-col").length) {
      $(".content-sec-col").each(function (index) {
        var plan_name = $(this).find(".col-top-title").text().trim()
        // 2. 获取展示的顺序，顺序加上plan_name
        var plan_index = index + 1
        // 3. 获取.most-popular的内容
        var plan_highlight_text = $(this).find(".most-popular").text().trim()
        // 4、获取plan_sku_id
        var href = $(this).find(".switch-block").hasClass("open-switch")
          ? $(this).find("#plusAnnuallyUrl").val()
          : $(this).find("#plusMonthlyUrl").val()
        var hrefParams = href ? getQueryParams(href) : {}
        var is_addition =
          hrefParams.additional_sku && !hrefParams.recommend_type
        var plan_sku_id =
          hrefParams.sku_id || hrefParams.pid + "-" + hrefParams.license_id
        var plan_additional_sku_id = hrefParams.additional_sku
          ? hrefParams.additional_sku
          : ""
        var ab_testing = hrefParams.url_ab_testing || ""

        // 5、获取初始价格
        var priceElement = $(this).find(".col-top-price")
        var price = priceElement
          .contents()
          .filter(function () {
            return this.nodeName === "SPAN"
          })
          .text()
          .trim()
        // 过滤掉'/'
        price = price.replace(/\//g, "").trim()

        var currencySymbol = priceElement
          .text()
          .replace(/[\d\s,\.]+/g, "")
          .split("/")[0]
          .trim()
        currencySymbol = currencySymbolMap[currencySymbol]
          ? currencySymbolMap[currencySymbol]
          : currencySymbol
        var plan_price_pure = parseAmount(price.replace(/[^0-9.,]/g, ""))
        // 6、划线价
        var del_price = $(this)
          .find(".col-top-virtual-price span:visible")
          .text()
          .replace(/[^0-9.,]/g, "")
          .trim()
        del_price = parseAmount(del_price)
        // 旧页面
        sensorsClick({
          click_type: "web_buypage_plan_expose",
          plan_group_id: plan_group_id,
          plan_second_group_id: plan_second_group_id,
          plan_name: plan_name,
          plan_index: plan_index,
          plan_sku_id: plan_sku_id,
          has_selected_additional_plan: is_addition ? 1 : 0,
          plan_initial_price: plan_price_pure,
          plan_recommend_price: del_price,
          plan_price_currency: currencySymbol,
          plan_highlight_text: plan_highlight_text,
          plan_additional_sku_name: plan_additional_sku_id
            ? plan_additional_sku_name
            : "",
          plan_additional_sku_id: plan_additional_sku_id,
          ab_testing: ab_testing
        })
      })
    }
  }
  function parseAmount(amountStr) {
    if (!amountStr) return
    // 移除空格
    amountStr = amountStr.trim()
    // 检查是否为空字符串
    if (amountStr === "") {
      return null // 返回 null
    }
    // 移除货币符号（如果有）
    amountStr = amountStr.replace(/[^0-9.,]/g, "").trim()
    // 处理千位分隔符和小数点
    // 假设小数点是 '.'，千位分隔符是 ','
    if (amountStr.includes(",")) {
      // 如果有逗号，判断最后一个逗号的位置
      const lastCommaIndex = amountStr.lastIndexOf(",")
      const afterLastComma = amountStr.substring(lastCommaIndex + 1)
      // 如果最后一个逗号后面有一到两位数字，说明它可能是小数点
      if (afterLastComma.match(/^\d{1,2}$/)) {
        // 将最后一个逗号替换为点
        amountStr =
          amountStr.substring(0, lastCommaIndex) + "." + afterLastComma
        // 移除其他逗号
        amountStr = amountStr.replace(/,/g, "")
      } else {
        // 否则，移除所有逗号
        amountStr = amountStr.replace(/,/g, "")
      }
    }
    // 转换为数字
    const amount = parseFloat(amountStr)
    // 检查转换是否成功
    if (isNaN(amount)) {
      throw new Error("Invalid amount format")
    }
    return amount
  }

  function proxyPriceData() {
    if (buyModule.nowPriceCountry.length > 1) {
      buyModule.$watch("current_country", function (newVal, oldVal) {
        console.log("watch current_country", newVal, oldVal)
        if (newVal !== oldVal) {
          buyModule.$nextTick(() => {
            exposeCardContent()
          })
        }
      })
      if (buyModule.current_country !== buyModule.default_country) {
        exposeCardContent()
      }
    } else {
      exposeCardContent()
    }
  }

  // 联系销售弹窗（#sales-inquiry，入口 .js-contact-sales）：曝光 / 提交成功
  $(function () {
    var salesDialog = document.getElementById("sales-inquiry")
    if (!salesDialog) return
    var salesEntry = ""
    function contactSalesTrack(clickType) {
      sensorsClick({
        click_type: clickType,
        shopping_id: shopping_id,
        type: "web_client_info",
        buy_type: buy_type,
        buy_source: buy_source,
        sales_entry: salesEntry
      })
    }
    // 捕获阶段记录入口，保证早于页面打开弹窗的冒泡监听
    document.addEventListener(
      "click",
      function (event) {
        var trigger =
          event.target.closest && event.target.closest(".js-contact-sales")
        if (!trigger) return
        salesEntry = trigger.closest(".buy-reco")
          ? "recommender"
          : trigger.closest(".price-container")
          ? "plan_card"
          : "header"
      },
      true
    )
    new MutationObserver(function () {
      if (!salesDialog.hidden) contactSalesTrack("web_contact_sales_view")
    }).observe(salesDialog, { attributes: true, attributeFilter: ["hidden"] })
    // #sales-submit 在必填项未通过校验或请求中时处于 disabled，此时不会触发 submit
    var salesForm = document.getElementById("sales-inquiry-form")
    salesForm &&
      salesForm.addEventListener("submit", function () {
        contactSalesTrack("web_contact_sales_submit")
      })
  })

  window.cart_sensors = {
    sensorsClick: sensorsClick
  }
})()