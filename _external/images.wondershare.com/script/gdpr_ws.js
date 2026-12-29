var gdprAgree = window.gdprAgree || {};
gdprAgree = {
	obj: {
		text: 'We have updated our <a href="/privacy.html" target="_blank">Privacy Policy</a> and <a href="/cookis-policy.html" target="_blank">Cookies Policy</a>, by clicking any link on our sites you are giving your consent to the terms.',
		btn: '<a href="javascript:;" class="gdprAgree_btn" onclick="gdprAgree.agree()">Agree</a>',
		target: 'body',
		wrapCls: '',
		wrapTarget:''
	},
	apiServerAddress: '//dc.wondershare.com/v1/setPrivacy',
	domain: window.location.hostname.substring(window.location.hostname.indexOf('.wondershare')),
	setCookie: function(name,value,day){
		var exp = new Date(); 
		exp.setTime(new Date().getTime()+day*24*60*60*1000);
		document.cookie = name + "="+ escape (value) + ";expires=" + exp.toGMTString() +';path=/;domain='+gdprAgree.domain;
	},
	getCookie: function(name){
		var arr,reg=new RegExp("(^| )"+name+"=([^;]*)(;|$)");
		if(arr=document.cookie.match(reg))
			return unescape(arr[2]); 
		else 
			return null; 
	},
	getVisitId: function(){
		var date = new Date();
		var y = date.getFullYear().toString().substr(2, 2);
		var m = date.getMonth() + 1;
		var d = date.getDate();
		var h = date.getHours();
		var i = date.getMinutes();
		var s = date.getSeconds();
		var ms = date.getMilliseconds();
		var _random = Math.round(Math.random() * Math.random() * 10000);
		var random_len = _random.toString().length;
		if (random_len == 1) {
			_random = _random + '000';
		} else if (random_len == 2) {
			_random = _random + '00';
		} else if (random_len == 3) {
			_random = _random + '0';
		}
		var visit_id = "2_" + y;
		visit_id += m < 10 ? '0' + m: m;
		visit_id += d < 10 ? '0' + d: d;
		visit_id += h < 10 ? '0' + h: h;
		visit_id += i < 10 ? '0' + i: i;
		visit_id += s < 10 ? '0' + s: s;
		if (ms < 10) {
			visit_id += '00' + ms;
		} else if (ms < 100) {
			visit_id += '0' + ms;
		} else {
			visit_id += ms;
		}
		visit_id += '_' + _random;
		return visit_id;
	},
	agree: function(){
		var new_visit_id = gdprAgree.getVisitId()
		gdprAgree.setCookie('gdprAgree',new_visit_id,365)
		this.slideUp()
		$.post(gdprAgree.apiServerAddress,{client_sign: new_visit_id, status: 1, domain: window.location.origin},function(data){
			if(data){console.log(data)}
		},'json')
	},
	close: function(){
		gdprAgree.setCookie('gdprAgree-closed','yes',0.02)
		this.slideUp()
	},
	slideDown:function(){
		var _this = this
		$('#gdprAgree').slideDown()
		$(_this.obj.wrapTarget || 'body').addClass(_this.obj.wrapCls || '')
	},
	slideUp:function(){
		var _this = this
		$('#gdprAgree').slideUp()
		$(_this.obj.wrapTarget || 'body').removeClass(_this.obj.wrapCls || '')
	},
	init: function(obj){
		var _this = this
		var obj = obj || _this.obj
		// 为对象obj赋值，方便当前对象的其他方法调用
		_this.obj = obj
		$('head').append('<style>#gdprAgree{background-color:#f6f6f6;position:relative;color:#333;z-index:99999;padding:8px 0;display:none;line-height:1.3;text-align:left;font-size:12px}#gdprAgree>div{max-width:1200px;margin:0 auto;display:flex;display:-webkit-flex;align-items:center;justify-content:center}#gdprAgree>div a{color:#333;text-decoration:underline;}#gdprAgree .gdprAgree_btn{background-color:#a5a5a5;color:#fff;padding:2px 6px;margin-left:50px;text-decoration:none;display:inline-block;font-size:12px}#gdprAgree .gdprAgree_close{position:absolute;right:5%;text-decoration:none;top:50%;transform:translateY(-50%);-webkit-transform:translateY(-50%)}@media(max-width:500px){#gdprAgree>div{padding:0 10px}#gdprAgree .gdprAgree_info{padding-right:25px}#gdprAgree .gdprAgree_close{transform:none;-webkit-transform:none;top:10px;right:10px}#gdprAgree .gdprAgree_btn{display:none}}</style>')
		$(obj.target || 'body').prepend('<div id="gdprAgree"><div><div class="gdprAgree_info">'+obj.text+'</div><div>'+obj.btn+'</div></div><a href="javascript:;" class="gdprAgree_close" onclick="gdprAgree.close()"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDE2IDE1Ij4KICAgIDxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMzMzIj4KICAgICAgICA8cGF0aCBkPSJNLjk2LjI1bDE0LjE0MyAxNC4xNDJNMTUuMTAzLjI1TC45NjEgMTQuMzkyIi8+CiAgICA8L2c+Cjwvc3ZnPgo=" alt=""></a></div>')
		if(gdprAgree.getCookie('gdprAgree-eu') == 'yes'){
			if(!gdprAgree.getCookie('gdprAgree') && !gdprAgree.getCookie('gdprAgree-closed')){
				_this.slideDown()
			}
		}else if(gdprAgree.getCookie('gdprAgree-eu') == 'no'){
			return false
		}else{
			$.getJSON('//common-info.wondershare.com/api/v1/checkeu',function(data){
				if(data.c_type == 1){
					gdprAgree.setCookie('gdprAgree-eu','yes',30)
					if(!gdprAgree.getCookie('gdprAgree') && !gdprAgree.getCookie('gdprAgree-closed')){
						_this.slideDown()
					}
				}else{
					gdprAgree.setCookie('gdprAgree-eu','no',30)
				}
			})
		}
	}
}