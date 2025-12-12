document.getElementById('calculate-btn').addEventListener('click', function() {
    const btn = this;
    btn.innerHTML = "Calcul en cours...";
    btn.style.opacity = "0.7";

    setTimeout(() => {
        performCalculations();
        btn.innerHTML = '<span>Calculer les Modèles</span><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
        btn.style.opacity = "1";
    }, 400);
});

function performCalculations() {
    // 1. Inputs
    let T = parseFloat(document.getElementById('temp').value);
    let Rs = parseFloat(document.getElementById('rs').value);
    const API = parseFloat(document.getElementById('api').value);
    const yg = parseFloat(document.getElementById('yg').value);
    
    const tempUnit = document.getElementById('temp-unit').value;
    const rsUnit = document.getElementById('rs-unit').value;
    const outputUnit = document.getElementById('pb-output-unit').value;

    // 2. Normalization to Field Units
    let Tf = (tempUnit === 'C') ? (T * 9/5) + 32 : T;
    let Rsf = (rsUnit === 'm3/m3') ? Rs * 5.615 : Rs;

    // 3. Mathematical Models (Exact from Image)
    // Standing 
    const a = 0.00091 * (Tf - 460) - 0.0125 * API;
    const pbStanding = 18.2 * (Math.pow((Rsf / yg), 0.83) * Math.pow(10, a) - 1.4);

    // Glaso 
    const A_glaso = Math.pow(Rsf / yg, 0.816) * (Math.pow(Tf, 0.172) / Math.pow(API, 0.989));
    const logA = Math.log10(A_glaso);
    const logPb = 1.7669 + 1.7447 * logA - 0.30218 * Math.pow(logA, 2);
    const pbGlaso = Math.pow(10, logPb);

    // El Marhoun
    const yo = 141.5 / (API + 131.5);
    const pbMarhoun = 0.00538088 * Math.pow(Rsf, 0.715082) * Math.pow(yg, -1.87784) * Math.pow(yo, 3.1437) * Math.pow(Tf + 460, 1.32657);

    // Petrosky-Farshad
    const x_pf = 7.916e-4 * Math.pow(API, 1.5410) - 4.561e-5 * Math.pow(Tf, 1.3911);
    const pbPetrosky = ((112.727 * Math.pow(Rsf, 0.577421)) / (Math.pow(yg, 0.8439) * Math.pow(10, x_pf))) - 1391.051;

    // 4. Output Conversion
    const convert = (val) => {
        if (outputUnit === 'bar') return val * 0.0689476;
        if (outputUnit === 'atm') return val * 0.068046;
        return val;
    };

    // 5. Animated Update
    updateValueAnimated('res-standing', convert(pbStanding));
    updateValueAnimated('res-glaso', convert(pbGlaso));
    updateValueAnimated('res-marhoun', convert(pbMarhoun));
    updateValueAnimated('res-petrosky', convert(pbPetrosky));

    document.querySelectorAll('.unit-label').forEach(el => el.innerText = outputUnit);
}

// Fonction pour animer les chiffres
function updateValueAnimated(id, targetValue) {
    const el = document.getElementById(id);
    const duration = 1000;
    const startValue = 0;
    let startTime = null;

    function animation(currentTime) {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const current = progress * targetValue;
        el.innerText = current.toFixed(current > 100 ? 1 : 2);
        if (progress < 1) requestAnimationFrame(animation);
    }
    requestAnimationFrame(animation);
}