(function(){
  var dialogueName = 'Join over 100 million users today! '
  var dialogueTips = 'Sign up and join Wondershare to unleash your creativity anytime, anywhere.'
  var dialogueBtnName = 'Get started'
  var closeShow = 0
  function dialogueShow() {
    var bodyContent = document.querySelector('body')
    var $mutationObserver = new MutationObserver(obsCallback)
    obs()
    obstruct()
    function obstruct() {
      if(!/Mobi|Android|iPhone/i.test(navigator.userAgent)){//判断不是手机端
        window.dataLayer.push({ //触发弹窗数据上报
          event: 'chrome_sign_in_prompt',
          event_action: 'popup_shown'
        })
        //阿语样式调整
        if(location.host.indexOf('wondershare.ae') > 0){
          bodyContent.insertAdjacentHTML('beforeend','<style>#dialogue-close{right:auto!important;left:8px!important}.res-btn + .res-icon{margin:0 10px 0 8px!important}</style>')
        }
        bodyContent.insertAdjacentHTML('beforeend','<style>.default-btn:hover{background-color:#006BDE!important}.default-btn:active{background-color:#005CBE!important}.res-icon{width:40px;height:40px;display:flex; align-items: center;justify-content: center;border-radius:80px;border: 1px solid rgba(0, 0, 0, 0.24)}.res-icon:hover{background-color:rgba(0, 0, 0, 0.04);}</style><div id="dialogue-box" style="border-radius:8px;background-color:#fff;padding:36px 20px 24px;position: fixed;right:24px;top:60px;z-index:9999;width:380px;box-shadow:0 0 0 1px #dadce0">'+
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" id="dialogue-close" style="position: absolute;top:8px;right:8px;cursor:pointer">'+
  '<path fill-rule="evenodd" clip-rule="evenodd" d="M15.0326 4.3371C15.3255 4.04421 15.8003 4.04421 16.0932 4.3371C16.3861 4.63 16.3861 5.10487 16.0932 5.39776L11.276 10.215L16.0933 15.0324C16.3862 15.3253 16.3862 15.8001 16.0933 16.093C15.8004 16.3859 15.3255 16.3859 15.0326 16.093L10.2153 11.2757L5.398 16.093C5.10511 16.3859 4.63024 16.3859 4.33735 16.093C4.04445 15.8001 4.04445 15.3253 4.33735 15.0324L9.15465 10.215L4.33737 5.39776C4.04448 5.10487 4.04448 4.63 4.33737 4.3371C4.63026 4.04421 5.10514 4.04421 5.39803 4.3371L10.2153 9.15439L15.0326 4.3371Z" fill="black" fill-opacity="0.48"/>'+
  '</svg>'+   
 '<div style="font-size:16px;font-weight:700;color:#000;line-height:20px;">'+dialogueName+'</div>'+
  '<div style="padding:12px 0 24px;font-size:14px;line-height:18px;color:rgba(0, 0, 0, .72)">'+dialogueTips+'</div>'+
  '<div style="display:flex;align-items: center;">'+
    '<button style="height:40px;width:140px;border-radius:8px;text-align: center;background-color:#007BFF;cursor: pointer;font-size:14px;color:#fff;border:none;" class="res-btn default-btn" data-type="default">'+dialogueBtnName+'</button>'+
    '<div class="res-icon" style="margin-left:16px;cursor: pointer;"><img src="https://images.wondershare.com/images2023/google-logo.svg" alt="google" class="res-btn"  data-type="google"></div>'+
    '<div class="res-icon" style="margin-left:8px;cursor: pointer;"><img src="https://images.wondershare.com/images2023/apple-logo.svg" alt="apple" class="res-btn" data-type="apple"></div>'+
    '<div class="res-icon" style="margin-left:8px;cursor: pointer;"><img src="https://images.wondershare.com/images2023/facebook-logo.svg" alt="facebook" class="res-btn" data-type="facebook"></div>'+
    '<div class="res-icon" style="margin-left:8px;cursor: pointer;"><img src="https://images.wondershare.com/images2023/twitter-logo.svg" alt="twitter" class="res-btn" data-type="twitter"></div>'+
  '</div>'+
'</div>')
    }
    }
    function obs() {
      $mutationObserver.observe(bodyContent, { childList: true, subtree: true })
    }
    function obsCallback() {
      $mutationObserver.disconnect()
      var dialogueBox = document.querySelector('#dialogue-box')
      var closeBtn = document.querySelector('#dialogue-close')
      var dialogueBtn = document.querySelectorAll('.res-btn')
      if(closeBtn){
        closeBtn.onclick = function() {
          window.dataLayer.push({ //点击关闭数据上报
            event: 'chrome_sign_in_prompt',
            event_action: 'popup_close'
          })
          document.querySelector('#dialogue-box').remove()
          closeShow = 1
          loginAction()
        }
      }
      if(dialogueBtn){
        var sourceVal = '',dataHref = 'https://accounts.wondershare.com',langVal = '',hrefVal = ''
          if(document.querySelector('.login-link')){
            sourceVal = document.querySelector('.login-link').getAttribute('data-source') || ''
            dataHref = document.querySelector('.login-link').getAttribute('data-href').replace(/\/$/, "")
            langVal = document.querySelector('.login-link').getAttribute('data-lang') || ''
          }
         var extraVal = btoa(JSON.stringify({"from_scene":"pop_login"}))
         dialogueBtn.forEach(function(element){
          element.onclick = function(){
            var typeVal = this.getAttribute('data-type'),actionVal = ''
            switch(typeVal){
              case 'default':
               actionVal = 'click_to_register_wsid'
               break
              case 'google':
                actionVal = 'sign_in_with_google_account'
                break
              case 'apple':
                actionVal = 'sign_in_with_apple_id'
                break
              case 'facebook':
                actionVal = 'sign_in_with_facebook'
                break
              case 'twitter':
                actionVal = 'sign_in_with_twitter'
            } 
            window.dataLayer.push({ //点击注册数据上报
              event: 'chrome_sign_in_prompt',
              event_action: actionVal
            })
              if(typeVal === 'default'){//点击常规注册
                  hrefVal  = dataHref + '/web/register-new?lang='+ langVal+'&redirect_uri='+encodeURIComponent(window.location.href)+'&source='+sourceVal+'&site='+location.hostname+'&verify=no&extra='+extraVal
                }else{//第三方登录
                  hrefVal = dataHref + '/api/v3/social/login/'+typeVal+'?lang='+langVal+'&redirect_url='+encodeURIComponent(window.location.href)+'&source='+sourceVal+'&site='+location.hostname+'&verify=no&extra='+extraVal
                }
              window.location.href = hrefVal
          }
        });
    }
  
  }
  }
  document.addEventListener('onetapNodisplay',loginAction)
  function loginAction(){
    var gaId = handleCookie('_gid')
    ajax({
      url:"https://event.wondershare.com/api/v3/market/register/conf?ga_id="+gaId+'&close_show='+closeShow,
      type:'get',
      dataType:'json',
      timeout:10000,
      contentType:"application/json",
      success:function(data){
        if(data.data.show){//弹窗可出现
          dialogueName = data.data.title || dialogueName
          dialogueTips = data.data.content || dialogueTips
          dialogueBtnName = data.data.button_txt || dialogueBtnName
          dialogueShow()
        }
      },
      //异常处理
      error:function(e){
          console.log(e);
      }
  })
  }
  function ajax(options){
    options = options ||{};  //调用函数时如果options没有指定，就给它赋值{},一个空的Object
    options.type=(options.type || "GET").toUpperCase();/// 请求格式GET、POST，默认为GET
    options.dataType=options.dataType || "json";    //响应数据格式，默认json

    var params=formatParams(options.data);//options.data请求的数据

    var xhr;

    //考虑兼容性
    if(window.XMLHttpRequest){
        xhr=new XMLHttpRequest();
    }else if(window.ActiveObject){//兼容IE6以下版本
        xhr=new ActiveXobject('Microsoft.XMLHTTP');
    }

    //启动并发送一个请求
    if(options.type=="GET"){
        xhr.open("GET",options.url+"?"+params,true);
        xhr.send(null);
    }else if(options.type=="POST"){
        xhr.open("post",options.url,true);

        //设置表单提交时的内容类型
        //Content-type数据请求的格式
        xhr.setRequestHeader("Content-type","application/x-www-form-urlencoded");
        xhr.send(params);
    }

    //    设置有效时间
    setTimeout(function(){
        if(xhr.readySate!=4){
            xhr.abort();
        }
    },options.timeout)

    xhr.onreadystatechange=function(){
        if(xhr.readyState==4){
            var status=xhr.status;
            if(status>=200&& status<300 || status==304){
              options.success&&options.success(JSON.parse(xhr.responseText),xhr.responseXML);
            }else{
                options.error&&options.error(status);
            }
        }
    }
}

//格式化请求参数
function formatParams(data){
    var arr=[];
    for(var name in data){
        arr.push(encodeURIComponent(name)+"="+encodeURIComponent(data[name]));
    }
    arr.push(("v="+Math.random()).replace(".",""));
    return arr.join("&");

}
  //获取cookie
  function handleCookie(c_name) {
    if (document.cookie.length > 0) {
      var c_start = document.cookie.indexOf(c_name + '=')
      if (c_start != -1) {
          c_start = c_start + c_name.length + 1
          var c_end = document.cookie.indexOf(';', c_start)
          if (c_end == -1) c_end = document.cookie.length
          return decodeURIComponent(document.cookie.substring(c_start, c_end))
      }
    }
  }
})()