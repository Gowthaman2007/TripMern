import React,{useEffect,useRef,useState} from "react";
import {MessageCircle,Send,RefreshCw,X} from "lucide-react";
import api from "./api";

export default function TripChat({trip}){
  const [open,setOpen]=useState(false);
  const [messages,setMessages]=useState([]);
  const [text,setText]=useState("");
  const [loading,setLoading]=useState(false);
  const [sending,setSending]=useState(false);
  const [error,setError]=useState("");
  const bottomRef=useRef(null);
  const user=(()=>{try{return JSON.parse(localStorage.getItem("tm_user")||"null")}catch{return null}})();

  async function load(silent=false){
    if(!silent)setLoading(true);
    try{
      const {data}=await api.get("/chat/"+trip._id);
      setMessages(Array.isArray(data)?data:[]);
      setError("");
    }catch(e){setError(e.response?.data?.message||"Could not load this trip chat.");}
    finally{if(!silent)setLoading(false);}
  }

  useEffect(()=>{
    if(!open)return;
    load();
    const timer=window.setInterval(()=>load(true),5000);
    return ()=>window.clearInterval(timer);
  },[open,trip._id]);

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[messages,open]);

  async function send(e){
    e.preventDefault();
    const message=text.trim();
    if(!message||sending)return;
    setSending(true);setError("");
    try{
      const {data}=await api.post("/chat/"+trip._id,{text:message});
      setMessages(current=>[...current.filter(x=>x._id!==data._id),data]);
      setText("");
    }catch(e){setError(e.response?.data?.message||"Message could not be sent.");}
    finally{setSending(false);}
  }

  return <section className="trip-chat">
    <button type="button" className="trip-chat-toggle" onClick={()=>setOpen(v=>!v)} aria-expanded={open}>
      <span className="trip-chat-toggle-icon"><MessageCircle size={17}/></span>
      <span><b>Trip group chat</b><small>Private conversation for {trip.title}</small></span>
      <span className="trip-chat-toggle-action">{open?<><X size={15}/> Close</>:<><MessageCircle size={15}/> Open chat</>}</span>
    </button>
    {open&&<div className="trip-chat-panel">
      <div className="trip-chat-heading"><div><b>{trip.title} chat room</b><small>Only members of this trip can read and send messages</small></div><button type="button" onClick={()=>load()} aria-label="Refresh chat"><RefreshCw size={16}/></button></div>
      <div className="trip-chat-messages">
        {loading&&!messages.length?<p className="trip-chat-empty">Loading messages…</p>:messages.length?messages.map(message=>{
          const own=String(message.sender?._id||message.sender)===String(user?._id||user?.id);
          return <article key={message._id} className={own?"trip-chat-message own":"trip-chat-message"}>
            <span className="trip-chat-avatar">{(message.sender?.name||"M").charAt(0).toUpperCase()}</span>
            <div className="trip-chat-bubble"><div><b>{own?"You":message.sender?.name||"Trip member"}</b><time>{new Date(message.createdAt).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</time></div><p>{message.text}</p></div>
          </article>;
        }):<div className="trip-chat-empty"><MessageCircle size={25}/><b>Start your trip conversation</b><span>Share updates, ask questions and plan together.</span></div>}
        <div ref={bottomRef}/>
      </div>
      {error&&<p className="trip-chat-error" role="alert">{error}</p>}
      <form className="trip-chat-compose" onSubmit={send}>
        <input value={text} onChange={e=>setText(e.target.value)} maxLength={2000} placeholder="Message your trip group…" aria-label="Chat message"/>
        <button type="submit" disabled={!text.trim()||sending} aria-label="Send message">{sending?"…":<Send size={17}/>}</button>
      </form>
      <small className="trip-chat-footnote">Messages are saved separately for this trip.</small>
    </div>}
  </section>;
}
