const XP_TABLE = [0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];

const MASTERY_INFO = {
  cleave: { name:'Hender', desc:'Al impactar, atacas a otra criatura a 5 pies sin sumar tu mod. de característica al daño.' },
  graze: { name:'Rozar', desc:'Si fallas, haces daño igual a tu mod. de característica.' },
  nick: { name:'Muesca', desc:'El ataque extra de dos armas ligeras se hace como parte de la acción de Ataque (libera acción bonus).' },
  push: { name:'Empujar', desc:'Empujas a la criatura hasta 10 pies en línea recta.' },
  sap: { name:'Socavar', desc:'El objetivo tiene desventaja en su siguiente tirada de ataque.' },
  slow: { name:'Ralentizar', desc:'Reduces la velocidad del objetivo en 10 pies.' },
  topple: { name:'Derribar', desc:'El objetivo hace salvación de CON o cae derribado.' },
  vex: { name:'Vejar', desc:'Ganas ventaja en tu siguiente ataque contra el mismo objetivo.' }
};

function nivelPorXP(xp){
  let nivel = 1;
  for (let i = XP_TABLE.length - 1; i >= 0; i--) {
    if (xp >= XP_TABLE[i]) { nivel = i + 1; break; }
  }
  return nivel;
}

function xpParaSiguiente(xp){
  const nv = nivelPorXP(xp);
  if (nv >= 20) return null;
  return XP_TABLE[nv];
}

function xpParaNivel(nv){
  return XP_TABLE[Math.min(nv - 1, 19)] || 0;
}

function obtenerMod(p, attr){
  const val = parseInt(p[attr]) || 10;
  return Math.floor((val - 10) / 2);
}

function obtenerProf(p){ return parseInt(p.prof) || 0; }

function calcularAtaqueArma(arma, p){
  const mod = arma.stat === 'finesse'
    ? Math.max(obtenerMod(p,'str'), obtenerMod(p,'dex'))
    : obtenerMod(p, arma.stat || 'str');
  const prof = arma.comp ? obtenerProf(p) : 0;
  const bonifManual = parseInt(String(arma.bonif).replace(/[^0-9-]/g,'')) || 0;
  return mod + prof + bonifManual;
}

function calcularDanoArma(arma, p){
  const mod = arma.stat === 'finesse'
    ? Math.max(obtenerMod(p,'str'), obtenerMod(p,'dex'))
    : obtenerMod(p, arma.stat || 'str');
  return mod;
}