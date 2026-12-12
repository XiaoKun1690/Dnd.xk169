const SVG_ICONS = {
  coin: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12h6M12 9v6"/></svg>',
  hp: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  swords: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>',
  heal: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  military: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/></svg>',
  guild: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 7l5-5 5 5-5 5z"/><path d="M12 7l5-5 5 5-5 5z"/><path d="M7 17l5-5 5 5-5 5z"/></svg>',
  hero: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/></svg>'
};

function iconoMarca(clave){ return SVG_ICONS[clave] || SVG_ICONS.hero; }

function getItemLista(tipo){
  const p = getPersonajes().find(x => x.id === personajeActualId);
  if(!p) return [];
  return p[tipo] || [];
}

function setItemLista(tipo, arr){
  const ps = getPersonajes();
  const idx = ps.findIndex(p => p.id === personajeActualId);
  if(idx === -1) return;
  ps[idx][tipo] = arr;
  setPersonajes(ps);
}

function calcularPesoTotal(){
  return getItemLista('inventario').reduce((sum, it) => sum + (Number(it.cant)||1) * (Number(it.peso)||0), 0);
}

function renderItems(tipo){
  const cont = document.getElementById('lista-' + tipo); if(!cont) return;
  const items = getItemLista(tipo);
  if(!items || items.length === 0){
    cont.innerHTML = '<li style="justify-content:center;color:var(--muted);font-style:italic;padding:8px">Vacío</li>';
    return;
  }
  const frag = document.createDocumentFragment();
  items.forEach((it, i) => {
    let meta = '', nombreDisplay = esc(it.nombre), extraAttrs = '';
    if(tipo === 'inventario'){
      meta = `<span class="item-meta"><span>×${it.cant||1}</span><span>${it.peso||0} kg</span></span>`;
    }
    if(tipo === 'armas'){
      const partes = [];
      if(it.dano) partes.push(it.dano);
      if(it.rango) partes.push(it.rango);
      if(it.bonif) partes.push(it.bonif);
      meta = `<span class="item-meta">${partes.map(p=>`<span>${esc(p)}</span>`).join('')}</span>`;
      if(it.maestria && MASTERY_INFO[it.maestria]){
        meta += `<span class="badge badge-mastery" title="${MASTERY_INFO[it.maestria].desc}">${MASTERY_INFO[it.maestria].name}</span>`;
      }
      extraAttrs = `data-tirada="${i}"`;
    }
    if(tipo === 'hechizos'){
      const nv = it.nivel == 0 ? 'Truco' : `Nv ${it.nivel||'?'}`;
      meta = `<span class="item-meta"><span>${nv}</span>${it.escuela?`<span>${esc(it.escuela)}</span>`:''}${it.tiempo?`<span>${esc(it.tiempo)}</span>`:''}</span>`;
    }
    if(tipo === 'marcas'){
      nombreDisplay = `<span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:16px;height:16px;color:var(--gold);">${iconoMarca(it.icono)}</span> ${esc(it.nombre)}</span>`;
    }
    if(tipo === 'dotes'){
      const usos = it.usos ? `Usos: ${it.usos}` : '';
      meta = usos ? `<span class="item-meta"><span>${usos}</span></span>` : '';
    }
    const desc = (it.desc && tipo !== 'marcas') ? `<span class="item-desc">${esc(it.desc)}</span>` : '';
    const li = document.createElement('li');
    li.innerHTML = `<div class="item-body"><span class="item-name" ${extraAttrs}>${nombreDisplay}</span>${meta}${desc}</div><div class="item-actions">
      <button class="btn-blue btn-icon" data-edit="${i}" title="Editar">${SVG_ICONS.edit}</button>
      <button class="btn-red btn-icon" data-del="${i}" title="Eliminar">${SVG_ICONS.trash}</button>
    </div>`;
    frag.appendChild(li);
  });
  cont.innerHTML = '';
  cont.appendChild(frag);
  // Delegación de eventos
  cont.querySelectorAll('[data-tirada]').forEach(el => {
    el.onclick = () => tiradaArma(parseInt(el.dataset.tirada));
  });
  cont.querySelectorAll('[data-edit]').forEach(el => {
    el.onclick = (e) => { e.stopPropagation(); abrirFormulario(tipo, parseInt(el.dataset.edit)); };
  });
  cont.querySelectorAll('[data-del]').forEach(el => {
    el.onclick = (e) => { e.stopPropagation(); eliminarItem(tipo, parseInt(el.dataset.del)); };
  });
  if(tipo === 'inventario'){
    const el = document.getElementById('total-peso');
    if(el) el.textContent = calcularPesoTotal().toLocaleString('es-ES', {maximumFractionDigits:2}) + ' kg';
  }
}

function abrirFormulario(tipo, index){
  const form = document.getElementById('form-' + tipo);
  const title = document.getElementById('form-title-' + tipo);
  const editIdx = document.getElementById('edit-index-' + tipo);
  if(!form) return;
  form.classList.add('active');
  if(index !== undefined && index >= 0){
    title.textContent = 'Editar';
    editIdx.value = index;
    const item = getItemLista(tipo)[index];
    if(!item) return;
    if(tipo === 'inventario'){ document.getElementById('inv-nombre').value = item.nombre||''; document.getElementById('inv-cant').value = item.cant||1; document.getElementById('inv-peso').value = item.peso||''; }
    else if(tipo === 'armas'){
      document.getElementById('arma-nombre').value = item.nombre||'';
      document.getElementById('arma-dano').value = item.dano||'';
      document.getElementById('arma-rango').value = item.rango||'';
      document.getElementById('arma-tipo').value = item.tipoDano||'';
      document.getElementById('arma-bonif').value = item.bonif||'';
      document.getElementById('arma-stat').value = item.stat||'str';
      document.getElementById('arma-maestria').value = item.maestria||'';
      document.getElementById('arma-comp').checked = !!item.comp;
      document.getElementById('arma-desc').value = item.desc||'';
    }
    else if(tipo === 'hechizos'){
      document.getElementById('hechizo-nombre').value = item.nombre||'';
      document.getElementById('hechizo-nivel').value = item.nivel||'';
      document.getElementById('hechizo-escuela').value = item.escuela||'';
      document.getElementById('hechizo-tiempo').value = item.tiempo||'';
      document.getElementById('hechizo-alcance').value = item.alcance||'';
      document.getElementById('hechizo-duracion').value = item.duracion||'';
      document.getElementById('hechizo-componentes').value = item.componentes||'';
      document.getElementById('hechizo-fuente').value = item.fuente||'';
      document.getElementById('hechizo-desc').value = item.desc||'';
    }
    else if(tipo === 'marcas'){
      document.getElementById('marca-icono').value = item.icono||'gremio';
      document.getElementById('marca-nombre').value = item.nombre||'';
      document.getElementById('marca-desc').value = item.desc||'';
    }
    else if(tipo === 'dotes'){
      document.getElementById('dote-nombre').value = item.nombre||'';
      document.getElementById('dote-usos').value = item.usos||'';
      document.getElementById('dote-desc').value = item.desc||'';
    }
  } else {
    title.textContent = 'Añadir';
    editIdx.value = -1;
    if(tipo === 'inventario'){ document.getElementById('inv-nombre').value=''; document.getElementById('inv-cant').value=1; document.getElementById('inv-peso').value=''; }
    else if(tipo === 'armas'){ ['arma-nombre','arma-dano','arma-rango','arma-tipo','arma-bonif','arma-desc'].forEach(id=>document.getElementById(id).value=''); document.getElementById('arma-stat').value='str'; document.getElementById('arma-maestria').value=''; document.getElementById('arma-comp').checked=false; }
    else if(tipo === 'hechizos'){ ['hechizo-nombre','hechizo-nivel','hechizo-escuela','hechizo-tiempo','hechizo-alcance','hechizo-duracion','hechizo-componentes','hechizo-fuente','hechizo-desc'].forEach(id=>document.getElementById(id).value=''); }
    else if(tipo === 'marcas'){ document.getElementById('marca-icono').value='gremio'; document.getElementById('marca-nombre').value=''; document.getElementById('marca-desc').value=''; }
    else if(tipo === 'dotes'){ document.getElementById('dote-nombre').value=''; document.getElementById('dote-usos').value=''; document.getElementById('dote-desc').value=''; }
  }
  setTimeout(() => {
    const focus = { inventario:'inv-nombre', armas:'arma-nombre', hechizos:'hechizo-nombre', marcas:'marca-nombre', dotes:'dote-nombre' };
    document.getElementById(focus[tipo])?.focus();
  }, 50);
}

function cancelarEdicion(tipo){
  document.getElementById('form-' + tipo).classList.remove('active');
  document.getElementById('edit-index-' + tipo).value = -1;
}
function editarItem(tipo, index){ abrirFormulario(tipo, index); }

function guardarItem(tipo){
  const editIdx = parseInt(document.getElementById('edit-index-' + tipo).value);
  let nombre; const extra = {};
  if(tipo === 'inventario'){ nombre = document.getElementById('inv-nombre').value.trim(); if(!nombre) return; extra.cant = parseInt(document.getElementById('inv-cant').value)||1; extra.peso = parseFloat(document.getElementById('inv-peso').value)||0; }
  else if(tipo === 'armas'){
    nombre = document.getElementById('arma-nombre').value.trim(); if(!nombre) return;
    extra.dano = document.getElementById('arma-dano').value.trim();
    extra.rango = document.getElementById('arma-rango').value.trim();
    extra.tipoDano = document.getElementById('arma-tipo').value.trim();
    extra.bonif = document.getElementById('arma-bonif').value.trim();
    extra.stat = document.getElementById('arma-stat').value;
    extra.maestria = document.getElementById('arma-maestria').value;
    extra.comp = document.getElementById('arma-comp').checked;
    extra.desc = document.getElementById('arma-desc').value.trim();
  }
  else if(tipo === 'hechizos'){
    nombre = document.getElementById('hechizo-nombre').value.trim(); if(!nombre) return;
    extra.nivel = document.getElementById('hechizo-nivel').value.trim();
    extra.escuela = document.getElementById('hechizo-escuela').value.trim();
    extra.tiempo = document.getElementById('hechizo-tiempo').value.trim();
    extra.alcance = document.getElementById('hechizo-alcance').value.trim();
    extra.duracion = document.getElementById('hechizo-duracion').value.trim();
    extra.componentes = document.getElementById('hechizo-componentes').value.trim();
    extra.fuente = document.getElementById('hechizo-fuente').value.trim();
    extra.desc = document.getElementById('hechizo-desc').value.trim();
  }
  else if(tipo === 'marcas'){
    extra.icono = document.getElementById('marca-icono').value;
    nombre = document.getElementById('marca-nombre').value.trim(); if(!nombre) return;
    extra.desc = document.getElementById('marca-desc').value.trim();
  }
  else if(tipo === 'dotes'){
    nombre = document.getElementById('dote-nombre').value.trim(); if(!nombre) return;
    extra.usos = parseInt(document.getElementById('dote-usos').value)||0;
    extra.desc = document.getElementById('dote-desc').value.trim();
  }
  const arr = getItemLista(tipo).slice();
  if(editIdx >= 0 && editIdx < arr.length){ arr[editIdx] = { nombre, ...extra }; flash('Actualizado'); }
  else { arr.push({ nombre, ...extra }); flash('Añadido'); }
  setItemLista(tipo, arr); renderItems(tipo); cancelarEdicion(tipo);
}

function eliminarItem(tipo, index){
  if(!confirm('¿Eliminar este elemento?')) return;
  const arr = getItemLista(tipo).slice(); arr.splice(index, 1);
  setItemLista(tipo, arr); renderItems(tipo);
}

function tiradaArma(index){
  const arma = getItemLista('armas')[index]; if(!arma) return;
  const p = getPersonajes().find(x => x.id === personajeActualId); if(!p) return;
  const atkBonus = calcularAtaqueArma(arma, p);
  const danoBonus = calcularDanoArma(arma, p);
  const atkRes = tirarFormula(`1d20${atkBonus>=0?'+':''}${atkBonus}`) || { total:0, tiradas:[0] };
  const danoRes = tirarFormula(arma.dano) || { total:0, tiradas:[0], mod:0 };
  if(danoRes.mod === 0 && danoBonus !== 0 && arma.dano) danoRes.total += danoBonus;
  const resBox = document.getElementById('dice-resultado');
  const resNum = document.getElementById('dice-num');
  const resDetail = document.getElementById('dice-detail');
  cambiarTab('dados');
  resBox.classList.remove('natural-20','natural-1','landed','rolling');
  resBox.classList.add('landed');
  resNum.textContent = atkRes.total;
  const crit = atkRes.tiradas[0] === 20;
  let detalle = `<b>${esc(arma.nombre)}</b><br>Acierto: 1d20 [${atkRes.tiradas.join(',')}] ${atkBonus>=0?'+':''}${atkBonus} = <b>${atkRes.total}</b>`;
  if(crit) detalle += ' ¡CRÍTICO!';
  detalle += `<br>Daño: ${esc(arma.dano||'?')} [${danoRes.tiradas.filter(t=>typeof t==='number').join(',')}]`;
  if(danoBonus !== 0) detalle += ` ${danoBonus>=0?'+':''}${danoBonus}`;
  detalle += ` = <b>${danoRes.total}</b>`;
  if(arma.maestria && MASTERY_INFO[arma.maestria]) detalle += `<br><small style="color:var(--orange)"><b>${MASTERY_INFO[arma.maestria].name}:</b> ${MASTERY_INFO[arma.maestria].desc}</small>`;
  if(arma.desc) detalle += `<br><em style="color:var(--muted)">${esc(arma.desc)}</em>`;
  resDetail.innerHTML = detalle;
  if(crit) resBox.classList.add('natural-20');
  if(atkRes.tiradas[0] === 1) resBox.classList.add('natural-1');
  reproducirSonidoDado();
}

function golpeDesarmado(){
  if(personajeActualId == null) return;
  const p = getPersonajes().find(x => x.id === personajeActualId); if(!p) return;
  const mod = Math.max(obtenerMod(p,'str'), obtenerMod(p,'dex'));
  const prof = obtenerProf(p);
  const total = mod + prof;
  const atkRes = tirarFormula(`1d20${total>=0?'+':''}${total}`) || { total:0, tiradas:[0] };
  const danoRes = tirarFormula('1d4') || { total:0, tiradas:[0] };
  const resBox = document.getElementById('dice-resultado');
  const resNum = document.getElementById('dice-num');
  const resDetail = document.getElementById('dice-detail');
  cambiarTab('dados');
  resBox.classList.remove('natural-20','natural-1','landed','rolling');
  resBox.classList.add('landed');
  resNum.textContent = atkRes.total;
  let detalle = `<b>Golpe Desarmado</b><br>Acierto: 1d20 [${atkRes.tiradas.join(',')}] ${total>=0?'+':''}${total} = <b>${atkRes.total}</b>`;
  detalle += `<br>Daño: 1d4+${mod} = <b>${danoRes.total + mod}</b>`;
  detalle += `<br><small style="color:var(--muted)">Si impactas, elige: Dañar, Agarrar o Empujar.</small>`;
  resDetail.innerHTML = detalle;
  reproducirSonidoDado();
}