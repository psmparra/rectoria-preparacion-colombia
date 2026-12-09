/* Presentación personalizada; los datos académicos y la persistencia siguen en app.js. */
(() => {
 const app=document.getElementById('app');
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const state=()=>window.RECTORIA_ACTIVE_STATE;
 const active=()=>document.getElementById('profile-select')?.value||'Mao';
 function profileDialog(){
   let saved={};try{saved=JSON.parse(localStorage.getItem('rectoria.v1'))?.profiles||{};}catch{}
   const dialog=document.createElement('dialog');dialog.className='profile-dialog';
   const picker = document.getElementById('profile-select');
   dialog.setAttribute('aria-labelledby', 'profile-title');
   dialog.innerHTML = `<form method="dialog" class="row spread">
     <h2 id="profile-title">Cambiar perfil</h2><button aria-label="Cerrar selector de perfil">✕</button>
     </form><div class="profile-options">${Array.from(picker.options, ({value: name}) => {
       const person = saved[name] || (active() === name ? state() : { attempts: [] });
       const selected = name === active();
       return `<button data-person="${name}" aria-pressed="${selected}"><span class="profile-swatch" aria-hidden="true"></span>
         <span><strong>${name}</strong><small>${person.attempts.length} sesiones completadas</small></span>
         <span aria-hidden="true">${selected ? '✓' : '→'}</span></button>`;
     }).join('')}</div>`;
   document.body.append(dialog);
   dialog.addEventListener('close', () => dialog.remove());
   dialog.addEventListener('click', e => {
     const button = e.target.closest('[data-person]');
     if (!button) return;
     dialog.close();
     picker.value = button.dataset.person;
     picker.dispatchEvent(new Event('change', { bubbles: true }));
   });
   dialog.showModal();
 }
 function enhance(){
   const s=state();if(!s)return;const name=active();
   const page=(location.hash.slice(1)||'inicio').split('/')[0];
   if(page==='practicar'){
     const count=document.getElementById('count'),form=document.getElementById('start-form');
     const note=form?.querySelector('p');
     const update=()=>{if(note){const ms=window.RectoriaCore.timeLimitMs(Number(count.value)),sec=Math.round(ms/1000);note.textContent=`Límite: ${Math.floor(sec/3600)} h ${Math.floor(sec%3600/60)} min ${sec%60} s. Proporcional a 4 horas para 140 preguntas. Se aplica a todas las modalidades y sigue corriendo al cerrar la app. En refuerzo se ajusta a la cantidad real de preguntas.`;}};
     if(count){count.addEventListener('change',update);update();}
   }
   if(page==='resultados'){
     const id=location.hash.split('/')[1],a=id?s.attempts.find(a=>a.id===id):s.attempts.at(-1);
     if(a?.timedOut){const notice=document.createElement('p');notice.className='notice';notice.textContent='Sesión finalizada automáticamente por tiempo agotado. Las preguntas pendientes se incluyen como no acertadas.';app.querySelector('.heading').append(notice);}
   }
   document.body.classList.toggle('focus-study',page==='examen');
   const picker = document.querySelector('.profile-picker');
   const trigger = picker.parentElement.querySelector('.profile-trigger') || document.createElement('button');
   picker.classList.add('accessible-picker');
   trigger.className = 'profile-trigger';
   trigger.textContent = name + ' ⌄';
   trigger.setAttribute('aria-label', `Perfil ${name}. Cambiar perfil`);
   trigger.setAttribute('aria-haspopup', 'dialog');
   trigger.onclick = profileDialog;
   if (!trigger.isConnected) picker.before(trigger);
   if(page==='examen'){
     const aside=app.querySelector('.question-layout>aside');
     if(aside&&!aside.parentElement.querySelector('.journey-toggle')){
       const wrapper=document.createElement('details');wrapper.className='journey-panel';const summary=document.createElement('summary');summary.className='journey-toggle';summary.textContent='Ver recorrido y finalizar sesión';aside.before(wrapper);wrapper.append(summary,aside);
     }
     const subtitle=app.querySelector('.heading p');if(subtitle)subtitle.textContent='Tu sesión se guarda automáticamente · Responde a tu ritmo';
   }
   app.querySelectorAll('.feedback').forEach(el=>{if(el.dataset.organized)return;el.dataset.organized='1';const p=el.querySelector('p');if(p){const h=document.createElement('h3');h.textContent='Por qué esta es la respuesta';p.before(h);}const parent=el.closest('.question-layout');if(parent){const q=s.session?.ids[s.session.cursor];if(q&&!s.marks.includes(q)&&!el.querySelector('[data-mark]')){const button=document.createElement('button');button.dataset.mark=q;button.textContent='☆ Añadir a mi repaso';el.append(button);}}});
   if(page==='resultados'){
     const id=location.hash.split('/')[1],a=id?s.attempts.find(a=>a.id===id):s.attempts.at(-1);if(a){const previous=s.attempts[s.attempts.indexOf(a)-1],met=a.result.percent>=s.goal;const summary=document.createElement('section');summary.className='result-summary '+(met?'goal-met':'');summary.innerHTML=`<h2>${name}, obtuviste ${a.result.correct} de ${a.result.total} aciertos.</h2><p>${met?`Alcanzaste tu meta del ${s.goal} %.`:`Tu siguiente paso: revisar ${a.result.total-a.result.correct} errores o pendientes.`}</p><div class="row result-facts"><span>${a.result.answered-a.result.correct} errores</span><span>${a.result.total-a.result.answered} pendientes</span><span>${Math.max(0,Math.floor((a.finished-a.started)/60000))} min de sesión</span><span>${previous?`${(a.result.percent-previous.result.percent).toFixed(1)} puntos frente al intento anterior`:'Tu primer punto de referencia'}</span></div><small>La comparación es orientativa: las preguntas y extensiones pueden ser diferentes.</small>`;app.querySelector('.heading').after(summary);}
   }
   if(page==='biblioteca'){
     const tabs=app.querySelector('.tabs');if(tabs&&!tabs.querySelector('[data-unseen]')){const practiced = new Set(s.attempts.flatMap(a => a.ids));const unseen=window.RECTORIA_BANK.questions.filter(q=>!practiced.has(q.id)&&!s.session?.ids.includes(q.id));const button=document.createElement('button');button.dataset.unseen='1';button.textContent=`Sin practicar · ${unseen.length}`;tabs.append(button);button.onclick=()=>{tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const panel=tabs.nextElementSibling;panel.innerHTML=`<h2>Tu próximo descubrimiento</h2><p class="muted">${unseen.length} preguntas aún no están en tus sesiones completadas ni en tu sesión actual. La vista previa no las consume del ciclo.</p><button data-mode="exam" class="primary">Practicar preguntas nuevas →</button>`;for(const q of unseen){const item=document.createElement('details');item.className='unseen-item';item.innerHTML=`<summary>Pregunta ${q.id} · Ver enunciado</summary><p>${escape(q.text)}</p>`;panel.append(item);}};}
   }
 }
 const observer=new MutationObserver(()=>{observer.disconnect();enhance();observer.observe(app,{childList:true});});
 enhance();observer.observe(app,{childList:true});
})();
