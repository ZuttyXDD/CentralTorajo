/* Tema automático para todas as páginas HTML sob o escopo deste site. */
const INJECTED = String.raw`<style id="mt-auto-theme-style">
:root{color-scheme:dark}
html[data-mt-theme="dark"]{color-scheme:dark}
html[data-mt-theme="light"]{color-scheme:light}
</style>
<script id="mt-auto-theme-script">
(()=>{
 const KEY='mundoTorajoTheme';
 const originals=new WeakMap();
 const touched=new WeakSet();
 const skip=new Set(['IMG','VIDEO','CANVAS','SVG','PATH','IFRAME','PICTURE']);
 const isDark=()=>{try{return localStorage.getItem(KEY)!=='light'}catch{return true}};
 const rgb=(value)=>{const m=String(value).match(/^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);if(!m)return null;return [Number(m[1]),Number(m[2]),Number(m[3]),m[4]===undefined?1:(m[4].endsWith('%')?parseFloat(m[4])/100:Number(m[4]))]};
 const lightRGB=(a)=>a&&Math.min(a[0],a[1],a[2])>=215&&a[3]>.04;
 const darkRGB=(a)=>a&&Math.max(a[0],a[1],a[2])<=105&&a[3]>.04;
 function convertGradient(input){
  if(!/gradient\(/i.test(input))return input;
  let out=input;
  out=out.replace(/#[0-9a-f]{3,8}\b/gi,hex=>{let h=hex.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');if(h.length!==6&&h.length!==8)return hex;const a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1];return lightRGB(a)?'#303030':hex});
  out=out.replace(/rgba?\([^)]*\)/gi,token=>{const a=rgb(token);return lightRGB(a)?'rgb(48, 48, 48)':token});
  out=out.replace(/\bwhite\b/gi,'#303030');
  return out;
 }
 const props=['background-color','background-image','color','border-top-color','border-right-color','border-bottom-color','border-left-color'];
 function remember(el){if(touched.has(el))return;touched.add(el);const saved={};for(const p of props)saved[p]={value:el.style.getPropertyValue(p),priority:el.style.getPropertyPriority(p)};originals.set(el,saved)}
 function setIfDifferent(el,p,v){if(el.style.getPropertyValue(p)!==v||el.style.getPropertyPriority(p)!=='important')el.style.setProperty(p,v,'important')}
 function restore(el){const saved=originals.get(el);if(!saved)return;for(const p of props){const item=saved[p];if(item.value)el.style.setProperty(p,item.value,item.priority);else el.style.removeProperty(p)}}
 function paintElement(el,dark){
  if(!(el instanceof Element)||skip.has(el.tagName)||el.id==='mt-auto-theme-style'||el.id==='mt-auto-theme-script')return;
  const cs=getComputedStyle(el);remember(el);
  if(!dark){restore(el);return}
  const bg=rgb(cs.backgroundColor),fg=rgb(cs.color);
  if(lightRGB(bg))setIfDifferent(el,'background-color','#303030');
  if(darkRGB(fg))setIfDifferent(el,'color','#eeeeee');
  for(const [p,v] of [['border-top-color',cs.borderTopColor],['border-right-color',cs.borderRightColor],['border-bottom-color',cs.borderBottomColor],['border-left-color',cs.borderLeftColor]])if(lightRGB(rgb(v)))setIfDifferent(el,p,'#505050');
  const image=cs.backgroundImage;
  if(image&&image!=='none'&&/gradient\(/i.test(image)){const changed=convertGradient(image);if(changed!==image)setIfDifferent(el,'background-image',changed)}
 }
 function paint(){const dark=isDark();document.documentElement.dataset.mtTheme=dark?'dark':'light';if(document.body)paintElement(document.body,dark);document.querySelectorAll('body *').forEach(el=>paintElement(el,dark));}
 let scheduled=false;function queue(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;paint()})}
 addEventListener('storage',e=>{if(e.key===KEY)queue()});addEventListener('mt-theme-change',queue);
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||(r.type==='attributes'&&r.attributeName!=='style')))queue();else if(records.some(r=>r.type==='attributes'&&r.attributeName==='style'))queue()});
 observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint,{once:true});else paint();
})();
</script>`;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(url.origin!==self.location.origin||req.method!=='GET')return;
 const accept=req.headers.get('accept')||'';
 if(!(req.mode==='navigate'||accept.includes('text/html')))return;
 event.respondWith((async()=>{
  const response=await fetch(req);const type=response.headers.get('content-type')||'';
  if(!response.ok||!type.includes('text/html'))return response;
  let html=await response.text();
  if(html.includes('id="mt-auto-theme-script"'))return new Response(html,{status:response.status,statusText:response.statusText,headers:response.headers});
  if(/<\/body\s*>/i.test(html))html=html.replace(/<\/body\s*>/i,INJECTED+'</body>');
  else html+=INJECTED;
  const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('content-encoding');
  return new Response(html,{status:response.status,statusText:response.statusText,headers});
 })());
});
