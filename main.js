cc.game.onStart=function(){
  cc.view.adjustViewPort(false);
  cc.view.setDesignResolutionSize(448,448,cc.ResolutionPolicy.EXACT_FIT);
  cc.view.resizeWithBrowserSize(false);
  LemonArt.prepare().then(function(){
    cc.director.runScene(new LemonScene());
    document.getElementById('loading').style.display='none';
  }).catch(function(e){document.getElementById('loading').textContent='水果加载失败，请刷新重试';console.error(e);});
};
cc.game.run();
