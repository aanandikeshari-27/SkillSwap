const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>[...root.querySelectorAll(s)];

const members={
  aarav:{name:"Aarav Mehta",initial:"A",credits:10},
  sana:{name:"Sana Khan",initial:"S",credits:10},
  riya:{name:"Riya Sharma",initial:"R",credits:10}
};

const seedOffers=[
{id:"s1",title:"Python for Beginners",category:"Technology",level:"Beginner",description:"Learn Python fundamentals, variables, loops and build your first mini program.",mentor:"Sana Khan",mentorId:"sana",credits:2,slots:3,rating:4.9,icon:"⌘"},
{id:"s2",title:"UI/UX Design Basics",category:"Design",level:"Beginner",description:"Explore user-centred design, wireframes and practical Figma workflows.",mentor:"Aarav Mehta",mentorId:"aarav",credits:3,slots:2,rating:4.8,icon:"✎"},
{id:"s3",title:"Spoken English Practice",category:"Languages",level:"Intermediate",description:"Build confidence with conversation practice and everyday vocabulary.",mentor:"Riya Sharma",mentorId:"riya",credits:1,slots:4,rating:4.9,icon:"文"},
{id:"s4",title:"Java OOP Concepts",category:"Technology",level:"Intermediate",description:"Understand classes, objects, inheritance and polymorphism with examples.",mentor:"Aarav Mehta",mentorId:"aarav",credits:3,slots:2,rating:4.7,icon:"☕"},
{id:"s5",title:"Canva & Social Media",category:"Creative",level:"Beginner",description:"Create engaging social posts, presentations and simple brand kits.",mentor:"Sana Khan",mentorId:"sana",credits:2,slots:3,rating:4.8,icon:"▧"},
{id:"s6",title:"Excel Essentials",category:"Business",level:"Beginner",description:"Work smarter with formulas, sorting, filters and useful spreadsheets.",mentor:"Riya Sharma",mentorId:"riya",credits:2,slots:2,rating:4.6,icon:"▦"},
{id:"s7",title:"Public Speaking",category:"Creative",level:"Intermediate",description:"Structure a talk, manage stage fear and speak with clarity.",mentor:"Sana Khan",mentorId:"sana",credits:2,slots:0,rating:4.9,icon:"◉"},
{id:"s8",title:"Photography on Phone",category:"Creative",level:"Beginner",description:"Learn composition, lighting and editing using your smartphone.",mentor:"Riya Sharma",mentorId:"riya",credits:2,slots:3,rating:4.7,icon:"◎"},
{id:"s9",title:"HTML & CSS Starter",category:"Technology",level:"Beginner",description:"Build your first responsive webpage with clean HTML and CSS.",mentor:"Aarav Mehta",mentorId:"aarav",credits:2,slots:3,rating:4.9,icon:"〈"},
{id:"s10",title:"Basics of Japanese",category:"Languages",level:"Beginner",description:"Start with greetings, pronunciation and useful everyday phrases.",mentor:"Sana Khan",mentorId:"sana",credits:1,slots:2,rating:4.6,icon:"あ"},
{id:"s11",title:"Presentation Skills",category:"Academics",level:"Intermediate",description:"Make clear, attractive slides and deliver presentations confidently.",mentor:"Riya Sharma",mentorId:"riya",credits:2,slots:2,rating:4.8,icon:"▤"},
{id:"s12",title:"Git & GitHub Basics",category:"Technology",level:"Intermediate",description:"Learn version control, commits, branches and collaboration workflows.",mentor:"Aarav Mehta",mentorId:"aarav",credits:3,slots:1,rating:4.8,icon:"⑂"}
];

const defaultState={
  members:structuredClone(members),
  offers:seedOffers,
  sessions:[],
  transactions:[],
  current:"aarav",
  nextId:1
};

let state;

try{
  state=JSON.parse(localStorage.getItem("skillswap-state"))||structuredClone(defaultState);
}catch{
  state=structuredClone(defaultState);
}

let currentTab="upcoming";
let selectedOffer=null;

function save(){
  localStorage.setItem("skillswap-state",JSON.stringify(state));
  renderAll();
}

function me(){
  return state.members[state.current];
}

function toast(msg){
  const t=$("#toast");
  t.textContent=msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),2600);
}

function esc(s){
  return String(s).replace(/[&<>"']/g,c=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function initials(n){
  return n.split(" ").map(x=>x[0]).join("").slice(0,2);
}

function dateLabel(d){
  return new Date(d+"T00:00:00").toLocaleDateString("en-IN",{
    day:"2-digit",
    month:"short"
  });
}

function upcomingCount(){
  return state.sessions.filter(s=>
    s.learnerId===state.current && s.status==="upcoming"
  ).length;
}

function sharedCount(){
  return state.sessions.filter(s=>
    s.mentorId===state.current && s.status==="completed"
  ).length;
}

function averageRating(){
  let vals=state.sessions
    .filter(s=>s.mentorId===state.current && s.rating)
    .map(s=>s.rating);

  return vals.length
    ?(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)
    :"—";
}

function go(page){
  $$(".page").forEach(p=>
    p.classList.toggle("active",p.id==="page-"+page)
  );

  $$(".nav-link").forEach(b=>
    b.classList.toggle("active",b.dataset.page===page)
  );

  $("#pageCrumb").textContent=({
    dashboard:"Dashboard",
    marketplace:"Skill Marketplace",
    wallet:"Credit Wallet",
    sessions:"My Sessions",
    mentor:"Mentor Desk"
  })[page];

  $("#sidebar").classList.remove("open");
  window.scrollTo(0,0);

  if(page==="marketplace")renderMarketplace();
  if(page==="sessions")renderSessions();
  if(page==="mentor")renderOffers();
}

function skillCard(o){
  const full=o.slots<=0;

  return `
    <article class="skill-card">
      <div class="skill-top">
        <div class="skill-icon">${o.icon||"✦"}</div>
        <span class="skill-category">${esc(o.category)}</span>
      </div>

      <h3>${esc(o.title)}</h3>
      <p>${esc(o.description)}</p>

      <div class="mentor-row">
        <span class="mentor-avatar">${initials(o.mentor)}</span>
        <span>${esc(o.mentor)}</span>
        <span>·</span>
        <span>★ ${Number(o.rating||0).toFixed(1)}</span>
      </div>

      <div class="skill-meta">
        <b>◈ ${o.credits} credits</b>
        <small class="${full?"slot-full":"slot-open"}">
          ${full?"● Fully booked":`● ${o.slots} slots open`}
        </small>
      </div>

      <button class="book-btn" data-book="${o.id}"
        ${full||o.mentorId===state.current?"disabled":""}>
        ${o.mentorId===state.current
          ?"Your offer"
          :full
            ?"Fully booked"
            :"View & book session →"}
      </button>
    </article>
  `;
}

function renderPopular(){
  $("#popularSkills").innerHTML=
    state.offers.slice(0,3).map(skillCard).join("");
}

function renderMarketplace(){
  let q=$("#searchInput").value.toLowerCase();
  let cat=$("#categoryFilter").value;
  let lev=$("#levelFilter").value;
  let sort=$("#sortFilter").value;

  let list=state.offers.filter(o=>
    (o.title+" "+o.mentor+" "+o.category).toLowerCase().includes(q)&&
    (cat==="all"||o.category===cat)&&
    (lev==="all"||o.level===lev)
  );

  if(sort==="credits-low"){
    list.sort((a,b)=>a.credits-b.credits);
  }

  if(sort==="rating"){
    list.sort((a,b)=>b.rating-a.rating);
  }

  $("#marketSkills").innerHTML=list.length
    ?list.map(skillCard).join("")
    :`
      <div class="empty-state" style="grid-column:1/-1">
        <span>⌕</span>
        <h3>No skills found</h3>
        <p>Try another search or adjust your filters.</p>
      </div>
    `;

  $("#resultCount").textContent=
    `${list.length} skill${list.length===1?"":"s"} available`;
}

function renderWallet(){
  let m=me();
  $("#walletBalance").textContent=m.credits;

  let rows=state.transactions
    .filter(t=>t.memberId===state.current)
    .slice()
    .reverse();

  $("#transactions").innerHTML=rows.length
    ?rows.map(t=>`
      <div class="transaction-row">
        <span>${esc(t.label)}</span>
        <span>${dateLabel(t.date)}</span>
        <span class="${t.change>=0?"positive":"negative"}">
          ${t.change>0?"+":""}${t.change}
        </span>
        <span>${t.balance}</span>
      </div>
    `).join("")
    :`
      <div class="empty-state">
        <span>◈</span>
        <h3>Your activity will appear here</h3>
        <p>Book a session or teach a skill to get started.</p>
      </div>
    `;
}

function renderSessions(){
  let list=state.sessions
    .filter(s=>s.learnerId===state.current||s.mentorId===state.current)
    .filter(s=>s.status===currentTab);

  $("#sessionList").innerHTML=list.length
    ?list.map(s=>{
      let isMentor=s.mentorId===state.current;
      let other=isMentor?s.learner:s.mentor;
      let d=new Date(s.date+"T00:00:00");

      return `
        <div class="session-card">
          <div class="session-date">
            ${d.getDate()}
            <small>${d.toLocaleDateString("en-IN",{month:"short"}).toUpperCase()}</small>
          </div>

          <div class="session-info">
            <b>${esc(s.title)}</b>
            <p>
              ${isMentor?"Learner":"Mentor"}: ${esc(other)}
              · ${esc(s.time)} · ${s.credits} credits · ${s.id}
            </p>
          </div>

          <span class="status ${s.status}">${s.status}</span>

          <div class="session-actions">
            ${
              s.status==="upcoming"
              ?(
                isMentor
                ?`<button class="small-btn" data-complete="${s.id}">Mark completed</button>`
                :`<button class="small-btn danger" data-cancel="${s.id}">Cancel booking</button>`
              )
              :""
            }

            ${
              s.status==="completed"&&!isMentor&&!s.rating
              ?`<button class="small-btn" data-rate="${s.id}">Rate session</button>`
              :""
            }

            ${
              s.rating
              ?`<span class="status completed">★ ${s.rating}/5</span>`
              :""
            }
          </div>
        </div>
      `;
    }).join("")
    :`
      <div class="empty-state">
        <span>▣</span>
        <h3>No ${currentTab} sessions yet</h3>
        <p>
          ${
            currentTab==="upcoming"
            ?"Explore the marketplace and book a skill session."
            :"Your session history will show up here."
          }
        </p>
        <button class="btn btn-primary" data-go="marketplace">Explore skills</button>
      </div>
    `;
}

function renderOffers(){
  let mine=state.offers.filter(o=>o.mentorId===state.current);

  $("#myOffers").innerHTML=mine.length
    ?mine.map(o=>`
      <div class="offer-line">
        <span>
          <b>${esc(o.title)}</b><br>
          <small>${o.slots} open slots · ${o.credits} credits</small>
        </span>
        <span>★ ${o.rating}</span>
      </div>
    `).join("")
    :`<p class="muted">You haven't published an offer yet.</p>`;
}

function renderAll(){
  let m=me();

  $("#topCredits").textContent=m.credits;
  $("#statCredits").textContent=m.credits;
  $("#sideName").textContent=m.name;
  $("#sideAvatar").textContent=m.initial;
  $("#topAvatar").textContent=m.initial;
  $("#welcomeName").textContent=m.name.split(" ")[0];
  $("#statUpcoming").textContent=upcomingCount();
  $("#statShared").textContent=sharedCount();
  $("#statRating").textContent=averageRating();
  $("#memberSelect").value=state.current;

  renderPopular();
  renderMarketplace();
  renderWallet();
  renderSessions();
  renderOffers();
}

function openBooking(id){
  let o=state.offers.find(x=>x.id===id);

  if(!o)return;
  if(o.mentorId===state.current)return toast("You cannot book your own offer.");
  if(o.slots<=0)return toast("This offer is fully booked.");
  if(me().credits<o.credits)return toast("Not enough credits. Choose a lower-cost session.");
  if(upcomingCount()>=3)return toast("You can have at most 3 active bookings.");

  selectedOffer=o;

  $("#modalSkillName").textContent=
    `${o.title} with ${o.mentor} · ${o.credits} credits`;

  let d=new Date();
  d.setDate(d.getDate()+1);

  $("#bookingForm [name=date]").min=
    new Date().toISOString().slice(0,10);

  $("#bookingForm [name=date]").max=
    new Date(Date.now()+7*86400000).toISOString().slice(0,10);

  $("#bookingForm [name=date]").value=
    d.toISOString().slice(0,10);

  $("#bookingForm [name=offerId]").value=id;

  $("#modalSummary").textContent=
    `${o.credits} credits will be deducted immediately. You will have ${me().credits-o.credits} credits remaining.`;

  $("#bookingModal").classList.add("show");
}

function addTransaction(memberId,label,change){
  let m=state.members[memberId];
  m.credits+=change;

  state.transactions.push({
    memberId,
    label,
    change,
    balance:m.credits,
    date:new Date().toISOString().slice(0,10)
  });
}

function cancelSession(id){
  let s=state.sessions.find(x=>x.id===id);

  if(!s||s.status!=="upcoming")return;

  let start=new Date(`${s.date}T${s.time}:00`);
  let hours=(start-Date.now())/3600000;

  let refund=hours>=2
    ?s.credits
    :Math.floor(s.credits/2);

  s.status="cancelled";
  s.cancelledAt=Date.now();
  s.refund=refund;

  let o=state.offers.find(x=>x.id===s.offerId);
  if(o)o.slots++;

  addTransaction(
    s.learnerId,
    `Cancellation refund · ${s.title}`,
    refund
  );

  toast(`Booking cancelled. ${refund} credits refunded.`);
  save();
}

function completeSession(id){
  let s=state.sessions.find(x=>x.id===id);

  if(!s||s.status!=="upcoming")return;

  let start=new Date(`${s.date}T${s.time}:00`);

  if(Date.now()<start.getTime()){
    return toast("You can complete a session only at or after its start time.");
  }

  s.status="completed";

  addTransaction(
    s.mentorId,
    `Session earned · ${s.title}`,
    s.credits
  );

  toast("Session completed. Credits transferred to mentor.");
  save();
}

function openRating(id){
  $("#ratingForm [name=sessionId]").value=id;
  $("#ratingModal").classList.add("show");
}

document.addEventListener("click",e=>{
  let nav=e.target.closest("[data-page]");

  if(nav){
    e.preventDefault();
    go(nav.dataset.page);
  }

  let goBtn=e.target.closest("[data-go]");
  if(goBtn)go(goBtn.dataset.go);

  let book=e.target.closest("[data-book]");
  if(book)openBooking(book.dataset.book);

  let cancel=e.target.closest("[data-cancel]");
  if(cancel)cancelSession(cancel.dataset.cancel);

  let complete=e.target.closest("[data-complete]");
  if(complete)completeSession(complete.dataset.complete);

  let rate=e.target.closest("[data-rate]");
  if(rate)openRating(rate.dataset.rate);

  if(
    e.target.matches("[data-close]")||
    e.target.classList.contains("modal-backdrop")
  ){
    e.target.closest(".modal-backdrop")?.classList.remove("show");
  }

  let tab=e.target.closest("[data-tab]");

  if(tab){
    currentTab=tab.dataset.tab;
    $$(".tab").forEach(x=>x.classList.toggle("active",x===tab));
    renderSessions();
  }
});

$("#memberSelect").addEventListener("change",e=>{
  state.current=e.target.value;
  renderAll();
  toast(`Switched to ${me().name}'s demo account.`);
});

$("#searchInput").addEventListener("input",renderMarketplace);

["categoryFilter","levelFilter","sortFilter"].forEach(id=>{
  $("#"+id).addEventListener("change",renderMarketplace);
});

$("#bookingForm").addEventListener("submit",e=>{
  e.preventDefault();

  let fd=new FormData(e.target);
  let o=state.offers.find(x=>x.id===fd.get("offerId"));
  let date=fd.get("date");
  let time=fd.get("time");

  if(!o)return;

  let when=new Date(`${date}T${time}:00`);

  if(when<=new Date()||when>Date.now()+7*86400000){
    return toast("Choose a future slot within the next 7 days.");
  }

  if(o.slots<=0||me().credits<o.credits){
    return toast("Slot or credit balance changed. Please try again.");
  }

  let conflict=state.sessions.some(s=>
    s.learnerId===state.current&&
    s.status==="upcoming"&&
    s.date===date&&
    s.time===time
  );

  if(conflict)return toast("You already have a session at this time.");

  if(
    state.sessions.filter(s=>
      s.learnerId===state.current&&s.status==="upcoming"
    ).length>=3
  ){
    return toast("Maximum 3 active bookings allowed.");
  }

  o.slots--;

  let id="SS-"+String(state.nextId++).padStart(4,"0");

  state.sessions.push({
    id,
    offerId:o.id,
    title:o.title,
    mentor:o.mentor,
    mentorId:o.mentorId,
    learner:me().name,
    learnerId:state.current,
    credits:o.credits,
    date,
    time,
    status:"upcoming",
    rating:null
  });

  addTransaction(
    state.current,
    `Booked · ${o.title}`,
    -o.credits
  );

  $("#bookingModal").classList.remove("show");
  e.target.reset();

  toast(`Booking confirmed! Your ID is ${id}`);

  save();
  go("sessions");
});

$("#ratingForm").addEventListener("submit",e=>{
  e.preventDefault();

  let formData=new FormData(e.target);
  let id=formData.get("sessionId");
  let rating=Number(formData.get("rating"));

  let s=state.sessions.find(x=>x.id===id);

  if(!s||s.rating)return;

  s.rating=rating;

  let o=state.offers.find(x=>x.id===s.offerId);

  if(o){
    let rated=state.sessions.filter(
      x=>x.offerId===s.offerId&&x.rating
    );

    o.rating=Number(
      (rated.reduce((a,x)=>a+x.rating,0)/rated.length).toFixed(1)
    );
  }

  $("#ratingModal").classList.remove("show");

  toast("Thanks for sharing your feedback!");
  save();
});

$("#offerForm").addEventListener("submit",e=>{
  e.preventDefault();

  let fd=new FormData(e.target);

  let title=fd.get("title").trim();
  let credits=Number(fd.get("credits"));
  let slots=Number(fd.get("slots"));

  if(credits<1||credits>5||slots<1||slots>10){
    return toast("Please check credits and slots.");
  }

  state.offers.unshift({
    id:"custom-"+Date.now(),
    title,
    category:fd.get("category"),
    level:fd.get("level"),
    description:fd.get("description").trim(),
    mentor:me().name,
    mentorId:state.current,
    credits,
    slots,
    rating:5,
    icon:"✦"
  });

  e.target.reset();

  toast("Your skill offer is now live!");
  save();
});

$("#mobileMenu").addEventListener("click",()=>{
  $("#sidebar").classList.toggle("open");
});

$("#memberSelect").value=state.current;
renderAll();