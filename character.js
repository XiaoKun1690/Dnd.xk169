let personajeActualId = null;
let _camposDetalle = null;

function getHPData(p){
  const max = Number(p.hpMax) || 0;
  let actual = p.hpActual;
  if(actual === undefined || actual === null || actual === ''){
    const partes = String(p.hp || '').split('/');
    return { actual: parseInt(partes[0]) || 0, max: parseInt(partes[1]) || 0 };
  }
  return { actual: Number(actual) || 0, max };
}

function actualizarSubclaseHint(){
  const nvInput = document.getElementById('det-nivel');
  const hint = document.getElementById('subclase-hint');
  const subInput = document.getElementById('det-subclase');
  if(!nvInput || !hint) return;
  const nv = parseInt(nvInput.value) || 1;
  if(nv >= 3){
    hint.style.display = 'inline';
    if(subInput) subInput.style.borderColor = 'var(--orange)';
  } else {
    hint.style.display = 'none';
    if(subInput) subInput.style.borderColor = '';
  }
}

// Cachea los elementos del detalle para no consultarlos en cada input
function _cachearCamposDetalle(){
  if(_camposDetalle) return _camposDetalle;
  const ids = ['nombre-input','clase','subclase','nivel','raza','trasfondo','dote-origen','ca','iniciativa','prof','genero','edad','altura','peso','ojos','piel','pelo','alineamiento','notas','retrato',
    'str','dex','con','int','wis','cha','speed','fly','climb','swim','vision','percepcion','inspiracion','agotamiento','condiciones','sentidos',
    'rasgos','competencias','personalidad','ideal','vinculo','defecto','baratija','historia','aliados','grupos',
    'spell-abil','spell-atk','spell-dc','spell-slots','platino','oro','plata'];
  _camposDetalle = {};
  ids.forEach(id => {
    const el = document.getElementById('det-' + id);
    if(el) _camposDetalle[id] = el;
  });
  return _camposDetalle;
}

function renderListaPersonajes(){
  const cont = document.getElementById('lista-personajes'); if(!cont) return;
  const ps = getPersonajes();
  if(ps.length === 0){
    cont.innerHTML = '<div class="empty" style="grid-column:1/-1">No hay personajes aún.</div>';
    return;
  }
  // Construcción con fragmento para minimizar reflows
  const frag = document.createDocumentFragment();
  ps.forEach(p => {
    const claseNivel = [p.clase, p.subclase ? '· '+p.subclase : '', p.nivel ? 'Nv. '+p.nivel : ''].filter(Boolean).join(' ');
    const hp = getHPData(p);
    const div = document.createElement('div');
    div.className = 'char-card';
    div.onclick = () => abrirPersonaje(p.id);
    div.innerHTML = `
      <button class="del btn-red btn-sm">✕</button>
      <h3>${esc(p.nombre) || 'Sin nombre'}</h3>
      <div class="cls">${esc(claseNivel) || 'Sin clase'}${p.raza ? ' · '+esc(p.raza) : ''}</div>
      <div>
        <span class="coin">${SVG_ICONS.coin}${p.platino||0} mpl</span>
        <span class="coin">${SVG_ICONS.coin}${p.oro||0} mo</span>
        <span class="coin">${SVG_ICONS.coin}${p.plata||0} mp</span>
      </div>
      <div class="hp">${SVG_ICONS.hp} HP ${hp.actual}/${hp.max} · ${SVG_ICONS.shield} CA ${esc(p.ca)||'—'}</div>`;
    div.querySelector('.del').onclick = (e) => { e.stopPropagation(); eliminarPersonaje(p.id); };
    frag.appendChild(div);
  });
  cont.innerHTML = '';
  cont.appendChild(frag);
}

function nuevoPersonaje(){
  const p = {
    id: Date.now(), nombre:'', clase:'', subclase:'', nivel:'', raza:'', trasfondo:'', doteOrigen:'', hpActual:0, hpMax:0, xp:0, ca:'', notas:'',
    alineamiento:'', iniciativa:'', prof:'', genero:'', edad:'', altura:'', peso:'', ojos:'', piel:'', pelo:'', retrato:'',
    str:'', dex:'', con:'', int:'', wis:'', cha:'',
    profSav:{str:false,dex:false,con:false,int:false,wis:false,cha:false},
    profSkills:{acro:false,anim:false,arc:false,ath:false,dec:false,his:false,ins:false,inti:false,inv:false,med:false,nat:false,per:false,act:false,pers:false,rel:false,sle:false,ste:false,sur:false},
    speed:'', fly:'', climb:'', swim:'', vision:'', condiciones:'', percepcion:'', inspiracion:'', agotamiento:'', sentidos:'',
    rasgos:'', competencias:'', personalidad:'', ideal:'', vinculo:'', defecto:'', rasgoTrasfondo:'', baratija:'', historia:'',
    aliados:'', grupos:'', spellAbil:'', spellAtk:'', spellDc:'', spellSlots:'', spellSlotsUsed:{},
    danoHecho:0, danoRecibido:0, log:[], platino:0, oro:0, plata:0,
    inventario:[], armas:[], hechizos:[], marcas:[], dotes:[]
  };
  const ps = getPersonajes(); ps.unshift(p);
  setPersonajes(ps, true);
  abrirPersonaje(p.id);
}

function cargarEjemplo(){
  const p = {
    id: Date.now(), nombre:'Kaelen Tormenta', clase:'Pícaro Arcano', subclase:'', nivel:3, raza:'Semielfo', trasfondo:'Criminal', doteOrigen:'Alerta',
    hpActual:24, hpMax:24, xp:900, ca:'15', iniciativa:'+3', prof:'+2', genero:'Masculino', edad:'25', altura:'1.80m', peso:'75kg', ojos:'Verdes', piel:'Clara', pelo:'Negro', retrato:'',
    notas:'Criminal buscando redención.', alineamiento:'Neutral',
    str:10, dex:16, con:12, int:14, wis:10, cha:14,
    profSav:{str:false,dex:true,con:false,int:false,wis:false,cha:false},
    profSkills:{acro:true,anim:false,arc:true,ath:false,dec:true,his:true,ins:true,inti:false,inv:true,med:false,nat:false,per:true,act:false,pers:true,rel:false,sle:true,ste:true,sur:false},
    speed:'30 ft.', fly:'', climb:'15 ft.', swim:'15 ft.', vision:'Visión en la oscuridad 60 ft.', condiciones:'', percepcion:'12', inspiracion:'No', agotamiento:'0', sentidos:'',
    rasgos:'Ataque Furtivo (2d6), Acción Astuta, Visión en la Oscuridad, Ascendencia Feérica.',
    competencias:'Armaduras ligeras, Armas simples, Herramientas de ladrón. Idiomas: Común, Élfico.',
    personalidad:'Soy frío y calculador.', ideal:'Libertad.', vinculo:'Mi gremio es mi familia.', defecto:'No puedo resistirme a una buena joya.', rasgoTrasfondo:'Criminal: Contacto criminal', baratija:'Una moneda antigua', historia:'Crecí en las calles de la ciudad...',
    aliados:'Lady Seraphine, El Gremio de Ladrones.', grupos:'Los Arcanos, La Guardia.',
    spellAbil:'Inteligencia', spellAtk:'+4', spellDc:'12', spellSlots:'2/2', spellSlotsUsed:{'1':0,'2':0},
    danoHecho:18, danoRecibido:5,
    log:[
      { tipo:'hecho', cantidad:12, nota:'Ataque furtivo', fecha:'10:30' },
      { tipo:'recibido', cantidad:5, nota:'Golpe de goblin', fecha:'10:35' }
    ],
    platino:0, oro:15, plata:30,
    inventario:[ { nombre:'Cuerda (15 m)', cant:1, peso:5 }, { nombre:'Raciones (5 días)', cant:5, peso:0.5 } ],
    armas:[
      { nombre:'Espada corta', dano:'1d6', rango:'Cuerpo', tipoDano:'Cortante', bonif:'+0', stat:'finesse', maestria:'vex', comp:true, desc:'Arma ligera y versátil.' },
      { nombre:'Ballesta de mano', dano:'1d6', rango:'30/120', tipoDano:'Perforante', bonif:'+0', stat:'dex', maestria:'vex', comp:true, desc:'Recarga.' }
    ],
    hechizos:[
      { nombre:'Mano de Mago', nivel:0, escuela:'Conjuración', tiempo:'1 acción', alcance:'30 pies', duracion:'1 minuto', componentes:'V, S', fuente:'PHB', desc:'Mano espectral.' },
      { nombre:'Curar Heridas', nivel:1, escuela:'Evocación', tiempo:'1 acción', alcance:'Toque', duracion:'Instantáneo', componentes:'V, S', fuente:'PHB', desc:'5.5e: cura 2d8 + mod.' }
    ],
    marcas:[ { icono:'gremio', nombre:'Tatuaje del Gremio', desc:'Símbolo del Gremio en el antebrazo.' } ],
    dotes:[ { nombre:'Alerta', usos:0, desc:'+5 a iniciativa, no puedes ser sorprendido.' } ]
  };
  const ps = getPersonajes(); ps.unshift(p);
  setPersonajes(ps, true);
  abrirPersonaje(p.id);
  flash('Personaje de ejemplo cargado');
}

function abrirPersonaje(id){
  personajeActualId = id;
  const p = getPersonajes().find(x => x.id === id); if(!p) return;
  document.getElementById('vista-lista').classList.add('hidden');
  document.getElementById('vista-detalle').classList.remove('hidden');
  const campos = _cachearCamposDetalle();
  for(let id in campos){
    let key = id.replace('-input','').replace(/-/g,'');
    if(id === 'dote-origen') key = 'doteOrigen';
    if(id === 'spell-abil') key = 'spellAbil';
    if(id === 'spell-atk') key = 'spellAtk';
    if(id === 'spell-dc') key = 'spellDc';
    if(id === 'spell-slots') key = 'spellSlots';
    campos[id].value = p[key] !== undefined ? p[key] : '';
  }
  document.getElementById('det-nombre').textContent = p.nombre || '';
  const hp = getHPData(p);
  document.getElementById('det-hp-actual').value = hp.actual;
  document.getElementById('det-hp-max').value = hp.max;
  actualizarBarraHP();
  actualizarXP();
  actualizarSubclaseHint();
  document.getElementById('det-dano-hecho').textContent = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').textContent = p.danoRecibido || 0;
  if(p.profSav) for(let key in p.profSav){ const el = document.getElementById('prof-sav-'+key); if(el) el.checked = p.profSav[key]; }
  if(p.profSkills) for(let key in p.profSkills){ const el = document.getElementById('prof-skill-'+key); if(el) el.checked = p.profSkills[key]; }
  calcularModificadores();
  renderItems('inventario'); renderItems('armas'); renderItems('hechizos'); renderItems('marcas'); renderItems('dotes');
  renderLog(); renderSpellSlots();
}

function actualizarBarraHP(){
  const actual = parseInt(document.getElementById('det-hp-actual').value) || 0;
  const max = parseInt(document.getElementById('det-hp-max').value) || 0;
  const bar = document.getElementById('hp-bar-fill'); if(!bar) return;
  const pct = max>0 ? Math.max(0,Math.min(100,(actual/max)*100)) : 0;
  bar.style.width = pct + '%';
  bar.classList.toggle('high', actual>0 && pct>60);
  bar.classList.toggle('medium', actual>0 && pct>30 && pct<=60);
  bar.classList.toggle('low', actual>0 && pct<=30);
  bar.classList.toggle('dead', actual<=0);
}

function actualizarXP(){
  const p = getPersonajes().find(x => x.id === personajeActualId); if(!p) return;
  const xp = Number(p.xp) || 0;
  const nv = nivelPorXP(xp);
  const next = xpParaNivel(nv+1);
  const prev = xpParaNivel(nv);
  const pct = nv >= 20 ? 100 : Math.min(100, ((xp - prev) / (next - prev)) * 100);
  const elNv = document.getElementById('xp-nivel-actual');
  const elTot = document.getElementById('xp-total');
  const elNext = document.getElementById('xp-next');
  const elBar = document.getElementById('xp-bar-fill');
  if(elNv) elNv.textContent = nv;
  if(elTot) elTot.textContent = xp;
  if(elNext) elNext.textContent = nv >= 20 ? 'MAX' : next;
  if(elBar) elBar.style.width = pct + '%';
  const nvInput = document.getElementById('det-nivel');
  if(nvInput && !nvInput.value) nvInput.value = nv;
}

function agregarXP(){
  if(personajeActualId == null) return;
  const cant = parseInt(document.getElementById('xp-input').value);
  if(!cant || cant <= 0) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  ps[idx].xp = (Number(ps[idx].xp) || 0) + cant;
  setPersonajes(ps);
  document.getElementById('xp-input').value = '';
  actualizarXP(); flash('XP añadida');
}

function resetXP(){
  if(personajeActualId == null) return;
  if(!confirm('¿Reiniciar XP a 0?')) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  ps[idx].xp = 0; setPersonajes(ps); actualizarXP();
}

function ajustarHP(cant){
  const el = document.getElementById('det-hp-actual');
  const max = parseInt(document.getElementById('det-hp-max').value) || 0;
  let nuevo = (parseInt(el.value)||0) + cant;
  if(nuevo < 0) nuevo = 0;
  if(max > 0 && nuevo > max) nuevo = max;
  el.value = nuevo;
  actualizarPersonaje(); actualizarBarraHP();
}

function restaurarHP(){
  const max = parseInt(document.getElementById('det-hp-max').value) || 0;
  document.getElementById('det-hp-actual').value = max;
  actualizarPersonaje(); actualizarBarraHP();
  flash('Vida restaurada');
}

function pocionBonus(){
  if(personajeActualId == null) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  const p = ps[idx];
  const cura = tirarFormula('2d4+2')?.total || 5;
  p.hpActual = Math.min(p.hpMax||0, (p.hpActual||0) + cura);
  if(!p.log) p.log = [];
  p.log.unshift({ tipo:'curado', cantidad:cura, nota:'Poción (acción bonus)', fecha:new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}) });
  ps[idx] = p; setPersonajes(ps);
  document.getElementById('det-hp-actual').value = p.hpActual;
  actualizarBarraHP(); renderLog(); flash(`+${cura} HP`);
}

function descansoLargo(){
  if(personajeActualId == null) return;
  if(!confirm('¿Descanso largo? Restaura HP y espacios de conjuro.')) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  const p = ps[idx];
  p.hpActual = p.hpMax;
  p.spellSlotsUsed = {};
  ps[idx] = p; setPersonajes(ps);
  document.getElementById('det-hp-actual').value = p.hpActual;
  actualizarBarraHP(); renderSpellSlots(); flash('Descanso largo completado');
}

function volverLista(){
  personajeActualId = null;
  document.getElementById('vista-detalle').classList.add('hidden');
  document.getElementById('vista-lista').classList.remove('hidden');
  renderListaPersonajes();
}

function borrarPersonajeActual(){
  if(personajeActualId == null) return;
  if(!confirm('¿Eliminar este personaje?')) return;
  setPersonajes(getPersonajes().filter(p => p.id !== personajeActualId), true);
  volverLista();
}

function eliminarPersonaje(id){
  if(!confirm('¿Eliminar este personaje?')) return;
  setPersonajes(getPersonajes().filter(p => p.id !== id), true);
  renderListaPersonajes();
}

// Actualiza solo el campo que cambió, sin recorrer todo el formulario
function actualizarPersonaje(campoId){
  if(personajeActualId == null) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;
  const p = ps[idx];
  const campos = _cachearCamposDetalle();
  // Si se especifica un campo, solo actualiza ese
  if(campoId && campos[campoId]){
    const el = campos[campoId];
    let key = campoId.replace('-input','').replace(/-/g,'');
    if(campoId === 'dote-origen') key = 'doteOrigen';
    if(campoId === 'spell-abil') key = 'spellAbil';
    if(campoId === 'spell-atk') key = 'spellAtk';
    if(campoId === 'spell-dc') key = 'spellDc';
    if(campoId === 'spell-slots') key = 'spellSlots';
    if(campoId === 'nivel') p[key] = parseInt(el.value) || '';
    else if(['platino','oro','plata'].includes(campoId)) p[key] = parseInt(el.value) || 0;
    else p[key] = el.value;
  } else {
    // Fallback: actualizar todos
    for(let id in campos){
      const el = campos[id];
      let key = id.replace('-input','').replace(/-/g,'');
      if(id === 'dote-origen') key = 'doteOrigen';
      if(id === 'spell-abil') key = 'spellAbil';
      if(id === 'spell-atk') key = 'spellAtk';
      if(id === 'spell-dc') key = 'spellDc';
      if(id === 'spell-slots') key = 'spellSlots';
      if(id === 'nivel') p[key] = parseInt(el.value) || '';
      else if(['platino','oro','plata'].includes(id)) p[key] = parseInt(el.value) || 0;
      else p[key] = el.value;
    }
  }
  p.hpActual = parseInt(document.getElementById('det-hp-actual').value) || 0;
  p.hpMax = parseInt(document.getElementById('det-hp-max').value) || 0;
  if(!p.profSav) p.profSav = {};
  ['str','dex','con','int','wis','cha'].forEach(attr => { p.profSav[attr] = document.getElementById('prof-sav-'+attr).checked; });
  if(!p.profSkills) p.profSkills = {};
  ['acro','anim','arc','ath','dec','his','ins','inti','inv','med','nat','per','act','pers','rel','sle','ste','sur'].forEach(skill => { p.profSkills[skill] = document.getElementById('prof-skill-'+skill).checked; });
  ps[idx] = p; setPersonajes(ps);
  document.getElementById('det-nombre').textContent = p.nombre || '';
  actualizarSubclaseHint();
  flash('Guardado');
}

function agregarLog(){
  if(personajeActualId == null) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  const tipo = document.getElementById('log-tipo').value;
  const cantidad = parseInt(document.getElementById('log-cantidad').value);
  const nota = document.getElementById('log-nota').value.trim();
  if(!cantidad || cantidad <= 0) return;
  const p = ps[idx]; if(!p.log) p.log = [];
  p.log.unshift({ tipo, cantidad, nota, fecha:new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}) });
  if(tipo === 'hecho') p.danoHecho = (p.danoHecho||0) + cantidad;
  if(tipo === 'recibido'){ p.danoRecibido = (p.danoRecibido||0) + cantidad; p.hpActual = Math.max(0,(p.hpActual||0)-cantidad); }
  if(tipo === 'curado'){ p.hpActual = Math.min(p.hpMax||0,(p.hpActual||0)+cantidad); }
  ps[idx] = p; setPersonajes(ps);
  document.getElementById('log-cantidad').value = '';
  document.getElementById('log-nota').value = '';
  document.getElementById('det-dano-hecho').textContent = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').textContent = p.danoRecibido || 0;
  document.getElementById('det-hp-actual').value = p.hpActual || 0;
  actualizarBarraHP(); renderLog(); flash('Registrado');
}

function eliminarEntradaLog(index){
  if(personajeActualId == null) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  const p = ps[idx]; const entrada = p.log[index];
  if(entrada){
    if(entrada.tipo === 'hecho') p.danoHecho = Math.max(0,(p.danoHecho||0)-entrada.cantidad);
    if(entrada.tipo === 'recibido') p.danoRecibido = Math.max(0,(p.danoRecibido||0)-entrada.cantidad);
  }
  p.log.splice(index,1); ps[idx] = p; setPersonajes(ps);
  document.getElementById('det-dano-hecho').textContent = p.danoHecho || 0;
  document.getElementById('det-dano-recibido').textContent = p.danoRecibido || 0;
  renderLog(); flash('Eliminado');
}

function renderLog(){
  const cont = document.getElementById('lista-log'); if(!cont) return;
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p || !p.log || p.log.length === 0){
    cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic;padding:8px">Sin registros</li>';
    return;
  }
  const frag = document.createDocumentFragment();
  p.log.forEach((l, i) => {
    let icon='', cls='';
    if(l.tipo === 'hecho'){ icon = SVG_ICONS.swords; cls = 'log-dmg'; }
    if(l.tipo === 'recibido'){ icon = SVG_ICONS.shield; cls = 'log-dmg'; }
    if(l.tipo === 'curado'){ icon = SVG_ICONS.heal; cls = 'log-heal'; }
    const li = document.createElement('li');
    li.innerHTML = `<span><small style="color:var(--muted)">${l.fecha}</small> <span style="display:inline-flex;align-items:center;gap:3px;">${icon}</span> ${l.nota?esc(l.nota):''}</span><div style="display:flex;align-items:center;gap:6px;"><span class="${cls}">${l.tipo==='curado'?'+':'-'}${l.cantidad}</span><button class="btn-del-log">✕</button></div>`;
    li.querySelector('.btn-del-log').onclick = () => eliminarEntradaLog(i);
    frag.appendChild(li);
  });
  cont.innerHTML = '';
  cont.appendChild(frag);
}

function renderSpellSlots(){
  const cont = document.getElementById('spell-slots-panel'); if(!cont) return;
  const p = getPersonajes().find(x => x.id === personajeActualId); if(!p) return;
  const slotsStr = p.spellSlots || '';
  const matches = [...slotsStr.matchAll(/(\d+)\s*\/\s*(\d+)/g)];
  const nvls = [];
  matches.forEach((m,i) => nvls.push({ nivel: i+1, max: parseInt(m[2]) }));
  if(nvls.length === 0){
    cont.innerHTML = '<span style="font-size:.75rem;color:var(--muted);font-style:italic">Configura "Espacios" arriba (ej. 4/4 3/3)</span>';
    return;
  }
  const used = p.spellSlotsUsed || {};
  const frag = document.createDocumentFragment();
  nvls.forEach(s => {
    const u = Number(used[s.nivel]) || 0;
    const div = document.createElement('div');
    div.className = 'slot-level';
    let bubbles = '';
    for(let i = 0; i < s.max; i++){
      bubbles += `<div class="slot-bubble${i < u ? ' used' : ''}" data-nivel="${s.nivel}" data-count="${i+1}"></div>`;
    }
    div.innerHTML = `<h5>Nv ${s.nivel}</h5><div class="slot-bubbles">${bubbles}</div>`;
    frag.appendChild(div);
  });
  cont.innerHTML = '';
  cont.appendChild(frag);
  // Delegación de eventos
  cont.querySelectorAll('.slot-bubble').forEach(b => {
    b.onclick = () => toggleSlot(parseInt(b.dataset.nivel), parseInt(b.dataset.count));
  });
}

function toggleSlot(nivel, count){
  if(personajeActualId == null) return;
  const ps = getPersonajes(); const idx = ps.findIndex(p => p.id === personajeActualId);
  const p = ps[idx]; if(!p.spellSlotsUsed) p.spellSlotsUsed = {};
  const actual = Number(p.spellSlotsUsed[nivel]) || 0;
  p.spellSlotsUsed[nivel] = actual === count ? count - 1 : count;
  ps[idx] = p; setPersonajes(ps); renderSpellSlots();
}

function calcularModificadores(){
  const attrs = ['str','dex','con','int','wis','cha'];
  const mods = {};
  attrs.forEach(attr => {
    const val = parseInt(document.getElementById('det-'+attr).value) || 10;
    const mod = Math.floor((val-10)/2);
    mods[attr] = mod;
    document.getElementById('mod-'+attr).textContent = (mod>=0?'+':'') + mod;
  });
  const prof = parseInt(document.getElementById('det-prof').value) || 0;
  attrs.forEach(attr => {
    const isProf = document.getElementById('prof-sav-'+attr).checked;
    const total = mods[attr] + (isProf ? prof : 0);
    document.getElementById('det-sav-'+attr).value = (total>=0?'+':'') + total;
  });
  const skills = { acro:'dex',anim:'wis',arc:'int',ath:'str',dec:'cha',his:'int',ins:'wis',inti:'cha',inv:'int',med:'wis',nat:'int',per:'wis',act:'cha',pers:'cha',rel:'int',sle:'dex',ste:'dex',sur:'wis' };
  for (let skill in skills){
    const attr = skills[skill];
    const isProf = document.getElementById('prof-skill-'+skill).checked;
    const total = mods[attr] + (isProf ? prof : 0);
    document.getElementById('det-skill-'+skill).value = (total>=0?'+':'') + total;
  }
}