import {Router} from "express"; import crypto from "crypto"; import {Trip} from "../models.js"; import {protect} from "../middleware.js";
const r=Router();r.use(protect);const code=()=>crypto.randomBytes(4).toString("hex").toUpperCase();
const role=(t,u)=>t.members.find(m=>String(m.user?._id||m.user)===String(u))?.role, view=(t,u)=>!!role(t,u),edit=(t,u,user)=>["owner","editor"].includes(role(t,u)) || user?.role==="admin";
r.get("/",async(q,s,n)=>{try{s.json(await Trip.find({"members.user":q.user._id}).sort({startDate:1}))}catch(e){n(e)}});
r.post("/",async(q,s,n)=>{try{let t=await Trip.create({...q.body,owner:q.user._id,joinCode:code(),members:[{user:q.user._id,role:"owner"}]});s.status(201).json(t)}catch(e){n(e)}});
r.post("/join",async(q,s,n)=>{try{let t=await Trip.findOne({joinCode:String(q.body.code||"").toUpperCase()});if(!t)return s.status(404).json({message:"Join code not found"});if(!view(t,q.user._id)){t.members.push({user:q.user._id,role:"viewer"});await t.save()}s.json(t)}catch(e){n(e)}});
r.get("/:id",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id).populate("members.user","name email").populate("expenses.paidBy","name");if(!t||!view(t,q.user._id))return s.status(404).json({message:"Trip unavailable"});s.json(t)}catch(e){n(e)}});
r.patch("/:id",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||!edit(t,q.user._id))return s.status(403).json({message:"Editor access required"});["title","coverImage","startDate","endDate","destinations","budget","currency","itinerary"].forEach(k=>{if(q.body[k]!==undefined)t[k]=q.body[k]});await t.save();s.json(t)}catch(e){n(e)}});
r.delete("/:id",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||String(t.owner)!==String(q.user._id))return s.status(403).json({message:"Owner access required"});await t.deleteOne();s.json({message:"Deleted"})}catch(e){n(e)}});
r.patch("/:id/members/:uid",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||String(t.owner)!==String(q.user._id))return s.status(403).json({message:"Owner access required"});let m=t.members.find(x=>String(x.user)===q.params.uid);if(!m||m.role==="owner")return s.status(404).json({message:"Member not found"});if(!["viewer","editor"].includes(q.body.role))return s.status(400).json({message:"Invalid role"});m.role=q.body.role;await t.save();s.json(t.members)}catch(e){n(e)}});
const add=(path,key,transform=x=>x)=>r.post("/:id/"+path,async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||!(key==="polls" ? edit(t,q.user._id,q.user) : edit(t,q.user._id,q.user)))return s.status(403).json({message:key==="polls"?"Trip admin or editor access required":"Editor access required"});t[key].push(transform(q.body,q.user,t));await t.save();s.status(201).json(t[key])}catch(e){n(e)}});
add("itinerary","itinerary");add("expenses","expenses",(b,u,t)=>({...b,paidBy:u._id,splitBetween:b.splitBetween||t.members.map(m=>m.user)}));
add("polls","polls",b=>({question:b.question,options:(b.options||[]).map(label=>({label}))}));
add("documents","documents");add("checklist","checklist");
r.post("/:id/polls/:pid/vote",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||!view(t,q.user._id))return s.status(403).json({message:"Trip access required"});let p=t.polls.id(q.params.pid),o=p?.options.id(q.body.optionId);if(!p||!o||p.closed)return s.status(400).json({message:"Poll unavailable"});p.options.forEach(x=>x.votes=x.votes.filter(v=>String(v)!==String(q.user._id)));o.votes.push(q.user._id);await t.save();s.json(p)}catch(e){n(e)}});
r.patch("/:id/checklist/:itemId",async(q,s,n)=>{try{let t=await Trip.findById(q.params.id);if(!t||!edit(t,q.user._id))return s.status(403).json({message:"Editor access required"});let x=t.checklist.id(q.params.itemId);if(!x)return s.status(404).json({message:"Item not found"});x.done=!!q.body.done;await t.save();s.json(x)}catch(e){n(e)}});

// Remove individual itinerary, document and checklist records (editors only)
for (const [path, key] of [["itinerary/:itemId", "itinerary"], ["documents/:itemId", "documents"], ["checklist/:itemId", "checklist"]]) {
  r.delete("/:id/" + path, async (q, s, n) => {
    try {
      const t = await Trip.findById(q.params.id);
      if (!t || !edit(t, q.user._id)) return s.status(403).json({ message: "Editor access required" });
      const item = t[key].id(q.params.itemId);
      if (!item) return s.status(404).json({ message: "Item not found" });
      item.deleteOne();
      await t.save();
      s.json({ message: "Item deleted", items: t[key] });
    } catch (e) { n(e); }
  });
}

// Close a poll (editors only)
r.patch("/:id/polls/:pid/close", async (q, s, n) => {
  try {
    const t = await Trip.findById(q.params.id);
    if (!t || !edit(t, q.user._id)) return s.status(403).json({ message: "Editor access required" });
    const poll = t.polls.id(q.params.pid);
    if (!poll) return s.status(404).json({ message: "Poll not found" });
    poll.closed = true;
    await t.save();
    s.json(poll);
  } catch (e) { n(e); }
});

// Calculate a suggested equal-share settlement from recorded expenses.
r.get("/:id/settlements", async (q, s, n) => {
  try {
    const t = await Trip.findById(q.params.id).populate("members.user", "name");
    if (!t || !view(t, q.user._id)) return s.status(404).json({ message: "Trip unavailable" });
    const balances = new Map(t.members.map(m => [String(m.user._id || m.user), { userId: String(m.user._id || m.user), name: m.user.name || "Member", paid: 0, share: 0 }]));
    let total = 0;
    for (const expense of t.expenses) {
      const amount = Number(expense.amount) || 0;
      total += amount;
      const payer = String(expense.paidBy?._id || expense.paidBy || "");
      if (balances.has(payer)) balances.get(payer).paid += amount;
      const split = (expense.splitBetween?.length ? expense.splitBetween : [...balances.keys()]).map(x => String(x?._id || x));
      const eligible = split.filter(id => balances.has(id));
      if (eligible.length) eligible.forEach(id => balances.get(id).share += amount / eligible.length);
    }
    const result = [...balances.values()].map(x => ({ ...x, balance: Number((x.paid - x.share).toFixed(2)) }));
    s.json({ total: Number(total.toFixed(2)), currency: t.currency || "INR", members: result, note: "Suggested equal-share balances only; no money is transferred by TripMate." });
  } catch (e) { n(e); }
});

export default r;
