function cambiarTab(tab){
  document.querySelectorAll('.sidebar-btn[data-tab]').forEach(t => t.classList.remove('active'));
  const btn = document.querySelector(`.sidebar-btn[data-tab="${tab}"]`);
  if(btn) btn.classList.add('active');
  ['personajes','notas','estadisticas','dados','datos'].forEach(t => {
    const el = document.getElementById('tab-'+t);
    if(el) el.classList.add('hidden');
  });
  const activo = document.getElementById('tab-'+tab);
  if(activo) activo.classList.remove('hidden');
  if(tab === 'personajes') renderListaPersonajes();
  if(tab === 'notas') renderNotas();
  if(tab === 'estadisticas') renderEstadisticas();
}

function toggleSection(id){
  document.getElementById(id).classList.toggle('collapsed');
}

function renderEstadisticas(){
  const cont = document.getElementById('tabla-stats');
  const resumen = document.getElementById('resumen-global');
  if(!cont || !resumen) return;
  const ps = getPersonajes();
  if(ps.length === 0){
    cont.innerHTML = '<div class="empty">No hay personajes para comparar.</div>';
    resumen.innerHTML = '';
    return;
  }
  const filas = ps.map(p => ({
    id:p.id, nombre:p.nombre||'Sin nombre',
    dinero:totalEnOro(p),
    danoHecho:Number(p.danoHecho)||0,
    danoRecibido:Number(p.danoRecibido)||0,
    armas:(p.armas||[]).length,
    hechizos:(p.hechizos||[]).length
  }));
  const totalDinero = filas.reduce((s,f)=>s+f.dinero,0);
  const totalHecho = filas.reduce((s,f)=>s+f.danoHecho,0);
  const totalRecibido = filas.reduce((s,f)=>s+f.danoRecibido,0);
  resumen.innerHTML = `
    <div class="summary-card"><div class="sc-value">${ps.length}</div><div class="sc-label">Personajes</div></div>
    <div class="summary-card"><div class="sc-value">${formatOro(totalDinero)}</div><div class="sc-label">Tesoro</div></div>
    <div class="summary-card"><div class="sc-value">${totalHecho}</div><div class="sc-label">Daño hecho</div></div>
    <div class="summary-card"><div class="sc-value">${totalRecibido}</div><div class="sc-label">Daño recibido</div></div>
  `;
  function rankear(arr,key){
    const ord = [...arr].sort((a,b)=>b[key]-a[key]);
    const m = {}; ord.forEach((f,i)=>{ m[f.id]=i+1; });
    return m;
  }
  const rkD = rankear(filas,'dinero'), rkH = rankear(filas,'danoHecho'), rkR = rankear(filas,'danoRecibido');
  const medD = totalDinero/filas.length, medH = totalHecho/filas.length, medR = totalRecibido/filas.length;
  function badge(n){ if(n===1) return '<span class="rank gold">1</span>'; if(n===2) return '<span class="rank silver">2</span>'; if(n===3) return '<span class="rank bronze">3</span>'; return `<span class="rank">${n}</span>`; }
  const ord = [...filas].sort((a,b)=>b.dinero-a.dinero);
  const html = ord.map(f => `<tr><td>${esc(f.nombre)}</td><td class="num">${badge(rkD[f.id])}<span class="total-dinero">${formatOro(f.dinero)}</span></td><td class="num">${badge(rkH[f.id])} ${f.danoHecho}</td><td class="num">${badge(rkR[f.id])} ${f.danoRecibido}</td><td class="num">${f.armas}</td><td class="num">${f.hechizos}</td></tr>`).join('');
  cont.innerHTML = `<div class="stats-scroll"><table class="stats-table"><thead><tr><th>Personaje</th><th style="text-align:right">Dinero</th><th style="text-align:right">Hecho</th><th style="text-align:right">Recibido</th><th style="text-align:right">Armas</th><th style="text-align:right">Hechizos</th></tr></thead><tbody>${html}</tbody><tfoot><tr style="border-top:2px solid var(--gold)"><td style="font-weight:700;color:var(--gold)">Media</td><td class="num" style="font-weight:700">${formatOro(medD)}</td><td class="num" style="font-weight:700">${medH.toFixed(1)}</td><td class="num" style="font-weight:700">${medR.toFixed(1)}</td><td class="num">—</td><td class="num">—</td></tr></tfoot></table></div>`;
}

(function init(){
  const t = localStorage.getItem(KEY_TEMA);
  aplicarTema(t === 'light' ? 'light' : 'dark');
  renderListaPersonajes();
  renderNotas();
})();