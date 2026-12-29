function addCssByLink(url){
  var doc=document
  var link=doc.createElement("link")
  link.setAttribute("rel", "stylesheet")
  link.setAttribute("type", "text/css")
  link.setAttribute("href", url)
  var heads = doc.getElementsByTagName("head")
  if(heads.length)
      heads[0].appendChild(link)
  else {
    doc.documentElement.appendChild(link)
  }
}
  
addCssByLink('https://images.wondershare.com/tpl-comments/css/comments.css')


  
  var scoresNumber = localStorage.getItem('scoresNumber') || $('#scoresNumber').text()
  localStorage.getItem('scoresNumber') && $('#scoresNumber').text(scoresNumber)

  $("#starLook i:nth-child(1)").css('display', 'inline-block')
  $("#starLook i:nth-child(3)").css('display', 'none')
  $("#starLook").find('.item').eq(4).find('i:nth-child(1)').css('display', 'none')
  $("#starLook").find('.item').eq(4).find('i:nth-child(2)').css('display', 'inline-block')
  var disabled = false, star_score = 0, loop_count = 0

  $('.rating-box').on('mouseenter',function(){
    if(disabled) return
    star_score = $(this).attr('data-score')
    loop_count = 0
  })
  $('.rating-box').on('mousemove',function(e) {
    if(disabled) return
    //console.log($(this).attr('data-score'))
    //console.log($(this).width())
    //console.log(e.offsetX)
    var x = e.offsetX, 
        half_w = $(this).width()/2, 
        score = $(this).attr('data-score')

    var chlid_class = x > half_w ? '.full' : '.half'
    $(this).find(chlid_class).show().siblings().hide()

    var x = e.offsetX, half_w = $(this).width()/2
    var score = x > half_w ? star_score : (star_score - 0.5)
    $('#count_star_box').text(score)
    if (loop_count > 0) return
    loop_count ++
    $(this).siblings().each(function () {
      var i_score =  $(this).attr('data-score')
      var i_chlid_class = i_score > score ? '.empty' : '.full'
      $(this).find(i_chlid_class).show().siblings().hide()
    })
  })
  $('.rating-box').on('click',function(e){
    if(disabled) return
    disabled = true
    var num = +$('#scoresNumber').text()
    $('#scoresNumber').text(isNaN(num) ? 105 : num + 1)
    $('#count_star_text').text('You rated')
    localStorage.setItem('scoresNumber', num + 1)
  })
