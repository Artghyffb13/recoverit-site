var isMac = (navigator.platform == "Mac68K") || (navigator.platform == "MacPPC") || (navigator.platform == "Macintosh") || (navigator.platform == "MacIntel")
var isMobile = /Android|webOS|iPhone|iPod|BlackBerry/i.test(navigator.userAgent) ? true : false;
$(function(){
	if(isMac){$('.if_btnMac').show();$('.if_btnWin').hide();$('.if_gotoWin').removeClass('curr');$('.if_gotoMac').addClass('curr');
	}else{$('.if_btnMac').hide();$('.if_btnWin').show();$('.if_gotoWin').addClass('curr');$('.if_gotoMac').removeClass('curr');
	}
	$('.if_gotoWin').click(function(){$('.if_btnMac').hide();$('.if_btnWin').show();$('.if_gotoWin').addClass('curr');$('.if_gotoMac').removeClass('curr');
	})
	$('.if_gotoMac').click(function(){$('.if_btnMac').show();$('.if_btnWin').hide();$('.if_gotoWin').removeClass('curr');$('.if_gotoMac').addClass('curr');
	})
})

function drawCircleAnimate(ele,old_pro,curr_pro,new_pro){
    var ele = ele
    requestAnimationFrame(function(){
        curr_pro += 1
        drawCircle(ele,old_pro,curr_pro)
        if(curr_pro<new_pro){
            drawCircleAnimate(ele,old_pro,curr_pro,new_pro)
        }
    });
}
function drawCircle(ele,start,end){
	let width = 80
    let height = 110
    let lineWidth = 10
    let canvas = document.getElementById(ele)
    canvas.width = width
    canvas.height = height
    let ctx = canvas.getContext("2d")
    ctx.beginPath()
    ctx.lineWidth = lineWidth
    ctx.strokeStyle = '#a3c8db66'
    ctx.arc(width/2,width/2,width/2-lineWidth,-Math.PI/2,Math.PI*3/2)
    ctx.stroke()
    if(start&&end){
        ctx.beginPath()
        ctx.lineWidth = lineWidth
        ctx.strokeStyle = '#00aee6'
        ctx.arc(width/2,width/2,width/2-lineWidth,Math.PI*2*start/100-Math.PI/2,Math.PI*2*end/100-Math.PI/2)
        ctx.stroke()
    }
    ctx.beginPath()
    ctx.font = "300 24px 'Muli',sans-serif,Arial,Helvetica"
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center';
    ctx.fillStyle = '#26324b'
    if(start&&end){
    	ctx.fillText((end-start)+'%', width/2, 100);
    }else{
    	ctx.fillText('0%', width/2, 100);
    }
}

function drAlert(ele){
    $('body').append('<div class="tc_bg"></div>')
    $('.dr_alert').append('<i class="icon-close fm fm-close"></i>')
    $('.tc_bg').show()
    $(ele).fadeIn()
    $('.tc_bg').click(function(){
        closedrAlert()
    })
    $('.dr_alert .icon-close').click(function(){
        closedrAlert()
    })
}

function closedrAlert(){
    $('.dr_alert').fadeOut()
    $('.tc_bg').remove()
}

function drTips(obj,text,position,size){
    var str = ""
    var arr = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J','K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T','U', 'V', 'W', 'X', 'Y', 'Z']
    for(var i=0; i<5; i++){
        var pos = Math.round(Math.random() * (arr.length-1));
        str += arr[pos];
    }
    $(document).on('mouseenter',obj,function(){
        $('body').append('<div class="'+str+'">'+text+'<i></i></div>')
        var left = $(this).offset().left
        var top = $(this).offset().top
        var width = $(this).outerWidth()
        var height = $(this).outerHeight()
        $('.'+str).css({'position':'absolute','left':left+'px','top':top+'px','backgroundColor':'#26324b','padding':'12px 24px','borderRadius':'2px','zIndex':'999','width':size+'px','fontSize':'16px','color':'#fff','boxSizing':'border-box'})
        $('.'+str+' i').css({'width':'0px','height':'0px','display':'block','position':'absolute',})
        if(position == 'top'){
            $('.'+str).css({'marginTop':'-'+parseInt($('.'+str).outerHeight()+20)+'px','marginLeft':-(size/2-width/2)+'px','boxShadow':'0 8px 16px 0 rgba(150, 150, 150, 0.25)'})
            $('.'+str+' i').css({'borderTop':'solid 12px #26324b','borderLeft':'solid 8px transparent','borderRight':'solid 8px transparent','left':'50%','marginLeft':'-6px','bottom':'-12px'})
        }
        if(position == 'bottom'){
            $('.'+str).css({'top':top+$(this).outerHeight()+20+'px','boxShadow':'0 -8px 16px 0 rgba(150, 150, 150, 0.25)','marginLeft':-(size/2-width/2)+'px'})
            $('.'+str+' i').css({'borderBottom':'solid 12px #26324b','borderLeft':'solid 8px transparent','borderRight':'solid 8px transparent','left':'50%','marginLeft':'-6px','top':'-12px'})
        }
        if(position == 'left'){
            $('.'+str).css({'marginLeft':'-'+parseInt($('.'+str).outerWidth()+20)+'px','boxShadow':'8px 0px 16px 0 rgba(150, 150, 150, 0.25)','marginTop':-($('.'+str).outerHeight()/2-height/2)+'px'})
            $('.'+str+' i').css({'borderLeft':'solid 12px #26324b','borderTop':'solid 8px transparent','borderBottom':'solid 8px transparent','right':'-12px','top':'50%','marginTop':'-6px'})
        }
        if(position == 'right'){
            $('.'+str).css({'left':left+$(this).outerWidth()+20+'px','boxShadow':'-8px 0px 16px 0 rgba(150, 150, 150, 0.25)','marginTop':-($('.'+str).outerHeight()/2-height/2)+'px'})
            $('.'+str+' i').css({'borderRight':'solid 12px #26324b','borderTop':'solid 8px transparent','borderBottom':'solid 8px transparent','left':'-12px','top':'50%','marginTop':'-6px'})
        }
    })
    $(document).on('mouseleave',obj,function(){
        $('.'+str).remove()
    })
}

function GetQueryString(name)
{
     var reg = new RegExp("(^|&)"+ name +"=([^&]*)(&|$)");
     var r = window.location.search.substr(1).match(reg);
     if(r!=null)return  unescape(r[2]); return null;
}