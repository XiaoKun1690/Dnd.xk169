const KEY_NOTAS = 'dnd_notas_jugador';

function getNotas(){
  try { return JSON.parse(localStorage.getItem(KEY_NOTAS)) || []; }
  catch(e){ return []; }
}
function setNotas(arr){
  localStorage.setItem(KEY_NOTAS, JSON.stringify(arr));
}

function abrirFormNota(index){
  const form = document.getElementById('form-notas');
  const title = document.getElementById('form-title-notas');
  const editIdx = document.getElementById('edit-index-notas');
  form.classList.add('active');
  if(index !== undefined && index >= 0){
    title.textContent = 'Editar nota';
    editIdx.value = index;
    const n = getNotas()[index];
    if(!n) return;
    document.getElementById('nota-titulo').value = n.titulo || '';
    document.getElementById('nota-contenido').value = n.contenido || '';
  } else {
    title.textContent = 'Nueva nota';
    editIdx.value = -1;
    document.getElementById('nota-titulo').value = '';
    document.getElementById('nota-contenido').value = '';
  }
  setTimeout(() => document.getElementById('nota-titulo').focus(), 50);
}

function cancelarFormNota(){
  document.getElementById('form-notas').classList.remove('active');
  document.getElementById('edit-index-notas').value = -1;
}

function guardarNota(){
  const editIdx = parseInt(document.getElementById('edit-index-notas').value);
  const titulo = document.getElementById('nota-titulo').value.trim();
  const contenido = document.getElementById('nota-contenido').value.trim();
  if(!titulo && !contenido) return;
  const ahora = new Date().toISOString();
  const arr = getNotas().slice();
  if(editIdx >= 0 && editIdx < arr.length){
    arr[editIdx] = {
      ...arr[editIdx],
      titulo: titulo || 'Sin título',
      contenido,
      fechaMod: ahora
    };
    flash('Nota actualizada');
  } else {
    arr.unshift({
      titulo: titulo || 'Sin título',
      contenido,
      fechaCreacion: ahora,
      fechaMod: ahora
    });
    flash('Nota añadida');
  }
  setNotas(arr);
  cancelarFormNota();
  renderNotas();
}

function eliminarNota(index){
  if(!confirm('¿Eliminar esta nota?')) return;
  const arr = getNotas().slice();
  arr.splice(index, 1);
  setNotas(arr);
  renderNotas();
  flash('Nota eliminada');
}

function renderNotas(){
  const cont = document.getElementById('lista-notas');
  if(!cont) return;
  const busq = (document.getElementById('notas-buscar')?.value || '').toLowerCase().trim();
  let notas = getNotas().map((n, i) => ({ ...n, _idx: i }));

  if(busq){
    notas = notas.filter(n =>
      (n.titulo || '').toLowerCase().includes(busq) ||
      (n.contenido || '').toLowerCase().includes(busq)
    );
  }

  notas.sort((a, b) => new Date(b.fechaMod) - new Date(a.fechaMod));

  if(notas.length === 0){
    cont.innerHTML = '<div class="empty">No hay notas. Pulsa "Nueva nota" para empezar.</div>';
    return;
  }

  const frag = document.createDocumentFragment();
  notas.forEach(n => {
    const fecha = n.fechaMod
      ? new Date(n.fechaMod).toLocaleString('es-ES', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'})
      : '';
    const div = document.createElement('div');
    div.className = 'nota-card';
    div.innerHTML = `
      <div class="nota-header">
        <h3 class="nota-titulo">${esc(n.titulo)}</h3>
        <span class="nota-fecha">${fecha}</span>
      </div>
      <div class="nota-contenido">${esc(n.contenido).replace(/\n/g, '<br>')}</div>
      <div class="nota-actions">
        <button class="btn-icon btn-blue" data-edit="${n._idx}" title="Editar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon btn-red" data-del="${n._idx}" title="Eliminar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      </div>`;
    frag.appendChild(div);
  });
  cont.innerHTML = '';
  cont.appendChild(frag);
  cont.querySelectorAll('[data-edit]').forEach(el => {
    el.onclick = () => abrirFormNota(parseInt(el.dataset.edit));
  });
  cont.querySelectorAll('[data-del]').forEach(el => {
    el.onclick = () => eliminarNota(parseInt(el.dataset.del));
  });
}