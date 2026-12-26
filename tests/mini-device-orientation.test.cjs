const test = require('node:test');
const assert = require('node:assert/strict');
const { createContext, drawMiniMedals } = require('../js/engine/compose.js');

const specs = {
  short: { w: .625, h: .6245, anchors: {} },
  tall: { w: .625, h: .826, anchors: { ribbon_attach: { x: .3125, y: .03 } } },
  clasp: { w: .26, h: .16 }, ribbon: {}
};
const store = { has: id => !!specs[id], load: id => ({ id, ...specs[id] }) };
for(const style of ['mounting', 'holding']){
  for(const orientation of [undefined, 'upright']){
    test('Aligned miniature medals and device spacing: ' + style + ' ' + (orientation || 'default'), async () => {
      const ctx = createContext({ opt: { miniDeviceOrientation: orientation } }, store);
      const medals = Array.from({ length: 8 }, (_, i) => ({
        key: String(i), medal: i % 2 ? 'short' : 'tall', ribbonAsset: 'ribbon', devices: ['clasp', 'clasp']
      }));
      const report = {};
      await drawMiniMedals(ctx, medals, { w: 3, centerX: 0, bottomY: 4 }, { style, perRow: 4, report });
      const layers = role => ctx.layers.filter(l => l.role === role);
      const bodies = layers('mini-medal'), drapes = layers('mini-drape'), devices = layers('device');
      assert.equal(bodies.length, 8);
      assert.equal(devices.length, 16);
      assert.equal(new Set(bodies.map(b => (b.y + b.h).toFixed(4))).size, 2);
      const close = (a, b) => assert.ok(Math.abs(a - b) < .0002, a + ' vs ' + b);
      close(Math.max(...bodies.map(b => b.y + b.h)), 4);
      bodies.forEach((b, i) => {
        close(b.y + b.h, report.boxes[i].y1);
        close(b.origin.y, drapes[i].y + drapes[i].h);
        const [a, c] = devices.slice(i * 2, i * 2 + 2);
        assert.equal(a.rotate, orientation ? 0 : 90);
        close(Math.abs(c.origin.y - a.origin.y), (orientation ? a.h : a.w) + .02);
      });
    });
  }
}
