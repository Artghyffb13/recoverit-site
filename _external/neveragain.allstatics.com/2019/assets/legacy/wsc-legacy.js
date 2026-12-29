/****************************************************
*  project: wondershare frontend codex 2018         *
*  description: legacy browser handler              *
*  author: mazq@wondershare.cn                      *
*  update: 180611                                   *
****************************************************/
// overlay screen
document.write('<div style="position:fixed;width:100%;height:100%;top:0;left:0;background:#fff;z-index:99999;"></div>')
// alert notice
window.alert('Legacy browser detected!')
// get path
// stackoverflow.com/questions/2255689/
var legacyScripts = document.getElementsByTagName('script')
var legacyCurrent = legacyScripts[legacyScripts.length - 1].src
var legacyPath = legacyCurrent.substring(0, legacyCurrent.lastIndexOf('/') + 1)
// redirect page
window.location = legacyPath + 'wsc-legacy.html'
