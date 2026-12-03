const gridToggle = document.querySelector('[data-grid-toggle]');
if(gridToggle) {
  let visible = true;
  try { visible = sessionStorage.getItem('forthash.grid.visible') !== 'false'; } catch {}
  function updateGrid() {
    document.body.classList.toggle('grid-visible',visible);
    gridToggle.setAttribute('aria-pressed',String(visible));
    gridToggle.querySelector('[data-grid-label]').textContent = visible ? 'Hide grid' : 'Show grid';
    const styles = getComputedStyle(document.documentElement);
    gridToggle.querySelector('[data-grid-meta]').textContent = `${styles.getPropertyValue('--grid-columns').trim()} cols · ${styles.getPropertyValue('--grid-gutter').trim()}`;
  }
  gridToggle.addEventListener('click',()=>{
    visible = !visible;
    try { sessionStorage.setItem('forthash.grid.visible',String(visible)); } catch {}
    updateGrid();
  });
  window.matchMedia('(max-width:1000px)').addEventListener('change',updateGrid);
  window.matchMedia('(max-width:600px)').addEventListener('change',updateGrid);
  updateGrid();
}

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu() {
  mobileNav.hidden = true;
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Open menu');
}
menuButton.addEventListener('click',()=>{
  const opening = mobileNav.hidden;
  mobileNav.hidden = !opening;
  menuButton.setAttribute('aria-expanded',String(opening));
  menuButton.setAttribute('aria-label',opening ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown',event=>{if(event.key==='Escape') closeMenu();});
document.addEventListener('click',event=>{if(!event.target.closest('.header-inner')) closeMenu();});
mobileNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));

document.querySelectorAll('.expertise-accordion, .faq-list').forEach(group=>{
  const items = [...group.querySelectorAll('details')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controls = items.map(item=>{
    const summary = item.querySelector('summary');
    const panel = item.querySelector('.expertise-panel, .faq-answer');
    let expanded = item.open;
    let animation = null;
    item.classList.add('is-enhanced');
    item.classList.toggle('is-expanded',expanded);
    summary.setAttribute('aria-expanded',String(expanded));
    panel.inert = !expanded;

    function settle() {
      item.open = expanded;
      item.style.height = '';
      item.classList.remove('is-animating');
      const previous = animation;
      animation = null;
      previous?.cancel();
    }
    function setExpanded(opening) {
      if(opening===expanded) return;
      const startHeight = item.getBoundingClientRect().height;
      animation?.cancel();
      animation = null;
      item.open = true;
      item.style.height = 'auto';
      const styles = getComputedStyle(item);
      const border = (parseFloat(styles.borderTopWidth)||0) + (parseFloat(styles.borderBottomWidth)||0);
      const endHeight = opening ? item.getBoundingClientRect().height : summary.getBoundingClientRect().height+border;
      item.style.height = `${startHeight}px`;
      expanded = opening;
      item.classList.toggle('is-expanded',opening);
      summary.setAttribute('aria-expanded',String(opening));
      panel.inert = !opening;
      if(reducedMotion.matches || !item.animate){settle();return;}
      item.classList.add('is-animating');
      const motion = item.animate([{height:`${startHeight}px`},{height:`${endHeight}px`}],{
        duration:440,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'
      });
      animation = motion;
      motion.onfinish = ()=>{if(animation===motion) settle();};
    }
    summary.addEventListener('click',event=>{
      event.preventDefault();
      const opening = !expanded;
      if(opening) controls.forEach(control=>{if(control.item!==item) control.close();});
      setExpanded(opening);
    });
    return {item,close:()=>setExpanded(false),settle};
  });
  reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches) controls.forEach(control=>control.settle());});
});

document.querySelectorAll('[data-pdf-viewer]').forEach(viewer=>{
  const reportTitle = viewer.dataset.title || 'FortHash sample audit report';
  const pageButton = viewer.querySelector('.audit-pdf-page');
  const canvas = viewer.querySelector('canvas');
  const cover = viewer.querySelector('.audit-pdf-cover');
  const counter = viewer.querySelector('.audit-pdf-counter');
  const hint = viewer.querySelector('.audit-pdf-hint');
  const status = viewer.querySelector('.audit-pdf-status');
  let pdf = null;
  let started = false;
  let rendering = false;
  let requestedPage = 1;
  let displayedPage = 0;
  let needsResize = false;
  let observedWidth = 0;

  function updateControls() {
    pageButton.disabled = !pdf;
    pageButton.classList.toggle('is-last-page',Boolean(pdf && requestedPage === pdf.numPages));
  }

  function showError() {
    pageButton.setAttribute('aria-busy','false');
    if(!pdf) {
      pageButton.setAttribute('aria-label',`${reportTitle} cover. PDF preview unavailable`);
      hint.textContent = 'Open the full PDF to read the report';
    }
    status.textContent = 'Preview unavailable. Open the full PDF to keep reading.';
    status.classList.remove('sr-only');
    status.hidden = false;
    updateControls();
  }

  async function renderPage() {
    if(!pdf || rendering) return;
    rendering = true;
    pageButton.setAttribute('aria-busy','true');
    try {
      // A single render queue and an off-screen buffer keep rapid clicks and
      // resizing from sharing a PDF.js canvas or showing a partial page.
      while(displayedPage !== requestedPage || needsResize) {
        needsResize = false;
        const pageNumber = requestedPage;
        const width = pageButton.clientWidth;
        const page = await pdf.getPage(pageNumber);
        const natural = page.getViewport({scale:1});
        const viewport = page.getViewport({scale:width / natural.width});
        const density = Math.min(Math.max(window.devicePixelRatio || 1,2),3);
        const buffer = document.createElement('canvas');
        buffer.width = Math.ceil(viewport.width*density);
        buffer.height = Math.ceil(viewport.height*density);
        await page.render({canvasContext:buffer.getContext('2d'),viewport,
          transform:density === 1 ? null : [density,0,0,density,0,0]}).promise;
        if(pageNumber !== requestedPage || Math.abs(width-pageButton.clientWidth) > 1) {
          needsResize = true;
          continue;
        }
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext('2d').drawImage(buffer,0,0);
        canvas.hidden = false;
        cover.hidden = true;
        displayedPage = pageNumber;
        counter.textContent = `Page ${displayedPage} of ${pdf.numPages}`;
        pageButton.setAttribute('aria-label',`${reportTitle}, page ${displayedPage} of ${pdf.numPages}${displayedPage < pdf.numPages ? '. Click for next page' : '. Last page'}`);
        hint.textContent = `${displayedPage < pdf.numPages ? 'Click the page to turn.' : 'End of report.'} Use the left and right arrow keys to go back or forward.`;
        status.hidden = true;
        updateControls();
        page.cleanup();
      }
    } catch {
      // Keep the last complete page (or the actual cover) visible on failure.
      requestedPage = displayedPage || 1;
      showError();
    } finally {
      rendering = false;
      pageButton.setAttribute('aria-busy','false');
    }
  }

  function goTo(pageNumber) {
    if(!pdf) return;
    requestedPage = Math.max(1,Math.min(pageNumber,pdf.numPages));
    updateControls();
    renderPage();
  }
  pageButton.addEventListener('click',()=>goTo(requestedPage+1));
  viewer.addEventListener('keydown',event=>{
    const destinations = {ArrowLeft:requestedPage-1,ArrowRight:requestedPage+1,Home:1,End:pdf?.numPages};
    if(!pdf || !Object.hasOwn(destinations,event.key)) return;
    event.preventDefault();
    goTo(destinations[event.key]);
  });
  new ResizeObserver(entries=>{
    const width = entries[0].contentRect.width;
    if(Math.abs(width-observedWidth) <= 1) return;
    observedWidth = width;
    if(!pdf) return;
    needsResize = true;
    renderPage();
  }).observe(pageButton);

  async function loadPdf() {
    if(started) return;
    started = true;
    status.textContent = 'Loading report…';
    status.hidden = false;
    try {
      const pdfjs = await import('/vendor/pdfjs/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
      pdf = await pdfjs.getDocument({url:viewer.dataset.source,isEvalSupported:false}).promise;
      updateControls();
      await renderPage();
    } catch { showError(); }
  }
  if('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting)) return;
      observer.disconnect();
      loadPdf();
    },{rootMargin:'300px'});
    observer.observe(viewer);
  } else { loadPdf(); }
});

document.querySelectorAll('[data-tabs]').forEach(group=>{
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  const panels = [...group.querySelectorAll('[role="tabpanel"]')];
  function activate(tab, focus = false) {
    tabs.forEach(item=>{item.setAttribute('aria-selected',String(item===tab));item.tabIndex=item===tab?0:-1;});
    panels.forEach(panel=>{panel.hidden=panel.id!==tab.getAttribute('aria-controls');});
    if(focus) tab.focus();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>activate(tab));
    tab.addEventListener('keydown',event=>{
      let target;
      if(event.key==='ArrowRight') target=(index+1)%tabs.length;
      if(event.key==='ArrowLeft') target=(index-1+tabs.length)%tabs.length;
      if(event.key==='Home') target=0;
      if(event.key==='End') target=tabs.length-1;
      if(target!==undefined){event.preventDefault();activate(tabs[target],true);}
    });
  });
});

const auditForm = document.querySelector('#audit-form');
if(auditForm){
  const service = new URLSearchParams(location.search).get('service');
  const select = auditForm.elements.service;
  if([...select.options].some(option=>option.value===service)) select.value=service;
  const result = document.querySelector('#enquiry-result');
  const draft = document.querySelector('#enquiry-draft');
  const copyStatus = document.querySelector('.copy-status');
  auditForm.addEventListener('submit',event=>{
    event.preventDefault();
    if(!auditForm.reportValidity()) return;
    const data = new FormData(auditForm);
    const field = key => String(data.get(key)||'').trim();
    const body = `Hi FORTHASH,\n\nI’d like to discuss a security review.\n\nProject: ${field('project')}\nContact email: ${field('email')}\nReview type: ${field('service')}\nChain: ${field('chain')||'To be discussed'}\nTarget timeline: ${field('timeline')||'To be discussed'}\nRepository / website: ${field('repository')||'To be shared'}\n\nProject details:\n${field('details')||'Let’s discuss the scope.'}\n\nThank you.`;
    draft.value=body;
    document.querySelector('#open-enquiry').href=`mailto:inquire@forthash.com?subject=${encodeURIComponent(`Security review enquiry — ${field('project')}`)}&body=${encodeURIComponent(body)}`;
    auditForm.hidden=true;
    result.hidden=false;
    copyStatus.textContent='';
    document.querySelector('#enquiry-title').focus();
  });
  document.querySelector('#copy-enquiry').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(draft.value);copyStatus.textContent='Enquiry copied.';}
    catch{draft.focus();draft.select();copyStatus.textContent='Copy the selected text, then paste it into your email.';}
  });
  document.querySelector('#edit-enquiry').addEventListener('click',()=>{result.hidden=true;auditForm.hidden=false;auditForm.elements.project.focus();});
}
