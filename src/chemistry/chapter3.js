// Chemistry calculations only. Animation stages are explicitly not reaction time.
export const KW_25 = 1e-14;
export function nonNegative(value, name = 'value') {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and non-negative`);
  return value;
}
function positive(value, name) { nonNegative(value, name); if (value === 0) throw new RangeError(`${name} must be positive`); return value; }
export function reactionQuotient(reactants, products) {
  const multiply = terms => terms.reduce((p, term) => {
    if (['solid', 'pure-liquid'].includes(term.phase)) return p;
    const c = nonNegative(term.concentration, 'concentration');
    const n = positive(term.coefficient ?? 1, 'coefficient');
    return p * c ** n;
  }, 1);
  const denominator = multiply(reactants), numerator = multiply(products);
  return denominator === 0 ? (numerator === 0 ? null : Infinity) : numerator / denominator;
}
export const hiEquilibriumConstant = (h2, i2, hi) => reactionQuotient([{concentration:h2}, {concentration:i2}], [{concentration:hi, coefficient:2}]);
export const nitrogenKp = (n2, o2, no2) => reactionQuotient([{concentration:n2}, {concentration:o2, coefficient:2}], [{concentration:no2, coefficient:2}]);
export function partialPressureTotal(pressures) { return pressures.reduce((s, p) => s + nonNegative(p, 'pressure'), 0); }
export function weakIonization(concentration, constant) {
  const C = nonNegative(concentration, 'concentration'), K = nonNegative(constant, 'constant');
  if (!C || !K) return {concentration:C, constant:K, ion:0, alpha:0, remaining:C, approximateIon:0, approximateAlpha:0, smallFraction:true, waterNeglected:true};
  // Two dimensionless forms avoid cancellation and overflow for finite inputs.
  const ratio = K >= C ? C / K : K / C;
  const alpha = K >= C ? 2 / (1 + Math.sqrt(1 + 4 * ratio)) : 2 * Math.sqrt(ratio) / (Math.sqrt(ratio + 4) + Math.sqrt(ratio));
  const ion = C * alpha, approximateIon = Math.sqrt(K) * Math.sqrt(C);
  return {concentration:C, constant:K, ion, alpha, remaining:Math.max(0,C-ion), approximateIon, approximateAlpha:Math.sqrt(K/C), smallFraction:alpha < .05, waterNeglected:true};
}
export function constantFromIonization(C, alpha) {
  nonNegative(C, 'concentration'); nonNegative(alpha, 'alpha');
  if (alpha >= 1) return alpha === 1 && C > 0 ? Infinity : (()=>{throw new RangeError('alpha must not exceed one');})();
  return C * alpha * alpha / (1 - alpha);
}
export function acidBaseStateFromHydrogen(hydrogen, kw = KW_25) {
  positive(hydrogen, 'hydrogen'); positive(kw, 'kw');
  const hydroxide = kw / hydrogen, pH = -Math.log10(hydrogen), pOH = -Math.log10(hydroxide);
  return {hydrogen, hydroxide, pH, pOH, medium:Math.abs(hydrogen-hydroxide) < Math.max(hydrogen,hydroxide)*1e-10 ? 'متعادل' : hydrogen > hydroxide ? 'حمضي' : 'قاعدي'};
}
export const acidBaseStateFromPH = (pH, kw = KW_25) => { if(!Number.isFinite(pH)) throw new RangeError('pH must be finite'); return acidBaseStateFromHydrogen(10 ** -pH, kw); };
export const acidBaseStateFromHydroxide = (oh, kw = KW_25) => acidBaseStateFromHydrogen(positive(kw,'kw')/positive(oh,'hydroxide'),kw);
export function solubilityProduct(solubility, coefficients) {
  nonNegative(solubility, 'solubility');
  if (!coefficients.length) throw new RangeError('at least one ion is required');
  return coefficients.reduce((p, n) => p * (positive(n,'coefficient') * solubility) ** n, 1);
}
export function molarSolubility(ksp, coefficients) {
  nonNegative(ksp,'Ksp');
  if (!coefficients.length) throw new RangeError('at least one ion is required');
  const factor = coefficients.reduce((p,n)=>p*positive(n,'coefficient')**n,1);
  return (ksp/factor) ** (1/coefficients.reduce((s,n)=>s+n,0));
}
export function dissolutionState(addedMoles, volumeLitres, ksp, coefficients) {
  nonNegative(addedMoles,'added moles'); positive(volumeLitres,'volume');
  const saturation = molarSolubility(ksp, coefficients), dissolvedMoles = Math.min(addedMoles, saturation*volumeLitres);
  const dissolved = dissolvedMoles / volumeLitres;
  return {saturation, dissolvedMoles, dissolved, solidMoles:Math.max(0,addedMoles-dissolvedMoles), ions:coefficients.map(n=>n*dissolved), saturated:addedMoles >= saturation*volumeLitres};
}
export function equilibriumShift(change, {exothermic=true, reactantGasMoles=4, productGasMoles=2} = {}) {
  if (['add-reactant','remove-product'].includes(change)) return 'forward';
  if (['remove-reactant','add-product'].includes(change)) return 'reverse';
  if (change==='heat') return exothermic?'reverse':'forward';
  if (change==='cool') return exothermic?'forward':'reverse';
  if (change==='compress') return reactantGasMoles===productGasMoles?'none':reactantGasMoles>productGasMoles?'forward':'reverse';
  if (change==='expand') return reactantGasMoles===productGasMoles?'none':reactantGasMoles>productGasMoles?'reverse':'forward';
  return 'none';
}
export function symbolicComposition(stage, equilibriumFraction=.6, complete=false) {
  nonNegative(stage,'stage'); if(equilibriumFraction<0||equilibriumFraction>1) throw new RangeError('fraction out of range');
  const progress=Math.min(1,stage), product=(complete?1:equilibriumFraction)*(1-(1-progress)**3);
  return {reactant:1-product,product,atEquilibrium:progress===1&&!complete};
}
