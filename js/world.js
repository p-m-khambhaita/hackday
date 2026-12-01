/* Still Here — six original, code-drawn spaces. No external art or dependencies.
 * Maps are also the source for the equivalent semantic room interface.
 * Coordinates describe floor footprints; artwork may rise above those footprints.
 */
(function () {
  'use strict';

  const W = 960;
  const H = 640;
  const rooms = {
    kitchen: {
      name: "Nell’s kitchen",
      description: 'Afternoon light falls across the terracotta tiles. There is orange cake on the kitchen island, a little radio by the sink, and mugs waiting on the dresser. Nell is here. The garden door is at the back, the sitting room to the right and the street through the front hallway.',
      spawn: { x: 480, y: 510 },
      objects: [
        { id: 'nell', label: 'Talk with Nell', x: 600, y: 305, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'cake', label: 'The orange cake', x: 393, y: 345, w: 188, h: 78, kind: 'cake', solid: true },
        { id: 'mugs', label: 'Choose the mugs', x: 85, y: 182, w: 150, h: 63, kind: 'mugs', solid: true },
        { id: 'radio', label: 'The kitchen radio', x: 284, y: 178, w: 96, h: 67, kind: 'radio', solid: true }
      ],
      exits: [
        { id: 'garden-door', label: 'Go into the garden', to: 'garden', x: 773, y: 159, w: 104, h: 28 },
        { id: 'sitting-door', label: 'Go to the sitting room', to: 'sitting', x: 872, y: 365, w: 38, h: 100 },
        { id: 'street-door', label: 'Go out to the street', to: 'street', x: 425, y: 553, w: 110, h: 32 }
      ],
      bounds: { x: 57, y: 165, w: 846, h: 420 },
      obstacles: [
        { x: 396, y: 176, w: 195, h: 67 },
        { x: 631, y: 178, w: 96, h: 67 },
        { x: 87, y: 393, w: 78, h: 117 },
        { x: 742, y: 485, w: 82, h: 77 }
      ]
    },
    garden: {
      name: 'The shared garden',
      description: 'A broad stone path winds between lavender and rosemary. Imani is beside the planting bench and a seat rests under the apple tree. The kitchen and sitting room are behind you. A side gate leads to the street; the glasshouse is at the far right.',
      spawn: { x: 470, y: 510 },
      objects: [
        { id: 'imani', label: 'Talk with Imani', x: 550, y: 320, w: 32, h: 28, kind: 'person', solid: true },
        { id: 'flowers', label: 'Choose flowers together', x: 635, y: 219, w: 150, h: 86, kind: 'flowers', solid: true },
        { id: 'bench', label: 'Sit for a moment', x: 166, y: 318, w: 153, h: 56, kind: 'bench', solid: true }
      ],
      exits: [
        { id: 'kitchen-door', label: 'Go to the kitchen', to: 'kitchen', x: 103, y: 530, w: 104, h: 42 },
        { id: 'sitting-door', label: 'Go to the sitting room', to: 'sitting', x: 755, y: 530, w: 104, h: 42 },
        { id: 'street-gate', label: 'Go out to the street', to: 'street', x: 66, y: 269, w: 32, h: 74 },
        { id: 'greenhouse-door', label: 'Go into the greenhouse', to: 'greenhouse', x: 842, y: 277, w: 42, h: 61 }
      ],
      bounds: { x: 66, y: 141, w: 828, h: 450 },
      obstacles: [
        { x: 98, y: 149, w: 244, h: 84 },
        { x: 360, y: 139, w: 198, h: 82 },
        { x: 685, y: 370, w: 150, h: 86 },
        { x: 94, y: 418, w: 223, h: 72 },
        { x: 792, y: 149, w: 80, h: 110 }
      ]
    },
    sitting: {
      name: 'The sitting room',
      description: 'A soft green sofa faces a round table on a patterned rug. Sam is waiting by the window. There are photographs on the sideboard and records by the fireplace. The kitchen is to the left, the garden door at the back and the street through the front hallway.',
      spawn: { x: 470, y: 510 },
      objects: [
        { id: 'sam', label: 'Talk with Sam', x: 607, y: 292, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'table', label: 'Gather for tea', x: 402, y: 353, w: 174, h: 90, kind: 'table', solid: true },
        { id: 'photo', label: 'A photograph on the sideboard', x: 630, y: 181, w: 100, h: 64, kind: 'photo', solid: true },
        { id: 'record', label: 'The record player', x: 795, y: 332, w: 87, h: 78, kind: 'record', solid: true }
      ],
      exits: [
        { id: 'kitchen-door', label: 'Go to the kitchen', to: 'kitchen', x: 51, y: 365, w: 38, h: 100 },
        { id: 'garden-door', label: 'Go into the garden', to: 'garden', x: 773, y: 159, w: 104, h: 28 },
        { id: 'street-door', label: 'Go out to the street', to: 'street', x: 425, y: 553, w: 110, h: 32 }
      ],
      bounds: { x: 57, y: 165, w: 846, h: 420 },
      obstacles: [
        { x: 122, y: 187, w: 173, h: 74 },
        { x: 341, y: 188, w: 230, h: 79 },
        { x: 153, y: 465, w: 105, h: 78 },
        { x: 733, y: 484, w: 80, h: 72 }
      ]
    },
    street: {
      name: 'The neighbourhood',
      description: 'A short pedestrian street joins the house, shared garden and Corner Table café. Brick façades shelter a broad pavement. A community notice, planted trough and wooden bench give people reasons to stop. The front doors lead home; the green side gate leads to the garden.',
      spawn: { x: 480, y: 555 },
      objects: [
        { id: 'notice', label: 'Read the community notice', x: 243, y: 257, w: 100, h: 65, kind: 'notice', solid: true },
        { id: 'planter', label: 'The neighbourhood planter', x: 672, y: 337, w: 132, h: 66, kind: 'planter', solid: true },
        { id: 'streetbench', label: 'Pause on the street bench', x: 400, y: 438, w: 160, h: 54, kind: 'bench', solid: true },
        { id: 'gate', label: 'The familiar green gate', x: 105, y: 393, w: 67, h: 55, kind: 'gate', solid: true }
      ],
      exits: [
        { id: 'kitchen-door', label: 'Go to the kitchen', to: 'kitchen', x: 106, y: 209, w: 103, h: 30 },
        { id: 'sitting-door', label: 'Go to the sitting room', to: 'sitting', x: 414, y: 209, w: 103, h: 30 },
        { id: 'cafe-door', label: 'Go into the café', to: 'cafe', x: 749, y: 209, w: 104, h: 30 },
        { id: 'garden-gate', label: 'Go into the garden', to: 'garden', x: 866, y: 454, w: 35, h: 80 }
      ],
      bounds: { x: 57, y: 205, w: 846, h: 380 },
      obstacles: [{ x: 569, y: 212, w: 85, h: 41 }]
    },
    cafe: {
      name: 'The Corner Table café',
      description: 'A small neighbourhood café with amber lamps and deep blue walls. The host stands beside the counter. Sam is by a round table, a menu rests near the till and a noticeboard carries the next gathering. A quiet window nook looks onto the pedestrian street.',
      spawn: { x: 480, y: 535 },
      objects: [
        { id: 'host', label: 'Talk with the café host', x: 299, y: 287, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'menu', label: 'Read the café menu', x: 116, y: 187, w: 103, h: 67, kind: 'menu', solid: true },
        { id: 'cafetable', label: 'The table by the window', x: 424, y: 353, w: 178, h: 91, kind: 'cafetable', solid: true },
        { id: 'samcafe', label: 'Talk with Sam', x: 681, y: 330, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'noticeboard', label: 'The café noticeboard', x: 744, y: 187, w: 104, h: 68, kind: 'noticeboard', solid: true }
      ],
      exits: [{ id: 'street-door', label: 'Go out to the street', to: 'street', x: 51, y: 365, w: 38, h: 100 }],
      bounds: { x: 57, y: 165, w: 846, h: 420 },
      obstacles: [
        { x: 229, y: 179, w: 164, h: 73 },
        { x: 459, y: 187, w: 209, h: 65 },
        { x: 142, y: 465, w: 123, h: 76 },
        { x: 782, y: 467, w: 74, h: 79 }
      ]
    },
    greenhouse: {
      name: 'Imani’s greenhouse',
      description: 'Light filters through tall green-painted glass. Imani knows the broad central path, the worktable and the shelf of seeds. A group of pots has been left beside the route. Raised beds and a steady handrail make the space feel familiar. The garden door is behind you.',
      spawn: { x: 480, y: 535 },
      objects: [
        { id: 'imanigreen', label: 'Talk with Imani', x: 600, y: 294, w: 32, h: 28, kind: 'person', solid: true },
        { id: 'pots', label: 'The pots beside the route', x: 354, y: 380, w: 64, h: 58, kind: 'pots', solid: true },
        { id: 'route', label: 'Learn the familiar route', x: 96, y: 330, w: 125, h: 54, kind: 'route', solid: true },
        { id: 'seeds', label: 'The seed labels', x: 680, y: 199, w: 134, h: 72, kind: 'seeds', solid: true }
      ],
      exits: [{ id: 'garden-door', label: 'Go into the garden', to: 'garden', x: 425, y: 553, w: 110, h: 32 }],
      bounds: { x: 66, y: 155, w: 828, h: 430 },
      obstacles: [
        { x: 100, y: 177, w: 244, h: 84 },
        { x: 390, y: 167, w: 201, h: 76 },
        { x: 697, y: 407, w: 151, h: 91 },
        { x: 109, y: 472, w: 174, h: 75 }
      ]
    }
  };

  const C = {
    ink: '#433b32', deep: '#313c34', wall: '#e8e3ca', trim: '#718877',
    wood: '#a7784e', woodLight: '#c49b6a', woodDark: '#76583d',
    cream: '#f7edcf', green: '#738766', leaf: '#4b7150', gold: '#d4a15b',
    pink: '#d89d8f', shadow: 'rgba(48,43,30,.16)'
  };
  const tau = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function rect(ctx, x, y, w, h, fill, radius) {
    ctx.fillStyle = fill;
    if (radius) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fill();
    } else ctx.fillRect(x, y, w, h);
  }
  function line(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, tau); ctx.fillStyle = fill; ctx.fill();
  }
  function poly(ctx, points, fill) {
    ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function text(ctx, value, x, y, size, color, align) {
    ctx.font = '600 ' + (size || 13) + 'px system-ui, sans-serif';
    ctx.fillStyle = color || C.ink; ctx.textAlign = align || 'center';
    ctx.fillText(value, x, y);
  }
  function gradient(ctx, x1, y1, x2, y2, stops) {
    const paint = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(stop => paint.addColorStop(stop[0], stop[1]));
    return paint;
  }
  function glow(ctx, x, y, radius, colour) {
    const paint = ctx.createRadialGradient(x, y, 1, x, y, radius);
    paint.addColorStop(0, colour); paint.addColorStop(1, 'rgba(249,215,148,0)');
    rect(ctx, x - radius, y - radius, radius * 2, radius * 2, paint);
  }
  function castShadow(ctx, x, y, w, h, height) {
    const d = height || 32;
    poly(ctx, [[x, y + h - 8], [x + w, y + h - 8], [x + w + d * .65, y + h + d], [x + d * .35, y + h + d]], 'rgba(18,32,28,.16)');
    ellipse(ctx, x + w / 2 + 5, y + h + 2, w * .52, 11, 'rgba(18,28,23,.12)');
  }
  function threshold(ctx, x, y, label) {
    rect(ctx, x - 7, y - 7, 124, 35, '#263b34', 3);
    rect(ctx, x, y - 8, 110, 20, '#b6a57d', 2);
    line(ctx, [[x + 4, y - 4], [x + 106, y - 4]], '#e5d5ac', 2);
    text(ctx, label, x + 55, y + 5, 9, '#293e34');
    poly(ctx, [[x + 50, y + 17], [x + 60, y + 17], [x + 55, y + 22]], '#d9cba7');
  }
  function materialEdge(ctx, x, y, w, h, depth) {
    poly(ctx, [[x + w, y], [x + w + 9, y - 6], [x + w + 9, y + h - 6], [x + w, y + h]], 'rgba(15,30,24,.23)');
    rect(ctx, x, y + h - (depth || 10), w, depth || 10, 'rgba(17,31,26,.13)', 2);
    line(ctx, [[x + 4, y + 2], [x + w - 4, y + 2]], 'rgba(255,239,194,.45)', 1);
  }
  function shadow(ctx, x, y, w, h) {
    castShadow(ctx, x, y, w, h, 25);
    ellipse(ctx, x + w / 2 + 6, y + h, w * .57, 13, C.shadow);
  }
  function speckles(ctx, x, y, w, h, amount, color, seed) {
    let random = seed || 61;
    ctx.fillStyle = color;
    for (let i = 0; i < amount; i++) {
      random = (random * 16807) % 2147483647;
      const px = x + (random % 1000) / 1000 * w;
      random = (random * 16807) % 2147483647;
      const py = y + (random % 1000) / 1000 * h;
      ctx.fillRect(px, py, i % 3 === 0 ? 2 : 1, 1);
    }
  }
  function plant(ctx, x, y, scale, flower) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale || 1, scale || 1);
    ellipse(ctx, 2, 5, 18, 6, C.shadow);
    poly(ctx, [[-14, -13], [14, -13], [10, 8], [-9, 8]], '#bc785a');
    rect(ctx, -17, -17, 34, 8, '#d5946e', 3);
    ellipse(ctx, 0, -15, 13, 3, '#6e5941');
    line(ctx, [[0, -15], [-4, -44], [7, -64]], '#597048', 3);
    line(ctx, [[0, -22], [18, -45]], '#597048', 3);
    [[-10, -37, -.5], [10, -35, .65], [-3, -54, -.6], [17, -48, .8]].forEach(p => {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]);
      ellipse(ctx, 0, 0, 8, 16, p[0] > 0 ? '#728b5d' : '#4f7750'); ctx.restore();
    });
    if (flower) for (let i = 0; i < 5; i++) ellipse(ctx, 6 + Math.cos(i * 1.257) * 6, -66 + Math.sin(i * 1.257) * 6, 5, 5, flower);
    if (flower) ellipse(ctx, 6, -66, 4, 4, '#d8b35b');
    ctx.restore();
  }
  function mug(ctx, x, y, colour, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale || 1, scale || 1);
    ellipse(ctx, 1, 4, 14, 5, 'rgba(43,36,24,.13)');
    ctx.strokeStyle = colour; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(13, -7, 6, 7, 0, 0, tau); ctx.stroke();
    rect(ctx, -10, -17, 22, 20, colour, [3, 3, 6, 6]);
    ellipse(ctx, 1, -16, 11, 4, '#f7ecd4');
    ellipse(ctx, 1, -16, 7, 2, '#8a6544');
    rect(ctx, -7, -12, 3, 10, 'rgba(255,255,255,.28)', 1);
    ctx.restore();
  }
  function cabinet(ctx, x, y, w, h, colour) {
    shadow(ctx, x, y, w, h);
    rect(ctx, x, y, w, h, colour || C.trim, 3);
    rect(ctx, x + 3, y + 15, w - 6, h - 18, 'rgba(22,42,31,.12)', 2);
    for (let i = 0; i < 2; i++) {
      const dx = x + 7 + i * (w / 2 - 1);
      rect(ctx, dx, y + 19, w / 2 - 12, h - 30, colour || C.trim, 2);
      rect(ctx, dx + 5, y + 24, w / 2 - 22, h - 40, 'rgba(240,244,214,.08)', 1);
      ellipse(ctx, dx + w / 2 - 21, y + 31, 2.5, 2.5, C.gold);
    }
    rect(ctx, x - 4, y - 13, w + 8, 31, '#c5b999', 4);
    rect(ctx, x - 4, y + 12, w + 8, 5, '#ab9b78', 1);
    line(ctx, [[x + 6, y - 7], [x + w - 5, y - 7]], '#d8cfb5', 1);
    materialEdge(ctx, x, y + 17, w, h - 17, 8);
    rect(ctx, x + 3, y + 19, w - 6, h - 22, gradient(ctx, x, y, x, y + h, [[0, 'rgba(251,232,185,.12)'], [1, 'rgba(17,36,29,.15)']]), 2);
  }
  function windowFrame(ctx, x, y, w, h, garden, evening) {
    rect(ctx, x - 9, y - 8, w + 18, h + 17, '#bdbb9c', 3);
    rect(ctx, x - 5, y - 4, w + 10, h + 8, '#f4edcf', 2);
    rect(ctx, x, y, w, h, evening ? '#c1c9b0' : '#c6dfcf');
    ellipse(ctx, x + w * .72, y + 23, 15, 15, '#f6e9b5');
    poly(ctx, [[x, y + h], [x, y + h * .7], [x + w * .2, y + h * .48], [x + w * .5, y + h * .75], [x + w * .85, y + h * .43], [x + w, y + h * .62], [x + w, y + h]], garden ? '#7f9c6d' : '#98ae83');
    rect(ctx, x + w / 2 - 3, y, 6, h, '#f4edcf');
    rect(ctx, x, y + h * .55, w, 5, '#f4edcf');
    rect(ctx, x - 14, y + h, w + 28, 10, '#f5eccf', 2);
    // Soft linen curtains gather at the edges rather than hiding the view.
    poly(ctx, [[x - 14, y - 8], [x + 24, y - 8], [x + 12, y + h - 7], [x - 17, y + h + 5]], '#d7d6b7');
    poly(ctx, [[x + w - 23, y - 8], [x + w + 14, y - 8], [x + w + 17, y + h + 5], [x + w - 11, y + h - 7]], '#d7d6b7');
    line(ctx, [[x - 3, y], [x - 4, y + h - 10]], '#b6bc9b', 2);
    line(ctx, [[x + w + 3, y], [x + w + 4, y + h - 10]], '#b6bc9b', 2);
  }
  function backDoor(ctx, x, label, evening) {
    rect(ctx, x - 8, 68, 120, 120, '#b9b38f', 3);
    rect(ctx, x, 73, 104, 113, '#718573', 2);
    rect(ctx, x + 11, 83, 82, 64, evening ? '#bdcbb1' : '#c6dcc3', 2);
    poly(ctx, [[x + 11, 146], [x + 11, 127], [x + 35, 113], [x + 62, 130], [x + 93, 110], [x + 93, 146]], '#799264');
    rect(ctx, x + 49, 82, 5, 66, '#a5b29b');
    rect(ctx, x + 10, 155, 84, 19, '#657c69', 2);
    ellipse(ctx, x + 88, 153, 3, 3, '#e5c284');
    rect(ctx, x - 8, 181, 120, 8, '#e2d3ac', 2);
    text(ctx, label, x + 52, 64, 11, '#58654e');
  }
  function sideDoor(ctx, side, label) {
    const x = side === 'left' ? 41 : 885;
    rect(ctx, x, 326, 34, 150, '#6d7160', 3);
    rect(ctx, x + (side === 'left' ? 9 : 0), 336, 26, 130, '#d2bd94');
    rect(ctx, x + (side === 'left' ? 0 : 25), 321, 9, 159, '#b8ae8c', 2);
    const sx = side === 'left' ? 91 : 869;
    ctx.save(); ctx.translate(sx, 403); ctx.rotate(side === 'left' ? -Math.PI / 2 : Math.PI / 2);
    text(ctx, label, 0, 0, 11, '#68573e'); ctx.restore();
  }

  function indoorBase(ctx, id, flags) {
    rect(ctx, 0, 0, W, H, '#152c2a');
    glow(ctx, 480, 255, 570, 'rgba(154,163,112,.28)');
    rect(ctx, 32, 51, 903, 579, '#0e2422', 12);
    poly(ctx, [[35, 42], [925, 42], [940, 57], [940, 618], [925, 609], [35, 609]], '#1b3832');
    rect(ctx, 35, 42, 890, 572, '#7c8770', 8);
    rect(ctx, 49, 51, 862, 548, '#c3a97d', 6);
    rect(ctx, 49, 160, 862, 437, id === 'kitchen' ? '#ad7859' : '#966f48');
    ctx.save(); ctx.beginPath(); ctx.rect(49, 160, 862, 437); ctx.clip();
    if (id === 'kitchen') {
      for (let row = 0; row < 10; row++) for (let col = 0; col < 15; col++) {
        const x = 42 + col * 64, y = 154 + row * 48;
        rect(ctx, x + 1, y + 1, 61, 45, (row + col) % 2 ? '#bd9072' : '#ae7d5e', 1);
        line(ctx, [[x + 2, y + 2], [x + 60, y + 2]], 'rgba(255,228,177,.17)', 1);
        line(ctx, [[x + 4, y + 43], [x + 58, y + 43]], 'rgba(108,73,48,.11)', 1);
      }
    } else {
      for (let row = 0; row < 15; row++) {
        const y = 160 + row * 32;
        rect(ctx, 49, y, 862, 30, row % 3 === 0 ? '#b69469' : row % 2 ? '#c0a175' : '#b99a6c');
        for (let col = 0; col < 6; col++) {
          const x = 49 + col * 175 + (row % 2) * 80;
          line(ctx, [[x, y], [x, y + 29]], 'rgba(97,68,42,.2)', 1);
          line(ctx, [[x + 15, y + 11], [x + 102, y + 11]], 'rgba(99,69,40,.08)', 1);
          line(ctx, [[x + 33, y + 20], [x + 155, y + 20]], 'rgba(248,231,186,.13)', 1);
        }
      }
    }
    speckles(ctx, 50, 162, 860, 435, 1500, 'rgba(58,37,22,.075)', 27);
    // The daylight is a static patch, so reduced motion never removes atmosphere.
    poly(ctx, [[390, 163], [585, 163], [733, 476], [410, 476]], flags.grief ? 'rgba(255,242,198,.10)' : 'rgba(255,246,197,.24)');
    line(ctx, [[486, 163], [571, 476]], 'rgba(177,150,100,.1)', 5);
    rect(ctx, 49, 160, 862, 437, gradient(ctx, 49, 160, 911, 597, [[0, 'rgba(14,41,36,.18)'], [.5, 'rgba(251,205,124,.04)'], [1, 'rgba(14,37,31,.13)']]));
    rect(ctx, 49, 160, 862, 65, gradient(ctx, 49, 160, 49, 225, [[0, 'rgba(17,36,29,.28)'], [1, 'rgba(17,36,29,0)']]));
    ctx.restore();
    rect(ctx, 49, 51, 862, 109, gradient(ctx, 49, 51, 49, 160, [[0, '#acbaa2'], [1, id === 'kitchen' ? '#d1d4b5' : '#bdc8ad']]));
    for (let x = 55; x < 910; x += 22) line(ctx, [[x, 56], [x, 159]], 'rgba(255,255,229,.13)', 1);
    rect(ctx, 49, 153, 862, 13, '#aeb391');
    rect(ctx, 49, 157, 862, 4, '#cdd0ad');
    rect(ctx, 49, 166, 862, 10, 'rgba(51,48,32,.08)');
    rect(ctx, 35, 49, 14, 552, '#b8b18f');
    rect(ctx, 911, 49, 14, 552, '#a4a587');
    rect(ctx, 35, 595, 890, 14, '#d9caaa', 3);
    rect(ctx, 49, 595, 862, 3, '#ece2c6');
    if (id !== 'cafe') {
      backDoor(ctx, 773, 'GARDEN', flags.grief);
      sideDoor(ctx, id === 'kitchen' ? 'right' : 'left', id === 'kitchen' ? 'SITTING ROOM' : 'KITCHEN');
      windowFrame(ctx, 409, 62, 153, 89, true, flags.grief);
      // The two plants on the sill make the house recognisable across visits.
      plant(ctx, 428, 159, .45, null); plant(ctx, 549, 159, .37, '#edc075');
      threshold(ctx, 425, 581, 'STREET');
    }
  }
  function kitchenBackground(ctx, flags) {
    indoorBase(ctx, 'kitchen', flags);
    rect(ctx, 87, 64, 182, 86, '#769080', 4);
    rect(ctx, 95, 71, 77, 70, '#637c6b', 2); rect(ctx, 181, 71, 79, 70, '#637c6b', 2);
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, 133, 116 - i * 10, 25, 6, '#d9ddc5');
      rect(ctx, 195 + i * 17, 107, 12, 25, ['#d8ae76', '#f0dfb0', '#9fad8a'][i], 3);
    }
    rect(ctx, 91, 101, 174, 5, '#91a38a');
    rect(ctx, 91, 140, 174, 7, '#9aaa91');
    line(ctx, [[302, 97], [376, 97]], '#9b7a4e', 5);
    [313, 339, 363].forEach((x, i) => {
      line(ctx, [[x, 98], [x, 112]], '#766f54', 2);
      ellipse(ctx, x, 123, 8 + i, 12, i === 1 ? '#5b6654' : '#b58555');
    });
    // Sink and cooker are permanent landmarks, with wide clear routes between them.
    cabinet(ctx, 396, 177, 195, 66);
    rect(ctx, 421, 169, 105, 26, '#9ca99b', 8);
    rect(ctx, 427, 172, 93, 19, '#bbc2ad', 6);
    ellipse(ctx, 476, 183, 3, 2, '#7b8a7b');
    line(ctx, [[487, 172], [487, 155], [477, 151], [468, 156], [468, 165]], '#879888', 5);
    rect(ctx, 540, 169, 29, 9, '#ddc178', 2);
    cabinet(ctx, 631, 179, 96, 65, '#efe4cb');
    rect(ctx, 639, 201, 79, 37, '#526258', 4); rect(ctx, 646, 207, 64, 23, '#374c44', 3);
    rect(ctx, 647, 201, 60, 4, '#c6c5ab', 2);
    [[650, 171], [683, 171], [650, 186], [683, 186]].forEach(p => ellipse(ctx, p[0] + 9, p[1], 10, 5, '#6b7463'));
    for (let i = 0; i < 4; i++) ellipse(ctx, 647 + i * 20, 195, 3, 2, '#b19a72');
    ellipse(ctx, 695, 169, 17, 6, '#506b61'); rect(ctx, 678, 153, 34, 16, '#6d8777', 4);
    ellipse(ctx, 695, 153, 17, 5, '#8aa08c'); ellipse(ctx, 695, 149, 4, 4, '#677f6b');
    line(ctx, [[679, 158], [671, 153], [670, 164]], '#637f6c', 4);
    // Notes are fictional: a recipe, a child's drawing, and a Sunday invitation.
    rect(ctx, 624, 62, 101, 78, '#a98c5d', 2);
    rect(ctx, 634, 71, 42, 56, '#f2e4bc', 1); rect(ctx, 680, 75, 34, 44, '#e4dba8', 1);
    line(ctx, [[642, 87], [668, 87]], '#b9aa80', 2); line(ctx, [[642, 94], [665, 94]], '#b9aa80', 2);
    ellipse(ctx, 698, 94, 8, 8, '#d3b45b'); line(ctx, [[689, 112], [696, 102], [704, 111]], '#79966d', 2);
    ellipse(ctx, 651, 73, 3, 3, '#b75f4b'); ellipse(ctx, 694, 77, 3, 3, '#b75f4b');
    // Old dresser at left and a cushioned stool at the far corner.
    shadow(ctx, 87, 393, 78, 117); rect(ctx, 87, 385, 78, 125, '#b68e5b', 3);
    rect(ctx, 83, 378, 86, 20, '#c8a572', 3);
    for (let i = 0; i < 3; i++) { rect(ctx, 95, 405 + i * 30, 62, 22, '#bf9a66', 2); ellipse(ctx, 126, 416 + i * 30, 3, 2, '#7e623e'); }
    plant(ctx, 127, 385, .76, '#e7b08f');
    shadow(ctx, 742, 491, 82, 70);
    [[751, 540], [805, 540]].forEach(p => rect(ctx, p[0], p[1], 7, 23, '#886e48', 2));
    rect(ctx, 742, 487, 82, 62, '#a57a51', 8); rect(ctx, 748, 486, 70, 48, '#d7b57b', 8);
    for (let i = 0; i < 4; i++) line(ctx, [[758 + i * 14, 491], [758 + i * 14, 528]], 'rgba(245,231,197,.5)', 2);
    ellipse(ctx, 290, 472, 37, 12, 'rgba(77,55,34,.07)');
    text(ctx, 'SUNDAY', 290, 479, 10, '#997a56');
    // Brass clock: hands stay still, with no implied deadline.
    ellipse(ctx, 352, 67, 22, 22, '#bc9e67'); ellipse(ctx, 352, 67, 18, 18, '#eee5c8');
    line(ctx, [[352, 56], [352, 67], [362, 71]], '#68715b', 2);
  }

  function flowerBed(ctx, x, y, w, h, kind) {
    shadow(ctx, x, y, w, h);
    rect(ctx, x - 3, y - 8, w + 6, h + 13, '#826c47', 6);
    rect(ctx, x, y - 10, w, h + 6, '#aa8857', 5);
    rect(ctx, x + 9, y - 3, w - 18, h - 10, '#6f6546', 4);
    speckles(ctx, x + 12, y, w - 24, h - 12, 100, '#9c8860', 12);
    for (let row = 0; row < 2; row++) for (let i = 0; i < Math.floor(w / 28); i++) {
      const px = x + 22 + i * 27, py = y + 14 + row * 29;
      ellipse(ctx, px - 5, py, 10, 7, '#718555'); ellipse(ctx, px + 5, py - 6, 9, 11, '#81945f');
      if (kind === 'lavender') {
        line(ctx, [[px, py], [px - 1, py - 23]], '#4b6948', 2);
        ellipse(ctx, px - 1, py - 23, 4, 10, '#a4a1bd'); ellipse(ctx, px + 7, py - 15, 3, 8, '#bbb1c6');
      } else if (kind === 'flowers') {
        for (let j = 0; j < 5; j++) ellipse(ctx, px + Math.cos(j * 1.257) * 5, py - 13 + Math.sin(j * 1.257) * 5, 4, 4, i % 2 ? '#e1bb72' : '#d89684');
        ellipse(ctx, px, py - 13, 3, 3, '#a78b4c');
      } else line(ctx, [[px - 6, py - 9], [px + 2, py - 21], [px + 8, py - 7]], '#a4ad72', 2);
    }
    line(ctx, [[x + 10, y + h - 3], [x + w - 10, y + h - 3]], '#bd9c68', 2);
  }
  function tree(ctx, x, y, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ellipse(ctx, 13, 14, 82, 25, 'rgba(39,66,34,.15)');
    poly(ctx, [[-11, 16], [-6, -93], [5, -98], [12, 16]], gradient(ctx, -11, 0, 12, 0, [[0, '#645b3f'], [.45, '#9c8856'], [1, '#6d6543']]));
    line(ctx, [[0, -24], [-31, -69]], '#746c48', 10); line(ctx, [[1, -45], [33, -89]], '#746c48', 9);
    line(ctx, [[0, 8], [-2, -55]], '#b2a06b', 2);
    [[-40, -100, 46], [30, -119, 48], [-10, -145, 48], [65, -87, 35], [-5, -89, 57]].forEach((p, i) => {
      ellipse(ctx, p[0], p[1], p[2], p[2] * .72, gradient(ctx, p[0] - p[2], p[1] - p[2] * .7, p[0] + p[2], p[1] + p[2] * .7,
        [[0, ['#80945b', '#94a664', '#a1b26b', '#7f995e', '#91a563'][i]], [1, '#456b42']]));
      for (let j = 0; j < 6; j++) {
        const angle = j * 1.05 + i;
        ellipse(ctx, p[0] + Math.cos(angle) * p[2] * .58, p[1] + Math.sin(angle) * p[2] * .38, 6 + j % 3, 4, j % 2 ? 'rgba(214,221,146,.10)' : 'rgba(29,66,36,.10)');
      }
    });
    [[-38, -102], [24, -132], [52, -89], [-5, -77], [-13, -127]].forEach(p => {
      ellipse(ctx, p[0], p[1], 5, 6, '#d7a767'); line(ctx, [[p[0], p[1] - 4], [p[0] + 2, p[1] - 9]], '#6e7851', 2);
    });
    ctx.restore();
  }
  function gardenBackground(ctx, flags) {
    rect(ctx, 0, 0, W, H, '#18352f');
    rect(ctx, 35, 52, 898, 568, '#102b26', 12);
    rect(ctx, 35, 42, 890, 566, '#405d43', 12);
    rect(ctx, 50, 57, 860, 536, gradient(ctx, 100, 57, 850, 593, [[0, '#657e52'], [.48, '#829968'], [1, '#536f4d']]), 8);
    speckles(ctx, 52, 59, 856, 532, 1900, 'rgba(49,80,40,.18)', 19);
    speckles(ctx, 52, 59, 856, 532, 900, 'rgba(230,236,182,.2)', 81);
    // Broad routes and generous turning space are a visible feature of the garden.
    const paths = [[[455, 160], [455, 477], [154, 477], [154, 576]], [[455, 477], [806, 477], [806, 576]], [[455, 300], [581, 300], [581, 353]], [[455, 372], [355, 372]]];
    paths.forEach(p => line(ctx, p, '#b5b397', 98));
    paths.forEach(p => line(ctx, p, '#d2c9a9', 84));
    for (let y = 170; y < 480; y += 47) line(ctx, [[417, y], [490, y + 3]], 'rgba(130,125,99,.24)', 2);
    for (let x = 158; x < 842; x += 53) line(ctx, [[x, 442], [x + 2, 511]], 'rgba(130,125,99,.22)', 2);
    for (let y = 533; y < 580; y += 38) { line(ctx, [[117, y], [192, y]], 'rgba(130,125,99,.22)', 2); line(ctx, [[769, y], [844, y]], 'rgba(130,125,99,.22)', 2); }
    // Fence with a little gate into the wider neighbourhood.
    rect(ctx, 51, 85, 858, 13, '#ae9c74'); rect(ctx, 51, 127, 858, 10, '#9d8d66');
    for (let x = 57; x < 913; x += 25) {
      poly(ctx, [[x, 143], [x, 82], [x + 9, 72], [x + 18, 82], [x + 18, 143]], x % 3 ? '#b5a47b' : '#bead82');
      line(ctx, [[x + 3, 86], [x + 3, 137]], 'rgba(247,228,182,.24)', 1);
    }
    rect(ctx, 396, 79, 129, 68, '#a79b73', 3);
    for (let i = 0; i < 6; i++) rect(ctx, 400 + i * 20, 82, 14, 62, '#c0b18a', 2);
    line(ctx, [[405, 140], [515, 90]], '#9a8b62', 6); ellipse(ctx, 514, 112, 3, 3, '#68754e');
    flowerBed(ctx, 98, 149, 244, 84, 'lavender'); flowerBed(ctx, 360, 139, 198, 82, 'herbs');
    flowerBed(ctx, 685, 370, 150, 86, 'herbs'); flowerBed(ctx, 94, 418, 223, 72, 'flowers');
    // A small greenhouse, a watering can, labels and worn terracotta pots.
    rect(ctx, 793, 139, 83, 119, '#8b9b77', 3); rect(ctx, 800, 148, 69, 100, '#b2c8a3', 2);
    poly(ctx, [[785, 144], [834, 102], [884, 144]], '#a4b59a');
    poly(ctx, [[797, 140], [834, 108], [869, 140]], '#cfdbc0');
    rect(ctx, 830, 108, 6, 149, '#d6d6b1'); rect(ctx, 797, 195, 77, 6, '#d6d6b1');
    plant(ctx, 818, 238, .43); plant(ctx, 851, 236, .42, '#e8b37c');
    tree(ctx, 241, 299, 1.05);
    // A low boundary makes the two doors clearly distinct from the paths.
    rect(ctx, 50, 574, 861, 21, '#c4bc93', 3);
    rect(ctx, 105, 567, 99, 31, '#a88860', 3); rect(ctx, 757, 567, 99, 31, '#a88860', 3);
    text(ctx, 'KITCHEN', 154, 587, 11, '#f5eccb'); text(ctx, 'SITTING ROOM', 806, 587, 10, '#f5eccb');
    rect(ctx, 48, 148, 13, 426, '#a8a87c'); rect(ctx, 899, 148, 13, 426, '#86946a');
    rect(ctx, 49, 274, 25, 64, '#526c50', 3);
    text(ctx, 'STREET', 103, 263, 10, '#f1e7be');
    line(ctx, [[842, 267], [864, 307]], '#d7d2ad', 18);
    text(ctx, 'GLASSHOUSE', 820, 327, 9, '#314e38');
    plant(ctx, 85, 566, .52, '#ebc991'); plant(ctx, 881, 566, .52, '#dba1a0');
    // Tiny static fallen petals are texture, never an obstacle or moving particle effect.
    [[365, 415], [537, 456], [334, 263], [628, 506], [609, 405], [368, 540]].forEach(p => ellipse(ctx, p[0], p[1], 3, 2, '#daca99'));
    rect(ctx, 596, 207, 7, 41, '#978460', 2); rect(ctx, 582, 201, 37, 21, '#e4d7af', 3);
    text(ctx, 'HERBS', 601, 215, 8, '#687253');
    if (flags.grief) { ctx.fillStyle = 'rgba(239,216,169,.045)'; ctx.fillRect(50, 57, 860, 536); }
    // The apple tree casts a fixed canopy, not distracting animated particles.
    poly(ctx, [[176, 246], [265, 260], [395, 425], [257, 427]], 'rgba(25,51,32,.13)');
    glow(ctx, 598, 319, 290, 'rgba(255,225,150,.12)');
  }

  function sittingBackground(ctx, flags) {
    indoorBase(ctx, 'sitting', flags);
    // Persian-inspired rug, with individual borders and woven motifs.
    rect(ctx, 315, 312, 354, 210, '#9c6457', 6);
    rect(ctx, 325, 321, 334, 192, '#c18f72', 3); rect(ctx, 336, 332, 312, 170, '#a66d5b', 2);
    for (let i = 0; i < 14; i++) {
      const x = 343 + i * 22;
      poly(ctx, [[x, 321], [x + 7, 326], [x, 331], [x - 7, 326]], '#ebcc9a');
      poly(ctx, [[x, 503], [x + 7, 508], [x, 513], [x - 7, 508]], '#ebcc9a');
      line(ctx, [[x, 314], [x - 2, 307]], '#c9ad81', 2); line(ctx, [[x, 521], [x + 1, 528]], '#c9ad81', 2);
    }
    for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
      const x = 359 + col * 43, y = 353 + row * 43;
      poly(ctx, [[x, y - 10], [x + 9, y], [x, y + 10], [x - 9, y]], row % 2 ? '#bb8d6c' : '#bd9575');
    }
    speckles(ctx, 319, 316, 346, 201, 700, 'rgba(236,213,167,.12)', 56);
    // A fireplace, with books rather than an animated fire.
    rect(ctx, 122, 108, 173, 150, '#bdac87', 4);
    rect(ctx, 136, 147, 145, 98, '#a79470', 3); rect(ctx, 152, 158, 112, 81, '#696a54', 18);
    rect(ctx, 160, 170, 96, 66, '#434f41', [11, 11, 0, 0]);
    [[175, 222, 41], [189, 211, 49], [201, 229, 36]].forEach(p => { rect(ctx, p[0], p[1], p[2], 9, '#8c7350', 4); ellipse(ctx, p[0] + p[2] - 3, p[1] + 4, 4, 4, '#b39664'); });
    rect(ctx, 113, 132, 190, 15, '#d3c4a1', 3); rect(ctx, 117, 246, 184, 19, '#a69571', 3);
    ellipse(ctx, 208, 86, 28, 32, '#ad956c'); ellipse(ctx, 208, 86, 23, 27, '#cbd0b3');
    plant(ctx, 139, 134, .5); rect(ctx, 263, 113, 10, 20, '#d9bf87', 2); ellipse(ctx, 268, 112, 5, 2, '#eee1bd');
    // Sofa: linen, seams, bolsters, and two very different cushions.
    shadow(ctx, 341, 188, 230, 79);
    [[354, 253], [551, 253]].forEach(p => rect(ctx, p[0], p[1], 9, 20, '#7e6749', 2));
    rect(ctx, 343, 161, 226, 100, '#6f836c', 15); rect(ctx, 355, 167, 202, 57, '#94a183', 12);
    rect(ctx, 355, 216, 99, 37, '#9fac8d', 8); rect(ctx, 457, 216, 99, 37, '#a4ae8e', 8);
    rect(ctx, 336, 190, 26, 71, '#7c9075', 10); rect(ctx, 552, 190, 26, 71, '#7c9075', 10);
    rect(ctx, 373, 184, 45, 36, '#dcc091', 8); rect(ctx, 496, 182, 42, 39, '#bd8971', 8);
    line(ctx, [[379, 189], [410, 214]], '#c4a171', 2); line(ctx, [[410, 189], [379, 214]], '#c4a171', 2);
    line(ctx, [[502, 190], [531, 190]], '#d1a68b', 2); line(ctx, [[502, 202], [531, 202]], '#d1a68b', 2);
    // Chair, reading lamp and an open book.
    shadow(ctx, 153, 466, 105, 77);
    rect(ctx, 152, 441, 105, 91, '#b68b64', 15); rect(ctx, 163, 447, 83, 44, '#d0a980', 10);
    rect(ctx, 164, 490, 82, 36, '#d6b48a', 8); rect(ctx, 147, 476, 22, 56, '#b9936b', 8); rect(ctx, 240, 476, 22, 56, '#b9936b', 8);
    [[161, 531], [242, 531]].forEach(p => rect(ctx, p[0], p[1], 7, 13, '#826c4d', 2));
    poly(ctx, [[183, 495], [204, 499], [225, 495], [225, 515], [204, 518], [183, 513]], '#f1e3bd');
    line(ctx, [[204, 499], [204, 518]], '#c1aa7c', 1);
    ellipse(ctx, 299, 491, 16, 6, C.shadow); line(ctx, [[299, 488], [299, 400]], '#877754', 5);
    poly(ctx, [[279, 391], [318, 391], [329, 420], [269, 420]], '#e5cca0'); ellipse(ctx, 299, 420, 30, 5, '#c7ad7f');
    plant(ctx, 769, 549, 1.2, null);
    // Wall pictures frame everyday joys rather than a diagnosis.
    rect(ctx, 91, 61, 63, 57, '#a88d62', 2); rect(ctx, 97, 67, 51, 45, '#e8dcb4');
    poly(ctx, [[102, 106], [119, 84], [128, 99], [142, 77], [142, 106]], '#829977'); ellipse(ctx, 114, 78, 6, 6, '#d6b371');
    rect(ctx, 310, 64, 52, 61, '#a88d62', 2); rect(ctx, 316, 70, 40, 49, '#ece0bd');
    ellipse(ctx, 336, 94, 10, 12, '#bc8b6a'); line(ctx, [[336, 105], [336, 115]], '#73916c', 3);
    rect(ctx, 636, 63, 81, 67, '#a88d62', 2); rect(ctx, 642, 69, 69, 55, '#e8dab6');
    poly(ctx, [[648, 117], [664, 92], [680, 109], [700, 85], [705, 117]], '#8c9d77');
    glow(ctx, 299, 404, 118, 'rgba(255,211,128,.20)');
    materialEdge(ctx, 343, 216, 226, 45, 6);
    rect(ctx, 343, 167, 226, 94, gradient(ctx, 343, 167, 569, 261, [[0, 'rgba(241,232,188,.08)'], [1, 'rgba(15,42,32,.18)']]), 12);
  }

  function streetBackground(ctx, flags) {
    rect(ctx, 0, 0, W, H, '#172f2d');
    rect(ctx, 34, 44, 899, 574, '#0e2524', 10);
    rect(ctx, 49, 48, 862, 549, '#78918b', 3);
    ctx.save(); ctx.beginPath(); ctx.rect(49, 48, 862, 549); ctx.clip();
    // A shallow stage of brick façades, lintels and recessed front doors.
    rect(ctx, 49, 48, 862, 157, '#a27c61');
    for (let row = 0; row < 10; row++) for (let col = 0; col < 29; col++) {
      const x = 43 + col * 32 + (row % 2) * 16, y = 52 + row * 15;
      rect(ctx, x, y, 29, 12, ['#9c725b', '#ac8264', '#a47a60', '#926d58'][(row * 7 + col * 3) % 4], 1);
    }
    rect(ctx, 49, 193, 862, 17, '#766652');
    [101, 409, 744].forEach((x, i) => {
      rect(ctx, x - 9, 68, 129, 146, '#654f42', 3);
      rect(ctx, x - 5, 64, 121, 147, '#d0bea0', 2);
      rect(ctx, x + 2, 73, 107, 136, i === 2 ? '#254e50' : i ? '#465d59' : '#56705a', 2);
      rect(ctx, x + 14, 85, 82, 61, i === 2 ? '#809b95' : '#aaa988', 2);
      poly(ctx, [[x + 15, 145], [x + 15, 86], [x + 44, 86], [x + 84, 145]], 'rgba(244,226,173,.20)');
      rect(ctx, x + 51, 85, 5, 61, '#b2b49a');
      rect(ctx, x + 14, 160, 81, 32, 'rgba(10,38,33,.28)', 2);
      ellipse(ctx, x + 91, 157, 3, 3, '#d5b879');
      rect(ctx, x - 10, 205, 130, 12, '#b9ae8e', 2);
      text(ctx, ['KITCHEN', 'SITTING ROOM', 'CORNER TABLE'][i], x + 55, 58, i === 2 ? 10 : 9, '#f4e7c4');
    });
    windowFrame(ctx, 248, 76, 98, 92, false, false);
    windowFrame(ctx, 575, 75, 102, 92, false, false);
    // The café awning produces an unmistakable silhouette and a long shadow.
    poly(ctx, [[729, 67], [867, 67], [887, 93], [710, 93]], '#bc9c6d');
    for (let i = 0; i < 7; i++) poly(ctx, [[729 + i * 20, 67], [740 + i * 20, 67], [725 + i * 25, 93], [710 + i * 25, 93]], i % 2 ? '#d2bd90' : '#355b55');
    rect(ctx, 710, 93, 177, 11, '#254a45', 2);
    rect(ctx, 49, 211, 862, 386, gradient(ctx, 49, 211, 911, 597, [[0, '#b9b49b'], [.5, '#a4a58f'], [1, '#858f7e']]));
    for (let row = 0; row < 10; row++) for (let col = 0; col < 12; col++) {
      const x = 50 + col * 80 + (row % 2) * 40, y = 215 + row * 40;
      line(ctx, [[x, y], [x + 76, y]], 'rgba(68,79,66,.23)', 2);
      line(ctx, [[x, y], [x, y + 37]], 'rgba(68,79,66,.23)', 2);
      line(ctx, [[x + 3, y + 3], [x + 74, y + 3]], 'rgba(233,226,195,.24)', 1);
    }
    rect(ctx, 49, 211, 862, 86, gradient(ctx, 49, 211, 49, 297, [[0, 'rgba(24,47,40,.37)'], [1, 'rgba(24,47,40,0)']]));
    poly(ctx, [[575, 213], [681, 213], [752, 327], [608, 327]], 'rgba(255,229,168,.25)');
    poly(ctx, [[710, 213], [886, 213], [908, 261], [725, 261]], 'rgba(28,56,48,.18)');
    rect(ctx, 570, 211, 84, 44, '#56705a', 3);
    for (let i = 0; i < 3; i++) plant(ctx, 585 + i * 25, 230, .46, i % 2 ? '#d2a479' : null);
    // The quiet pedestrian route has no traffic or timed crossing.
    rect(ctx, 49, 568, 862, 29, '#738174');
    line(ctx, [[49, 565], [910, 565]], '#d5c9a8', 5);
    for (let x = 50; x < 910; x += 36) line(ctx, [[x, 569], [x + 12, 595]], 'rgba(39,57,47,.20)', 2);
    rect(ctx, 878, 441, 25, 101, '#3a6150', 3);
    for (let i = 0; i < 4; i++) line(ctx, [[881, 451 + i * 22], [900, 451 + i * 22]], '#779373', 3);
    text(ctx, 'GARDEN', 843, 443, 9, '#2e4c3f');
    plant(ctx, 73, 562, .7, '#d9bd84');
    if (flags.chapter === 'still') glow(ctx, 537, 363, 340, 'rgba(255,214,139,.16)');
    ctx.restore();
  }

  function cafeBackground(ctx, flags) {
    indoorBase(ctx, 'cafe', flags);
    // Café wall treatment replaces the domestic back door and sill.
    rect(ctx, 49, 51, 862, 109, gradient(ctx, 49, 51, 49, 160, [[0, '#284b4d'], [1, '#406361']]));
    rect(ctx, 49, 153, 862, 13, '#c6a472');
    windowFrame(ctx, 473, 64, 178, 85, false, false);
    rect(ctx, 86, 71, 309, 65, '#223f40', 3);
    text(ctx, 'THE CORNER TABLE', 241, 100, 18, '#efe3ba');
    text(ctx, 'coffee · cake · a little time', 241, 122, 11, '#c1cdbb');
    for (let i = 0; i < 4; i++) {
      rect(ctx, 712 + i * 39, 73, 29, 48, '#b18b59', 2);
      rect(ctx, 716 + i * 39, 77, 21, 39, ['#d9bf90', '#85a294', '#c69378', '#c8cbb2'][i], 1);
    }
    cabinet(ctx, 229, 179, 164, 73, '#4c716a');
    rect(ctx, 242, 143, 86, 43, '#939d91', 4);
    rect(ctx, 248, 149, 73, 25, '#c5c9b1', 3);
    rect(ctx, 254, 153, 29, 11, '#3e5e58', 2);
    ellipse(ctx, 304, 159, 7, 7, '#7c8e81');
    line(ctx, [[267, 172], [267, 185]], '#60746a', 4);
    mug(ctx, 268, 191, '#e0d0a9', .55);
    rect(ctx, 345, 150, 28, 34, '#4c635b', 4); ellipse(ctx, 359, 150, 14, 5, '#aaa88e');
    // Window seat. The agreed quieter arrangement is tangible, not a score.
    castShadow(ctx, 459, 187, 209, 65, 29);
    rect(ctx, 459, 178, 209, 71, '#284e4e', 8);
    rect(ctx, 465, 174, 197, 38, '#54776d', 9);
    rect(ctx, 465, 213, 97, 31, '#668b7b', 5); rect(ctx, 565, 213, 97, 31, '#70927f', 5);
    materialEdge(ctx, 459, 211, 209, 38, 7);
    plant(ctx, 817, 541, 1.12, null);
    // A reading chair and ordinary books keep this a place, not a training set.
    rect(ctx, 142, 452, 123, 80, '#986f50', 10);
    rect(ctx, 152, 445, 103, 53, '#bf946a', 9);
    rect(ctx, 151, 497, 104, 33, '#c7a67b', 5);
    materialEdge(ctx, 142, 480, 123, 54, 8);
    rect(ctx, 177, 492, 48, 8, '#577466', 1); rect(ctx, 181, 485, 42, 7, '#d4bc83', 1);
    // Two pendant pools complement the cooler daylight at the window.
    [331, 711].forEach(x => {
      line(ctx, [[x, 48], [x, 96]], '#243c38', 3);
      poly(ctx, [[x - 13, 96], [x + 13, 96], [x + 27, 118], [x - 27, 118]], '#b49158');
      ellipse(ctx, x, 118, 27, 5, '#ead39a');
      glow(ctx, x, 193, 140, 'rgba(249,206,123,.14)');
    });
    sideDoor(ctx, 'left', 'STREET');
    rect(ctx, 421, 570, 122, 27, '#a48a61', 2);
    if (flags.hearingSpace) {
      rect(ctx, 378, 283, 67, 31, '#bfb690', 3);
      text(ctx, 'QUIET', 411, 302, 11, '#355349');
      plant(ctx, 748, 301, .8, null);
    }
  }

  function greenhouseBackground(ctx, flags) {
    rect(ctx, 0, 0, W, H, '#15362f');
    rect(ctx, 34, 52, 900, 567, '#102a25', 9);
    rect(ctx, 49, 49, 862, 548, '#7d9779', 5);
    ctx.save(); ctx.beginPath(); ctx.rect(49, 49, 862, 549); ctx.clip();
    // Glazed roof panes establish architectural depth above the room's floor.
    rect(ctx, 49, 49, 862, 114, gradient(ctx, 49, 49, 49, 163, [[0, '#6e9a8c'], [1, '#c2d2b0']]));
    for (let i = 0; i < 7; i++) {
      const x = 55 + i * 128;
      poly(ctx, [[x, 55], [x + 113, 55], [x + 90, 149], [x + 8, 149]], 'rgba(236,238,199,.17)');
      line(ctx, [[x, 52], [x + 7, 157]], '#3d6754', 6);
      line(ctx, [[x + 8, 57], [x + 12, 151]], '#92b096', 2);
    }
    rect(ctx, 48, 150, 864, 15, '#3c6350');
    rect(ctx, 49, 165, 862, 432, '#8e9b7e');
    // Generous centre aisle remains passable before every adjustment.
    rect(ctx, 354, 165, 300, 421, '#b3b497');
    for (let row = 0; row < 10; row++) for (let col = 0; col < 5; col++) {
      const x = 354 + col * 60, y = 167 + row * 43;
      rect(ctx, x + 2, y + 2, 56, 39, (row + col) % 2 ? '#c0bda0' : '#b4b298', 2);
    }
    for (let i = 0; i < 5; i++) {
      const x = 149 + i * 151;
      poly(ctx, [[x, 166], [x + 76, 166], [x + 190, 550], [x + 111, 550]], 'rgba(253,239,174,.18)');
      line(ctx, [[x + 70, 166], [x + 182, 550]], 'rgba(50,91,64,.16)', 6);
    }
    flowerBed(ctx, 100, 177, 244, 84, 'herbs');
    flowerBed(ctx, 390, 167, 201, 76, 'flowers');
    flowerBed(ctx, 697, 407, 151, 91, 'lavender');
    flowerBed(ctx, 109, 472, 174, 75, 'flowers');
    rect(ctx, 49, 163, 17, 432, '#3c6552');
    rect(ctx, 894, 163, 17, 432, '#325747');
    rect(ctx, 49, 585, 862, 13, '#618069');
    line(ctx, [[78, 182], [78, 561]], '#c4be96', 7);
    line(ctx, [[78, 182], [78, 561]], '#e2d9af', 3);
    [233, 357, 499].forEach(y => line(ctx, [[65, y], [78, y]], '#476b51', 5));
    plant(ctx, 855, 189, .78, '#d9b36e');
    plant(ctx, 847, 556, .74, null);
    threshold(ctx, 425, 581, 'GARDEN');
    if (flags.sightRoute) {
      [295, 339, 383, 427, 471].forEach(y => rect(ctx, 588, y, 6, 13, '#6e8160', 2));
    }
    if (flags.sightPots) {
      // Not an accessibility filter: the same clear space is present in room view.
      rect(ctx, 366, 398, 41, 19, 'rgba(245,229,176,.18)', 2);
    }
    glow(ctx, 487, 309, 285, 'rgba(253,228,150,.09)');
    ctx.restore();
  }

  function person(ctx, x, y, name, options) {
    const opts = options || {};
    const colours = {
      nell: { skin: '#d7ac86', hair: '#d6d3b9', top: '#a27068', bottom: '#777e69' },
      sam: { skin: '#b97e56', hair: '#4e493d', top: '#5a7d7c', bottom: '#696c61' },
      imani: { skin: '#79523b', hair: '#393c32', top: '#c59854', bottom: '#626f5b' },
      host: { skin: '#c79670', hair: '#51483d', top: '#8c684d', bottom: '#3e5c52' },
      visitor: { skin: '#c59c73', hair: '#5c4d3c', top: '#ead4a3', bottom: '#617567' }
    };
    const c = colours[name] || colours.visitor;
    ctx.save(); ctx.translate(x, y);
    poly(ctx, [[-13, 2], [12, 2], [36, 31], [13, 35]], 'rgba(20,37,27,.13)');
    ellipse(ctx, 3, 5, 19, 7, 'rgba(22,38,30,.27)');
    const stride = opts.walk ? Math.sin(opts.phase * 11) * 4 : 0;
    const bob = opts.walk ? Math.sin(opts.phase * 22) * 1.2 : 0;
    ctx.translate(0, bob);
    rect(ctx, -12, -12 + stride, 10, 17, c.bottom, 3); rect(ctx, 3, -12 - stride, 10, 17, c.bottom, 3);
    rect(ctx, -14, 1 + stride, 12, 6, '#595143', 3); rect(ctx, 3, 1 - stride, 12, 6, '#595143', 3);
    rect(ctx, -16, -43, 33, 36, c.top, [11, 11, 6, 6]);
    rect(ctx, -15, -40, 31, 32, gradient(ctx, -15, -40, 16, -8, [[0, 'rgba(255,240,194,.13)'], [1, 'rgba(20,37,30,.24)']]), [9, 9, 6, 6]);
    rect(ctx, -21, -35 - stride, 8, 23, c.top, 4); rect(ctx, 14, -35 + stride, 8, 23, c.top, 4);
    ellipse(ctx, -17, -12 - stride, 4, 5, c.skin); ellipse(ctx, 18, -12 + stride, 4, 5, c.skin);
    rect(ctx, -4, -48, 9, 9, c.skin, 2);
    ellipse(ctx, 0, -57, 16, 17, c.skin);
    if (name === 'nell') {
      ellipse(ctx, 0, -67, 17, 11, c.hair); ellipse(ctx, -14, -59, 5, 10, c.hair); ellipse(ctx, 13, -61, 5, 10, c.hair);
      rect(ctx, -11, -38, 22, 30, '#d8c7a2', 3); line(ctx, [[-8, -41], [-5, -34], [8, -34], [11, -41]], '#d8c7a2', 3);
      line(ctx, [[-9, -19], [9, -19]], '#bfae8b', 1);
    } else if (name === 'imani') {
      ellipse(ctx, -2, -70, 17, 11, c.hair); ellipse(ctx, 1, -79, 11, 10, c.hair);
      rect(ctx, -14, -62, 28, 6, '#48473c', 2); rect(ctx, -12, -61, 10, 7, '#3f443a', 3); rect(ctx, 3, -61, 10, 7, '#3f443a', 3);
      // Her cane rests beside her; she is already at home in this space.
      line(ctx, [[23, -27], [30, 12]], '#e9e3cd', 3); line(ctx, [[29, 6], [30, 12]], '#b97f61', 3);
    } else {
      ellipse(ctx, -2, -69, 16, 9, c.hair); ellipse(ctx, -13, -61, 5, 9, c.hair);
      if (name === 'sam') {
        line(ctx, [[12, -62], [16, -60], [16, -52]], '#bcb29a', 2);
        rect(ctx, -2, -36, 3, 25, '#47706e', 1);
      } else if (name === 'host') {
        rect(ctx, -10, -36, 22, 29, '#d1c29d', 2);
        line(ctx, [[-9, -37], [10, -37]], '#ede0b9', 2);
        rect(ctx, -5, -23, 12, 8, '#baa982', 1);
      } else {
        rect(ctx, -11, -38, 22, 7, '#e8b978', 3); rect(ctx, 7, -33, 7, 15, '#e8b978', 2);
      }
    }
    if (name !== 'imani') {
      const turn = opts.facing === 'left' ? -4 : opts.facing === 'right' ? 4 : 0;
      if (opts.facing !== 'up') {
        ellipse(ctx, -5 + turn, -57, 1.3, 1.7, '#4c4537'); ellipse(ctx, 6 + turn, -57, 1.3, 1.7, '#4c4537');
        line(ctx, [[turn - 3, -49], [turn, -48], [turn + 3, -49]], '#9e6e54', 1.2);
      } else ellipse(ctx, 0, -59, 15, 14, c.hair);
    }
    ctx.restore();
  }

  function drawObject(ctx, object, flags) {
    const { x, y, w, h, id } = object;
    if (object.kind === 'person') {
      if (id === 'nell' && flags.grief) return;
      const character = { samcafe: 'sam', imanigreen: 'imani' }[id] || id;
      person(ctx, x + w / 2, y + h / 2, character);
      const name = character === 'host' ? 'Café host' : character.charAt(0).toUpperCase() + character.slice(1);
      const width = character === 'host' ? 78 : 62;
      rect(ctx, x + w / 2 - width / 2, y - 80, width, 23, '#223f36', 4);
      text(ctx, name, x + w / 2, y - 64, 12, '#f4e6bd');
      return;
    }
    if (id === 'cake') {
      shadow(ctx, x, y, w, h); rect(ctx, x + 9, y + 54, w - 18, 30, '#7e8c70', 3);
      rect(ctx, x + 14, y + 18, w - 28, 54, '#91a184', 4);
      rect(ctx, x - 7, y - 11, w + 14, 51, '#dfd2ad', 6);
      rect(ctx, x - 7, y + 31, w + 14, 10, '#c2af87', [0, 0, 4, 4]);
      for (let i = 0; i < 5; i++) line(ctx, [[x + 11 + i * 36, y - 6], [x + 11 + i * 36, y + 27]], 'rgba(157,128,86,.13)', 1);
      if (!flags.grief) {
        ellipse(ctx, x + 88, y + 13, 46, 16, '#bcae89'); ellipse(ctx, x + 88, y + 9, 44, 15, '#f3e9c9');
        rect(ctx, x + 56, y - 14, 64, 24, '#c8a15e', [3, 3, 6, 6]);
        ellipse(ctx, x + 88, y - 12, 32, 12, '#e3c57d');
        ellipse(ctx, x + 88, y - 14, 30, 11, '#f0e0af');
        for (let i = 0; i < 6; i++) ellipse(ctx, x + 69 + i * 8, y - 15 + Math.sin(i * 3) * 4, 2, 1, '#d4b35c');
        ellipse(ctx, x + 95, y - 20, 7, 3, '#d7b658');
        if (flags.cake || flags.teaReady) { poly(ctx, [[x + 88, y - 13], [x + 115, y - 17], [x + 116, y + 7], [x + 91, y + 11]], '#d4b36f'); line(ctx, [[x + 88, y - 13], [x + 116, y - 17]], '#bb9b5c', 2); }
      }
      rect(ctx, x + 142, y - 1, 26, 26, '#e9dfc1', 2); line(ctx, [[x + 147, y + 5], [x + 162, y + 5]], '#c0b18a', 1);
      materialEdge(ctx, x + 8, y + 41, w - 16, 39, 9);
      if (flags.memoryRecipe) {
        for (let i = 0; i < 3; i++) {
          rect(ctx, x + 6 + i * 29, y + 12, 24, 19, '#f8edc7', 2);
          text(ctx, String(i + 1), x + 18 + i * 29, y + 26, 12, '#355849');
        }
      }
    } else if (id === 'mugs') {
      cabinet(ctx, x, y, w, h);
      if (!flags.grief && !flags.mugs && !flags.teaReady) {
        mug(ctx, x + 29, y - 3, '#6e93a6', .9); mug(ctx, x + 71, y - 5, '#9dafa1', .9); mug(ctx, x + 113, y - 3, '#c28670', .9);
      }
    } else if (id === 'radio') {
      cabinet(ctx, x, y, w, h);
      rect(ctx, x + 8, y - 40, 78, 43, '#ad885a', 6); rect(ctx, x + 14, y - 34, 44, 29, '#725f45', 3);
      for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) ellipse(ctx, x + 18 + col * 5, y - 30 + row * 4, 1, 1, '#b49b6c');
      rect(ctx, x + 64, y - 31, 13, 7, flags.quiet ? '#797455' : '#e1c484', 2);
      ellipse(ctx, x + 70, y - 13, 6, 6, '#cfb786'); ellipse(ctx, x + 70, y - 13, 3, 3, '#ad976e');
      line(ctx, [[x + 64, y - 40], [x + 74, y - 66]], '#8a866c', 2);
    } else if (id === 'flowers') {
      shadow(ctx, x, y, w, h);
      rect(ctx, x + 7, y + 57, 9, 36, '#87714c', 2); rect(ctx, x + w - 16, y + 57, 9, 36, '#87714c', 2);
      rect(ctx, x, y + 10, w, 61, '#ae9363', 3); rect(ctx, x - 5, y - 3, w + 10, 25, '#c6ac76', 3);
      line(ctx, [[x + 8, y + 6], [x + w - 8, y + 6]], '#b19967', 1);
      plant(ctx, x + 29, y + 9, .64, '#d59c87'); plant(ctx, x + 73, y + 9, .75, '#e3bf6e'); plant(ctx, x + 118, y + 9, .61, '#b2a0b6');
      rect(ctx, x + 23, y + 43, 96, 19, '#887b53', 2); rect(ctx, x + 28, y + 37, 87, 12, '#778b5b', 2);
      if (flags.flowers && !flags.grief) { rect(ctx, x + 98, y + 24, 23, 17, '#e4d5a7', 2); text(ctx, '✓', x + 110, y + 37, 13, '#596f4b'); }
    } else if (id === 'bench' || id === 'streetbench') {
      shadow(ctx, x, y, w, h);
      [[x + 15, y + 30], [x + w - 23, y + 30]].forEach(p => rect(ctx, p[0], p[1], 8, 32, '#69744e', 2));
      rect(ctx, x + 4, y - 29, 8, 70, '#6c7853', 2); rect(ctx, x + w - 12, y - 29, 8, 70, '#6c7853', 2);
      for (let i = 0; i < 3; i++) rect(ctx, x, y - 29 + i * 12, w, 9, '#a19465', 2);
      for (let i = 0; i < 3; i++) rect(ctx, x - 3, y + 8 + i * 10, w + 6, 8, '#b7a271', 2);
      line(ctx, [[x - 4, y], [x + 24, y]], '#707a52', 5); line(ctx, [[x + w - 24, y], [x + w + 4, y]], '#707a52', 5);
      rect(ctx, x + 52, y + 4, 50, 24, '#d9bd8a', 5); line(ctx, [[x + 59, y + 8], [x + 96, y + 23]], '#bba16c', 2);
      materialEdge(ctx, x - 3, y + 8, w + 6, 29, 5);
    } else if (id === 'table') {
      shadow(ctx, x, y, w, h); rect(ctx, x + 76, y + 23, 22, 63, '#8a6847', 7);
      ellipse(ctx, x + w / 2, y + 41, w / 2, 45, '#96714c'); ellipse(ctx, x + w / 2, y + 32, w / 2, 43, '#c29b6b');
      ellipse(ctx, x + w / 2, y + 30, w / 2 - 8, 36, '#c8a574');
      ellipse(ctx, x + w / 2, y + 30, 50, 27, '#ded2ac');
      if (flags.flowers || flags.teaReady || flags.grief) { rect(ctx, x + 78, y - 8, 19, 28, '#9aad95', 5); plant(ctx, x + 88, y + 4, .46, '#dfb365'); }
      if (flags.grief) {
        // A later Sunday has fresh stems; the mug follows the player's choice.
        if (flags.griefMugOut && !flags.griefMugAway) mug(ctx, x + 38, y + 30, '#6e93a6', .8);
      } else {
        if (flags.mugs || flags.teaReady) { mug(ctx, x + 38, y + 30, '#6e93a6', .8); mug(ctx, x + 130, y + 35, '#9dafa1', .8); mug(ctx, x + 86, y + 60, '#c28670', .8); }
        if (flags.cake || flags.teaReady) { ellipse(ctx, x + 60, y + 52, 16, 6, '#f4e9c6'); poly(ctx, [[x + 50, y + 49], [x + 68, y + 44], [x + 69, y + 51], [x + 51, y + 55]], '#e6cc8b'); }
      }
    } else if (id === 'photo') {
      cabinet(ctx, x, y, w, h, '#9c8961');
      rect(ctx, x + 13, y - 37, 43, 39, '#ab7e4e', 2); rect(ctx, x + 18, y - 33, 33, 29, '#d3d9b9');
      ellipse(ctx, x + 28, y - 22, 5, 6, '#c7a27a'); ellipse(ctx, x + 41, y - 20, 4, 5, '#d2b28b');
      rect(ctx, x + 22, y - 16, 12, 10, '#9d7d70', 3); rect(ctx, x + 36, y - 15, 10, 9, '#b99c58', 3);
      for (let i = 0; i < 3; i++) rect(ctx, x + 67, y - 3 - i * 6, 27, 5, ['#b98467', '#8e9a7c', '#d0b174'][i], 1);
    } else if (id === 'record') {
      cabinet(ctx, x, y, w, h, '#a38b61');
      rect(ctx, x - 2, y - 28, w + 4, 43, '#8e7551', 4); rect(ctx, x + 4, y - 25, w - 8, 32, '#c2ac7f', 3);
      ellipse(ctx, x + 37, y - 8, 25, 14, '#41483c'); ellipse(ctx, x + 37, y - 8, 19, 10, '#515648'); ellipse(ctx, x + 37, y - 8, 9, 5, '#c09261'); ellipse(ctx, x + 37, y - 8, 2, 2, '#d7d1a9');
      line(ctx, [[x + 72, y - 20], [x + 70, y - 1], [x + 56, y + 3]], '#6d7160', 3);
      for (let i = 0; i < 5; i++) rect(ctx, x + 13 + i * 12, y + 31, 8, 32, ['#78917d', '#c09968', '#b67c62', '#e0c18b', '#758e8d'][i], 1);
    } else if (id === 'notice' || id === 'noticeboard') {
      castShadow(ctx, x, y, w, h, 48);
      rect(ctx, x + 9, y + 33, 9, h - 24, '#5c654a', 2); rect(ctx, x + w - 18, y + 33, 9, h - 24, '#5c654a', 2);
      rect(ctx, x, y - 41, w, h + 13, '#6e654a', 4);
      rect(ctx, x + 5, y - 36, w - 10, h + 3, '#aa8c5a', 2);
      const improved = id === 'noticeboard' && flags.hearingNotice;
      if (improved) {
        rect(ctx, x + 11, y - 29, w - 22, 50, '#f1e9c7', 2);
        text(ctx, 'SATURDAY', x + w / 2, y - 11, 12, '#2e5048');
        text(ctx, 'AT TWO', x + w / 2, y + 7, 10, '#2e5048');
      } else {
        [[10, -29, 34, 42], [48, -24, 38, 39], [19, 7, 40, 20]].forEach((p, i) => {
          rect(ctx, x + p[0], y + p[1], p[2], p[3], ['#e6d5a8', '#b8c4a3', '#d4b280'][i], 1);
          for (let j = 0; j < 3; j++) line(ctx, [[x + p[0] + 5, y + p[1] + 9 + j * 6], [x + p[0] + p[2] - 5, y + p[1] + 9 + j * 6]], '#8e8a69', 1);
        });
      }
      materialEdge(ctx, x, y - 41, w, h + 13, 6);
    } else if (id === 'planter') {
      flowerBed(ctx, x, y, w, h, 'flowers');
      materialEdge(ctx, x - 3, y + h - 17, w + 6, 30, 6);
    } else if (id === 'gate') {
      castShadow(ctx, x, y, w, h, 36);
      rect(ctx, x - 3, y - 31, 10, h + 36, '#3f5c48', 2);
      rect(ctx, x + w - 7, y - 31, 10, h + 36, '#3f5c48', 2);
      for (let i = 0; i < 5; i++) rect(ctx, x + 7 + i * 11, y - 26, 8, h + 20, '#78916b', 2);
      line(ctx, [[x + 8, y + 38], [x + w - 10, y - 15]], '#587650', 6);
      rect(ctx, x + 9, y + 9, w - 18, 5, '#4e6c4c', 1);
      ellipse(ctx, x + w - 14, y + 5, 3, 3, '#dbbd81');
    } else if (id === 'menu') {
      cabinet(ctx, x, y, w, h, '#4c716a');
      const improved = flags.hearingMenu;
      rect(ctx, x + 15, y - 41, w - 29, 52, improved ? '#eee6c4' : '#274744', 3);
      text(ctx, 'MENU', x + w / 2, y - 22, 12, improved ? '#25493f' : '#d6c8a4');
      for (let i = 0; i < 3; i++) line(ctx, [[x + 25, y - 11 + i * 7], [x + w - 25, y - 11 + i * 7]], improved ? '#4a6655' : '#a2ac91', improved ? 2 : 1);
      if (improved) { rect(ctx, x + 4, y + 11, 47, 18, '#f5edce', 2); text(ctx, 'COPY', x + 28, y + 24, 9, '#2e5545'); }
    } else if (id === 'cafetable') {
      shadow(ctx, x, y, w, h);
      rect(ctx, x + w / 2 - 10, y + 17, 20, h - 13, '#3b5144', 5);
      ellipse(ctx, x + w / 2, y + h - 10, 43, 12, '#354b3e');
      ellipse(ctx, x + w / 2, y + 32, w / 2, 43, '#826344');
      ellipse(ctx, x + w / 2, y + 23, w / 2, 42, gradient(ctx, x, y - 19, x, y + 65, [[0, '#ccb181'], [1, '#a78558']]));
      ellipse(ctx, x + w / 2, y + 19, w / 2 - 7, 35, '#c4a575');
      for (let i = 0; i < 3; i++) line(ctx, [[x + 34, y + 5 + i * 13], [x + w - 34, y + 5 + i * 13]], 'rgba(104,72,36,.13)', 1);
      mug(ctx, x + 43, y + 16, '#e4d2a8', .85);
      mug(ctx, x + 122, y + 37, '#7d9b87', .85);
      rect(ctx, x + 77, y - 12, 23, 32, '#54776b', 5);
      plant(ctx, x + 88, y + 7, .35, '#d4b06d');
      if (flags.hearingSpace) {
        rect(ctx, x + 11, y + 34, 29, 22, '#efe5c3', 2);
        text(ctx, '↔', x + 25, y + 49, 17, '#365b4c');
      }
    } else if (id === 'pots') {
      castShadow(ctx, x, y, w, h, 23);
      [[17, 12, .8], [46, 29, .7], [18, 49, .55]].forEach((p, i) => {
        const px = x + p[0], py = y + p[1], s = p[2];
        poly(ctx, [[px - 18 * s, py - 23 * s], [px + 18 * s, py - 23 * s], [px + 13 * s, py + 6 * s], [px - 12 * s, py + 6 * s]], '#b27650');
        ellipse(ctx, px, py - 23 * s, 19 * s, 7 * s, '#cb9466');
        ellipse(ctx, px, py - 23 * s, 14 * s, 4 * s, '#5b5940');
        if (flags.sightPots && i === 0) plant(ctx, px, py - 4, .35, null);
      });
    } else if (id === 'route') {
      shadow(ctx, x, y, w, h);
      rect(ctx, x + 7, y + 7, 8, h - 3, '#55734f', 2); rect(ctx, x + w - 15, y + 7, 8, h - 3, '#55734f', 2);
      rect(ctx, x - 4, y - 23, w + 8, 47, '#a18f60', 3);
      rect(ctx, x + 4, y - 18, w - 8, 35, '#e4dab3', 2);
      line(ctx, [[x + 15, y + 6], [x + 44, y + 6], [x + 44, y - 7], [x + 94, y - 7], [x + 94, y + 6]], '#4e7558', 4);
      [15, 94].forEach(dx => ellipse(ctx, x + dx, y + 6, 5, 5, '#7d965e'));
      materialEdge(ctx, x - 4, y - 23, w + 8, 47, 5);
    } else if (id === 'seeds') {
      cabinet(ctx, x, y, w, h, '#54764f');
      rect(ctx, x + 9, y - 23, w - 18, 41, '#937344', 3);
      for (let i = 0; i < 4; i++) {
        const sx = x + 17 + i * 27;
        rect(ctx, sx, y - 32, 22, 36, ['#d6bf8d', '#c7c5a1', '#d6ad7d', '#c1c895'][i], 2);
        ellipse(ctx, sx + 11, y - 19, 6, 7, ['#94834c', '#63905c', '#c58c5f', '#78936b'][i]);
        if (flags.sightLabels) {
          rect(ctx, sx - 1, y + 9, 24, 12, '#f4edcd', 1);
          text(ctx, ['B', 'R', 'S', 'T'][i], sx + 11, y + 19, 10, '#2c513b');
          ellipse(ctx, sx + 4, y + 14, 1, 1, '#2c513b');
        }
      }
    }
  }

  function pointDistance(p, o) {
    const nx = clamp(p.x, o.x, o.x + o.w);
    const ny = clamp(p.y, o.y, o.y + o.h);
    return Math.hypot(p.x - nx, p.y - ny);
  }

  function objectsFor(roomId, state) {
    const flags = state || {};
    const room = rooms[roomId];
    if (!room) return [];
    return room.objects.filter(o => !(flags.grief && !flags.griefSkipped && o.id === 'nell')).map(o => {
      // Agreed changes alter the world, but never obstruct the player's route.
      if (o.id === 'pots' && flags.sightPots) return { ...o, x: 252, label: 'The pots, back in their place' };
      if (o.id === 'seeds' && flags.sightLabels) return { ...o, label: 'The clear seed labels' };
      if (o.id === 'menu' && flags.hearingMenu) return { ...o, label: 'The readable menu copy' };
      if (o.id === 'noticeboard' && flags.hearingNotice) return { ...o, label: 'The written gathering details' };
      if (o.id === 'cake' && flags.memoryRecipe) return { ...o, label: 'The recipe, one step at a time' };
      return { ...o };
    });
  }

  function foreground(ctx, roomId) {
    // Architectural cutaway edges and plant silhouettes frame, never veil,
    // the playable floor. Static framing remains identical in reduced motion.
    if (roomId === 'garden' || roomId === 'greenhouse') {
      [[29, 591, 1], [935, 608, -1]].forEach(p => {
        ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(p[2], 1);
        line(ctx, [[-14, 40], [2, -20], [9, -53]], '#1a4031', 7);
        [[-9, -3, -.8], [18, -24, .6], [5, -49, -.4], [30, 0, .9]].forEach(leaf => {
          ctx.save(); ctx.translate(leaf[0], leaf[1]); ctx.rotate(leaf[2]); ellipse(ctx, 0, 0, 12, 28, '#244c36'); ctx.restore();
        });
        ctx.restore();
      });
    } else {
      rect(ctx, 35, 600, 382, 14, '#50634f', 2);
      rect(ctx, 548, 600, 378, 14, '#50634f', 2);
      line(ctx, [[39, 600], [413, 600]], '#a7b18a', 2);
      line(ctx, [[552, 600], [920, 600]], '#a7b18a', 2);
    }
    rect(ctx, 0, 0, 43, H, gradient(ctx, 0, 0, 43, 0, [[0, 'rgba(5,24,22,.35)'], [1, 'rgba(5,24,22,0)']]));
    rect(ctx, 917, 0, 43, H, gradient(ctx, 917, 0, 960, 0, [[0, 'rgba(5,24,22,0)'], [1, 'rgba(5,24,22,.35)']]));
  }

  function create(canvas, callbacks) {
    const cb = callbacks || {};
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Still Here needs a 2D canvas context for the illustrated world. The room interface remains available.');
    let roomId = 'kitchen';
    let player = { ...rooms.kitchen.spawn };
    let flags = {};
    let paused = false;
    let reduced = false;
    let hidden = document.hidden;
    let destroyed = false;
    let target = null;
    let facing = 'down';
    let phase = 0;
    let lastTime = 0;
    let rafId = 0;
    let dirty = true;
    const inputs = { up: false, down: false, left: false, right: false };
    const background = document.createElement('canvas');
    background.width = W; background.height = H;
    const bg = background.getContext('2d');

    function allTargets() {
      const room = rooms[roomId];
      const exits = room.exits.filter(e => !Array.isArray(flags.availableRooms) || flags.availableRooms.includes(e.to));
      return objectsFor(roomId, flags).concat(exits.map(e => ({ ...e, id: 'exit:' + e.to })));
    }
    function notifyTarget() {
      const ordered = allTargets().map(o => ({ object: o, distance: pointDistance(player, o) })).filter(o => o.distance <= 87).sort((a, b) => a.distance - b.distance);
      const nearest = ordered.length ? ordered[0].object : null;
      if ((nearest && nearest.id) !== (target && target.id) || (nearest && nearest.label) !== (target && target.label)) {
        target = nearest;
        dirty = true;
        if (typeof cb.onTarget === 'function') cb.onTarget(target ? { id: target.id, label: target.label } : null);
      }
    }
    function blocked(x, y) {
      const room = rooms[roomId];
      const b = room.bounds;
      const r = 13;
      if (x < b.x + r || x > b.x + b.w - r || y < b.y + r || y > b.y + b.h - r) return true;
      return room.obstacles.concat(objectsFor(roomId, flags).filter(o => o.solid)).some(o => x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h);
    }
    function move(dx, dy) {
      let changed = false;
      // Small segments make tap-to-step and low frame rates respect thin obstacles.
      const segments = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6));
      for (let i = 0; i < segments; i++) {
        if (dx && !blocked(player.x + dx / segments, player.y)) { player.x += dx / segments; changed = true; }
        if (dy && !blocked(player.x, player.y + dy / segments)) { player.y += dy / segments; changed = true; }
      }
      if (dx) facing = dx > 0 ? 'right' : 'left';
      else if (dy) facing = dy > 0 ? 'down' : 'up';
      if (changed) { dirty = true; notifyTarget(); }
      return changed;
    }
    function clearInput() { Object.keys(inputs).forEach(k => { inputs[k] = false; }); dirty = true; }
    function rebuild() {
      bg.clearRect(0, 0, W, H);
      if (roomId === 'kitchen') kitchenBackground(bg, flags);
      else if (roomId === 'garden') gardenBackground(bg, flags);
      else if (roomId === 'sitting') sittingBackground(bg, flags);
      else if (roomId === 'street') streetBackground(bg, flags);
      else if (roomId === 'cafe') cafeBackground(bg, flags);
      else greenhouseBackground(bg, flags);
      dirty = true;
    }
    function resize() {
      if (destroyed) return;
      const size = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round((size.width || W) * scale));
      const height = Math.max(1, Math.round((size.height || (size.width || W) * H / W) * scale));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; dirty = true; }
    }
    function render(walking) {
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(background, 0, 0);
      const objects = objectsFor(roomId, flags);
      const layers = objects.map(o => ({ y: o.y + o.h, draw: () => drawObject(ctx, o, flags) }));
      layers.push({ y: player.y, draw: () => person(ctx, player.x, player.y, 'visitor', { walk: walking && !reduced, phase, facing }) });
      layers.sort((a, b) => a.y - b.y).forEach(l => l.draw());
      foreground(ctx, roomId);
      if (target) {
        const tx = target.x + target.w / 2;
        const ty = target.y + target.h + 10;
        const ringY = target.kind === 'person' ? target.y + target.h / 2 + 10 : ty;
        ctx.beginPath(); ctx.ellipse(tx, ringY, Math.max(21, Math.min(45, target.w * .42)), 9, 0, 0, tau);
        ctx.strokeStyle = '#f8edc5'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(tx, ringY, Math.max(23, Math.min(47, target.w * .42 + 2)), 11, 0, 0, tau);
        ctx.strokeStyle = '#61734e'; ctx.lineWidth = 1; ctx.stroke();
        // The same label is also emitted to the accessible HTML interface.
        ctx.font = '600 13px system-ui, sans-serif';
        const labelWidth = Math.min(285, ctx.measureText(target.label).width + 28);
        const labelX = clamp(tx, labelWidth / 2 + 65, W - labelWidth / 2 - 65);
        const labelY = clamp(target.y - (target.kind === 'person' ? 103 : 59), 195, 540);
        rect(ctx, labelX - labelWidth / 2 + 1, labelY + 2, labelWidth, 29, 'rgba(36,49,33,.18)', 10);
        rect(ctx, labelX - labelWidth / 2, labelY, labelWidth, 29, '#f8efd6', 10);
        text(ctx, target.label, labelX, labelY + 19, 13, '#43533c');
      }
      // Fine paper grain holds the hand-made feel at both laptop and phone scales.
      if (flags.grief) { ctx.fillStyle = 'rgba(240,211,173,.045)'; ctx.fillRect(0, 0, W, H); }
      dirty = false;
    }
    function frame(time) {
      if (destroyed) return;
      const dt = Math.min((time - (lastTime || time)) / 1000, .045);
      lastTime = time;
      let walking = false;
      if (!paused && !hidden) {
        let dx = Number(inputs.right) - Number(inputs.left);
        let dy = Number(inputs.down) - Number(inputs.up);
        if (dx || dy) {
          const normalise = dx && dy ? Math.SQRT1_2 : 1;
          walking = move(dx * normalise * dt * 175, dy * normalise * dt * 175);
          if (walking) phase += dt;
        }
      }
      if (dirty || walking) render(walking);
      rafId = requestAnimationFrame(frame);
    }
    function visibility() { hidden = document.hidden; clearInput(); lastTime = 0; }
    function click(event) {
      if (paused || hidden) return;
      canvas.focus({ preventScroll: true });
      const bounds = canvas.getBoundingClientRect();
      const p = { x: (event.clientX - bounds.left) / bounds.width * W, y: (event.clientY - bounds.top) / bounds.height * H };
      const hit = allTargets().find(o => p.x >= o.x - 8 && p.x <= o.x + o.w + 8 && p.y >= o.y - (o.kind === 'person' ? 70 : 25) && p.y <= o.y + o.h + 10);
      if (hit && pointDistance(player, hit) <= 87 && typeof cb.onInteract === 'function') cb.onInteract(hit.id);
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(canvas);
    else window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', clearInput);
    canvas.addEventListener('click', click);
    resize(); rebuild(); notifyTarget(); render(false);
    rafId = requestAnimationFrame(frame);

    return {
      setRoom(id, playerOptional) {
        if (!rooms[id]) return;
        roomId = id;
        const candidate = playerOptional && Number.isFinite(playerOptional.x) && Number.isFinite(playerOptional.y) ? playerOptional : rooms[id].spawn;
        player = { x: candidate.x, y: candidate.y };
        if (blocked(player.x, player.y)) player = { ...rooms[id].spawn };
        clearInput(); facing = 'up'; target = null;
        if (typeof cb.onTarget === 'function') cb.onTarget(null);
        rebuild(); notifyTarget(); render(false);
      },
      setFlags(nextFlags) {
        flags = { ...(nextFlags || {}) };
        if (flags.griefSkipped) flags.grief = false;
        if (blocked(player.x, player.y)) player = { ...rooms[roomId].spawn };
        rebuild(); notifyTarget();
      },
      setPaused(value) { paused = Boolean(value); if (paused) clearInput(); lastTime = 0; },
      setReducedMotion(value) { reduced = Boolean(value); dirty = true; },
      getPlayer() { return { x: Math.round(player.x), y: Math.round(player.y) }; },
      setInput(direction, pressed) {
        if (!Object.hasOwn(inputs, direction)) return;
        const next = !paused && !hidden && Boolean(pressed);
        if (inputs[direction] !== next) dirty = true;
        inputs[direction] = next;
      },
      step(direction) {
        if (paused || hidden) return;
        const delta = { up: [0, -24], down: [0, 24], left: [-24, 0], right: [24, 0] }[direction];
        if (delta) { move(delta[0], delta[1]); render(false); }
      },
      interact() { if (!paused && !hidden && target && typeof cb.onInteract === 'function') cb.onInteract(target.id); },
      destroy() {
        destroyed = true; cancelAnimationFrame(rafId); clearInput();
        if (observer) observer.disconnect(); else window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', visibility); window.removeEventListener('blur', clearInput); canvas.removeEventListener('click', click);
      }
    };
  }

  window.SHWorld = { rooms, create, objectsFor };
}());
