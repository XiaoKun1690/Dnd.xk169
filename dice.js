let dadoActual = 20;
let modoActual = 'normal';
let cantidadDados = 1;
let inspiracionHeroica = false;

document.querySelectorAll('.dice-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.dice-chip').forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected');
    cantidadDados = parseInt(chip.dataset.cant);
  });
});
document.querySelector('.dice-chip[data-cant="1"]').classList.add('selected');
document.querySelector('.btn-mod-small[data-modo="normal"]').classList.add('active-normal');

function seleccionarDado(caras) {
  dadoActual = caras;
  document.querySelectorAll('.btn-dice[data-caras]').forEach(btn => {
    btn.classList.remove('active');
    if(parseInt(btn.dataset.caras) === caras) btn.classList.add('active');
  });
}

function seleccionarModo(modo) {
  modoActual = modo;
  document.querySelectorAll('.btn-mod-small[data-modo]').forEach(btn => {
    btn.classList.remove('active-normal','active-ventaja','active-desventaja');
    if(btn.dataset.modo === modo){
      if(modo === 'normal') btn.classList.add('active-normal');
      else if(modo === 'ventaja') btn.classList.add('active-ventaja');
      else if(modo === 'desventaja') btn.classList.add('active-desventaja');
    }
  });
}

function toggleInspiracionHeroica(){
  inspiracionHeroica = !inspiracionHeroica;
  const btn = document.getElementById('btn-inspiracion');
  if(btn) btn.classList.toggle('active-inspiracion', inspiracionHeroica);
  if(inspiracionHeroica) flash('Inspiración Heroica activada: se repetirá la próxima tirada');
}

function tirarFormula(formula){
  const m = String(formula).match(/(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?/);
  if(!m) return null;
  const cant = parseInt(m[1]), caras = parseInt(m[2]);
  const mod = (m[3]==='-'?-1:1) * (parseInt(m[4])||0);
  let total = 0, tiradas = [];
  for(let i=0;i<cant;i++){ const t = Math.floor(Math.random()*caras)+1; tiradas.push(t); total += t; }
  return { total: total+mod, tiradas, mod, cant, caras };
}

function tirarDado(){
  const mod = parseInt(document.getElementById('dice-mod').value) || 0;
  const cant = cantidadDados;
  const resNum = document.getElementById('dice-num');
  const resDetail = document.getElementById('dice-detail');
  const resBox = document.getElementById('dice-resultado');
  const btn = document.getElementById('btn-tirar');
  btn.disabled = true;
  resBox.classList.remove('natural-20','natural-1','con-ventaja','con-desventaja','landed');
  resBox.classList.add('rolling');
  resNum.textContent = '?'; resDetail.textContent = 'Tirando...';
  const usarVentaja = modoActual === 'ventaja' && dadoActual !== 100;
  const usarDesventaja = modoActual === 'desventaja' && dadoActual !== 100;
  setTimeout(() => {
    let tiradas = [], tiradas2 = [], total = 0, total2 = 0;
    for(let i=0;i<cant;i++){ const t = Math.floor(Math.random()*dadoActual)+1; tiradas.push(t); total += t; }
    if(usarVentaja || usarDesventaja){
      for(let i=0;i<cant;i++){ const t = Math.floor(Math.random()*dadoActual)+1; tiradas2.push(t); total2 += t; }
    }
    if(inspiracionHeroica){
      const t = Math.floor(Math.random()*dadoActual)+1;
      tiradas2 = [t]; total2 = t;
    }
    resBox.classList.remove('rolling'); resBox.classList.add('landed');
    let totalFinal = total + mod;
    let detalleHTML = '';
    if(usarVentaja || usarDesventaja || inspiracionHeroica){
      const usarSegundo = inspiracionHeroica || (modoActual==='ventaja' ? total2>total : total2<total);
      const elegido = usarSegundo ? total2 : total;
      const descartado = usarSegundo ? total : total2;
      const tEl = usarSegundo ? tiradas2 : tiradas;
      const tDes = usarSegundo ? tiradas : tiradas2;
      totalFinal = elegido + mod;
      const modTxt = mod !== 0 ? ` ${mod>=0?'+':'-'} ${Math.abs(mod)}` : '';
      detalleHTML = `<span class="descartada">[${tDes.join(', ')}] = ${descartado}</span> vs <span class="elegida">[${tEl.join(', ')}] = ${elegido}</span>${modTxt} → ${totalFinal}`;
    } else {
      detalleHTML = `${cant}d${dadoActual} [${tiradas.join(', ')}]`;
      if (mod !== 0) detalleHTML += ` ${mod>=0?'+':'-'} ${Math.abs(mod)}`;
    }
    resNum.textContent = totalFinal;
    resDetail.innerHTML = detalleHTML;
    btn.disabled = false;
    if(inspiracionHeroica) toggleInspiracionHeroica();
    reproducirSonidoDado();
  }, 900);
}

function tirarPorcentaje(){
  const resNum = document.getElementById('dice-num');
  const resDetail = document.getElementById('dice-detail');
  const resBox = document.getElementById('dice-resultado');
  resBox.classList.remove('natural-20','natural-1','landed');
  resBox.classList.add('rolling');
  resNum.textContent = '?'; resDetail.textContent = 'Tirando...';
  setTimeout(() => {
    const dec = Math.floor(Math.random()*10)*10;
    const uni = Math.floor(Math.random()*10);
    const t = dec + uni;
    const final = t === 0 ? 100 : t;
    resBox.classList.remove('rolling'); resBox.classList.add('landed');
    resNum.textContent = final + '%';
    resDetail.textContent = `d100 = ${final}%`;
    if(final === 100) resBox.classList.add('natural-20');
    if(final === 1) resBox.classList.add('natural-1');
    reproducirSonidoDado();
  }, 900);
}

function reproducirSonidoDado(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.12);
  }catch(e){}
}