(function(){
'use strict';
const PROJECT_URL='https://nwwrmrirecrbgqsvxmtv.supabase.co';
const PUBLIC_KEY='sb_publishable_OyhoamHKxJRj46ACvGov8g_LH2-pvQ_';
const ADMIN_ID='e48c6245-9844-4f4c-83ee-eadc08ba19f1';
const EVENT_KEY='jupiter-pulsar';
const base='/WhiplashNet/';
function loadSupabase(){return new Promise((resolve,reject)=>{if(window.supabase?.createClient)return resolve();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
function el(tag,cls,html){const n=document.createElement(tag);if(cls)n.className=cls;if(html!==undefined)n.innerHTML=html;return n;}
function init(client){
 if(document.getElementById('whiplash-event-root'))return;
 const root=el('div');root.id='whiplash-event-root';
 const overlay=el('section','whe-overlay');overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Whiplash special event');
 overlay.innerHTML='<div class="whe-stars"></div><div class="whe-nebula"></div><div class="whe-pulsar"></div><div class="whe-jupiter"></div><div class="whe-vignette"></div><div class="whe-coordinates">DEEP SPACE ARRAY // SIGNAL DETECTED<br>JOVIAN SYSTEM // UNKNOWN OBJECT</div><div class="whe-content"><div class="whe-kicker">/// WHIPLASH STUDIOS · LIVE EVENT</div><h1 class="whe-title"></h1><p class="whe-subtitle"></p><p class="whe-message"></p><div class="whe-actions"><button class="whe-button" type="button"></button><button class="whe-dismiss" type="button">Dismiss transmission</button></div></div>';
 root.appendChild(overlay);
 const adminLaunch=el('button','whe-admin-launch','✦ EVENT CONTROL');adminLaunch.type='button';adminLaunch.hidden=true;
 const admin=el('aside','whe-admin');admin.hidden=true;
 admin.innerHTML='<h2>Site-wide event control</h2><p>Publish the Jupiter pulsar transmission across WhiplashNet. Visitors will see the cinematic event on any supported site page.</p><label for="whe-title">Headline</label><input id="whe-title" maxlength="90"><label for="whe-subtitle">Subheading</label><input id="whe-subtitle" maxlength="180"><label for="whe-message">Transmission text</label><textarea id="whe-message" maxlength="500"></textarea><label for="whe-button-label">Main button label</label><input id="whe-button-label" maxlength="40"><div class="whe-admin-row"><button class="primary" id="whe-activate">ACTIVATE EVENT</button><button id="whe-deactivate">DEACTIVATE</button></div><div class="whe-admin-row"><button id="whe-preview">PREVIEW</button><button id="whe-close">CLOSE PANEL</button></div><div class="whe-admin-status" id="whe-status" aria-live="polite"></div>';
 root.append(adminLaunch,admin);document.body.appendChild(root);
 const $=id=>admin.querySelector('#'+id);
 let eventRow=null,isAdmin=false;
 function paint(row){eventRow=row;if(!row?.is_active){overlay.hidden=true;return;}
  overlay.querySelector('.whe-title').textContent=row.title;
  overlay.querySelector('.whe-subtitle').textContent=row.subtitle;
  overlay.querySelector('.whe-message').textContent=row.message;
  overlay.querySelector('.whe-button').textContent=row.button_label;
  const dismissed=sessionStorage.getItem('whe-dismissed-'+EVENT_KEY)===row.updated_at;
  overlay.hidden=dismissed;
 }
 function dismiss(){if(eventRow)sessionStorage.setItem('whe-dismissed-'+EVENT_KEY,eventRow.updated_at);overlay.hidden=true;}
 overlay.querySelector('.whe-dismiss').addEventListener('click',dismiss);
 overlay.querySelector('.whe-button').addEventListener('click',dismiss);
 adminLaunch.addEventListener('click',()=>{admin.hidden=!admin.hidden;});
 $('whe-close').addEventListener('click',()=>admin.hidden=true);
 $('whe-preview').addEventListener('click',()=>{const row={is_active:true,title:$('whe-title').value||'A SIGNAL FROM JUPITER',subtitle:$('whe-subtitle').value||'Something is waking in the darkness.',message:$('whe-message').value||'An unknown pulsar has been detected beyond Jupiter. Stay tuned.',button_label:$('whe-button-label').value||'Continue exploring',updated_at:'preview-'+Date.now()};paint(row);});
 function fill(row){$('whe-title').value=row?.title||'A SIGNAL FROM JUPITER';$('whe-subtitle').value=row?.subtitle||'Something is waking in the darkness.';$('whe-message').value=row?.message||'An unknown pulsar has been detected beyond Jupiter. Stay tuned.';$('whe-button-label').value=row?.button_label||'Continue exploring';}
 async function load(){const {data,error}=await client.from('site_events').select('event_key,is_active,title,subtitle,message,button_label,updated_at').eq('event_key',EVENT_KEY).maybeSingle();if(error){console.warn('Whiplash event load:',error.message);return;}if(data){paint(data);if(isAdmin)fill(data);}else paint(null);}
 async function save(active){const status=$('whe-status');status.textContent='Saving event settings…';const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user||user.id!==ADMIN_ID){status.textContent='Admin sign-in required.';return;}
 const row={event_key:EVENT_KEY,is_active:active,title:$('whe-title').value.trim()||'A SIGNAL FROM JUPITER',subtitle:$('whe-subtitle').value.trim()||'Something is waking in the darkness.',message:$('whe-message').value.trim()||'An unknown pulsar has been detected beyond Jupiter. Stay tuned.',button_label:$('whe-button-label').value.trim()||'Continue exploring',updated_by:user.id,updated_at:new Date().toISOString()};
 const {data,error}=await client.from('site_events').upsert(row,{onConflict:'event_key'}).select().single();if(error){status.textContent='Could not save: '+error.message;return;}status.textContent=active?'Event is now LIVE across the site.':'Event deactivated.';sessionStorage.removeItem('whe-dismissed-'+EVENT_KEY);paint(data);}
 $('whe-activate').addEventListener('click',()=>save(true));$('whe-deactivate').addEventListener('click',()=>save(false));
 client.auth.getUser().then(({data})=>{isAdmin=data?.user?.id===ADMIN_ID;if(isAdmin){adminLaunch.hidden=false;load();}});
 client.auth.onAuthStateChange((_event,session)=>{isAdmin=session?.user?.id===ADMIN_ID;adminLaunch.hidden=!isAdmin;if(isAdmin)load();else admin.hidden=true;});
 load();setInterval(load,20000);
}
loadSupabase().then(()=>{const client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY);init(client);}).catch(err=>console.warn('Whiplash event system unavailable:',err));
})();