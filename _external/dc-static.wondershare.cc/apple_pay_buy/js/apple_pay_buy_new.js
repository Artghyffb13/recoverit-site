(function () {
  var lyb_test_console_switch = getParameter(
    window.location.href,
    "lyb_test_console_switch"
  );
  if (window.VConsole && lyb_test_console_switch === "1") {
    var vConsole = new VConsole();
  }
  var payment_ids = {}
  var PaymentRequest = {
    countryCode: "US",
    currencyCode: "USD",
    merchantCapabilities: [
      "supports3DS",
      "supportsDebit",
      "supportsCredit",
      "supportsEMV",
    ],
    supportedNetworks: [
      "visa",
      "masterCard",
      "amex",
      "discover",
      "chinaUnionPay",
    ],
    total: {
      label: "Wondershare",
      type: "final",
      amount: "",
    },
    requiredShippingContactFields: ["email"],
  };

  var baseUrlAppIdMap = {}; // buy页面对应api请求地址前缀部分+appId map
  var buyUrl = ""; // 点击buy now绑定的购买链接
  var order_id = "";
  var ip = "";
  var country = "";
  var currentOrderInfo = null;
  var userLoginInfo = null; // 用户登录态信息
  var buyPageUrl = getBuyPageUrl();

  /**
   * 重写console.log方法
   * 通过设置isLog来控制是否输出日志
   * 对于object, array引用类型已进行深拷贝，确保打印出的值是执行时的值
   * 重写后在整个程序的生命周期都有效，在程序的所有地方都可以调用
   * 可在程序的第一行就调用，确保后续的console.log改写后的
   * console.trace()为打印程序调用的堆栈，因为改写后打印的值是在改写后的堆栈中
   * 如果觉得太长可设置isLogStack = false
   */
  log = (function (logFunc, isLogStack = false) {
    return function () {
      // console开关
      if (lyb_test_console_switch !== "1") {
        return;
      }
      try {
        var arr = [];
        arr.push(...arguments);
        arr.forEach((item, index) => {
          if (
            Object.prototype.toString.call(item) === "[object Object]" ||
            Object.prototype.toString.call(item) === "[object Array]"
          ) {
            arr[index] = JSON.parse(JSON.stringify(item));
          }
        });
        logFunc.call(console, ...arr);
        isLogStack ? console.trace() : null; // 是否打印堆栈
      } catch (e) {
        console.error(`a log error: ${e}`);
      }
    };
  })(console.log);

  function getJsonStringifyData(params) {
    return JSON.stringify(params);
  }

  /**
   * @description 将buyurl中的method替换成getAppId
   */
  function transBuyurl(url) {
    var method = getParameter(url, "method");
    var newUrl = "";
    log("[APPLE PAY] method", method);
    if (method) {
      var methodKeyVal = "method=" + method;
      newUrl = url.replace(methodKeyVal, "method=getAppId");
    } else {
      var isPureUrl = url.indexOf("?") === -1;
      if (isPureUrl) {
        url += "?method=getAppId";
      } else {
        url += "&method=getAppId";
      }
      newUrl = url;
    }
    return newUrl;
  }

  /**
   * @description 获取url参数
   * @param {String} url
   * @param {String} key
   * @returns
   */
  function getParameter(url, key) {
    var matchArr = url.match(new RegExp("[?&]" + key + "=([^&]*)(&?)", "i"));
    return matchArr && matchArr[1] ? matchArr[1] : null;
  }

  function getCurrentBuyUrlKey(rBuyUrl) {
    if (rBuyUrl) {
      buyUrl = rBuyUrl;
    }
    var pid = getParameter(buyUrl, "pid") || "";
    var license_id = getParameter(buyUrl, "license_id") || "";
    var sku_id = getParameter(buyUrl, "sku_id") || "";
    var sub_lid = getParameter(buyUrl, "sub_lid") || "";
    var coupon_id = getParameter(buyUrl, "coupon_id") || "";
    var activity_id = getParameter(buyUrl, "activity_id") || "";
    var currency = getParameter(buyUrl, "currency") || "";
    var language = getParameter(buyUrl, "language") || "";
    var ver = getParameter(buyUrl, "ver") || "";
    var verify = getParameter(buyUrl, "verify") || "";
    var additional_sku = getParameter(buyUrl, "additional_sku") || "";
    var quick_batch = getParameter(buyUrl, "quick_batch") || "";
    var feature_list = getParameter(buyUrl, "feature_list") || "";
    var feature_qty = getParameter(buyUrl, "feature_qty") || "";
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
      feature_qty;
    return res;
  }

  function handleRedirectUrlParams(redirect_url, redirect_params) {
    if (redirect_url) {
      // 需要模拟form表单提交的参数
      // 解决redirect_url带query参数时，get方式提交表单该部分参数会被忽略的问题
      // 解决方案：将该部分参数与redirect_params参数合并入redirect_params
      if (redirect_url.includes("?")) {
        var params = redirect_url.split("?")[1];
        var pArr = params.split("&");
        var pJson = {};
        for (var p = 0; p < pArr.length; p++) {
          var item = pArr[p];
          var arr = item.split("=");
          var key = arr[0];
          var value = arr[1];
          pJson[key] = value;
        }
        redirect_params = Object.assign({}, redirect_params, pJson);
      }
      if (Object.keys(redirect_params).length > 0) {
        if (redirect_url.indexOf("?") === -1) {
          redirect_url += "?";
        }
        for (var key in redirect_params) {
          redirect_url += key + "=" + redirect_params[key] + "&";
        }
      }
      var lens = redirect_url.length;
      if (redirect_url.substring(lens - 1) === "&") {
        redirect_url = redirect_url.substring(0, redirect_url.length - 1);
      }
    }
    return redirect_url;
  }

  /**
   * @description 重试支付
   * @param {Object} params
   * @returns
   */
  function cartRetry(params) {
    params.operation = "order_retry";
    params.retry = "1";
    var currentBuyUrlKey = getCurrentBuyUrlKey();
    var payPromise = new Promise(function (resolve, reject) {
      // log("[APPLE PAY] start to request order_retry api");
      $.ajax({
        url: baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
          "/sdk/Bootstrap/api_sdk.php",
        type: "post",
        headers: {
          operation: "order_retry",
        },
        data: getJsonStringifyData(params),
        contentType: "application/json",
        dataType: "json",
        xhrFields: {
          // withCredentials: true,
        },
        success: function (result) {
          log("[APPLE PAY] order_retry result", result);
          resolve(result);
        },
        error: function (_, _, errorThrown) {
          console.error("request order_retry api Error:" + errorThrown);
          reject(errorThrown);
        },
      });
    });
    return payPromise;
  }

  /**
   * @description 根据当前BUY页面域名匹配用户中心域名
   * @param
   */
  function getAccountDomain() {
    var domain = "accounts.wondershare.com";
    var pageUrlDomain = window.location.hostname;
    if (pageUrlDomain.indexOf(".wondershare.com") !== -1) {
      domain = "accounts.wondershare.com";
    }
    if (pageUrlDomain.indexOf(".wondershare.cn") !== -1) {
      domain = "accounts.wondershare.cn";
    }
    if (pageUrlDomain.indexOf(".wondershare.cc") !== -1) {
      domain = "accounts.wondershare.cc";
    }
    if (pageUrlDomain.indexOf(".wondershare.de") !== -1) {
      domain = "accounts.wondershare.de";
    }
    if (pageUrlDomain.indexOf(".wondershare.fr") !== -1) {
      domain = "accounts.wondershare.fr";
    }
    if (pageUrlDomain.indexOf(".wondershare.es") !== -1) {
      domain = "accounts.wondershare.es";
    }
    if (pageUrlDomain.indexOf(".wondershare.net") !== -1) {
      domain = "accounts.wondershare.net";
    }
    if (pageUrlDomain.indexOf(".wondershare.it") !== -1) {
      domain = "accounts.wondershare.it";
    }
    if (pageUrlDomain.indexOf(".wondershare.hk") !== -1) {
      domain = "accounts.wondershare.hk";
    }
    if (pageUrlDomain.indexOf(".wondershare.tw") !== -1) {
      domain = "accounts.wondershare.tw";
    }
    if (pageUrlDomain.indexOf(".wondershare.kr") !== -1) {
      domain = "accounts.wondershare.kr";
    }
    if (pageUrlDomain.indexOf(".wondershare.ae") !== -1) {
      domain = "accounts.wondershare.ae";
    }
    if (pageUrlDomain.indexOf(".wondershare.jp") !== -1) {
      domain = "accounts.wondershare.jp";
    }
    if (pageUrlDomain.indexOf(".wondershare.co.jp") !== -1) {
      domain = "accounts.wondershare.co.jp";
    }
    if (pageUrlDomain.indexOf(".wondershare.com.br") !== -1) {
      domain = "accounts.wondershare.com.br";
    }
    return domain;
  }

  /**
   * @description 获取用户登录态信息
   * @param
   */
  function getUserLoginInfo() {
    var loginCode = getParameter(window.location.href, "loginCode");
    var login_code = getParameter(window.location.href, "login_code");
    if (login_code) {
      loginCode = login_code;
    }
    // 如果BUY页面url有loginCode参数，则将该字段值传参给后端处理登录态（loginCode优先）
    // 如果BUY页面url无loginCode参数，则由前端调接口获取用户信息，拿到用户邮箱传参给后端pay接口
    if (loginCode) {
      localStorage.setItem("___ws_apay_buy_login_code___", loginCode);
      userLoginInfo = {
        auth_code: loginCode,
      };
      // 有auth_code时，不需要输入邮箱
      PaymentRequest.requiredShippingContactFields = [];
    } else {
      var accountDomain = getAccountDomain();
      $.ajax({
        url: "https://" + accountDomain + "/api/v3/account",
        type: "get",
        data: {
          detail: 1,
          is_jsonp: 1,
        },
        dataType: "jsonp",
        jsonp: "callback",
        success: function (result) {
          console.log("%c[APPLE PAY] getUserLoginInfo", "color:blue;");
          console.log("[APPLE PAY] getUserLoginInfo email", result.email);
          if (result && result.email) {
            userLoginInfo = {
              billing_email: result.email,
            };
          }
        },
        error: function (_, _, errorThrown) {
          console.error("[APPLE PAY] request getLoginInfo:" + errorThrown);
          // 走到error，说明已经没有登录态了
          userLoginInfo = null;
        },
      });
    }
  }

  function getBuyPageUrl() {
    var href = window.location.href;
    return href.split("?")[0];
  }

  function isCartUrl(href) {
    var res = false;
    if (!href) {
      return false;
    }
    if (href.indexOf("https://store.wondershare.com/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.cn/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.net/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.kr/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.jp/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.it/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.fr/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.es/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.de/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.ae/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.co.jp/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.com.br/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.edrawsoft.com/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.iskysoft.com/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.iskysoft.jp/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.iskysoft.us/") !== -1) {
      res = true;
    }
    if (href.indexOf("https://store.wondershare.co.id/") !== -1) {
      res = true;
    }
    return res;
  }

  /**
   * @description 获取用户ip
   * @returns
   */
  function fetchIp() {
    log("[APPLE PAY] fetchIp");
    var fetchIpPromise = new Promise(function (resolve) {
      // log("[APPLE PAY] start to request get app_id api by domain");
      $.ajax({
        url: "https://i.wondershare.com/api/v1/geoip/country",
        type: "get",
        success: function (result) {
          log("[APPLE PAY] fetchIp", result); // 返回字符串
          resolve(result);
        },
        error: function (_, _, errorThrown) {
          console.error("[APPLE PAY] request fetchIp:" + errorThrown);
        },
      });
    });
    return fetchIpPromise;
  }

  /**
   * @description step 1 根据buy url获取app_id
   * @param {*} buyurl
   * @returns {Promise}
   */
  function getDomainAppIdPromise(buyurl) {
    log("[APPLE PAY] getDomainAppIdPromise");
    var domainAppIdPromise = new Promise(function (resolve) {
      $.ajax({
        url: buyurl,
        type: "get",
        success: function (result) {
          log("[APPLE PAY] getDomainAppIdPromise", result); // 返回字符串
          resolve(result);
        },
        error: function (_, _, errorThrown) {
          console.error(
            "[APPLE PAY] request getDomainAppIdPromise:" + errorThrown
          );
        },
      });
    });
    return domainAppIdPromise;
  }

  /**
   *
   * step 2 加购 获取订单信息
   * @param {*} params
   * @return {*}
   */
  function getInitPromise(params) {
    var initPromise = new Promise(function () {
      log("[APPLE PAY] start to request getInitPromise api(async: false)");
      params.api_method = "index";
      log("[APPLE PAY] getInitPromise params", params);
      var currentBuyUrlKey = getCurrentBuyUrlKey();
      $.ajax({
        url: baseUrlAppIdMap[currentBuyUrlKey].baseUrl + "/api_index.php",
        type: "post",
        data: getJsonStringifyData(params),
        contentType: "application/json",
        dataType: "json",
        xhrFields: {
          withCredentials: true,
        },
        timeout: 3000,
        async: false, // 这个参数至关重要（同步调加购接口）
        success: function (res) {
          log("[APPLE PAY] request getInitPromise response:");
          log(res);
          if (res && res.code == 0 && res.data) {
            if (res.data && res.data.orderInfo && res.data.orderInfo.order_id) {
              currentOrderInfo = res.data.orderInfo;
              order_id = res.data.orderInfo.order_id;
              log("[APPLE PAY] currentOrderInfo", currentOrderInfo);
            }
          }
          if (res && res.code !== 0 && res.msg) {
            console.error(
              "[APPLE PAY] request getInitPromise fail: " + res.msg
            );
          }
        },
        error: function (_, _, errorThrown) {
          console.error(
            "[APPLE PAY] request getInitPromise Error:" + errorThrown
          );
        },
      });
    });
    return initPromise;
  }

  // step 3 获取apple pay session
  function getApplePaySessionPromise(validationURL) {
    var applePaySessionPromise = new Promise(function (resolve) {
      // 请求apple pay session接口
      var currentBuyUrlKey = getCurrentBuyUrlKey();
      var url =
        baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
        "/sdk/Bootstrap/apple_pay_buy_sdk.php?u=" +
        validationURL +
        "&d=" +
        window.location.hostname;
      log("[APPLE PAY] getApplePaySessionPromise url:" + url);
      $.ajax({
        url: url,
        success: function (response) {
          try {
            log(
              "[APPLE PAY] request apple pay session api response:" + response
            );
            resolve(JSON.parse(response));
          } catch (e) {
            console.error(e);
          }
        },
        error: function (_, _, errorThrown) {
          console.error("request apple pay session api Error:" + errorThrown);
        },
      });
    });
    return applePaySessionPromise;
  }

  // step 4 支付
  function getPayPromise(params) {
    var payPromise = new Promise(function (resolve, reject) {
      log("[APPLE PAY] start to request pay api");
      var currentBuyUrlKey = getCurrentBuyUrlKey();
      $.ajax({
        url: baseUrlAppIdMap[currentBuyUrlKey].baseUrl +
          "/sdk/Bootstrap/api_sdk.php",
        type: "post",
        headers: {
          operation: "pay",
        },
        data: getJsonStringifyData(params),
        contentType: "application/json",
        dataType: "json",
        success: function (res) {
          log("[APPLE PAY] request pay api response:");
          log(res);
          resolve(res);
        },
        error: function (_, _, errorThrown) {
          console.error("request pay api Error:" + errorThrown);
          reject(errorThrown);
        },
      });
    });
    return payPromise;
  }

  function getCookie(name) {
    var v = document.cookie.match("(^|;) ?" + name + "=([^;]*)(;|$)")
    return v ? decodeURIComponent(v[2]) : null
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
   * @description 检查是否支持支付方式前置
   * @returns
   */
    function checkSupportPrePay(params) {
      var checkSupportPrePayPromise = new Promise(function (resolve, reject) {
        $.ajax({
          url: baseUrl + "api/v1/payment/support_pre_method",
          type: "post",
          data: getJsonStringifyData(params),
          contentType: "application/json",
          dataType: "json",
          success: function (res) {
            if (res && res.code === 0) {
              resolve(res.data)
            }
          },
          error: function (_, _, errorThrown) {
            reject(errorThrown)
          }
        })
      })
      return checkSupportPrePayPromise
    }
  /**
   * 加购处理逻辑方法
   * 已加购未支付，传order_id则不会重新生成加购单
   */
  function initHandle() {
    const trace_channel = getAffilate()
    log("[APPLE PAY] initHandle(async: false)")
    // Apple Pay鍔犺喘鏃堕渶浼犲弬pay_method: 77鏉ュ尯鍒嗘敮浠樻柟寮�
    var initRequestParams = {
      ip: ip,
      country: country,
      buy_url: buyUrl + "&trace_channel=" + trace_channel,
      buy_page_url: buyPageUrl,
      pay_method: 77,
    };
    // 每次调加购接口，重置currentOrderInfo
    currentOrderInfo = null;
    getInitPromise(initRequestParams);
  }

  /**
   *
   * 根据orderInfo唤起支付表单
   * @param {*} orderInfo
   */
  function applePayHandle(orderInfo) {
    log("[APPLE PAY] applePayHandle", orderInfo);
    PaymentRequest.countryCode = orderInfo.billing_country || "US";
    PaymentRequest.currencyCode = orderInfo.order_currency || "USD";
    PaymentRequest.total.amount = orderInfo.order_amount;

    if (userLoginInfo && userLoginInfo.billing_email) {
      PaymentRequest.shippingContact = {
        emailAddress: userLoginInfo.billing_email,
      };
    }

    // 50 包含普通活动 subtotal 字段取 order_original_price
    var subtotal = orderInfo.order_product_price;
    if (orderInfo.activity_mode === 1) {
      subtotal = orderInfo.order_original_price;
    }
    var vat = orderInfo.order_vat;
    var discount = orderInfo.order_total_discount;
    var lineItems = [];
    var orderProducts = orderInfo.order_products;
    for (var key in orderProducts) {
      var item = orderProducts[key];
      if (item.marking_price > 0) {
        lineItems.push({
          label: item.name,
          amount: item.marking_price,
        });
      } else if (item.marking_price === 0) {
        // 兼容0元试用价格展示
        lineItems.push({
          label: item.name,
          amount: "0",
        });
      }
    }
    if (subtotal) {
      lineItems.push({
        label: "subtotal",
        amount: subtotal,
      });
    }
    if (discount) {
      lineItems.push({
        label: "discount",
        amount: discount,
      });
    }
    if (vat) {
      lineItems.push({
        label: "vat",
        amount: vat,
      });
    }
    log("[APPLE PAY] lineItems", lineItems);
    PaymentRequest.lineItems = lineItems;
    log("[APPLE PAY] PaymentRequest", PaymentRequest);
    log("[APPLE PAY] ApplePaySession", ApplePaySession);

    try {
      log("[APPLE PAY] new ApplePaySession 3");
      // create Apple Pay session
      var paymentSession = new ApplePaySession(3, PaymentRequest);
    } catch (err) {
      // 异常处理
      console.error(err);
      ApplePaySession.abort();
    }

    log("[APPLE PAY] paymentSession.begin()");
    paymentSession.begin();

    // merchant validation
    paymentSession.onvalidatemerchant = function (event) {
      var applePaySessionPromise = getApplePaySessionPromise(
        event.validationURL
      );

      // once the merchant is validated, the payment sheet is displayed
      applePaySessionPromise.then(function (merchantSession) {
        // log("[APPLE PAY] onvalidatemerchant merchantSession", merchantSession);
        paymentSession.completeMerchantValidation(merchantSession);
      });
    };

    // payment method authorization
    paymentSession.onpaymentauthorized = function (event) {
      var currentBuyUrlKey = getCurrentBuyUrlKey();
      var orderId = orderInfo.order_id;
      var payment = event.payment;
      var token = payment.token;
      var params = {
        operation: "pay",
        app_id: baseUrlAppIdMap[currentBuyUrlKey].appId, // appId
        payment_id: 77,
        // billing_email: payment.shippingContact.emailAddress,
        order_id: orderId,
        buy_page_url: buyPageUrl,
      };
      // 登录态支持auth_code场景
      if (userLoginInfo && userLoginInfo.auth_code) {
        params.auth_code = userLoginInfo.auth_code;
      } else {
        params.billing_email = payment.shippingContact.emailAddress;
      }
      if (token && token.paymentData) {
        var paymentData = token.paymentData;
        if (paymentData.data) {
          params.apple_data = paymentData.data;
        }
        if (paymentData.signature) {
          params.apple_signature = paymentData.signature;
        }
        if (paymentData.header) {
          var paymentDataHeader = paymentData.header;
          if (paymentDataHeader.ephemeralPublicKey) {
            params.apple_ephemeral_public_key =
              paymentDataHeader.ephemeralPublicKey;
          }
          if (paymentDataHeader.publicKeyHash) {
            params.apple_public_key_hash = paymentDataHeader.publicKeyHash;
          }
          if (paymentDataHeader.transactionId) {
            params.apple_transaction_id = paymentDataHeader.transactionId;
          }
        }
      }

      log("[APPLE PAY] getPayPromise params", params);
      var payPromise = getPayPromise(params);

      payPromise
        .then(function (res) {
          log("[APPLE PAY] payPromise res", res);
          if (res && res.data && res.data.redirect_url) {
            if (res.code !== 0) {
              // 支付失败，跳转失败页
              console.error("[APPLE PAY] payPromise error");
              if (res.msg) {
                console.error(res.msg);
              }
              paymentSession.completePayment(ApplePaySession.STATUS_FAILURE);
            } else {
              paymentSession.completePayment(ApplePaySession.STATUS_SUCCESS);
            }

            log("[APPLE PAY] res.data.redirect_url", res.data.redirect_url);
            log(
              "[APPLE PAY] res.data.redirect_params",
              res.data.redirect_params
            );

            // 跳转成功（失败）页
            if (!res.data.redirect_params && res.data.redirect_type === "get") {
              window.location.href = res.data.redirect_url;
            } else {
              // 模拟表单跳转
              var redirect_url = handleRedirectUrlParams(
                res.data.redirect_url,
                res.data.redirect_params
              );
              log("[APPLE PAY] redirect_url", redirect_url);
              window.location.href = redirect_url;
            }
          } else if (res && res.code !== 0) {
            console.error("[APPLE PAY] payPromise error");
            if (res.msg) {
              console.error(res.msg);
            }
            paymentSession.completePayment(ApplePaySession.STATUS_FAILURE);
          } else {
            console.error("payPromise error");
            paymentSession.completePayment(ApplePaySession.STATUS_FAILURE);
          }
        })
        .catch(function (err) {
          console.error("payPromise error");
          console.error(err);
          paymentSession.completePayment(ApplePaySession.STATUS_FAILURE);
        });
    };

    paymentSession.oncancel = function () {
      console.log("[APPLE PAY] oncancel");
      var currentBuyUrlKey = getCurrentBuyUrlKey();
      var appId = baseUrlAppIdMap[currentBuyUrlKey].appId;
      cartRetry({
        order_id: order_id,
        app_id: appId,
        retry_type: "applepay_cancel",
      });
    };
  }

  function beginApplePayFromButton() {
    log("[APPLE PAY] beginApplePayFromButton");
    initHandle();
    log("[APPLE PAY] currentOrderInfo", currentOrderInfo);
    applePayHandle(currentOrderInfo);
  }

  function getDomainAppIdByBuyUrl(buyUrl) {
    if (!buyUrl) {
      return;
    }
    log("[APPLE PAY] buyUrl", buyUrl);
    var getAppIdUrl = transBuyurl(buyUrl);
    log("[APPLE PAY] getAppIdUrl", getAppIdUrl);
    var domainAppIdPromise = getDomainAppIdPromise(getAppIdUrl);
    domainAppIdPromise.then(function (res) {
      var webSite = res.web_site;
      var appId = res.app_id;
      if (webSite && appId) {
        // 其他不支持苹果支付的appId替换为支持苹果支付的appId（内部测试）
        if (lyb_test_console_switch === "1") {
          // 40购物车appId替换
          // if (appId === "299107311645911") {
          //   appId = "231052537720156";
          // }
          // // 50购物车appId替换
          // if (appId === "258997177023725") {
          //   appId = "252412253650322";
          // }
        }
        var baseUrl = webSite + "shop" + appId;
        var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl);
        baseUrlAppIdMap[currentBuyUrlKey] = {
          baseUrl: baseUrl,
          appId: appId,
        };
        log("[APPLE PAY] baseUrlAppIdMap", baseUrlAppIdMap);
      }
    });
  }

  // 循环遍历所有购买链接a标签，并在下方创建applepay button元素
  function loopBuyNowElesAndCreateApplePayBtns() {
    var allLinks = document.querySelectorAll("a");
    // 兼容性问题，用原生for循环解决，不用forEach
    for (var i = 0; i < allLinks.length; i++) {
      var item = allLinks[i];
      var href = item.href || "";
      // 购买链接（PayPal快捷购买链接不需要创建applepay button元素）
      if (isCartUrl(href) && href.indexOf("&flush=paypal") === -1 && $(item).css("display") !== "none") {
        var apButton = document.createElement("button");
        $(apButton).prop({
          class: "apple-pay-button apple-pay-button-hidden",
        });
        $(apButton).attr("buy-url", href);
        $(apButton).attr("buy-key", i);
        $(item).after(apButton);
      }
    }
  }

  /**
   * 循环遍历苹果支付按钮调接口，提前获取接口域名和appId
   *
   */
  function loopApplePayBtnAndGetAppId(pageLoadFlag) {
    log("[APPLE PAY] loopApplePayBtnAndGetAppId");
    var allApplePayBtns = document.querySelectorAll(".apple-pay-button");
    for (var i = 0; i < allApplePayBtns.length; i++) {
      if ($(allApplePayBtns[i]).attr("buy-url")) {
        buyUrl = $(allApplePayBtns[i]).attr("buy-url");
        if (pageLoadFlag) {
          var siblingsBuyNowEle = $(allApplePayBtns[i]).siblings("a");
          if (siblingsBuyNowEle && siblingsBuyNowEle.length > 0) {
            var buyNowEle = siblingsBuyNowEle[0];
            var buyNowHref = $(buyNowEle).attr("href");
            if (buyNowHref && isCartUrl(buyNowHref) && buyNowHref !== buyUrl) {
              $(allApplePayBtns[i]).attr("buy-url", buyNowHref);
              buyUrl = buyNowHref;
            }
          }
        }
        log("[APPLE PAY] buyUrl", buyUrl);
        var getAppIdUrl = transBuyurl(buyUrl);
        log("[APPLE PAY] getAppIdUrl", getAppIdUrl);
        // 闭包，将buyUrl留在内存里
        (function (buyUrl) {
          var domainAppIdPromise = getDomainAppIdPromise(getAppIdUrl);
          domainAppIdPromise.then(function (res) {
            var webSite = res.web_site;
            var appId = res.app_id;
            if (webSite && appId) {
              // 其他不支持苹果支付的appId替换为支持苹果支付的appId（内部测试）
              if (lyb_test_console_switch === "1") {
                // 40购物车appId替换
                // if (appId === "299107311645911") {
                //   appId = "231052537720156";
                // }
                // // 50购物车appId替换
                // if (appId === "258997177023725") {
                //   appId = "252412253650322";
                // }
              }
              var baseUrl = webSite + "shop" + appId;
              var currentBuyUrlKey = getCurrentBuyUrlKey(buyUrl);
              baseUrlAppIdMap[currentBuyUrlKey] = {
                baseUrl: baseUrl,
                appId: appId,
              };
              log("[APPLE PAY] baseUrlAppIdMap", baseUrlAppIdMap);
            }
          });
        })(buyUrl);
      }
    }
  }

  function hiddenHandle(verify) {
    $(".apple-pay-button").each(function () {
      // 如果父级元素display none
      if ($(this).parents(":hidden") && $(this).parents(":hidden").length > 0) {
        var _this = this;
        var hiddenEles = $(this).parents(":hidden");
        console.log("hiddenEles", hiddenEles);
        for (var i = 0; i < hiddenEles.length; i++) {
          var hiddenEle = hiddenEles[i];
          // 创建一个MutationObserver对象
          var observer = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
              console.log(mutation.type);
              if (mutation.type === "attributes") {
                console.log($(hiddenEle));
                if ($(hiddenEle).css("display") !== "none") {
                  // 隐藏 -> 显示
                  $(_this).removeClass("apple-pay-button-hidden");
                }
              }
            });
          });
          // 配置MutationObserver对象
          var config = {
            attributes: true,
            childList: true,
            characterData: true,
          };
          // 传入目标节点和配置对象，开始监听
          observer.observe(hiddenEle, config);
        }
      } else {
        $(this).removeClass("apple-pay-button-hidden");
      }

      if(verify){
        const _buy_key = $(this).attr('buy-key')
        // console.log(payment_ids,_buy_key)
        // alert(_buy_key,JSON.stringify(payment_ids))
        if(payment_ids[_buy_key]&&payment_ids[_buy_key].includes('77')){
          $(this).removeClass('apple-pay-button-hidden')
        }else{
          $(this).addClass('apple-pay-button-hidden')
        }
      }
    });
  }

  // does this browser support Apple Pay
  if (!window.ApplePaySession) {
    var errorInfo =
      "Apple Pay is not supported: window.ApplePaySession undefined.";
    return console.error(errorInfo);
  }

  var canMakePayments = ApplePaySession.canMakePayments();

  if (!canMakePayments) {
    var errorInfo =
      "Apple Pay is not supported: window.ApplePaySession exsit, but ApplePaySession.canMakePayments() return false.";
    return console.error(errorInfo);
  }

    // 循环遍历所有购买链接a标签，并在下方创建applepay button元素
    function handleGetAllUrls(type, abLabel) {
      var allLinks = document.querySelectorAll("a")
  
      var _allLinksObj = {}
      var _allLinksToServerObj = {}
      var _realUrlAbtesting = ""
      // 兼容性问题，用原生for循环解决，不用forEach
      for (var i = 0; i < allLinks.length; i++) {
        var item = allLinks[i]
        var href = item.href || ""
        if (
          isCartUrl(href) &&
          href.indexOf("&flush=paypal") === -1 &&
          $(item).css("display") !== "none"
        ) {
          _allLinksObj[i] = href
          // 去除price中的非数字内容
          _allLinksToServerObj[i] = {
            price: '123',
            url: href
          }
          // baseUrl = is_dev
          //   ? "https://store.wondershare.com/"
          //   : href.split("index.php")[0]
          baseUrl = href.split("index.php")[0]
  
          if (type == "createBtn") {
            // // 所有购买链接增加ab标识
            // // eslint-disable-next-line no-undef
            // var _ab = ""
            // if (abLabel != "not_ab") {
            //   _ab =
            //     href.indexOf("url_ab_testing=") > -1
            //       ? ""
            //       : (href.indexOf("?") > -1 ? "&" : "?") +
            //         "url_ab_testing=" +
            //         (abLabel == "A" ? _ab_testing.A : _ab_testing.B)
            // }
  
            // href = href + _ab + "&auth_code=" + _auth_code
            // // 获取href中的url_ab_testing参数
            // _realUrlAbtesting =
            //   href.split("url_ab_testing=") &&
            //   href.split("url_ab_testing=")[1] &&
            //   href.split("url_ab_testing=")[1].length
            //     ? href.split("url_ab_testing=")[1].split("&")[0]
            //     : ""
  
            // $(item).attr("href", href)
            // let _pay_id = payment_ids[i][0]
  
            // if (
            //   (abLabel === "B" || abLabel === "not_ab") &&
            //   buy_urls[i] &&
            //   payment_ids[i] &&
            //   payment_ids[i].length &&
            //   _pay_id
            // ) {
            //   var apButton
            //   // 亚马逊支付
            //   // if (payment_ids[i][0] == 35) {
            //   if (payment_ids[i].includes("35") && country == "JP") {
            //     apButton = document.createElement("div")
            //     $(apButton).prop({
            //       class:
            //         "pre-pay-button pre-pay-button-35" + " pre-pay-button-hidden",
            //       id: "AmazonPayButton" + i
            //     })
            //     _pay_id = "35"
            //   } else if (payment_ids[i].includes("65") && country == "KR") {
            //     apButton = document.createElement("a")
            //     href = href + "&flush=naverpay"
            //     $(apButton).prop({
            //       class:
            //         "pre-pay-button pre-pay-button-65" + " pre-pay-button-hidden"
            //     })
            //     _pay_id = "65"
            //   } else {
            //     apButton = document.createElement("a")
            //     $(apButton).prop({
            //       class:
            //         "pre-pay-button pre-pay-button-" +
            //         _pay_id +
            //         " pre-pay-button-hidden"
            //     })
            //   }
  
            //   $(apButton).attr("href", href)
            //   $(apButton).attr("target", "_blank")
            //   $(apButton).attr("a-key", i)
            //   $(apButton).attr("buy-key", _pay_id)
            //   // 移除 $(item) a-key为 i 的兄弟元素
            //   // $(item).siblings("[a-key=" + i + "]").remove()
            //   $(item).after(apButton)
            //   // 需要加载第三方sdk的不在这里报,目前只有日本
            //   if (country != "JP") {
            //     if (window.cart_sensors) {
            //       const startTime = performance.timing.navigationStart
            //       window.cart_sensors.sensorsClick({
            //         click_type: "web_buypage_paymethod_loading",
            //         payment_method: payMap[_pay_id],
            //         loading_time: new Date().getTime() - startTime
            //       })
            //     }
            //   }
            // }
          }
        }
      }
      return {
        buy_urls: _allLinksObj,
        buy_urls_to_server: _allLinksToServerObj,
      }
    }
  function main() {

    loopBuyNowElesAndCreateApplePayBtns();
    hiddenHandle();
    // 购买链接mock数据
    var wsApplePayMockBuyUrl = getParameter(window.location.href, "buy-url");
    if (wsApplePayMockBuyUrl && $("#sssppp")) {
      $("#sssppp").attr("buy-url", decodeURIComponent(wsApplePayMockBuyUrl));
    }

    getUserLoginInfo();

    var fetchIpPromise = fetchIp();
    fetchIpPromise.then(function (res) {
      log("[APPLE PAY] fetch ip res", res);
      if (res.data) {
        ip = res.data.ip;
        var wsApayMockIpFromUrl = getParameter(
          window.location.href,
          "___ws_apay_mock_ip___"
        );
        if (wsApayMockIpFromUrl) {
          localStorage.setItem("___ws_apay_mock_ip___", wsApayMockIpFromUrl);
        }
        var wsApayMockIpFromLocal = localStorage.getItem("___ws_apay_mock_ip___");
        if (wsApayMockIpFromLocal) {
          ip = wsApayMockIpFromLocal;
        }
        country = res.data.country;
        log("[APPLE PAY] fetch ip", ip);
        log("[APPLE PAY] fetch country", country);

        var obj = handleGetAllUrls()
        buy_urls = obj.buy_urls
        buy_urls_to_server = obj.buy_urls_to_server
        return checkSupportPrePay({
          buy_urls: buy_urls_to_server,
          country: country
        })
      }
    }).then(function (data) {
      // // 创建按钮
      if(data){
        payment_ids = data

       hiddenHandle('verify');
      }
    })
;

    try {
      // 无论是价格本地化Buy页面还是非价格本地化Buy页面，均调整为在页面onload回调去渲染smt
      if (price_list_json && price_list_json.length > 0) {
        loopApplePayBtnAndGetAppId(true);
        // 监听input（包括checkbox）勾选状态变化（可能需要SMT与Buy Now按钮购买链接对比，不同则需要重新渲染）
        $("input").change(function () {
          loopApplePayBtnAndGetAppId(true);
        })
        // 监听select状态变化（可能需要SMT与Buy Now按钮购买链接对比，不同则需要重新渲染）
        $("select").change(function () {
          loopApplePayBtnAndGetAppId(true);
        })
      } else {
        loopApplePayBtnAndGetAppId();
      }
    } catch (_) {
      console.error("[SMT] failed to fetch price_list_json");
      loopApplePayBtnAndGetAppId();
    }
    // loopApplePayBtnAndGetAppId();

    $(".apple-pay-button").on("click", function (e) {
      // preventing form submission
      e.preventDefault();
      log("[APPLE PAY] click");
      buyUrl = $(this).attr("buy-url");
      log("[APPLE PAY] buyUrl", buyUrl);

      var currentBuyUrlKey = getCurrentBuyUrlKey();
      var baseUrlAppId = baseUrlAppIdMap[currentBuyUrlKey];
      if (!baseUrlAppId.appId || !baseUrlAppId.baseUrl) {
        var getAppIdUrl = transBuyurl(buyUrl);
        log("[APPLE PAY] getAppIdUrl", getAppIdUrl);
        var domainAppIdPromise = getDomainAppIdPromise(getAppIdUrl);
        domainAppIdPromise.then(function (res) {
          var webSite = res.web_site;
          var appId = res.app_id;
          if (webSite && appId) {
            // 其他不支持苹果支付的appId替换为支持苹果支付的appId（内部测试）
            if (lyb_test_console_switch === "1") {
              // 40购物车appId替换
              // if (appId === "299107311645911") {
              //   appId = "231052537720156";
              // }
              // // 50购物车appId替换
              // if (appId === "258997177023725") {
              //   appId = "252412253650322";
              // }
            }
            var baseUrl = webSite + "shop" + appId;
            var currentBuyUrlKey = getCurrentBuyUrlKey();
            baseUrlAppIdMap[currentBuyUrlKey] = {
              baseUrl: baseUrl,
              appId: appId,
            };
            log("[APPLE PAY] baseUrlAppIdMap", baseUrlAppIdMap);
            beginApplePayFromButton();
          }
        });
      } else {
        beginApplePayFromButton();
      }
    });

  }

  function onloadFunc() {
    if (lyb_test_console_switch === "1") {
      // alert("onloadFunc");
    }
    if (window.attachEvent) {
      window.attachEvent("onload", function () {
        console.log("page loaded");
        main();
      });
    } else {
      window.addEventListener(
        "load",
        function () {
          console.log("page loaded");
          main();
        },
        false
      );
    }
  }

  onloadFunc();

  window.addEventListener(
    "message",
    function (event) {
      // console.log("event", event);
      // 监听登录postMessage回调去获取登录态，paypal的postMessage回调不去获取登录态
      if (event && event.data && event.origin.indexOf("paypal") === -1) {
        getUserLoginInfo();
      }
    },
    false
  );

  window.wsApplePayBuyApi = {
    getDomainAppIdByBuyUrl: getDomainAppIdByBuyUrl,
    loopApplePayBtnAndGetAppId: loopApplePayBtnAndGetAppId
  };
})();