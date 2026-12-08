'use client';
import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, Heart, ArrowRight, Star, Truck, ShieldCheck, RotateCcw, Sparkles, Menu, X, Plus, Minus, CheckCircle2, Package, LayoutDashboard, Store, Boxes, Headset, Settings, Bell, ChevronDown, TrendingUp, Users, DollarSign, ShoppingCart, Send, MessageCircle, SlidersHorizontal, Zap, ArrowUpRight } from 'lucide-react';

type Product={id:string;name:string;category:string;price:number;oldPrice:number;rating:number;reviews:number;image:string;badge:string;seller:string;stock:number;description:string};
const demo:Product[]=[
{id:'p1',name:'Studio Wireless Headphones',category:'Electronics',price:129.99,oldPrice:169.99,rating:4.8,reviews:248,image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900',badge:'BESTSELLER',seller:'Nova Audio',stock:24,description:'Immersive sound, soft-touch comfort and all-day battery life.'},
{id:'p2',name:'Everyday Carry Backpack',category:'Accessories',price:74,oldPrice:96,rating:4.7,reviews:183,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900',badge:'TRENDING',seller:'Northline',stock:18,description:'A thoughtfully organized backpack for work and weekends.'},
{id:'p3',name:'Minimal Ceramic Set',category:'Home',price:48,oldPrice:60,rating:4.9,reviews:96,image:'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900',badge:'NEW',seller:'Form & Field',stock:32,description:'A beautiful everyday ceramic set with a handcrafted finish.'},
{id:'p4',name:'Essential Running Shoes',category:'Fashion',price:98,oldPrice:120,rating:4.6,reviews:321,image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',badge:'POPULAR',seller:'Stride Co.',stock:12,description:'Lightweight support designed to keep you moving.'},
{id:'p5',name:'Smart Desk Lamp',category:'Home',price:59,oldPrice:79,rating:4.5,reviews:74,image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900',badge:'SALE',seller:'Luma Living',stock:41,description:'A clean, adjustable light for focused work.'},
{id:'p6',name:'Daily Skincare Kit',category:'Beauty',price:39,oldPrice:52,rating:4.8,reviews:155,image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900',badge:'EDITOR PICK',seller:'Kindred Skin',stock:29,description:'A simple daily ritual with gentle essentials.'},
{id:'p7',name:'Modern Analog Watch',category:'Accessories',price:145,oldPrice:185,rating:4.7,reviews:112,image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900',badge:'LIMITED',seller:'Atelier Time',stock:9,description:'A refined everyday timepiece with a clean silhouette.'},
{id:'p8',name:'Weekend Coffee Kit',category:'Home',price:42,oldPrice:55,rating:4.9,reviews:88,image:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900',badge:'FAN FAVORITE',seller:'Daily Ritual',stock:20,description:'Everything you need for a slower, better coffee ritual.'}
];
const money=(n:number)=>'$'+n.toFixed(2);
export default function Home(){
 const [products,setProducts]=useState<Product[]>(demo),[category,setCategory]=useState('All'),[query,setQuery]=useState(''),[cart,setCart]=useState<{product:Product;qty:number}[]>([]),[liked,setLiked]=useState<string[]>([]),[page,setPage]=useState('Storefront'),[role,setRole]=useState('Customer'),[cartOpen,setCartOpen]=useState(false),[assistantOpen,setAssistantOpen]=useState(false),[message,setMessage]=useState(''),[chat,setChat]=useState<{from:string;text:string}[]>([{from:'ai',text:'Hi! IÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢m Sphere, your marketplace assistant. Ask me about products, orders, returns, or finding the right item.'}]),[notice,setNotice]=useState('');
 const apiBase=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4001/api/v1';
 const [user,setUser]=useState<any>(null);
 const [authOpen,setAuthOpen]=useState(false);
 const [authMode,setAuthMode]=useState('login');
 const [authName,setAuthName]=useState('');
 const [authEmail,setAuthEmail]=useState('');
 const [authPassword,setAuthPassword]=useState('');
 const [authError,setAuthError]=useState('');
 const [authBusy,setAuthBusy]=useState(false);
 const [shippingAddress,setShippingAddress]=useState('');
 const [cartSynced,setCartSynced]=useState(false);
 useEffect(()=>{fetch(`${apiBase}/auth/me`,{credentials:'include'}).then(async r=>{if(!r.ok)return null;const d=await r.json();return d.data?.user||null;}).then(u=>{if(u){setUser(u);setRole(u.role);}}).catch(()=>{});},[]);useEffect(()=>{fetch(`${apiBase}/products`).then(r=>r.json()).then(d=>{if(d.data?.length)setProducts(d.data)}).catch(()=>{});},[]);
 const filtered=useMemo(()=>products.filter(p=>(category==='All'||p.category===category)&&(`${p.name} ${p.description} ${p.seller}`).toLowerCase().includes(query.toLowerCase())),[products,category,query]);
 const count=cart.reduce((n,x)=>n+x.qty,0),total=cart.reduce((n,x)=>n+x.product.price*x.qty,0);
 function add(p:Product){setCartSynced(false);setCart(old=>{const found=old.find(x=>x.product.id===p.id);return found?old.map(x=>x.product.id===p.id?{...x,qty:x.qty+1}:x):[...old,{product:p,qty:1}]});setNotice(`${p.name} added to bag`);setTimeout(()=>setNotice(''),2200);}
 function changeQty(id:string,delta:number){setCartSynced(false);setCart(old=>old.map(x=>x.product.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));}
  async function submitAuth(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  setAuthBusy(true);
  setAuthError('');
  try{
   const endpoint=authMode==='register'?'/auth/register':'/auth/login';
   const payload=authMode==='register'?{name:authName,email:authEmail,password:authPassword}:{email:authEmail,password:authPassword};
   const response=await fetch(`${apiBase}${endpoint}`,{
    method:'POST',
    credentials:'include',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload)
   });
   const data=await response.json();
   if(!response.ok){
  const errorMessage =
    typeof data.message === 'string' ? data.message :
    typeof data.error?.message === 'string' ? data.error.message :
    typeof data.error === 'string' ? data.error :
    `Authentication failed (HTTP ${response.status})`;
  throw new Error(errorMessage);
}
   const loggedInUser=data.data?.user;
   if(!loggedInUser)throw new Error('Account response was incomplete');
   setUser(loggedInUser);
   setRole(loggedInUser.role);
   setAuthOpen(false);
   setAuthPassword('');
   setAuthError('');
   setNotice('Welcome, '+loggedInUser.name);
   setTimeout(()=>setNotice(''),3000);
  }catch(error:any){
   setAuthError(error.message||'Unable to sign in');
  }finally{
   setAuthBusy(false);
  }
 }

 async function handleLogout(){
  try{
   await fetch(`${apiBase}/auth/logout`,{method:'POST',credentials:'include'});
  }finally{
   setUser(null);
   setRole('Customer');
   setPage('Storefront');
   setCart([]);
   setCartSynced(false);
   setNotice('You have been signed out');
   setTimeout(()=>setNotice(''),3000);
  }
 }

 async function handleCheckout(){
  if(!user){
   setAuthMode('login');
   setAuthOpen(true);
   setNotice('Please sign in before checkout');
   return;
  }
  if(!shippingAddress.trim()){
   setNotice('Please enter your shipping address');
   return;
  }
  if(!cart.length)return;
  try{
   if(!cartSynced){
    for(const item of cart){
     const syncResponse=await fetch(`${apiBase}/cart/items`,{
      method:'POST',
      credentials:'include',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
       sessionId:`marketsphere-${user.id}`,
       productId:item.product.id,
       quantity:item.qty
      })
     });
     if(!syncResponse.ok){
      const errorData=await syncResponse.json().catch(()=>({}));
      const errorMessage = typeof errorData.message === 'string' ? errorData.message :
        typeof errorData.error?.message === 'string' ? errorData.error.message :
        typeof errorData.error === 'string' ? errorData.error :
        `Cart sync failed (HTTP ${syncResponse.status})`;
      throw new Error(errorMessage);
     }
    }
    setCartSynced(true);
   }
   const response=await fetch(`${apiBase}/checkout`,{
    method:'POST',
    credentials:'include',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     sessionId:`marketsphere-${user.id}`,
     name:user.name,
     email:user.email,
     address:shippingAddress.trim(),
     idempotencyKey:'checkout-'+Date.now()
    })
   });
   const data=await response.json();
   if(!response.ok){const msg=typeof data.message==='string'?data.message:typeof data.error?.message==='string'?data.error.message:typeof data.error==='string'?data.error:'Checkout failed';throw new Error(msg);}
   setCart([]);
   setCartSynced(false);
   setShippingAddress('');
   setCartOpen(false);
   setNotice(`Order ${data.data.id} placed · ${money(data.data.total)}`);
   setTimeout(()=>setNotice(''),4500);
  }catch(error:any){
   setNotice(error.message||'Checkout could not be completed');
   setTimeout(()=>setNotice(''),4500);
  }
 }
 async function sendChat(){if(!message.trim())return;const q=message;setChat(c=>[...c,{from:'user',text:q}]);setMessage('');try{const r=await fetch(`${apiBase}/ai/assistant`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q})});const d=await r.json();setChat(c=>[...c,{from:'ai',text:d.data?.answer||'I could not reach the assistant right now.'}]);}catch{setChat(c=>[...c,{from:'ai',text:'The assistant is offline, but you can still browse, add products to your cart, and check out normally.'}]);}}
 const isAdmin=page==='Overview'||page==='Orders'||page==='Inventory'||page==='Sellers'||page==='Analytics';
 return <main>
 <div className="announcement"><Sparkles size={13}/> THE MARKETPLACE FOR GOOD FINDS <span>ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â</span> Complimentary shipping on orders over $100</div>
 <header className="topbar"><a className="brand" href="#home"><span className="brand-mark">M</span><span>market<span className="brand-light">sphere</span><small>CURATED MARKETPLACE</small></span></a><nav className="main-nav"><button className={page==='Storefront'?'active':''} onClick={()=>setPage('Storefront')}>Discover</button><button onClick={()=>setPage('Storefront')}>New arrivals</button><button onClick={()=>setPage('Storefront')}>Collections</button><button onClick={()=>{if(!user){setAuthOpen(true);return;}if(!['ADMIN','SUPPORT','WAREHOUSE'].includes(user.role)){setNotice('Dashboard access is restricted to staff accounts');return;}setPage('Overview');}}>Dashboard</button></nav><div className="top-actions"><button className="icon-btn search-toggle" onClick={()=>document.getElementById('search')?.focus()}><Search/></button><button className="icon-btn" onClick={()=>setAssistantOpen(true)} title="Assistant"><Sparkles/></button><button className="icon-btn bag-btn" onClick={()=>setCartOpen(true)}><ShoppingBag/><i>{count}</i></button><button className="icon-btn" onClick={()=>user?handleLogout():setAuthOpen(true)}>{user?'Logout':'Sign in'}</button></div></header>
 <div className="role-strip"><span>{user?`SIGNED IN · ${user.role}`:"GUEST SHOPPING"}</span><span className="role-hint">Account permissions are verified by the server</span></div>{page==='Storefront'?<>
 <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><span/> THE ART OF FINDING GOOD THINGS</div><h1>Find your next<br/><em>favorite thing.</em></h1><p>A considered collection from independent brands and makers. Discover pieces that make everyday a little more special.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'})}>Explore the collection <ArrowRight size={16}/></button><span className="social-proof"><span className="mini-avatars"><b>J</b><b>M</b><b>A</b></span> Loved by 12k+ shoppers</span></div><div className="hero-stats"><div><strong>450+</strong><span>Independent brands</span></div><div><strong>12k</strong><span>Happy customers</span></div><div><strong>4.9/5</strong><span>Average rating</span></div></div></div><div className="hero-visual"><div className="hero-image"/><div className="floating-note"><span className="note-icon"><Star size={15} fill="currentColor"/></span><div><b>Thoughtfully picked</b><small>Good design. Better living.</small></div></div><div className="hero-index">01 <span/> 04</div></div></section>
 <section className="trust-row"><div><Truck/><span><b>Shipping, on us</b><small>On orders over $100</small></span></div><div><ShieldCheck/><span><b>Secure checkout</b><small>Protected payments</small></span></div><div><RotateCcw/><span><b>Easy returns</b><small>30-day return window</small></span></div><div><Heart/><span><b>Small brands, big love</b><small>Shop independent</small></span></div></section>
 <section className="collection section" id="collection"><div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Made to be <em>discovered.</em></h2><p>Pieces worth keeping, from people worth knowing.</p></div><a href="#collection" className="text-link">View all products <ArrowUpRight size={16}/></a></div><div className="shop-toolbar"><div className="category-tabs">{['All','Electronics','Accessories','Home','Fashion','Beauty'].map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="search-box"><Search size={16}/><input id="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find something lovely..."/><SlidersHorizontal size={16}/></div></div><div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-photo" style={{backgroundImage:`url('${p.image}')`}}><span className="product-badge">{p.badge}</span><button className={`heart-btn ${liked.includes(p.id)?'liked':''}`} onClick={()=>setLiked(x=>x.includes(p.id)?x.filter(i=>i!==p.id):[...x,p.id])}><Heart size={17} fill={liked.includes(p.id)?'currentColor':'none'}/></button><button className="quick-add" onClick={()=>add(p)}>Quick add <Plus size={15}/></button></div><div className="product-info"><div className="product-meta"><span>{p.category}</span><span className="rating"><Star size={12} fill="currentColor"/> {p.rating} <small>({p.reviews})</small></span></div><h3>{p.name}</h3><div className="seller-name">by {p.seller}</div><div className="price-row"><b>{money(p.price)}</b><del>{money(p.oldPrice)}</del><span>{Math.round((1-p.price/p.oldPrice)*100)}% off</span></div></div></article>)}</div>{filtered.length===0&&<div className="empty-state">No products found. Try another search.</div>}</section>
 <section className="seller-banner"><div className="seller-art"><div className="seller-circle">SELL<br/>GOOD<br/>THINGS.</div></div><div><div className="eyebrow">A PLACE FOR YOUR BRAND</div><h2>Your story deserves<br/>a <em>bigger stage.</em></h2><p>Join a community of independent sellers reaching customers who care about what they buy.</p><button className="btn-light" onClick={()=>{setRole('Seller');setPage('Inventory')}}>Explore seller portal <ArrowRight size={16}/></button></div><div className="seller-number"><b>450+</b><span>brands growing here</span></div></section>
 <section className="newsletter section"><div className="eyebrow">A LITTLE GOOD IN YOUR INBOX</div><h2>Good things are <em>coming.</em></h2><p>New finds, independent makers, and thoughtful edits. No noise.</p><form onSubmit={e=>{e.preventDefault();setNotice('You are on the list ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â welcome!');setTimeout(()=>setNotice(''),2500)}}><input type="email" required placeholder="Your email address"/><button className="btn-primary">Count me in <ArrowRight size={15}/></button></form></section>
 </>:<Dashboard page={page} setPage={setPage} role={role} setRole={setRole} apiBase={apiBase}/>}
 <footer><div className="footer-brand"><a className="brand" href="#home"><span className="brand-mark">M</span><span>market<span className="brand-light">sphere</span><small>CURATED MARKETPLACE</small></span></a><p>Discover better. Shop thoughtful.<br/>Support independent.</p></div><div><b>Explore</b><a>New arrivals</a><a>Best sellers</a><a>Collections</a></div><div><b>For sellers</b><a>Start selling</a><a>Seller guidelines</a><a>Resources</a></div><div><b>Need help?</b><a>Contact us</a><a>Shipping & returns</a><a>FAQs</a></div><div className="copyright">ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â© 2026 MarketSphere ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Demo marketplace<br/><span>Built for learning and demonstration. No real payments are processed.</span></div></footer>
 {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your bag <small>({count})</small></h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>{cart.length===0?<div className="empty-cart"><ShoppingBag size={36}/><h3>Your bag is taking a break.</h3><p>Find something you love and it will show up here.</p><button className="btn-primary" onClick={()=>setCartOpen(false)}>Keep exploring</button></div>:<><div className="cart-items">{cart.map(x=><div className="cart-item" key={x.product.id}><div className="cart-thumb" style={{backgroundImage:`url('${x.product.image}')`}}/><div className="cart-desc"><b>{x.product.name}</b><small>{x.product.seller}</small><strong>{money(x.product.price)}</strong><div className="qty"><button onClick={()=>changeQty(x.product.id,-1)}><Minus size={12}/></button>{x.qty}<button onClick={()=>changeQty(x.product.id,1)}><Plus size={12}/></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(total)}</b></div><div><span>Shipping</span><b>{total>=100?'Complimentary':'Calculated at checkout'}</b></div><div className="cart-total"><span>Total</span><b>{money(total)}</b></div><input aria-label="Shipping address" value={shippingAddress} onChange={e=>setShippingAddress(e.target.value)} placeholder="Enter your shipping address" required style={{width:'100%',padding:12,marginBottom:12,border:'1px solid #ddd',borderRadius:8}}/><button className="btn-primary full" onClick={handleCheckout}>Checkout securely <ArrowRight size={16}/></button><small className="sandbox-note"><ShieldCheck size={13}/> Sandbox checkout ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· no real payment</small></div></>}</aside></div>}
 {assistantOpen&&<div className="assistant-panel"><div className="assistant-head"><div className="sphere-icon"><Sparkles size={18}/></div><div><b>Sphere assistant</b><small>MarketSphere guide ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Demo AI</small></div><button onClick={()=>setAssistantOpen(false)}><X/></button></div><div className="chat-messages">{chat.map((c,i)=><div key={i} className={`chat-bubble ${c.from}`}>{c.text}</div>)}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();sendChat()}}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Ask me anything..."/><button><Send size={16}/></button></form><div className="ai-footnote">AI responses are suggestions. Verify important order details.</div></div>}
  {authOpen&&<div className="overlay" onClick={()=>setAuthOpen(false)}><section className="drawer" onClick={e=>e.stopPropagation()} style={{maxWidth:440,width:'calc(100% - 32px)',margin:'auto',height:'auto',maxHeight:'90vh',overflowY:'auto',padding:28,borderRadius:18}}>
  <div className="drawer-head"><div><span className="eyebrow">MARKETSPHERE ACCOUNT</span><h2>{authMode==='register'?'Create account':'Welcome back'}</h2></div><button className="icon-btn" type="button" onClick={()=>setAuthOpen(false)}><X/></button></div>
  <p style={{color:'#777',marginBottom:20}}>{authMode==='register'?'Create an account to place and track your orders.':'Sign in to continue to your account and checkout.'}</p>
  <form onSubmit={submitAuth} style={{display:'grid',gap:13}}>
   {authMode==='register'&&<input value={authName} onChange={e=>setAuthName(e.target.value)} required minLength={2} maxLength={80} placeholder="Full name" autoComplete="name"/>}
   <input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} required placeholder="Email address" autoComplete="email"/>
   <input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} required minLength={10} maxLength={72} placeholder="Password (at least 10 characters)" autoComplete={authMode==='register'?'new-password':'current-password'}/>
   {authError&&<p role="alert" style={{color:'#b42318',fontSize:13}}>{authError}</p>}
   <button className="btn-primary full" type="submit" disabled={authBusy}>{authBusy?'Please wait...':authMode==='register'?'Create account':'Sign in'} <ArrowRight size={16}/></button>
  </form>
  <p style={{marginTop:18,textAlign:'center',fontSize:14}}>{authMode==='register'?'Already registered?':'New to MarketSphere?'} <button type="button" onClick={()=>{setAuthMode(authMode==='register'?'login':'register');setAuthError('');}} style={{background:'none',border:0,color:'#28734f',fontWeight:700,cursor:'pointer'}}>{authMode==='register'?'Sign in':'Create an account'}</button></p>
 </section></div>}
 {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
 <button className="floating-ai" onClick={()=>setAssistantOpen(true)}><Sparkles size={18}/> Ask Sphere</button>
 </main>
}
function Dashboard({page,setPage,role,setRole,apiBase}:{page:string;setPage:(s:string)=>void;role:string;setRole:(s:string)=>void;apiBase:string}){
 const [orders,setOrders]=useState<any[]>([]);
 const [orderSearch,setOrderSearch]=useState('');
 const [orderFilter,setOrderFilter]=useState('All');
 const filteredOrders=orders.filter(o=>{
  const query=orderSearch.trim().toLowerCase();
  const matchesSearch=!query||[o.id,o.customer,o.email].some(value=>String(value??'').toLowerCase().includes(query));
  const matchesStatus=orderFilter==='All'||String(o.status??'').toLowerCase()===orderFilter.toLowerCase();
  return matchesSearch&&matchesStatus;
 });
 const [orderStatuses,setOrderStatuses]=useState<Record<string,string>>({});
 const [savingOrderId,setSavingOrderId]=useState<string|null>(null);
 const [orderNotice,setOrderNotice]=useState('');

 async function loadOrders(){
  const response=await fetch(`${apiBase}/orders`,{credentials:'include'});
  if(!response.ok) throw new Error('Could not load orders');
  const data=await response.json();
  setOrders(data.data||[]);
 }

 useEffect(()=>{loadOrders().catch(()=>setOrderNotice('Could not load orders. Check the API service.'));},[]);

 async function updateOrderStatus(orderId:string){
  const status=orderStatuses[orderId];
  if(!status)return;
  setSavingOrderId(orderId);
  setOrderNotice('');
  try{
   const response=await fetch(`${apiBase}/orders/${encodeURIComponent(orderId)}/status`,{
    method:'PATCH',
    credentials:'include',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({status})
   });
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||data.message||'Status update failed');
   await loadOrders();
   setOrderNotice(`Order ${orderId} updated to ${status}.`);
  }catch(error){
   setOrderNotice(error instanceof Error?error.message:'Status update failed.');
  }finally{
   setSavingOrderId(null);
  }
 }
 function exportOrdersCSV(){
  if(!orders.length){
   setOrderNotice('No orders available to export.');
   return;
  }
  const headers=['Order ID','Customer','Email','Date','Items','Total','Status'];
  const rows=orders.map(o=>[o.id,o.customer,o.email,o.date,o.items,o.total,o.status]);
  const csv=[headers,...rows].map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download='marketsphere-orders.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setOrderNotice('Orders CSV exported successfully.');
 }
 const nav=[['Overview',LayoutDashboard],['Orders',ShoppingCart],['Inventory',Boxes],['Sellers',Store],['Analytics',TrendingUp]] as const;
 return <div className="dashboard"><aside className="dash-sidebar"><div className="dash-label">WORKSPACE</div>{nav.map(([n,I])=><button key={n} className={page===n?'dash-active':''} onClick={()=>setPage(n)}><I size={17}/>{n}{n==='Orders'&&<i>8</i>}</button>)}<div className="dash-label lower">MANAGE</div><button><Users size={17}/>Customers</button><button><Headset size={17}/>Support inbox</button><button><Settings size={17}/>Settings</button><div className="sidebar-bottom"><div className="seller-profile"><div className="avatar">MS</div><span><b>{role} workspace</b><small>demo@marketsphere.test</small></span><ChevronDown size={14}/></div><button className="back-store" onClick={()=>{setRole('Customer');setPage('Storefront')}}>ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â Back to storefront</button></div></aside><section className="dash-main"><div className="dash-top"><div><div className="eyebrow">TUESDAY, DECEMBER 8, 2026</div><h1>{page==='Overview'?'Good morning, Alex':page}</h1><p>HereÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢s whatÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢s happening with your marketplace today.</p></div><div className="dash-top-actions"><button className="icon-btn"><Bell size={18}/></button><div className="avatar">AL</div></div></div>{page==='Overview'||page==='Analytics'?<><div className="metric-grid"><Metric icon={<DollarSign/>} label="Total revenue" value="$48,290" change="12.8%"/><Metric icon={<ShoppingCart/>} label="Orders" value="1,284" change="8.2%"/><Metric icon={<Users/>} label="Customers" value="892" change="14.6%"/><Metric icon={<Store/>} label="Active sellers" value="46" change="5.3%"/></div><div className="dash-panels"><div className="panel revenue-panel"><div className="panel-title"><div><b>Revenue overview</b><small>Your sales performance</small></div><select><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="chart-total"><b>$12,840.00</b><span><TrendingUp size={14}/> 12.8% vs last period</span></div><div className="chart"><div className="chart-y"><span>$5k</span><span>$4k</span><span>$3k</span><span>$2k</span><span>$1k</span></div><div className="chart-area"><div className="chart-gridlines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 700 210" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c9a77d" stopOpacity=".35"/><stop offset="1" stopColor="#c9a77d" stopOpacity="0"/></linearGradient></defs><path d="M0 168 C45 155 58 120 100 135 S155 160 200 112 S260 135 300 90 S360 108 400 72 S455 95 500 54 S560 84 600 42 S660 58 700 18 L700 210 L0 210Z" fill="url(#fill)"/><path d="M0 168 C45 155 58 120 100 135 S155 160 200 112 S260 135 300 90 S360 108 400 72 S455 95 500 54 S560 84 600 42 S660 58 700 18" fill="none" stroke="#a98258" strokeWidth="3" strokeLinecap="round"/></svg><div className="chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div></div><div className="panel category-panel"><div className="panel-title"><div><b>Sales by category</b><small>Product distribution</small></div><button className="more-btn">ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢</button></div><div className="donut-wrap"><div className="donut"><div><b>1,284</b><small>Orders</small></div></div></div><div className="legend"><span><i className="l1"/>Electronics <b>38%</b></span><span><i className="l2"/>Home & living <b>26%</b></span><span><i className="l3"/>Fashion <b>21%</b></span><span><i className="l4"/>Other <b>15%</b></span></div></div></div></>:null}
 {page==='Orders'&&<div className="panel table-panel"><div className="panel-title"><div><b>Recent orders</b><small>Manage customer orders and fulfillment</small></div><button className="outline-btn" onClick={exportOrdersCSV}>Export CSV ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬Å“</button></div>{orderNotice&&<p className="order-update-message">{orderNotice}</p>}<div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',margin:'16px 0'}}><input value={orderSearch} onChange={e=>setOrderSearch(e.target.value)} placeholder="Search order ID, customer or email..." style={{flex:'1 1 260px',minWidth:0,padding:'11px 14px',border:'1px solid #ddd',borderRadius:8}}/><select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)} style={{padding:'11px 14px',border:'1px solid #ddd',borderRadius:8}}><option value="All">All statuses</option><option value="Pending">Pending</option><option value="Processing">Processing</option><option value="Shipped">Shipped</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option></select><small>{filteredOrders.length} of {orders.length} orders</small></div><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>{filteredOrders.map(o=><tr key={o.id}><td><b>{o.id}</b></td><td>{o.customer}<small className="cell-sub">{o.email}</small></td><td>{o.date}</td><td>{o.items}</td><td><b>${o.total.toFixed(2)}</b></td><td><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><span className={`status ${(orderStatuses[o.id]||o.status).toLowerCase()}`}>{o.status}</span><select aria-label={`Status for order ${o.id}`} value={orderStatuses[o.id]||o.status} onChange={e=>setOrderStatuses(current=>({...current,[o.id]:e.target.value}))}><option value="Pending">Pending</option><option value="Processing">Processing</option><option value="Shipped">Shipped</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option></select><button className="outline-btn small-btn" disabled={savingOrderId===o.id||((orderStatuses[o.id]||o.status)===o.status)} onClick={()=>updateOrderStatus(o.id)}>{savingOrderId===o.id?'Saving...':'Update'}</button></div></td></tr>)}</tbody></table></div>}
 {page==='Inventory'&&<div className="panel table-panel"><div className="panel-title"><div><b>Inventory overview</b><small>Stock health across all sellers</small></div><button className="btn-primary small-btn">+ Add product</button></div><table><thead><tr><th>PRODUCT</th><th>SELLER</th><th>SKU</th><th>AVAILABLE</th><th>STATUS</th></tr></thead><tbody>{demoInventory.map(p=><tr key={p.sku}><td><b>{p.name}</b></td><td>{p.seller}</td><td>{p.sku}</td><td>{p.stock} units</td><td><span className={`status ${p.stock<10?'pending':'delivered'}`}>{p.stock<10?'Low stock':'In stock'}</span></td></tr>)}</tbody></table></div>}
 {page==='Sellers'&&<div className="seller-admin-grid">{['Nova Audio','Northline','Form & Field','Stride Co.'].map((s,i)=><div className="panel seller-admin" key={s}><div className="seller-logo">{s.slice(0,1)}</div><div><b>{s}</b><small>{[28,16,12,9][i]} products ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· {['Active','Active','Pending review','Active'][i]}</small></div><span className="status delivered">Active</span></div>)}</div>}
 </section></div>
}
function Metric({icon,label,value,change}:{icon:React.ReactNode;label:string;value:string;change:string}){return <div className="metric-card"><div className="metric-top"><span>{label}</span><i>{icon}</i></div><b>{value}</b><small><TrendingUp size={12}/> {change} <span>vs last month</span></small></div>}
const demoInventory=[{name:'Studio Wireless Headphones',seller:'Nova Audio',sku:'NA-WH-001',stock:24},{name:'Everyday Carry Backpack',seller:'Northline',sku:'NL-BP-014',stock:18},{name:'Minimal Ceramic Set',seller:'Form & Field',sku:'FF-CS-008',stock:32},{name:'Essential Running Shoes',seller:'Stride Co.',sku:'SC-RS-021',stock:7},{name:'Smart Desk Lamp',seller:'Luma Living',sku:'LL-DL-002',stock:41}];
