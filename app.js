/* Aplicación offline, sin dependencias ni solicitudes a servicios externos. */
(() => {
  'use strict';
  const { validateBank, score, shuffle } = RectoriaCore;
  const KEY = 'rectoria.v1', BANK_KEY = 'rectoria.bank.v1';
  const fresh = () => ({ goal: 91, marks: [], attempts: [], session: null, theme: 'light' });
  const profilePalettes = { Mao: 'mao', Nata: 'nata', 'Don Fernando': 'fernando' };
  const profileNames = Object.keys(profilePalettes);
  const withProfiles = saved => Object.fromEntries(
    profileNames.map(name => [name, { ...fresh(), ...saved?.[name] }])
  );
  const knownProfile = name => profileNames.includes(name) ? name : 'Mao';
  const sameQuestion = (a, b) => a && b && a.text === b.text && a.correct === b.correct &&
    JSON.stringify(a.options) === JSON.stringify(b.options);
  let profiles = withProfiles(), activeProfile = 'Mao', state = profiles.Mao;
  let bank = window.RECTORIA_BANK, storageOK = true, audit = [], libraryTab = 'marks', timer, chosenMode = 'exam';
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.profiles) {
      profiles = withProfiles(saved.profiles);
      activeProfile = knownProfile(saved.activeProfile);
    } else if (saved) {
      profiles = withProfiles({ Mao: saved });
    }
    state = profiles[activeProfile];
    const storedBank = JSON.parse(localStorage.getItem(BANK_KEY));
    if (storedBank && !validateBank(storedBank).length) {
      const published = new Map(bank.questions.map(q => [q.id, q]));
      const olderEdition = storedBank.questions.length < bank.questions.length &&
        storedBank.questions.every(q => sameQuestion(q, published.get(q.id)));
      if (!olderEdition) bank = window.RECTORIA_BANK = storedBank;
    }
  } catch { storageOK = false; }
  const app = document.getElementById('app');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ready = () => validateBank(bank).length === 0;
  const questions = () => bank.questions;
  const get = id => questions().find(q => q.id === id);
  function toast(message) { const t = document.getElementById('toast'); t.textContent = message; t.style.display = 'block'; clearTimeout(toast.timeout); toast.timeout = setTimeout(() => t.style.display = 'none', 5000); }
  function persist() { profiles[activeProfile]=state; try { localStorage.setItem(KEY, JSON.stringify({version:2,activeProfile,profiles})); storageOK = true; } catch { storageOK = false; toast('No se pudo guardar: almacenamiento lleno o bloqueado. Exporta tus datos antes de cerrar.'); } window.RECTORIA_ACTIVE_STATE=state; const badge=document.querySelector('.local-badge');if(badge)badge.textContent = storageOK ? '● Guardado en este dispositivo' : '⚠ Guardado no disponible'; }
  function switchProfile(name) { if (!profileNames.includes(name) || name === activeProfile) return; persist(); activeProfile=name; state=profiles[name]; persist(); if (location.hash && location.hash !== '#inicio') location.hash='inicio'; render(); toast(`Perfil cambiado a ${name}.`); }
  function heading(title, description) {
    return `<header class="heading"><h1>${title}</h1><p>${description}</p></header>`;
  }
  const stat = (label, value, note) => `<div class="stat"><dt>${label}<small>${note}</small></dt><dd>${value}</dd></div>`;
  const cycleUsed = () => new Set(state.cycleUsed || state.attempts.filter(a => a.mode !== 'reinforce' && !a.normative).flatMap(a => a.ids));
  function errors() { const latest = new Map(); state.attempts.forEach(a => a.ids.forEach(id => latest.set(id, a.answers[id] === get(id)?.correct))); return [...latest].filter(([, ok]) => !ok).map(([id]) => id); }
  function notice() { return ready() ? '' : `<div class="notice"><b>Tu material es el punto de partida.</b> El cuadernillo y el solucionario aún no están incorporados. Los modos se habilitarán al verificar los 140 ítems originales. No se han añadido preguntas de ejemplo. <a href="#biblioteca"><u>Ver estado del material →</u></a></div>`; }
  function dashboard() {
    const session = state.session;
    const total = bank.questions.length;
    const used = cycleUsed().size;
    const practiced = new Set(state.attempts.flatMap(a => a.ids)).size;
    const last = state.attempts.at(-1);
    const quickCount = 20;
    const quickMinutes = Math.round(RectoriaCore.timeLimitMs(quickCount) / 60000);
    app.innerHTML = `<div class="home-profiles" role="group" aria-label="Perfiles de estudio">
      ${profileNames.map(name => `<button type="button" data-home-profile="${name}" data-palette="${profilePalettes[name]}"
        aria-pressed="${name === activeProfile}"><span class="profile-swatch" aria-hidden="true"></span>${name}</button>`).join('')}
    </div>
    <div class="home-layout"><header class="opening">
      <h1>${activeProfile}, tu preparación.</h1>
      <p>${session ? `Tu sesión está guardada en la pregunta ${session.cursor + 1} de ${session.ids.length}.` : 'Simulacros para el concurso de rectores. Practica con preguntas del banco, en orden aleatorio.'}</p>
      <div class="row opening-actions">
        <button class="primary daily-start" ${ready() ? '' : 'disabled'}>${session ? 'Continuar mi sesión' : `Comenzar ${quickCount} preguntas`} <span aria-hidden="true">→</span></button>
        <a href="#practicar">Configurar una sesión</a>
      </div>
      ${session ? '' : `<p class="session-duration">Duración de la sesión rápida: ${quickMinutes} min aprox.</p>`}
    </header>
    <div class="preparation-path">
      <section class="path-stop">
        <h2>Tu ciclo de preguntas</h2>
        <div class="cycle-count"><strong>${total - used}</strong><span>preguntas nuevas<br>de ${total} en el banco</span></div>
        <progress value="${used}" max="${total}" aria-label="Preguntas utilizadas en el ciclo"></progress>
        <dl class="cycle-summary">
          <div><dt>Practicadas</dt><dd>${practiced}</dd></div>
          <div><dt>Por reforzar</dt><dd>${errors().length}</dd></div>
        </dl>
      </section>
      <section class="path-stop">
        <h2>Tu evolución</h2>
        <p>${last ? `Último resultado: <strong>${last.result.percent.toFixed(1)} %</strong> · ${state.attempts.length} sesiones completadas` : 'Tu primer resultado aparecerá aquí.'}</p>
        <a href="#historial">Ver historial →</a>
      </section>
      <section class="path-stop">
        <h2>Tu meta personal</h2>
        <form id="goal-form" class="row"><label for="goal">Aciertos (%)</label><input id="goal" type="number" min="1" max="100" value="${state.goal}" required><button>Guardar meta</button></form>
      </section>
    </div></div>${notice()}`;
    app.querySelector('.daily-start').onclick = () => session ? location.hash = 'examen' : start('exam', quickCount);
  }
  function evolution() { if (!state.attempts.length) return '<div class="chart-empty">Tu primera sesión será el inicio de esta historia.</div>'; return `<div class="row" style="align-items:flex-end;min-height:120px">${state.attempts.slice(-10).map((a,i)=>`<button data-result="${a.id}" title="${Math.round(a.result.percent)} % · ${esc(new Date(a.finished).toLocaleDateString('es-CO'))}" style="flex:1;min-width:20px;padding:4px;background:var(--lavender);height:${40+a.result.percent}px">${Math.round(a.result.percent)}<small>%</small></button>`).join('')}</div><p class="muted">Últimos ${Math.min(state.attempts.length,10)} intentos · toca una barra para revisarlo.</p>`; }
  const normativeQuestions = () => questions().filter(q => q.sourceExam === 8 && q.sourceStatus === 'authored');
  function practice(mode = chosenMode) {
    const normativeCount = normativeQuestions().length;
    app.innerHTML = heading('Configura tu sesión', `${activeProfile} · ${bank.questions.length - cycleUsed().size} preguntas nuevas en este ciclo`) +
      `<form id="start-form" class="practice-form">
        <div class="practice-field"><label for="mode">Modalidad</label><select id="mode">
          <option value="exam">Simulacro de examen</option><option value="study">Estudio con retroalimentación</option><option value="reinforce">Refuerzo de errores</option>
        </select></div>
        <div class="practice-field"><label for="count">Preguntas</label><select id="count">${[20,40,70,140].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></div>
        <p class="muted"></p>
        <button class="primary" ${ready() ? '' : 'disabled'}>${state.session ? 'Continuar sesión guardada' : 'Iniciar sesión'} →</button>
      </form>
      ${normativeCount ? `<section class="panel normative-practice">
        <h2>Simulacro 8. Normativa educativa</h2>
        <p>${normativeCount} preguntas de aplicación · ${Math.round(RectoriaCore.timeLimitMs(normativeCount) / 60000)} min aprox. Puedes repetir este simulacro sin avanzar el ciclo general.</p>
        <button data-action="start-normative">Iniciar simulacro normativo</button>
      </section>` : ''}${notice()}`;
    document.getElementById('mode').value = mode;
  }
  function start(mode, count, normative = false) {
    if (!ready()) return toast('Primero incorpora el banco original validado.');
    if (state.session) { toast('Continúa o finaliza tu sesión guardada.'); location.hash = 'examen'; return; }
    // La modalidad define el banco de partida antes del sorteo.
    let pool = normative ? normativeQuestions() : questions();
    if (mode === 'reinforce') pool = pool.filter(q => errors().includes(q.id));
    const usesCycle = !normative && mode !== 'reinforce';
    if (usesCycle) {
      const used = cycleUsed();
      pool = pool.filter(q=>!used.has(q.id));
      if (pool.length < Math.min(count,questions().length)) {
        if (pool.length) {
          if (!confirm(`Quedan ${pool.length} preguntas nuevas. ¿Realizar una prueba de ${pool.length} para completar el ciclo sin repetir?`)) return;
          count=pool.length;
        } else {
          if (!confirm('Ya recorriste todo el banco. ¿Iniciar un nuevo ciclo de preguntas? Tu historial se conserva.')) return;
          used.clear();pool=questions();
        }
      }
      state.cycleUsed=[...used];
    }
    if (!pool.length) return toast('No hay errores pendientes para reforzar.');
    const chosen = shuffle(pool).slice(0,count);
    if(usesCycle)state.cycleUsed=[...new Set([...state.cycleUsed,...chosen.map(q=>q.id)])];
    const started=Date.now(), durationMs=RectoriaCore.timeLimitMs(chosen.length);
    state.session = { id: String(started), mode, ...(normative ? { normative: true } : {}), ids:chosen.map(q=>q.id), answers:{}, reviewed:[], cursor:0, started, durationMs, deadline:started+durationMs }; persist(); location.hash='examen'; render();
  }
  function exam() {
    const s = state.session; if (!s || !ready()) { practice(); return; }
    const q = get(s.ids[s.cursor]); if (!q) { app.innerHTML=heading('Sesión incompatible', 'Restaura el banco original de esta sesión.'); return; }
    const answered = s.ids.filter(id=>[0,1,2].includes(s.answers[id])).length, reviewed = s.reviewed.includes(q.id), situation = bank.situations.find(v=>v.id===q.situationId);
    app.innerHTML = heading(s.normative ? 'Simulacro de normativa educativa' : s.mode === 'exam' ? 'Tu siguiente desafío.' : s.mode==='study' ? 'Comprender es avanzar.' : 'Un nuevo intento, otra oportunidad.', `${s.mode==='exam'?'Simulacro':'Estudio'} · ${esc(q.competency)}`) + `<div class="row spread" style="margin-bottom:18px"><span>Pregunta ${s.cursor+1} de ${s.ids.length} · ${answered} respondidas</span><span id="clock" aria-label="Tiempo de sesión"></span></div><progress value="${answered}" max="${s.ids.length}" aria-label="Preguntas respondidas"></progress><div class="question-layout" style="margin-top:20px"><article class="panel">${situation ? `<div class="premise"><div class="overline">SITUACIÓN COMPARTIDA · ${esc(situation.id)}</div>${esc(situation.text)}</div>` : ''}<div class="row spread"><span class="chip">${q.sourceStatus === 'authored' ? 'Ítem' : 'Ítem original'} ${q.id}</span><button data-mark="${q.id}" aria-pressed="${state.marks.includes(q.id)}">${state.marks.includes(q.id)?'★ Marcada':'☆ Marcar para repasar'}</button></div><h2 class="question-text">${esc(q.text)}</h2><div class="options" role="group" aria-label="Alternativas">${q.options.map((o,i)=>`<button class="option ${s.answers[q.id]===i?'selected':''} ${reviewed && i===q.correct?'correct':''} ${reviewed && s.answers[q.id]===i && i!==q.correct?'wrong':''}" data-answer="${i}" aria-pressed="${s.answers[q.id]===i}" ${reviewed ? 'disabled' : ''}><b>${'ABC'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>${reviewed ? feedback(q,s.answers[q.id]) : s.mode!=='exam' ? `<button data-action="check" class="primary" ${s.answers[q.id]===undefined?'disabled':''}>Comprobar respuesta</button>` : ''}<div class="row spread" style="margin-top:25px"><button data-step="-1" ${s.cursor===0?'disabled':''}>← Anterior</button><button data-step="1" ${s.cursor===s.ids.length-1?'disabled':''}>${s.answers[q.id]===undefined?'Saltar':'Siguiente'} →</button></div></article><aside class="panel"><h2>Tu recorrido</h2><p class="muted">Selecciona cualquier pregunta para regresar.</p><div class="grid-numbers">${s.ids.map((id,i)=>`<button data-index="${i}" class="${s.answers[id]!==undefined?'answered':''} ${state.marks.includes(id)?'marked':''} ${s.cursor===i?'current':''}" aria-label="Pregunta ${i+1}${s.answers[id]!==undefined?', respondida':', pendiente'}${state.marks.includes(id)?', marcada':''}${s.reviewed.includes(id)?', revisada':''}">${i+1}${s.reviewed.includes(id)?' ✓':''}</button>`).join('')}</div><p class="muted">Lavanda: respondida · borde inferior: marcada · ✓: revisada</p><button data-action="finish" class="primary">Finalizar sesión</button></aside></div>`;
    updateClock(); timer=setInterval(updateClock,1000);
  }
  function updateClock() {
    const c=document.getElementById('clock'),s=state.session;if(!s)return;
    if(s.deadline&&Date.now()>=s.deadline){finish(true);return;}
    if(c){const remaining=s.deadline?Math.ceil((s.deadline-Date.now())/1000):Math.floor((Date.now()-s.started)/1000);const n=Math.max(0,remaining);c.textContent=`${s.deadline?'Tiempo restante':'Tiempo transcurrido'} · ${Math.floor(n/3600).toString().padStart(2,'0')}:${Math.floor(n%3600/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;c.classList.toggle('negative',!!s.deadline&&n<=300);c.setAttribute('role','timer');}
  }
  function feedback(q, answer) { return `<div class="feedback"><b class="${answer===q.correct?'positive':'negative'}">${answer===q.correct?'Respuesta correcta':'Respuesta '+(answer===undefined?'pendiente':'incorrecta')} · Clave ${'ABC'[q.correct]}</b><p>${esc(q.explanation)}</p>${q.distractors ? `<details><summary>Análisis original de distractores</summary><p>${esc(q.distractors)}</p></details>`:''}${q.legalBasis ? `<details><summary>Referencia normativa</summary><p>${esc(q.legalBasis)}</p><small>Consulta la versión oficial actualizada de la norma.</small></details>`:''}${q.incident ? `<p class="negative">Incidencia pendiente: ${esc(q.incident)}</p>`:''}</div>`; }
  function finish(automatic=false) { const s=state.session; if (!s) return; automatic=automatic||!!s.deadline&&Date.now()>=s.deadline; const pending=s.ids.filter(id=>s.answers[id]===undefined).length; if (!automatic&&!confirm(`¿Finalizar esta sesión? ${pending ? `${pending} preguntas pendientes contarán como no acertadas.` : 'Todas las preguntas están respondidas.'}`)) return; const attempt={...s,finished:automatic?s.deadline:Date.now(),timedOut:automatic,result:score(s.ids.map(get),s.answers)}; state.attempts.push(attempt); state.session=null;persist();location.hash=`resultados/${attempt.id}`;render();if(automatic)toast('Tiempo agotado. Guardamos tus respuestas y finalizamos la sesión.'); }
  function results(id) { const a=id ? state.attempts.find(v=>v.id===id) : state.attempts.at(-1); app.innerHTML=heading('Resultados', 'Revisa tu desempeño y las preguntas pendientes.'); if(!a){app.innerHTML+='<div class="panel empty"><strong>Aún no hay resultados.</strong>Completa una sesión para ver tu análisis.</div>';return;} app.innerHTML+=`<dl class="stats">${stat('Resultado',a.result.percent.toFixed(1)+'%','Aciertos / total de preguntas')}${stat('Meta actual',state.goal+'%',a.result.percent>=state.goal?'Meta alcanzada':'Sigue construyendo tu progreso')}</dl><div class="panel"><h2>Desempeño por competencia</h2>${Object.entries(a.result.competencies).map(([name,c])=>`<div><div class="row spread"><span>${esc(name)}</span><strong>${c.correct}/${c.total} · ${Math.round(c.correct/c.total*100)}%</strong></div><div class="bar"><i style="width:${c.correct/c.total*100}%"></i></div></div>`).join('')}</div><div class="row" style="margin:20px 0"><button data-action="export-result" data-id="${a.id}">↓ Exportar resultado JSON</button><button data-mode="reinforce">Reforzar errores →</button></div><section class="panel"><h2>${a.normative ? 'Revisión del simulacro normativo' : 'Revisión de errores y pendientes'}</h2>${a.ids.filter(id=>a.normative || a.answers[id]!==get(id)?.correct).map(id=>{const q=get(id);return q?`<article class="review-item"><b>Pregunta ${q.id} · ${esc(q.competency)}</b><p>${esc(q.text)}</p><p>Tu respuesta: ${a.answers[id]===undefined?'Sin responder':'ABC'[a.answers[id]]} · Clave: ${'ABC'[q.correct]}</p>${feedback(q,a.answers[id])}<button data-mark="${q.id}">${state.marks.includes(q.id)?'★ Marcada':'☆ Marcar'}</button></article>`:'';}).join('')||'<p class="positive">Todas las respuestas fueron correctas.</p>'}</section>`; }
  function history() { app.innerHTML=heading('Historial de sesiones', 'Consulta tus intentos anteriores.')+`<section class="panel"><h2>Evolución de tus resultados</h2>${evolution()}</section><section class="panel" style="margin-top:24px"><h2>Intentos recientes</h2>${state.attempts.length ? [...state.attempts].reverse().map(a=>`<div class="history-row"><div><b>${a.normative ? 'Simulacro de normativa educativa' : a.mode==='exam'?'Simulacro':a.mode==='study'?'Estudio guiado':'Refuerzo'}</b><p class="muted">${esc(new Date(a.finished).toLocaleString('es-CO'))} · ${a.ids.length} preguntas</p></div><strong>${a.result.percent.toFixed(1)}%</strong><button data-result="${a.id}">Revisar →</button></div>`).join(''):'<div class="empty">Tus sesiones completadas aparecerán aquí.</div>'}</section>`; }
  function library() {
    const frequency=id=>state.attempts.filter(a=>a.ids.includes(id)&&a.answers[id]!==undefined&&a.answers[id]!==get(id)?.correct).length;
    const list=libraryTab==='marks'?state.marks:errors().sort((a,b)=>frequency(b)-frequency(a));
    const incidentGroups=new Map();for(const q of questions().filter(q=>q.incident)){const ids=incidentGroups.get(q.incident)||[];ids.push(q.id);incidentGroups.set(q.incident,ids);}
    const incidents=[...incidentGroups].map(([message,ids])=>`<details><summary>${ids.length} ítems: ${esc(message)}</summary><p>Ítems: ${ids.join(', ')}</p></details>`).join('');
    app.innerHTML=heading('Biblioteca', 'Consulta el banco y repasa tus preguntas.')+`<section class="panel"><div class="row spread"><div><h2>Banco académico</h2><p class="muted">${ready()?`${bank.questions.length} ítems validados estructuralmente`:'Pendiente de los documentos originales'} · ${esc(bank.source||'Sin fuente incorporada')}</p></div><label class="file-label import-button">↑ Importar banco JSON<input id="bank-import" type="file" accept=".json,application/json"></label></div><p class="muted">Las claves se cotejan con el solucionario. Las referencias legales se reproducen del material; su vigencia requiere comprobación externa. Este simulacro no contiene preguntas oficiales ni predice una calificación CNSC.</p>${audit.length?`<ul class="audit-list">${audit.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}${incidents?'<h3>Incidencias del material</h3>'+incidents:''}</section><div class="tabs"><button data-tab="marks" aria-pressed="${libraryTab==='marks'}">Marcadas · ${state.marks.length}</button><button data-tab="errors" aria-pressed="${libraryTab==='errors'}">Errores pendientes · ${errors().length}</button></div><section class="panel">${list.length?list.map(id=>{const q=get(id);return q?`<article class="review-item"><b>Pregunta ${q.id} · ${esc(q.competency)}</b><p>${esc(q.text)}</p><details><summary>Ver alternativas y explicación</summary>${q.options.map((o,i)=>`<p>${'ABC'[i]}. ${esc(o)}</p>`).join('')}${feedback(q,undefined)}</details><button data-mark="${q.id}">${state.marks.includes(q.id)?'★ Quitar marca':'☆ Marcar'}</button></article>`:'';}).join(''):'<div class="empty"><strong>Un espacio para lo que quieres repasar.</strong>Las preguntas que marques o necesites reforzar aparecerán aquí.</div>'}</section>${notice()}`;
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previousView, viewAnimation;
  reducedMotion.addEventListener('change', () => viewAnimation?.cancel());
  function render() {
    window.RECTORIA_ACTIVE_STATE = state;
    clearInterval(timer);
    document.body.dataset.profileTheme = profilePalettes[activeProfile];
    document.body.classList.toggle('dark', state.theme === 'dark');
    const top = document.querySelector('.topbar');
    const picker = document.getElementById('profile-select');
    if (!picker) {
      const bar = document.createElement('div');
      bar.className = 'topbar-right';
      bar.innerHTML = `<label class="profile-picker" for="profile-select">Perfil<select id="profile-select" aria-label="Perfil activo" tabindex="-1">${profileNames.map(name => `<option>${name}</option>`).join('')}</select></label>`;
      top.append(bar);
    }
    document.getElementById('profile-select').value = activeProfile;
    const [page, id] = (location.hash.slice(1) || 'inicio').split('/');
    document.querySelectorAll('nav a').forEach(a => {
      const active = a.hash === '#' + (page === 'examen' ? 'practicar' : page);
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (page === 'examen') exam();
    else if (page === 'practicar') practice();
    else if (page === 'biblioteca') library();
    else if (page === 'resultados') results(id);
    else if (page === 'historial') history();
    else dashboard();
    const cursor = page === 'examen' ? state.session?.cursor : undefined;
    const view = [activeProfile, page, id, cursor].join('/');
    if (page === 'examen' && previousView?.startsWith(activeProfile + '/examen/') && view !== previousView) {
      const question = app.querySelector('.question-layout');
      if (question) {
        question.tabIndex = -1;
        question.focus({ preventScroll: true });
        question.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
    }
    if (view !== previousView) {
      viewAnimation?.cancel();
      if (previousView && !reducedMotion.matches) {
        viewAnimation = app.animate([{ opacity: .65, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
          { duration: 230, easing: 'ease-out' });
      }
      previousView = view;
    }
  }
  function download(name, data) {const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})), a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return;
    if(b.id==='theme'){state.theme=state.theme==='dark'?'light':'dark';persist();render();}
    else if(b.id==='export')download('rectoria-respaldo.json',{version:2,activeProfile,profiles,bank});
    else if (b.dataset.action === 'start-normative') start('exam', normativeQuestions().length, true);
    else if (b.dataset.homeProfile) {
      const name = b.dataset.homeProfile;
      switchProfile(name);
      // La vista se vuelve a crear al cambiar de perfil.
      app.querySelector('[data-home-profile][aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    else if(b.dataset.go){location.hash=b.dataset.go;}
    else if(b.dataset.mode){chosenMode=b.dataset.mode;location.hash='practicar';practice(chosenMode);}
    else if(b.dataset.mark){const id=Number(b.dataset.mark);state.marks=state.marks.includes(id)?state.marks.filter(x=>x!==id):[...state.marks,id];persist();render();}
    else if(b.dataset.answer!==undefined && state.session){const s=state.session,q=get(s.ids[s.cursor]);if(!s.reviewed.includes(q.id)){s.answers[q.id]=Number(b.dataset.answer);persist();render();}}
    else if(b.dataset.index!==undefined&&state.session){state.session.cursor=Number(b.dataset.index);persist();render();}
    else if(b.dataset.step&&state.session){state.session.cursor=Math.max(0,Math.min(state.session.ids.length-1,state.session.cursor+Number(b.dataset.step)));persist();render();}
    else if(b.dataset.result)location.hash='resultados/'+b.dataset.result;
    else if(b.dataset.tab){libraryTab=b.dataset.tab;library();}
    else if(b.dataset.action==='check'&&state.session){const s=state.session,id=s.ids[s.cursor];if(s.answers[id]!==undefined&&!s.reviewed.includes(id)){s.reviewed.push(id);persist();render();}}
    else if(b.dataset.action==='finish')finish();
    else if(b.dataset.action==='export-result')download('rectoria-resultado.json',state.attempts.find(a=>a.id===b.dataset.id));
  });
  document.addEventListener('submit',e=>{if (!['goal-form', 'start-form'].includes(e.target.id)) return;e.preventDefault();if(e.target.id==='goal-form'){const n=Number(document.getElementById('goal').value);if(n>=1&&n<=100){state.goal=n;persist();render();toast('Meta actualizada.');}}if(e.target.id==='start-form')start(document.getElementById('mode').value,Number(document.getElementById('count').value));});
  document.addEventListener('change', async e => {
    if (e.target.id !== 'bank-import' || !e.target.files[0]) return;
    try {
      const file = e.target.files[0];
      if (file.size > 15 * 1024 * 1024) throw Error('Archivo demasiado grande.');
      const data = JSON.parse(await file.text());
      audit = validateBank(data);
      if (audit.length) { library(); return; }
      if (Object.values(profiles).some(p => p.attempts.length || p.session || p.marks.length || p.cycleUsed?.length)) {
        throw Error('El banco actual está asociado al progreso de tus perfiles.');
      }
      localStorage.setItem(BANK_KEY, JSON.stringify(data));
      bank = window.RECTORIA_BANK = data;
      toast('Banco incorporado.');
      library();
    } catch (error) { toast('No se pudo importar: ' + error.message); }
  });
  document.addEventListener('change',async e=>{
    if(e.target.id!=='restore')return;
    const file=e.target.files[0];if(!file)return;
    try{
      if(file.size>15*1024*1024)throw Error('Archivo demasiado grande.');
      const data=JSON.parse(await file.text());
      if(![1,2].includes(data.version)||validateBank(data.bank).length)throw Error('Banco o versión inválidos.');
      const incoming=data.version===2?data.profiles:{Mao:data.state};
      const hasFernando = Object.hasOwn(incoming || {}, 'Don Fernando');
      const restoredNames = data.version === 1 ? ['Mao'] : hasFernando ? profileNames : profileNames.slice(0, 2);
      const importedQuestions = new Map(data.bank.questions.map(q => [q.id, q]));
      for(const name of restoredNames){
        const p=incoming?.[name];if(!p||!Array.isArray(p.attempts)||!Array.isArray(p.marks)||!Number.isFinite(p.goal)||p.goal<1||p.goal>100)throw Error('Perfil inválido.');
        const has=id=>importedQuestions.has(id);
        if(p.marks.some(id=>!has(id)))throw Error('Marca inválida.');
        for(const a of p.attempts){if(!Array.isArray(a.ids)||!a.ids.length||new Set(a.ids).size!==a.ids.length||a.ids.some(id=>!has(id))||!a.answers)throw Error('Historial inválido.');a.result=score(a.ids.map(id=>importedQuestions.get(id)),a.answers);}
        if(p.session&&(!Array.isArray(p.session.ids)||!p.session.ids.length||p.session.ids.some(id=>!has(id))||!Number.isInteger(p.session.cursor)||p.session.cursor<0||p.session.cursor>=p.session.ids.length||!p.session.answers||!Array.isArray(p.session.reviewed)||!Number.isFinite(p.session.started)))throw Error('Sesión inválida.');
      }
      const compatible = data.bank.questions.every(q => sameQuestion(q, get(q.id)));
      const replaceBank = !compatible || data.bank.questions.length > bank.questions.length;
      if (replaceBank) {
        for (const name of profileNames.filter(name => !restoredNames.includes(name))) {
          const profile = profiles[name];
          const used = new Set([...profile.marks, ...(profile.cycleUsed || []),
            ...profile.attempts.flatMap(a => a.ids), ...(profile.session?.ids || [])]);
          if ([...used].some(id => !sameQuestion(importedQuestions.get(id), get(id)))) {
            throw Error(`El banco del respaldo es incompatible con el progreso de ${name}.`);
          }
        }
      }
      if (!confirm(`¿Recuperar el respaldo y reemplazar el progreso de ${restoredNames.join(', ')} en este dispositivo?`)) return;
      if (replaceBank) {
        localStorage.setItem(BANK_KEY, JSON.stringify(data.bank));
        bank = window.RECTORIA_BANK = data.bank;
      }
      profiles = withProfiles({ ...profiles, ...incoming });
      activeProfile = knownProfile(data.activeProfile);
      state = profiles[activeProfile];
      persist();location.hash='inicio';render();toast('Respaldo recuperado.');
    }catch(error){toast('No se pudo recuperar: '+error.message);}finally{e.target.value='';}
  });
  // Impide aceptar una respuesta tardía, incluso si el navegador suspendió el reloj.
  document.addEventListener('click',e=>{if(state.session?.deadline&&Date.now()>=state.session.deadline){e.preventDefault();e.stopImmediatePropagation();finish(true);}},true);
  setInterval(()=>{if(state.session?.deadline&&Date.now()>=state.session.deadline)finish(true);},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock();});
  window.addEventListener('focus',updateClock);
  document.addEventListener('change',e=>{if(e.target.id==='profile-select')switchProfile(e.target.value);});
  window.addEventListener('hashchange',()=>{render();app.focus();window.scrollTo(0,0);});
  render();if(!storageOK)toast('El guardado local no está disponible en este navegador.');
})();
