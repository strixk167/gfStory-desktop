const {app, BrowserWindow, Menu, shell, ipcMain} = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const PORT = 43261;
const root = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const assets = path.join(root, 'public');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.m4a':'audio/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.pf_index':'application/octet-stream'};
function serve(req,res) {
  let pathname; try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch {res.writeHead(400).end();return;}
  if (pathname==='/') pathname='/simulator.html';
  const parts=pathname.split('/').filter(Boolean);
  if(parts.some(x=>x==='..'||x==='.'||x.includes('\\')||x.includes(':'))){res.writeHead(400).end();return;}
  const fileFor=base=>path.join(base,...parts);
  let file=fileFor(dist); if(!fs.existsSync(file)||!fs.statSync(file).isFile()) file=fileFor(assets);
  fs.stat(file,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404).end('Not found');return;}
    let start=0,end=stat.size-1,status=200;
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
    if(range){ if(range[1]===''){const suffix=Number(range[2]);start=Math.max(0,stat.size-suffix);}else{start=Number(range[1]); if(range[2])end=Math.min(Number(range[2]),end);}
      if(start>end||start>=stat.size){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;} status=206; }
    const headers={'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
    if(status===206) headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;
    res.writeHead(status,headers); if(req.method==='HEAD')res.end();else fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
  });
}
ipcMain.handle('pin-toggle', event => { const w=BrowserWindow.fromWebContents(event.sender); if (!w) return false; w.setAlwaysOnTop(!w.isAlwaysOnTop()); return w.isAlwaysOnTop(); });
ipcMain.handle('pin-state', event => BrowserWindow.fromWebContents(event.sender)?.isAlwaysOnTop() ?? false);
let server,win,writeTimer; const settings=()=>path.join(app.getPath('userData'),'window.json');
function saveWindow(){if(!win||win.isDestroyed())return;const data={bounds:win.getNormalBounds(),maximized:win.isMaximized()};try{fs.writeFileSync(settings(),JSON.stringify(data));}catch{}}
function openWindow(){let saved={};try{saved=JSON.parse(fs.readFileSync(settings(),'utf8'));}catch{};let b=saved.bounds||{};
  win=new BrowserWindow({width:b.width||1200,height:b.height||750,minWidth:360,minHeight:260,show:false,title:'少女前线剧情模拟器',backgroundColor:'#121212',titleBarStyle:'hidden',titleBarOverlay:{color:'#323232',symbolColor:'#ffffff',height:32},webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true}});
  if(saved.maximized)win.maximize();win.once('ready-to-show',()=>win.show());
  const saveLater=()=>{clearTimeout(writeTimer);writeTimer=setTimeout(saveWindow,400)};win.on('resize',saveLater);win.on('move',saveLater);win.on('close',saveWindow);
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:\/\//.test(url))shell.openExternal(url);return {action:'deny'}});
  win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith(`http://127.0.0.1:${PORT}/`)){e.preventDefault();if(/^https?:\/\//.test(url))shell.openExternal(url)}});
  const base=`http://127.0.0.1:${PORT}`;
  Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'剧情',submenu:[{label:'剧情模拟器',click:()=>win.loadURL(base+'/simulator.html')},{label:'剧情编辑器',click:()=>win.loadURL(base+'/index.html')},{type:'separator'},{role:'quit',label:'退出'}]},{label:'窗口',submenu:[{role:'reload',label:'重新加载'},{role:'togglefullscreen',label:'全屏'},{role:'minimize',label:'最小化'}]}]));
  win.loadURL(base+'/simulator.html');
}
if(!app.requestSingleInstanceLock()){app.quit();}else{app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});app.whenReady().then(()=>{server=http.createServer(serve);server.on('error',e=>{require('electron').dialog.showErrorBox('无法启动',`本地端口 ${PORT} 不可用：${e.message}`);app.quit()});server.listen(PORT,'127.0.0.1',openWindow)});app.on('window-all-closed',()=>app.quit());app.on('before-quit',()=>server?.close());}
