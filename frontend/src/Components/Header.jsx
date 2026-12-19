import { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { FiMenu, FiX, FiArrowUpRight } from "react-icons/fi";
import ContactForm from "./ContactForm";

const links = [["/", "Home"], ["/about-us/our-story","About us"], ["/our-products","Our products"], ["/our-core","Our core"], ["/careers","Careers"]];

export default function Header() {
  const {pathname} = useLocation();
  const [open, menu] = useState(false);
  const [contact, show] = useState(false);
  return <>
    <header className="mast" onKeyDown={e => { if(e.key==="Escape") menu(false) }}>
      <Link to="/" aria-label="Jai Hind Autotech home">
        <img width="76" height="64" src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp" alt="Jai Hind Autotech"/>
      </Link>
      <nav id="primary" className={open?"expanded":""} onClick={()=>menu(false)}>
        {links.map(([url,title])=><NavLink key={url} className={url.startsWith("/about-us") && pathname.startsWith("/about-us/") ? "active" : undefined} to={url}>{title}</NavLink>)}
        <button onClick={()=>show(true)}>Contact us</button>
      </nav>
      <a href="/login" target="_blank" rel="noopener">Login <FiArrowUpRight/></a>
      <button aria-label="Toggle navigation" aria-expanded={open} aria-controls="primary" onClick={()=>menu(!open)}>{open?<FiX/>:<FiMenu/>}</button>
    </header>
    <ContactForm isOpen={contact} onClose={()=>show(false)}/>
  </>;
}
