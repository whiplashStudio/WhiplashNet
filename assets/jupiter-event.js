(function(){
'use strict';
const PROJECT_URL='https://nwwrmrirecrbgqsvxmtv.supabase.co';
const PUBLIC_KEY='sb_publishable_OyhoamHKxJRj46ACvGov8g_LH2-pvQ_';
const ADMIN_ID='e48c6245-9844-4f4c-83ee-eadc08ba19f1';
const EVENT_KEY='jupiter-pulsar';
function loadSupabase(){return new Promise((resolve,reject)=>{if(window.supabase?.createClient)return resolve();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
function addStyles(){
 if(document.getElementById('whe-styles'))return;
 const style=document.createElement('style');style.id='whe-styles';style.textContent=`
 #whiplash-event-root{position:relative;z-index:2147483000}
 .whe-overlay{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#02040b;isolation:isolate;animation:whe-fade-in 1.2s ease both}
 .whe-overlay[hidden]{display:none}
 .whe-stars,.whe-nebula,.whe-jupiter,.whe-pulsar,.whe-beam,.whe-vignette{position:absolute;pointer-events:none}
 .whe-stars{inset:-50%;background-image:radial-gradient(1px 1px at 8% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 22% 72%,#b9d8ff 98%,transparent),radial-gradient(2px 2px at 42% 28%,#fff 98%,transparent),radial-gradient(1px 1px at 67% 64%,#fff 98%,transparent),radial-gradient(1px 1px at 83% 22%,#c4dcff 98%,transparent),radial-gradient(1px 1px at 91% 81%,#fff 98%,transparent),radial-gradient(1px 1px at 54% 89%,#fff 98%,transparent);background-size:390px 310px;opacity:.75;animation:whe-star-drift 100s linear infinite}
 .whe-nebula{inset:-20%;background:radial-gradient(ellipse at 77% 49%,#163e7955 0,transparent 24%),radial-gradient(ellipse at 70% 55%,#6d2e9b33 0,transparent 36%),radial-gradient(ellipse at 24% 30%,#0c477044 0,transparent 33%);filter:blur(38px);animation:whe-nebula-drift 24s ease-in-out infinite alternate}
 .whe-jupiter{width:min(67vw,790px);height:min(67vw,790px);min-width:440px;min-height:440px;left:clamp(-270px,-9vw,-80px);top:50%;transform:translateY(-50%);border-radius:50%;overflow:hidden;background:repeating-linear-gradient(0deg,transparent 0 13px,#fff2 14px 18px,transparent 19px 30px,#4b211d55 31px 39px,transparent 40px 54px),linear-gradient(165deg,#e9c89b 0%,#a96c4e 17%,#e8bb83 28%,#6f4036 42%,#d6a06e 53%,#8b5344 68%,#e5c08d 82%,#674039 100%);box-shadow:inset -55px -10px 110px #080b16,inset 28px 0 60px #fff4,0 0 100px #d49b5a26;animation:whe-planet-float 18s ease-in-out infinite}
 .whe-jupiter:before{content:"";position:absolute;inset:-10%;border-radius:50%;background:repeating-linear-gradient(0deg,#281b1b22 0 5px,transparent 6px 19px,#fff2 20px 26px,transparent 27px 45px);filter:blur(5px);transform:rotate(-8deg);animation:whe-clouds 55s linear infinite}
 .whe-jupiter:after{content:"";position:absolute;width:28%;height:12%;left:35%;top:55%;border-radius:50%;background:radial-gradient(ellipse,#9c4633 0,#b96d4e 48%,#7a453b 72%,transparent 74%);box-shadow:0 0 22px #5a2c2a66;transform:rotate(-12deg)}
 .whe-pulsar{width:13px;height:13px;right:clamp(12%,20vw,27%);top:47%;border-radius:50%;background:#fff;box-shadow:0 0 8px 4px #fff,0 0 25px 13px #9ddaff,0 0 75px 35px #348dffbb,0 0 170px 80px #245bff66;animation:whe-pulse 2.7s ease-in-out infinite}
 .whe-pulsar:before,.whe-pulsar:after{content:"";position:absolute;left:50%;top:50%;width:min(64vw,760px);height:3px;transform:translate(-50%,-50%) rotate(-17deg);transform-origin:center;background:linear-gradient(90deg,transparent 0%,#6bbaff00 28%,#9bdcff55 43%,#fff 50%,#9bdcff88 55%,#3f82ff22 73%,transparent 100%);filter:blur(1px);animation:whe-beam 2.7s ease-in-out infinite}
 .whe-pulsar:after{transform:translate(-50%,-50%) rotate(163deg);opacity:.65;animation-delay:.18s}
 .whe-vignette{inset:0;background:radial-gradient(ellipse at 56% 50%,transparent 28%,#02040b55 72%,#02040b 110%);box-shadow:inset 0 0 160px 55px #02040b}
 .whe-close{position:absolute;z-index:5;right:22px;top:18px;width:42px;height:42px;border:1px solid #ffffff55;border-radius:50%;background:#07101b88;color:#fff;font:300 27px/1 Arial;cursor:pointer;backdrop-filter:blur(8px);transition:background .2s,transform .2s}
 .whe-close:hover{background:#3976a988;transform:rotate(90deg)}
 .whe-admin-launch{position:fixed;z-index:2147483001;right:18px;bottom:18px;border:1px solid #7e9cbd;background:#08111feF;color:#e9f4ff;padding:12px 15px;font:11px monospace;letter-spacing:1px;cursor:pointer}
 .whe-admin{position:fixed;z-index:2147483002;right:18px;bottom:68px;width:min(340px,calc(100vw - 36px));padding:20px;background:#101a29;color:#eaf3ff;border:1px solid #526b8b;box-shadow:0 18px 65px #000a;font:13px system-ui}
 .whe-admin[hidden],.whe-admin-launch[hidden]{display:none}.whe-admin h2{font-size:18px;margin:0 0 8px}.whe-admin p{color:#aebed1;line-height:1.5}.whe-admin-row{display:flex;gap:8px;margin-top:14px}.whe-admin button{flex:1;padding:11px 8px;border:1px solid #526b8b;background:#172941;color:#eaf3ff;cursor:pointer;font:11px monospace}.whe-admin button.primary{background:#b8dfff;color:#06111e;border-color:#b8dfff}.whe-admin-status{min-height:18px;margin-top:12px;color:#b8dfff;font-size:12px}
 @keyframes whe-fade-in{from{opacity:0}to{opacity:1}}@keyframes whe-star-drift{from{transform:rotate(0) translate3d(0,0,0)}to{transform:rotate(7deg) translate3d(-5%,3%,0)}}@keyframes whe-nebula-drift{from{transform:translate3d(-2%,1%,0) scale(1)}to{transform:translate3d(3%,-2%,0) scale(1.12)}}@keyframes whe-planet-float{0%,100%{margin-top:0}50%{margin-top:-17px}}@keyframes whe-clouds{from{background-position:0 0}to{background-position:0 500px}}@keyframes whe-pulse{0%,100%{transform:scale(.72);opacity:.75}50%{transform:scale(1.45);opacity:1}}@keyframes whe-beam{0%,100%{opacity:.25;filter:blur(3px)}50%{opacity:1;filter:blur(.4px)}}
 @media(max-width:650px){.whe-jupiter{left:-245px;width:520px;height:520px;min-width:520px;min-height:520px}.whe-pulsar{right:20%;top:48%;}.whe-close{right:12px;top:12px}}
 @media(prefers-reduced-motion:reduce){.whe-stars,.whe-nebula,.whe-jupiter,.whe-jupiter:before,.whe-pulsar,.whe-pulsar:before,.whe-pulsar:after{animation:none!important}}
 `;document.head.appendChild(style);
}
function init(client){
 if(document.getElementById('whiplash-event-root'))return;
 addStyles();
 const root=document.createElement('div');root.id='whiplash-event-root';
 const overlay=document.createElement('section');overlay.className='whe-overlay';overlay.hidden=true;overlay.setAttribute('aria-label','Animated space scene');
 overlay.innerHTML='<div class="whe-stars"></div><div class="whe-nebula"></div><div class="whe-jupiter"></div><div class="whe-pulsar"></div><div class="whe-vignette"></div><button class="whe-close" type="button" aria-label="Close animation">×</button>';
 root.appendChild(overlay);
 const adminLaunch=document.createElement('button');adminLaunch.className='whe-admin-launch';adminLaunch.type='button';adminLaunch.textContent='✦ EVENT CONTROL';adminLaunch.hidden=true;
 const admin=document.createElement('aside');admin.className='whe-admin';admin.hidden=true;
 admin.innerHTML='<h2>Jupiter event control</h2><p>Show or hide the full-screen Jupiter and pulsar animation. The visitor view contains no text.</p><div class="whe-admin-row"><button class="primary" id="whe-activate">ACTIVATE</button><button id="whe-deactivate">DEACTIVATE</button></div><div class="whe-admin-row"><button id="whe-preview">PREVIEW</button><button id="whe-close-panel">CLOSE</button></div><div class="whe-admin-status" id="whe-status" aria-live="polite"></div>';
 root.append(adminLaunch,admin);document.body.appendChild(root);
 const $=id=>admin.querySelector('#'+id);let eventRow=null,isAdmin=false,previewing=false;
 function paint(row){eventRow=row;if(!row?.is_active){if(!previewing)overlay.hidden=true;return;}overlay.hidden=false;}
 function dismiss(){previewing=false;overlay.hidden=true;if(eventRow?.updated_at)sessionStorage.setItem('whe-dismissed-'+EVENT_KEY,eventRow.updated_at);}
 overlay.querySelector('.whe-close').addEventListener('click',dismiss);
 adminLaunch.addEventListener('click',()=>{admin.hidden=!admin.hidden;});
 $('whe-close-panel').addEventListener('click',()=>admin.hidden=true);
 $('whe-preview').addEventListener('click',()=>{previewing=true;overlay.hidden=false;$('whe-status').textContent='Previewing animation.';});
 async function load(){const {data,error}=await client.from('site_events').select('event_key,is_active,updated_at').eq('event_key',EVENT_KEY).maybeSingle();if(error){console.warn('Whiplash event load:',error.message);return;}eventRow=data;if(data?.is_active){const dismissed=sessionStorage.getItem('whe-dismissed-'+EVENT_KEY)===data.updated_at;if(!dismissed&&!previewing)overlay.hidden=false;}else if(!previewing)overlay.hidden=true;}
 async function save(active){const status=$('whe-status');status.textContent='Saving…';const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user||user.id!==ADMIN_ID){status.textContent='Admin sign-in required.';return;}const row={event_key:EVENT_KEY,is_active:active,updated_by:user.id,updated_at:new Date().toISOString()};const {error}=await client.from('site_events').upsert(row,{onConflict:'event_key'});if(error){status.textContent='Could not save: '+error.message;return;}status.textContent=active?'Event activated.':'Event deactivated.';previewing=false;sessionStorage.removeItem('whe-dismissed-'+EVENT_KEY);await load();}
 $('whe-activate').addEventListener('click',()=>save(true));$('whe-deactivate').addEventListener('click',()=>save(false));
 client.auth.getUser().then(({data})=>{isAdmin=data?.user?.id===ADMIN_ID;adminLaunch.hidden=!isAdmin;if(isAdmin)load();});
 client.auth.onAuthStateChange((_event,session)=>{isAdmin=session?.user?.id===ADMIN_ID;adminLaunch.hidden=!isAdmin;if(isAdmin)load();else admin.hidden=true;});
 load();setInterval(load,20000);
}
loadSupabase().then(()=>{const client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY);init(client);}).catch(err=>console.warn('Whiplash event system unavailable:',err));
})();