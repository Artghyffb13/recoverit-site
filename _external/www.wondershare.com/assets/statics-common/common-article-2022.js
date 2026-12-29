$(function () {
  if ($('.faq')) {
    $('.faq li > h5').on('click', function (e) {
      $(e.currentTarget).attr('open') ? $(e.currentTarget).removeAttr('open') : $(e.currentTarget).attr('open', 'open').parents('li').siblings().find('h5').removeAttr('open')
      $(e.currentTarget).next('div').slideToggle(300).parents('li').siblings().find('div').slideUp(300)
    })
  }
  if ($('.article-anchor')) {
    if ($('html').attr('lang') === 'ja' || $('html').attr('lang') === 'ko') {
      $('.article-anchor button').attr('open', 'open')
      $('.article-anchor li > div + ol:gt(0)').hide()
      $('.article-anchor li > div').eq(0).attr('open', 'open').parents('li').siblings().find('div').removeAttr('open')
    } else {
      $('.article-anchor li > div + ol').hide()
    }
    if ($('.article-anchor').hasClass('accordion')) {
      $('.article-anchor button').attr('disabled', 'disabled').css('opacity', '0')
      $('.article-anchor li > div').on('click', function (e) {
        $(e.currentTarget).attr('open') ? $(e.currentTarget).removeAttr('open') : $(e.currentTarget).attr('open', 'open').parents('li').siblings().find('div').removeAttr('open')
        $(e.currentTarget).next('ol').slideToggle(300).parents('li').siblings().find('div + ol').slideUp(300)
      })
    } else {
      $('.article-anchor li > div').on('click', function (e) {
        $(e.currentTarget).attr('open') ? $(e.currentTarget).removeAttr('open') : $(e.currentTarget).attr('open', 'open')
        $(e.currentTarget).siblings('ol').slideToggle(300)
        $('.article-anchor button').trigger('isOpen')
      });
      $('.article-anchor button').on('click', function (e) {
        if ($(e.currentTarget).siblings('ol').find('div[open]').length > 0) {
          $(e.currentTarget).siblings('ol').find('div[open] + ol').slideToggle(300)
          $(e.currentTarget).siblings('ol').find('div[open]').removeAttr('open')
          $(e.currentTarget).removeAttr('open')
        } else {
          $(e.currentTarget).siblings('ol').find('div + ol').slideToggle(300)
          $(e.currentTarget).siblings('ol').find('div').attr('open', 'open')
          $(e.currentTarget).attr('open', 'open')
        }
      })
      $('.article-anchor button').on('isOpen', function (e) {
        $(e.currentTarget).siblings('ol').find('div[open]').length > 0 ? $(e.currentTarget).attr('open', 'open') : $(e.currentTarget).removeAttr('open')
      })
    }
  }
  var scrollTopValue = 0, lastScrollTopValue = 0,
    oheaderNavHeight = parseInt($('.wsc-header2020-navbar-main').css('height')) || 0

  $(window).resize(function () {
    oheaderNavHeight = parseInt($('.wsc-header2020-navbar-main').css('height')) || 0
    if (document.body.clientWidth <= 1024) $('.left-menu').css('position', 'fixed')
    else {
      if (scrollTopValue <= 0 || scrollTopValue <= parseInt($('.article-2022').offset().top) - oheaderNavHeight) $('.left-menu').css('position', 'initial')
    }
  })

  $(window).scroll(function () {
    if (document.body.clientWidth > 1024) {
      var oCenterArticleHeight = $('#article-2022').offset().top - $('.article-2022').offset().top + parseInt($('.article-2022').css('height'))
      var maxS = oCenterArticleHeight - parseInt($('.left-menu').css('height')) + 80
      
      if ($('.sidebar-style1')[0]) {
        oCenterArticleHeight = parseInt($('.article-2022').css('height'))
        maxS = oCenterArticleHeight - parseInt($('.left-menu').css('height')) + 80
      }
      if (oCenterArticleHeight < parseInt($('.left-menu').css('height'))) {
        $('.left-menu').css('position', 'initial')
      } else {
        scrollTopValue = $(this).scrollTop()
        if (scrollTopValue <= 0 || scrollTopValue <= parseInt($('.article-2022').offset().top) - oheaderNavHeight) {
          $('.left-menu').css('position', 'initial')
        } else {
          if (lastScrollTopValue < maxS + parseInt($('.article-2022').offset().top) - oheaderNavHeight) {
            if (!$('.sidebar-style1')[0]) $('.left-menu').fadeIn(300)
            $('.left-menu').css('position', 'fixed')
            $('.left-menu').css('top', oheaderNavHeight + 'px')
            $('.left-menu').css('bottom', 'auto')
          } else {
            if ($('.sidebar-style1')[0]) {
              $('.left-menu').css('position', 'absolute')
              $('.left-menu').css('top', 'auto')
              $('.left-menu').css('bottom', '-80px')
            } else {
              $('.left-menu').fadeOut(300)
            }
          }
        }
        lastScrollTopValue = scrollTopValue
      }
    }
  })

  if ($('.anchor-style2')[0]) {
    if (document.body.clientWidth > 1024) {
      $('.anchor-style2 .anchor-content ul').hide()
      $('.anchor-style2 .anchor-content strong').bind('click', function (e) {
        var isActive = $(e.currentTarget).hasClass('active') ? true : false
        $('.anchor-style2 .anchor-content strong').removeClass('active')
        if (!isActive) {
          $(e.currentTarget).addClass('active')
        }
        $(e.currentTarget).next('ul').slideToggle(300).siblings('ul').slideUp(300)
      })
      $(window).on('activate.bs.scrollspy', function (e, obj) {
        var $oTarget = $('.anchor-style2 a[href="' + obj.relatedTarget + '"]')
        if (!$oTarget.parents('ul').is(':visible')) {
          $('.anchor-style2 .anchor-content strong').removeClass('active')
          $oTarget.parents('ul').prev().addClass('active')
          $oTarget.parents('ul').slideToggle(300).siblings('ul').slideUp(300)
        }
        if(!$oTarget.parents('ul')[0]) {
          $(".anchor-style2 .anchor-content strong").removeClass('active')
          $(".anchor-style2 .anchor-content ul").slideUp(300)
        }
      })
    } else {
      $('.anchor-style2 .anchor-content strong').addClass('active')
      $('.anchor-style2 .anchor-content ul').show()
    }
  }

  if ($('#accordionList')[0]) {
    if ($('.accordion-style ul li.active')[0]) $('.sidebar-content').animate({ scrollTop: $('.accordion-style ul li.active').offset().top - $('.sidebar-content').offset().top - 50 }, 300)
  }
  if ($('#subscribeEmail')[0]) {
    var email_reg = /^([a-zA-Z0-9]+[_|.]?)*[a-zA-Z0-9]+@([a-zA-Z0-9]+[_|.]?)*[a-zA-Z0-9]+.[a-zA-Z]{2,3}$/
    $('#subscribeEmail').bind('input propertychange', function () {
      $('#subscribeBtn').removeClass('disabled')
    })
    $('#subscribeEmail').blur(function () {
      if (!email_reg.test($('#subscribeEmail').val()) && $('#subscribeEmail').val()) {
        $('#subscribeEmail').addClass('is-invalid')
        $('#subscribeBtn').addClass('disabled')
      } else {
        $('#subscribeEmail').removeClass('is-invalid')
        if ($('#subscribeEmail').val()) {
          $('#subscribeBtn').removeClass('disabled')
        } else {
          $('#subscribeBtn').addClass('disabled')
        }
      }
    })
  }
  $('.ph-left-menu').click(function (e) {
    if ($(e.currentTarget).hasClass('on')) {
      $(e.currentTarget).removeClass('on')
      $('.left-menu').removeClass('on')
      $('.ph-bg').fadeOut(300)
      $('html').removeClass('no-scroll')
      $('body').removeClass('no-scroll')
    } else {
      $(e.currentTarget).addClass('on')
      $('.left-menu').addClass('on')
      $('.ph-bg').fadeIn(300)
      $('html').addClass('no-scroll')
      $('body').addClass('no-scroll')
    }
  })
  $('.ph-bg').click(function (e) {
    $(e.currentTarget).fadeOut(300)
    $('.left-menu').removeClass('on')
    $('.ph-left-menu').removeClass('on')
    $('html').removeClass('no-scroll')
    $('body').removeClass('no-scroll')
  })
  var share_content = ''
  var openWindowTarget = '_blank'
  var strWindowFeatures = 'toolbar=yes, location=yes, directories=no, status=no, menubar=yes, scrollbars=yes, resizable=no, copyhistory=yes, width=600, height=600, left=180, top=180, screenX=180, screenY=180, chrome=yes, centerscreen=yes'
  $('a[data-share]').on('click', function (e) {
    var channel = $(e.currentTarget).attr('data-share')
    switch (channel) {
      case 'facebook':
        window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(window.location.origin + window.location.pathname) + '&t=' + (share_content ? share_content : encodeURIComponent(document.title)), openWindowTarget, strWindowFeatures)
        break
      case 'twitter':
        window.open('https://twitter.com/share?url=' + encodeURIComponent(window.location.origin + window.location.pathname) + '&text=' + (share_content ? share_content : encodeURIComponent(document.title)), openWindowTarget, strWindowFeatures)
        break
      case 'line':
        window.open('https://lineit.line.me/share/ui?url=' + encodeURIComponent(window.location.origin + window.location.pathname), openWindowTarget, strWindowFeatures)
        break
      case 'linkedin':
        window.open('https://www.linkedin.com/shareArticle?mini=true&source=str&url=' + encodeURIComponent(window.location.origin + window.location.pathname) + '&title=' + (share_content ? share_content : encodeURIComponent(document.title)), openWindowTarget, strWindowFeatures)
        break
    }
  })
  $('a[data-media]').on('click', function (e) {
    e.preventDefault()
    e.stopPropagation()
    window.open($(e.currentTarget).attr('href'), openWindowTarget, strWindowFeatures)
  })
  if ($('#article-2022')) {
    var length = 0, speed = 0,
        value = $('#article-2022').text()
    value = value.replace(/[\u4e00-\u9fa5]+/g, ' ')
    value = value.replace(/\n|\r|^\s+|\s+$/gi, '')
    value = value.replace(/\s+/gi, ' ')
    var match = value.match(/\s/g)
    if (match) {
      length = match.length + 1
    } else if (value) {
      length = 1
    }
    speed = Math.ceil(length / 200)
    if ($('.speed')) $('.speed span').text(speed + ' min(s)')
  }
})
