import { cachedAsset,isAudio,audioCacheName,assetHash } from './resource-cache.js';
// Session-only LRU: faster replay, with no additional persistent audio download.
const recent=new Map();let recentBytes=0;const MAX_BYTES=8*1024*1024;
function remember(key,bytes){const prior=recent.get(key);if(prior)recentBytes-=prior.byteLength;recent.delete(key);if(bytes.byteLength>MAX_BYTES)return;recent.set(key,bytes);recentBytes+=bytes.byteLength;while(recentBytes>MAX_BYTES||recent.size>24){const first=recent.keys().next().value;recentBytes-=recent.get(first).byteLength;recent.delete(first);}}

// Public files only. Audio can be played without retaining another local copy.
export async function publicAsset(cacheName,base,asset,{save=true,required=false,fetcher=globalThis.fetch.bind(globalThis),onNetwork=()=>{},signal}={}) {
  if(!asset||typeof asset.path!=='string'||!/^[a-f0-9]{64}$/.test(asset.sha256)||!Number.isInteger(asset.bytes)||asset.bytes<=0)throw new Error('公开资源清单无效。');
  const url=new URL(asset.path,base);
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname)||url.search||url.hash)throw new Error('公开资源地址无效。');
  const valid=async response=>{if(!response)return null;const bytes=await response.arrayBuffer();return bytes.byteLength===asset.bytes&&await assetHash(bytes)===asset.sha256?bytes:null;};
  const key=url.href+'|'+asset.sha256+'|'+asset.bytes;
  const memory=isAudio(asset)?recent.get(key):null,found=memory?{bytes:memory,name:null}:await cachedAsset(cacheName,base,asset),target=isAudio(asset)?audioCacheName(asset):cacheName;let bytes=found?.bytes;
  if(!bytes){
    if(navigator.onLine===false)throw new Error('这项内容尚未离线保存。联网后可直接使用，也可提前下载离线包。');
    // Bypass a corrupt response in an older service worker's public cache.
    const network=new URL(url);network.searchParams.set('verified',asset.sha256);
    const timeout=AbortSignal.timeout(60000),requestSignal=signal?(AbortSignal.any?AbortSignal.any([signal,timeout]):signal):timeout;
    const request={cache:'no-store',credentials:'omit',signal:requestSignal};
    const language=/^languages\/[a-z]{2}\.json$/.test(asset.path);
    for(let attempt=0;attempt<2;attempt++){
      if(attempt)network.searchParams.set('retry',String(Date.now()));
      let response;
      try{
        response=await fetcher(network,request);
        if(response.ok)bytes=await valid(response);
      }catch{
        if(signal?.aborted)throw new DOMException('Audio request cancelled','AbortError');
        if(!attempt&&language&&!requestSignal.aborted)continue;
        throw new Error('暂时无法加载这项内容，请联网重试；学习进度仍在本机。');
      }
      if(!response.ok)throw new Error('这项内容暂时无法加载，请稍后重试。');
      if(bytes)break;
      if(!attempt&&language){
        // A running tab can still have the previous manifest after a deployment.
        // A newer digest is a signal to update the app, never permission to mix packs.
        let latest;
        try{
          const manifest=await fetcher(new URL('release.json?update-check='+Date.now(),base),request);
          if(manifest.ok)latest=await manifest.json();
        }catch{if(signal?.aborted)throw new DOMException('Request cancelled','AbortError');}
        const current=latest?.shell?.find(row=>row.path===asset.path);
        if(current&&current.sha256!==asset.sha256&&/^[a-f0-9]{20}$/.test(latest.version)&&cacheName!=='language-room-multi-'+latest.version){
          const error=new Error('教材已更新，请点击「有新版 · 更新网站」后重新进入。学习进度已保留。');
          error.code='course_update_required';
          globalThis.dispatchEvent?.(new Event('course-update-required'));
          throw error;
        }
      }
    }
    if(!bytes)throw new Error(language?'教材重新下载后仍未通过校验，请刷新页面再试。学习进度已保留。':'内容校验失败，未使用该文件，请重试。');
    onNetwork(asset);
  }
  const response=new Response(bytes,{headers:{'Content-Type':asset.type||'application/json'}});
  if(isAudio(asset))remember(key,bytes);
  if(save&&found?.name!==target)try{await (await caches.open(target)).put(url,response.clone());}catch(error){if(required||error.name!=='QuotaExceededError')throw error;}
  return response;
}
