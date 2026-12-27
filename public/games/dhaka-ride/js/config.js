// ============================================================================
//  LOOK, FEEL AND SOUND SETTINGS. Polish the game here first: no other file needs reading.
//  Facade, road and water shaders live in materials.js. Vehicle and people shapes live in traffic.js (M = models).
// ============================================================================

// view: draw distance (m) · det: signs, balconies, wires · trees: full trees · sh: shadow map · shR: shadow radius · dpr: sharpness · tr: traffic · fog: haze
export const QUALITY = {
  low: { view: 750, det: 170, trees: 90, sh: 0, shR: 90, dpr: 1, tr: .4, fog: .0019 },
  medium: { view: 1100, det: 260, trees: 150, sh: 2048, shR: 130, dpr: 1.25, tr: .75, fog: .0013 },
  high: { view: 1600, det: 380, trees: 190, sh: 4096, shR: 130, dpr: 2, tr: 1, fog: .0009 },
};
// d: sun direction (east, up, south) · i: sun strength · top/hor: sky and horizon · ex: exposure · hemi/env: ambient light · cl: clouds · night: 0-1 window and lamp light
export const TIMES = {
  morning: { n: 'Morning', d: [.74, .62, .5], sun: '#ffe0b5', i: 4.2, top: '#6b9ccb', hor: '#ddd3c2', ex: 1.02, hemi: 1.5, env: .9, cl: .5, night: 0 },
  noon: { n: 'Noon', d: [.25, .85, .55], sun: '#fff1da', i: 4.4, top: '#4a88c6', hor: '#cfd5d3', ex: .98, hemi: 1.5, env: .9, cl: .8, night: 0 },
  evening: { n: 'Golden hour', d: [-.9, .3, .35], sun: '#ffa55c', i: 4.4, top: '#6583ad', hor: '#eeb985', ex: 1.05, hemi: 1.5, env: .95, cl: .8, night: .22 },
  night: { n: 'Night', d: [.4, .7, .3], sun: '#8fa6d8', i: .32, top: '#0b1224', hor: '#33302f', ex: 1.25, hemi: 1.3, env: 1.4, cl: .4, night: 1 },
};
export const COLORS = {
  plaster: ['#d8cdb4', '#cfc6b3', '#e3dccb', '#d9b98f', '#c98f72', '#b9c2a6', '#a9bcc0', '#d6a98c', '#bfae93', '#cbb7a0', '#9c9b95', '#aaa396', '#e0cf9f', '#c7a7a0', '#8f8d86', '#d2d0c8', '#b5a58c'],
  ground: '#a89a80', road: '#726f68', lane: '#8b8374', deck: '#6c6964', walk: '#b9ac98', grass: '#5d6f2f', pitch: '#8a7f4c', sand: '#cdbb94', water: '#2c3a2c', concrete: '#a8a298',
  vehicles: { rickshaw: ['#1b8fa8', '#d42a5b', '#2f9e5b', '#e07b1f', '#6a3fa0', '#c21f2e', '#2459a8'], car: ['#e8e8e6', '#c9ccce', '#2b2d31', '#7d8387', '#7a1c22', '#203a5c', '#d9d2c0', '#e8e8e6'], bus: ['#b0232a', '#1f5fa8', '#1d7f57', '#d9d6cb', '#6b2d7d', '#c96a1c'], moto: ['#b3202a', '#22242a', '#1f4f9c', '#22242a'], man: ['#dcd8cc', '#6c8fb3', '#a8463a', '#48705a', '#d6b052', '#4b4f63', '#9fb8c6', '#e9e6de'], woman: ['#c23a63', '#2c8a86', '#d98a2b', '#6b3f94', '#b5272d', '#3c6e47', '#1d1d24'], cng: ['#ffffff'] },
};
/* Phones and small laptops (4 GB memory or less): same models, fewer pixels, shadows only close by on High and none on Medium or Low, a little more haze. sh: 0 means no shadows. */
export const PHONE = { high: { view: 1250, trees: 160, sh: 1024, shR: 70, dpr: 1.5, fog: .0011, tr: .65 }, medium: { view: 950, trees: 130, sh: 0, dpr: 1.25, fog: .0015, tr: .5 } };
export const TRAFFIC = { vehicles: 190, people: 130 }; // at High quality in the densest areas

// How the two rides handle. top/boost: m/s · acc: pull · brake · drag · wheelbase · lean · eye: rider camera (back, height, tilt) · chase: camera distance, height
export const RIDES = {
  cycle: { n: 'Bicycle', top: 7.8, boost: 13.5, acc: 3.4, brake: 8, drag: .005, roll: .22, coast: 0, base: 1.07, steer: .62, grip: 5.7, eye: [.5, 1.62, -.25], chase: [4.3, 2.05], radius: .42 },
  walk: { n: 'Walk', top: 2.1, boost: 5.6, turn: 2.3, eye: [-.08, 1.63, -.04], chase: [3.3, 1.95], radius: .28, jump: 5.6, leap: 26, fly: 22, fall: [13, 17] }, // top: walking, boost: running, jump and leap: take-off speeds, fly: speed during a leap, fall: gravity for a jump and a leap
  heli: { n: 'Helicopter', top: 40, boost: 72, climb: 9, turn: 1.15, eye: [-.75, 2, -.16], chase: [13, 4.6], radius: 2.3, ceiling: 700 },
  moto: { n: 'Motorbike', top: 22, boost: 33, acc: 6.5, brake: 12, drag: .0012, roll: .35, coast: .5, base: 1.35, steer: .5, grip: 8.5, eye: [.42, 1.5, -.2], chase: [5.2, 2.2], radius: .5 },
  // heroes ride on the walker (Titan) and the helicopter's flight (Jet Suit); same meanings as above
  car: { n: 'Car', top: 17, boost: 30, acc: 5, brake: 11, drag: .0011, roll: .25, coast: .5, base: 2.55, steer: .6, grip: 9, eye: [.12, 1.2, -.08, .37], chase: [6.8, 2.6], radius: .95 }, // eye[3]: the driver sits to the right
  plane: { n: 'Jet plane', top: 60, boost: 95, acc: 10, stall: 18, climb: 20, turn: .8, eye: [-1.8, 2.14, -.05], chase: [17, 5.8], radius: 2.2, ceiling: 1200 }, // stall: below this speed (m/s) it cannot climb
  titan: { n: 'Titan', top: 4.4, boost: 12, turn: 2.1, eye: [-.2, 4.25, -.1], chase: [8.5, 5.4], radius: .75, jump: 12, leap: 36, fly: 38, fall: [18, 21] },
  jet: { n: 'Jet Suit', top: 34, boost: 85, climb: 16, turn: 1.9, eye: [-.25, 1.62, -.1], chase: [6, 2.1], radius: .6, ceiling: 900 },
};
// Heroes (G uses the power). titan: giant size, skin and shorts colour, smash radius (m), seconds between smashes · jet: armour colours, thruster glow, blast radius (m), shot speed (m/s) and life (s), seconds between shots · throwUp: how high a hit vehicle flies
export const HEROES = {
  throwUp: 9,
  titan: { scale: 2.6, skin: '#5d8c3a', shorts: '#3a3346', smash: 16, cool: .8 },
  jet: { armour: '#b3141c', trim: '#e3a62b', glow: '#7beeff', lift: 8, blast: 11, speed: 150, life: 2, cool: .3 },
};
// Motorbike mirrors: every = redraw every n frames (0 = off, faster) · width: picture size
export const MIRROR = { every: { low: 4, medium: 2, high: 2 }, width: { low: 384, medium: 640, high: 896 } };
// Missions: taka multiplier
export const MISSIONS = { pay: 1 };
export const LOOK = { speed: .0045, tilt: .0035 }; // dragging moves the view with the mouse; players can flip it in the menu

// SOUND: put your recordings in game/sounds/ and write the file name here, for example  horn: { file: 'cng-horn.mp3', vol: .8 }
// file: null uses a simple built-in tone where one exists, otherwise silence. "from" plays now and then from that kind of vehicle or person nearby.
export const SOUNDS = {
  bell: { file: null, vol: 1 }, horn: { file: null, vol: 1 }, engine: { file: null, vol: 1, loop: true },
  background: { file: null, vol: .5, loop: true }, // off
  rickshaw: { file: null, vol: .7, from: ['rickshaw', 'passenger'], every: 6 }, cng: { file: null, vol: .7, from: ['cng'], every: 5 }, bus: { file: null, vol: .8, from: ['bus'], every: 6 }, car: { file: null, vol: .6, from: ['car', 'moto'], every: 6 },
  talk: { file: null, vol: .8, from: ['man', 'woman'], every: 7 }, // file may also be a list: ['talk1.mp3', 'talk2.mp3']
  traffic: { on: true, vol: 1, horns: 1 }, // built-in engines, horns and rickshaw bells of the vehicles around you; a recording set above replaces that vehicle's
  wind: false, tyres: false, // riding hiss, built in: off, the engine is enough
};
