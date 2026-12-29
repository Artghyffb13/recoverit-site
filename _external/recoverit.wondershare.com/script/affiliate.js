//affiliate
ready_cookie();set_init_href();function set_buy_href(e){var d=$("#"+e).attr("href");var a=0;if(typeof(d)=="undefined"||d==""){d=$("#"+e).val();a=1}var c=getCookie("last_linkid");var b="";if(typeof(c)!="undefined"&&c!=""){b="&lang="+c}if(a==1){$("#"+e).val(d+b)}else{$("#"+e).attr("href",d+b)}}function set_init_href(){set_buy_href("form_a");set_buy_href("s11");set_buy_href("payment_url");set_buy_href("paypal_buy");set_buy_href("buy_url");set_buy_href("swreg_url");for(var a=1;a<6;a++){set_buy_href("buy_swreg_"+a)}for(var a=1;a<5;a++){set_buy_href("buy-"+a)}}function ready_cookie(){var a=getParameter(window.location.href,"src");if(a!=null){SetCookie("last_linkid",a,".wondershare.com");SaveCookie(a)}}function getCookie(c){var d=document.cookie.split("; ");for(var b=0;b<d.length;b++){var a=d[b].split("=");if(a[0]==c){return unescape(a[1])}}}function getParameter(b,a){var c=b.match(new RegExp("[?&]"+a+"=([^&]*)(&?)","i"));if(c?c[1]:c==null){return c?c[1]:c}}function SetCookie(b,d,a){var c=60;var e=new Date();e.setTime(e.getTime()+c*24*60*60*1000);document.cookie=b+"="+escape(d)+";expires="+e.toGMTString()+"; domain="+a+";path=/"}function SaveCookie(c){var d=getCookie("Affilate_Cookies");var a=new Date();var b=a.getTime();if(typeof(d)!="undefined"&&d!=""){is_exist_cookie(d,c,b)}else{d="affilate="+c+"&time="+b;SetCookie("Affilate_Cookies",d,".wondershare.com")}}function is_exist_cookie(d,l,b){var e=d.split("||");var j="";var a=0;for(var c=0;c<e.length;c++){var h=e[c].split("&");var g=h[0].split("=");var f=h[1].split("=");if(g[1]==l){var k=b;a=1}else{var k=f[1]}if(b>(k+(60*24*60*60*1000))){continue}if(c==0){j="affilate="+g[1]+"&time="+k}else{if(j.replace(/(^\s*)|(\s*$)/g,"")!=""){j+="||affilate="+g[1]+"&time="+k}else{j="affilate="+g[1]+"&time="+k}}}if(a==0){if(j.replace(/(^\s*)|(\s*$)/g,"")!=""){j+="||affilate="+l+"&time="+b}else{j="affilate="+l+"&time="+b}}SetCookie("Affilate_Cookies",j,".wondershare.com")};

// tradedoubler
ready_cookie_tradedoubler();
function ready_cookie_tradedoubler() {
    var a = getParameter(window.location.href, "tduid");
    var b = document.referrer;
    if (a != null && b.indexOf('clk.tradedoubler.com') >= 0) {
        SetCookie_customer("TRADEDOUBLER", a, ".wondershare.com", 365);
        SaveCookie('tradedoubler')
    }
}
function SetCookie_customer(b, d, a, days) {
    var c = days ? days : 60;
    var e = new Date();
    e.setTime(e.getTime() + c * 24 * 60 * 60 * 1000);
    document.cookie = b + "=" + escape(d) + ";expires=" + e.toGMTString() + "; domain=" + a + ";path=/"
}

// ga keywords rank
if (document.referrer.match(/google\.([a-zA-Z]{2,5})/gi) && document.referrer.match(/cd/gi)) {
var myString = document.referrer;
var r = myString.match(/cd=(.*?)&/);
var rank = parseInt(r[1]);
var kw = myString.match(/q=(.*?)&/);
var engine = myString.split('/')[2];

if (kw[1].length > 0) {
var keyWord = decodeURI(kw[1]);
} else {
keyWord = "(not provided)";
}

var pn = document.location.pathname;
_gaq.push(['_trackEvent', engine, keyWord, pn, rank, true]);
}
 
//iframe tracker
(function($){
	$.fn.iframeTracker = function(handler){
		$.iframeTracker.handlersList.push(handler);
		$(this)
			.bind('mouseover', {handler: handler}, function(e){
				e.data.handler.over = true;
				try{ e.data.handler.overCallback(this); } catch(ex){}
			})
			.bind('mouseout',  {handler: handler}, function(e){
				e.data.handler.over = false;
				$.iframeTracker.focusRetriever.focus();
				try{ e.data.handler.outCallback(this); } catch(ex){}
			});
	};
	$.iframeTracker = {
		focusRetriever: null,
		focusRetrieved: false,
		handlersList: [], 
		isIE8AndOlder: false, 
		init: function(){
			try{
				if( $.browser.msie == true && $.browser.version < 9 ){
					this.isIE8AndOlder = true;
				}
			} catch(ex){
				try{
					var matches = navigator.userAgent.match(/(msie) ([\w.]+)/i);
					if( matches[2] < 9 ){
						this.isIE8AndOlder = true;
					}
				} catch(ex2){}
			}
			$(window).focus();
			$(window).blur(function(e){
				$.iframeTracker.windowLoseFocus(e);
			});
			$('body').append('<div style="position:fixed; top:0; left:0; overflow:hidden;"><input style="position:absolute; left:-300px;" type="text" value="" id="focus_retriever" readonly="true" /></div>');
			this.focusRetriever = $('#focus_retriever');
			this.focusRetrieved = false;
			$(document).mousemove(function(e){
				if( document.activeElement && document.activeElement.tagName == 'IFRAME' ){
					$.iframeTracker.focusRetriever.focus();
					$.iframeTracker.focusRetrieved = true;
				}
			});
			if( this.isIE8AndOlder ){
				this.focusRetriever.blur(function(e){
					e.stopPropagation();
					e.preventDefault();
					$.iframeTracker.windowLoseFocus(e);
				});
			}
			if( this.isIE8AndOlder ){
				$('body').live('click',function(e){ $(window).focus(); });
				$('form').live('click',function(e){ e.stopPropagation(); });
				try{
					$('body').on('click', 'form', function(e){ e.stopPropagation(); });
				} catch(ex){
					console.log("[iframeTracker] Please update jQuery to 1.7 or newer. (exception: " + ex.message + ")");
				}
			}
		},
		windowLoseFocus: function(event){
			for(var i in this.handlersList){
				if( this.handlersList[i].over == true ){
					try{ this.handlersList[i].blurCallback(); } catch(ex){}
				}
			}
		}
	};
	$(document).ready(function(){
		$.iframeTracker.init();
	});
})(jQuery);
