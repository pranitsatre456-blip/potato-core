import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const samples = [
 {id:"demo-1",type:"offering",item:"Portal",want:"Sound + adds",category:"Fruits",rarity:"Legendary",emoji:"🌀",user:"RiftRunner",time:"Example"},
 {id:"demo-2",type:"looking",item:"Kitsune",want:"Dragon / good offers",category:"Fruits",rarity:"Mythical",emoji:"🦊",user:"NovaTrades",time:"Example"},
 {id:"demo-3",type:"offering",item:"2x Money",want:"Fruit storage",category:"Gamepasses",rarity:"Legendary",emoji:"💰",user:"CloudByte",time:"Example"},
 {id:"demo-4",type:"offering",item:"Dark Blade",want:"Perm fruit offers",category:"Gamepasses",rarity:"Mythical",emoji:"⚔️",user:"BladeMain",time:"Example"},
 {id:"demo-5",type:"looking",item:"Leopard",want:"Mammoth + adds",category:"Fruits",rarity:"Mythical",emoji:"🐆",user:"Kairo",time:"Example"},
 {id:"demo-6",type:"offering",item:"Cursed Dual Katana",want:"Offers",category:"Items",rarity:"Mythical",emoji:"🗡️",user:"Zenith",time:"Example"}
];
let listings=[...samples], activeCategory="All", currentUser=null;
const $=id=>document.getElementById(id), grid=$("listingGrid");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function timeLabel(date){const d=new Date(date);return Number.isNaN(d.getTime())?"Recently":d.toLocaleDateString();}
function render(){
 const q=$("searchInput").value.trim().toLowerCase(),type=$("typeFilter").value,rarity=$("rarityFilter").value,sort=$("sortFilter").value;
 let rows=listings.filter(x=>(activeCategory==="All"||x.category===activeCategory)&&(type==="all"||x.type===type)&&(rarity==="all"||x.rarity===rarity)&&[x.item,x.want,x.user,x.category].join(" ").toLowerCase().includes(q));
 if(sort==="oldest")rows.reverse();
 grid.innerHTML=rows.map(x=>`<article class="trade-card"><div class="card-top"><span class="type-tag type-${x.type}">${x.type==="offering"?"↑ OFFERING":"⌕ LOOKING FOR"}</span><span class="rarity-tag">${esc(x.rarity)}</span></div><div class="item-line"><div class="item-emoji">${esc(x.emoji||"◆")}</div><div><h3>${esc(x.item)}</h3><small>${esc(x.category)} · ${esc(x.time)}</small></div></div><div class="want-line">WANTS IN RETURN<b>${esc(x.want)}</b></div><div class="card-bottom"><div class="trader"><span class="trader-avatar">${esc((x.user||"T")[0].toUpperCase())}</span>${esc(x.user||"Trader")}</div><button class="view-btn" data-view="${esc(x.id)}">View offer ↗</button></div></article>`).join("");
 $("emptyState").classList.toggle("hidden",rows.length>0);
}
function setNotice(msg,isError=false){const n=$("authNotice");if(n){n.textContent=msg;n.style.color=isError?"#ff9b9b":"#8fe0bd";}}
function authDialog(open=true){const d=$("authDialog");if(open)d.showModal();else d.close();}
async function loadListings(){
 const {data,error}=await supabase.from("listings").select("id,user_id,listing_type,item_name,wanted_item,category,rarity,created_at,profiles(username,display_name)").eq("status","active").order("created_at",{ascending:false}).limit(60);
 if(error){console.error("Listing load:",error.message);return;}
 const live=(data||[]).map(x=>({id:x.id,type:x.listing_type,item:x.item_name,want:x.wanted_item,category:x.category,rarity:x.rarity,user:x.profiles?.display_name||x.profiles?.username||"Trader",time:timeLabel(x.created_at),emoji:x.category==="Fruits"?"🍈":x.category==="Items"?"⚔️":x.category==="Gamepasses"?"✧":"◆"}));
 listings=[...live,...samples];render();
}
async function refreshAuth(){
 const {data}=await supabase.auth.getSession();currentUser=data.session?.user||null;
 const authBtn=$("authButton"),createBtns=["openCreate","openCreate2","heroCreate","ctaCreate"];
 if(currentUser){authBtn.textContent="Sign out";authBtn.classList.remove("btn-primary");authBtn.classList.add("btn-outline");}
 else{authBtn.textContent="Log in";authBtn.classList.add("btn-primary");authBtn.classList.remove("btn-outline");}
 createBtns.forEach(id=>$(id).title=currentUser?"Create a listing":"Sign in to create a listing");
}
$("authButton").addEventListener("click",async()=>{if(currentUser){await supabase.auth.signOut();await refreshAuth();setNotice("You are signed out.");}else authDialog();});
$("authMode").addEventListener("change",()=>{$("authSubmit").textContent=$("authMode").value==="signup"?"Create account":"Log in";});
$("authForm").addEventListener("submit",async e=>{
 e.preventDefault();const email=$("authEmail").value.trim(),password=$("authPassword").value,mode=$("authMode").value;
 setNotice("Working…");
 const result=mode==="signup"
  ? await supabase.auth.signUp({email,password,options:{data:{username:$("authUsername").value.trim()||email.split("@")[0],display_name:$("authDisplay").value.trim()||"Trader"}}})
  : await supabase.auth.signInWithPassword({email,password});
 if(result.error){setNotice(result.error.message,true);return;}
 if(mode==="signup"&&!result.data.session){setNotice("Account created. Check your email to confirm, then log in.");return;}
 setNotice(mode==="signup"?"Account created.":"You are logged in.");await refreshAuth();await loadListings();setTimeout(()=>authDialog(false),700);
});
$("googleAuth").addEventListener("click",async()=>{setNotice("Opening Google sign-in…");const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}});if(error)setNotice(error.message,true);});
supabase.auth.onAuthStateChange(()=>{refreshAuth();});
["searchInput","typeFilter","rarityFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("categoryRow").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("selected",c===b));render();});
$("clearFilters").addEventListener("click",()=>{$("searchInput").value="";$("typeFilter").value="all";$("rarityFilter").value="all";$("sortFilter").value="newest";activeCategory="All";document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("selected",c.dataset.category==="All"));render();});
const dialog=$("createDialog");
["openCreate","openCreate2","heroCreate","ctaCreate"].forEach(id=>$(id).addEventListener("click",()=>{if(!currentUser){authDialog();setNotice("Log in before publishing a listing.");return;}dialog.showModal();}));
$("closeCreate").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
$("listingForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser){authDialog();return;}
 const item=$("newItem").value.trim(),want=$("newWant").value.trim(),cat=$("newCategory").value;
 if(!item||!want)return;
 const payload={user_id:currentUser.id,listing_type:$("newType").value,item_name:item,wanted_item:want,category:cat,rarity:$("newRarity").value,details:"",status:"active"};
 const submit=$("listingForm").querySelector('[type="submit"]');submit.disabled=true;submit.textContent="Publishing…";
 const {error}=await supabase.from("listings").insert(payload);
 submit.disabled=false;submit.textContent="Publish listing";
 if(error){alert("Could not publish: "+error.message);return;}
 $("listingForm").reset();dialog.close();await loadListings();$("clearFilters").click();$("market").scrollIntoView({behavior:"smooth"});
});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(!b)return;const x=listings.find(t=>String(t.id)===b.dataset.view);if(!x)return;if(String(x.id).startsWith("demo-")){alert("This is an example listing. Sign in to publish a real offer.");return;}alert("This is a real community listing. Private messaging is the next feature being connected.");});
$("closeAuth").addEventListener("click",()=>authDialog(false));
$("authDialog").addEventListener("click",e=>{if(e.target===$("authDialog"))authDialog(false);});
render();refreshAuth();loadListings();
