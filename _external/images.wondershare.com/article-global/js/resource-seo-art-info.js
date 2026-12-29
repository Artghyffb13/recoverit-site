function fix_side_jquery(classname){
    classname.find("h2").click(function(){
        if($(window).width() <= 1600 ){
            $(this).next("dl").show();
            classname.removeClass("fix_side_togg").addClass("fix_side_togg2");
        }
    })
    classname.click(function(e){
        e.stopPropagation();
    })
    $(document).click(function(){
        if($(window).width() <= 1600 ){
            classname.removeClass("fix_side_togg2").addClass("fix_side_togg").find("dl").hide();
        }
    })
}
$(function(){
    var $article_side = $(".contens_tab_side");
    var hrf = window.location.href;
    $article_side.find("a").each(function () {
        var str = $(this).attr("href");
        if(hrf.indexOf(str) >= 0){
            $(this).addClass("curr").closest(".sec_ul").show().prev("dt").addClass("curr");
            return false;
        }else if($(this).index() == ($article_side.find("a").length - 1)){
            $article_side.find(".sec_ul").eq(0).show().siblings("dt").eq(0).addClass("curr");
        }
    })
    if($(window).width() >= 992 ){
        $(window).scroll(function() {
            var hide_side = $article_side.parent().parent().offset().top + $article_side.parent().parent().height() - $article_side.height();
            if ($(window).scrollTop() >= 300) {
                $article_side.css({position:"fixed"}).addClass("ing");
            } else {
                if($(window).width() <= 1600 ){
                    $article_side.css({position:"fixed"}).removeClass("ing");
                }else{
                    $article_side.css({position:"absolute"}).removeClass("ing");
                }
            }
            if ($(window).scrollTop() >= hide_side) {
                if($(window).width() <= 1600 ){
                    $article_side.css({position:"fixed"}).removeClass("ing");
                }else{
                    $article_side.css({position:"absolute"}).removeClass("ing");
                }
            }
        });

        if($(window).width() <= 1600){
            $article_side.addClass("fix_side_togg");
            $article_side.find("dl").hide();
        }else{
            $article_side.removeClass("fix_side_togg");
            $article_side.find("dl").show();
        }
        fix_side_jquery($article_side);
        $(window).resize(function () {
            if($(window).width() <= 1600){
                $article_side.addClass("fix_side_togg");
                $article_side.find("dl").hide();
            }else{
                $article_side.removeClass("fix_side_togg");
                $article_side.find("dl").show();
            }
        })

        $article_side.mouseover(function(){
            var th = $(window).height();
            var tth = $(this).height();
            if(tth > th){
                $("body").css({"overflow-y":"hidden","padding-right":"17px"});
                $(".fix_side_bg").addClass("fsb_style");
                $article_side.css({position:"absolute"});
            }else{
                $("body").removeAttr("style");
                $(".fix_side_bg").removeClass("fsb_style");
            }
        })
        $article_side.mouseout(function(){
            $("body").removeAttr("style");
            $(".fix_side_bg").removeClass("fsb_style");
            if($(this).hasClass("ing")){
                $(this).css({position:"fixed"});
            }else{
                if($(window).width() <= 1600 ){
                    $(this).css({position:"fixed"});
                }else{
                    $(this).css({position:"absolute"});
                }
            }
        })
    }
    // $article_side.find("dl .sec_ul").eq(0).show().siblings("dt").eq(0).addClass("curr");
    $article_side.find("dl dt").click(function(){
        if($(this).next(".sec_ul").is(":hidden")){
            $(this).addClass("curr")
            $(this).siblings("dt").removeClass("curr");
            $(this).siblings(".sec_ul").slideUp();
            $(this).siblings("dt").find("span").text("+");
            $(this).find("span").text("-");
            $(this).next(".sec_ul").slideDown();
        }else{
            $(this).removeClass("curr");
            $(this).next(".sec_ul").slideUp();
        }
    })
})