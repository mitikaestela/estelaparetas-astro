// Small independent replacements for the public interactions. No WordPress runtime.
const menu = document.getElementById('elementor-popup-modal-5479');
let returnFocus;
function closeMenu() {
 if (!menu || menu.hidden) return;
 menu.hidden = true; document.body.classList.remove('menu-open');
 document.querySelectorAll('[data-open-menu]').forEach(a => a.setAttribute('aria-expanded', 'false'));
 returnFocus?.focus();
}
document.querySelectorAll('[data-open-menu]').forEach(trigger => trigger.addEventListener('click', event => {
 event.preventDefault(); if (!menu) return;
 returnFocus = trigger; menu.hidden = false; document.body.classList.add('menu-open');
 trigger.setAttribute('aria-expanded', 'true'); menu.querySelector('[data-close-menu]')?.focus();
}));
menu?.addEventListener('click', event => {
 if (event.target === menu || event.target.closest('[data-close-menu]')) {event.preventDefault();closeMenu()}
 if (event.target.closest('a[href^="#"]')) closeMenu();
});
document.addEventListener('keydown', event => {
 if (!menu || menu.hidden) return;
 if (event.key === 'Escape') closeMenu();
 if (event.key !== 'Tab') return;
 const items = [...menu.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')].filter(n => n.getClientRects().length);
 const first=items[0],last=items.at(-1);
 if (event.shiftKey && document.activeElement===first) {event.preventDefault();last?.focus()}
 else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus()}
});
document.querySelectorAll('.jkit-tabs').forEach(tabs => {
 const items = [...tabs.querySelectorAll('.tab-nav')].map(item => ({item, control:item.querySelector('.tab-title')})).filter(({control}) => control);
 const panels = [...tabs.querySelectorAll('.tab-content-list > .tab-content')];
 tabs.querySelector('.tab-nav-list')?.setAttribute('role','tablist');
 const activate = index => {
  items.forEach(({item,control},i) => {item.classList.toggle('active',i===index); control.setAttribute('aria-selected',String(i===index)); control.tabIndex=i===index?0:-1});
  panels.forEach(p => {const active=p.classList.contains(items[index].item.dataset.tab);p.classList.toggle('active',active);p.hidden=!active});
 };
 items.forEach(({item,control},index) => {
  control.setAttribute('role','tab');control.id='tab-'+index;control.setAttribute('aria-controls',item.dataset.tab);
  item.addEventListener('click',() => activate(index));
  control.addEventListener('keydown',e => {
   if (['Enter',' '].includes(e.key)) {e.preventDefault();activate(index)}
   if (['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
    e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?items.length-1:(index+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+items.length)%items.length;
    activate(next);items[next].control.focus();
   }
  });
 });
 panels.forEach(p => {p.id=[...p.classList].find(c => c.startsWith('tab-') && c!=='tab-content');p.setAttribute('role','tabpanel')});
 activate(0);
});
const progressObserver = new IntersectionObserver(entries => entries.forEach(entry => {
 if (!entry.isIntersecting) return;
 const track=entry.target;const value=track.querySelector('[data-value]')?.dataset.value || '0';
 track.style.width=value+'%';progressObserver.unobserve(track);
}), {threshold:.2});
document.querySelectorAll('.skill-track').forEach(track => {track.style.width='0%';progressObserver.observe(track)});
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', async event => {
 event.preventDefault();
 if (!form.reportValidity()) return;
 let notice=form.querySelector('[role="status"]');
 if (!notice) {notice=document.createElement('p');notice.setAttribute('role','status');form.append(notice)}
 const button=form.querySelector('[type="submit"]');
 button.disabled=true;
 notice.textContent='Enviando…';
 try {
  const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
  const result=await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'No se pudo enviar el mensaje. Inténtalo más tarde.');
  notice.textContent='Mensaje enviado. Te responderé lo antes posible.';
  form.reset();
 } catch (error) {
  notice.textContent=error.message || 'No se pudo enviar el mensaje. Inténtalo más tarde.';
 } finally { button.disabled=false; }
}));
