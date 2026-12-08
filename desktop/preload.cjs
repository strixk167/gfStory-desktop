const {ipcRenderer} = require('electron');
window.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `html { background: #323232; } body { margin-top: 32px !important; } #app, #app > .story-background { height: calc(100vh - 32px) !important; } .gf-title-drag { position:fixed; top:0; left:0; right:140px; height:32px; z-index:2147483646; -webkit-app-region:drag; color:#eee; font:12px/32px sans-serif; padding-left:12px; box-sizing:border-box; } .gf-pin { position:fixed; top:0; right:140px; width:40px; height:32px; z-index:2147483647; border:0; background:transparent; color:#eee; display:grid; place-items:center; cursor:pointer; -webkit-app-region:no-drag; } .gf-pin:hover { background:#555; } .gf-pin.active { color:#ffb300; background:#494136; } .gf-pin svg { width:17px; height:17px; fill:currentColor; }`;
  document.head.appendChild(style);
  const drag=document.createElement('div'); drag.className='gf-title-drag'; drag.textContent='少女前线剧情模拟器'; document.body.appendChild(drag);
  const button=document.createElement('button'); button.className='gf-pin'; button.type='button'; button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 2 22 8l-2 1-2-1-3 3v4l-2 2-3-3-6 6-1-1 6-6-3-3 2-2h4l3-3-1-2z"/></svg>';
  const update = state => {button.classList.toggle('active',state);button.title=state?'取消窗口置顶':'窗口置顶';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(state));};
  button.addEventListener('click',async()=>update(await ipcRenderer.invoke('pin-toggle')));
  document.body.appendChild(button); ipcRenderer.invoke('pin-state').then(update);
});
