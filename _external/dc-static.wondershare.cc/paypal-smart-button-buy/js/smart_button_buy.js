;(function () {
  var supportCurrencyList = [
    "USD",
    "AUD",
    "BRL",
    "CAD",
    "CHF",
    "CZK",
    "DKK",
    "EUR",
    "GBP",
    "HKD",
    "ILS",
    "JPY",
    "MXN",
    "NOK",
    "NZD",
    "RUB",
    "SEK",
    "SGD",
    "TWD",
    "HUF",
    "PHP",
    "PLN",
    "THB"
  ]
  var baseUrlAppIdMap = {} // Buy椤甸潰瀵瑰簲api璇锋眰鍦板潃鍓嶇紑閮ㄥ垎+appId map
  var isContractMap = {} // 鏄惁绛剧害
  var userLoginInfo = null // 鐢ㄦ埛鐧诲綍鎬佷俊鎭�

  var isIframe = ""
  var clientId = ""
  var order_id = ""
  var baseRequestUrl = ""

  var appId = ""
  var webSite = ""
  var ip = ""
  var country = ""

  var buyPageUrl = ""
  var currency = "USD"
  var createOrderFallbackCurrency = ""

  var orderProducts = "" // 鑾峰彇澶氳处鍙蜂骇鍝佸弬鏁�
  var accountId = "" // 澶氳处鍙穒d

  var loadPayPalJSSdkError = false

  var deviceId = ""
  var pageSessionId = ""
  var riskifiedBeaconSid = ""
  var riskifiedBeaconLoaded = {}

  var srcPrefixMock = sessionStorage.getItem("_paypal_src_prefix_mock_")

  var targetWindow = window.parent // 璐拱椤靛疄鏃舵尳鍥為€氫俊

  var exStorecashDomain = ["drfone.wondershare.com", "recoverit.wondershare.com", "mobiletrans.wondershare.com", "repairit.wondershare.com"]
  var storecashPage = [
    'https://www.edrawsoft.com/pricing-edrawmind.html',
    'https://www.edrawsoft.com/ad/pricing-edrawmind.html',
    'https://edrawmind.wondershare.com/thankyou/install-edrawmind.html',
    'https://edrawmind.wondershare.com/store/individuals.html',
    'https://www.edrawsoft.com/ad/pricing-edrawmax.html',
    'https://www.edrawmax.com/pricing-new/',
    'https://www.edrawsoft.com/pricing-edrawmax.html',
    'https://edrawmax.wondershare.com/store/individuals.html',
    'https://www.edrawsoft.com/store.html',
    'https://www.edrawsoft.com/pricing-edrawproject.html',
    'https://www.edrawsoft.com/pricing-edrawinfographic.html',
    'https://www.edrawsoft.com/pricing-orgcharting.html',
    'https://pdf.wondershare.com/store/windows-individuals.html',
    'https://pdf.wondershare.com/store/mac-individuals.html',
    'https://www.media.io/pricing.html',
    'https://anieraser.media.io/pricing-online.html',
    'https://www.media.io/pricing/video-enhancer.html',
    'https://vocalremover.media.io/pricing.html',
    'https://vocalremover.media.io/pricing.html',
    'https://noisereducer.media.io/pricing.html',
    'https://convert.media.io/pricing.html',
    'https://imgupscaler.media.io/pricing.html',
    'https://www.media.io/bgremover/pricing.html',
    'https://convert.media.io/pricing.html',
    'https://filmora.wondershare.com/shop/buy/buy-video-editor-na.html',
    'https://filmora.wondershare.com/shop/buy/buy-mac-video-editor-na.html',
    'https://filmora.wondershare.com/shop/buy/buy-video-editor.html',
    'https://filmora.wondershare.com/shop/buy/buy-mac-video-editor.html'
  ]

  /**
   * 閲嶅啓console.log鏂规硶
   * 閫氳繃璁剧疆isLog鏉ユ帶鍒舵槸鍚﹁緭鍑烘棩蹇�
   * 瀵逛簬object, array寮曠敤绫诲瀷宸茶繘琛屾繁鎷疯礉锛岀‘淇濇墦鍗板嚭鐨勫€兼槸鎵ц鏃剁殑鍊�
   * 閲嶅啓鍚庡湪鏁翠釜绋嬪簭鐨勭敓鍛藉懆鏈熼兘鏈夋晥锛屽湪绋嬪簭鐨勬墍鏈夊湴鏂归兘鍙互璋冪敤
   * 鍙湪绋嬪簭鐨勭涓€琛屽氨璋冪敤锛岀‘淇濆悗缁殑console.log鏀瑰啓鍚庣殑
   * console.trace()涓烘墦鍗扮▼搴忚皟鐢ㄧ殑鍫嗘爤锛屽洜涓烘敼鍐欏悗鎵撳嵃鐨勫€兼槸鍦ㄦ敼鍐欏悗鐨勫爢鏍堜腑
   * 濡傛灉瑙夊緱澶暱鍙缃甶sLogStack = false
   */
  log = (function (logFunc, isLogStack = false) {
    return function () {
      // console寮€鍏�
      if (
        getParameter(window.location.href, "lyb_test_console_switch") !== "1"
      ) {
        return
      }
      try {
        var arr = []
        arr.push(...arguments)
        arr.forEach((item, index) => {
          if (
            Object.prototype.toString.call(item) === "[object Object]" ||
            Object.prototype.toString.call(item) === "[object Array]"
          ) {
            arr[index] = JSON.parse(JSON.stringify(item))
          }
        })
        logFunc.call(console, ...arr)
        isLogStack ? console.trace() : null // 鏄惁鎵撳嵃鍫嗘爤
      } catch (e) {
        console.error(`a log error: ${e}`)
      }
    }
  })(console.log)

  /**
   * @description 鍒ゆ柇鏄惁涓篿e娴忚鍣�
   * @returns {Boolean}
   */
  function isIE() {
    var userAgent = navigator.userAgent // 鍙栧緱娴忚鍣ㄧ殑userAgent瀛楃涓�
    var isIE =
      userAgent.indexOf("compatible") > -1 && userAgent.indexOf("MSIE") > -1 // 鍒ゆ柇鏄惁IE<11娴忚鍣�
    var isIE11 =
      userAgent.indexOf("Trident") > -1 && userAgent.indexOf("rv:11.0") > -1
    return isIE || isIE11
  }

  /**
   * @description 鏍规嵁璐拱閾炬帴鑾峰彇瀵瑰簲key
   * @param {*} rBuyUrl
   * @return {*}
   */
  function getCurrentBuyUrlKey(rBuyUrl) {
    if (rBuyUrl) {
      buyUrl = rBuyUrl
    }
    var pid = getParameter(buyUrl, "pid") || ""
    var license_id = getParameter(buyUrl, "license_id") || ""
    var sku_id = getParameter(buyUrl, "sku_id") || ""
    var sub_lid = getParameter(buyUrl, "sub_lid") || ""
    var coupon_id = getParameter(buyUrl, "coupon_id") || ""
    var activity_id = getParameter(buyUrl, "activity_id") || ""
    var currency = getParameter(buyUrl, "currency") || ""
    var language = getParameter(buyUrl, "language") || ""
    var ver = getParameter(buyUrl, "ver") || ""
    var verify = getParameter(buyUrl, "verify") || ""
    var additional_sku = getParameter(buyUrl, "additional_sku") || ""
    var quick_batch = getParameter(buyUrl, "quick_batch") || ""
    var feature_list = getParameter(buyUrl, "feature_list") || ""
    var feature_qty = getParameter(buyUrl, "feature_qty") || ""
    var res =
      pid +
      "_" +
      license_id +
      "_" +
      sku_id +
      "_" +
      sub_lid +
      "_" +
      coupon_id +
      "_" +
      activity_id +
      "_" +
      currency +
      "_" +
      language +
      "_" +
      ver +
      "_" +
      verify +
      "_" +
      additional_sku +
      "_" +
      quick_batch +
      "_" +
      feature_list +
      "_" +
      feature_qty
    return res
  }

  /**
   * @description 鏍规嵁key鑾峰彇url鍙傛暟鍊�
   * @param {String} url
   * @param {String} key
   * @returns
   */
  function getParameter(url, key) {
    var matchArr = url.match(new RegExp("[?&]" + key + "=([^&]*)(&?)", "i"))
    return matchArr && matchArr[1] ? matchArr[1] : null
  }

  // 钂欑増閬僵
  function loadPayPalShade() {
    $("body").prepend(
      "<div id='paypal-shade' style='width: 100%; height: 100%; display: none; position: fixed; left: 0; top: 0; z-index: 999; background: rgba(0, 0, 0, .4);'></div>"
    )
  }

  // 鏄剧ず钂欑増閬僵
  function showPayPalShade() {
    log("[SMT] showPayPalShade", $("#paypal-shade")[0])
    if (!$("#paypal-shade")[0]) {
      $("body").append(
        "<div id='paypal-shade' style='width: 100%; height: 100%; position: fixed; left: 0; top: 0; z-index: 999; background: rgba(0, 0, 0, .4);'></div>"
      )
    } else {
      $("#paypal-shade").show()
    }
  }

  // 闅愯棌钂欑増閬僵
  function hidePayPalShade() {
    log("[SMT] hidePayPalShade", $("#paypal-shade")[0])
    if ($("#paypal-shade")[0]) {
      setTimeout(function () {
        $("#paypal-shade").hide()
      }, 1000)
    }
  }

  /**
   * @description 搴忓垪鍖杍son鏁版嵁
   * @param {*} jsonData
   * @return {*}
   */
  function getJsonStringifyData(jsonData) {
    return JSON.stringify(jsonData)
  }

  /**
   * @description 閲嶅畾鍚憉rl鍙傛暟澶勭悊
   * @param {*} redirect_url
   * @param {*} redirect_params
   * @return {*}
   */
  function handleRedirectUrlParams(redirect_url, redirect_params) {
    if (redirect_url) {
      /**
       * 闇€瑕佹ā鎷焒orm琛ㄥ崟鎻愪氦鐨勫弬鏁�
       * 瑙ｅ喅redirect_url甯uery鍙傛暟鏃讹紝get鏂瑰紡鎻愪氦琛ㄥ崟璇ラ儴鍒嗗弬鏁颁細琚拷鐣ョ殑闂
       * 瑙ｅ喅鏂规锛氬皢璇ラ儴鍒嗗弬鏁颁笌redirect_params鍙傛暟鍚堝苟鍏edirect_params
       */
      if (redirect_url.includes("?")) {
        var params = redirect_url.split("?")[1]
        var pArr = params.split("&")
        var pJson = {}
        for (var p = 0; p < pArr.length; p++) {
          var item = pArr[p]
          var arr = item.split("=")
          var key = arr[0]
          var value = arr[1]
          pJson[key] = value
        }
        redirect_params = Object.assign({}, redirect_params, pJson)
      }
      if (Object.keys(redirect_params).length > 0) {
        if (redirect_url.indexOf("?") === -1) {
          redirect_url += "?"
        }
        for (var key in redirect_params) {
          redirect_url += key + "=" + redirect_params[key] + "&"
        }
      }
      var lens = redirect_url.length
      if (redirect_url.substring(lens - 1) === "&") {
        redirect_url = redirect_url.substring(0, redirect_url.length - 1)
      }
      if (isIframe) {
        if (redirect_url.indexOf("?") === -1) {
          redirect_url += "?embeding=1"
        } else {
          redirect_url += "&embeding=1"
        }
      }
    }
    return redirect_url
  }

  // 鍙栭粯璁ょ殑鍔犺喘閾炬帴 鐢ㄦ潵鑾峰彇clientid
  function getBuyUrl() {
    var buyurl = ""
    var domPSB = document.querySelectorAll(".paypal-smart-button")
    log("[SMT] domPSB", domPSB)
    domPSB.forEach(function (item) {
      log(item.getAttribute("buy-url"))
      if (item.getAttribute("buy-url")) {
        buyurl = item.getAttribute("buy-url")
        return
      }
    })
    return buyurl
  }

  // 灏嗚喘涔伴摼鎺ヤ腑鐨刴ethod鏇挎崲鎴恎etAppId
  function transBuyurl(url) {
    var method = getParameter(url, "method")
    var newUrl = ""
    log("[SMT] method", method)
    if (method) {
      var methodKeyVal = "method=" + method
      newUrl = url.replace(methodKeyVal, "method=getAppId")
    } else {
      var isPureUrl = url.indexOf("?") === -1
      if (isPureUrl) {
        url += "?method=getAppId"
      } else {
        url += "&method=getAppId"
      }
      newUrl = url
    }
    return newUrl
  }

  /**
   * @description 鏄惁闈炵┖鍊�
   * @param {*} input
   * @return {*}
   */
  function isNonEmptyValue(value) {
    var res = false
    if (value !== undefined && value !== null) {
      res = true
    }
    return res
  }

  function getBuyPageUrl() {
    var href = window.location.href
    return href.split("?")[0]
  }

  /**
   *
   * @description 鍓嶇鏍规嵁name鑾峰彇Cookie鍊�
   * @param {*} name
   * @return {*}
   */
  function getCookie(name) {
    var v = document.cookie.match("(^|;) ?" + name + "=([^;]*)(;|$)")
    return v ? decodeURIComponent(v[2]) : null
  }

  function genUuid() {
    var c = window.crypto || window.msCrypto
    if (c && typeof c.randomUUID === "function") {
      return c.randomUUID()
    }
    var bytes = new Uint8Array(16)
    if (c && c.getRandomValues) {
      c.getRandomValues(bytes)
    } else {
      for (var i = 0; i < 16; i++) {
        bytes[i] = Math.floor(Math.random() * 256)
      }
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    var hex = []
    for (var j = 0; j < 16; j++) {
      hex.push((bytes[j] + 0x100).toString(16).substr(1))
    }
    return (
      hex.slice(0, 4).join("") +
      "-" +
      hex.slice(4, 6).join("") +
      "-" +
      hex.slice(6, 8).join("") +
      "-" +
      hex.slice(8, 10).join("") +
      "-" +
      hex.slice(10, 16).join("")
    )
  }

  // 持久化设备ID：localStorage 与一方 cookie 双写，任一存在即复用
  function getOrCreateDeviceId() {
    var storageKey = "___ws_pst_device_id___"
    var cookieKey = "ws_pst_device_id"
    var uuidReg = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    var id = ""
    try {
      id = localStorage.getItem(storageKey) || ""
    } catch (_) {}
    if (!uuidReg.test(id)) {
      id = getCookie(cookieKey) || ""
    }
    if (!uuidReg.test(id)) {
      id = genUuid()
    }
    try {
      localStorage.setItem(storageKey, id)
    } catch (_) {}
    try {
      document.cookie =
        cookieKey +
        "=" +
        encodeURIComponent(id) +
        "; path=/; max-age=31536000; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "")
    } catch (_) {}
    return id
  }

  // shop 固定；sid 为本次访问的 pageSessionId 加时间戳
  function loadRiskifiedBeacon(sid) {
    if (!sid || riskifiedBeaconLoaded[sid]) {
      return
    }
    try {
      riskifiedBeaconLoaded[sid] = true
      var s = document.createElement("script")
      s.type = "text/javascript"
      s.async = true
      s.src =
        "https://beacon.riskified.com?shop=www.wondershare.com&sid=" +
        encodeURIComponent(sid)
      s.onerror = function () {}
      var x = document.getElementsByTagName("script")[0]
      x.parentNode.insertBefore(s, x)
    } catch (e) {
      console.error("[SMT] load riskified beacon error", e)
    }
  }

  function getCurrentScript() {
    var script = null,
      scripts
    /**
     * firefox鏀寔currentScript灞炴€�
     * 鍦ㄨ杩囩▼涓紝濡傛灉script娌℃湁async灞炴€э紝闇€瑕佸姞async灞炴€�
     */
    if (document.currentScript) {
      script = document.currentScript
    } else {
      // IE娴忚鍣ㄨ幏鍙栧綋鍓峴cript鍏煎
      scripts = document.getElementsByTagName("script")
      if (scripts && scripts.length > 0) {
        for (var si = 0; si < scripts.length; si++) {
          var s = scripts[si]
          var r = s.hasAttribute ? s.src : s.getAttribute("src")
          if (r.indexOf("smart_button_buy.js") > -1) {
            script = s
            break
          }
        }
      }
    }
    return script
  }

  // 鑾峰彇鐢ㄦ埛ip
  function fetchIp() {
    log("[SMT] fetchIp")
    var fetchIpPromise = new Promise(function (resolve, reject) {
      $.ajax({
        url: "https://i.wondershare.com/api/v1/geoip/country",
        type: "get",
        success: function (result) {
          log("[SMT] fetchIp", result) // 杩斿洖瀛楃涓�
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("[SMT] request fetchIp Error:" + errorThrown)
          reject()
        }
      })
    })
    return fetchIpPromise
  }

  /**
   * @description 鑾峰彇ip鍥藉甯佺
   * @param {*} params
   * @return {*}
   */
  function getIpCountryCurrency(params) {
    log("[SMT] getIpCountryCurrency")
    var getIpCountryCurrencyPromise = new Promise(function (resolve, reject) {
      $.ajax({
        url: baseRequestUrl + "/api/v1/get_client_info",
        type: "post",
        contentType: "application/json",
        dataType: "json",
        data: getJsonStringifyData(params),
        success: function (result) {
          log("[SMT] getIpCountryCurrency result", result)
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error(
            "[SMT] request getIpCountryCurrency Error:" + errorThrown
          )
          reject(errorThrown)
        }
      })
    })
    return getIpCountryCurrencyPromise
  }

  /**
   * @description step 1 鏍规嵁璐拱閾炬帴鑾峰彇app_id
   * @param {*} buyUrl
   * @returns {Promise}
   */
  function getAppIdByBuyUrl(buyUrl) {
    log("[SMT] getAppIdByBuyUrl")
    var appIdPromise = new Promise(function (resolve) {
      $.ajax({
        url: buyUrl,
        type: "get",
        success: function (result) {
          log("[SMT] getAppIdByBuyUrl", result) // 杩斿洖瀛楃涓�
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("[SMT] request getAppIdByBuyUrl Error:" + errorThrown)
        }
      })
    })
    return appIdPromise
  }

  /**
   * @description step 2 鑾峰彇client_id
   * @returns {Promise}
   */
  function getConfig() {
    log("[SMT] getConfig")
    var configPromise = new Promise(function (resolve, reject) {
      log("[SMT] start to request getConfig api")
      $.ajax({
        url: baseRequestUrl + "/sdk/Bootstrap/api_sdk.php",
        type: "post",
        headers: {
          operation: "get_app_config"
        },
        data: getJsonStringifyData({
          operation: "get_app_config"
        }),
        contentType: "application/json",
        dataType: "json",
        success: function (result) {
          log("[SMT] getConfig result", result)
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("[SMT] request getConfig Error:" + errorThrown)
          reject(errorThrown)
        }
      })
    })
    return configPromise
  }

  /**
   * @description 鏍规嵁sku/pid license_id鑾峰彇鏄惁绛剧害
   * @param {*} buyUrl
   * @returns {Promise}
   */
  function getIsContractByBuyUrl(buyUrl) {
    log("[SMT] getAppIdByBuyUrl")
    var order_products = []
    var sku_id = getParameter(buyUrl, "sku_id")
    var additional_sku = getParameter(buyUrl, "additional_sku")
    var pid = getParameter(buyUrl, "pid")
    var license_id = getParameter(buyUrl, "license_id")
    var sub_lid = getParameter(buyUrl, "sub_lid")
    var is_combine = getParameter(buyUrl, "is_combine")
    var data = {
      operation: "is_support_renewal"
    }
    var pid_license_id_obj = {}
    if (isNonEmptyValue(sku_id)) {
      var obj = {
        sku_id: sku_id
      }
      // 40缁勫悎 https://store.edrawsoft.com/index.php?submod=checkout&method=sku_combine&is_combine=1&sku_id=102000000110&currency=USD&language=English&verify=315BFF80267853853A086898910B72B7
      if (isNonEmptyValue(is_combine) && is_combine === "1") {
        obj.is_combine = is_combine
      }
      order_products.push(obj)
    }
    // 50缁勫悎鍦烘櫙锛歛dditional_sku=20089,200106
    if (isNonEmptyValue(additional_sku)) {
      var sku_id_arr = additional_sku.split(",")
      for (var s = 0; s < sku_id_arr.length; s++) {
        var sku = sku_id_arr[s]
        order_products.push({
          sku_id: sku
        })
      }
    }
    if (isNonEmptyValue(pid)) {
      pid_license_id_obj.product_id = pid
    }
    if (isNonEmptyValue(license_id)) {
      pid_license_id_obj.license_id = license_id
    }
    if (isNonEmptyValue(sub_lid)) {
      pid_license_id_obj.sub_lid = sub_lid
    }
    order_products.push(pid_license_id_obj)
    data.order_products = order_products
    orderProducts = order_products
    var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl)
    var promise = new Promise(function (resolve) {
      $.ajax({
        url:
          baseUrlAppIdMap[currentBuyUrlKey].baseUrl + "/sdk/Bootstrap/Sdk.php",
        type: "post",
        headers: {
          operation: "is_support_renewal"
        },
        data: data,
        "Content-Type": "application/x-www-form-urlencoded",
        success: function (result) {
          log("[SMT] getIsContractByBuyUrl", result) // 杩斿洖瀛楃涓�
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("[SMT] request getIsContractByBuyUrl:" + errorThrown)
        }
      })
    })
    return promise
  }

  function getAffilate() {
    let Affilate_Cookies = getCookie("Affilate_Cookies")
    Affilate_Cookies = decodeURIComponent(Affilate_Cookies)
    let Affilate_Cookies_arr = []
    if (Affilate_Cookies != undefined) {
      Affilate_Cookies_arr = Affilate_Cookies.split("&")
    }
    let Affilate_Cookies_obj = {}
    let affilate = ""
    Affilate_Cookies_arr.forEach((item) => {
      Affilate_Cookies_obj[item.split("=")[0]] = item.split("=")[1]
    })
    if (Affilate_Cookies_obj["affilate"]) {
      affilate = Affilate_Cookies_obj["affilate"]
    }
    return affilate
  }
  /**
   * @description 鍔犺喘 鑾峰彇璁㈠崟淇℃伅 鍥燩ayPal init闇€瑕佹暟鎹� 鎵€浠ヨ繖閲屾敼涓哄悓姝ヨ姹�
   * @param {Object} params
   * @returns
   */
  function init(params) {
    const trace_channel = getAffilate()
    params.api_method = "index"
    var res = {}
    var currentBuyUrlKey = getCurrentBuyUrlKey()
    var buy_url = params.buy_url + '&trace_channel=' + trace_channel
    // extra_param澶勭悊
    var extraParamCkv = getCookie("extra_param")
    if (extraParamCkv) {
      buy_url += "&extra_param=" + extraParamCkv
    }
    params.buy_url = buy_url
    $.ajax({
      url: baseUrlAppIdMap[currentBuyUrlKey].baseUrl + "/api_index.php",
      type: "post",
      async: false,
      data: getJsonStringifyData(params),
      contentType: "application/json",
      dataType: "json",
      xhrFields: {
        withCredentials: true
      },
      success: function (result) {
        log("[SMT] request init api response:")
        log(result)
        res = result
      },
      error: function (_, _, errorThrown) {
        console.error("[SMT] request init Error:" + errorThrown)
      }
    })
    return res
  }

  /**
   * @description 鏀粯
   * @param {Object} params
   * @returns
   */
  function cartPay(params) {
    var payRes = null
    params.operation = "pay"
    var currentBuyUrlKey = getCurrentBuyUrlKey()
    $.ajax({
      url:
        baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
        "/sdk/Bootstrap/api_sdk.php",
      type: "post",
      async: false,
      headers: {
        operation: "pay"
      },
      data: getJsonStringifyData(params),
      contentType: "application/json",
      dataType: "json",
      xhrFields: {
        // withCredentials: true,
      },
      success: function (result) {
        log("[SMT] pay result", result)
        payRes = result
        log(payRes)
      },
      error: function (_, _, errorThrown) {
        console.error("request pay api Error:" + errorThrown)
      }
    })
    return payRes
  }

  /**
   * @description 纭鏀粯
   * @param {Object} params
   * @returns
   */
  function cartCapture(params) {
    params.operation = "pay_capture"
    var currentBuyUrlKey = getCurrentBuyUrlKey()
    var payPromise = new Promise(function (resolve, reject) {
      log("[SMT] start to request pay api")
      $.ajax({
        url:
          baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
          "/sdk/Bootstrap/api_sdk.php",
        type: "post",
        headers: {
          operation: "pay_capture"
        },
        data: getJsonStringifyData(params),
        contentType: "application/json",
        dataType: "json",
        xhrFields: {
          // withCredentials: true,
        },
        success: function (result) {
          log("[SMT] capture result", result)
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("request pay api Error:" + errorThrown)
          reject(errorThrown)
        }
      })
    })
    return payPromise
  }

  /**
   * @description 閲嶈瘯鏀粯
   * @param {Object} params
   * @returns
   */
  function cartRetry(params) {
    params.operation = "order_retry"
    params.retry = "1"
    var currentBuyUrlKey = getCurrentBuyUrlKey()
    var payPromise = new Promise(function (resolve, reject) {
      // log("[SMT] start to request order_retry api");
      $.ajax({
        url:
          baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
          "/sdk/Bootstrap/api_sdk.php",
        type: "post",
        headers: {
          operation: "order_retry"
        },
        data: getJsonStringifyData(params),
        contentType: "application/json",
        dataType: "json",
        xhrFields: {
          // withCredentials: true,
        },
        success: function (result) {
          log("[SMT] retry result", result)
          resolve(result)
        },
        error: function (_, _, errorThrown) {
          console.error("request pay api Error:" + errorThrown)
          reject(errorThrown)
        }
      })
    })
    return payPromise
  }

  // 鏍规嵁褰撳墠Buy椤甸潰鍩熷悕鍖归厤鐢ㄦ埛涓績鍩熷悕
  function getAccountDomain() {
    var domain = "accounts.wondershare.com"
    var pageUrlDomain = window.location.hostname
    if (pageUrlDomain.indexOf(".wondershare.com") !== -1) {
      domain = "accounts.wondershare.com"
    }
    if (pageUrlDomain.indexOf(".wondershare.cn") !== -1) {
      domain = "accounts.wondershare.cn"
    }
    if (pageUrlDomain.indexOf(".wondershare.cc") !== -1) {
      domain = "accounts.wondershare.cc"
    }
    if (pageUrlDomain.indexOf(".wondershare.de") !== -1) {
      domain = "accounts.wondershare.de"
    }
    if (pageUrlDomain.indexOf(".wondershare.fr") !== -1) {
      domain = "accounts.wondershare.fr"
    }
    if (pageUrlDomain.indexOf(".wondershare.es") !== -1) {
      domain = "accounts.wondershare.es"
    }
    if (pageUrlDomain.indexOf(".wondershare.net") !== -1) {
      domain = "accounts.wondershare.net"
    }
    if (pageUrlDomain.indexOf(".wondershare.it") !== -1) {
      domain = "accounts.wondershare.it"
    }
    if (pageUrlDomain.indexOf(".wondershare.hk") !== -1) {
      domain = "accounts.wondershare.hk"
    }
    if (pageUrlDomain.indexOf(".wondershare.tw") !== -1) {
      domain = "accounts.wondershare.tw"
    }
    if (pageUrlDomain.indexOf(".wondershare.kr") !== -1) {
      domain = "accounts.wondershare.kr"
    }
    if (pageUrlDomain.indexOf(".wondershare.ae") !== -1) {
      domain = "accounts.wondershare.ae"
    }
    if (pageUrlDomain.indexOf(".wondershare.jp") !== -1) {
      domain = "accounts.wondershare.jp"
    }
    if (pageUrlDomain.indexOf(".wondershare.co.jp") !== -1) {
      domain = "accounts.wondershare.co.jp"
    }
    if (pageUrlDomain.indexOf(".wondershare.com.br") !== -1) {
      domain = "accounts.wondershare.com.br"
    }
    if (pageUrlDomain.indexOf(".media.io/pricing-client") !== -1) {
      domain = "accounts.media.io"
    }
    return domain
  }

  // 鑾峰彇鐢ㄦ埛鐧诲綍鎬佷俊鎭�
  function getUserLoginInfo() {
    var loginCode = getParameter(window.location.href, "loginCode")
    var login_code = getParameter(window.location.href, "login_code")
    if (login_code) {
      loginCode = login_code
    }
    /**
     * 濡傛灉Buy椤甸潰url鏈塴oginCode鍙傛暟锛屽垯灏嗚瀛楁鍊间紶鍙傜粰鍚庣澶勭悊鐧诲綍鎬侊紙loginCode浼樺厛锛�
     * 濡傛灉Buy椤甸潰url鏃爈oginCode鍙傛暟锛屽垯鐢卞墠绔皟鎺ュ彛鑾峰彇鐢ㄦ埛淇℃伅锛屾嬁鍒扮敤鎴烽偖绠变紶鍙傜粰鍚庣pay鎺ュ彛
     */
    if (loginCode) {
      localStorage.setItem("___ws_pst_buy_login_code___", loginCode)
      userLoginInfo = {
        auth_code: loginCode
      }
    } else {
      var accountDomain = getAccountDomain()
      $.ajax({
        url: "https://" + accountDomain + "/api/v3/account",
        type: "get",
        data: {
          detail: 1,
          is_jsonp: 1
        },
        dataType: "jsonp",
        jsonp: "callback",
        success: function (result) {
          console.log("%c[SMT] getUserLoginInfo", "color:blue;")
          console.log("[SMT] getUserLoginInfo email", result.email)
          if (result && result.email) {
            userLoginInfo = {
              billing_email: result.email
            }
          }
        },
        error: function (_, _, errorThrown) {
          console.error("[SMT] request getLoginInfo:" + errorThrown)
          // 璧板埌error锛岃鏄庡凡缁忔病鏈夌櫥褰曟€佷簡
          userLoginInfo = null
        }
      })
    }
  }

  /**
   * @description 鏍规嵁clientId鎸傝浇PayPal JS SDK
   * @param {String} clientId
   */
  function appendPayPalScript(clientId) {
    log("[SMT] appendPayPalScript", clientId)
    loadRiskifiedBeacon(riskifiedBeaconSid)
    var srcPrefix = "https://www.paypal.com/sdk/js"
    if (srcPrefixMock === "1") {
      srcPrefix = "https://www.paypal2.com/sdk/js"
    }
    /**
     * 闈炵绾mart button娓叉煋鏃跺氨瑕佺‘瀹氭寕杞絇ayPal JS SDK鐨刢urrency鍙傛暟锛岃€屼笉鑳藉湪init涔嬪悗鍐嶅幓淇敼锛�
     * 鍚﹀垯浼氬嚭鐜板悗绔竵绉嶄笌鍓嶇甯佺涓嶄竴鑷寸殑鎯呭喌锛屽鑷碢ayPal鎷夎捣鏉ュ悗鑷姩鍏抽棴
     */
    var payPalJSSdkSrc =
      srcPrefix + "?client-id=" + clientId + "&vault=true&currency=" + currency
    var scriptEl = document.createElement("script")
    scriptEl.id = "paypal-smart-button"
    scriptEl.type = "text/javascript"
    scriptEl.src = payPalJSSdkSrc
    scriptEl.defer = true
    // 鐩戝惉script鏍囩鍔犺浇
    scriptEl.addEventListener("load", renderPayPalButtonGroup)
    scriptEl.addEventListener("error", function () {
      loadPayPalJSSdkError = true
      renderDefaultPayPalRtGroup()
      console.error("[SMT] load PayPal JS SDK error")
      sendGTMRequest(
        "paypal_render_ev",
        "failed_to_load_PayPal_JS_SDK[1]",
        "failed_to_load_PayPal_JS_SDK[1]"
      )
    })
    document.querySelector("body").appendChild(scriptEl)
  }

  // 娓叉煋甯歌PayPal SMT鎸夐挳
  function renderPayPalButtonGroup() {
    console.log("[SMT] renderPayPalButtonGroup")
    var elements = document.querySelectorAll(".paypal-smart-button")
    for (var e = 0; e < elements.length; e++) {
      var element = elements[e]
      var btnId = "#" + element.id
      var buyUrl = element.attributes["buy-url"].nodeValue
      var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl)
      var isContract = isContractMap[currentBuyUrlKey]
      renderPayPalButton(btnId, isContract)
    }
    paypalStorecash()
  }

  function paypalStorecash() {
    ;(function (a, t, o, m, i) {
      a[m] = a[m] || []
      a[m].push({
        t: new Date().getTime(),
        event: "snippetRun"
      })
      var f = t.getElementsByTagName(o)[0],
        e = t.createElement(o)
      e.async = !0
      e.dataset.namespace = "paypal_sdk"
      e.src = "https://www.paypal.com/sdk/js?components=shopping&client-id=" + i
      f.parentNode.insertBefore(e, f)
    })(window, document, "script", "shoppingDDL", "AT7RFXrshJSTWL_RdilptzJY6dRBVpYn01nXlrrYbSvVgwLTGwFoTiSwYedXWp0AXdcjxWsTVOqaxlLt")
    var pptag = { 
      send: function(e, p) {
        window.shoppingDDL.push({
          event: e,
          payload: p
        })
      },
      set: function(s) {
        window.shoppingDDL.push({
          set: s
        })
      }
    }
    if (exStorecashDomain.includes(location.host) || storecashPage.includes(location.href.split('?')[0])) {
      pptag.send("page_view", {
        page_type: "BUY_PAGE"
      })
    } else {
      pptag.send("store_cash_exclusion")
    }
  }

  // 娓叉煋鍏滃簳PayPal蹇嵎鎸夐挳
  function renderDefaultPayPalRtGroup() {
    console.log("[SMT] renderDefaultPayPalRtGroup")
    // if (srcPrefixMock !== "1") {
    //   return;
    // }
    var elements = document.querySelectorAll(".paypal-smart-button")
    for (var e = 0; e < elements.length; e++) {
      var element = elements[e]
      var btnId = "#" + element.id
      renderDefaultPayPalRt(btnId)
    }
  }

  /**
   * @description 鐐瑰嚮涓婃姤GA
   * @param {*} btnId
   */
  function clickToReportGa(btnId) {
    var domBtn = $(btnId)
    var buyUrl = domBtn.attr("buy-url") || ""
    var className = domBtn.attr("class") || ""
    if (window.buyReportUtils && window.buyReportUtils.addToCartGaReport) {
      var custom = ""
      var shopping_id = ""
      if (window.buyReportUtils.custom) {
        custom = window.buyReportUtils.custom
      }
      if (window.buyReportUtils.shopping_id) {
        shopping_id = window.buyReportUtils.shopping_id
      }
      window.buyReportUtils.addToCartGaReport(
        buyUrl,
        className,
        custom,
        shopping_id
      )
    }
  }

  /**
   * @description 鐐瑰嚮PayPal鎸夐挳
   * @param {*} actions
   * @param {*} btn
   * @return {*}
   */
  function onClick(actions, btn) {
    window.is_click_smt = true
    targetWindow.postMessage({
      "ws-paypal-smart-button": "create",
      order_id: order_id,
      btn: btn
    })
    showPayPalShade()
    log("[SMT] click PayPal SMT", btn)
    var domBtn = $(btn)
    log("[SMT] click PayPal SMT buy-url", domBtn.attr("buy-url"))
    var buyUrl = domBtn.attr("buy-url") || ""
    var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl)
    appId = baseUrlAppIdMap[currentBuyUrlKey].appId
    // isContract鏍规嵁buy-url纭畾锛屼笉閲囩敤鍑芥暟浼犲弬鐨勬柟寮�
    var isContract = isContractMap[currentBuyUrlKey]
    var params = {
      ip: ip,
      country: country,
      buy_url: buyUrl,
      buy_page_url: buyPageUrl,
      is_smartbutton: 1,
      replatform_auto_renewal: isContract ? 1 : 2
    }

    log("[SMT] init start")
    var initRes = init(params)
    log("[SMT] initRes", initRes)
    // 缃┖order_id锛屽鏋滄帴鍙ｆ湁姝ｅ父杩斿洖鎵嶈兘resolve
    order_id = ""
    isIframe = ""
    if (
      initRes &&
      initRes.code === 0 &&
      initRes.data &&
      initRes.data.orderInfo
    ) {
      var orderInfo = initRes.data.orderInfo
      var orderCurrency = orderInfo.order_currency
      if (supportCurrencyList.indexOf(orderCurrency) === -1) {
        orderCurrency = "USD"
      }
      order_id = orderInfo.order_id
      isIframe = buyUrl.indexOf("&embeding=1") > -1 ? true : ""
      log("[SMT] order_id", order_id)
      log("[SMT] init end", order_id)
      loadRiskifiedBeacon(riskifiedBeaconSid)
      return actions.resolve()
    } else {
      hidePayPalShade()
      return actions.reject()
    }
  }

  function onCancel() {
    window.is_click_smt = false
    targetWindow.postMessage({
      "ws-paypal-smart-button": "cancel"
    })
    hidePayPalShade()
    log("[SMT] cancel order_id", order_id)
    // error鏃秗etry_type浼爏martbutton_cancel
    cartRetry({
      order_id: order_id,
      app_id: appId,
      retry_type: "smartbutton_cancel"
    })
  }

  function createBillingAgreement() {
    targetWindow.postMessage({
      "ws-paypal-smart-button": "create",
      order_id: order_id
    })
    log("[SMT] createBillingAgreement")
    console.log("%c [SMT] 绛剧害 createBillingAgreement", "color:blue;")
    log("[SMT] order_id", order_id)
    var params = {
      order_id: order_id,
      app_id: appId,
      payment_id: 67,
      is_smartbutton: 1,
      replatform_auto_renewal: 1,
      buy_page_url: buyPageUrl,
      extra: {
        account_id: accountId,
        riskified_session_id: riskifiedBeaconSid,
        device_id: deviceId
      }
    }
    params["extra1"] = JSON.stringify(params.extra)
    if (userLoginInfo) {
      params = Object.assign({}, params, userLoginInfo)
    }
    var res = cartPay(params)
    var baToken = ""
    if (res.code === 0 && res.data && res.data.redirect_params) {
      baToken = res.data.redirect_params.ba_token
    }
    log("[SMT] pay res", res)
    if (baToken) {
      return baToken
    } else {
      return ""
    }
  }

  function createOrder() {
    targetWindow.postMessage({
      "ws-paypal-smart-button": "create",
      order_id: order_id
    })
    log("[SMT] createOrder")
    console.log("%c[SMT] 闈炵绾� createOrder", "color:blue;")
    log("[SMT] order_id", order_id)
    var params = {
      // billing_email: "yangxh@300624.cn",
      // wsid_password: "123qwe",
      order_id: order_id,
      app_id: appId,
      payment_id: 67,
      is_smartbutton: 1,
      replatform_auto_renewal: 2,
      buy_page_url: buyPageUrl,
      order_currency: currency,
      extra: {
        account_id: accountId,
        riskified_session_id: riskifiedBeaconSid,
        device_id: deviceId
      }
    }
    params["extra1"] = JSON.stringify(params.extra)
    if (userLoginInfo) {
      params = Object.assign({}, params, userLoginInfo)
    }
    var create_order_id = ""
    var res = cartPay(params)
    if (res.code === 0 && res.data && res.data.redirect_params) {
      create_order_id = res.data.redirect_params.id
    }
    log("[SMT] pay res", res)
    if (create_order_id) {
      return create_order_id
    } else {
      return ""
    }
  }

  /**
   * 纭鏀粯
   * @param {*} data
   */
  function onApprove(data) {
    showPayPalShade()
    log("[SMT] onApprove", data)
    log("[SMT] order_id", order_id)
    log("[SMT] onApprove data", data)
    var billingToken = data.billingToken || data.orderID
    var captureExtra = {
      riskified_session_id: order_id,
      device_id: deviceId
    }
    cartCapture({
      order_id: order_id,
      app_id: appId,
      extra: captureExtra,
      extra1: JSON.stringify(captureExtra),
      // billing_token: "", // 妯℃嫙澶辫触鏃惰缃负绌�
      billing_token: billingToken
    }).then(function (res) {
      if (res && res.data && res.data.redirect_url) {
        var redirect_url = ""
        if (res.code === 0) {
          if (res.data.redirect_params && res.data.redirect_params.order_id) {
            order_id = res.data.redirect_params.order_id
            redirect_url = handleRedirectUrlParams(
              res.data.redirect_url,
              res.data.redirect_params
            )
          }
        } else {
          if (res.data.redirect_params) {
            redirect_url = handleRedirectUrlParams(
              res.data.redirect_url,
              res.data.redirect_params
            )
          }
        }
        log("[SMT] onApprove redirect_url", redirect_url)
        window.location.href = redirect_url
      }
      hidePayPalShade()
    })
  }

  /**
   * @description PayPal SMT娓插紓甯�
   * @param {*} err
   */
  function onError(err) {
    log("[SMT] onError", err)
    log("[SMT] order_id", order_id)
    sendGTMRequest(
      "paypal_render_ev",
      "failed_to_render_PayPal_SMT_Button[1]",
      err
    )
    hidePayPalShade()
    // error鏃秗etry_type浼爏martbutton_error
    cartRetry({
      order_id: order_id,
      app_id: appId,
      retry_type: "smartbutton_error"
    })
  }

  /**
   * @description 鍙戦€丟A涓婃姤璇锋眰
   * @param {*} eventCatagory
   * @param {*} eventAction
   * @param {*} eventLabel
   * @return {*}
   */
  function sendGTMRequest(eventCatagory, eventAction, eventLabel) {
    if (window.wsPayPalSMTGAUtil && window.wsPayPalSMTGAUtil.sendGTMRequest) {
      window.wsPayPalSMTGAUtil.sendGTMRequest(
        eventCatagory,
        eventAction,
        eventLabel
      )
    }
  }

  // 鐩戝惉PayPal SMT缁戝畾璐拱閾炬帴鍙樺寲銆愰〉闈㈠姞杞藉畬鎴愬啀鍘荤洃鍚墠鑳界洃鍚緱鍒般€�
  function observePayPalSMTBuyUrlChange() {
    var MutationObserver =
      window.MutationObserver ||
      window.WebKitMutationObserver ||
      window.MozMutationObserver
    var elements = document.querySelectorAll(".paypal-smart-button")
    for (var e = 0; e < elements.length; e++) {
      var element = elements[e]
      var observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          if (mutation.type === "attributes") {
            // console.log("attributes changed", mutation);
            console.log("attributes changed", mutation.attributeName)
            if (
              mutation.attributeName === "buy-url" ||
              mutation.attributeName === "class"
            ) {
              if (loadPayPalJSSdkError) {
                updateDefaultPayPalRtHref()
              } else {
                loopPayPalSMT2GetAppIdAndIsContract(true)
              }
            }
          }
        })
      })

      observer.observe(element, {
        attributes: true // configure it to listen to attribute changes
      })
    }
  }

  // 鏇存柊鍏滃簳PayPal蹇嵎鐨勮喘涔伴摼鎺�
  function updateDefaultPayPalRtHref() {
    $(".paypal-smart-button").each(function (_, val) {
      var btnId = "#" + val.id
      var aEle = $(btnId + " a")
      if (aEle) {
        var buyUrl = $(btnId).attr("buy-url")
        if (buyUrl.indexOf("&flush=paypal") === -1) {
          buyUrl = buyUrl + "&flush=paypal"
        }
        aEle.attr("href", buyUrl)
      }
    })
  }

  /**
   * @description PayPal SMT娓叉煋澶辫触鏃讹紝鍏滃簳娓叉煋PayPal蹇嵎銆愭殏涓嶅紑鏀俱€�
   * @param {*} btnIds
   */
  function renderDefaultPayPalRt(btnId) {
    // if (srcPrefixMock !== "1") {
    //   return;
    // }
    var buyUrl = $(btnId).attr("buy-url")
    if (buyUrl.indexOf("&flush=paypal") === -1) {
      buyUrl = buyUrl + "&flush=paypal"
    }
    var rtEleA = document.createElement("a")
    rtEleA.href = buyUrl
    rtEleA.setAttribute("class", "dc_default_paypalrt_a")
    var rtEleI = document.createElement("img")
    rtEleI.src =
      "https://dc-static.wondershare.cc/paypal-smart-button-buy/img/btn-paypalrt.png"
    rtEleI.alt = "PayPal"
    rtEleA.appendChild(rtEleI)
    var brandReg = "a[href*='store.wondershare']"
    var brandFromUrl = window.location.hostname.split(".")[1]
    if (["iskysoft", "edrawsoft", "aimersoft"].indexOf(brandFromUrl) !== -1) {
      brandReg = "a[href*='store." + brandFromUrl + "']"
    }
    if (
      $(btnId).siblings() &&
      $(btnId).siblings(brandReg) &&
      $(btnId).siblings(brandReg).length
    ) {
      var findTarget = $(btnId).siblings(brandReg)[0]
      var width = $(findTarget).css("width")
      rtEleI.style.width = width
      rtEleI.style["margin-top"] = "8px"
    }
    document.querySelector(btnId).appendChild(rtEleA)
    sendGTMRequest(
      "paypal_render_ev",
      "render_default_PayPalRt",
      "render_default_PayPalRt"
    )
  }

  /**
   * @description PayPal SMT娓叉煋
   * @param {*} btnId
   * @param {*} isContract
   * @param {*} reRender
   * @return {*}
   */
  function renderPayPalButton(btnId, isContract, reRender) {
    log("[SMT] renderPayPalButton")
    if (
      document.querySelector("#paypal-smart-button") &&
      window.paypal &&
      !loadPayPalJSSdkError
    ) {
      var eleIfr = $(btnId + " .paypal-buttons-context-iframe")
      if (eleIfr && reRender) {
        eleIfr.remove()
        eleIfr = null // 瑙ｅ喅reRender娓叉煋闂
      }
      log("[SMT] renderPayPalButton", btnId, isContract ? "绛剧害" : "闈炵绾�")
      console.log(
        "%c[SMT] renderPayPalButton " +
          btnId +
          " " +
          (isContract ? "绛剧害" : "闈炵绾�"),
        "color:blue;"
      )
      // 涓嶅厑璁搁噸澶嶆覆鏌�
      if (eleIfr && eleIfr.length === 1) {
        return
      }
      try {
        log("[SMT] start render")
        if (isContract) {
          // 绛剧害
          window.paypal
            .Buttons({
              style: {
                layout: "vertical",
                height: 55,
                shape: "rect",
                label: "paypal"
              },
              fundingSource: window.paypal.FUNDING.PAYPAL,
              onClick: function (_, actions) {
                // 闇€瑕佸湪onClick鍘熺敓鍥炶皟閲屼笂鎶ワ紝鍚﹀垯鏃犳硶瑙﹀彂涓婃姤璇锋眰
                clickToReportGa(btnId)
                onClick(actions, btnId)
              },
              onCancel: onCancel,
              createBillingAgreement: function () {
                return createBillingAgreement()
              },
              onApprove: function (data) {
                onApprove(data)
              },
              onError: onError
            })
            .render(btnId)
        } else {
          // 闈炵绾�
          window.paypal
            .Buttons({
              style: {
                layout: "vertical",
                height: 55,
                shape: "rect",
                label: "paypal"
              },
              fundingSource: window.paypal.FUNDING.PAYPAL,
              onClick: function (_, actions) {
                // 闇€瑕佸湪onClick鍘熺敓鍥炶皟閲屼笂鎶ワ紝鍚﹀垯鏃犳硶瑙﹀彂涓婃姤璇锋眰
                clickToReportGa(btnId)
                onClick(actions, btnId)
              },
              onCancel: onCancel,
              createOrder: function () {
                return createOrder()
              },
              onApprove: function (data) {
                onApprove(data)
              },
              onError: onError
            })
            .render(btnId)
        }
      } catch (error) {
        console.error("[SMT] failed to render PayPal SMT Button[2]", error)
        sendGTMRequest(
          "paypal_render_ev",
          "failed_to_render_PayPal_SMT_Button[2]",
          error
        )
        hidePayPalShade()
        // renderDefaultPayPalRt(btnId);
      }
    } else {
      // 鍔犺浇PayPal JS SDK澶辫触
      // console.error("[SMT] failed to load PayPal JS SDK[3]");
      var errorLabel = "failed_to_load_PayPal_JS_SDK[3]"
      if (!document.querySelector("#paypal-smart-button")) {
        errorLabel = "#paypal-smart-button dom not found"
      }
      if (!window.paypal) {
        errorLabel = "window.paypal do not expose"
      }
      sendGTMRequest(
        "paypal_render_ev",
        "failed_to_load_PayPal_JS_SDK[3]",
        errorLabel
      )
      // renderDefaultPayPalRt(btnId);
    }
  }

  /**
   * 鎻愪緵缁橞uy椤甸潰璋冪敤鐨勬柟娉曪紝璋冪敤姝ゆ柟娉曟椂闇€瑕侀噸鏂版覆鏌揚ayPal SMT
   * @param {*} buyUrl
   * @param {*} btnId
   * @return {*}
   */
  function getDomainAppIdAndIsContractByBuyUrl(buyUrl, btnId) {
    if (!buyUrl) {
      return
    }
    if (!btnId) {
      return
    }
    if (btnId.indexOf("#") === -1 || btnId.indexOf("#") !== 0) {
      btnId = "#" + btnId
    }
    log("[SMT] buyUrl", buyUrl)
    var getAppIdUrl = transBuyurl(buyUrl)
    log("[SMT] getAppIdUrl", getAppIdUrl)
    var domainAppIdPromise = getAppIdByBuyUrl(getAppIdUrl)
    domainAppIdPromise.then(function (res) {
      var webSite = res.web_site
      var appId = res.app_id
      if (webSite && appId) {
        var baseUrl = webSite + "shop" + appId
        var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl)
        baseUrlAppIdMap[currentBuyUrlKey] = {
          baseUrl: baseUrl,
          appId: appId
        }
        log("[SMT] baseUrlAppIdMap", baseUrlAppIdMap)
        // 鏍规嵁鎺ュ彛鍒ゅ畾绛剧害闈炵绾�
        var isContractByBuyUrlPromise = getIsContractByBuyUrl(buyUrl)
        isContractByBuyUrlPromise.then(function (res) {
          if (res && res.code === 0 && res.data) {
            /**
             * 鏄惁鏀寔绛剧害缁垂锛�1-鏀寔锛�2-涓嶆敮鎸�
             * 鍚庣锛�1-绛剧害 2-闈炵绾� -> 鍓嶇锛歵rue-绛剧害 false-闈炵绾�
             */
            isContractMap[currentBuyUrlKey] =
              res.data.is_support_renewal !== 1 ? false : true
            /**
             * 瑙ｅ喅甯佺涓嶄竴鑷撮棶棰�
             * createOrderFallbackCurrency鐨勪綔鐢細
             * 褰搃p瀹氫綅鍥藉甯佺涓嶅湪鏀寔甯佺鑼冨洿鍐呮椂锛屽悗绔細閲囩敤鍓嶇浠庨潪绛剧害璐拱閾炬帴鍙栫殑甯佺鍔犺喘鏀粯
             */
            if (isContractMap[currentBuyUrlKey] === false) {
              /**
               * 闈炵绾mart button娓叉煋鏃跺氨瑕佺‘瀹歅ayPal JS SDK鐨刢urrency鍙傛暟锛岃€屼笉鑳藉湪init涔嬪悗鍐嶅幓淇敼锛�
               * 鍚﹀垯浼氬嚭鐜板悗绔竵绉嶄笌鍓嶇甯佺涓嶄竴鑷寸殑鎯呭喌锛屽鑷碢ayPal鎷夎捣鏉ュ悗鑷姩鍏抽棴
               */
              createOrderFallbackCurrency = getParameter(buyUrl, "currency")
            }
            renderPayPalButton(btnId, isContractMap[currentBuyUrlKey], true)
          }
        })
      }
    })
  }

  /**
   * 寰幆閬嶅巻PayPal SMT璋冩帴鍙ｏ紝鎻愬墠鑾峰彇鎺ュ彛鍩熷悕銆乤ppId鍜屾槸鍚︾绾�
   * 寮傛娓叉煋鍦烘櫙锛屽嬀閫夋鎴栦笅鎷夋绛夊彲鑳戒細寮曡捣璐拱閾炬帴鍙樺寲鐨勶紝閮介渶瑕佽皟姝ゆ柟娉曢噸鏂伴亶鍘嗗悓姝ayPal SMT鐨勮喘涔伴摼鎺ワ紝
   * 纭繚涓嶣uy Now鐨勮喘涔伴摼鎺ヤ繚鎸佷竴鑷�
   * @param {*} pageLoadFlag
   */
  function loopPayPalSMT2GetAppIdAndIsContract(pageLoadFlag) {
    log("[SMT] loopPayPalSMT2GetAppIdAndIsContract")
    var allPayPalSmartBtns = document.querySelectorAll(".paypal-smart-button")
    for (var i = 0; i < allPayPalSmartBtns.length; i++) {
      if ($(allPayPalSmartBtns[i]).attr("buy-url")) {
        buyUrl = $(allPayPalSmartBtns[i]).attr("buy-url")
        if (pageLoadFlag) {
          var siblingsBuyNowEle = $(allPayPalSmartBtns[i]).siblings("a")
          if (siblingsBuyNowEle && siblingsBuyNowEle.length > 0) {
            var buyNowEle = siblingsBuyNowEle[0]
            var buyNowHref = $(buyNowEle).attr("href")
            if (buyNowHref && isCartUrl(buyNowHref) && buyNowHref !== buyUrl) {
              $(allPayPalSmartBtns[i]).attr("buy-url", buyNowHref)
              buyUrl = buyNowHref
            }
          }
        }
        log("[SMT] buyUrl", buyUrl)
        var getAppIdUrl = transBuyurl(buyUrl)
        log("[SMT] getAppIdUrl", getAppIdUrl)
        var currentBuyUrlKey = getCurrentBuyUrlKey()
        // 榛樿鎵€鏈塒ayPal SMT涓虹绾�
        isContractMap[currentBuyUrlKey] = true
        // 闂寘锛屽皢buyUrl鐣欏湪鍐呭瓨閲�
        ;(function (buyUrl) {
          var domainAppIdPromise = getAppIdByBuyUrl(getAppIdUrl)
          domainAppIdPromise.then(function (res) {
            var webSite = res.web_site
            var appId = res.app_id
            if (webSite && appId) {
              var baseUrl = webSite + "shop" + appId
              var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl)
              baseUrlAppIdMap[currentBuyUrlKey] = {
                baseUrl: baseUrl,
                appId: appId
              }
              log("[SMT] baseUrlAppIdMap", baseUrlAppIdMap)
              var isContractByBuyUrlPromise = getIsContractByBuyUrl(buyUrl)
              isContractByBuyUrlPromise.then(function (res) {
                if (res && res.code === 0 && res.data) {
                  /**
                   * 鏄惁鏀寔绛剧害缁垂锛�1-鏀寔锛�2-涓嶆敮鎸�
                   * 鍚庣锛�1-绛剧害 2-闈炵绾� -> 鍓嶇锛歵rue-绛剧害 false-闈炵绾�
                   */
                  isContractMap[currentBuyUrlKey] =
                    res.data.is_support_renewal !== 1 ? false : true
                  /**
                   * createOrderFallbackCurrency鍙栫涓€涓潪绛剧害璐拱閾炬帴鐨勫竵绉�
                   * createOrderFallbackCurrency鐨勪綔鐢細
                   * 褰搃p瀹氫綅鍥藉甯佺涓嶅湪鏀寔甯佺鑼冨洿鍐呮椂锛屽悗绔細閲囩敤鍓嶇浠庨潪绛剧害璐拱閾炬帴鍙栫殑甯佺鍔犺喘鏀粯
                   */
                  if (
                    isContractMap[currentBuyUrlKey] === false &&
                    !createOrderFallbackCurrency
                  ) {
                    createOrderFallbackCurrency = getParameter(
                      buyUrl,
                      "currency"
                    )
                  }
                }
              })
            }
          })
        })(buyUrl)
      }
    }
  }

  /**
   * step 1 鏍规嵁鍩熷悕鑾峰彇app_id锛屾嫾鎺ヨ姹倁rl锛屽鏋滆幏鍙朼pp_id澶辫触鍒欎笉灞曠ずPayPal SMT鎸夐挳
   * step 2 鑾峰彇clientid锛屾寕杞絇ayPal JS SDK
   * step 3 娓叉煋PayPal SMT鎸夐挳
   * @return {*}
   */
  function main() {
    if (isIE()) {
      return
    }
    // 璐拱閾炬帴mock鏁版嵁
    var wsPstMockBuyUrl = localStorage.getItem("___ws_pst_mock_buy_url___")
    if (wsPstMockBuyUrl && $("#smart-button-1")) {
      $("#smart-button-1").attr("buy-url", wsPstMockBuyUrl)
    }
    buyPageUrl = getBuyPageUrl()
    deviceId = getOrCreateDeviceId()
    pageSessionId = genUuid()
    riskifiedBeaconSid = pageSessionId + new Date().getTime()
    getUserLoginInfo()
    try {
      // 鏃犺鏄环鏍兼湰鍦板寲Buy椤甸潰杩樻槸闈炰环鏍兼湰鍦板寲Buy椤甸潰锛屽潎璋冩暣涓哄湪椤甸潰onload鍥炶皟鍘绘覆鏌搒mt
      if (price_list_json && price_list_json.length > 0) {
        loopPayPalSMT2GetAppIdAndIsContract(true)
        // 鐩戝惉input锛堝寘鎷琧heckbox锛夊嬀閫夌姸鎬佸彉鍖栵紙鍙兘闇€瑕丼MT涓嶣uy Now鎸夐挳璐拱閾炬帴瀵规瘮锛屼笉鍚屽垯闇€瑕侀噸鏂版覆鏌擄級
        $("input").change(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉select鐘舵€佸彉鍖栵紙鍙兘闇€瑕丼MT涓嶣uy Now鎸夐挳璐拱閾炬帴瀵规瘮锛屼笉鍚屽垯闇€瑕侀噸鏂版覆鏌擄級
        $("select").change(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈡湰鍦板寲甯佺-寮圭獥锛�
        $("#dc_lc_m_switch").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈠厹搴曞竵绉�-寮圭獥锛�
        $("#dc_lc_m_default").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈡湰鍦板寲甯佺-涓嬫媺妗�-鏂扮増锛�
        $(".currency-list .local").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈡湰鍦板寲甯佺-涓嬫媺妗�-鏂扮増锛�
        $(".currency-list .default").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈡湰鍦板寲甯佺-婊戝潡-鏃х増锛�
        $(".dc_lc_currency_switch .local").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
        // 鐩戝惉鏈湴鍖栧竵绉�/鍏滃簳甯佺鍒囨崲浜嬩欢锛堝垏鎹㈠厹搴曞竵绉�-婊戝潡-鏃х増锛�
        $(".dc_lc_currency_switch .default").click(function () {
          loopPayPalSMT2GetAppIdAndIsContract(true)
        })
      } else {
        loopPayPalSMT2GetAppIdAndIsContract()
      }
    } catch (_) {
      console.error("[SMT] failed to fetch price_list_json")
      loopPayPalSMT2GetAppIdAndIsContract()
    }

    var buyurl = getBuyUrl()
    log("[SMT] buyurl", buyurl)
    var getAppIdUrl = transBuyurl(buyurl)
    log("[SMT] getAppIdUrl", getAppIdUrl)
    var appIdPromise = getAppIdByBuyUrl(getAppIdUrl)
    appIdPromise.then(function (res) {
      webSite = res.web_site
      appId = res.app_id
      if (webSite && appId) {
        baseRequestUrl = webSite + "shop" + appId
        log("[SMT] baseRequestUrl", baseRequestUrl)
        var fetchIpPromise = fetchIp()
        fetchIpPromise
          .then(function (res) {
            log("[SMT] fetch ip", res)
            if (res.data) {
              ip = res.data.ip
              country = res.data.country
              var ws_mock_ip =
                getParameter(window.location.href, "ws_mock_ip") || ""
              if (ws_mock_ip) {
                localStorage.setItem("___ws_pst_mock_ip___", ws_mock_ip)
              }
              var wsPstMockIp = localStorage.getItem("___ws_pst_mock_ip___")
              if (wsPstMockIp) {
                ip = wsPstMockIp
              }
              var params = {
                ip: ip
              }
              if (createOrderFallbackCurrency) {
                params.currency = createOrderFallbackCurrency
              }
              // 澶氳处鍙峰紑鍙戞柊澧炲弬鏁�
              if (orderProducts) {
                params.order_products = orderProducts
              }
              /**
               * 鍏堜互ip鐨勪负鍑嗭紝濡傛灉ip瀵瑰簲鐨勫竵绉嶆槸骞冲彴涓嶆敮鎸佺殑锛屽氨浠ュ墠绔紶鐨刢urrency涓哄噯锛�
               * 濡傛灉鍓嶇浼犵殑currency鏄钩鍙颁笉鏀寔鐨勶紝灏变細缁欏墠绔繑鍥濽SD
               */
              getIpCountryCurrency(params)
                .then(function (res) {
                  if (res && res.code === 0 && res.data) {
                    ip = res.data.ip
                    country = res.data.country
                    currency = res.data.platform_currency || "USD"
                    clientId = res.data.AccountInfo.client_id
                    accountId = res.data.AccountInfo.account_id
                    appendPayPalScript(clientId)
                    log("[SMT] clientId", clientId)
                  }
                })
                .catch(function () {
                  var configPromise = getConfig()
                  configPromise.then(function (res) {
                    log("[SMT] configPromise", res)
                    if (res.code === 0 && res.data) {
                      clientId = res.data.paypalrt_client_id
                      appendPayPalScript(clientId)
                    }
                    log("[SMT] clientId", clientId)
                  })
                })
            }
          })
          .catch(function () {
            var params = {}
            if (createOrderFallbackCurrency) {
              params.currency = createOrderFallbackCurrency
            }
            /**
             * 鍏堜互ip鐨勪负鍑嗭紝濡傛灉ip瀵瑰簲鐨勫竵绉嶆槸骞冲彴涓嶆敮鎸佺殑锛屽氨浠ュ墠绔紶鐨刢urrency涓哄噯锛�
             * 濡傛灉鍓嶇浼犵殑currency鏄钩鍙颁笉鏀寔鐨勶紝灏变細缁欏墠绔繑鍥濽SD
             */
            getIpCountryCurrency(params).then(function (res) {
              if (res && res.code === 0 && res.data) {
                ip = res.data.ip
                country = res.data.country
                currency = res.data.platform_currency || "USD"
                clientId = res.data.AccountInfo.client_id
                accountId = res.data.AccountInfo.account_id
                appendPayPalScript(clientId)
                log("[SMT] clientId", clientId)
              }
            })
          })
      }
    })
    window.addEventListener(
      "message",
      function (event) {
        // 鐩戝惉鐧诲綍postMessage鍥炶皟鍘昏幏鍙栫櫥褰曟€侊紝PayPal鐨刾ostMessage鍥炶皟涓嶅幓鑾峰彇鐧诲綍鎬�
        if (
          event &&
          event.data &&
          event.origin.indexOf("accounts") !== -1 &&
          event.origin.indexOf("paypal") === -1 &&
          !event.data.securityKey
        ) {
          getUserLoginInfo()
        }
      },
      false
    )
  }

  function onloadFunc() {
    var script = getCurrentScript()
    var direct = script.getAttribute("direct")
    if (direct === "1") {
      main()
      observePayPalSMTBuyUrlChange()
    } else {
      if (window.attachEvent) {
        window.attachEvent("onload", function () {
          console.log("page loaded")
          main()
          observePayPalSMTBuyUrlChange()
        })
      } else {
        window.addEventListener(
          "load",
          function () {
            console.log("page loaded")
            main()
            observePayPalSMTBuyUrlChange()
          },
          false
        )
      }
    }
  }

  loadPayPalShade()

  onloadFunc()

  function isCartUrl(href) {
    var res = false
    if (!href) {
      return false
    }
    if (href.indexOf("https://store.wondershare.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.cn/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.net/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.kr/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.it/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.fr/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.es/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.de/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.ae/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.co.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.com.br/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.edrawsoft.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.us/") !== -1) {
      res = true
    }
    return res
  }

  // 鏆撮湶鍔犺喘鏂规硶缁橞uy椤甸潰锛堢敤浜庡悓涓€涓狿ayPal SNT鍒囨崲涓嶅悓鐨勮喘涔伴摼鎺ョ殑鍦烘櫙锛�
  window.wsPayPalSMTPayUtil = {
    getDomainAppIdAndIsContractByBuyUrl: getDomainAppIdAndIsContractByBuyUrl,
    loopPayPalSMT2GetAppIdAndIsContract: loopPayPalSMT2GetAppIdAndIsContract
  }
})()

;(function () {
  /**
   * @description 鏄惁涓鸿喘涔伴摼鎺�
   * @param {*} href
   * @return {*}
   */
  function isCartUrl(href) {
    var res = false
    if (!href) {
      return false
    }
    if (href.indexOf("https://store.wondershare.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.cn/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.net/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.kr/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.it/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.fr/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.es/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.de/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.ae/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.co.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.wondershare.com.br/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.edrawsoft.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.com/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.jp/") !== -1) {
      res = true
    }
    if (href.indexOf("https://store.iskysoft.us/") !== -1) {
      res = true
    }
    return res
  }

  // 浠锋牸鏈湴鍖栵細寰幆閬嶅巻鎵€鏈夎喘涔伴摼鎺鏍囩锛堜釜浜虹増銆佸晢涓氱増銆佹暀鑲茬増銆乥undle锛�
  function loopAllCartUrl() {
    var hrefParams = {}
    window.location.href.replace(/([^?&=]+)=([^?&=#]*)/g, function (_, $1, $2) {
      hrefParams[$1] = hrefParams[$1] ? hrefParams[$1] : $2
    })
    if (hrefParams.loop_cart_url_switch === "1") {
      localStorage.setItem("loop_cart_url_switch", "1")
    }
    var loop_cart_url_switch = localStorage.getItem("loop_cart_url_switch")
    if (loop_cart_url_switch !== "1") {
      return
    }
    var arr = []
    // 寰幆閬嶅巻鎵€鏈夎喘涔伴摼鎺鏍囩
    var allLinks = document.querySelectorAll("a")
    // 鍏煎鎬ч棶棰橈紝鐢ㄥ師鐢焒or寰幆瑙ｅ喅锛屼笉鐢╢orEach
    for (var i = 0; i < allLinks.length; i++) {
      var item = allLinks[i]
      var href = item.href || ""
      // 璐墿杞﹂摼鎺�
      if (isCartUrl(href)) {
        if (href.includes("&flush=paypal")) {
          href = href.split("&flush=paypal")[0]
        }
        if (href.includes("&url_ab_testing=")) {
          href = href.split("&url_ab_testing=")[0]
        }
        if (href.endsWith("&")) {
          var len = href.length
          href = href.slice(0, len - 1)
        }
        arr.push(href)
      }
    }

    window.addEventListener(
      "load",
      function () {
        console.log("page loaded")
        loopScriptCartUrl()
      },
      false
    )

    function loopScriptCartUrl() {
      var arr2 = []
      var scripts = document.querySelectorAll("script")
      for (var j = 0; j < scripts.length; j++) {
        var item = scripts[j]
        var innerHTML = item.innerHTML
        if (innerHTML && innerHTML.includes("https://store.")) {
          var a1 = innerHTML
            .split("'")
            .filter((item1) => item1.startsWith("https://store."))
          var a2 = innerHTML
            .split('"')
            .filter((item1) => item1.startsWith("https://store."))
          arr2 = a1.concat(a2).map((item2) => {
            var item3 = item2
            if (item3.includes("&flush=paypal")) {
              item3 = item3.split("&flush=paypal")[0]
            }
            if (item3.includes("&url_ab_testing=")) {
              item3 = item3.split("&url_ab_testing=")[0]
            }
            if (item3.endsWith("&")) {
              var len = item3.length
              item3 = item3.slice(0, len - 1)
            }
            return item3
          })
          arr = [...new Set(arr.concat(arr2))]
          if (parent) {
            parent.postMessage(
              {
                type: "expose_loop_carturl_data",
                data: arr
              },
              "*"
            )
          }
          console.log("arr", JSON.stringify(arr))
        }
      }
    }
    console.log("arr", JSON.stringify(arr))
  }
  // loopAllCartUrl();
})()

;(function () {
  /* GA鍩嬬偣涓婃姤鍏叡鏂规硶 */
  var gtmReportObj = {
    GTM_ID_SUFFIX: "WPNBJKV",
    TID: "UA-4839360-64"
  }

  // 鐢熸垚鍞竴ID
  function uuid() {
    var s = []
    var hexDigits = "0123456789abcdef"
    for (var i = 0; i < 36; i++) {
      s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1)
    }
    s[14] = "4" // bits 12-15 of the time_hi_and_version field to 0010
    s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1) // bits 6-7 of the clock_seq_hi_and_reserved to 01
    s[8] = s[13] = s[18] = s[23] = "-"

    var uuid = s.join("")
    return uuid
  }

  /**
   * @description 鍓嶇鏍规嵁name鑾峰彇Cookie鍊�
   * @param {*} name
   * @return {*}
   */
  function getCookie(name) {
    var v = document.cookie.match("(^|;) ?" + name + "=([^;]*)(;|$)")
    return v ? decodeURIComponent(v[2]) : null
  }

  /**
   * @description 鏋勫缓GA涓婃姤鍙傛暟
   * @param {*} eventCatagory
   * @param {*} eventAction
   * @param {*} eventLabel
   * @return {*}
   */
  function buildParamsObj2String(eventCatagory, eventAction, eventLabel) {
    var gackv = getCookie("_ga") || ""
    if (gackv && gackv.indexOf("GA1.1.") === 0) {
      gackv = gackv.split("GA1.1.")[1]
    }
    if (gackv && gackv.indexOf("GA1.2.") === 0) {
      gackv = gackv.split("GA1.2.")[1]
    }
    if (gackv && gackv.indexOf("GA1.3.") === 0) {
      gackv = gackv.split("GA1.3.")[1]
    }
    var paramsObj = {
      v: 1,
      _v: "j87",
      a: uuid(),
      t: "event",
      ni: 0,
      ds: "web_GTM-" + gtmReportObj.GTM_ID_SUFFIX + "_15",
      _s: 1,
      dl: window.location.href,
      dp: window.location.pathname,
      ul: "zh-cn",
      de: "UTF-8",
      sd: "24-bit",
      je: 0,
      ec: eventCatagory,
      ea: eventAction,
      el: eventLabel,
      _u: "SCCAAEALAAAAAC~",
      jid: uuid(),
      gjid: uuid(),
      cid: gackv,
      tid: gtmReportObj.TID,
      _r: 1,
      gtm: "2wgbu0" + gtmReportObj.GTM_ID_SUFFIX,
      cd2: gackv,
      cd3: new Date().getTime(), // hitTimeStamp
      z: uuid()
    }
    var res = ""
    for (var key in paramsObj) {
      res += key + "=" + paramsObj[key] + "&"
    }
    var lens = res.length
    if (res.length > 0 && res[lens - 1] === "&") {
      res = res.slice(0, lens - 1) // 鍘绘帀澶氫綑鐨�&
    }
    return res
  }

  /**
   * @description 鍙戦€丟A涓婃姤璇锋眰
   * @param {*} eventCatagory
   * @param {*} eventAction
   * @param {*} eventLabel
   * @return {*}
   */
  function sendGTMRequest(eventCatagory, eventAction, eventLabel) {
    if ("function" !== typeof fetch || "function" !== typeof Headers) {
      return false
    }
    var myHeaders = new Headers()
    myHeaders.append("accept", " */*")
    myHeaders.append("accept-encoding", " gzip, deflate, br")
    myHeaders.append("accept-language", " zh-CN,zh;q=0.9,en;q=0.8")
    myHeaders.append("cache-control", " no-cache")
    myHeaders.append("content-length", " 0")
    myHeaders.append("content-type", " text/plain")
    myHeaders.append("pragma", " no-cache")
    myHeaders.append("sec-fetch-dest", " empty")
    myHeaders.append("sec-fetch-mode", " no-cors")
    myHeaders.append("sec-fetch-site", " cross-site")

    var requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: "",
      mode: "no-cors"
    }

    var params = buildParamsObj2String(eventCatagory, eventAction, eventLabel)

    fetch(
      "https://www.google-analytics.com/j/collect?" + params,
      requestOptions
    )
      .then((response) => response.text())
      .then((result) => console.log(result))
      .catch((error) => console.log("error", error))
  }
  /* GA鍩嬬偣涓婃姤鍏叡鏂规硶 */
  window.wsPayPalSMTGAUtil = {
    sendGTMRequest: sendGTMRequest
  }
  sendGTMRequest("paypal_render_ev", "pageview", "pageview")
})()