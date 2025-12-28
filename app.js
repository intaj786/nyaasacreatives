(function(){
  // accordion plus/minus
  document.querySelectorAll('details.accordion').forEach(d=>{
    const s = d.querySelector('summary');
    const chev = s && s.querySelector('.chev');
    const sync = ()=>{ if(chev) chev.textContent = d.open ? '–' : '+'; };
    sync();
    d.addEventListener('toggle', sync);
  });

  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // active link
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  $$('.navlinks a, .drawer-links a').forEach(a=>{
    const href = (a.getAttribute('href')||'').toLowerCase();
    if(href === path) a.classList.add('active');
  });

  // mobile drawer
  const drawer = $('.mobile-drawer');
  const openBtn = $('#openMenu');
  const closeBtn = $('#closeMenu');
  const closeDrawer = ()=> drawer && drawer.classList.remove('open');

  if(openBtn && drawer){
    openBtn.addEventListener('click', ()=> drawer.classList.add('open'));
    drawer.addEventListener('click', (e)=>{
      if(e.target === drawer) closeDrawer();
    });
  }
  if(closeBtn) closeBtn.addEventListener('click', closeDrawer);
  $$('.drawer-links a').forEach(a=> a.addEventListener('click', closeDrawer));

  // reveal on scroll
  const io = new IntersectionObserver((entries)=>{
    for(const e of entries){
      if(e.isIntersecting){
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  }, {threshold: .12});
  $$('.reveal').forEach(el => io.observe(el));

  // smooth scroll for hash links
  $$('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const id = a.getAttribute('href');
      if(!id || id === '#') return;
      const target = $(id);
      if(target){
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
        history.pushState(null, '', id);
      }
    });
  });

  // Work page filters + modal
  const workRoot = $('#workRoot');
  if(workRoot){
    const dataEl = $('#workData');
    const data = dataEl ? JSON.parse(dataEl.textContent) : [];
    const grid = $('#workGrid');
    const filters = $$('.filter', workRoot);
    const modal = $('#modal');
    const modalTitle = $('#modalTitle');
    const modalMeta = $('#modalMeta');
    const modalBody = $('#modalBody');
    const modalClose = $('#modalClose');

    let active = 'All';

    function render(){
      grid.innerHTML = '';
      const filtered = data.filter(p => active === 'All' ? true : p.tags.includes(active));
      for(const p of filtered){
        const card = document.createElement('button');
        card.className = 'work-card';
        card.type = 'button';
        card.setAttribute('data-id', p.id);
        card.innerHTML = `
          <div class="thumb" aria-hidden="true"></div>
          <div class="content">
            <h3>${p.title}</h3>
            <p>${p.subtitle}</p>
            <div class="tags">
              ${p.tags.slice(0,3).map(t=>`<span class="badge">${t}</span>`).join('')}
            </div>
          </div>
        `;
        card.style.textAlign='left';
        card.addEventListener('click', ()=> openModal(p));
        grid.appendChild(card);
      }
    }

    function setActive(tag){
      active = tag;
      filters.forEach(f=>f.classList.toggle('active', f.dataset.tag === tag));
      render();
    }

    function openModal(p){
      modalTitle.textContent = p.title;
      modalMeta.innerHTML = `
        <span class="badge">${p.category}</span>
        ${p.services.map(s=>`<span class="badge">${s}</span>`).join('')}
      `;
      modalBody.innerHTML = `
        <p class="lead">${p.overview}</p>
        <div class="hr"></div>
        <h3>Key work delivered</h3>
        <div class="hr" style="margin:10px 0"></div>
        <ul style="margin:0; padding-left:18px; color:var(--muted)">
          ${p.key.map(k=>`<li style="margin:6px 0">${k}</li>`).join('')}
        </ul>
        <div class="hr"></div>
        <div class="banner" style="padding:18px">
          <div>
            <div class="kicker">Interested?</div>
            <h3 style="margin:6px 0 0 0">Start a project with Nyaasa</h3>
            <p style="margin-top:8px">Share your scope and timeline. We’ll respond with next steps.</p>
          </div>
          <div class="actions">
            <a class="btn primary" href="contact.html">Request a Proposal</a>
            <a class="btn" href="contact.html#whatsapp">WhatsApp Us</a>
          </div>
        </div>
      `;
      modal.classList.add('open');
      document.body.style.overflow='hidden';
    }

    function closeModal(){
      modal.classList.remove('open');
      document.body.style.overflow='';
    }

    filters.forEach(f=> f.addEventListener('click', ()=> setActive(f.dataset.tag)));
    if(modalClose) modalClose.addEventListener('click', closeModal);
    if(modal) modal.addEventListener('click', (e)=>{ if(e.target === modal) closeModal(); });
    window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeModal(); });

    render();
    setActive('All');
  }

  // Contact form (fake submit)
  const form = $('#contactForm');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const notice = $('#formNotice');
      notice && notice.classList.add('show');
      form.reset();
    });
  }
})();
