// What the Reference desk holds: formula sheets, timelines, verbs and the periodic table. Shared by both versions of Cairn.
// Element names, weights and groups are from PubChem (US National Library of Medicine), which is free to use.
const EL = 'H,Hydrogen,1.008,n,G,2.2 He,Helium,4.003,g,G, Li,Lithium,6.94,a,S,0.98 Be,Beryllium,9.012,e,S,1.57 B,Boron,10.81,m,S,2.04 C,Carbon,12.011,n,S,2.55 N,Nitrogen,14.007,n,G,3.04 O,Oxygen,15.999,n,G,3.44 F,Fluorine,18.998,h,G,3.98 Ne,Neon,20.18,g,G, Na,Sodium,22.99,a,S,0.93 Mg,Magnesium,24.305,e,S,1.31 Al,Aluminum,26.982,p,S,1.61 Si,Silicon,28.085,m,S,1.9 P,Phosphorus,30.974,n,S,2.19 S,Sulfur,32.07,n,S,2.58 Cl,Chlorine,35.45,h,G,3.16 Ar,Argon,39.9,g,G, K,Potassium,39.098,a,S,0.82 Ca,Calcium,40.08,e,S,1 Sc,Scandium,44.956,t,S,1.36 Ti,Titanium,47.867,t,S,1.54 V,Vanadium,50.941,t,S,1.63 Cr,Chromium,51.996,t,S,1.66 Mn,Manganese,54.938,t,S,1.55 Fe,Iron,55.84,t,S,1.83 Co,Cobalt,58.933,t,S,1.88 Ni,Nickel,58.693,t,S,1.91 Cu,Copper,63.55,t,S,1.9 Zn,Zinc,65.4,t,S,1.65 Ga,Gallium,69.723,p,S,1.81 Ge,Germanium,72.63,m,S,2.01 As,Arsenic,74.922,m,S,2.18 Se,Selenium,78.97,n,S,2.55 Br,Bromine,79.9,h,L,2.96 Kr,Krypton,83.8,g,G,3 Rb,Rubidium,85.468,a,S,0.82 Sr,Strontium,87.62,e,S,0.95 Y,Yttrium,88.906,t,S,1.22 Zr,Zirconium,91.22,t,S,1.33 Nb,Niobium,92.906,t,S,1.6 Mo,Molybdenum,95.95,t,S,2.16 Tc,Technetium,96.906,t,S,1.9 Ru,Ruthenium,101.1,t,S,2.2 Rh,Rhodium,102.906,t,S,2.28 Pd,Palladium,106.42,t,S,2.2 Ag,Silver,107.868,t,S,1.93 Cd,Cadmium,112.41,t,S,1.69 In,Indium,114.818,p,S,1.78 Sn,Tin,118.71,p,S,1.96 Sb,Antimony,121.76,m,S,2.05 Te,Tellurium,127.6,m,S,2.1 I,Iodine,126.904,h,S,2.66 Xe,Xenon,131.29,g,G,2.6 Cs,Cesium,132.905,a,S,0.79 Ba,Barium,137.33,e,S,0.89 La,Lanthanum,138.905,l,S,1.1 Ce,Cerium,140.116,l,S,1.12 Pr,Praseodymium,140.908,l,S,1.13 Nd,Neodymium,144.24,l,S,1.14 Pm,Promethium,144.913,l,S, Sm,Samarium,150.4,l,S,1.17 Eu,Europium,151.964,l,S, Gd,Gadolinium,157.25,l,S,1.2 Tb,Terbium,158.925,l,S, Dy,Dysprosium,162.5,l,S,1.22 Ho,Holmium,164.93,l,S,1.23 Er,Erbium,167.26,l,S,1.24 Tm,Thulium,168.934,l,S,1.25 Yb,Ytterbium,173.05,l,S, Lu,Lutetium,174.967,l,S,1.27 Hf,Hafnium,178.49,t,S,1.3 Ta,Tantalum,180.948,t,S,1.5 W,Tungsten,183.84,t,S,2.36 Re,Rhenium,186.207,t,S,1.9 Os,Osmium,190.2,t,S,2.2 Ir,Iridium,192.22,t,S,2.2 Pt,Platinum,195.08,t,S,2.28 Au,Gold,196.967,t,S,2.54 Hg,Mercury,200.59,t,L,2 Tl,Thallium,204.383,p,S,1.62 Pb,Lead,207,p,S,2.33 Bi,Bismuth,208.98,p,S,2.02 Po,Polonium,208.982,m,S,2 At,Astatine,209.987,h,S,2.2 Rn,Radon,222.018,g,G, Fr,Francium,223.02,a,S,0.7 Ra,Radium,226.025,e,S,0.9 Ac,Actinium,227.028,c,S,1.1 Th,Thorium,232.038,c,S,1.3 Pa,Protactinium,231.036,c,S,1.5 U,Uranium,238.029,c,S,1.38 Np,Neptunium,237.048,c,S,1.36 Pu,Plutonium,244.064,c,S,1.28 Am,Americium,243.061,c,S,1.3 Cm,Curium,247.07,c,S,1.3 Bk,Berkelium,247.07,c,S,1.3 Cf,Californium,251.08,c,S,1.3 Es,Einsteinium,252.083,c,S,1.3 Fm,Fermium,257.095,c,S,1.3 Md,Mendelevium,258.098,c,S,1.3 No,Nobelium,259.101,c,S,1.3 Lr,Lawrencium,266.12,c,S,1.3 Rf,Rutherfordium,267.122,t,S, Db,Dubnium,268.126,t,S, Sg,Seaborgium,269.128,t,S, Bh,Bohrium,270.133,t,S, Hs,Hassium,271.137,t,S, Mt,Meitnerium,278.157,t,S, Ds,Darmstadtium,282.166,t,S, Rg,Roentgenium,282.17,t,S, Cn,Copernicium,286.179,t,S, Nh,Nihonium,286.183,p,S, Fl,Flerovium,291.195,p,S, Mc,Moscovium,286.19,p,S, Lv,Livermorium,293.205,p,S, Ts,Tennessine,294.211,h,S, Og,Oganesson,295.216,g,G,';
export const KINDS = { n: 'Nonmetal', g: 'Noble gas', a: 'Alkali metal', e: 'Alkaline earth metal', m: 'Metalloid', h: 'Halogen', p: 'Other metal', t: 'Transition metal', l: 'Lanthanide', c: 'Actinide' };
const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
export const ELEMENTS = EL.split(' ').map((x, i) => {
  const [sym, name, mass, kind, state, pull] = x.split(','), n = i + 1, row = NOBLE.findIndex((k) => n <= k), at = n - NOBLE[row - 1], left = NOBLE[row] - n;
  // Rows 6 and 7 are long: their f-block sits in two rows below the table.
  let r = row, c;
  if (row === 1) c = n === 1 ? 1 : 18; else if (row < 4) c = at <= 2 ? at : 18 - left; else if (row < 6) c = at; else if (at <= 2) c = at; else if (at <= 17) { r = row + 3; c = at; } else c = at - 14;
  return { n, sym, name, mass: Number(mass), kind, state: { S: 'Solid', L: 'Liquid', G: 'Gas' }[state] ?? state, pull, r, c };
});

// Each row is a name, what to remember (maths between dollar signs), and sometimes a short note.
export const SHEETS = [
  { id: 'algebra', title: 'Algebra formulas', about: 'Lines, exponents, quadratics and logs', color: '#d2521c', parts: [
    ['Lines', [['Slope', '$m=\\dfrac{y_2-y_1}{x_2-x_1}$'], ['Slope-intercept', '$y=mx+b$', 'b is where it crosses the y-axis'], ['Point-slope', '$y-y_1=m(x-x_1)$'], ['Parallel lines', '$m_1=m_2$'], ['Perpendicular lines', '$m_1 m_2=-1$'], ['Distance', '$d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$'], ['Midpoint', '$\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)$']]],
    ['Exponents and roots', [['Multiply', '$a^m a^n=a^{m+n}$'], ['Divide', '$\\dfrac{a^m}{a^n}=a^{m-n}$'], ['Power of a power', '$(a^m)^n=a^{mn}$'], ['Zero power', '$a^0=1$', 'when a is not 0'], ['Negative power', '$a^{-n}=\\dfrac{1}{a^n}$'], ['Fraction power', '$a^{m/n}=\\sqrt[n]{a^m}$']]],
    ['Quadratics', [['Quadratic formula', '$x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}$', 'for ax² + bx + c = 0'], ['Discriminant', '$b^2-4ac$', 'above 0: two real answers; 0: one; below 0: none'], ['Vertex', '$x=-\\dfrac{b}{2a}$'], ['Difference of squares', '$a^2-b^2=(a-b)(a+b)$'], ['Perfect square', '$(a+b)^2=a^2+2ab+b^2$'], ['Sum of cubes', '$a^3+b^3=(a+b)(a^2-ab+b^2)$']]],
    ['Growth, logs and sequences', [['Growth or decay', '$y=a(1+r)^t$', 'r is negative for decay'], ['Compound interest', '$A=P\\left(1+\\dfrac{r}{n}\\right)^{nt}$'], ['Logarithm', '$\\log_b x=y \\iff b^y=x$'], ['Log of a product', '$\\log(xy)=\\log x+\\log y$'], ['Log of a power', '$\\log(x^k)=k\\log x$'], ['Arithmetic sequence', '$a_n=a_1+(n-1)d$'], ['Geometric sequence', '$a_n=a_1 r^{n-1}$'], ['Geometric series', '$S_n=a_1\\dfrac{1-r^n}{1-r}$']]] ] },
  { id: 'geometry', title: 'Geometry formulas', about: 'Area, volume, triangles and circles', color: '#1a7fa8', parts: [
    ['Area', [['Triangle', '$A=\\tfrac12 bh$'], ['Parallelogram', '$A=bh$'], ['Trapezoid', '$A=\\tfrac12(b_1+b_2)h$'], ['Circle', '$A=\\pi r^2$'], ['Regular polygon', '$A=\\tfrac12 ap$', 'a is the apothem, p the perimeter']]],
    ['Circles', [['Circumference', '$C=2\\pi r$'], ['Arc length', '$s=\\dfrac{\\theta}{360}\\cdot 2\\pi r$', 'θ in degrees'], ['Sector area', '$A=\\dfrac{\\theta}{360}\\cdot\\pi r^2$'], ['Inscribed angle', 'half of its arc'], ['Equation', '$(x-h)^2+(y-k)^2=r^2$']]],
    ['Triangles', [['Pythagorean theorem', '$a^2+b^2=c^2$'], ['45-45-90', '$1:1:\\sqrt2$'], ['30-60-90', '$1:\\sqrt3:2$'], ['Angle sum', '$180^\\circ$'], ['Polygon angle sum', '$(n-2)\\cdot180^\\circ$']]],
    ['Volume', [['Prism or cylinder', '$V=Bh$', 'B is the area of the base'], ['Pyramid or cone', '$V=\\tfrac13 Bh$'], ['Sphere', '$V=\\tfrac43\\pi r^3$'], ['Surface of a sphere', '$S=4\\pi r^2$'], ['Surface of a cylinder', '$S=2\\pi r^2+2\\pi rh$']]] ] },
  { id: 'trig', title: 'Trigonometry', about: 'Ratios, exact values and identities', color: '#0f7d74', parts: [
    ['Right triangles', [['Sine', '$\\sin\\theta=\\dfrac{\\text{opposite}}{\\text{hypotenuse}}$'], ['Cosine', '$\\cos\\theta=\\dfrac{\\text{adjacent}}{\\text{hypotenuse}}$'], ['Tangent', '$\\tan\\theta=\\dfrac{\\text{opposite}}{\\text{adjacent}}$']]],
    ['Exact values', [['30°, or π/6', '$\\sin=\\tfrac12,\\ \\cos=\\tfrac{\\sqrt3}{2},\\ \\tan=\\tfrac{\\sqrt3}{3}$'], ['45°, or π/4', '$\\sin=\\tfrac{\\sqrt2}{2},\\ \\cos=\\tfrac{\\sqrt2}{2},\\ \\tan=1$'], ['60°, or π/3', '$\\sin=\\tfrac{\\sqrt3}{2},\\ \\cos=\\tfrac12,\\ \\tan=\\sqrt3$'], ['90°, or π/2', '$\\sin=1,\\ \\cos=0$', 'tan is undefined']]],
    ['Identities', [['Pythagorean', '$\\sin^2\\theta+\\cos^2\\theta=1$'], ['With tangent', '$1+\\tan^2\\theta=\\sec^2\\theta$'], ['Sine of a sum', '$\\sin(a+b)=\\sin a\\cos b+\\cos a\\sin b$'], ['Cosine of a sum', '$\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$'], ['Double angle', '$\\sin2\\theta=2\\sin\\theta\\cos\\theta$'], ['Double angle', '$\\cos2\\theta=\\cos^2\\theta-\\sin^2\\theta$']]],
    ['Any triangle', [['Law of sines', '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$'], ['Law of cosines', '$c^2=a^2+b^2-2ab\\cos C$'], ['Area', '$A=\\tfrac12 ab\\sin C$'], ['Degrees to radians', '$\\text{degrees}\\times\\dfrac{\\pi}{180}$']]] ] },
  { id: 'calculus', title: 'Calculus', about: 'Derivatives and integrals', color: '#a02c36', parts: [
    ['Derivative rules', [['Definition', "$f'(x)=\\lim\\limits_{h\\to0}\\dfrac{f(x+h)-f(x)}{h}$"], ['Power', '$\\dfrac{d}{dx}x^n=nx^{n-1}$'], ['Product', "$(fg)'=f'g+fg'$"], ['Quotient', "$\\left(\\dfrac fg\\right)'=\\dfrac{f'g-fg'}{g^2}$"], ['Chain', "$\\dfrac{d}{dx}f(g(x))=f'(g(x))\\,g'(x)$"]]],
    ['Common derivatives', [['Sine', '$\\dfrac{d}{dx}\\sin x=\\cos x$'], ['Cosine', '$\\dfrac{d}{dx}\\cos x=-\\sin x$'], ['Tangent', '$\\dfrac{d}{dx}\\tan x=\\sec^2 x$'], ['Exponential', '$\\dfrac{d}{dx}e^x=e^x$'], ['Natural log', '$\\dfrac{d}{dx}\\ln x=\\dfrac1x$'], ['Inverse tangent', '$\\dfrac{d}{dx}\\arctan x=\\dfrac{1}{1+x^2}$']]],
    ['Integrals', [['Power', '$\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C$', 'when n is not −1'], ['One over x', '$\\int\\dfrac1x\\,dx=\\ln|x|+C$'], ['Fundamental theorem', "$\\int_a^b f'(x)\\,dx=f(b)-f(a)$"], ['By parts', '$\\int u\\,dv=uv-\\int v\\,du$'], ['Average value', '$\\dfrac{1}{b-a}\\int_a^b f(x)\\,dx$'], ['Volume by disks', '$V=\\pi\\int_a^b r^2\\,dx$']]] ] },
  { id: 'stats', title: 'Statistics', about: 'Spread, probability and tests', color: '#2c7a4b', parts: [
    ['Describing data', [['Mean', '$\\bar x=\\dfrac{\\sum x}{n}$'], ['Sample standard deviation', '$s=\\sqrt{\\dfrac{\\sum(x-\\bar x)^2}{n-1}}$'], ['z-score', '$z=\\dfrac{x-\\mu}{\\sigma}$'], ['Outlier rule', 'more than 1.5 × IQR beyond a quartile'], ['68-95-99.7', 'the share within 1, 2 and 3 standard deviations in a normal distribution']]],
    ['Probability', [['Either', '$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$'], ['Given', '$P(A\\mid B)=\\dfrac{P(A\\cap B)}{P(B)}$'], ['Independent', '$P(A\\cap B)=P(A)P(B)$'], ['Permutations', '$\\dfrac{n!}{(n-k)!}$', 'order matters'], ['Combinations', '$\\dfrac{n!}{k!(n-k)!}$', 'order does not matter'], ['Binomial', '$\\binom nk p^k(1-p)^{n-k}$']]],
    ['Conclusions', [['Interval for a proportion', '$\\hat p\\pm z^*\\sqrt{\\dfrac{\\hat p(1-\\hat p)}{n}}$', 'z* is 1.96 for 95%'], ['Standard error of a mean', '$\\dfrac{s}{\\sqrt n}$'], ['Chi-square', '$\\chi^2=\\sum\\dfrac{(O-E)^2}{E}$']]] ] },
  { id: 'physics', title: 'Physics formulas', about: 'Motion, forces, energy, waves, circuits', color: '#1f4e8c', parts: [
    ['Motion', [['Speed', '$v=\\dfrac{\\Delta x}{\\Delta t}$', 'm/s'], ['Acceleration', '$a=\\dfrac{\\Delta v}{\\Delta t}$', 'm/s²'], ['Velocity', '$v=v_0+at$'], ['Position', '$x=x_0+v_0t+\\tfrac12at^2$'], ['Without time', '$v^2=v_0^2+2a\\Delta x$'], ['Free fall', '$g=9.8\\ \\text{m/s}^2$']]],
    ['Forces', [["Newton's second law", '$F=ma$', 'newtons'], ['Weight', '$W=mg$'], ['Friction', '$f=\\mu N$'], ['Circular motion', '$F=\\dfrac{mv^2}{r}$'], ['Gravity', '$F=G\\dfrac{m_1m_2}{r^2}$'], ['Spring', '$F=kx$'], ['Torque', '$\\tau=rF\\sin\\theta$']]],
    ['Energy and momentum', [['Work', '$W=Fd\\cos\\theta$', 'joules'], ['Kinetic energy', '$K=\\tfrac12mv^2$'], ['Height energy', '$U=mgh$'], ['Spring energy', '$U=\\tfrac12kx^2$'], ['Power', '$P=\\dfrac Wt$', 'watts'], ['Momentum', '$p=mv$'], ['Impulse', '$F\\Delta t=\\Delta p$']]],
    ['Waves and electricity', [['Wave speed', '$v=f\\lambda$'], ['Period', '$T=\\dfrac1f$'], ["Snell's law", '$n_1\\sin\\theta_1=n_2\\sin\\theta_2$'], ["Ohm's law", '$V=IR$'], ['Electric power', '$P=IV$'], ['In series', '$R=R_1+R_2$'], ['In parallel', '$\\dfrac1R=\\dfrac1{R_1}+\\dfrac1{R_2}$'], ["Coulomb's law", '$F=k\\dfrac{q_1q_2}{r^2}$']]] ] },
  { id: 'modern', title: 'Modern physics', about: 'Relativity, photons, the nucleus and particles', color: '#3a3690', parts: [
    ['Relativity', [['Speed of light', '$c=3.00\\times10^8\\ \\text{m/s}$'], ['Gamma factor', '$\\gamma=\\dfrac{1}{\\sqrt{1-v^2/c^2}}$', '1.25 at 60% of light speed'], ['Moving clocks run slow', '$t=\\gamma t_0$', 't₀ is the time on the moving clock'], ['Moving lengths shrink', '$L=\\dfrac{L_0}{\\gamma}$', 'only along the motion'], ['Rest energy', '$E=mc^2$']]],
    ['Quanta', [['Photon energy', '$E=hf=\\dfrac{hc}{\\lambda}$'], ['Handy form', '$E=\\dfrac{1240}{\\lambda}$', 'E in eV, wavelength in nm'], ['Photoelectric effect', '$K_{max}=hf-\\phi$', 'nothing comes out if hf is less than φ'], ['Matter wave', '$\\lambda=\\dfrac{h}{mv}$'], ['Uncertainty', '$\\Delta x\\,\\Delta p\\ge\\dfrac{h}{4\\pi}$'], ['Hydrogen levels', '$E_n=-\\dfrac{13.6}{n^2}$', 'in eV'], ["Planck's constant", '$h=6.63\\times10^{-34}\\ \\text{J·s}$']]],
    ['The nucleus', [['Alpha decay', 'loses 2 protons and 2 neutrons', 'stopped by paper'], ['Beta decay', 'a neutron turns into a proton', 'sends out an electron and an antineutrino'], ['Gamma decay', 'only energy leaves', 'needs thick lead or concrete'], ['Half-life', '$N=N_0\\left(\\tfrac12\\right)^{t/T}$', 'T is the half-life'], ['Fission', 'a heavy nucleus splits'], ['Fusion', 'light nuclei join']]],
    ['Particles', [['Proton', 'up, up, down', 'charge +1'], ['Neutron', 'up, down, down', 'charge 0'], ['Leptons', 'electron, muon, tau and three neutrinos'], ['Force carriers', 'photon, gluon, W and Z']]] ] },
  { id: 'chemistry', title: 'Chemistry sheet', about: 'Moles, gases, solutions, common ions', color: '#5a3f9e', parts: [
    ['Amounts', [['Moles from mass', '$n=\\dfrac{m}{M}$', 'M is the molar mass'], ["Avogadro's number", '$6.022\\times10^{23}$'], ['Molarity', '$M=\\dfrac{\\text{moles}}{\\text{liters}}$'], ['Dilution', '$M_1V_1=M_2V_2$'], ['Percent yield', '$\\dfrac{\\text{actual}}{\\text{theoretical}}\\times100$']]],
    ['Gases and heat', [['Ideal gas law', '$PV=nRT$', 'R = 0.0821 L·atm/(mol·K)'], ['Combined gas law', '$\\dfrac{P_1V_1}{T_1}=\\dfrac{P_2V_2}{T_2}$', 'T in kelvins'], ['Kelvin', '$K={}^\\circ C+273.15$'], ['Heat', '$q=mc\\Delta T$', 'c for water is 4.18 J/(g·°C)'], ['Density', '$d=\\dfrac mV$']]],
    ['Acids and bases', [['pH', '$\\text{pH}=-\\log[\\text{H}^+]$'], ['pOH', '$\\text{pH}+\\text{pOH}=14$', 'at 25 °C'], ['Water', '$[\\text{H}^+][\\text{OH}^-]=10^{-14}$']]],
    ['Common ions', [['Ammonium', '$\\text{NH}_4^+$'], ['Hydroxide', '$\\text{OH}^-$'], ['Nitrate', '$\\text{NO}_3^-$'], ['Sulfate', '$\\text{SO}_4^{2-}$'], ['Carbonate', '$\\text{CO}_3^{2-}$'], ['Phosphate', '$\\text{PO}_4^{3-}$'], ['Bicarbonate', '$\\text{HCO}_3^-$'], ['Acetate', '$\\text{C}_2\\text{H}_3\\text{O}_2^-$']]] ] },
  { id: 'biology', title: 'Biology sheet', about: 'Cells, energy, genetics and living things', color: '#0f6b5c', parts: [
    ['Energy for life', [['Photosynthesis', '$6\\text{CO}_2+6\\text{H}_2\\text{O}\\to\\text{C}_6\\text{H}_{12}\\text{O}_6+6\\text{O}_2$', 'needs light, in chloroplasts'], ['Cell respiration', '$\\text{C}_6\\text{H}_{12}\\text{O}_6+6\\text{O}_2\\to 6\\text{CO}_2+6\\text{H}_2\\text{O}$', 'releases energy to make ATP, mostly in mitochondria'], ['Energy between feeding levels', 'about 10% is passed on']]],
    ['Cell parts', [['Nucleus', 'holds the DNA'], ['Ribosome', 'builds proteins'], ['Mitochondrion', 'makes most of the ATP'], ['Chloroplast', 'captures light', 'plants and algae'], ['Cell membrane', 'controls what goes in and out'], ['Golgi body', 'sorts and ships proteins']]],
    ['DNA to protein', [['DNA pairs', 'A with T, and C with G'], ['RNA pairs', 'A with U, and C with G'], ['Transcription', 'DNA to mRNA', 'in the nucleus'], ['Translation', 'mRNA to protein', 'at a ribosome, three letters for each amino acid'], ['Start codon', 'AUG', 'methionine'], ['Stop codons', 'UAA, UAG, UGA']]],
    ['Genetics', [['Cross of Aa and Aa', '1 AA : 2 Aa : 1 aa', 'shows as 3 to 1 if A is dominant'], ['Mitosis', 'two cells alike', '46 chromosomes in each, in humans'], ['Meiosis', 'four different cells', '23 chromosomes in each, in humans'], ['Hardy–Weinberg', '$p^2+2pq+q^2=1$', 'with p + q = 1']]],
    ['Levels of grouping', [['Largest to smallest', 'domain, kingdom, phylum, class, order, family, genus, species'], ['Scientific name', '*Homo sapiens*', 'genus first, with a capital']]] ] },
  { id: 'government', title: 'US government', about: 'Branches, checks, amendments and court cases', color: '#2f4a7c', parts: [
    ['Three branches', [['Legislative', 'Congress makes laws', 'House: 435 members, 2-year terms. Senate: 100 members, 6-year terms.'], ['Executive', 'The president carries out laws', '4-year terms, at most two elections'], ['Judicial', 'Courts explain laws', 'Supreme Court: 9 justices, appointed for life']]],
    ['Checks', [['Veto', 'The president rejects a bill', 'two thirds of both houses can override it'], ['Judicial review', 'Courts can strike down a law', '*Marbury v. Madison*, 1803'], ['Impeachment', 'The House charges, the Senate tries', 'two thirds of the Senate must agree to remove'], ['Advice and consent', 'The Senate approves judges and treaties']]],
    ['The Bill of Rights', [['1st', 'religion, speech, press, assembly, petition'], ['2nd', 'bearing arms'], ['3rd', 'no soldiers housed in homes'], ['4th', 'no unreasonable searches'], ['5th', 'due process; no forced self-testimony; no second trial for the same crime'], ['6th', 'a speedy, public trial and a lawyer'], ['7th', 'juries in civil cases'], ['8th', 'no cruel or unusual punishment'], ['9th', 'people keep rights that are not listed'], ['10th', 'other powers stay with the states or the people']]],
    ['Later amendments', [['13th', 'ends slavery', '1865'], ['14th', 'citizenship, due process, equal protection', '1868'], ['15th', 'no denying the vote because of race', '1870'], ['19th', 'women can vote', '1920'], ['22nd', 'president: at most two elections', '1951'], ['26th', 'voting from age 18', '1971']]] ] },
  { id: 'money', title: 'Money math', about: 'Interest, loans, budgets and pay', color: '#2c7a4b', parts: [
    ['Growing and borrowing', [['Simple interest', '$I=Prt$', 'P is the amount, r the yearly rate, t the years'], ['Compound interest', '$A=P\\left(1+\\dfrac rn\\right)^{nt}$', 'n is how many times a year'], ['Rule of 72', '$\\text{years to double}\\approx\\dfrac{72}{\\text{rate in \\%}}$'], ['Loan payment', '$M=\\dfrac{Pi}{1-(1+i)^{-n}}$', 'i is the monthly rate, n the number of months']]],
    ['Everyday', [['Sales tax', '$\\text{total}=\\text{price}\\times(1+\\text{rate})$'], ['Discount', '$\\text{price}\\times(1-\\text{rate})$'], ['Tip of 20%', 'move the decimal one place left, then double it'], ['Unit price', '$\\dfrac{\\text{price}}{\\text{amount}}$', 'to compare two sizes']]],
    ['Pay and planning', [['Take-home pay', 'gross pay minus taxes and other deductions'], ['One budget rule', '50% needs, 30% wants, 20% saving', 'a starting point, not a law'], ['Emergency fund', 'three to six months of needs']]] ] },
  { id: 'logic', title: 'Logic and fallacies', about: 'If-then, truth tables and bad arguments', color: '#1f7a78', parts: [
    ['If P, then Q', [['P is true', 'so Q is true', 'safe'], ['Q is false', 'so P is false', 'safe, the contrapositive'], ['Q is true', 'nothing follows', 'Q may have another cause'], ['P is false', 'nothing follows', 'Q may still be true']]],
    ['When is it true?', [['P and Q', 'both are true'], ['P or Q', 'at least one is true'], ['P xor Q', 'exactly one is true'], ['Not (P and Q)', 'not P, or not Q'], ['Not (P or Q)', 'not P, and not Q'], ['Not all', 'at least one is not']]],
    ['Judge an argument', [['Valid', 'true premises would force the conclusion'], ['Sound', 'valid, and the premises are true'], ['Strong', 'the premises make it likely, not certain'], ['Counterexample', 'one case that breaks the rule']]],
    ['Common fallacies', [['Ad hominem', 'attacks the person'], ['Straw man', 'answers a sillier view than the real one'], ['False dilemma', 'offers two choices when there are more'], ['Slippery slope', 'one step must lead to disaster'], ['After, so because', 'takes order in time for a cause'], ['Begging the question', 'hides the conclusion in the premises'], ['Appeal to popularity', 'many believe it, so it is true']]] ] },
  { id: 'essay', title: 'Essay builder', about: 'Outline, thesis patterns and linking words', color: '#7a3f8f', parts: [
    ['The shape', [['Opening', 'the topic, why it matters, then your thesis'], ['Each body paragraph', 'claim, evidence, explain, link back'], ['Other side', 'state it fairly, then answer it'], ['Ending', 'what your points add up to', 'not a copy of the opening']]],
    ['Thesis patterns', [['Argument', 'Although [other view], [your claim] because [reason 1] and [reason 2].'], ['Analysis', 'By [what the writer does], [the author] shows that [idea].'], ['Comparison', 'While both [A] and [B] [likeness], [A] [difference], which shows [point].']]],
    ['Linking words', [['Add', 'also, in addition, besides'], ['Contrast', 'however, yet, on the other hand'], ['Cause', 'because, since, as a result'], ['Example', 'for example, for instance, such as'], ['Order', 'first, next, finally'], ['Sum up', 'in short, overall']]],
    ['Quoting', [['Lead in', 'Lee argues that “rivers shape cities” (12).', 'MLA style'], ['Then explain', 'say what the words show, in your own words'], ['Cut words', 'use … where you left words out'], ['Change a word', 'put the change in [square brackets]']]] ] },
  { id: 'grammar', title: 'Grammar and punctuation', about: 'Quick rules with examples', color: '#33608a', parts: [
    ['Commas', [['Before and, but, so', 'I was tired, but I finished.', 'only when both halves are full sentences'], ['After an opening', 'After lunch, we walked home.'], ['Around extra details', 'My brother, who is ten, plays chess.'], ['In a list', 'bread, milk and eggs', 'some teachers want one more comma before “and”']]],
    ['Other marks', [['Semicolon', 'It rained all day; the game was called off.', 'joins two full sentences'], ['Colon', 'Bring three things: water, food and a map.', 'after a full sentence'], ['Apostrophe: one owner', "the dog's bowl"], ['Apostrophe: many owners', "the dogs' bowls"], ['Dash', 'She had one goal—to win.']]],
    ['Easily confused', [["its, it's", "It's cold. The cat licked its paw.", "it's = it is"], ["their, there, they're", "They're over there with their dog."], ["your, you're", "You're late. Is this your bag?"], ['affect, effect', 'Rain affects the game. It has an effect.', 'usually: affect is a verb, effect is a noun'], ['than, then', 'Taller than me. Then he left.'], ['who, whom', 'Who called? Whom did you call?', 'whom fits where “him” fits']]] ] },
  { id: 'python', title: 'Python cheat sheet', about: 'The lines you use most', color: '#6a6f1c', code: true, parts: [
    ['Basics', [['Print', 'print("Hello", name)'], ['Ask', 'age = int(input("Age? "))'], ['Put values in text', 'f"{name} is {age}"'], ['Whole division, remainder', '7 // 2   # 3\n7 % 2    # 1'], ['Power', '2 ** 5   # 32']]],
    ['Choices and loops', [['If', 'if x > 10:\n    print("big")\nelif x == 10:\n    print("ten")\nelse:\n    print("small")'], ['For', 'for i in range(5):\n    print(i)   # 0 to 4'], ['While', 'while n > 0:\n    n -= 1'], ['Stop or skip', 'break      # leave the loop\ncontinue   # next turn']]],
    ['Lists and dictionaries', [['List', 'a = [3, 1, 2]\na.append(5)\na[0]    # 3\na[-1]   # 5\nlen(a)  # 4'], ['Slice', 'a[1:3]  # items 1 and 2'], ['Sort', 'sorted(a)'], ['Dictionary', 'd = {"red": 1}\nd["blue"] = 2\nd.get("pink", 0)'], ['Go through both', 'for key, value in d.items():\n    print(key, value)']]],
    ['Functions and errors', [['Function', 'def add(a, b=1):\n    return a + b'], ['Handle an error', 'try:\n    n = int(text)\nexcept ValueError:\n    n = 0'], ['Module', 'import random\nrandom.randint(1, 6)']]] ] },
  { id: 'java', title: 'Java cheat sheet', about: 'Syntax for a first course', color: '#a8481f', code: true, parts: [
    ['Basics', [['Program', 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hi");\n  }\n}'], ['Variables', 'int n = 5;\ndouble d = 2.5;\nboolean ok = true;\nString s = "text";'], ['Real division', '(double) 7 / 2   // 3.5'], ['Strings', 's.length()\ns.substring(0, 2)\ns.indexOf("x")\ns.equals(other)']]],
    ['Choices and loops', [['If', 'if (n > 0 && ok) {\n  n--;\n} else {\n  n = 0;\n}'], ['For', 'for (int i = 0; i < 5; i++) {\n  System.out.println(i);\n}'], ['For each', 'for (int x : numbers) {\n  sum += x;\n}'], ['While', 'while (n > 0) {\n  n /= 2;\n}']]],
    ['Data and classes', [['Array', 'int[] a = {3, 1, 2};\na.length   // 3'], ['ArrayList', 'ArrayList<String> list = new ArrayList<>();\nlist.add("a");\nlist.get(0);\nlist.size();'], ['Class', 'public class Dog {\n  private String name;\n  public Dog(String name) {\n    this.name = name;\n  }\n  public String getName() {\n    return name;\n  }\n}'], ['Random 1 to 6', '(int) (Math.random() * 6) + 1']]] ] },
  { id: 'html', title: 'HTML and CSS cheat sheet', about: 'Tags and styles for a first page', color: '#8c3f8f', code: true, parts: [
    ['HTML', [['Page', '<!DOCTYPE html>\n<html lang="en">\n<head><title>My page</title></head>\n<body>…</body>\n</html>'], ['Text', '<h1>Title</h1>\n<p>Some <strong>text</strong>.</p>'], ['Link', '<a href="about.html">About me</a>'], ['Picture', '<img src="cat.jpg" alt="A sleeping cat">'], ['List', '<ul>\n  <li>One</li>\n</ul>'], ['Input', '<label>Name <input type="text"></label>']]],
    ['CSS', [['Rule', 'p { color: navy; font-size: 18px; }'], ['Class', '.card { padding: 16px; }'], ['Row of items', '.row { display: flex; gap: 12px; }'], ['Center a box', '.page { max-width: 700px; margin: 0 auto; }'], ['Small screens', '@media (max-width: 600px) {\n  .row { flex-direction: column; }\n}']]] ] },
];

export const TIMELINES = [
  { id: 'us', title: 'United States', rows: [[1607, 'Jamestown is founded'], [1776, 'Declaration of Independence'], [1787, 'The Constitution is written'], [1791, 'The Bill of Rights is ratified'], [1803, 'Louisiana Purchase'], [1820, 'Missouri Compromise'], [1838, 'Cherokee removal on the Trail of Tears'], [1846, 'War with Mexico begins'], [1861, 'The Civil War begins'], [1863, 'Emancipation Proclamation; Battle of Gettysburg'], [1865, 'The war ends; the 13th Amendment abolishes slavery'], [1868, '14th Amendment: citizenship and equal protection'], [1877, 'Reconstruction ends'], [1896, 'Plessy v. Ferguson allows segregation'], [1917, 'The US enters the First World War'], [1920, '19th Amendment: votes for women'], [1929, 'Stock market crash'], [1933, 'The New Deal begins'], [1941, 'Pearl Harbor; the US enters the Second World War'], [1945, 'Atomic bombs; the war ends'], [1954, 'Brown v. Board of Education'], [1962, 'Cuban Missile Crisis'], [1964, 'Civil Rights Act'], [1965, 'Voting Rights Act'], [1969, 'People land on the Moon'], [1974, 'Nixon resigns'], [1991, 'The Soviet Union ends, and with it the Cold War'], [2001, 'The September 11 attacks'], [2008, 'Financial crisis; Barack Obama is elected']] },
  { id: 'world', title: 'World', rows: [[-10000, 'Farming begins, about this time'], [-3300, 'Writing appears in Sumer, about this time'], [-776, 'First recorded Olympic Games'], [-221, 'Qin Shi Huang unites China'], [-44, 'Julius Caesar is killed'], [476, 'The western Roman Empire falls'], [622, 'Muhammad goes to Medina; the Islamic calendar begins'], [1066, 'Normans conquer England'], [1206, 'Chinggis Khan unites the Mongols'], [1215, 'Magna Carta'], [1324, 'Mansa Musa sets out for Mecca'], [1347, 'The Black Death reaches Europe'], [1453, 'The Ottomans take Constantinople'], [1492, 'Columbus reaches the Americas'], [1517, 'Luther’s 95 Theses'], [1521, 'The Aztec capital falls to Spain'], [1688, 'England’s Glorious Revolution begins'], [1789, 'The French Revolution begins'], [1804, 'Haiti becomes independent'], [1815, 'Napoleon loses at Waterloo'], [1848, 'Revolutions across Europe'], [1868, 'Meiji Restoration in Japan'], [1884, 'The Berlin Conference on Africa begins'], [1914, 'The First World War begins'], [1917, 'The Russian Revolution'], [1939, 'The Second World War begins'], [1945, 'The war ends; the United Nations is founded'], [1947, 'India and Pakistan become independent'], [1949, 'The People’s Republic of China is declared'], [1960, 'Seventeen African nations become independent'], [1989, 'The Berlin Wall opens'], [1994, 'Nelson Mandela becomes president of South Africa']] },
  { id: 'asia', title: 'Asia', rows: [[-2600, 'Planned cities stand in the Indus Valley, about this time'], [-261, 'Ashoka turns from war after Kalinga, about this time'], [-138, 'Zhang Qian goes west along the future Silk Roads'], [618, 'The Tang dynasty begins'], [938, 'Vietnam wins its freedom on the Bach Dang River'], [1192, 'A shogun takes power in Japan'], [1279, 'Kublai Khan completes the conquest of China'], [1405, 'Zheng He sets out on his first voyage'], [1526, 'Babur founds the Mughal empire'], [1603, 'Tokugawa Ieyasu becomes shogun'], [1644, 'The Manchu take Beijing and the Qing rule China'], [1757, 'Battle of Plassey: a trading company gains power in India'], [1839, 'The first Opium War begins'], [1868, 'Meiji Restoration in Japan'], [1911, 'A revolution ends the rule of emperors in China'], [1947, 'India and Pakistan become independent'], [1949, 'Mao Zedong declares the People’s Republic of China'], [1950, 'The Korean War begins'], [1975, 'The Vietnam War ends'], [1978, 'China opens its economy']] },
  { id: 'africa', title: 'Africa', rows: [[-2560, 'The Great Pyramid is built, about this time'], [-747, 'Piye of Kush leads his army into Egypt, about this time'], [330, 'King Ezana makes Aksum Christian, about this time'], [1235, 'Sundiata founds the empire of Mali, about this time'], [1324, 'Mansa Musa sets out for Mecca'], [1464, 'Sunni Ali begins to build the Songhai empire, about this time'], [1498, 'Vasco da Gama reaches the ports of East Africa'], [1591, 'A Moroccan army with guns breaks Songhai'], [1807, 'Britain bans its slave trade'], [1884, 'Europeans meet in Berlin to divide Africa'], [1896, 'Ethiopia beats Italy at Adwa'], [1957, 'Ghana becomes independent'], [1960, 'Seventeen African countries become independent'], [1962, 'Algeria wins its freedom from France'], [1994, 'Nelson Mandela is elected; genocide in Rwanda'], [2002, 'The African Union begins its work'], [2011, 'South Sudan becomes a country']] },
  { id: 'science', title: 'Science', rows: [[1543, 'Copernicus puts the Sun at the center'], [1610, 'Galileo sees moons around Jupiter'], [1665, 'Robert Hooke names the cell'], [1687, 'Newton’s laws of motion and gravity'], [1796, 'Jenner’s smallpox vaccine'], [1859, 'Darwin’s On the Origin of Species'], [1866, 'Mendel’s work on pea plants is printed'], [1869, 'Mendeleev’s periodic table'], [1895, 'Röntgen discovers X-rays'], [1897, 'J. J. Thomson discovers the electron'], [1905, 'Einstein’s special relativity'], [1911, 'Rutherford describes the nucleus'], [1912, 'Wegener proposes continental drift'], [1928, 'Fleming discovers penicillin'], [1929, 'Hubble shows that galaxies are moving apart'], [1953, 'The double helix of DNA is described'], [1957, 'Sputnik, the first satellite'], [1969, 'People land on the Moon'], [1983, 'The internet switches to its modern protocol'], [1990, 'The Hubble Space Telescope is launched'], [1996, 'Dolly the sheep is cloned'], [2003, 'The human genome is mapped, except for some gaps'], [2012, 'The Higgs boson is found; CRISPR gene editing is described'], [2015, 'Gravitational waves are detected']] },
];

export const PEOPLE = ['yo', 'tú', 'él, ella, usted', 'nosotros', 'vosotros', 'ellos, ustedes'];
// Present, then preterite. A verb with only a meaning is regular.
export const VERBS = {
  hablar: ['to speak'], comer: ['to eat'], vivir: ['to live'], estudiar: ['to study'], trabajar: ['to work'], escribir: ['to write'], beber: ['to drink'], comprar: ['to buy'],
  ser: ['to be (what something is)', 'soy eres es somos sois son', 'fui fuiste fue fuimos fuisteis fueron'],
  estar: ['to be (where or how)', 'estoy estás está estamos estáis están', 'estuve estuviste estuvo estuvimos estuvisteis estuvieron'],
  ir: ['to go', 'voy vas va vamos vais van', 'fui fuiste fue fuimos fuisteis fueron'],
  tener: ['to have', 'tengo tienes tiene tenemos tenéis tienen', 'tuve tuviste tuvo tuvimos tuvisteis tuvieron'],
  hacer: ['to do, to make', 'hago haces hace hacemos hacéis hacen', 'hice hiciste hizo hicimos hicisteis hicieron'],
  poder: ['to be able to', 'puedo puedes puede podemos podéis pueden', 'pude pudiste pudo pudimos pudisteis pudieron'],
  querer: ['to want', 'quiero quieres quiere queremos queréis quieren', 'quise quisiste quiso quisimos quisisteis quisieron'],
  decir: ['to say', 'digo dices dice decimos decís dicen', 'dije dijiste dijo dijimos dijisteis dijeron'],
  venir: ['to come', 'vengo vienes viene venimos venís vienen', 'vine viniste vino vinimos vinisteis vinieron'],
  poner: ['to put', 'pongo pones pone ponemos ponéis ponen', 'puse pusiste puso pusimos pusisteis pusieron'],
  saber: ['to know (a fact)', 'sé sabes sabe sabemos sabéis saben', 'supe supiste supo supimos supisteis supieron'],
  dar: ['to give', 'doy das da damos dais dan', 'di diste dio dimos disteis dieron'],
  ver: ['to see', 'veo ves ve vemos veis ven', 'vi viste vio vimos visteis vieron'],
  gustar: ['to please; “me gusta” means I like', '— — gusta — — gustan', '— — gustó — — gustaron'],
};
const ENDS = { ar: ['o as a amos áis an', 'é aste ó amos asteis aron'], er: ['o es e emos éis en', 'í iste ió imos isteis ieron'], ir: ['o es e imos ís en', 'í iste ió imos isteis ieron'] };
export function conjugate(verb) {
  const v = VERBS[verb]; if (v?.[1]) return { now: v[1].split(' '), then: v[2].split(' '), regular: false };
  const stem = verb.slice(0, -2), [a, b] = ENDS[verb.slice(-2)];
  return { now: a.split(' ').map((e) => stem + e), then: b.split(' ').map((e) => stem + e), regular: true };
}

// Every unit is worth so many of the first one in its list.
export const UNITS = {
  Length: { meters: 1, kilometers: 1000, centimeters: 0.01, millimeters: 0.001, miles: 1609.344, yards: 0.9144, feet: 0.3048, inches: 0.0254 },
  Mass: { grams: 1, kilograms: 1000, milligrams: 0.001, pounds: 453.59237, ounces: 28.349523125 },
  Volume: { liters: 1, milliliters: 0.001, 'cubic meters': 1000, 'US gallons': 3.785411784, 'US quarts': 0.946352946, 'US cups': 0.2365882365, 'fluid ounces': 0.0295735295625 },
  Speed: { 'meters per second': 1, 'kilometers per hour': 1 / 3.6, 'miles per hour': 0.44704, 'feet per second': 0.3048 },
  Energy: { joules: 1, kilojoules: 1000, calories: 4.184, 'food Calories': 4184, 'kilowatt-hours': 3.6e6 },
  Pressure: { pascals: 1, kilopascals: 1000, atmospheres: 101325, 'mm of mercury': 133.322387415, 'pounds per square inch': 6894.757293168 },
  Time: { seconds: 1, minutes: 60, hours: 3600, days: 86400, weeks: 604800, years: 31557600 },
  Temperature: null,
};
export function convert(kind, n, from, to) {
  if (kind !== 'Temperature') return (n * UNITS[kind][from]) / UNITS[kind][to];
  const c = from === 'Celsius' ? n : from === 'Fahrenheit' ? ((n - 32) * 5) / 9 : n - 273.15;
  return to === 'Celsius' ? c : to === 'Fahrenheit' ? (c * 9) / 5 + 32 : c + 273.15;
}

// Reads a formula in x, such as 2x^2 - 3sin(x), and returns a function. Throws with a plain message if it cannot.
const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp };
export function formula(text) {
  const src = text.toLowerCase().replace(/^\s*(y|f\(x\))\s*=/, '').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3');
  const t = src.match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*/^()|]|\S/g) ?? []; let i = 0;
  // Letters that run together, such as "xsin" or "pix", are split into the names that are known.
  for (let k = 0; k < t.length; k++) if (/^[a-z]{2,}$/.test(t[k]) && !FUNCS[t[k]] && t[k] !== 'pi') { const m = /^(asin|acos|atan|sqrt|sin|cos|tan|abs|exp|log|ln|pi|x|e)(.+)$/.exec(t[k]); if (m) t.splice(k, 1, m[1], m[2]); }
  const sum = () => { let a = product(); while (t[i] === '+' || t[i] === '-') { const op = t[i++], l = a, r = product(); a = op === '+' ? (x) => l(x) + r(x) : (x) => l(x) - r(x); } return a; };
  const starts = () => t[i] !== undefined && (/^[\d.a-z]/.test(t[i]) || t[i] === '(');
  const product = () => { let a = minus(); for (;;) { const l = a; if (t[i] === '*') { i++; const r = minus(); a = (x) => l(x) * r(x); } else if (t[i] === '/') { i++; const r = minus(); a = (x) => l(x) / r(x); } else if (starts()) { const r = power(); a = (x) => l(x) * r(x); } else return a; } };
  const minus = () => { if (t[i] === '-') { i++; const r = minus(); return (x) => -r(x); } if (t[i] === '+') { i++; return minus(); } return power(); };
  const power = () => { const b = one(); if (t[i] !== '^') return b; i++; const e = minus(); return (x) => b(x) ** e(x); };
  const one = () => {
    const k = t[i++];
    if (k === undefined) throw new Error('The formula stops too early.');
    if (/^[\d.]/.test(k)) { const n = Number(k); return () => n; }
    if (k === 'x') return (x) => x;
    if (k === 'pi') return () => Math.PI;
    if (k === 'e') return () => Math.E;
    if (k === '(' || k === '|') { const v = sum(), end = k === '(' ? ')' : '|'; if (t[i++] !== end) throw new Error(k === '(' ? 'A bracket is not closed.' : 'A | is not closed.'); return k === '(' ? v : (x) => Math.abs(v(x)); }
    if (FUNCS[k]) { const v = power(); return (x) => FUNCS[k](v(x)); }
    throw new Error(`“${k}” is not something I can graph. Use x, numbers and names like sin or sqrt.`);
  };
  const f = sum();
  if (i < t.length) throw new Error(t[i] === ')' ? 'There is an extra closing bracket.' : `I did not expect “${t[i]}” there.`);
  return f;
}

// MLA (9th edition) and APA (7th edition) entries for one source. Parts between underscores are set in italics.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], SHORT = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
const stop = (s) => (/[.?!]$/.test(s) ? s : `${s}.`);
const names = (list) => list.map((n) => { const p = n.trim().split(/\s+/); return p.length > 1 ? { last: p.at(-1), first: p.slice(0, -1).join(' ') } : { last: p[0], first: '' }; }).filter((n) => n.last);
export function cite(kind, d) {
  const who = names((d.authors ?? '').split(/\s*(?:,|;|\band\b|&)\s*/).filter(Boolean)), [y, m, day] = (d.date ?? '').split('-').map(Number), title = d.title.trim();
  const back = (n) => (n.first ? `${n.last}, ${n.first}` : n.last), straight = (n) => `${n.first} ${n.last}`.trim(), brief = (n) => (n.first ? `${n.last}, ${n.first.split(/[\s-]+/).map((x) => `${x[0].toUpperCase()}.`).join(' ')}` : n.last);
  const mWho = !who.length ? '' : `${stop(who.length === 1 ? back(who[0]) : who.length === 2 ? `${back(who[0])}, and ${straight(who[1])}` : `${back(who[0])}, et al`)} `;
  const aWho = who.length > 1 ? `${who.slice(0, -1).map(brief).join(', ')}, & ${brief(who.at(-1))}` : who.length ? brief(who[0]) : '';
  const quoted = `“${stop(title)}” `, mDate = !y ? '' : [day || null, m ? SHORT[m - 1] : null, y].filter(Boolean).join(' '), aDate = !y ? 'n.d.' : kind === 'website' && m ? `${y}, ${MONTHS[m - 1]}${day ? ` ${day}` : ''}` : String(y);
  const link = (d.url ?? '').trim(), bare = link.replace(/^https?:\/\//, ''), place = (d.place ?? '').trim();
  const apa = (work, rest) => (aWho ? `${stop(aWho)} (${aDate}). ${work} ${rest}` : `${work} (${aDate}). ${rest}`).trim();
  if (kind === 'book') return { mla: `${mWho}_${stop(title)}_ ${[place, y].filter(Boolean).join(', ')}.`.replace(/ \.$/, ''), apa: apa(`_${title}_.`, place && stop(place)) };
  if (kind === 'article') {
    const v = (d.volume ?? '').trim(), n = (d.issue ?? '').trim(), pp = (d.pages ?? '').trim();
    return { mla: `${mWho}${quoted}${[`_${place}_`, v && `vol. ${v}`, n && `no. ${n}`, y, pp && `${/[-–]/.test(pp) ? 'pp.' : 'p.'} ${pp}`, bare].filter(Boolean).join(', ')}.`, apa: apa(stop(title), `${[`_${place}${v ? `, ${v}` : ''}_${n ? `(${n})` : ''}`, pp].filter(Boolean).join(', ')}.${link ? ` ${link}` : ''}`) };
  }
  return { mla: `${mWho}${quoted}${[place && `_${place}_`, mDate, bare].filter(Boolean).join(', ')}.`, apa: apa(`_${stop(title)}_`, `${place ? stop(place) : ''} ${link}`.trim()) };
}

// ---------- French verbs ----------
export const FRENCH_PEOPLE = ['je (j’)', 'tu', 'il, elle, on', 'nous', 'vous', 'ils, elles'];
// Meaning, present, past participle; the last mark says that the past uses être.
export const FRENCH = {
  parler: ['to speak', '', 'parlé'], aimer: ['to like, to love', '', 'aimé'], habiter: ['to live (somewhere)', '', 'habité'], regarder: ['to watch', '', 'regardé'],
  finir: ['to finish', 'finis finis finit finissons finissez finissent', 'fini'], vendre: ['to sell', 'vends vends vend vendons vendez vendent', 'vendu'],
  être: ['to be', 'suis es est sommes êtes sont', 'été'], avoir: ['to have', 'ai as a avons avez ont', 'eu'],
  aller: ['to go', 'vais vas va allons allez vont', 'allé', true], faire: ['to do, to make', 'fais fais fait faisons faites font', 'fait'],
  pouvoir: ['to be able to', 'peux peux peut pouvons pouvez peuvent', 'pu'], vouloir: ['to want', 'veux veux veut voulons voulez veulent', 'voulu'], devoir: ['to have to', 'dois dois doit devons devez doivent', 'dû'],
  prendre: ['to take', 'prends prends prend prenons prenez prennent', 'pris'], venir: ['to come', 'viens viens vient venons venez viennent', 'venu', true], voir: ['to see', 'vois vois voit voyons voyez voient', 'vu'],
  savoir: ['to know (a fact)', 'sais sais sait savons savez savent', 'su'], dire: ['to say', 'dis dis dit disons dites disent', 'dit'], écrire: ['to write', 'écris écris écrit écrivons écrivez écrivent', 'écrit'], partir: ['to leave', 'pars pars part partons partez partent', 'parti', true],
};
export function conjugateFrench(verb) {
  const [, forms, past, etre] = FRENCH[verb], now = forms ? forms.split(' ') : ['e', 'es', 'e', 'ons', 'ez', 'ent'].map((e) => verb.slice(0, -2) + e), help = FRENCH[etre ? 'être' : 'avoir'][1].split(' ');
  return { now, then: help.map((x, i) => `${x} ${past}${etre && i > 2 ? 's' : ''}`), regular: !forms, etre: Boolean(etre) };
}

// ---------- lists to look up and be quizzed on ----------
const pairs = (s) => s.trim().split('\n').flatMap((l) => l.split(';')).map((x) => x.trim().split('=').map((y) => y.trim()));
export const STATES = pairs(`
Alabama=Montgomery; Alaska=Juneau; Arizona=Phoenix; Arkansas=Little Rock; California=Sacramento; Colorado=Denver; Connecticut=Hartford; Delaware=Dover; Florida=Tallahassee; Georgia=Atlanta
Hawaii=Honolulu; Idaho=Boise; Illinois=Springfield; Indiana=Indianapolis; Iowa=Des Moines; Kansas=Topeka; Kentucky=Frankfort; Louisiana=Baton Rouge; Maine=Augusta; Maryland=Annapolis
Massachusetts=Boston; Michigan=Lansing; Minnesota=Saint Paul; Mississippi=Jackson; Missouri=Jefferson City; Montana=Helena; Nebraska=Lincoln; Nevada=Carson City; New Hampshire=Concord; New Jersey=Trenton
New Mexico=Santa Fe; New York=Albany; North Carolina=Raleigh; North Dakota=Bismarck; Ohio=Columbus; Oklahoma=Oklahoma City; Oregon=Salem; Pennsylvania=Harrisburg; Rhode Island=Providence; South Carolina=Columbia
South Dakota=Pierre; Tennessee=Nashville; Texas=Austin; Utah=Salt Lake City; Vermont=Montpelier; Virginia=Richmond; Washington=Olympia; West Virginia=Charleston; Wisconsin=Madison; Wyoming=Cheyenne`);
export const COUNTRIES = pairs(`
Argentina=Buenos Aires; Australia=Canberra; Austria=Vienna; Bangladesh=Dhaka; Belgium=Brussels; Brazil=Brasília; Canada=Ottawa; Chile=Santiago; China=Beijing; Colombia=Bogotá
Cuba=Havana; Democratic Republic of the Congo=Kinshasa; Denmark=Copenhagen; Egypt=Cairo; Ethiopia=Addis Ababa; Finland=Helsinki; France=Paris; Germany=Berlin; Ghana=Accra; Greece=Athens
Hungary=Budapest; Iceland=Reykjavík; India=New Delhi; Iran=Tehran; Iraq=Baghdad; Ireland=Dublin; Italy=Rome; Jamaica=Kingston; Japan=Tokyo; Kenya=Nairobi
Mexico=Mexico City; Morocco=Rabat; Nepal=Kathmandu; Netherlands=Amsterdam; New Zealand=Wellington; Nigeria=Abuja; Norway=Oslo; Pakistan=Islamabad; Peru=Lima; Philippines=Manila
Poland=Warsaw; Portugal=Lisbon; Russia=Moscow; Saudi Arabia=Riyadh; Senegal=Dakar; South Korea=Seoul; Spain=Madrid; Sweden=Stockholm; Switzerland=Bern; Thailand=Bangkok
Turkey=Ankara; Ukraine=Kyiv; United Kingdom=London; United States=Washington, D.C.; Venezuela=Caracas; Vietnam=Hanoi`);
export const ROOTS = pairs(`
anti-=against (antibiotic); auto-=self (autobiography); bi-=two (bicycle); bio-=life (biology); chrono-=time (chronology); circum-=around (circumference); co-, con-=together (cooperate)
contra-=opposite (contradict); de-=down, away (descend); dis-=not, apart (disagree); ex-=out (export); geo-=earth (geology); hydro-=water (hydrogen); hyper-=over, too much (hyperactive)
hypo-=under, too little (hypothermia); inter-=between (international); intra-=within (intravenous); mal-=bad (malfunction); micro-=small (microscope); mono-=one (monologue); poly-=many (polygon)
post-=after (postwar); pre-=before (preview); pseudo-=false (pseudonym); re-=again (rewrite); semi-=half (semicircle); sub-=below (submarine); tele-=far (telescope); trans-=across (transport)
-cide=killing (pesticide); -logy=study of (geology); -phobia=fear of (claustrophobia); cred=believe (credible); dict=say (predict); graph=write (paragraph); ject=throw (reject); phon=sound (telephone)
port=carry (portable); rupt=break (interrupt); scrib, script=write down (describe); spect=look (inspect); struct=build (construct); vid, vis=see (visible); voc=call, voice (vocal)`);

// ---------- quick solvers: numbers in, lines of working out ----------
export const tidy = (n) => (Number.isInteger(n) ? String(n) : String(Number(n.toPrecision(6)))).replace('-', '−');
export const middle = (list) => { const a = [...list].sort((x, y) => x - y), h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
export const SOLVERS = [
  { id: 'quadratic', title: 'Quadratic equation', about: 'Solves ax² + bx + c = 0', fields: [['a', 'a', '1'], ['b', 'b', '-5'], ['c', 'c', '6']], solve({ a, b, c }) {
    if (!a) return ['a cannot be 0, or it is not a quadratic.'];
    const d = b * b - 4 * a * c, out = [], v = -b / (2 * a);
    if (d > 0) out.push(`Two answers: x = ${tidy(v - Math.sqrt(d) / (2 * Math.abs(a)))} and x = ${tidy(v + Math.sqrt(d) / (2 * Math.abs(a)))}`); else if (d === 0) out.push(`One answer: x = ${tidy(v)}`); else out.push(`No real answers. The complex ones are x = ${tidy(v)} ± ${tidy(Math.sqrt(-d) / (2 * Math.abs(a)))}i`);
    return [...out, `Vertex: (${tidy(v)}, ${tidy(a * v * v + b * v + c)})`, `Discriminant: b² − 4ac = ${tidy(d)}`]; } },
  { id: 'line', title: 'Line through two points', about: 'Slope, equation, distance and midpoint', fields: [['x1', 'x₁', '1'], ['y1', 'y₁', '2'], ['x2', 'x₂', '4'], ['y2', 'y₂', '8']], solve({ x1, y1, x2, y2 }) {
    if (x1 === x2 && y1 === y2) return ['Those are the same point.'];
    const rest = [`Distance: ${tidy(Math.hypot(x2 - x1, y2 - y1))}`, `Midpoint: (${tidy((x1 + x2) / 2)}, ${tidy((y1 + y2) / 2)})`]; if (x1 === x2) return [`A vertical line: x = ${tidy(x1)}. It has no slope.`, ...rest];
    const m = (y2 - y1) / (x2 - x1), b = y1 - m * x1; return [`Slope: ${tidy(m)}`, `Equation: y = ${m ? `${m === 1 ? '' : m === -1 ? '−' : tidy(m)}x${b ? ` ${b < 0 ? '−' : '+'} ${tidy(Math.abs(b))}` : ''}` : tidy(b)}`, ...rest]; } },
  { id: 'right', title: 'Right triangle', about: 'From the two short sides', fields: [['a', 'Side a', '3'], ['b', 'Side b', '4']], solve({ a, b }) {
    if (a <= 0 || b <= 0) return ['Sides must be more than 0.']; const A = Math.atan2(a, b) * 180 / Math.PI; return [`Longest side: ${tidy(Math.hypot(a, b))}`, `Angle across from a: ${tidy(A)}°`, `Angle across from b: ${tidy(90 - A)}°`, `Area: ${tidy(a * b / 2)}`]; } },
  { id: 'percent', title: 'Percent change', about: 'From one amount to another', fields: [['from', 'From', '80'], ['to', 'To', '100']], solve({ from, to }) {
    if (!from) return ['The starting amount cannot be 0.']; const p = (to - from) / Math.abs(from) * 100; return [p ? `${tidy(Math.abs(p))}% ${p > 0 ? 'more' : 'less'}` : 'No change', `Difference: ${tidy(to - from)}`]; } },
  { id: 'data', title: 'Mean, median and spread', about: 'Put spaces or commas between the numbers', fields: [['list', 'Numbers', '4, 8, 15, 16, 23, 42', 'list']], solve({ list }) {
    if (list.length < 2) return ['Give at least two numbers.']; const n = list.length, mean = list.reduce((s, x) => s + x, 0) / n, sq = list.reduce((s, x) => s + (x - mean) ** 2, 0), tally = {}; for (const x of list) tally[x] = (tally[x] ?? 0) + 1;
    const top = Math.max(...Object.values(tally)), modes = Object.keys(tally).filter((k) => tally[k] === top);
    return [`How many: ${n}`, `Mean: ${tidy(mean)}`, `Median: ${tidy(middle(list))}`, `Mode: ${top === 1 ? 'none' : modes.map((x) => tidy(Number(x))).join(', ')}`, `Range: ${tidy(Math.max(...list) - Math.min(...list))}`, `Standard deviation: ${tidy(Math.sqrt(sq / (n - 1)))} for a sample, ${tidy(Math.sqrt(sq / n))} for a whole group`]; } },
  { id: 'final', title: 'What do I need on the final?', about: 'Your grade so far, and what the final is worth', fields: [['now', 'Grade now, %', '84'], ['want', 'Grade you want, %', '90'], ['weight', 'Final is worth, %', '20']], solve({ now, want, weight }) {
    if (weight <= 0 || weight > 100) return ['The final must be worth from 1 to 100 percent.']; const need = (want - now * (1 - weight / 100)) / (weight / 100);
    return need > 100 ? [`You would need ${tidy(Math.ceil(need * 10) / 10)}%, so it takes extra credit.`, `With 100% you would end at ${tidy(now * (1 - weight / 100) + weight)}%.`] : need <= 0 ? ['You already have it, whatever you get on the final.'] : [`You need ${tidy(Math.ceil(need * 10) / 10)}% on the final.`]; } },
  { id: 'interest', title: 'Savings over time', about: 'Interest added each month', fields: [['start', 'You start with', '100'], ['add', 'You add each month', '25'], ['rate', 'Yearly rate, %', '4'], ['years', 'Years', '10']], solve({ start, add, rate, years }) {
    if (years <= 0 || years > 100 || rate < 0 || start < 0 || add < 0) return ['Use amounts of 0 or more, and 1 to 100 years.']; const n = Math.round(years * 12), i = rate / 1200, grow = (1 + i) ** n, end = start * grow + (i ? add * (grow - 1) / i : add * n), put = start + add * n, m = (x) => x.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return [`You would have ${m(end)}`, `You put in ${m(put)}`, `Interest earned: ${m(end - put)}`]; } },
];
