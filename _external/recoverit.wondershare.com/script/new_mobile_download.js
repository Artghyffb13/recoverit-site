/**
 * mobile Page download package js
 * @author shuyh
 */
 $(document).ready(function() {
	if ($.mobile_download.isMobile()) {
		var language_arr = ['de','es','br','fr','it','nl'];
		var path_name = window.location.pathname;
		var language = path_name.substr(1,2);
		var link_url = '';
		$('a[href^="http://download.wondershare"],a[href^="http://download.nl.wondershare"]').each(function(){
			var download_url = $(this).attr('href');
			if(typeof(download_url) != 'undefined' ){
				if(download_url.indexOf('.dmg') > -1 || download_url.indexOf('.exe') > -1){
					if($.mobile_download.in_Array(language,language_arr)){
						$(this).attr('href', 'https://datarecovery.wondershare.com/'+language+'/get-download-link-to-your-email.html');
					}else{
						language = 'en';
						$(this).attr('href', 'https://datarecovery.wondershare.com/get-download-link-to-your-email.html');
					}
					$.mobile_download.click($(this),language);					
				}
				
			}
		});	
	}else{
		//var filetypes = /\.(zip|exe|dmg)$/i;
//        var baseHref = '';
//        if (jQuery('base').attr('href') != undefined)
//            baseHref = jQuery('base').attr('href');
//            jQuery('a').each(function() {
//            var href = jQuery(this).attr('href');
//			if (href && href.match(filetypes)) {
//                jQuery(this).click(function() {
//                    var extension = (/[.]/.exec(href)) ? /[^.]+$/.exec(href) : undefined;
//                    var filePath = href;
//					_gaq.push(['_trackEvent', filePath, 'Download', document.location.pathname]);
//					_gaq.push(['_trackPageview', filePath]);
//					
//					setTimeout(function() { location.href = baseHref + href; }, 200);
//					return false;
//				});
//            }
//        });
	}
});
(function($){
	$.mobile_download = {
		isMobile: function() {
			var isAndroid = navigator.userAgent.toLowerCase().match(/android/i) == "android";
			var isIphone = navigator.userAgent.toLowerCase().match(/iphone os/i) == "iphone os";
			var isIpad = navigator.userAgent.toLowerCase().match(/ipad/i) == "ipad";
			var isWin = navigator.userAgent.toLowerCase().match(/windows phone/i) == "windows phone";

			var is_mobile = false;
			if (isAndroid || isIpad || isIphone || isWin) {
				is_mobile = true;
			}
			return is_mobile;
		},
		in_Array:function(search,array){
			for(var i in array){
				if(array[i]==search){
					return true;
				}
			}
			return false;
		},
		click: function(obj,language) {
			var link_url = $(obj).attr("href");
            //移动端GA记录下载
            if (link_url) {
				var type ='mobile_pop_'+language;
                $(obj).live('click', function() {
					_gaq.push(["_trackEvent", link_url, type ,document.location.pathname]);
					_gaq.push(['_trackPageview', link_url]);
                    return true;
                });
            }
        }
	}
})(jQuery);