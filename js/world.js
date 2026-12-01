/* Still Here — original, code-drawn Sunday rooms. No external art or dependencies. */
(function () {
  'use strict';

  const W = 960;
  const H = 640;
  const rooms = {
    kitchen: {
      name: "Nell’s kitchen",
      description: 'Afternoon light falls across the terracotta tiles. There is orange cake on the kitchen island, a little radio by the sink, and mugs waiting on the dresser. Nell is here. The garden door is at the back; the sitting room is to the right.',
      spawn: { x: 480, y: 510 },
      objects: [
        { id: 'nell', label: 'Talk with Nell', x: 600, y: 305, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'cake', label: 'The orange cake', x: 393, y: 345, w: 188, h: 78, kind: 'cake', solid: true },
        { id: 'mugs', label: 'Choose the mugs', x: 85, y: 182, w: 150, h: 63, kind: 'mugs', solid: true },
        { id: 'radio', label: 'The kitchen radio', x: 284, y: 178, w: 96, h: 67, kind: 'radio', solid: true }
      ],
      exits: [
        { id: 'garden-door', label: 'Go into the garden', to: 'garden', x: 773, y: 159, w: 104, h: 28 },
        { id: 'sitting-door', label: 'Go to the sitting room', to: 'sitting', x: 872, y: 365, w: 38, h: 100 }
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
      description: 'A broad stone path winds between beds of lavender and rosemary. Imani is beside the planting bench. There is a sunny seat under the apple tree. The kitchen door is at the lower left and the sitting room door at the lower right.',
      spawn: { x: 470, y: 510 },
      objects: [
        { id: 'imani', label: 'Talk with Imani', x: 550, y: 320, w: 32, h: 28, kind: 'person', solid: true },
        { id: 'flowers', label: 'Choose flowers together', x: 635, y: 219, w: 150, h: 86, kind: 'flowers', solid: true },
        { id: 'bench', label: 'Sit for a moment', x: 166, y: 318, w: 153, h: 56, kind: 'bench', solid: true }
      ],
      exits: [
        { id: 'kitchen-door', label: 'Go to the kitchen', to: 'kitchen', x: 103, y: 530, w: 104, h: 42 },
        { id: 'sitting-door', label: 'Go to the sitting room', to: 'sitting', x: 755, y: 530, w: 104, h: 42 }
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
      description: 'A soft green sofa faces a round table on a patterned rug. Sam is waiting by the window. There are photographs on the sideboard and records by the fireplace. The kitchen is to the left; the garden door is at the back.',
      spawn: { x: 470, y: 510 },
      objects: [
        { id: 'sam', label: 'Talk with Sam', x: 607, y: 292, w: 34, h: 28, kind: 'person', solid: true },
        { id: 'table', label: 'Gather for tea', x: 402, y: 353, w: 174, h: 90, kind: 'table', solid: true },
        { id: 'photo', label: 'A photograph on the sideboard', x: 630, y: 181, w: 100, h: 64, kind: 'photo', solid: true },
        { id: 'record', label: 'The record player', x: 795, y: 332, w: 87, h: 78, kind: 'record', solid: true }
      ],
      exits: [
        { id: 'kitchen-door', label: 'Go to the kitchen', to: 'kitchen', x: 51, y: 365, w: 38, h: 100 },
        { id: 'garden-door', label: 'Go into the garden', to: 'garden', x: 773, y: 159, w: 104, h: 28 }
      ],
      bounds: { x: 57, y: 165, w: 846, h: 420 },
      obstacles: [
        { x: 122, y: 187, w: 173, h: 74 },
        { x: 341, y: 188, w: 230, h: 79 },
        { x: 153, y: 465, w: 105, h: 78 },
        { x: 733, y: 484, w: 80, h: 72 }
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
  function shadow(ctx, x, y, w, h) {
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
    rect(ctx, 0, 0, W, H, '#e6dec6');
    rect(ctx, 35, 42, 896, 572, '#c6b99a', 12);
    rect(ctx, 49, 51, 862, 548, '#c3a97d', 6);
    rect(ctx, 49, 160, 862, 437, id === 'kitchen' ? '#c99d7d' : '#b29568');
    ctx.save(); ctx.beginPath(); ctx.rect(49, 160, 862, 437); ctx.clip();
    if (id === 'kitchen') {
      for (let row = 0; row < 10; row++) for (let col = 0; col < 15; col++) {
        const x = 42 + col * 64, y = 154 + row * 48;
        rect(ctx, x + 1, y + 1, 61, 45, (row + col) % 2 ? '#d0ab8d' : '#be8f74', 1);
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
    ctx.restore();
    rect(ctx, 49, 51, 862, 109, id === 'kitchen' ? '#d9ddc2' : '#d5d7bb');
    for (let x = 55; x < 910; x += 22) line(ctx, [[x, 56], [x, 159]], 'rgba(255,255,229,.13)', 1);
    rect(ctx, 49, 153, 862, 13, '#aeb391');
    rect(ctx, 49, 157, 862, 4, '#cdd0ad');
    rect(ctx, 49, 166, 862, 10, 'rgba(51,48,32,.08)');
    rect(ctx, 35, 49, 14, 552, '#b8b18f');
    rect(ctx, 911, 49, 14, 552, '#a4a587');
    rect(ctx, 35, 595, 890, 14, '#d9caaa', 3);
    rect(ctx, 49, 595, 862, 3, '#ece2c6');
    backDoor(ctx, 773, 'GARDEN', flags.grief);
    sideDoor(ctx, id === 'kitchen' ? 'right' : 'left', id === 'kitchen' ? 'SITTING ROOM' : 'KITCHEN');
    windowFrame(ctx, 409, 62, 153, 89, true, flags.grief);
    // The two plants on the sill make the house recognisable across visits.
    plant(ctx, 428, 159, .45, null); plant(ctx, 549, 159, .37, '#edc075');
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
    poly(ctx, [[-11, 16], [-6, -93], [5, -98], [12, 16]], '#8c7852');
    line(ctx, [[0, -24], [-31, -69]], '#8c7852', 10); line(ctx, [[1, -45], [33, -89]], '#8c7852', 9);
    [[-40, -100, 46], [30, -119, 48], [-10, -145, 48], [65, -87, 35], [-5, -89, 57]].forEach((p, i) => {
      ellipse(ctx, p[0], p[1], p[2], p[2] * .72, ['#69895a', '#7f975f', '#8ba168', '#72915c', '#86a066'][i]);
    });
    [[-38, -102], [24, -132], [52, -89], [-5, -77], [-13, -127]].forEach(p => {
      ellipse(ctx, p[0], p[1], 5, 6, '#d7a767'); line(ctx, [[p[0], p[1] - 4], [p[0] + 2, p[1] - 9]], '#6e7851', 2);
    });
    ctx.restore();
  }
  function gardenBackground(ctx, flags) {
    rect(ctx, 0, 0, W, H, '#dde1bf');
    rect(ctx, 35, 42, 890, 566, '#7c9669', 12);
    rect(ctx, 50, 57, 860, 536, '#90a579', 8);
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
    plant(ctx, 85, 566, .52, '#ebc991'); plant(ctx, 881, 566, .52, '#dba1a0');
    // Tiny static fallen petals are texture, never an obstacle or moving particle effect.
    [[365, 415], [537, 456], [334, 263], [628, 506], [609, 405], [368, 540]].forEach(p => ellipse(ctx, p[0], p[1], 3, 2, '#daca99'));
    rect(ctx, 596, 207, 7, 41, '#978460', 2); rect(ctx, 582, 201, 37, 21, '#e4d7af', 3);
    text(ctx, 'HERBS', 601, 215, 8, '#687253');
    if (flags.grief) { ctx.fillStyle = 'rgba(239,216,169,.045)'; ctx.fillRect(50, 57, 860, 536); }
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
  }

  function person(ctx, x, y, name, options) {
    const opts = options || {};
    const colours = {
      nell: { skin: '#d7ac86', hair: '#d6d3b9', top: '#a27068', bottom: '#777e69' },
      sam: { skin: '#b97e56', hair: '#4e493d', top: '#5a7d7c', bottom: '#696c61' },
      imani: { skin: '#79523b', hair: '#393c32', top: '#c59854', bottom: '#626f5b' },
      visitor: { skin: '#c59c73', hair: '#5c4d3c', top: '#ead4a3', bottom: '#617567' }
    };
    const c = colours[name] || colours.visitor;
    ctx.save(); ctx.translate(x, y);
    ellipse(ctx, 3, 5, 19, 7, 'rgba(44,44,31,.18)');
    const stride = opts.walk ? Math.sin(opts.phase * 11) * 4 : 0;
    const bob = opts.walk ? Math.sin(opts.phase * 22) * 1.2 : 0;
    ctx.translate(0, bob);
    rect(ctx, -12, -12 + stride, 10, 17, c.bottom, 3); rect(ctx, 3, -12 - stride, 10, 17, c.bottom, 3);
    rect(ctx, -14, 1 + stride, 12, 6, '#595143', 3); rect(ctx, 3, 1 - stride, 12, 6, '#595143', 3);
    rect(ctx, -16, -43, 33, 36, c.top, [11, 11, 6, 6]);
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
      person(ctx, x + w / 2, y + h / 2, id);
      const name = id.charAt(0).toUpperCase() + id.slice(1);
      rect(ctx, x + w / 2 - 29, y - 80, 58, 23, '#f3eace', 9);
      text(ctx, name, x + w / 2, y - 64, 12, '#4c5e4a');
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
    } else if (id === 'bench') {
      shadow(ctx, x, y, w, h);
      [[x + 15, y + 30], [x + w - 23, y + 30]].forEach(p => rect(ctx, p[0], p[1], 8, 32, '#69744e', 2));
      rect(ctx, x + 4, y - 29, 8, 70, '#6c7853', 2); rect(ctx, x + w - 12, y - 29, 8, 70, '#6c7853', 2);
      for (let i = 0; i < 3; i++) rect(ctx, x, y - 29 + i * 12, w, 9, '#a19465', 2);
      for (let i = 0; i < 3; i++) rect(ctx, x - 3, y + 8 + i * 10, w + 6, 8, '#b7a271', 2);
      line(ctx, [[x - 4, y], [x + 24, y]], '#707a52', 5); line(ctx, [[x + w - 24, y], [x + w + 4, y]], '#707a52', 5);
      rect(ctx, x + 52, y + 4, 50, 24, '#d9bd8a', 5); line(ctx, [[x + 59, y + 8], [x + 96, y + 23]], '#bba16c', 2);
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
    }
  }

  function pointDistance(p, o) {
    const nx = clamp(p.x, o.x, o.x + o.w);
    const ny = clamp(p.y, o.y, o.y + o.h);
    return Math.hypot(p.x - nx, p.y - ny);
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
      return room.objects.filter(o => !(flags.grief && o.id === 'nell')).concat(room.exits.map(e => ({ ...e, id: 'exit:' + e.to })));
    }
    function notifyTarget() {
      const ordered = allTargets().map(o => ({ object: o, distance: pointDistance(player, o) })).filter(o => o.distance <= 87).sort((a, b) => a.distance - b.distance);
      const nearest = ordered.length ? ordered[0].object : null;
      if ((nearest && nearest.id) !== (target && target.id)) {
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
      return room.obstacles.concat(room.objects.filter(o => o.solid && !(o.id === 'nell' && flags.grief))).some(o => x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h);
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
      else sittingBackground(bg, flags);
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
      const objects = rooms[roomId].objects.filter(o => !(flags.grief && o.id === 'nell'));
      const layers = objects.map(o => ({ y: o.y + o.h, draw: () => drawObject(ctx, o, flags) }));
      layers.push({ y: player.y, draw: () => person(ctx, player.x, player.y, 'visitor', { walk: walking && !reduced, phase, facing }) });
      layers.sort((a, b) => a.y - b.y).forEach(l => l.draw());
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

  window.SHWorld = { rooms, create };
}());
