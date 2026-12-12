const KEY_TEMA = 'dnd_tema';
const KEY_PERSONAJES = 'dnd_personajes';

// Caché en memoria para evitar leer localStorage en cada operación
let _personajesCache = null;

function getPersonajes(){
  if(_personajesCache) return _personajesCache;
  try { _personajesCache = JSON.parse(localStorage.getItem(KEY_PERSONAJES)) || []; }
  catch(e){ _personajesCache = []; }
  return _personajesCache;
}

// Debounce del guardado: agrupa escrituras en 300ms
let _saveTimer = null;
function setPersonajes(arr, inmediato = false){
  _personajesCache = arr;
  if(inmediato){
    clearTimeout(_saveTimer);
    localStorage.setItem(KEY_PERSONAJES, JSON.stringify(arr));
    return;
  }
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => {
    localStorage.setItem(KEY_PERSONAJES, JSON.stringify(_personajesCache));
  }, 300);
}

function invalidarCache(){ _personajesCache = null; }

function esc(str){
  if(str === undefined || str === null) return '';
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function flash(msg, elId){
  const el = document.getElementById(elId || 'saved'); if(!el) return;
  el.textContent = msg;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.textContent = '', 1500);
}

function totalEnOro(p){
  return (Number(p.platino)||0)*10 + (Number(p.oro)||0) + (Number(p.plata)||0)/10;
}
function formatOro(valor){
  return valor.toLocaleString('es-ES', {minimumFractionDigits:0, maximumFractionDigits:2}) + ' mo';
}

function aplicarTema(tema){
  const sol = document.getElementById('icon-sun-sb');
  const luna = document.getElementById('icon-moon-sb');
  if(!sol || !luna) return;
  if(tema === 'light'){
    document.body.classList.add('light');
    sol.style.display='none'; luna.style.display='block';
  } else {
    document.body.classList.remove('light');
    luna.style.display='none'; sol.style.display='block';
  }
}

function toggleTema(){
  const esClaro = document.body.classList.contains('light');
  aplicarTema(esClaro ? 'dark' : 'light');
  localStorage.setItem(KEY_TEMA, esClaro ? 'dark' : 'light');
}

function exportar(){
  const data = { personajes: getPersonajes(), exportado: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'campana_dnd_' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importar(ev){
  const file = ev.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if(!data || !Array.isArray(data.personajes)) throw new Error('Archivo no válido.');
      if(data.personajes.length === 0) throw new Error('Archivo vacío.');
      if(!confirm('¿Reemplazar todos los personajes actuales?')){ ev.target.value=''; return; }
      setPersonajes(data.personajes, true);
      renderListaPersonajes();
      alert('Campaña importada: ' + data.personajes.length + ' personaje/s.');
    } catch(err){ alert('Error: ' + err.message); }
    ev.target.value = '';
  };
  reader.readAsText(file);
}

function borrarTodo(){
  if(!confirm('¿Borrar TODOS los personajes?')) return;
  localStorage.removeItem(KEY_PERSONAJES);
  invalidarCache();
  volverLista();
  renderEstadisticas();
}

function exportarPersonajeIndividual(){
  if(personajeActualId == null) return;
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p) return;
  const blob = new Blob([JSON.stringify(p, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pj_' + (p.nombre ? p.nombre.replace(/\s+/g, '_') : 'sin_nombre') + '.json';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  flash('PJ exportado');
}

function importarPersonajeIndividual(ev){
  const file = ev.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const p = JSON.parse(e.target.result);
      if(!p || p.id === undefined || p.nombre === undefined || p.personajes !== undefined) throw new Error('Archivo no válido.');
      const nuevoP = { ...p, id: Date.now() };
      const ps = getPersonajes(); ps.unshift(nuevoP);
      setPersonajes(ps, true);
      alert('Personaje importado.'); volverLista();
    } catch(err){ alert('Error: ' + err.message); }
  };
  reader.readAsText(file); ev.target.value = '';
}