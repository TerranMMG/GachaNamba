import type { ItemVisualSpec } from './machines/schema.ts';
import { drawCopperBlockSprite } from './copperBlockSprites.ts';
import { drawTropicalFishSprite } from './tropicalFishSprites.ts';

type SpritePainter = (
  ctx: CanvasRenderingContext2D,
  accent: string,
) => void;

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function matrix(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  rows: string[],
  palette: Record<string, string>,
): void {
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

const PAINTERS: Record<string, SpritePainter> = {
  // C4-01 Translucent purple digital pet egg
  m05_pet(ctx) {
    const pal: Record<string, string> = {
      o: '#1a112b',
      k: '#d9c4ff',
      b: '#8e57eb',
      d: '#572ba6',
      p: '#2b6b59',
      g: '#55d69c',
      s: '#a5c49c',
      x: '#1c3b2f',
      w: '#ffffff',
      c: '#ffe45e',
    };
    matrix(ctx, 3, 1, [
      '......oooooo......',
      '.....o..oo..o.....',
      '......oooooo......',
      '....ookkkkkkoo....',
      '...okwbbbbbbbbo...',
      '..okwbbpggpbbbdo..',
      '..okbbxxxxxxbbdo..',
      '..okbxssxsssxbdo..',
      '..okbxsxxsxsxbdo..',
      '..okbxssssssxbdo..',
      '..okbxssxxssxbdo..',
      '..okbbxxxxxxbbdo..',
      '..okbbpggpbbbbdo..',
      '..obddbbbbbbdddo..',
      '..obd.c..c..c.do..',
      '...obd.c..c..do...',
      '...obdddddddddo...',
      '....oddddddddo....',
      '.....oooooooo.....',
    ], pal);
    // little top keychain ring
    px(ctx, 10, 0, 4, 1, '#d8e3f5');
    px(ctx, 10, 1, 1, 2, '#9aa8c7');
    px(ctx, 13, 1, 1, 2, '#9aa8c7');
    // screen glare
    px(ctx, 9, 7, 1, 1, '#e6ffdc');
  },

  // C4-02 Aqua translucent pocket pager
  m05_pager(ctx) {
    const pal: Record<string, string> = {
      o: '#0e1f26',
      h: '#c7fff8',
      b: '#3bd6c6',
      d: '#138282',
      s: '#b6eddb',
      x: '#17403a',
      c: '#216969',
      w: '#ffffff',
      r: '#ff6b9a',
    };
    matrix(ctx, 1, 4, [
      '..oooooooooooooooooo..',
      '.ohhhhhhhhhhhhhhhhhoo.',
      'ohwbbbbbbbbbbbbbbbbbdo',
      'ohbxxxxxxxxxxxxxxxxbdo',
      'ohbxssssssssssssssxbdo',
      'ohbxsxxxsxxxsx.xsxxbdo',
      'ohbxsx.xsxsxsx.xsx.bdo',
      'ohbxsxxxsxxxsxxxsxxbdo',
      'ohbxssssssssssssssxbdo',
      'ohbxxxxxxxxxxxxxxxxbdo',
      'ohbbbbbbbbbbbbbbbbbbdo',
      'obdd.cc.cc.cc.r..cccdo',
      'obdd.cc.cc.cc....cccdo',
      '.oddddddddddddddddddo.',
      '..oooooooooooooooooo..',
    ], pal);
    // side belt clip & strap bead
    px(ctx, 1, 7, 1, 6, '#90a3ba');
    px(ctx, 19, 1, 2, 3, '#c7fff8');
    px(ctx, 20, 0, 2, 2, '#ff6b9a');
  },

  // C4-03 Amber translucent MiniDisc
  m05_md(ctx) {
    const pal: Record<string, string> = {
      o: '#29150b',
      h: '#ffe7a8',
      b: '#f59c38',
      d: '#b85418',
      m: '#c9d7e8',
      s: '#eef7ff',
      w: '#ffffff',
      k: '#4a2e1f',
    };
    matrix(ctx, 2, 2, [
      '.oooooooooooooooooo.',
      'ohhhhhhhhhhhhhhhhhho',
      'ohwbbbbbbbbbbbbbbbdo',
      'ohbbkkkkkkkkkkbbbbdo',
      'ohbbksssssssskbbbbdo',
      'ohbbksmmmmmmskbbbbdo',
      'ohbbksmw..wmskbbbbdo',
      'ohbbksm.oo.mskbbbbdo',
      'ohbbksmw..wmskbbbbdo',
      'ohbbksmmmmmmskbbbbdo',
      'ohbbksssssssskbbbbdo',
      'ohbbbbbbbbbbbbbbbbdo',
      'ohbkkkkkkkkkkkkkkbdo',
      'ohbkwwwwwwwwwwwwkbdo',
      'ohbkwbbbbbbbbbwwkbdo',
      'ohbkwwwwwwwwwwwwkbdo',
      'ohbdddddddddddddddo.',
      '.oddddddddddddddddo.',
      '..oooooooooooooooo..',
    ], pal);
    // sliding shutter highlight
    px(ctx, 7, 6, 1, 6, '#87f0ff');
    px(ctx, 13, 6, 1, 6, '#ff91c7');
  },

  // C4-04 Clear blue gamepad charm
  m05_pad(ctx) {
    const pal: Record<string, string> = {
      o: '#101830',
      h: '#b8ebff',
      b: '#3b9eff',
      d: '#1b50a8',
      k: '#1c2647',
      r: '#ff5c77',
      y: '#ffd94a',
      g: '#4dff9b',
      p: '#b47aff',
      w: '#ffffff',
    };
    matrix(ctx, 1, 5, [
      '...oooo......oooo...',
      '..ohhhhooooohhhhho..',
      '.ohwbbbbbbbbbbbbhdo.',
      '.ohbkkbbbbbbbbbbpbo.',
      'ohbkkkkbbbbbbbbbbgbo',
      'ohbbkkbbbbkbbkbybbrb',
      'ohbbbbbddbbbbddbbdbo',
      'ohbbbbdoodbbdoobbddo',
      'ohbbbddddb..bddddbdo',
      'ohbbddo........oddbo',
      '.obddo..........oddo',
      '..ooo............oo.',
    ], pal);
    // cable stub at top center
    px(ctx, 11, 2, 2, 4, '#243563');
    px(ctx, 10, 1, 4, 2, '#9ecaff');
    // tiny internal PCB hint
    px(ctx, 8, 7, 8, 1, '#31a88e');
  },

  // C4-05 Neon green cassette keychain
  m05_tape(ctx) {
    const pal: Record<string, string> = {
      o: '#0c2418',
      h: '#d4ffc4',
      b: '#4ee674',
      d: '#1b9449',
      w: '#fff9e6',
      l: '#ff70a6',
      k: '#1c2b22',
      g: '#eef5ec',
    };
    matrix(ctx, 1, 5, [
      '.oooooooooooooooooooo.',
      'ohhhhhhhhhhhhhhhhhhhho',
      'ohwllllllllllllllllbdo',
      'ohbwwwwwwwwwwwwwwwwbdo',
      'ohbwbbwwwwwwwwwwbwwbdo',
      'ohbwkkkkkkkkkkkkkwwbdo',
      'ohbwkgggkbbbgggkwwkbdo',
      'ohbwkgokgbbbgokgwwkbdo',
      'ohbwkgggkbbbgggkwwkbdo',
      'ohbwkkkkkkkkkkkkkwwbdo',
      'ohbbbbbbbbbbbbbbbbbbdo',
      'obddboooobbboooobbdddo',
      'obddbdoobdddbdoobddddo',
      '.oooooooooooooooooooo.',
    ], pal);
    // keychain loop
    px(ctx, 1, 2, 2, 4, '#cfdbe8');
    px(ctx, 2, 1, 3, 1, '#cfdbe8');
  },

  // C4-06 Smoke handheld console
  m05_handheld(ctx) {
    const pal: Record<string, string> = {
      o: '#12131f',
      h: '#cdd4e8',
      b: '#6d7591',
      d: '#3d4259',
      f: '#232638',
      s: '#9bbd4f',
      x: '#334d21',
      r: '#c92f5d',
      k: '#1d2030',
      w: '#ffffff',
    };
    matrix(ctx, 5, 1, [
      'oooooooooooooo',
      'ohhhhhhhhhhhho',
      'ohwfffffffffdo',
      'ohbfsssssssfdo',
      'ohbfsxsxsxsfdo',
      'ohbfssxxsssfdo',
      'ohbfsxxxsxsfdo',
      'ohbfsssssssfdo',
      'ohbfffffffffdo',
      'ohbbbbbbbbbbdo',
      'ohbbkbbbbbbbdo',
      'ohbkkkbbbbrbdo',
      'ohbbkbbbrbbbdo',
      'ohbbbbbbbbbbdo',
      'ohbbbbkkbbbbdo',
      'ohbbbddddbbbdo',
      'ohbdddddddddho',
      'ohbdddddbbbbdo',
      'oddddddddddddo',
      '.oddddddddddo.',
      '..oooooooooo..',
    ], pal);
    // translucent internal board glow
    px(ctx, 7, 17, 2, 2, '#419e84');
    px(ctx, 14, 15, 2, 3, '#c7a454');
  },

  // C4-SP Aurora glow-in-dark skeleton console
  m05_aurora(ctx) {
    const pal: Record<string, string> = {
      o: '#1b3042',
      w: '#ffffff',
      h: '#e0fff9',
      a: '#7cf7e4',
      b: '#a6a8ff',
      p: '#ff9ce6',
      y: '#fff48f',
      s: '#bfffc7',
      x: '#1c5957',
    };
    matrix(ctx, 4, 1, [
      '..oooooooooooo..',
      '.ohwwwwwwwwwaho.',
      '.ohwyxxxxxxxaao.',
      '.ohwxsassspxaao.',
      '.ohwxswwsspxaao.',
      '.ohwxsassspxaao.',
      '.ohwxbxxxxbxaao.',
      '.ohwaaaabbaaaao.',
      '.ohwpbbaaabpyao.',
      '.ohwbbpaaapbbao.',
      '.ohwaaayyyaaaao.',
      '.ohwaasaaasaaao.',
      '.ohwbbbbbbbbbbo.',
      '.ohwapabbabpabo.',
      '.ohwabbbbbbbabo.',
      '..oabbbbbbbbao..',
      '...oooooooooo...',
    ], pal);
    // aurora sparkle pixels around the secret toy
    px(ctx, 1, 3, 2, 1, '#fff48f');
    px(ctx, 2, 2, 1, 3, '#fff48f');
    px(ctx, 21, 5, 2, 1, '#7cf7e4');
    px(ctx, 22, 4, 1, 3, '#7cf7e4');
    px(ctx, 2, 16, 2, 1, '#ff9ce6');
    px(ctx, 20, 17, 2, 1, '#fff48f');
  },

  // C5-01 Melon cream soda
  m06_soda(ctx) {
    const pal: Record<string, string> = {
      o: '#1b1a29',
      r: '#ff2b52',
      h: '#ff8da1',
      g: '#35ad38',
      c: '#fff7e6',
      v: '#ffdeab',
      m: '#42f297',
      d: '#12a362',
      i: '#c7fff0',
      w: '#ffffff',
      s: '#ff5277',
      k: '#d4ebf5',
    };
    matrix(ctx, 5, 0, [
      '.......gg.....',
      '.....g.g..s...',
      '....orrs.ss...',
      '...orhro.s....',
      '...orrr..s....',
      '..occccwws....',
      '.ocwwccccsw...',
      '.ocvccccvs....',
      '.okwwwwwwko...',
      '.owmiimmmmo...',
      '.owmwwmmmdo...',
      '.owmmmiimdo...',
      '.owmiimmmdo...',
      '.owmdmmimdo...',
      '.owmmdddmdo...',
      '..owdddddo....',
      '...okwwko.....',
      '....okko......',
      '....okko......',
      '...okwwko.....',
      '..okkkkkko....',
      '..oooooooo....',
    ], pal);
  },

  // C5-02 Namba takoyaki wooden boat
  m06_takoyaki(ctx) {
    const pal: Record<string, string> = {
      o: '#29150d',
      w: '#ffe0a8',
      d: '#c98842',
      b: '#e8a258',
      t: '#ffcf78',
      s: '#632914',
      m: '#fff4cc',
      g: '#3fb848',
      r: '#ff664d',
      k: '#d4a36e',
    };
    matrix(ctx, 1, 4, [
      '...............k.k..',
      '..............k..k..',
      '.....ooo.ooo.k..k...',
      '....osssossso.k.k...',
      '...omsmgomsmgoooo...',
      '...obbtsobbtsossso..',
      '..osssossso.omsmgo..',
      '.omsmgomsmgo.bbtso..',
      '.obbtsobbtso.bbtdo..',
      'oowwwwwwwwwwwwwwwwo.',
      'oowddddddddddddddwo.',
      '.owddddddddddddddo..',
      '..odddddddddddddo...',
      '...ooooooooooooo....',
    ], pal);
    // red pickled ginger & warm steam wisps
    px(ctx, 6, 9, 2, 1, '#ff664d');
    px(ctx, 13, 10, 2, 1, '#ff664d');
    px(ctx, 5, 1, 1, 3, '#fff9e6');
    px(ctx, 10, 0, 1, 3, '#fff9e6');
  },

  // C5-03 Classic kissaten omurice
  m06_omurice(ctx) {
    const pal: Record<string, string> = {
      o: '#2e1612',
      p: '#f2f7ff',
      g: '#b0bfd6',
      w: '#ffffff',
      e: '#ffe65c',
      d: '#e0a626',
      k: '#ff2b2b',
      h: '#ff8a8a',
      l: '#47b849',
    };
    matrix(ctx, 1, 6, [
      '.......oooooo.......',
      '.....ooeeeeewoo.....',
      '...ooeeekkkeeewoo...',
      '..oeeeekhhkeeeeeoo..',
      '.oeeekkkeekkkeeeeeo.',
      'ooeeekheeeehkeeeeedo',
      'opeeeeeeeeeekeeedddo',
      'owpeeeeeeeddddddgppo',
      'owwppppggggggggppwwo',
      '.owwppppppppppppwwo.',
      '..oggwwwwwwwwwwggo..',
      '...oooooooooooooo...',
    ], pal);
    // cute green parsley garnish on plate corner
    px(ctx, 4, 12, 2, 2, '#47b849');
    px(ctx, 5, 11, 1, 1, '#7cf06e');
  },

  // C5-04 Morning thick toast & coffee set
  m06_toast(ctx) {
    const pal: Record<string, string> = {
      o: '#2b1911',
      c: '#a85f2a',
      h: '#f0b86e',
      b: '#ffecc2',
      y: '#ffd942',
      w: '#ffffff',
      g: '#b8c4d9',
      k: '#4a2515',
      s: '#fff5e0',
    };
    // Thick butter toast on left
    matrix(ctx, 1, 5, [
      '.oooooooooo.',
      'occhhhhhhcco',
      'ochbbbbbbhco',
      'ochbbyybbhco',
      'ochbbyybbhco',
      'ochbbbbbbhco',
      'ocbbbbbbbbco',
      'occhhhhhhcco',
      'occcccccccc.',
      '.oooooooooo.',
    ], pal);
    // Coffee cup on right
    matrix(ctx, 13, 8, [
      '..oooooo..',
      '.owkkkkyo.',
      '.owkkkkwooo',
      '.owwwwwwo.o',
      '.owwwwgwo.o',
      '..owggwooo',
      'owwwggwwwo',
      '.oggggggo.',
      '..oooooo..',
    ], pal);
    // rising steam
    px(ctx, 16, 4, 1, 2, '#fff5e0');
    px(ctx, 18, 3, 1, 3, '#fff5e0');
  },

  // C5-05 Showa pudding a la mode
  m06_pudding(ctx) {
    const pal: Record<string, string> = {
      o: '#241418',
      r: '#ff2b4f',
      h: '#ff96a8',
      w: '#fff9eb',
      c: '#6e2812',
      a: '#a84419',
      p: '#ffd44d',
      d: '#e09a1d',
      s: '#dbe6f5',
      m: '#8f9eb8',
      g: '#42b84a',
    };
    matrix(ctx, 3, 2, [
      '........g.........',
      '.......orho.......',
      '.......orrr.......',
      '......owwwwo......',
      '.....ooccccoo.....',
      '....occcccccco....',
      '....ocappppaco....',
      '...opppppppppdo...',
      '...opwwppppppdo...',
      '..oppwwppppppddo..',
      '.oowwpppppppddwoo.',
      'oswwswssssssswswso',
      '.ossmmmmmmmmmmsso.',
      '..ooossssssssooo..',
      '.....ossssmso.....',
      '....ommmmmmmmo....',
      '....oooooooooo....',
    ], pal);
  },

  // C5-06 Glowing Junkissa mini signboard
  m06_neon(ctx) {
    const pal: Record<string, string> = {
      o: '#1f0d24',
      f: '#e3c7a1',
      d: '#96704c',
      w: '#fff8e8',
      r: '#ff3864',
      p: '#ff8fb8',
      c: '#47f0ff',
      y: '#ffe45e',
      k: '#40262b',
    };
    matrix(ctx, 5, 1, [
      '...o......o...',
      '..oo......oo..',
      '.offffffffffo.',
      '.ofwwwwwwwwfo.',
      '.ofwrrwwrrwfo.',
      '.ofwrrrrrrwfo.',
      '.ofwrrwwrrwfo.',
      '.ofwwwwwwwwfo.',
      '.ofwccccccwfo.',
      '.ofwcwccwcwfo.',
      '.ofwccccccwfo.',
      '.ofwwwwwwwwfo.',
      '.ofwppyyppwfo.',
      '.ofwpyyyypwfo.',
      '.ofwppyyppwfo.',
      '.ofwwwwwwwwfo.',
      '.oddddddddddo.',
      '..oooooooooo..',
    ], pal);
    // warm neon bloom dots on border
    px(ctx, 3, 6, 1, 2, '#ff8fb8');
    px(ctx, 20, 6, 1, 2, '#ff8fb8');
    px(ctx, 3, 12, 1, 2, '#47f0ff');
    px(ctx, 20, 12, 1, 2, '#47f0ff');
  },

  // C5-SP Solid Gold Takoyaki Signboard charm
  m06_gold_tako(ctx) {
    const pal: Record<string, string> = {
      o: '#331d05',
      y: '#fff7ad',
      g: '#ffd230',
      d: '#c77f0c',
      b: '#874805',
      r: '#ff384d',
      w: '#ffffff',
    };
    // golden chain top
    px(ctx, 11, 0, 2, 3, '#ffd230');
    px(ctx, 10, 1, 1, 1, '#fff7ad');
    matrix(ctx, 2, 3, [
      '....oo....oo....oo..',
      '...oygo..oygo..oygo.',
      '..oygggooygggooygggo',
      '..ogddg..ogddg..ogdo',
      '..odbb....odbb..odbo',
      'oooooooooooooooooooo',
      'oyyyyyyyyyyyyyyyyygo',
      'oywgggggggggggggggdo',
      'oygggrrgggrrgggrrgdo',
      'oygggrrgggrrgggrrgdo',
      'oyggggggggggggggggdo',
      'oygwgggrrggggrrgggdo',
      'oyggggggggggggggggdo',
      'ogddddddddddddddddbo',
      '.obbbbbbbbbbbbbbbbo.',
      '..oooooooooooooooo..',
    ], pal);
    // gold twinkle sparkles
    px(ctx, 1, 5, 2, 1, '#ffffff');
    px(ctx, 21, 9, 2, 1, '#ffffff');
    px(ctx, 22, 8, 1, 3, '#fff7ad');
  },

  // B6-01 UmiusiGT Great Sea Slug (P1 Captain)
  umiusi_captain(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      r: '#ff66a6',
      p: '#ffa6cc',
      b: '#3388ff',
      d: '#1b4aa6',
      l: '#78beff',
      y: '#ffe359',
      g: '#d99414',
      G: '#ffc928',
      a: '#f5a642',
      w: '#ffffff',
      s: '#3b2c22',
      c: '#63f2ff',
    };
    matrix(ctx, 2, 3, [
      '....k..k....k..k....',
      '...krk..k..k..krk...',
      '...kpk..kkkk..kpk...',
      '....kbkkGGGGkkbk....',
      '...ksgGwaGGwaGgsk...',
      '...kkgGaaGGaaGgkk...',
      '..krkbbblbbblbbkrk..',
      '.kpkbblbbbbbbbdbkpk.',
      '.krkbbybbblbbbybkrk.',
      'kpkbbblbbyybbbdbkpk.',
      '.krkbbbbbllbbbdbkrk.',
      '.krkbbbbyybbbbdbkrk.',
      '..krkbbblbbbybbkrk..',
      '.kpkbbbbbbbbbbdbkpk.',
      '..krkbbrckcrbbkrk...',
      '..kpkkrpcrcpcrkpk...',
      '...krkpkkrkpkkrk....',
      '....kkk..kk..kkk....',
    ], pal);
    // Subtle Cola-Ice cyan sparkle accents
    px(ctx, 20, 4, 1, 1, '#63f2ff');
    px(ctx, 2, 19, 2, 1, '#63f2ff');
    px(ctx, 3, 18, 1, 3, '#c9faff');
  },

  // B6-02 UmiusiGT Coral Co-Captain (P2)
  umiusi_p2_slug(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      r: '#ff66a6',
      d: '#e8357c',
      l: '#ff9ac5',
      m: '#32e6b7',
      M: '#a8ffe4',
      c: '#63f2ff',
      y: '#ffe359',
      t: '#2bb39e',
      g: '#d99414',
      G: '#ffc928',
      a: '#c9faff',
      w: '#ffffff',
      s: '#3b2c22',
    };
    matrix(ctx, 2, 3, [
      '....k..k....k..k....',
      '...kmk..k..k..kmk...',
      '...kMk..kkkk..kMk...',
      '....ktkkGGGGkktk....',
      '...kstGwaGGwaGtsk...',
      '...kktGaaGGaaGtkk...',
      '..kmkrrrlrrrlrrkmk..',
      '.kMkrrmrrrrrrrdmkMk.',
      '.kmkrryrrrlrrryrkmk.',
      'kMkrrrlrryyrrrdrkMk.',
      '.kmkrrrrrllrrrdrkmk.',
      '.kmkrrrryyrrrrdrkmk.',
      '..kmkrrrlrrryrrkmk..',
      '.kMkrrrrrrrrrrdrkMk.',
      '..kmkrrMckcrMrrkmk..',
      '..kMkkMrcrcrMkkMk...',
      '...kmkMkkrrkkMkmk...',
      '....kkk..kk..kkk....',
    ], pal);
    px(ctx, 2, 5, 1, 1, '#a8ffe4');
    px(ctx, 21, 18, 1, 2, '#ff9ac5');
  },

  // B6-03 UmiusiGT Finest Pigeon
  umiusi_pigeon(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      g: '#9aa8ba',
      d: '#4b5568',
      l: '#edf2f7',
      w: '#ffffff',
      t: '#2bb39e',
      r: '#e8353e',
      y: '#ffc928',
      a: '#f5a642',
      h: '#cbd5e1',
    };
    matrix(ctx, 3, 4, [
      '.......k..k.......',
      '......kykk........',
      '.....kggggk.......',
      '....kagkkgak......',
      '....kaglkgak......',
      '.....kttttk.......',
      '....krwrwrwrk.....',
      '...kkrwrrrrkrk....',
      '.kkggklllllkgkggk.',
      'kggddglllllgddggk.',
      'kgddggllllllggddgk',
      '.kggkgllllllgkggk.',
      '..kkk.kllllk.kkk..',
      '......kggggk......',
      '.......kkkk.......',
    ], pal);
    // Retro headset boom mic & headband highlight
    px(ctx, 7, 5, 2, 1, '#cbd5e1');
    px(ctx, 13, 8, 2, 1, '#4b5568');
    px(ctx, 15, 7, 1, 2, '#130d24');
    // tiny sparkle
    px(ctx, 19, 4, 1, 1, '#ffc928');
  },

  // B6-04 UmiusiGT Moon Jellyfish
  umiusi_jellyfish(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      l: '#c4a1ff',
      d: '#8e68db',
      c: '#7ff6ff',
      w: '#ffffff',
      p: '#ff99df',
    };
    matrix(ctx, 4, 5, [
      '.....kkkkkk.....',
      '...kkccwwcckk...',
      '..kcccllllccck..',
      '.kcllppllppclck.',
      '.kcllpllplllldk.',
      'kcllkwllwklllddk',
      'kclllllllldllddk',
      '.kkddddddddddkk.',
      '..kc.kl.kl.k.ck.',
      '..k..k..k..k..k.',
      '...k..k..k..k...',
      '..kc.kl..k.k.ck.',
      '...k..k..k..k...',
      '..k...k...k..k..',
    ], pal);
    // Bio-arc electricity flecks
    px(ctx, 2, 7, 1, 2, '#7ff6ff');
    px(ctx, 1, 8, 1, 1, '#ffffff');
    px(ctx, 21, 9, 1, 2, '#7ff6ff');
    px(ctx, 22, 10, 1, 1, '#c4a1ff');
  },

  // B6-05 UmiusiGT Pufferfish
  umiusi_pufferfish(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      s: '#fff8dc',
      a: '#f59e3b',
      b: '#b86614',
      h: '#ffb64d',
      c: '#ffe8a3',
      d: '#f0ce7f',
      w: '#ffffff',
      p: '#ff66a6',
    };
    matrix(ctx, 2, 2, [
      '.........kk.........',
      '........kssk........',
      '...kk..khhhhk..kk...',
      '..ksskkaahhaakssk...',
      '...khhhaabaaahhhk...',
      '..khaaahhaahhaaahk..',
      '.kshaaahhaahhaaahsk.',
      '.kkhhaakwkakwkaahkk.',
      'ksshcchkkchkkchchssk',
      'ksscccspccccpscccssk',
      '.kkccccccccccdccckk.',
      '.kshcccdddddddccchsk',
      '..kscdddddddddddcs..',
      '...kkdddddssddddkk..',
      '..ksskddddddddkssk..',
      '...kk..kssssk..kk...',
      '........kkkk........',
    ], pal);
    // crisp top-left eye glints
    px(ctx, 9, 9, 1, 1, '#ffffff');
    px(ctx, 14, 9, 1, 1, '#ffffff');
    // tiny cryo bubble
    px(ctx, 20, 3, 2, 2, '#c9faff');
    px(ctx, 20, 3, 1, 1, '#ffffff');
  },

  // B6-06 UmiusiGT Mantis Shrimp Gunner
  umiusi_mantis(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      e: '#2ed8a3',
      d: '#199a73',
      c: '#63f2ff',
      r: '#e8353e',
      o: '#ff6e54',
      w: '#ffffff',
      y: '#ffe359',
      b: '#3388ff',
    };
    matrix(ctx, 4, 5, [
      '..kcccccccccck..',
      '.kcwwwo..owwwck.',
      '.kkoowk..kwoook.',
      '..kkkyk..kykkk..',
      '....kkrkkrkk....',
      '...krrrrrrrrrk..',
      '...keeceecddkrk.',
      '....keeeedddk...',
      '...keeecceddk...',
      '....keeeekdk....',
      '...keeecceddk...',
      '....keeeeedk....',
      '...koobbbbook...',
      '....kkkkkkkk....',
    ], pal);
    // flowing red bandana tail & cavitation spark
    px(ctx, 17, 10, 2, 1, '#e8353e');
    px(ctx, 19, 11, 2, 1, '#e8353e');
    px(ctx, 2, 6, 1, 2, '#63f2ff');
    px(ctx, 1, 7, 1, 1, '#ffffff');
    px(ctx, 21, 6, 1, 2, '#63f2ff');
  },

  // B6-07 UmiusiGT Night Heron Sentinel
  umiusi_heron(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      n: '#1f2a44',
      N: '#2e3e63',
      w: '#f4f7fa',
      s: '#d6e0ec',
      g: '#6a7b96',
      r: '#e8353e',
      a: '#f5a642',
      b: '#2b3245',
      y: '#ffc928',
      B: '#3388ff',
      c: '#63f2ff',
    };
    matrix(ctx, 2, 1, [
      '....................',
      '....................',
      '....................',
      '......kkkkkk........',
      '.kkkkkNNNNNNkkk.....',
      'kbbbbNnnNnnnwwwkk...',
      '.kbbbnrNaNnnnkkwwk..',
      '..kbbwsswwwwNnnkkk..',
      '...kkwwwwwwwNnnwwk..',
      '...kwwBBywwNggNnnwk.',
      '..kwwwyBBwggggggNkk.',
      '..kwwwwwwgggggggNk..',
      '..kwwwwwsgggggggNk..',
      '..kwwwwwsggggggNnk..',
      '...kwwwssgggggNnk...',
      '...kwwssssNggnnk....',
      '....ksssssNNNNk.....',
      '.....kkkkkknnk......',
      '......kyk..kyk......',
      '.....kyyk..kyyk.....',
      '......kkk...kkk.....',
      '....................',
    ], pal);
    px(ctx, 20, 3, 1, 1, '#ffc928');
    px(ctx, 19, 4, 2, 1, '#fff6d6');
  },

  // B6-08 UmiusiGT Blue-Ringed Octopus
  umiusi_octopus(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      d: '#4468e0',
      l: '#7c9bff',
      o: '#f5e1b0',
      w: '#ffffff',
      h: '#c8d2e6',
      r: '#e8353e',
      y: '#ffc928',
      b: '#3388ff',
      c: '#63f2ff',
    };
    matrix(ctx, 2, 1, [
      '.....kkkkkkkkkk.....',
      '...kkhhhhhhhhhhkk...',
      '..khkddddddddddkrkk.',
      '.khkdbbbddbbbddkryrk',
      '.khkdbcbddbcbddkrrk.',
      '.khkdbbbddbbbdbbbdk.',
      'khhkddllllddddbcbdk.',
      'khhkdwwwddwwwdbbbdk.',
      'khhkdkkkddkkkdddddk.',
      '.khkdwwwodwwwoodddk.',
      '.khhkooooooooooodk..',
      '..kkhhkoooooooodk...',
      '....kkdddddddddkk...',
      '...kddoooooooooodk..',
      '.kkddoododddodooddkk',
      'kddkdkdkdkkdkdkdkddk',
      'kokkdkokdkkdkokdkkok',
      '.kkkdkdkdkkdkdkdkkk.',
      '...kokdkokkokdkok...',
      '...kkkokkkkkkokkk...',
      '.....kkk....kkk.....',
      '....................',
    ], pal);
    px(ctx, 2, 3, 1, 1, '#63f2ff');
    px(ctx, 21, 12, 1, 1, '#63f2ff');
  },

  // B6-SP1 SECRET: Evil Land Slug Emperor (strictly SINGLE golden arch prop)
  umiusi_emperor(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      r: '#e8353e',
      d: '#a81c24',
      g: '#ffc928',
      y: '#fff4a6',
      s: '#82a63c',
      l: '#b8d470',
      b: '#567322',
      w: '#ffffff',
      c: '#f4ecd8',
    };
    matrix(ctx, 2, 1, [
      '....ky..........yk..',
      '....kgk.kkkkkk.kgk..',
      '.....kkkrgrgrgkkk...',
      '....kkrrrggrgrrrkk..',
      '...kgggrrrrrrrrrggk.',
      '...kdkkwwsssswwkkdk.',
      '...kgk.kwksskwk.kgk.',
      '..kgrk..kssssk..krgk',
      '..kgrk.ksllllsk.krgk',
      '..kgrk.ksbkkbsk.krgk',
      '.kggrk.kssbbssk.krgk',
      '.kgdrkksssssssskkrgk',
      '.kgdrrkssllllsskrgdk',
      '.kddrrksbssssbskrddk',
      '..kkddkssbggbsskkdk.',
      '...kkkksskgkgksskkk.',
      '......ksskg.gkss....',
      '.....kbbkg...gkbbk..',
      '.....kkkrrrrrrrkkk..',
      '.......krcccccrk....',
      '.......krrrrrrrk....',
      '........kkkkkkk.....',
    ], pal);
    // Secret glitter sparkles
    px(ctx, 1, 4, 2, 1, '#fff4a6');
    px(ctx, 2, 3, 1, 3, '#fff4a6');
    px(ctx, 21, 9, 2, 1, '#ffc928');
    px(ctx, 22, 8, 1, 3, '#fff4a6');
  },

  // B6-SP2 SECRET: Chairman Land Slug Omega framed inside a SINGLE parabolic golden arch
  umiusi_chairman(ctx) {
    const pal: Record<string, string> = {
      k: '#130d24',
      g: '#ffc928',
      y: '#fff6b8',
      G: '#c9830e',
      r: '#e8353e',
      d: '#a81c24',
      c: '#f4ecd8',
      w: '#ffffff',
      s: '#82a63c',
      l: '#b8d470',
      b: '#567322',
    };
    matrix(ctx, 1, 1, [
      '.......kggggggk.......',
      '.....kgyyyggyyyk......',
      '....kgyg..kk..gyk.....',
      '...kggk.kkrgrk.kggk...',
      '..kggk.kggrrggk.kggk..',
      '..kgk.kgkrrrrkgk.kgk..',
      '.kggk..kkwkkwkk..kggk.',
      '.kggk.kkskssks...kggk.',
      '.kGgk.kgksllskgk.kgGk.',
      '.kGgk.kgkskkskgk.kgGk.',
      '.kGgk.kdrkggkrdk.kgGk.',
      '.kGgk.kdrrgrrrdk.kgGk.',
      '.kGgk.kddrsrrddk.kgGk.',
      '.kGgk..kksllskk..kgGk.',
      '.kGgk..ksbbbbbk..kgGk.',
      'krrrrrrrrrrrrrrrrrrrrk',
      'krccwwwwwwwwwwwwwwccrk',
      'krccccccccccccccccccrk',
      'kddddddddddddddddddddk',
      '.kkkkkkkkkkkkkkkkkkkk.',
    ], pal);
    // Secret diamond sparkles
    px(ctx, 1, 2, 2, 1, '#ffffff');
    px(ctx, 2, 1, 1, 3, '#fff6b8');
    px(ctx, 21, 3, 2, 1, '#fff6b8');
    px(ctx, 22, 2, 1, 3, '#ffc928');
    px(ctx, 2, 21, 2, 1, '#ffc928');
    px(ctx, 20, 21, 2, 1, '#fff6b8');
  },
};

function drawFallbackToy(ctx: CanvasRenderingContext2D, accent: string): void {
  px(ctx, 6, 4, 12, 16, '#1a122e');
  px(ctx, 7, 5, 10, 7, accent);
  px(ctx, 8, 6, 3, 2, '#ffffff');
  px(ctx, 7, 12, 10, 1, '#261b40');
  px(ctx, 7, 13, 10, 6, '#e8ecf7');
  px(ctx, 10, 15, 4, 2, '#7b87a8');
}

const spriteCanvasCache = new Map<string, HTMLCanvasElement>();
const silhouetteCache = new Map<string, HTMLCanvasElement>();
const externalImageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();
const externalSilhouetteCache = new Map<string, HTMLCanvasElement>();
const externalLoadListeners = new Set<() => void>();

export function onExternalSpriteLoaded(cb: () => void): () => void {
  externalLoadListeners.add(cb);
  return () => {
    externalLoadListeners.delete(cb);
  };
}

function buildExternalSilhouette(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#241e42';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

export function getItemSpriteCanvas(visual: ItemVisualSpec): HTMLCanvasElement {
  const key = `${visual.spriteId}|${visual.accentColor}`;
  const cached = spriteCanvasCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    const painter = PAINTERS[visual.spriteId];
    if (painter) {
      painter(ctx, visual.accentColor);
    } else if (!drawTropicalFishSprite(ctx, visual.spriteId) && !drawCopperBlockSprite(ctx, visual.spriteId)) {
      drawFallbackToy(ctx, visual.accentColor);
    }
  }
  spriteCanvasCache.set(key, canvas);
  return canvas;
}

export function getItemSilhouetteCanvas(visual: ItemVisualSpec): HTMLCanvasElement {
  const key = `${visual.spriteId}|${visual.accentColor}`;
  const cached = silhouetteCache.get(key);
  if (cached) return cached;

  const src = getItemSpriteCanvas(visual);
  const canvas = document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#241e42';
    ctx.fillRect(0, 0, 24, 24);
    ctx.globalCompositeOperation = 'source-over';
  }
  silhouetteCache.set(key, canvas);
  return canvas;
}

function getExternalImage(url: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const status = externalImageCache.get(url);
  if (status === 'error' || status === 'loading') return null;
  if (status instanceof HTMLImageElement) return status;

  externalImageCache.set(url, 'loading');
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    externalImageCache.set(url, img);
    const sil = buildExternalSilhouette(img);
    if (sil) {
      externalSilhouetteCache.set(url, sil);
    }
    for (const listener of externalLoadListeners) {
      listener();
    }
  };
  img.onerror = () => {
    externalImageCache.set(url, 'error');
  };
  img.src = url;
  return null;
}

function getExternalSilhouetteCanvas(url: string): HTMLCanvasElement | null {
  const cached = externalSilhouetteCache.get(url);
  if (cached) return cached;
  const img = getExternalImage(url);
  if (!img) return null;
  const sil = buildExternalSilhouette(img);
  if (sil) {
    externalSilhouetteCache.set(url, sil);
  }
  return sil;
}

export function preloadItemSprites(
  machines: readonly { items: readonly { visual: ItemVisualSpec }[] }[],
): void {
  if (typeof Image === 'undefined') return;
  for (const machine of machines) {
    for (const item of machine.items) {
      if (item.visual.spriteUrl) {
        getExternalImage(item.visual.spriteUrl);
      }
    }
  }
}

/**
 * Draw an item pixel sprite (uses external PNG & generated silhouette when provided & loaded, otherwise crisp 24×24 procedural art).
 */
export function drawItemSprite(
  ctx: CanvasRenderingContext2D,
  visual: ItemVisualSpec,
  x: number,
  y: number,
  size: number,
  silhouette = false,
): void {
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  if (visual.spriteUrl) {
    if (silhouette) {
      const extSil = getExternalSilhouetteCanvas(visual.spriteUrl);
      if (extSil) {
        ctx.drawImage(extSil, Math.round(x), Math.round(y), Math.round(size), Math.round(size));
        ctx.imageSmoothingEnabled = prevSmooth;
        return;
      }
    } else {
      const ext = getExternalImage(visual.spriteUrl);
      if (ext) {
        ctx.drawImage(ext, Math.round(x), Math.round(y), Math.round(size), Math.round(size));
        ctx.imageSmoothingEnabled = prevSmooth;
        return;
      }
    }
  }
  const source = silhouette
    ? getItemSilhouetteCanvas(visual)
    : getItemSpriteCanvas(visual);
  ctx.drawImage(source, Math.round(x), Math.round(y), Math.round(size), Math.round(size));
  ctx.imageSmoothingEnabled = prevSmooth;
}

/**
 * Data URL helper for rendering crisp pixel icons inside DOM Mini-Booklet / Shelf overlays.
 */
export function getItemDataUrl(visual: ItemVisualSpec, silhouette = false): string {
  if (visual.spriteUrl) {
    if (!silhouette) {
      return visual.spriteUrl;
    }
    const extSil = getExternalSilhouetteCanvas(visual.spriteUrl);
    if (extSil) {
      return extSil.toDataURL();
    }
  }
  const canvas = silhouette
    ? getItemSilhouetteCanvas(visual)
    : getItemSpriteCanvas(visual);
  return canvas.toDataURL();
}
