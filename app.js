const samples = [
 {id:1,type:"offering",item:"Portal",want:"Sound + adds",category:"Fruits",rarity:"Legendary",emoji:"🌀",user:"RiftRunner",time:"Just now"},
 {id:2,type:"looking",item:"Kitsune",want:"Dragon / good offers",category:"Fruits",rarity:"Mythical",emoji:"🦊",user:"NovaTrades",time:"5 min ago"},
 {id:3,type:"offering",item:"2x Money",want:"Fruit storage",category:"Gamepasses",rarity:"Legendary",emoji:"💰",user:"CloudByte",time:"12 min ago"},
 {id:4,type:"offering",item:"Dark Blade",want:"Perm fruit offers",category:"Gamepasses",rarity:"Mythical",emoji:"⚔️",user:"BladeMain",time:"20 min ago"},
 {id:5,type:"looking",item:"Leopard",want:"Mammoth + adds",category:"Fruits",rarity:"Mythical",emoji:"🐆",user:"Kairo",time:"31 min ago"},
 {id:6,type:"offering",item:"Cursed Dual Katana",want:"Offers",category:"Items",rarity:"Mythical",emoji:"🗡️",user:"Zenith",time:"45 min ago"}
];
let listings = [...samples];
let activeCategory = "All";
const $ = id => document.getElementById(id);
const grid = $("listingGrid");
function render(){
 const q=$("searchInput").value.trim().toLowerCase(), type=$("typeFilter").value, rarity=$("rarityFilter").value, sort=$("sortFilter").value;
 let rows=listings.filter(x=>(activeCategory==="All"||x.category===activeCategory)&&(type==="all"||x.type===type)&&(rarity==="all"||x.rarity===rarity)&&[x.item,x.want,x.user,x.category].join(" ").toLowerCase().includes(q));
 if(sort==="oldest") rows.reverse();
 grid.innerHTML=rows.map(x=>`<article class="trade-card"><div class="card-top"><span class="type-tag type-${x.type}">${x.type==="offering"?"↑ OFFERING":"⌕ LOOKING FOR"}</span><span class="rarity-tag">${x.rarity}</span></div><div class="item-line"><div class="item-emoji">${x.emoji}</div><div><h3>${escapeHtml(x.item)}</h3><small>${escapeHtml(x.category)} · ${escapeHtml(x.time)}</small></div></div><div class="want-line">WANTS IN RETURN<b>${escapeHtml(x.want)}</b></div><div class="card-bottom"><div class="trader"><span class="trader-avatar">${escapeHtml(x.user[0].toUpperCase())}</span>${escapeHtml(x.user)}</div><button class="view-btn" data-view="${x.id}">View offer ↗</button></div></article>`).join("");
 $("emptyState").classList.toggle("hidden",rows.length>0);
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
["searchInput","typeFilter","rarityFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("categoryRow").addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("selected",c===b));render();});
$("clearFilters").addEventListener("click",()=>{$("searchInput").value="";$("typeFilter").value="all";$("rarityFilter").value="all";$("sortFilter").value="newest";activeCategory="All";document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("selected",c.dataset.category==="All"));render();});
const dialog=$("createDialog");
["openCreate","openCreate2","heroCreate","ctaCreate"].forEach(id=>$(id).addEventListener("click",()=>dialog.showModal()));
$("closeCreate").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
$("listingForm").addEventListener("submit",e=>{e.preventDefault();const item=$("newItem").value.trim(),want=$("newWant").value.trim();if(!item||!want)return;const cat=$("newCategory").value;const emoji=cat==="Fruits"?"🍈":cat==="Items"?"⚔️":cat==="Gamepasses"?"✧":"◆";listings.unshift({id:Date.now(),type:$("newType").value,item,want,category:cat,rarity:$("newRarity").value,emoji,user:"You",time:"Just now"});$("listingForm").reset();dialog.close();activeCategory="All";$("clearFilters").click();document.querySelector("#market").scrollIntoView({behavior:"smooth"});});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(!b)return;const x=listings.find(t=>t.id===Number(b.dataset.view));if(x)alert("Trade preview\n\n"+x.item+"\nWants: "+x.want+"\nTrader: "+x.user+"\n\nMessaging and verified profiles will be added when accounts are connected.");});
render();