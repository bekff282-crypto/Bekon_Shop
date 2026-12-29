// BEKON SHOP — настройки
// ДЕМО-ТОВАРЫ: замени на реальные предложения, которые разрешено передавать/продавать.
const cart=new Map();let activeCategory="all";
const money=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₸";
const grid=document.getElementById("productGrid"),search=document.getElementById("searchInput");
const drawer=document.getElementById("cartDrawer"),overlay=document.getElementById("overlay");
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderProducts(){
 const q=search.value.trim().toLowerCase();
 const list=products.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&[p.name,p.description,p.label].some(x=>x.toLowerCase().includes(q)));
 grid.innerHTML=list.map(p=>`<article class="product-card"><a class="product-art" href="product.html?id=${p.id}" aria-label="Подробнее: ${safe(p.name)}"><span class="tag">${safe(p.tag)}</span><img src="${safe(p.image)}" alt="${safe(p.name)}" loading="lazy"></a><div class="product-info"><div class="category-label">${safe(p.label)}</div><h3><a href="product.html?id=${p.id}">${safe(p.name)}</a></h3><p>${safe(p.description)}</p><div class="product-bottom"><b class="price">${money(p.price)}</b><div class="product-actions"><a class="details-link" href="product.html?id=${p.id}">Подробнее ↗</a><button class="add" data-add="${p.id}">+ В корзину</button></div></div></div></article>`).join("");
 document.getElementById("emptyState").hidden=list.length!==0;
}
function add(id){cart.set(id,(cart.get(id)||0)+1);renderCart();toast("Товар добавлен в корзину");}
function qty(id,d){const n=(cart.get(id)||0)+d;if(n<1)cart.delete(id);else cart.set(id,n);renderCart();}
function renderCart(){
 const entries=[...cart.entries()],count=entries.reduce((s,[,n])=>s+n,0),total=entries.reduce((s,[id,n])=>s+products.find(p=>p.id===id).price*n,0);
 document.getElementById("cartCount").textContent=count;document.getElementById("cartTotal").textContent=money(total);
 document.getElementById("cartItems").innerHTML=entries.length?entries.map(([id,n])=>{const p=products.find(x=>x.id===id);return `<div class="cart-row"><div><h4>${safe(p.name)}</h4><small>${money(p.price)} за шт.</small></div><div class="cart-row-right"><strong>${money(p.price*n)}</strong><div class="qty"><button data-qty="${id}" data-d="-1">−</button><span>${n}</span><button data-qty="${id}" data-d="1">+</button></div></div></div>`}).join(""):'<div class="cart-empty">Корзина пока пуста.<br>Добавь товары из каталога.</div>';
 const btn=document.getElementById("checkoutButton");btn.disabled=!entries.length;btn.style.opacity=entries.length?1:.45;
}
function openCart(){drawer.classList.add("open");overlay.classList.add("show");drawer.setAttribute("aria-hidden","false");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");drawer.setAttribute("aria-hidden","true");}
let toastTimer;function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900);}
function sendOrder(){
 if(!cart.size)return;
 if(TELEGRAM_USERNAME==="YOUR_TELEGRAM_USERNAME"){toast("Укажи Telegram username в products.js");return;}
 const rows=[...cart.entries()].map(([id,n])=>{const p=products.find(x=>x.id===id);return `• ${p.name} × ${n} — ${money(p.price*n)}`;});
 const sum=[...cart.entries()].reduce((s,[id,n])=>s+products.find(p=>p.id===id).price*n,0);
 const msg=`Здравствуйте! Хочу оформить заказ в Bekon Shop:\n\n${rows.join("\n")}\n\nИтого: ${money(sum)}\n\nПожалуйста, уточните наличие и условия покупки.`;
 window.open(`https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(msg)}`,"_blank","noopener,noreferrer");
}
grid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)add(Number(b.dataset.add));});
document.getElementById("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(b)qty(Number(b.dataset.qty),Number(b.dataset.d));});
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
search.addEventListener("input",renderProducts);
document.getElementById("openCart").addEventListener("click",openCart);document.getElementById("closeCart").addEventListener("click",closeCart);overlay.addEventListener("click",closeCart);document.getElementById("checkoutButton").addEventListener("click",sendOrder);
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("show"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("show")));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});
const contact=document.getElementById("contactTelegram");if(TELEGRAM_USERNAME!=="YOUR_TELEGRAM_USERNAME")contact.href=`https://t.me/${TELEGRAM_USERNAME}`;
// Плавное появление блоков при прокрутке
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){ entry.target.classList.add("revealed"); revealObserver.unobserve(entry.target); } }), {threshold:.12});
document.querySelectorAll(".section, .benefit-grid article, .step-grid article, .review-grid article").forEach(el => { el.classList.add("reveal"); revealObserver.observe(el); });
renderProducts();renderCart();
