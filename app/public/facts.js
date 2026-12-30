// Word lists and tables behind the language, map and word drills on the practice page.
const rows = (s) => s.trim().split('\n').map((l) => l.trim().split('|'));

export const ES = { who: ['yo', 'tú', 'ella', 'nosotros', 'ellos'], verbs: rows(`hablar|to speak
trabajar|to work
estudiar|to study
caminar|to walk
comprar|to buy
escuchar|to listen
bailar|to dance
cocinar|to cook
comer|to eat
beber|to drink
aprender|to learn
correr|to run
vender|to sell
vivir|to live
escribir|to write
abrir|to open
recibir|to receive
subir|to go up`),
present: { ar: ['o', 'as', 'a', 'amos', 'an'], er: ['o', 'es', 'e', 'emos', 'en'], ir: ['o', 'es', 'e', 'imos', 'en'] }, past: { ar: ['é', 'aste', 'ó', 'amos', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'ieron'] },
odd: rows(`ser|to be, for what something is|soy|eres|es|somos|son
estar|to be, for how or where|estoy|estás|está|estamos|están
tener|to have|tengo|tienes|tiene|tenemos|tienen
ir|to go|voy|vas|va|vamos|van
hacer|to do or make|hago|haces|hace|hacemos|hacen
querer|to want|quiero|quieres|quiere|queremos|quieren
poder|to be able|puedo|puedes|puede|podemos|pueden`),
be: rows(`Mi hermana ___ doctora.|es|a job says what someone is
Madrid ___ en España.|está|it tells where something is
Nosotros ___ de México.|somos|it tells where people are from
Hoy yo ___ cansado.|estoy|it is how someone feels now
La mesa ___ de madera.|es|it says what something is made of
Los niños ___ en el parque.|están|it tells where people are
___ las tres de la tarde.|Son|clock time uses ser, and three is plural
La sopa ___ fría.|está|it is a state that can change
Mis amigos ___ simpáticos.|son|it says what people are like
Tú ___ estudiando ahora.|estás|an action going on now uses estar`) };

export const FR = { who: ['je', 'tu', 'elle', 'nous', 'vous', 'ils'], verbs: rows(`parler|to speak
travailler|to work
jouer|to play
regarder|to watch
chanter|to sing
donner|to give
chercher|to look for
aimer|to like or love
écouter|to listen
habiter|to live in a place`), ends: ['e', 'es', 'e', 'ons', 'ez', 'ent'],
odd: rows(`être|to be|suis|es|est|sommes|êtes|sont
avoir|to have|ai|as|a|avons|avez|ont
aller|to go|vais|vas|va|allons|allez|vont
faire|to do or make|fais|fais|fait|faisons|faites|font
finir|to finish|finis|finis|finit|finissons|finissez|finissent
prendre|to take|prends|prends|prend|prenons|prenez|prennent
pouvoir|to be able|peux|peux|peut|pouvons|pouvez|peuvent
vouloir|to want|veux|veux|veut|voulons|voulez|veulent`) };

export const DE = { who: ['ich', 'du', 'er', 'wir', 'ihr', 'sie (they)'], verbs: rows(`spielen|to play
lernen|to learn
machen|to do or make
kaufen|to buy
wohnen|to live in a place
kochen|to cook
fragen|to ask
sagen|to say`), ends: ['e', 'st', 't', 'en', 't', 'en'],
odd: rows(`sein|to be|bin|bist|ist|sind|seid|sind
haben|to have|habe|hast|hat|haben|habt|haben
werden|to become|werde|wirst|wird|werden|werdet|werden
fahren|to drive or ride|fahre|fährst|fährt|fahren|fahrt|fahren
sprechen|to speak|spreche|sprichst|spricht|sprechen|sprecht|sprechen
lesen|to read|lese|liest|liest|lesen|lest|lesen
essen|to eat|esse|isst|isst|essen|esst|essen`) };

// A third part names a well-known city that is not the capital.
export const CAPITALS = rows(`France|Paris
Germany|Berlin
Spain|Madrid
Portugal|Lisbon
Italy|Rome
Greece|Athens
Ireland|Dublin
Poland|Warsaw
Ukraine|Kyiv
Russia|Moscow
Sweden|Stockholm
Norway|Oslo
Finland|Helsinki
Denmark|Copenhagen
Austria|Vienna
Hungary|Budapest
Switzerland|Bern|Zurich
Turkey|Ankara|Istanbul
Egypt|Cairo
Morocco|Rabat|Casablanca
Nigeria|Abuja|Lagos
Ghana|Accra
Kenya|Nairobi
Ethiopia|Addis Ababa
Senegal|Dakar
Iran|Tehran
Iraq|Baghdad
Saudi Arabia|Riyadh
India|New Delhi|Mumbai
Pakistan|Islamabad|Karachi
Bangladesh|Dhaka
China|Beijing|Shanghai
Japan|Tokyo
South Korea|Seoul
Vietnam|Hanoi|Ho Chi Minh City
Thailand|Bangkok
Philippines|Manila
Australia|Canberra|Sydney
New Zealand|Wellington|Auckland
Canada|Ottawa|Toronto
Mexico|Mexico City
Cuba|Havana
Guatemala|Guatemala City
Costa Rica|San José
Panama|Panama City
Colombia|Bogotá
Venezuela|Caracas
Ecuador|Quito|Guayaquil
Peru|Lima
Brazil|Brasília|Rio de Janeiro
Argentina|Buenos Aires
Chile|Santiago
Uruguay|Montevideo
Paraguay|Asunción`);
export const STATES = rows(`Alabama|Montgomery|Birmingham
Alaska|Juneau|Anchorage
Arizona|Phoenix
Arkansas|Little Rock
California|Sacramento|Los Angeles
Colorado|Denver
Connecticut|Hartford
Delaware|Dover|Wilmington
Florida|Tallahassee|Miami
Georgia|Atlanta
Hawaii|Honolulu
Idaho|Boise
Illinois|Springfield|Chicago
Indiana|Indianapolis
Iowa|Des Moines
Kansas|Topeka|Wichita
Kentucky|Frankfort|Louisville
Louisiana|Baton Rouge|New Orleans
Maine|Augusta|Portland
Maryland|Annapolis|Baltimore
Massachusetts|Boston
Michigan|Lansing|Detroit
Minnesota|Saint Paul|Minneapolis
Mississippi|Jackson
Missouri|Jefferson City|St. Louis
Montana|Helena|Billings
Nebraska|Lincoln|Omaha
Nevada|Carson City|Las Vegas
New Hampshire|Concord|Manchester
New Jersey|Trenton|Newark
New Mexico|Santa Fe|Albuquerque
New York|Albany|New York City
North Carolina|Raleigh|Charlotte
North Dakota|Bismarck|Fargo
Ohio|Columbus|Cleveland
Oklahoma|Oklahoma City
Oregon|Salem|Portland
Pennsylvania|Harrisburg|Philadelphia
Rhode Island|Providence
South Carolina|Columbia|Charleston
South Dakota|Pierre|Sioux Falls
Tennessee|Nashville|Memphis
Texas|Austin|Houston
Utah|Salt Lake City
Vermont|Montpelier|Burlington
Virginia|Richmond|Virginia Beach
Washington|Olympia|Seattle
West Virginia|Charleston
Wisconsin|Madison|Milwaukee
Wyoming|Cheyenne`);

export const ROOTS = rows(`bene-|good|benefit, benevolent
mal-|bad|malfunction, malice
bio-|life|biology, biography
geo-|earth|geography, geology
chron-|time|chronic, chronological
graph|write|autograph, paragraph
phon|sound|telephone, symphony
photo-|light|photograph, photosynthesis
tele-|far|television, telescope
micro-|small|microscope, microbe
macro-|large|macroeconomics, macromolecule
omni-|all|omnivore, omnipotent
ante-|before|antebellum, antecedent
anti-|against|antibiotic, antidote
hyper-|over, too much|hyperactive, hyperbole
hypo-|under, too little|hypothermia, hypodermic
inter-|between|international, interrupt
intra-|within|intramural, intravenous
circum-|around|circumference, circumstance
trans-|across|transport, translate
sub-|under|submarine, subway
dict|say|dictate, contradict
duct|lead|conduct, aqueduct
ject|throw|reject, project
port|carry|transport, portable
rupt|break|erupt, bankrupt
scrib|write|describe, inscribe
spect|look|inspect, spectator
struct|build|construct, structure
vert|turn|convert, invert
cred|believe|credible, incredible
loqu|speak|eloquent, loquacious
mort|death|mortal, immortal
path|feeling|empathy, sympathy
aqua|water|aquarium, aquatic
aud|hear|audience, audible
vid|see|video, evidence
multi-|many|multiply, multicultural
mono-|one|monotone, monopoly
pseudo-|false|pseudonym, pseudoscience`);

// Name, symbol, charge, and whether the symbol is a group that needs brackets.
export const PLUS = [['sodium', 'Na', 1], ['potassium', 'K', 1], ['lithium', 'Li', 1], ['magnesium', 'Mg', 2], ['calcium', 'Ca', 2], ['barium', 'Ba', 2], ['zinc', 'Zn', 2], ['aluminum', 'Al', 3], ['ammonium', 'NH₄', 1, true]];
export const MINUS = [['fluoride', 'F', 1], ['chloride', 'Cl', 1], ['bromide', 'Br', 1], ['oxide', 'O', 2], ['sulfide', 'S', 2], ['nitride', 'N', 3], ['hydroxide', 'OH', 1, true], ['nitrate', 'NO₃', 1, true], ['sulfate', 'SO₄', 2, true], ['carbonate', 'CO₃', 2, true], ['phosphate', 'PO₄', 3, true]];

// ends: by the last three letters of the infinitive. isc marks the -ire verbs that slip in -isc-.
export const IT = { who: ['io', 'tu', 'lei', 'noi', 'voi', 'loro'], ends: { are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'], ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'], ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono'], isc: ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'] }, isc: ['capire', 'finire', 'preferire', 'pulire'], verbs: rows(`parlare|to speak
lavorare|to work
cantare|to sing
guardare|to watch
ascoltare|to listen
comprare|to buy
cucinare|to cook
leggere|to read
scrivere|to write
vedere|to see
prendere|to take
correre|to run
vivere|to live
dormire|to sleep
aprire|to open
partire|to leave
sentire|to hear or feel
capire|to understand
finire|to finish
preferire|to prefer
pulire|to clean`), odd: rows(`essere|to be|sono|sei|è|siamo|siete|sono
avere|to have|ho|hai|ha|abbiamo|avete|hanno
andare|to go|vado|vai|va|andiamo|andate|vanno
fare|to do or make|faccio|fai|fa|facciamo|fate|fanno
volere|to want|voglio|vuoi|vuole|vogliamo|volete|vogliono
potere|to be able|posso|puoi|può|possiamo|potete|possono
venire|to come|vengo|vieni|viene|veniamo|venite|vengono
stare|to stay or be|sto|stai|sta|stiamo|state|stanno`) };
