const SUPABASE_URL = "https://mspkoptqnnlvkzxbtnrq.supabase.co";

const SUPABASE_KEY = "sb_publishable_k7PDykiov8lCEtzSAFB7zA_HBwl8zO0";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
const WHATSAPP_NUMBER = "8766961357";
let products = [];
  
let cart = [];
const money = value => value == null || value === "" ? "Price on request" : new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(value));

  async function renderProducts() {
  const grid = document.getElementById("product-grid");

  grid.innerHTML = "<p>Loading candles...</p>";

  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .eq("is_available", true)
    .order("id");

  if (error) 
    console.error(
  "Product loading error:",
  error.message,
  error.details,
  error.hint,
  error.code
);

  products = data.map(p => ({
    id: Number(p.id),
    name: p.name,
    price: Number(p.price),
    pricelable: p.price_label,
    category: p.category,
    description: p.description,
    image: p.image_url
  }));

  grid.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-image">
        ${p.image
          ? `<img src="${p.image}" alt="${p.name}">`
          : `<div class="product-placeholder">${p.name}</div>`
        }
      </div>
      <div class="product-meta">
        <h3>${p.name}</h3>
        <span class="product-price">${money(p.price)}</span>
      </div>
      <p class="product-description">${p.description || ""}</p>
      <p class="product-price-label">${p.pricelable || ""}</p>
      <button class="add-button" data-add="${p.id}">
        Add to bag +
      </button>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.add));
    });
  });
}

function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});renderCart();openCart();}
function renderCart(){
  const count=cart.reduce((n,x)=>n+x.qty,0);
  document.getElementById("cart-count").textContent=count;
  document.getElementById("drawer-count").textContent=`(${count})`;
  const items=document.getElementById("cart-items");
  if(!cart.length){items.innerHTML='<p class="empty-cart">Your bag is waiting for a little glow.</p>';document.getElementById("cart-total").textContent="₹0";return;}
  items.innerHTML=cart.map(x=>{const p=products.find(y=>y.id===x.id);return `<div class="cart-line"><div><strong>${p.name}</strong><small>${money(p.price)}</small></div><div class="cart-controls"><button data-dec="${p.id}">−</button><span>${x.qty}</span><button data-inc="${p.id}">+</button></div></div>`}).join("");
  const total=cart.reduce((sum,x)=>{const p=products.find(y=>y.id===x.id);return sum+(Number(p.price)||0)*x.qty},0);
  const hasUnknown=cart.some(x=>products.find(p=>p.id===x.id).price==null);
  document.getElementById("cart-total").textContent=hasUnknown?"Price to be confirmed":money(total);
  items.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{cart.find(x=>x.id===Number(b.dataset.inc)).qty++;renderCart();});
  items.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const id=Number(b.dataset.dec),it=cart.find(x=>x.id===id);it.qty--;if(it.qty<=0)cart=cart.filter(x=>x.id!==id);renderCart();});
}
function openCart(){document.getElementById("cart-drawer").classList.add("open");document.getElementById("cart-overlay").classList.add("open");}
function closeCart(){document.getElementById("cart-drawer").classList.remove("open");document.getElementById("cart-overlay").classList.remove("open");}
document.querySelector(".cart-trigger").addEventListener("click",openCart);
document.getElementById("close-cart").addEventListener("click",closeCart);
document.getElementById("cart-overlay").addEventListener("click",closeCart);
document.getElementById("checkout").addEventListener("click",()=>{
  if(!cart.length){alert("Your bag is empty.");return;}
  const lines=cart.map(x=>{const p=products.find(y=>y.id===x.id);return `${p.name} x ${x.qty} — ${money(p.price)}`});
  const total=cart.reduce((sum,x)=>sum+(Number(products.find(p=>p.id===x.id).price)||0)*x.qty,0);
  const unknown=cart.some(x=>products.find(p=>p.id===x.id).price==null);
  const msg=`Hello! I would like to enquire about placing an order:\n${lines.join("\n")}\n${unknown?"Please confirm product prices.":`Subtotal: ${money(total)}`}\nPlease confirm availability, delivery charges and payment details.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
});
function formToWhatsApp(form,heading){
  const data=new FormData(form);const details=[...data.entries()].map(([k,v])=>`${k}: ${v}`).join("\n");
  const msg=`${heading}\n${details}\n\nPlease let me know availability and the next steps.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
}
document.getElementById("custom-order-form").addEventListener("submit",e=>{e.preventDefault();formToWhatsApp(e.currentTarget,"CUSTOM CANDLE ENQUIRY");});
document.getElementById("bulk-form").addEventListener("submit",e=>{e.preventDefault();formToWhatsApp(e.currentTarget,"BULK / EVENT ENQUIRY");});
document.querySelector(".menu-toggle").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".main-nav").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
