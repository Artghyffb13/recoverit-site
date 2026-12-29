if(typeof JSON!=="object"){JSON={}}(function(){function f(n){return n<10?"0"+n:n}if(typeof Date.prototype.toJSON!=="function"){Date.prototype.toJSON=function(){return isFinite(this.valueOf())?this.getUTCFullYear()+"-"+f(this.getUTCMonth()+1)+"-"+f(this.getUTCDate())+"T"+f(this.getUTCHours())+":"+f(this.getUTCMinutes())+":"+f(this.getUTCSeconds())+"Z":null};String.prototype.toJSON=Number.prototype.toJSON=Boolean.prototype.toJSON=function(){return this.valueOf()}}var cx=/[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,escapable=/[\\\"\x00-\x1f\x7f-\x9f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,gap,indent,meta={"\b":"\\b","\t":"\\t","\n":"\\n","\f":"\\f","\r":"\\r",'"':'\\"',"\\":"\\\\"},rep;function quote(string){escapable.lastIndex=0;return escapable.test(string)?'"'+string.replace(escapable,function(a){var c=meta[a];return typeof c==="string"?c:"\\u"+("0000"+a.charCodeAt(0).toString(16)).slice(-4)})+'"':'"'+string+'"'}function str(key,holder){var i,k,v,length,mind=gap,partial,value=holder[key];if(value&&typeof value==="object"&&typeof value.toJSON==="function"){value=value.toJSON(key)}if(typeof rep==="function"){value=rep.call(holder,key,value)}switch(typeof value){case"string":return quote(value);case"number":return isFinite(value)?String(value):"null";case"boolean":case"null":return String(value);case"object":if(!value){return"null"}gap+=indent;partial=[];if(Object.prototype.toString.apply(value)==="[object Array]"){length=value.length;for(i=0;i<length;i+=1){partial[i]=str(i,value)||"null"}v=partial.length===0?"[]":gap?"[\n"+gap+partial.join(",\n"+gap)+"\n"+mind+"]":"["+partial.join(",")+"]";gap=mind;return v}if(rep&&typeof rep==="object"){length=rep.length;for(i=0;i<length;i+=1){if(typeof rep[i]==="string"){k=rep[i];v=str(k,value);if(v){partial.push(quote(k)+(gap?": ":":")+v)}}}}else{for(k in value){if(Object.prototype.hasOwnProperty.call(value,k)){v=str(k,value);if(v){partial.push(quote(k)+(gap?": ":":")+v)}}}}v=partial.length===0?"{}":gap?"{\n"+gap+partial.join(",\n"+gap)+"\n"+mind+"}":"{"+partial.join(",")+"}";gap=mind;return v}}if(typeof JSON.stringify!=="function"){JSON.stringify=function(value,replacer,space){var i;gap="";indent="";if(typeof space==="number"){for(i=0;i<space;i+=1){indent+=" "}}else{if(typeof space==="string"){indent=space}}rep=replacer;if(replacer&&typeof replacer!=="function"&&(typeof replacer!=="object"||typeof replacer.length!=="number")){throw new Error("JSON.stringify")}return str("",{"":value})}}if(typeof JSON.parse!=="function"){JSON.parse=function(text,reviver){var j;function walk(holder,key){var k,v,value=holder[key];if(value&&typeof value==="object"){for(k in value){if(Object.prototype.hasOwnProperty.call(value,k)){v=walk(value,k);if(v!==undefined){value[k]=v}else{delete value[k]}}}}return reviver.call(holder,key,value)}text=String(text);cx.lastIndex=0;if(cx.test(text)){text=text.replace(cx,function(a){return"\\u"+("0000"+a.charCodeAt(0).toString(16)).slice(-4)})}if(/^[\],:{}\s]*$/.test(text.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g,"@").replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g,"]").replace(/(?:^|:|,)(?:\s*\[)+/g,""))){j=eval("("+text+")");return typeof reviver==="function"?walk({"":j},""):j}throw new SyntaxError("JSON.parse")}}}());
//配置
var config = {
	'rand_down_num_start' : 3000000,
	'rand_down_num_end' : 5000000,
	'rand_accumulate_num_start' : 0,
	'rand_accumulate_num_end' : 3,
	'element_attr' : 'down_pro_id',
	'element_explode_attr' : 'separation',
	'object_prefix_key' : 'pro_id_',
	'cookie_object_name' : 'download_stat'
};

var download_stat = {};

//页面加载 初始化下载数
$(function()
{ 
	if($("["+config.element_attr+"]").length > 0)
	{
		down_interval();
		setInterval( down_interval , 2000);
	}
});

//定时函数 
function down_interval()
{
	var tem_array =  []; 
	$("["+config.element_attr+"]").each(function()
	{
		var pro_id = $(this).attr(config.element_attr);
		var object_key = config.object_prefix_key + pro_id;

		if(getCookie(config.cookie_object_name))
		{
			download_stat = JSON.parse(getCookie(config.cookie_object_name));
		}
		
		var curr_down_num = eval(config.cookie_object_name+"."+object_key);
		if(!curr_down_num)
		{
			curr_down_num = getRandNum(config.rand_down_num_start, config.rand_down_num_end);
		}
		else if(!tem_array[object_key])
		{
			var rand_accumulate_num = getRandNum(config.rand_accumulate_num_start, config.rand_accumulate_num_end);
			curr_down_num = parseInt(curr_down_num) + parseInt(rand_accumulate_num);
		}	
		
		if(!tem_array[object_key])
		{
			tem_array[object_key]  = pro_id;
			eval(config.cookie_object_name + "." + object_key + "="+curr_down_num);
			setCookie(config.cookie_object_name, JSON.stringify(download_stat));
		}

		var separation = $(this).attr(config.element_explode_attr);
		if(typeof(separation) == "undefined")
		{
			curr_down_num = formatNumber(curr_down_num);
			$(this).html(curr_down_num);
		}
		else
		{
			
			curr_down_num = curr_down_num.toString();
			$(this).html(separationString(curr_down_num, separation));
		}
	});
}

//分割字符串
function separationString(strs, separation)
{
	var new_strs = '';
	for(var i = 0; i < strs.length; i++)
    {
		new_strs += "<" + separation + ">" + strs.charAt(i) + "</" + separation + ">";
    }
	return new_strs;
}

//数字加三位一逗号间隔
function formatNumber(num)
{
	num = num.toLocaleString(0);
	start_i = num.indexOf('.');
	if (start_i < 0)
	{
		start_i = num.length;
	}
	num = num.substring(0, start_i);
	return num;
}

//获取随机数
function getRandNum(min_num, max_num)
{   
	var range = max_num - min_num;   
	var rand = Math.random();   
	return(min_num + Math.round(rand * range));   
}   

//设置cookie
function setCookie(name, value)
{
    var Days = 30;
    var exp = new Date();
    exp.setTime(exp.getTime() + Days*24*60*60*1000);
    document.cookie = name + "="+ escape (value) + ";expires=" + exp.toGMTString()+";path=/";
}

//获取cookie
function getCookie(name) 
{
    var arr = document.cookie.match(new RegExp("(^| )"+name+"=([^;]*)(;|$)"));
	if(arr != null) return unescape(arr[2]); return null;
}
