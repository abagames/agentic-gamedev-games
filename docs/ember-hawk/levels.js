// EMBER HAWK の面（エリア）のデータ。main.js が window.LEVELS から読む（Node では module.exports。検査がここから読む）。
// 規則と絵の部品は main.js にあり、ここには「どこに何があり、いつ何が出るか」だけを置く。作り方は LEVEL_AUTHORING.md。
// 面の強さは2つに分かれる:
//   curve … 面の中での強まり方（面ごと。時刻で決まる）
//   difficulty … 面全体の強さ。面の順番が決まったら割り当てる。製作中は全部の面で 1（main.js の DIFF）
(function (root) {
'use strict';
const LEVELS = [];
// 1面: 農地から飛行場へ
LEVELS.push({
  id: 'farmland', music: 'stage', boss: 'fortress', difficulty: 1,
  side: 16, // 場を画面より左右に何 px 広くするか（横スクロール）
  // この面が初めて見せるもの / 前提にするもの（面の順番を決めるときに使う）
  introduces: ['sine', 'line', 'cross', 'tank', 'bomber', 'turret', 'behind', 'dive', 'heavy', 'gunship'], assumes: [],
  len: 230, cap: 240, // 進捗バーの長さ / 打ち切り（ボスがいなくなって 4 秒後に終わる）
  sections: [['導入', 0, 18, 'build'], ['展開', 18, 42, 'build'], ['山場1', 42, 58, 'peak'], ['休み', 58, 72, 'rest'], ['展開2', 72, 100, 'build'],
    ['山場2', 100, 122, 'peak'], ['休み2', 122, 134, 'rest'], ['山場3', 134, 170, 'peak'], ['ボス', 170, 230, 'boss']],
  bossT: 170, bossFlee: 45,
  // 面の中での強まり方: [時刻, 段]（横一列・横切りの弾の数と速さ）/ 後方からの敵の扇の弾速 [時刻, 速さ]
  curve: { tier: [[0, 1], [42, 2], [134, 3]], behindShot: [[0, 125], [100, 165]] },
  // 道路（縦横の直線だけ）/ 川の中心（なめらかな曲線の制御点）/ 川が湖に広がる範囲 [始まり, 終わり, 広がり切るまで, 広がる幅]
  road: [[-40, 150], [-14, 150], [-14, 205], [8, 205], [8, 405], [22, 405], [22, 975], [-3, 975], [-3, 1075], [-27, 1075], [-27, 1360], [-12, 1360], [-12, 1600]],
  river: [[-60, 8], [0, 8], [120, 5], [250, -2], [400, 0], [520, 10], [640, 2], [700, -7], [800, -3], [900, 0],
    [1000, 9], [1072, 19], [1360, 21], [1500, 10]],
  riverHalf: 3.4, lake: [790, 990, 50, 7.6],
  // 地面の種類（始まる z から）。山場は平らな地面（畑、湖、滑走路）、休みは目印のある所
  ground: [[0, 'field'], [150, 'town'], [336, 'field'], [464, 'forest'], [800, 'lake'], [976, 'industrial'], [1072, 'base'], [1360, 'field']],
  // 敷地 [x0, z0, x1, z1, 種類]: 農場、町（道の西）、町（橋の向こう）、森の廃墟、工場、飛行場の駐機場
  yards: [
    [-30, 50, -19, 79, 'dirt'],          // farm
    [-30, 158, -16, 214, 'paved'],       // town west of the road
    [12, 260, 26, 318, 'paved'],         // town across the bridge
    [-22, 476, -1, 592, 'clearing'],     // ruins in the forest
    [-28, 982, -6, 1072, 'apron'],       // factory
    [-24, 1108, -5, 1332, 'apron'],      // airfield apron
  ],
  runway: [-3, 1090, 9, 1345],
  branches: [[[-24.5, 79], [-24.5, 150]], [[-14, 186], [-16, 186]], [[8, 289], [12, 289]], [[-3, 1040], [-6, 1040]]], // dirt tracks, straight like the road
  // 建物 [x, z, 幅, 奥行き（世界の単位）, 高さ（ボクセル）, 種類]
  buildings: [
    [-29, 52, 6, 9, 7, 'barn'], [-23.5, 67, 3.5, 4, 5, 'house'], [-23.5, 54, 3, 6, 3, 'shed'],
    [-29, 161, 4, 4, 6, 'house'], [-23.5, 162, 4, 5, 8, 'house'], [-29, 172, 7, 10, 7, 'warehouse'], [-20.5, 178, 3.5, 4, 5, 'house'],
    [-28, 192, 4, 4, 6, 'house'], [-22, 196, 5, 4, 9, 'house'],
    [13, 263, 8, 11, 8, 'warehouse'], [22.5, 264, 3.5, 4, 6, 'house'], [22, 276, 4, 4, 7, 'house'], [13, 282, 4, 4, 5, 'house'],
    [19, 292, 4, 5, 9, 'house'], [13, 303, 7, 3, 3, 'shed'], [21, 304, 4, 4, 6, 'house'],
    [-20, 480, 5, 6, 6, 'ruin'], [-11, 486, 4, 4, 4, 'ruin'], [-21, 528, 6, 5, 5, 'ruin'], [-11, 530, 4, 7, 7, 'ruin'],
    [-20, 556, 6, 5, 4, 'ruin'], [-9, 560, 4, 4, 5, 'ruin'],
    [-27, 986, 5, 14, 5, 'shed'], [-19, 990, 1.5, 1.5, 24, 'chimney'], [-15.5, 995, 1.5, 1.5, 20, 'chimney'],
    [-11, 986, 4, 4, 6, 'tank'], [-11, 992.5, 4, 4, 6, 'tank'], [-11, 999, 4, 4, 6, 'tank'], [-20, 1004, 9, 9, 8, 'warehouse'],
    [-27, 1046, 10, 4, 4, 'shed'], [-15, 1050, 8, 10, 7, 'warehouse'], [-26, 1057, 4, 5, 6, 'house'],
    [-24, 1114, 10, 9, 7, 'hangar'], [-24, 1150, 10, 9, 7, 'hangar'], [-10, 1196, 3, 3, 12, 'tower'], [-24, 1232, 10, 9, 7, 'hangar'], [-24, 1290, 10, 9, 7, 'hangar'],
  ],
  // 出現の表: [時刻, 種類, 引数…]（main.js の SPAWN の引数。同じ時刻の行は書いた順）
  script: [
    // intro 0-18: V formations, single aimed shots
    [0.3, 'fighters', 3, 'v', 0], [3, 'fighters', 3, 'v', -12], [5.5, 'fighters', 3, 'v', 12], [8, 'fighters', 4, 'line'],
    [10.5, 'fighters', 5, 'v', 0], [13, 'cross', 3, -1], [15.5, 'fighters', 4, 'line'],
    // build 18-42: crossing waves, tank columns on the road
    [18.5, 'cross', 4, -1], [21, 'tanks', 3], [23, 'cross', 4, 1], [26, 'fighters', 5, 'v'],
    [28.5, 'tanks', 3, true], [30.5, 'cross', 3, -1], // one side only while the crossing burst is still new
    [33.5, 'fighters', 5, 'line'],
    [36, 'tanks', 3], [38.5, 'fighters', 5, 'v'],
    // peak 1 42-58: bombers with fan shots and escorts
    [42.5, 'bomber', -10], [43, 'bomber', 12], [44.5, 'fighters', 4, 'v'],
    [47, 'cross', 4, -1], [49.5, 'fighters', 5, 'line'], [51, 'bomber', 0],
    [53, 'cross', 4, 1], [55, 'fighters', 5, 'v'],
    // rest 58-72: turrets in the forest, slow and tough targets to hunt
    [58.5, 'turrets', [-15, -5]], [62, 'turrets', [-17, -6]], [64, 'fighters', 3, 'v'],
    [60.5, 'fighters', 3, 'v', -10], [66.5, 'turrets', [-18, -11, -4]], [69.5, 'fighters', 3, 'v'],
    // build 2 72-100: fighters from behind, aimed dives
    [72.5, 'behind', 3], [75, 'dive', 3], [77.5, 'fighters', 5, 'v'], [80, 'behind', 4, { from: 3 }],
    [82, 'tanks', 3], [82, 'turrets', [-17, 14]], [84.5, 'dive', 4, { from: 3 }], [87, 'cross', 4, -1], [87, 'behind', 2],
    [88, 'heavy', null], [90, 'fighters', 5, 'line'], [92.5, 'dive', 3], [92.5, 'turrets', [-11, 12]], [95, 'behind', 4, { from: 3 }], [97, 'fighters', 5, 'v'],
    // peak 2 100-122: gunship ring bullets over the industrial zone
    [100.5, 'bomber', 0, 'gun'], [103, 'tanks', 3], [105, 'cross', 4, -1], [107.5, 'dive', 4],
    [110, 'cross', 4, 1], [110, 'tanks', 2], [111, 'heavy', null], [112.5, 'fighters', 5, 'v'], [115, 'behind', 4],
    [117, 'bomber', -12], [119, 'dive', 4],
    // rest 2 122-134
    [122.5, 'turrets', [-24, -12]], [124.5, 'fighters', 3, 'v', -10], [126.5, 'fighters', 3, 'v', 10], [129, 'turrets', [-22, -8, 12]], [131.5, 'fighters', 3, 'v'],
    // peak 3 134-170: everything at once
    [134.5, 'bomber', -12], [135, 'bomber', 12], [136.5, 'fighters', 5, 'v'], [138.5, 'behind', 4, { from: 3 }],
    [140.5, 'bomber', 0, 'gun'], [142, 'tanks', 3], [142, 'turrets', [-19, 14]], [144, 'dive', 4, { from: 3 }],
    [145, 'heavy', [[-19, 1238], [-19, 1224], [3, 1224], [3, 1150]]], [147, 'cross', 3, 1], // the heavy tank out of the hangar takes the place of the double crossing wave
    [149, 'fighters', 6, 'line'], [151, 'bomber', 0],
    [152.5, 'behind', 3], [154.5, 'dive', 5], [156.5, 'bomber', -10], // peak 3 lighter (META_DESIGN.md §7 step 4): one gunship, the second wave from behind 3 craft
    [158, 'fighters', 5, 'v'], [158, 'tanks', 2], [160.5, 'cross', 3, -1], [160.5, 'cross', 3, 1],
    [164.5, 'fighters', 6, 'line'], [166.5, 'dive', 4],
  ],
});
// 密林の河川（順番は未定。LEVEL2_DESIGN.md）: 河口の島々 → 樹海 → 大河の渡り → 石の神殿 → 棚田 → 蓮の沼 → 水上の村 → 赤土の基地 → 大河
LEVELS.push({
  id: 'jungle', music: 'jungle', boss: 'gunboat', difficulty: 1, side: 16,
  even: { rate: 0.77 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  bossHp: 0.85, // 0.75 until the bosses' own factor (BOSS_DIFF): it fell in 13 to 16 s. The boss lasts this much of what its parts were made with (META_DESIGN.md §7 step 4: shorter bosses)
  clear: true, // 地上の敵の置き場所には木を生やさず、建物も置かない
  introduces: ['snake', 'heli', 'sea', 'pop', 'cargo', 'mine', 'tandem', 'boat', 'nest', 'fuel'], assumes: [],
  len: 220, cap: 230,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 220, 'boss']],
  bossT: 160, bossFlee: 45,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  look: { water: '#4a4a38', bank: ['#6a5a3c', '#7c6a46'], ripple: [[0.27, 0.29, 0.24], [0.17, 0.19, 0.15]], crown: ['#14301e', '#1c3c24', '#2c5430', '#4a6e3a'], palms: 0.2, giants: 0.07 },
  road: [[-300, -100], [-300, 4000]],
  // 川は河口と大河とボスだけ（ほかの所では画面の外）
  river: [[-60, 0], [0, 0], [80, 4], [190, -2], [212, 60], [290, 60], [306, 0], [500, 0], [520, 60], [745, 60], [760, 0], [925, 0], [950, 3], [1050, -2], [1072, 60], [1270, 60], [1290, 0], [1900, 0]],
  width: [[-60, 15], [0, 15], [190, 15], [212, 2], [290, 2], [306, 27], [500, 27], [520, 2], [745, 2], [760, 26], [925, 26], [945, 15], [1050, 15], [1072, 2], [1270, 2], [1300, 19], [1900, 19]],
  riverHalf: 6,
  ground: [[-64, 'delta'], [200, 'canopy'], [306, 'great'], [496, 'ruins'], [600, 'terrace'], [756, 'swamp'], [936, 'jungle'], [1066, 'camp'], [1290, 'jungle']],
  yards: [[-28, 950, -18, 1046, 'clearing'], [18, 954, 28, 1050, 'clearing']],
  runway: [-300, -10, -299, -9],
  branches: [],
  buildings: [
    // 石の神殿
    [-22, 512, 12, 12, 14, 'pyramid'], [9, 516, 16, 16, 18, 'pyramid'], [-26, 530, 6, 6, 8, 'pyramid'], [-6, 506, 1.5, 1.5, 8, 'pillar'], [-2, 506, 1.5, 1.5, 8, 'pillar'], [2, 506, 1.5, 1.5, 6, 'pillar'], [-6, 516, 1.5, 1.5, 8, 'pillar'], [2, 516, 1.5, 1.5, 8, 'pillar'],
    [-18, 542, 14, 14, 16, 'pyramid'], [13, 544, 9, 9, 10, 'pyramid'], [3, 560, 10, 10, 12, 'pyramid'], [-24, 566, 8, 8, 8, 'pyramid'], [20, 566, 8, 8, 10, 'pyramid'],
    // 水上の村
    [-27, 953, 4.5, 5, 5, 'hut'], [-22.5, 967, 4, 5, 5, 'hut'], [-27, 982, 4.5, 4, 5, 'hut'], [-22.5, 999, 4.5, 5, 6, 'hut'], [-27, 1017, 4.5, 5, 5, 'hut'], [-22.5, 1034, 4, 4, 5, 'hut'], [19, 964, 4.5, 5, 5, 'hut'], [23.5, 982, 4, 5, 6, 'hut'], [19, 999, 4.5, 4, 5, 'hut'], [23.5, 1020, 4.5, 5, 5, 'hut'], [19, 1040, 4.5, 5, 6, 'hut'],
    // 赤土の基地
    [-27, 1078, 6, 7, 4, 'tent'], [-27, 1088, 6, 7, 4, 'tent'], [20, 1076, 7, 6, 4, 'tent'], [-8, 1084, 3, 3, 12, 'tower'], [20, 1092, 6, 9, 6, 'warehouse'], [-28, 1104, 7, 6, 4, 'tent'], [-2, 1112, 7, 6, 4, 'tent'], [21, 1130, 6, 6, 4, 'tent'], [-27, 1140, 7, 10, 6, 'warehouse'], [4, 1152, 3, 3, 12, 'tower'], [-10, 1166, 7, 6, 4, 'tent'], [20, 1184, 6, 9, 6, 'warehouse'], [-28, 1200, 6, 7, 4, 'tent'], [-4, 1214, 7, 6, 4, 'tent'], [18, 1232, 7, 7, 4, 'tent'], [-24, 1244, 3, 3, 12, 'tower'],
  ],
  // nests（隠れた砲）と fuel（燃料集積所）: [岸 -1 左 / 1 右, 岸からの距離, 行の時刻の位置からのずれ]。岸が 0 なら2番目は x そのもの
  script: [
    // intro 0-16: the estuary. Chains of pods, boats in the channel, seaplanes on the water
    [0.4, 'snake', 6, 1, -6], [3, 'boats', 1], [4.5, 'snake', 6, -1, 6], [7, 'sea', [-5, 6]], [8.5, 'boats', 2], [10.5, 'snake', 7, 1, 0, { only: ['standard', 'power'] }], [12, 'fighters', 4, 'v', 0], [14.5, 'sea', [-6, 7]], [13, 'boats', 2, -1],
    // build 16-40: the sea of trees. Drones on pads, helicopters, the first hidden guns and fuel
    [16.5, 'boats', 1], [17.5, 'heli', 1, 66], [19, 'pop', [[-14, 0], [2, 3]]], [20.5, 'fuel', [[0, 10, 0]]], [20.5, 'nests', [[0, 16, 3]]], [21.5, 'cross', 3, -1], [23, 'pop', [[-18, 0], [0, 2], [16, 0]]], [25, 'heli', -1, 74], [26.5, 'nests', [[0, -14, 0]]], [27.5, 'fighters', 4, 'v', 8, { only: ['standard', 'power'] }],
    [29.5, 'fuel', [[0, -8, 0]]], [29.5, 'nests', [[0, -14, 3], [0, -2, 3]]], [34, 'sea', [-10, 10]], [31, 'heli', 1, 60], [32, 'heli', -1, 84], [29, 'pop', [[-20, 0], [20, 0]]], [36.5, 'snake', 8, -1, 0], 
    // peak 1 40-56: crossing the great river. Cargo planes and their mines, boats, seaplanes
    [39.5, 'cargo', -1, 46], [41, 'boats', 3], [43, 'snake', 9, 1, 0, { only: ['standard', 'power'] }],  [45, 'sea', [-10, 0, 10]], [45.8, 'heli', -1, 60],  [47, 'cargo', 1, 50],  [49, 'fighters', 4, 'line'], [49.5, 'boats', 2], [51, 'snake', 8, -1, -6], [52, 'heli', -1, 82, { only: ['standard', 'power'] }],  [50, 'sea', [-8, 8]], [53.5, 'heli', 1, 64],
    // rest 56-70: the stone city
    [56.5, 'pop', [[-10, 0], [4, 4]]], [58, 'turrets', [-16, 10]], [60.5, 'cross', 3, 1], [64, 'pop', [[-12, 0], [8, 3]]], [66, 'turrets', [-20, 2]], [67.5, 'fighters', 4, 'v'],
    // build 2 70-96: the terraces. Helicopters in pairs, drones, cargo over them
    [70.5, 'heli', 1, 60], [71.2, 'heli', -1, 82, { only: ['standard', 'power'] }], [73, 'pop', [[-16, 0], [-4, 3], [10, 1]]], [75.5, 'snake', 8, 1, 4], [77.5, 'turrets', [-18, 18]], [79, 'cargo', -1, 50], [81, 'heli', -1, 72], [83, 'pop', [[-20, 0], [-10, 2], [0, 4], [10, 2], [20, 0]]], [85.5, 'behind', 3],
    [87.5, 'heli', 1, 64, { only: ['standard', 'power'] }], [88.2, 'heli', -1, 64], [86.5, 'turrets', [-8, 8]], [91.5, 'cargo', 1, 58], [93, 'dive', 4], [84.5, 'pop', [[-14, 0], [14, 0]]], [94.5, 'sea', [-12, 12]],
    // peak 2 96-116: the lotus swamp. The tandem helicopter, seaplanes rising all around
    [96.5, 'tandem', -6], [98, 'sea', [-14, 0, 14]], [99.5, 'heli', 1, 84, { only: ['standard', 'power'] }], [100, 'cross', 4, 1], [101, 'boats', 2], [102.5, 'snake', 8, -1, 4], [104.5, 'sea', [-8, 8]], [106, 'cargo', -1, 44],  [109, 'sea', [-16, -4, 8]], [110.5, 'dive', 4], [111, 'boats', 2], [113.5, 'heli', -1, 70, { only: ['standard', 'power'] }],
    // rest 2 116-128: the village on the water
    [115.5, 'sea', [-6, 8]], [118, 'fuel', [[-1, 4, 0]]], [118, 'nests', [[-1, 10, 3]]], [118.5, 'boats', 2], [121, 'fighters', 4, 'v', -4], [122.5, 'fuel', [[1, 4, 0]]], [122.5, 'nests', [[1, 10, 3]]], [122, 'sea', [-5]], [123.5, 'heli', 1, 70], [126, 'snake', 6, -1, 4],
    // peak 3 128-160: the camp. Everything that flies lifts off from its pads
    [128, 'pop', [[-18, 0], [-6, 2], [6, 2], [18, 0]]], [129.5, 'heli', 1, 62], [130.2, 'heli', -1, 84, { only: ['standard', 'power'] }], [132, 'fuel', [[0, -12, 0], [0, 14, 4]]], [132, 'nests', [[0, -18, 3], [0, 20, 7]]], [133.5, 'cargo', 1, 48], [134, 'heli', -1, 88], [135.5, 'snake', 9, 1, 0], [137, 'turrets', [-18, 18]], [138, 'tandem', -6],
    [140, 'pop', [[-20, 0], [-10, 3], [10, 3], [20, 0]]], [142, 'behind', 4, { only: ['standard', 'power'] }], [144, 'heli', -1, 70],  [145.5, 'fuel', [[0, 0, 0]]], [145.5, 'nests', [[0, -6, 3], [0, 6, 3]]], [147, 'cargo', -1, 54], [149, 'heli', 1, 60], [149.7, 'heli', -1, 80], [151, 'pop', [[-14, 0], [0, 3], [14, 0]]],
    [152.5, 'snake', 10, 1, -4, { only: ['standard', 'power'] }], [154, 'turrets', [-10, 10]], [155, 'tandem', 6], [157, 'fighters', 5, 'line'],
    // the boss's escort: hidden guns and dumps on both banks
    [165, 'fuel', [[-1, 3, 0]]], [165, 'nests', [[-1, 7, 8]]], [172, 'fuel', [[1, 3, 0]]], [172, 'nests', [[1, 7, 8]]], [180, 'fuel', [[-1, 3, 0]]], [180, 'nests', [[-1, 7, 8]]], [188, 'fuel', [[1, 3, 0]]], [188, 'nests', [[1, 7, 8]]], [196, 'fuel', [[-1, 3, 0]]], [196, 'nests', [[-1, 7, 8]]],
  ],
});
// 夜の工業都市（順番は未定。LEVEL3_DESIGN.md）: 埠頭 → 石油の備蓄基地 → 操車場 → 旧市街 → 製鉄所 → 立体交差 → 高層街 → 発電所 → 高架道路
{
  const h = (x, z) => { let q = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  const B = [];
  // 埠頭: 桟橋ごとにコンテナの列と門形クレーン
  for (let k = -1; k < 4; k++) {
    const z0 = 44 * k; if (z0 > 120) break;
    for (let i = 0; i < 7; i++) if (h(i, k + 9) < 0.62) B.push([-28 + i * 8, z0 + 5, 2.5, 5, 3 + Math.floor(h(i, k) * 3), 'cont']);
    for (let i = 0; i < 7; i++) if (h(i + 20, k + 9) < 0.5) B.push([-25 + i * 8, z0 + 12, 2.5, 5, 3 + Math.floor(h(i + 3, k) * 3), 'cont']);
    B.push([k & 1 ? 12 : -14, z0 + 1, 9, 5, 12, 'crane']);
  }
  // 備蓄基地: 囲いの中の丸いタンク
  for (let zi = 8; zi < 18; zi++) for (let xi = 0; xi < 4; xi++) { const z = 17 * zi + 8.5; if (z > 142 && z < 300 && h(xi + 3, zi) < 0.6) B.push([-26 + 15 * xi, z - 3.5, 7, 7, 6 + Math.floor(h(xi, zi) * 4), 'tank']); }
  // 操車場: 止まっている貨車
  for (const [x, z, n] of [[-27, 318, 2], [-13, 330, 1], [15, 324, 2], [-20, 372, 2], [8, 378, 1], [22, 396, 2], [-27, 418, 1]]) for (let i = 0; i < n; i++) B.push([x + 1, z + i * 9, 3, 8, 4, 'cont']);
  // 旧市街: 曲がった小路のあいだの小さな屋根
  for (let z = 440; z < 548; z += 6) for (let x = -30; x < 28; x += 6) {
    const cx = x + 2, cz = z + 2, a = Math.abs(cx - 7 * Math.sin(cz * 0.07) - 5), b = Math.abs(cx + 14 - 5 * Math.sin(cz * 0.1 + 2)), c = Math.abs(((cz + 4 * Math.sin(cx * 0.15)) % 19 + 19) % 19 - 9);
    if (a > 4 && b > 3.6 && c > 3.2 && h(x, z) < 0.8) B.push([x, z, 3.5 + Math.floor(h(x, z + 1) * 3) * 0.5, 4, 3 + Math.floor(h(x + 1, z) * 3), 'row']);
  }
  // 製鉄所: 大きな工場棟と煙突
  for (const [x, z, w, d] of [[-29, 566, 10, 14], [13, 572, 9, 10], [-6, 590, 8, 9], [-29, 612, 9, 10], [16, 618, 11, 13], [-7, 650, 9, 10], [-29, 660, 11, 14], [17, 664, 10, 10], [-28, 706, 9, 14], [15, 700, 11, 14], [-6, 720, 8, 9]]) { B.push([x, z, w, d, 8, 'mill']); if (h(x, z) < 0.6) B.push([x + w + 0.5, z + 2, 1.5, 1.5, 18, 'chimney']); }
  // 高層街
  for (let zi = 41; zi < 47; zi++) for (let xi = 1; xi < 5; xi++) for (const [ox, oz] of [[6, 6], [13, 6], [6, 14], [13, 14]]) { const x = -60 + 20 * xi + ox, z = 22 * zi + oz, q = h(x, z); if (z > 922 && z < 1010 && x > -31 && x < 26 && q < 0.62) B.push([x, z, 5, 5.5, 8 + Math.floor(q * 19), 'block']); }
  // 発電所: 冷却塔、変圧所の建屋
  for (const [x, z] of [[-27, 1036], [16, 1060], [-26, 1098], [17, 1120], [-27, 1172], [16, 1196], [-26, 1226]]) B.push([x, z, 10, 10, 12, 'cooling']);
  for (const [x, z, w, d] of [[2, 1032, 6, 5], [-9, 1076, 6, 8], [4, 1128, 8, 5], [-8, 1180, 6, 5], [3, 1234, 7, 6]]) B.push([x, z, w, d, 6, 'mill']);
  for (let z = 1290; z < 1900; z += 13) for (const x of [-27, 18]) if (h(x, z) < 0.5) B.push([x, z, 6, 6, 4 + Math.floor(h(z, x) * 5), 'block']);
LEVELS.push({
  id: 'city', music: 'city', boss: 'train', difficulty: 1, side: 16,
  even: { rate: 0.8, speed: 0.9 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  bossHp: 1.1, // 0.8 until the bosses' own factor (BOSS_DIFF): it fell in 13 to 19 s. The boss
  bossShip: { standard: { rate: 1.2 }, fast: { rate: 0.95 }, power: { rate: 0.9 } }, // the train against each ship's shot: EMBER HAWK lost none where the others lost 1 to 2 lasts this much of what its parts were made with (META_DESIGN.md §7 step 4: shorter bosses)
  clear: true, roadOver: true,
  introduces: ['lamps', 'flak', 'sam', 'gyro', 'bats', 'jets', 'wing', 'blimp'], assumes: [],
  len: 220, cap: 230,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 220, 'boss']],
  bossT: 160, bossFlee: 45,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  look: { water: '#1d2e38', bank: ['#3a3c44', '#46484f'], ripple: [[0.2, 0.27, 0.34], [0.07, 0.11, 0.15]], crown: ['#16241e', '#1c2c24', '#26382c', '#304434'], light: [0.6, 0.64, 0.84], lightChar: [0.95, 0.96, 1.02] },
  road: [[-300, -100], [-300, 776], [0, 776], [0, 904], [-300, 904]],
  river: [[-60, 300], [1900, 300]],
  riverHalf: 3,
  ground: [[-64, 'dock'], [138, 'farm'], [306, 'rails'], [436, 'quarter'], [552, 'steel'], [756, 'inter'], [918, 'grid'], [1018, 'plant'], [1270, 'viaduct']],
  yards: [], runway: [-300, -10, -299, -9], branches: [],
  buildings: B,
  // lamps（探照灯の組と、その電源の変圧器）・flak（高射砲）・sam（発射機）: [x, 行の時刻の位置からのずれ]。探照灯には必ず電源がある
  script: [
    // intro 0-16: the docks. Autogyros, jet troopers; one searchlight and its flak
    [0.5, 'gyro', 3, -1, 70], [3, 'jets', [-16, 0, 16]], [5, 'lamps', [[-24, 0]], [-14, 4]], [6, 'flak', [[8, 8]]], [6.5, 'jets', [-8, 8]], [8, 'gyro', 3, 1, 84], [10.5, 'bats', 6, 1], [12.5, 'flak', [[-12, 0], [10, 0]]], [12, 'lamps', [[22, 0]], [14, -5]], [13.5, 'jets', [-20, -7, 7, 20]],
    // build 16-40: the tank farm. Lamps with flak; transformers; clouds of drones
    [16.5, 'gyro', 4, -1, 78], [19, 'lamps', [[-15, 0], [15, 4]], [0, -6]], [19.5, 'flak', [[0, 0]]], [20.5, 'jets', [-18, -6, 6, 18]], [22, 'bats', 8, -1], [25, 'lamps', [[-15, 4], [15, 4]], [0, -2]], [25.5, 'flak', [[-22, 12], [22, 12]]], [26.5, 'gyro', 4, 1, 72], [29, 'dive', 3], [30.5, 'jets', [-14, 0, 14]], [32, 'sam', [[0, 0]]], [33, 'bats', 8, 1], [35, 'lamps', [[0, 0]], [9, -4]], [35.5, 'flak', [[-15, 4], [15, 4]]], [36.5, 'gyro', 4, -1, 84], [38.5, 'jets', [-20, -7, 7, 20]],
    // peak 1 40-56: the marshalling yard. The flying wing, launchers
    [40.5, 'wing', 17], [41.5, 'sam', [[-12, 0], [14, 4]]], [43, 'jets', [-20, -10, 0, 10, 20], { from: 5 }], [44.5, 'gyro', 5, 1, 80], [46, 'lamps', [[-15, 0], [15, 0]], [0, -6]], [46.5, 'flak', [[-1, 0], [-25, 4]]], [48.5, 'bats', 9, -1], [50, 'sam', [[6, 0]]], [51, 'jets', [-16, -5, 5, 16]], [52.5, 'gyro', 5, -1, 74], [53.5, 'flak', [[20, 0], [-20, 0]]], [53, 'lamps', [[0, 0]], [10, -4]], [54, 'fighters', 4, 'line'],
    // rest 56-70: the old quarter. A lamp and its guns at a time, a transformer
    [57, 'lamps', [[-10, 0]], [0, -4]], [58, 'flak', [[12, 0]]], [59.5, 'jets', [-10, 10]], [62, 'lamps', [[-18, 0], [20, 4]], [2, -4]], [62.5, 'flak', [[-4, 4]]], [64.5, 'bats', 6, 1], [67, 'jets', [-14, 0, 14]], [67.5, 'sam', [[-18, 0]]],
    // build 2 70-96: the steelworks. The searchlight blimp; launchers in pairs
    [70.5, 'blimp', -1, 64], [72, 'jets', [-18, -6, 6, 18]], [73.5, 'flak', [[-14, 0], [8, 0]]], [75, 'gyro', 4, 1, 90], [77, 'sam', [[12, 4]]], [78.5, 'bats', 9, -1], [81, 'lamps', [[-14, 0], [8, 0]], [-3, -4]], [82, 'flak', [[-18, 0], [12, 0]]], [82.5, 'jets', [-20, -10, 0, 10, 20], { from: 5 }], [86.5, 'lamps', [[8, 0]], [-2, -4]], [87, 'flak', [[12, 4]]], [87.5, 'gyro', 5, -1, 80], [90.5, 'bats', 9, 1], [92, 'jets', [-16, 0, 16]], [93.5, 'cross', 3, 1],
    // peak 2 96-116: the interchange. Tanks on the road, wings, the blimp
    [96.5, 'blimp', 1, 58], [97.5, 'tanks', 3], [98, 'jets', [-20, -8, 8, 20], { from: 5 }], [99.5, 'flak', [[12, 0]]], [101, 'wing', 16], [102.5, 'gyro', 5, -1, 84], [104, 'sam', [[14, 0]]], [105, 'bats', 10, 1], [106.5, 'tanks', 2], [107, 'lamps', [[16, 4]], [6, -2]], [107.5, 'flak', [[-24, 0]]], [110, 'jets', [-16, 0, 16], { from: 5 }], [112, 'gyro', 5, 1, 78],
    // rest 2 116-128: the towers
    [116.5, 'jets', [-12, 0, 12]], [118, 'lamps', [[2, 0]], [-8, -4]], [118.5, 'flak', [[-18, 6], [22, 6]]], [120.5, 'bats', 7, -1], [123.2, 'lamps', [[22, 0]], [12, -3]], [124, 'gyro', 3, 1, 80], [126, 'jets', [-16, 16]],
    // peak 3 128-160: the power plant. Everything
    [128.5, 'gyro', 5, -1, 76], [129.5, 'lamps', [[-12, 0], [12, 0]], [0, -6]], [130, 'flak', [[-5, 2], [4, 6]]], [131, 'wing', 17], [132.5, 'jets', [-20, -10, 0, 10, 20], { from: 5 }], [134.5, 'sam', [[-14, 4]]], [136, 'bats', 10, 1], [138, 'blimp', -1, 60], [139.5, 'flak', [[10, 0]]], [140.5, 'gyro', 4, 1, 86], [144, 'jets', [-16, -5, 5, 16], { from: 5 }], [145, 'lamps', [[-10, 0], [12, 2]], [1, -4]], [146, 'flak', [[20, 0]]], [147.5, 'bats', 10, -1], [149.5, 'gyro', 5, -1, 78], [153, 'flak', [[-8, 0], [8, 0]]], [153.5, 'lamps', [[0, 4]], [0, -10]], [154.5, 'jets', [-20, -10, 0, 10, 20], { from: 5 }], [156.5, 'fighters', 5, 'line'],
  ],
});
}
// 凍土（順番は未定。LEVEL4_DESIGN.md）: 流氷 → 雪の針葉樹林 → 凍った湖 → 雪の駅 → 氷河 → 凍った網状の川 → 採石場 → 雪の航空基地 → 凍った湾
{
  const h = (x, z) => { let q = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  const B = [];
  // 雪の林: 小屋
  for (const [x, z] of [[-26, 160], [17, 176], [-8, 214], [21, 232], [-27, 262], [12, 286]]) B.push([x, z, 4.5, 4, 5, 'snowhouse']);
  // 雪の駅: 線路の西に町、東に倉庫
  for (let z = 442; z < 548; z += 8) for (const x of [-29, -22, -15]) if (h(x, z) < 0.62) B.push([x, z, 4 + Math.floor(h(x, z + 1) * 3) * 0.5, 4.5, 4 + Math.floor(h(x + 1, z) * 4), 'snowhouse']);
  for (const [x, z, d] of [[18, 446, 14], [19, 472, 10], [18, 498, 16], [19, 528, 12]]) B.push([x, z, 9, d, 6, 'snowhouse']);
  // 採石場: 小屋と選鉱場
  for (const [x, z, w, d, t] of [[18, 932, 7, 6, 6], [-29, 958, 6, 7, 6], [-3, 978, 5, 5, 9], [20, 990, 7, 8, 6], [-28, 1004, 7, 6, 5]]) B.push([x, z, w, d, t, 'snowhouse']);
  // 航空基地: 格納庫
  for (const [x, z] of [[-27, 1036], [-27, 1090], [19, 1070], [19, 1126], [-27, 1152], [19, 1182], [-27, 1218], [19, 1236]]) B.push([x, z, 8, 9, 7, 'hangar']);
LEVELS.push({
  id: 'snow', music: 'snow', boss: 'walker', difficulty: 1, side: 16,
  bossHp: 1.25, // with the bosses' own factor (BOSS_DIFF): it fell in 17 to 24 s
  bossShip: { fast: { rate: 0.85 }, power: { rate: 1.15 } }, // the walker: GALE FALCON lost the most, IRON CONDOR the least
  even: { rate: 0.75 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  clear: true, ice: true,
  introduces: ['ski', 'glide', 'link', 'lance', 'swift', 'tilt', 'sleds', 'sub'], assumes: [],
  len: 220, cap: 230,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 220, 'boss']],
  bossT: 160, bossFlee: 45,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  look: { water: '#14242e', bank: ['#4b463f', '#57524a'], ripple: [[0.14, 0.22, 0.27], [0.05, 0.09, 0.12]], crown: ['#1d2e36', '#26383f', '#5a6672', '#7e8996'], light: [0.61, 0.64, 0.71], lightChar: [0.97, 0.98, 1.02] },
  road: [[-300, -100], [-300, 4000]],
  river: [[-60, 300], [1900, 300]],
  riverHalf: 3,
  ground: [[-64, 'pack'], [138, 'taiga'], [306, 'icelake'], [436, 'station'], [552, 'glacier'], [756, 'braids'], [918, 'quarry'], [1018, 'snowbase'], [1262, 'bay']],
  yards: [], runway: [-300, -10, -299, -9], branches: [],
  buildings: B,
  // sleds（そり戦車の組と、弾薬そり）・sub（潜水艦）: [x, 行の時刻の位置からのずれ]、glide: [降りる x, 降りる画面の y]
  script: [
    // intro 0-16: pack ice. Delta gliders, ski planes, a first group of sledges, a submarine
    [0.5, 'swift', 4, -1, 150], [2.5, 'ski', [-10, 8]], [4.5, 'sleds', [[0, 0], [-9, 3], [9, 3]], [0, 9]], [5.5, 'swift', 4, 1, 160, { only: ['standard', 'power'] }], [8, 'link', -6, 10], [7, 'sleds', [[0, 0], [9, 3]], [0, 9]], [9.5, 'sub', [[8, 0]]], [10.5, 'ski', [-14, 2, 15]], [13.5, 'swift', 4, -1, 150],
    // build 16-40: the forest. Assault gliders, wires, interceptors
    [16.5, 'glide', [[-12, 92], [10, 110]], { only: ['standard', 'power'] }], [18.5, 'lance', [-8]], [20, 'swift', 4, 1, 160], [22, 'link', 8, 11], [24, 'glide', [[-18, 90], [0, 120], [16, 96]], { only: ['standard', 'power'] }], [26, 'sleds', [[0, 0], [9, 3]], [0, 9]], [27, 'lance', [10, -10]], [29.5, 'swift', 5, -1, 140, { from: 4 }], [31, 'fighters', 4, 'line'], [33, 'ski', [-16, 0, 16]], [34.5, 'link', -8, 12], [36.5, 'lance', [-14, 0, 14]], [38, 'glide', [[-8, 100], [14, 88]], { only: ['standard', 'power'] }], [39, 'sleds', [[0, 0], [-9, 3], [9, 3]], [0, 9]], [39, 'swift', 4, 1, 150],
    // peak 1 40-56: the frozen lake. Sledges in groups, submarines, the tilt-rotor
    [42, 'ski', [-18, -6, 6, 18]], [43.5, 'tilt', 1, { only: ['standard', 'power'] }], [44, 'sub', [[-16, 0]]], [42.5, 'sleds', [[0, 0]], [-4, 9]], [46, 'sleds', [[0, 0], [-9, 3], [9, 3]], [2, 9]], [48, 'link', 0, 13], [49.5, 'swift', 6, -1, 150], [51.5, 'ski', [-12, 0, 12]], [52.5, 'swift', 4, 1, 150], [54, 'lance', [-12, 12], { only: ['standard', 'power'] }],
    // rest 56-70: the station. Turrets, gliders among the houses
    [57, 'turrets', [4, 10]], [58.5, 'swift', 4, 1, 150], [60, 'glide', [[-4, 100]], { only: ['standard', 'power'] }], [62, 'turrets', [5, 9]], [64, 'link', -4, 10], [66, 'lance', [-6, 8]], [67.5, 'swift', 4, -1, 160], [68.5, 'turrets', [6]],
    // build 2 70-96: the glacier. Interceptors in threes, pairs of wires, gliders in numbers
    [70.5, 'lance', [-14, 0, 14], { only: ['standard', 'power'] }], [72.5, 'glide', [[-16, 88], [2, 112], [18, 92]]], [75, 'link', -12, 9], [75.5, 'link', 12, 9], [77.5, 'swift', 6, 1, 150, { only: ['standard', 'power'] }], [79.5, 'ski', [-16, -4, 8, 18]], [81.5, 'tilt', -1], [83, 'glide', [[-10, 120], [12, 96]]], [85, 'lance', [10, -10, 0], { only: ['standard', 'power'] }], [87, 'swift', 6, -1, 140, { from: 4 }], [89, 'cross', 3, 1, { only: ['standard', 'power'] }], [89.5, 'link', 0, 13], [91.5, 'glide', [[-18, 90], [-4, 116], [14, 92]]], [93.5, 'lance', [-12, 12], { only: ['standard', 'power'] }],
    // peak 2 96-116: the braided river. Sledges on every ribbon, submarines, the tilt-rotor
    [92.5, 'sleds', [[0, 0], [9, 3]], [0, 9]], [96.5, 'sleds', [[0, 0], [-9, 3]], [6, 9]], [98, 'swift', 6, 1, 150], [99.5, 'tilt', 1], [100.5, 'sub', [[-6, 0]]], [101, 'ski', [-18, -6, 6, 18]], [99, 'sleds', [[0, 0], [9, 3]], [-6, 9]], [102.5, 'sleds', [[0, 0], [9, 3]], [0, 9]], [104, 'lance', [-10, 10], { only: ['standard', 'power'] }], [105.5, 'link', -10, 10], [106, 'sleds', [[0, 0], [9, 3]], [0, 9]], [107.5, 'dive', 2], [109, 'glide', [[-14, 96], [14, 96]], { only: ['standard', 'power'] }], [110, 'tilt', -1], [110.5, 'swift', 6, -1, 150], [112, 'ski', [-12, 4, 18]], [113.5, 'link', 8, 11],
    // rest 2 116-128: the quarry
    [116.5, 'turrets', [-18, 16]], [118, 'swift', 4, 1, 150, { only: ['standard', 'power'] }], [120, 'glide', [[0, 100]]], [121.5, 'link', 6, 10], [123.5, 'turrets', [-6, 20]], [125, 'lance', [0, -10], { only: ['standard', 'power'] }], [126.5, 'swift', 4, -1, 150],
    // peak 3 128-160: the air base. Everything
    [128.5, 'ski', [-16, 0, 16]], [130, 'lance', [-14, 14]], [131.5, 'tilt', -1, { only: ['standard', 'power'] }], [133, 'glide', [[-18, 90], [0, 116], [18, 90]]], [135, 'swift', 7, 1, 150, { from: 4 }], [136.5, 'sleds', [[0, 0], [9, 3]], [0, 9]], [138, 'link', -10, 10], [138.5, 'link', 11, 10], [140.5, 'lance', [0, -12, 12]], [142.5, 'ski', [-18, -6, 6, 18]], [144, 'glide', [[-12, 100], [12, 100]]], [145.5, 'tilt', 1, { only: ['standard', 'power'] }], [147.5, 'swift', 7, -1, 140], [149, 'behind', 3, { only: ['standard', 'power'] }], [150.5, 'sleds', [[0, 0], [-9, 3], [9, 3]], [0, 9]], [152, 'link', 0, 13], [153.5, 'lance', [-14, 14, 0]], [155.5, 'glide', [[-16, 92], [16, 92]]], [157, 'swift', 6, 1, 150, { only: ['standard', 'power'] }],
    // the boss's escort on the bay: interceptors only (the scroll may stand still, and what is on the ground would stay)
    [166, 'swift', 3, 1, 160], [177, 'swift', 3, -1, 150, { only: ['standard', 'power'] }], [190, 'swift', 3, 1, 150],
  ],
});
}
// 砂漠の採掘基地（順番は未定。LEVEL5_DESIGN.md）: 三日月砂丘 → 赤い台地 → 塩原 → オアシス → 油田 → 蒸発池 → 太陽光の列 → 発射場 → 砂の海
{
  const B = [];
  // 赤い台地: 見張り小屋
  for (const [x, z] of [[-27, 168], [22, 206], [-28, 250], [23, 284]]) B.push([x, z, 5, 5, 5, 'mud']);
  // オアシス: 日干しれんがの家
  for (const [x, z, w, d, t] of [[19, 440, 6, 6, 5], [22, 452, 6, 7, 6], [-29, 446, 6, 7, 5], [20, 470, 7, 6, 4], [-28, 462, 5, 5, 6], [23, 488, 5, 6, 6], [-29, 494, 7, 6, 5], [20, 506, 6, 8, 5], [-28, 516, 6, 6, 6], [22, 526, 6, 6, 4], [-29, 536, 6, 6, 5], [19, 540, 8, 5, 5]]) B.push([x, z, w, d, t, 'mud']);
  // 油田: やぐらと貯蔵タンク
  for (const [x, z] of [[-24, 582], [2, 626], [-24, 670], [2, 714]]) B.push([x, z, 4, 4, 14, 'crane']);
  for (const [x, z] of [[20, 570], [25, 576], [-10, 612], [20, 658], [25, 664], [-10, 700], [-5, 706], [21, 738]]) B.push([x, z, 4.5, 4.5, 6, 'tank']);
  // 発射場: 組立棟と塔
  for (const [x, z, w, d, t, k] of [[-28, 1036, 9, 12, 8, 'hangar'], [19, 1074, 9, 10, 8, 'hangar'], [-27, 1108, 3, 3, 14, 'tower'], [25, 1140, 3, 3, 14, 'tower'], [-28, 1160, 9, 12, 8, 'hangar'], [19, 1200, 9, 10, 8, 'hangar'], [-27, 1234, 3, 3, 14, 'tower']]) B.push([x, z, w, d, t, k]);
LEVELS.push({
  id: 'desert', music: 'desert', boss: 'drill', difficulty: 1, side: 16,
  bossHp: 0.9, // with the bosses' own factor (BOSS_DIFF): it fell in 17 to 26 s; at 1.0 EMBER HAWK let it get away
  bossShip: { standard: { rate: 0.8 }, power: { fan: 1 } }, // the drill: its fans reach EMBER HAWK most; the rate is at its cap for the others
  even: { rate: 0.95 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  clear: true,
  introduces: ['orni', 'sails', 'spin', 'scis', 'clam', 'moth', 'wells', 'buggies'], assumes: [],
  len: 220, cap: 230,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 220, 'boss']],
  bossT: 160, bossFlee: 45,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  // 風: [時刻, 強さ]（敵弾にかかる横向きの加速 px/s²。右が正。1.5 秒かけて移る）
  wind: [[0, 0], [4, 16], [16, -18], [28, 18], [40, 24], [48, -24], [56, 0], [62, 16], [70, -22], [80, 22], [88, -20], [96, 26], [106, -26], [116, 0], [120, -16], [128, 26], [139, -28], [150, 28], [159, 0], [164, 22], [172, -22], [180, 22], [188, -22], [196, 22]],
  look: { water: '#24464c', bank: ['#5d553f', '#6b6048'], ripple: [[0.25, 0.4, 0.4], [0.1, 0.2, 0.2]], crown: ['#26351f', '#2f4126', '#3a4d2d', '#475a36'], palms: 0.75, dead: 0.74, light: [0.9, 0.875, 0.82], lightChar: [1.02, 1, 0.97] },
  road: [[-300, -100], [-300, 4000]],
  river: [[-60, 300], [1900, 300]],
  riverHalf: 3,
  ground: [[-64, 'dunes'], [138, 'mesa'], [306, 'salt'], [436, 'oasis'], [552, 'oilfield'], [756, 'ponds'], [918, 'solar'], [1018, 'launch'], [1262, 'erg']],
  yards: [], runway: [-300, -10, -299, -9], branches: [],
  buildings: B,
  // wells（油井）: [x, 行の時刻の位置からのずれ]、buggies: 台数, 行の時刻の画面の中心からの z, 向き（1 は左から右）
  script: [
    // intro 0-16: dunes. Ornithopters, hang gliders, the first well
    [0.5, 'orni', 4, 84, -6], [3.5, 'sails', 3, 70, -1], [5, 'wells', [[-15, 0]]], [5.5, 'buggies', 2, 24, 1], [7, 'orni', 5, 78, 8], [9.5, 'sails', 4, 80, -1], [11, 'scis', 1, 90], [12.5, 'buggies', 2, 18, -1], [13.5, 'orni', 4, 90, 0],
    // build 16-40: red mesas. Whirligigs, scissors, pods
    [16, 'spin', 0, 80], [18.5, 'scis', 2, 84], [20, 'wells', [[16, 0]]], [21, 'sails', 4, 70, 1], [23, 'buggies', 3, 22, 1], [24, 'clam', [-14, 12], 80], [26.5, 'orni', 4, 84, -8], [28.5, 'spin', -12, 70], [30, 'wells', [[-18, 0], [4, 8]]], [30.5, 'sails', 4, 76, -1], [33, 'buggies', 2, 20, -1], [34, 'scis', 2, 90], [35.5, 'clam', [0], 76], [37.5, 'orni', 5, 86, 4],
    // peak 1 40-56: the salt flat. Everything so far, and the great ornithopter
    [40.5, 'sails', 5, 70, -1], [42, 'wells', [[-18, 0], [16, 6]]], [42.5, 'moth', -10], [45, 'buggies', 3, 18, 1], [46.5, 'scis', 2, 96], [48.5, 'orni', 5, 88, 0], [50, 'spin', 12, 72], [51.5, 'sails', 5, 74, 1], [52, 'wells', [[14, 0]]], [53.5, 'clam', [-12, 10], 84], [54.5, 'fighters', 4, 'line'],
    // rest 56-70: the oasis
    [57, 'turrets', [4, 12]], [58.5, 'orni', 4, 84, -4], [61.5, 'sails', 4, 80, -1], [63, 'turrets', [-20, 12]], [64.5, 'spin', 4, 84], [67, 'scis', 1, 90], [68.5, 'buggies', 2, 20, -1],
    // build 2 70-96: the oil field. Wells in numbers
    [70.5, 'wells', [[14, 0], [-12, 8]]], [71, 'clam', [-16, 0, 16], 78], [73, 'sails', 5, 74, 1], [75, 'buggies', 3, 22, 1], [76.5, 'orni', 5, 84, 8], [79, 'wells', [[-13, 0]]], [79.5, 'spin', -14, 70], [80.5, 'spin', 14, 80], [83, 'scis', 2, 86], [85, 'wells', [[14, 0], [-12, 6]]], [86, 'sails', 5, 72, -1], [87.5, 'moth', 12], [89.5, 'buggies', 3, 18, -1], [91.5, 'clam', [-12, 12], 82], [93.5, 'cross', 3, 1], [94.5, 'orni', 5, 90, -4],
    // peak 2 96-116: evaporation ponds
    [96.5, 'sails', 6, 70, 1], [97.5, 'wells', [[18, 0], [-18, 4]]], [98.5, 'buggies', 3, 20, 1], [100, 'spin', 0, 70], [101.5, 'scis', 3, 84], [104.5, 'clam', [-13], 80], [105, 'wells', [[-17, 0], [12, 6]]], [102.5, 'moth', 0], [107, 'orni', 6, 88, 0], [109, 'sails', 5, 72, -1], [110.5, 'buggies', 3, 16, -1], [112.5, 'dive', 3],
    // rest 2 116-128: solar panels
    [116.5, 'turrets', [-16, 14]], [118, 'orni', 4, 84, 6], [121, 'sails', 4, 78, 1], [122.5, 'turrets', [-4, 20]], [124, 'clam', [0], 80],
    // peak 3 128-160: the launch site. Everything
    [128.5, 'sails', 6, 70, -1], [129, 'wells', [[-16, 0], [14, 6]]], [130.5, 'spin', -12, 70], [131.5, 'spin', 12, 82], [133.5, 'buggies', 3, 20, 1], [135, 'orni', 6, 86, 0], [137, 'wells', [[12, 0]]], [137.5, 'moth', -12], [140, 'scis', 3, 86], [142.5, 'sails', 6, 74, 1], [143.5, 'wells', [[-18, 0], [16, 4]]], [144.5, 'clam', [-16, 0, 16], 78], [146.5, 'buggies', 3, 16, -1], [151, 'orni', 5, 90, 0], [149.5, 'spin', 0, 74], [151, 'wells', [[-14, 0]]], [148, 'moth', 10], [153.5, 'sails', 5, 72, -1], [155.5, 'scis', 2, 90], [157, 'behind', 3],
    // with the boss: wells on the sand sea, sails with the wind
    [163, 'wells', [[-20, 0]]], [170, 'wells', [[20, 0]]], [174, 'sails', 4, 70, 1], [178, 'wells', [[-18, 0]]], [186, 'wells', [[18, 0]]], [190, 'sails', 4, 70, -1],
    // POWERFUL: its own groups, the same again from the other side 1.1 s later (tools/ship-marks.cjs)
    [12.1, 'scis', 1, 90, { only: ['power'] }], [27.6, 'orni', 4, 84, 8, { only: ['power'] }], [43.6, 'moth', 10, { only: ['power'] }], [55.6, 'fighters', 4, 'line', { only: ['power'] }], [77.6, 'orni', 5, 84, -8, { only: ['power'] }], [88.6, 'moth', -12, { only: ['power'] }], [102.6, 'scis', 3, 84, { only: ['power'] }], [119.1, 'orni', 4, 84, -6, { only: ['power'] }], [138.6, 'moth', 12, { only: ['power'] }], [152.1, 'orni', 5, 90, 0, { only: ['power'] }],
    // POWERFUL: end
  ],
});
}
// 港と艦隊（順番は未定。LEVEL6_DESIGN.md）: コンテナ港 → 造船所 → 停泊地 → 漁村 → 石油桟橋 → 岩礁 → 軍港 → 荒れる海 → 海藻の瀬戸
{
  const B = [];
  // コンテナ港: 起重機と倉庫
  for (const [x, z] of [[-24, 22], [20, 46], [-25, 78], [21, 104], [-24, 124]]) B.push([x, z, 4, 5, 13, 'crane']);
  for (const [x, z, w, d] of [[22, 70, 7, 10], [-29, 98, 7, 10]]) B.push([x, z, w, d, 6, 'warehouse']);
  // 造船所: 門形起重機と工場
  for (const [x, z] of [[-14, 160], [11, 176], [-14, 216], [11, 232], [-14, 272], [11, 288]]) B.push([x, z, 4, 4, 14, 'crane']);
  for (const [x, z, w, d] of [[22, 150, 8, 11], [-30, 190, 8, 11], [22, 260, 8, 11]]) B.push([x, z, w, d, 7, 'mill']);
  // 漁村: 家
  for (const [x, z, w, d, t] of [[16, 444, 5, 4, 5], [22, 452, 5, 5, 6], [16, 462, 4, 5, 5], [23, 470, 5, 4, 4], [17, 482, 5, 5, 6], [23, 494, 5, 5, 5], [16, 504, 5, 4, 5], [22, 514, 6, 5, 6], [17, 526, 4, 4, 5], [24, 534, 4, 5, 5]]) B.push([x, z, w, d, t, 'house']);
  // 石油桟橋: 貯蔵タンク
  for (const [x, z] of [[-9.5, 590], [22, 610], [-9.5, 650], [22, 670], [-9.5, 710], [22, 730]]) B.push([x, z, 3.6, 3.6, 5, 'tank']);
  // 軍港: 潜水艦庫と建屋
  for (const [x, z, w, d, t] of [[23, 930, 8, 14, 7], [-31, 950, 8, 14, 7], [23, 976, 8, 14, 7], [-31, 996, 8, 14, 7]]) B.push([x, z, w, d, t, 'hangar']);
LEVELS.push({
  id: 'harbour', music: 'harbour', boss: 'battleship', difficulty: 1, side: 16,
  bossHpShip: { fast: 0.6 }, // GALE FALCON's narrow shot reaches only the casemates in line: the battleship lasted 47 s against 29 s and got away in half the runs
  even: { rate: 0.85 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  clear: true,
  introduces: ['dest', 'barge', 'pt', 'hop', 'broad', 'zig', 'tow', 'ferry'], assumes: [],
  len: 220, cap: 230,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 220, 'boss']],
  bossT: 160, bossFlee: 45,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  look: { water: '#1f4852', bank: ['#75694f', '#6c6049'], ripple: [[0.155, 0.27, 0.3], [0.1, 0.2, 0.23]], crown: ['#22331f', '#2b3f27', '#36492f', '#425638'], light: [0.99, 0.93, 0.9], lightChar: [1.02, 1.02, 1.02] },
  road: [[-300, -100], [-300, 4000]],
  river: [[-60, 300], [1900, 300]],
  riverHalf: 3,
  ground: [[-64, 'port'], [138, 'yard'], [306, 'roads'], [436, 'fishing'], [552, 'jetty'], [756, 'reef'], [918, 'naval'], [1018, 'storm'], [1262, 'kelp']],
  yards: [], runway: [-300, -10, -299, -9], branches: [],
  buildings: B,
  // dest（駆逐艦）・pt（魚雷艇）: [x, 行の時刻の位置からのずれ]（水のある所へ寄る）、barge: x, 機数
  script: [
    // intro 0-16: the container port. Racers, bombers, torpedo boats, the first destroyer
    [0.5, 'zig', 4, -8, 1], [2.5, 'pt', [[0, 0], [5, 10]]], [4, 'zig', 4, 10, -1, { only: ['standard', 'power'] }], [5.5, 'hop', [0]], [7.5, 'dest', [[0, 0]]], [8.5, 'zig', 4, 0, 1], [11, 'barge', 0, 3], [13, 'hop', [-8]], [14.5, 'zig', 4, 8, -1, { only: ['standard', 'power'] }],
    // build 16-40: the shipyard. Barges, broadside gunships, tugs
    [16.5, 'tow', -1, 64], [18.5, 'pt', [[-3, 0], [3, 9]]], [20, 'broad', 1], [22, 'zig', 4, -10, 1], [24, 'barge', 0, 4], [25.5, 'hop', [-10, 10], { only: ['standard', 'power'] }], [28, 'tow', 1, 60], [30, 'zig', 4, 12, -1], [31.5, 'broad', -1], [33.5, 'pt', [[2, 0]]], [35, 'fighters', 3, 'v', -6, { only: ['standard', 'power'] }], [36.5, 'hop', [6]], [37, 'dest', [[0, 0]]], [38.5, 'tow', -1, 70],
    // peak 1 40-56: the roads. Destroyers side by side
    [40.5, 'zig', 4, -12, 1], [41.5, 'dest', [[-13, 0]]], [43.5, 'hop', [-12, 12], { only: ['standard', 'power'] }], [45.5, 'ferry', 1], [47, 'pt', [[-6, 0], [8, 6]]], [48.5, 'zig', 4, 10, -1], [49, 'barge', -14, 4], [51, 'broad', 1], [52.5, 'dest', [[6, 0]]], [53, 'tow', -1, 60], [54, 'dive', 3, { only: ['standard', 'power'] }],
    // rest 56-70: the fishing village
    [57, 'turrets', [17, 22]], [58.5, 'zig', 4, -10, 1], [60.5, 'zig', 3, 0, 1], [62, 'hop', [0]], [61, 'turrets', [19, 24]], [65.5, 'tow', 1, 72, { only: ['standard', 'power'] }], [67.5, 'zig', 4, 8, -1],
    // build 2 70-96: the oil jetties
    [70, 'pt', [[-16, 0], [12, 6]]], [71, 'broad', -1], [72.5, 'hop', [-12, 0, 12]], [75, 'zig', 4, -8, 1, { only: ['standard', 'power'] }], [76, 'barge', 10, 4], [78.5, 'tow', -1, 60], [80, 'pt', [[10, 0], [-18, 8]]], [81.5, 'ferry', -1], [84, 'zig', 4, 10, -1], [86, 'hop', [-8, 10], { only: ['standard', 'power'] }], [87.5, 'dest', [[10, 0]]], [88, 'broad', 1], [90, 'tow', 1, 64], [91.5, 'cross', 3, 1], [93, 'behind', 3, { only: ['standard', 'power'] }], [94, 'pt', [[-16, 0]]],
    // peak 2 96-116: the reef
    [96.5, 'dest', [[-12, 0], [12, 4]]], [97, 'hop', [-14, 14]], [99, 'zig', 4, -12, 1], [100.5, 'barge', 0, 5], [102, 'broad', 1], [103.5, 'tow', -1, 58, { only: ['standard', 'power'] }], [107.5, 'pt', [[-8, 0], [8, 6]]], [106, 'ferry', 1], [107.5, 'zig', 4, 12, -1], [110, 'hop', [0, 12]], [112, 'dive', 3], [113, 'tow', 1, 62, { only: ['standard', 'power'] }],
    // rest 2 116-128: the naval base
    [116.5, 'turrets', [-25, 25]], [118, 'zig', 4, 6, -1], [119.5, 'dest', [[0, 0]]], [121.5, 'hop', [-6]], [120.5, 'turrets', [-25, 25]], [124.5, 'cross', 3, -1],
    // peak 3 128-160: the stormy sea. The fleet
    [128.5, 'dest', [[-14, 0], [14, 8]]], [129.5, 'zig', 4, 0, 1, { only: ['standard', 'power'] }], [131.5, 'broad', -1], [133, 'hop', [8]], [134.5, 'barge', 0, 4], [136.5, 'ferry', -1], [137.5, 'tow', 1, 58], [138.5, 'pt', [[-10, 0], [10, 6]]], [140, 'zig', 4, 12, -1, { only: ['standard', 'power'] }], [141, 'dest', [[-6, 0]]], [143.5, 'hop', [8, -10]], [145.5, 'broad', 1], [147.5, 'dest', [[14, 0]]], [149, 'zig', 4, -12, 1], [150.5, 'tow', -1, 60, { only: ['standard', 'power'] }], [151.5, 'pt', [[0, 0]]], [153, 'hop', [0]], [154, 'behind', 3], [156, 'fighters', 4, 'line'],
    // with the boss: torpedo boats and tugs
    [172, 'pt', [[-8, 0]]], [178, 'tow', 1, 150, { only: ['standard', 'power'] }], [186, 'pt', [[8, 0]]], [193, 'tow', -1, 150],
    // POWERFUL: its own groups, the same again from the other side 1.1 s later (tools/ship-marks.cjs)
    [29.1, 'tow', -1, 60, { only: ['power'] }], [85.1, 'zig', 4, -10, 1, { only: ['power'] }], [138.6, 'tow', -1, 58, { only: ['power'] }],
    // POWERFUL: end
  ],
});
}
// 空中艦隊（最終面。LEVEL7_DESIGN.md）: 夜の野 → 浮き桟橋 → 夜の街 → 給油艦の甲板 → 梁 → 夜の海岸 → 空母の甲板 → 空の港 → 旗艦
LEVELS.push({
  id: 'fleet', music: 'fleet', boss: 'ark', bossMusic: 'final', difficulty: 1, side: 16,
  even: { rate: 0.88 }, // this level's evening-out (META_DESIGN.md §2): times the position's and the ship's values
  bossHp: 0.7, // the boss lasts this much of what its parts were made with (META_DESIGN.md §7 step 4: shorter bosses)
  clear: true, sky: true,
  introduces: ['squad', 'tort', 'split', 'mimic', 'beat', 'carr', 'aa'], assumes: [],
  len: 290, cap: 310,
  sections: [['導入', 0, 16, 'build'], ['展開', 16, 40, 'build'], ['山場1', 40, 56, 'peak'], ['休み', 56, 70, 'rest'], ['展開2', 70, 96, 'build'],
    ['山場2', 96, 116, 'peak'], ['休み2', 116, 128, 'rest'], ['山場3', 128, 160, 'peak'], ['ボス', 160, 290, 'boss']],
  bossT: 160, bossFlee: 130,
  curve: { tier: [[0, 1], [40, 2], [128, 3]], behindShot: [[0, 125]] },
  look: { water: '#22304a', bank: ['#4a4d59', '#43464f'], ripple: [[0.2, 0.25, 0.35], [0.1, 0.13, 0.2]], crown: ['#26351f', '#2f4126', '#3a4d2d', '#475a36'], dead: 0.62, light: [0.86, 0.88, 0.98], lightChar: [1, 1.01, 1.05] },
  road: [[-300, -100], [-300, 4000]],
  river: [[-60, 300], [1900, 300]],
  riverHalf: 3,
  ground: [[-64, 'nightland'], [138, 'docks'], [306, 'nightcity'], [436, 'tanker'], [552, 'girders'], [756, 'nightcoast'], [918, 'flat'], [1018, 'skyport'], [1288, 'ark']],
  yards: [], runway: [-300, -10, -299, -9], branches: [],
  buildings: [],
  // squad: 編隊の種類, 数, x, 向き（指揮機つき）。aa（甲板砲）: [x, 行の時刻の位置からのずれ]
  script: [
    // intro 0-16: the night land. Splitters, shield bearers, the first commander
    [0.5, 'split', [-12, 12]], [2.5, 'tort', 3, 0], [5, 'squad', 'disc', 6, 0], [8.5, 'split', [0]], [10, 'mimic', 2], [13, 'tort', 4, 4], [14.5, 'split', [-10, 10]],
    // build 16-40: floating docks. Mirrors, stairs
    [16.5, 'beat', 4, 1], [19.5, 'split', [-14, 0, 14]], [21.5, 'squad', 'tort', 4, 0], [25, 'mimic', 2], [27, 'beat', 5, -1], [29.5, 'split', [-8, 8]], [31, 'squad', 'disc', 7, 8], [34.5, 'tort', 4, -6], [36, 'mimic', 3], [38, 'split', [-12, 12]],
    // peak 1 40-56: over the night city. The sky carrier
    [40.5, 'carr', -8], [43, 'beat', 5, 1], [45.5, 'split', [12, -4]], [47, 'squad', 'mimic', 3, 0], [50, 'tort', 5, 0], [52, 'squad', 'disc', 6, -8], [54, 'split', [-14, 14]],
    // rest 56-70: the tanker's deck. Deck guns
    [55, 'aa', [[-14, 0], [14, 6]]], [58, 'split', [0]], [58.5, 'aa', [[-6, 0]]], [60, 'turrets', [-18, 18]], [61, 'aa', [[14, 0]]], [63, 'mimic', 2], [65.5, 'tort', 3, 0], [68, 'split', [-10, 10]],
    // build 2 70-96: girders. Squadrons of every kind
    [70.5, 'squad', 'beat', 5, 0, 1], [73.5, 'split', [-10, 10]], [75.5, 'squad', 'tort', 5, 0], [79, 'mimic', 3], [81, 'carr', 8], [83.5, 'split', [-14, 0]], [85.5, 'squad', 'disc', 7, 0], [89, 'beat', 5, -1], [91, 'behind', 3], [92.5, 'tort', 4, 6], [94.5, 'split', [12, -12]],
    // peak 2 96-116: the coast at night
    [96.5, 'squad', 'mimic', 3, 0], [98.5, 'tort', 3, 0], [100.5, 'squad', 'beat', 5, 0, -1], [103, 'split', [-12, 12]], [104.5, 'carr', 0], [106.5, 'dive', 3], [108, 'squad', 'disc', 8, 0], [111.5, 'split', [-6, 10]], [113.5, 'cross', 3, 1],
    // rest 2 116-128: the carrier's deck
    [114.5, 'aa', [[-14, 0], [18, 0]]], [117, 'aa', [[-20, 0]]], [118, 'tort', 3, 0], [119, 'turrets', [-21, 21]], [120, 'aa', [[16, 0]]], [121.5, 'split', [0]], [124, 'mimic', 2],
    // peak 3 128-160: the sky port. The fleet
    [128.5, 'squad', 'tort', 5, 0], [130.5, 'split', [-14, 14]], [132, 'carr', -10], [134.5, 'squad', 'disc', 8, 6], [137, 'beat', 5, 1], [139, 'mimic', 3], [141, 'squad', 'split', 2, 0], [145, 'squad', 'beat', 5, 0, -1], [147.5, 'carr', 10], [149.5, 'split', [-10, 4]], [151, 'squad', 'mimic', 3, 0], [153.5, 'behind', 3], [155, 'tort', 3, 0],
    // with the flagship: deck guns on the way
    [164, 'aa', [[-18, 0], [18, 6]]],
    // POWERFUL: its own groups, the same again from the other side 1.1 s later (tools/ship-marks.cjs)
    [3.6, 'tort', 3, 0, { only: ['power'] }], [11.1, 'mimic', 2, { only: ['power'] }], [15.6, 'split', [10, -10], { only: ['power'] }], [26.1, 'mimic', 2, { only: ['power'] }], [30.6, 'split', [8, -8], { only: ['power'] }], [39.1, 'split', [12, -12], { only: ['power'] }], [46.6, 'split', [-12, 4], { only: ['power'] }], [55.1, 'split', [14, -14], { only: ['power'] }], [66.6, 'tort', 3, 0, { only: ['power'] }], [74.6, 'split', [10, -10], { only: ['power'] }], [90.1, 'beat', 5, 1, { only: ['power'] }], [93.6, 'tort', 4, -6, { only: ['power'] }], [99.6, 'tort', 3, 0, { only: ['power'] }], [112.6, 'split', [6, -10], { only: ['power'] }], [119.1, 'tort', 3, 0, { only: ['power'] }], [131.6, 'split', [14, -14], { only: ['power'] }], [140.1, 'mimic', 3, { only: ['power'] }], [154.6, 'behind', 3, { only: ['power'] }],
    // POWERFUL: end
  ],
});
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : this);
