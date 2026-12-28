/* The drawings of things: what's in the shop, what's in his house, the bugs, the pond.
   One character is one pixel, and the colours are the letters in PAL (sprites.js). */

const rows = s => s.replace(/^\n+|\s+$/g, '').split('\n');
const ICONS = {}, icon = (name, s) => { ICONS[name] = rows(s); };

/* ---------------- things that do something ---------------- */
icon('glasses', `
.tttttt....tttttt.
tt....tttttt....tt
t......t..t......t
t......t..t......t
tt....tt..tt....tt
.tttttt....tttttt.`);
icon('tongue', `
....uuuuu.......
..uutttttuu.....
.uttpttttttu....
.utttuuutttu....
uttu...uttttu...
uttu....utttu...
.uu.....uttttu..
.........utttu..
.........uttttuu
..........uttttt
...........uuttt
.............uuu`);
icon('snorkel', `
........kkk
.......kttk
.......kyyk
.......kyyk
.......kttk
.......kttk
.......kttk
.......kttk
.......kttk
kk.....kttk
ktk....kttk
kttkkkkttk.
.kttttttk..
..kkkkkk...`);

/* ---------------- things to wear ---------------- */
icon('cap', `
......kkkkkkk...
....kktttttttkk.
...kttttttttttuk
..kyyyyyyyyytttk
..ktttttttttttuk
.kyyyyyyyyyyttk.
.kttttttttttuuk.
.ktttttttttuuk..
.kyyyyyyyyyyok..
.kkkkkkkkkkkkk..`);
icon('shades', `
kkkkkkkk.kkkkkkkk
kkwkkkkkkkkwkkkkk
kwkkkkk..kwkkkkkk
kkkkkkk...kkkkkkk
.kkkkk.....kkkkk.`);
icon('headphones', `
....kkkkkkk....
..kkbbbbbbbkk..
.kbbkkkkkkkbbk.
.kbk.......kbk.
.kbk.......kbk.
kkkkk.....kkkkk
kttkk.....kkttk
ktttk.....ktttk
ktttk.....ktttk
kttkk.....kkttk
kkkk.......kkkk`);
icon('tie', `
..kkkkk..
..ktttk..
...kuk...
..ktytk..
..kttyk..
.kyttttk.
.ktyttyk.
.kttyttk.
.ktttytk.
..kttyk..
...ktk...
....k....`);
icon('agbada', `
......kkkkk......
....kkvyyyvkk....
..kkvvvyqyvvvkk..
.kvvvvvyqyvvvvvk.
kvvvvvvyqyvvvvvvk
kvvvvvyyqyyvvvvvk
kvvvvvyqqqyvvvvvk
kvkkvvvyqyvvvkkvk
kk.kvvvvyvvvvk.kk
...kvvvvvvvvvk...
...kvvvvvvvvvk...
...kkkkkkkkkkk...`);
icon('jersey', `
..kkk.....kkk..
.kGGGkkkkkGGGk.
kGGwGGwwwGGwGGk
kGwGGwGwGwGGwGk
kkkGwGGwGGwGkkk
..kwGGwGwGGwk..
..kGGwGGGwGGk..
..kGwGGwGGwGk..
..kwGGwGwGGwk..
..kGGwGGGwGGk..
..kkkkkkkkkkk..`);
icon('crown', `
.k.....k.....k.
kyk...kyk...kyk
kyyk.kyyyk.kyyk
kyyykyyyyykyyyk
kyqyyyqyqyyyqyk
kyyyyyytyyyyyyk
kyytyyyyyyytyyk
kooooooooooooook
kkkkkkkkkkkkkkk`);
icon('slides', `
...kkkkk......
...kwwwk......
...ktttk......
...kwwwk......
...kwwwkk.....
...kwwwwwkkk..
.kkBBBBBwwwwk.
.kwBBBBBwwwwwk
kkkkkkkkkkkkkk
kxxxxxxxxxxxxk
.kkkkkkkkkkkk.`);

/* ---------------- things out of his stories ---------------- */
icon('gele', `
.....kkkkkk......
...kkppppppkkkk..
..kpprpppppppppk.
.kprpppprppppprpk
kpppppprppppprppk
kprpppprpppprpppk
.kpppprppppprppk.
.kkppprpppprppkk.
..kupppppppppuk..
..kkuuuuuuuuukk..
....kkkkkkkkk....`);
icon('trousers', `
.kkkkkkkkkkk.
.kDDDDDDDDDk.
.kBBBBkBBBBk.
.kBBBBkBBBBk.
.kBLBBkBLBBk.
.kBLBBkBLBBk.
.kBLBkkkBLBk.
.kBBBk.kBBBk.
.kBBBk.kBBBk.
.kBBBk.kBBBk.
.kDDDk.kDDDk.
.kkkkk.kkkkk.`);
icon('belt', `
.......kkkkk.......
kkkkkkkyyyyykkkkkkk
knnnnkyyqqqyyknnnnk
knenekyqytyqykenenk
knnnnkyyqqqyyknnnnk
kkkkkkkyyyyykkkkkkk
.......kkkkk.......`);
icon('beads', `
.....kttkwwk.....
..kyyk.....kyyk..
.kttk.......kttk.
.kwwk.......kwwk.
kyyk.........kyyk
.kwwk.......kwwk.
.kttk.......kttk.
..kyyk.....kyyk..
.....kwwkttk.....`);
icon('tree', `
......kkkkkk.........
...kkkllllllkkkk.....
..klllhhllllllllkk...
.kllhhllllgglllllgk..
.klllllglllllllllggk.
kllgllllllyllllgllggk
klllllytlllllllytllgk
kgllllyylllggllyylggk
.kggllllllllllllggggk
..kkgggggnnggggggkkk.
....kkkkknnkkkkkk....
........knnk..kk.....
........knnkkknk.....
........knnnnnk......
.........knnkk.......
.........knnk........
.........knnk........
........knnnnk.......
.......kknkknkk......`);
icon('parcel', `
.kkkkkkkkkkkkk.
keeeeeyyyeeeeek
keeeeeyyyeeeeek
kkkkkkkkkkkkkkk
keeeeeyyyeeeeek
kewweeyyyeeeeek
kewweeyyyeeekek
keeeeeyyyeeeeek
keeeeeyyyeeeeek
kkkkkkkkkkkkkkk`);
icon('calabash', `
......kk......
.....knnk.....
.....knnk.....
....kkeekk....
...keeEEeek...
..keeEeeeeek..
.keeEeeeeeeek.
.keeeeeeeeenk.
.knkekekekenk.
.kekekekekenk.
..knneeeennk..
...kknnnnkk...
.....kkkk.....`);
icon('candle', `
....k....
...kyk...
..kyqyk..
..kyqyk..
...kyk...
....k....
..kkkkk..
..kwwsk..
..kwwsk..
..kwwsk..
..kwwsk..
kkkwwskkk
kbbbbbbbk
.kkkkkkk.`);

icon('spray', `
...kkkk....
..kRRRRkkk.
..kRRRRk.kb
...kbbk..b.
..kkkkkk..b
.kbbbbbbk..
.kRRRRRRk..
.kRwwwwRk..
.kRwkkwRk..
.kRwwwwRk..
.kRRRRRRk..
.kRRRRRtk..
.kbbbbbbk..
.kkkkkkkk..`);
icon('shirt', `
..kkkkkkkkkkk..
.kEEkEkkkEkEEk.
kEEEkkEkEkkEEEk
kEEEEEEkEEEEEEk
kkkEEEEkE..Ekkk
..kE..EkEEEEk..
..kE..EkEEEEk..
..kEEEEkEEE.k..
..kEEEEkEEEEk..
..kE.EEkE..Ek..
..kEEEEkEEEEk..
..kkkkkkkkkkk..`);
icon('play', `
kkkkkkk........
kwwwwwkkkkkkkk.
kkkwkkkppppppk.
kwwwwwkpkkpkkpk
kwkwkwkppppppk.
kwwkwwkppkkppk.
.kwwwkkpkppkpk.
..kkk.kppppppk.
.......kppppk..
........kkkk...`);

/* ---------------- things to eat ---------------- */
icon('rice', `
.kkkkkkkkkkkkk.
kwwwwwwwwwwwwwk
kwwwwwwwwwwwwwk
kkkkkkkkkkkkkkk
kwRyRRekkeRRywk
kwRRRReneeRyRwk
kwyRReeeneRRRwk
kwwwwwwwwwwwwwk
.kkkkkkkkkkkkk.`);
icon('pepper', `
......kk..
.....kGk..
...kkkGkk.
..kRRGGRRk
.kRrRRRRRk
.kRrRRRRtk
.kRRRRRRtk
.kRRRRRttk
..kRRRttk.
...kkkkk..`);
icon('ramen', `
..........n...n
.........n...n.
........n...n..
...kkkkkkkkkk..
.kkEqEEwwwEqEkk
kEEqEEwwyywEEqk
kkkkkkkkkkkkkkk
kttttttttttttuk
.kttwtwtwtwtuk.
.ktttttttttuuk.
..kktttttuukk..
....kkkkkkk....`);
icon('vitamins', `
..kkkkkkk..
..kwwwwwk..
..kkkkkkk..
.kyyyyyyyk.
.kyqyyyyok.
.kwwwwwwwk.
.kwRwRwRwk.
.kwwwwwwwk.
.kyyyyyyok.
.kyyyyyyok.
.kkkkkkkkk.`);
icon('explosion', `
.......k.......
..k...kyk...k..
.kyk..kyk..kyk.
..kyykyqykyyk..
..kyRyqqqyRyk..
...kRqwwwqRk...
.kkyqqwwwqqykk.
kyyyqwwwwwqyyyk
.kkyqqwwwqqykk.
...kRqwwwqRk...
..kyRyqqqyRyk..
..kyykyqykyyk..
.kyk..kyk..kyk.
..k...kyk...k..
.......k.......`);

/* ---------------- things that only come round once a year ---------------- */
icon('goggles', `
.kkkkkkk.kkkkkkk.
kRRRRRRRkRRRRRRRk
kRTTTTTRRRTTTTTRk
kRTwTTTRkRTwTTTRk
kRTTTTTRkRTTTTTRk
.kRRRRRk.kRRRRRk.
..kkkkk...kkkkk..`);
icon('vaseline', `
.kkkkkkkkkkk.
kBBBBBBBBBBBk
kBLLLLLLLLLBk
kkkkkkkkkkkkk
kqqqqqqqqqqqk
kqwwwwwwwwwqk
kqwBwBwBwBwqk
kqwwwwwwwwwqk
kqqqqqqqqqqqk
.kkkkkkkkkkk.`);
icon('agbalumo', `
...kkkkkk...
..keeeeeek..
.keEEeeeeek.
keEEeeeeeeek
keEeewweeeek
keeewnnweeek
keeewnnweeek
keeeewweeenk
.keeeeeeenk.
..keeeennk..
...kkkkkk...`);
icon('accent', `
.....kkkkk.....
.....k...k.....
.kkkkkkkkkkkkk.
kvvvvvvvvvvvvvk
kvyyvvvvvvwwvvk
kvyyvvvvvvwwvvk
kvvvvvkkkvvvvvk
kkkkkkkykkkkkkk
kvvvvvkkkvvvvvk
kvvRRvvvvvvTTvk
kvvRRvvvvvvTTvk
kvvvvvvvvvvvvvk
.kkkkkkkkkkkkk.`);
icon('boxers', `
.kkkkkkkkkkkkk.
kwwwwwwwwwwwwwk
kkkkkkkkkkkkkkk
kpppppppppppppk
kptptppppptptpk
kptttppkpptttpk
kpptpppkppptppk
kppppppkppppppk
kpppppkkkpppppk
kpppppk.kpppppk
kkkkkkk.kkkkkkk`);
icon('mango', `
........kk..
......kkGk..
....kkGkk...
..kkyyyRkk..
.kyyyyyRRRk.
kyqyyyyyRRRk
kyqyyyyyyRRk
kyyyyyyyyRRk
kyyyyyyyyyRk
.kyyyyyyyyk.
..kkyyyykk..
....kkkk....`);
icon('balloon', `
...kkkkk...
..kRRRRRk..
.kRrrRRRRk.
.kRrRRRRRk.
.kRRRRRRRk.
.kRRRRRRtk.
..kRRRRtk..
...kRRtk...
....kkk....
....kkk....
.....k.....
....k......
.....k.....
......k....`);
icon('ram', `
...........kkkk.....
..kkkkkkkkkooookk...
.kwwswwwswkokkook...
kwwwwwswwwkokwkokkk.
kwswwwwwwwkookokwwwk
kwwwwswwwwwkkkkwwkwk
kswwwwwwwswwwwwwwwwk
kwwwswwwwwwwswwwwkk.
.kwwwwwswwwwwwwkk...
..kkkkkkkkkkkkkk....
...kNk..kNk.kNk.....
...kNk..kNk.kNk.....
...kkk..kkk.kkk.....`);
icon('umbrella', `
.......k.......
....kkkBkkk....
..kkBBBBBBBkk..
.kBBwBBBBBwBBk.
kBBwBBBBBBBwBBk
kBBwBBBBBBBwBBk
kkkkkkkkkkkkkkk
.......n.......
.......n.......
.......n.......
.......n.......
.....n.n.......
.....nnn.......`);
icon('boots', `
.kkkkk......
.kyyyk......
.kyqyk......
.kyyyk......
.kyyyk......
.kyyykkkk...
.kyyyyyyyk..
.kyyyyyyyyk.
.kooooooook.
.kkkkkkkkkk.`);
icon('corn', `
.........kk.
.......kkyyk
......kyqykk
.....kyykyyk
....kyqyykk.
...kyykyyk..
..kkGyykk...
.kGGkkGk....
.kGGGGk.....
kGkGGk......
kk.kk.......`);
icon('yam', `
..kkkkkkkkkkk..
.knnNnnnnnNnnk.
knnnnnnNnnnnnnk
knNnnnnnnnNnwwk
knnnnNnnnnnwwsk
.knnnnnnNnnwwk.
..kkkkkkkkkkk..`);
icon('bag', `
....kkkkk....
...k.....k...
..kkkkkkkkk..
.kBBBBBBBBBk.
.kBBBBBBBBBk.
kkBLLLLLLLBkk
kBkkkkkkkkkBk
kBBBkyyykBBBk
kBBBkyyykBBBk
kBBBkkkkkBBBk
kBBBBBBBBBBBk
.kkkkkkkkkkk.`);
icon('flag', `
kkkkkkkkkkkkkk.
knGGGGwwwwGGGGk
knGGGGwwwwGGGGk
knGGGGwwwwGGGGk
knGGGGwwwwGGGGk
knGGGGwwwwGGGGk
knkkkkkkkkkkkk.
kn.............
kn.............
kn.............
kn.............`);
icon('sheet', `
...kkkkkk...
..kwwwwwwk..
.kwwwwwwwwk.
.kwkkwwkkwk.
kwwkkwwkkwwk
kwwwwwwwwwwk
kwwwwkkwwwwk
kwwwwwwwwwwk
kwwwwwwwwwsk
kwwswwwwswsk
kkwkkwwkkwkk`);
icon('nothing', `
kk.kk.kk.kk.kk
k............k
..............
k............k
k............k
..............
k............k
k............k
..............
kk.kk.kk.kk.kk`);

/* ---------------- the games ---------------- */

/* gunn's family tree */
icon('scheme', `
.......kkk...kkk.......
......kyyyk.kyyyk......
......kykyklkykyk......
......kyyyklkyyyk......
.....klllllllllllk.....
.....klrkkkkkkkrlk.....
......kgglllllggk......
.......kkkkkkkkk.......
......kkk.....kkk......
.....kwkwk...kwkwk.....
....kttkttk.kttkttk....
....kttkttk.kttkttk....
.....ktktk...ktktk.....
......kkk.....kkk......
..kkk.....kkk.....kkk..
.kwkwk...kwkwk...kwkwk.
kttkttk.kttkttk.kttkttk
kttkttk.kttkttk.kttkttk
.ktktk...ktktk...ktktk.
..kkk.....kkk.....kkk..`);

/* ---------------- what's in gunn's house. the bugs want these ---------------- */
const HOUSE = {};
const own = (name, s) => { HOUSE[name] = rows(s); };
own('chair', `
.kkkkkkkkk...
.kwwkwkwwk...
.kwwkwkwwk...
.kwwkwkwwk...
.kwwkwkwwk...
.kwwwwwwwk...
.kkkkkkkkkkk.
.kwwwwwwwwwk.
.kkkkkkkkkkk.
.kwk.....kwk.
.kwk.....kwk.
.kwk.....kwk.
.kkk.....kkk.`);
own('tv', `
....k.....k....
.....k...k.....
......k.k......
kkkkkkkkkkkkkkk
knnnnnnnnnnnnnk
knkkkkkkkkknyyk
knkTTwTTTTknnnk
knkTwTTTTTknkkk
knkTTTTTwTknnnk
knkTTTTwTTknkkk
knkkkkkkkkknnnk
knnnnnnnnnnnnnk
kkkkkkkkkkkkkkk
..kk.......kk..`);
own('fan', `
...kkkkkkk...
..kbTbTbTbk..
.kTbTbkbTbTk.
.kbTbkTkbTbk.
.kTbkTRTkbTk.
.kbTbkTkbTbk.
.kTbTbkbTbTk.
..kbTbTbTbk..
...kkkkkkk...
.....kwk.....
.....kwk.....
.....kwk.....
.....kwk.....
...kkwwwkk...
..kwwwwwwwk..
..kkkkkkkkk..`);
own('gen', `
....kkkkkkk....
...k.......k...
.kkkkkkkkkkkkk.
kyyyyyyyyyyyyyk
kyyykkkkkyyyyyk
kyyykbbbkyyRRyk
kkkkkkkkkkkkkkk
kxxkbbbbbkxkxxk
kxxkbkkkbkxkxxk
kxxkbbbbbkxkxxk
kkkkkkkkkkkkkkk
.kk.........kk.`);
own('photo', `
kkkkkkkkkkkk
kyyyyyyyyyyk
kyEppppppEyk
kypprpprppyk
kyppppppppyk
kylwkllkwlyk
kylwkllkwlyk
kylrllllrlyk
kyEllkkllEyk
kyEvvvvvvEyk
kyyyyyyyyyyk
kkkkkkkkkkkk`);
own('clock', `
...kkkkkk...
.kkwwwwwwkk.
.kwwwkwwwwk.
kwwwwkwwwwwk
kwwwwkwwwwwk
kwwwwkkkkwwk
kwwwwwwwwwwk
kwwwwwwwwwwk
.kwwwwwwwwk.
.kkwwwwwwkk.
...kkkkkk...`);
own('calendar', `
..k......k..
kkkkkkkkkkkk
kttttttttttk
kttttttttttk
kkkkkkkkkkkk
kwkwkwkwkwwk
kwwwwwwwwwwk
kwkwkwRwkwwk
kwwwwwwwwwwk
kwkwkwkwwwwk
kwwwwwwwwwwk
kkkkkkkkkkkk`);
own('certificate', `
kkkkkkkkkkkkkkkk
kyyyyyyyyyyyyyyk
kywwwwwwwwwwwwyk
kywkkkkkkkkkkwyk
kywwwwwwwwwwwwyk
kywwkkkkkkkwwwyk
kywwwwwwwwwRRwyk
kywwkkkkwwwRRwyk
kywwwwwwwwwRwwyk
kyyyyyyyyyyyyyyk
kkkkkkkkkkkkkkkk`);

/* ---------------- the bugs. two frames each. they face right and get flipped when they fly left ---------------- */
const BUGS = {
  /* gunn's aunty. she isn't food */
  aunty: [`
.....pp......
kk..pppp..kk.
kLLk.kk.kLLk.
kLTLkkkkLTLk.
.kLLLkkLLLk..
..kLTkkTLk...
.kLLkkkkLLk..
.kTk.kk.kTk..
..k..kk..k...`, `
.....pp......
....pppp.....
..kk.kk.kk...
.kLTkkkkTLk..
.kLLLkkLLLk..
..kLTkkTLk...
..kLLkkLLk...
...kk.kk.kk..
.....kk......`],
  ant: [`
...bb..bb....
..baabbaab...
...baabaab...
....bb.b..kk.
.kkk.kkk.kkkk
kkkkkkkkkkkwk
.kkk.kkk.kkk.
..k.k.k.k....
.k..k.k..k...`, `
.............
.............
.bbbb.bbbb...
baaaabaaab.kk
.kkk.kkk.kkkk
kkkkkkkkkkkwk
.kkk.kkk.kkk.
...k.k.k.....
...k.k.k.....`],
  fly: [`
.bb...bb....
baab.baab...
.baabaab....
..kkkkkkkk..
.kddddkkttk.
kdldddkkttwk
kddddkkkttk.
.kkkkkkkkk..
..k..k..k...`, `
............
bbb.....bbb.
baaabbbaaab.
.bkkkkkkkk..
.kddddkkttk.
kdldddkkttwk
kddddkkkttk.
.kkkkkkkkk..
...k.k.k....`],
  moth: [`
kk........kk
kyyk.kk.kyyk
kyqykkkkyqyk
.kyyykkyyyk.
.kyokkkkoyk.
..kkykkykk..
..kyykkyyk..
...kk..kk...`, `
.....kk.....
..kk.kk.kk..
.kyykkkkyyk.
.kyqykkyqyk.
.kyokkkkoyk.
..kkykkykk..
...kykkyk...
....k..k....`],
  beetle: [`
..b......b..
.bab....bab.
.baabkkbaab.
..kttkkttk..
.kttkttkttk.
.ktttttttttk
.kttkttkttkk
..kttttttkwk
...kkkkkkkk.
...k..k..k..`, `
............
bbb......bbb
baabbkkbbaab
.bkttkkttkb.
.kttkttkttk.
.ktttttttttk
.kttkttkttkk
..kttttttkwk
...kkkkkkkk.
....k.k.k...`],
};
Object.keys(BUGS).forEach(k => { const f = BUGS[k].map(rows); BUGS[k] = { f, w: Math.max(...f[0].map(r => r.length)), h: f[0].length }; });
const CASE = rows(`
..kkk..
kkkkkkk
knnynnk
knnnnnk
kkkkkkk`);                                   // an investor's briefcase

/* ---------------- what floats in the pond ---------------- */
const PAD_BIG = rows(`
..........kkkkkkkkkkkkkkkkkkkk..................
.....kkkkkhhhhhhhhhhhhhhhhhhhk....kkkkkkk.......
..kkkhhhhhlllllllllllllllllllk...khhhhhhhkkkk...
.khhhllllllgllllllllgllllllllk.kkhllllgllllhhkk.
kllllllllllllggllllllgllllllllkkhhlllgglllllllhk
kdggllllllllllllgglllglllllllllllllggllllllllgdk
.kkddgggggggggggggggggggggggggggggggggggggggddk.
...kkkkkdddggggggggggggggggggggggggggggdddkkkk..
........kkkkkkkddddddddddddddddddddkkkkkk.......
...............kkkkkkkkkkkkkkkkkkkk.............`);
const PAD_SMALL = rows(`
.....kkkkkkkkkk.....
..kkkhhhhhlllllkkk..
.khhlllllllllll.kkk.
kgllllllllllll..llgk
kdgggglllllll.lllgdk
.kkddggggggggggddkk.
...kkkddddddddkkk...
......kkkkkkkk......`);
const LOTUS = rows(`
......kk......
.....kwwk.....
.kk.kwppwk.kk.
kwwkkwppwkkwwk
kwpwkwppwkwpwk
.kwppkppkppwk.
..kkppppppkk..
....kkkkkk....`);

/* ------------------------------------------------------------------ what each thing looks like on him.
   slot: where it goes. only one thing fits in each slot */
const lens = (at, ring, fill, glint) => [-1, 1].forEach(m => {
  const cx = at.CX + m * at.ex;
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    const d = Math.hypot(x, y), X = cx + x, Y = at.ey + y;
    if (d <= 5.6 && d > 4.5) at.put(X, Y, ring); else if (d <= 4.5 && fill) { const now = at.get(X, Y); if (fill === 'k' || now === 'w' || now === 'l' || now === 'h') at.put(X, Y, fill); }
  }
  if (glint) { at.put(cx - 2, at.ey - 2, 'w'); at.put(cx - 1, at.ey - 2, 'w'); at.put(cx - 2, at.ey - 1, 'w'); }
});
const bridge = (at, c) => { for (let x = -2; x <= 2; x++) at.put(at.CX + x, at.ey - 1, c); };
const onHead = (name, drop = 0) => at => at.stamp(ICONS[name], at.CX, Math.round(at.ey - 4 - ICONS[name].length + drop));
const inHand = (name, dx, dy) => at => { const h = at.hands[1]; at.stamp(ICONS[name], h[0] + dx, Math.round(h[1] + dy)); };

const WEAR = {
  glasses: { slot: 'eyes', draw: at => { lens(at, 't'); bridge(at, 't'); } },
  shades: { slot: 'eyes', draw: at => { lens(at, 'k', 'k', true); bridge(at, 'k'); } },
  goggles: { slot: 'eyes', draw: at => { lens(at, 'R', 'T', true); bridge(at, 'R'); } },
  snorkel: { slot: 'mask', draw: at => { for (let j = 0; j < 17; j++) for (let i = 0; i < 4; i++) { const x = at.CX + at.hx + 1 + i, y = at.ey - 10 + j; at.put(x, y, j === 0 || i === 0 || i === 3 ? 'k' : j === 2 || j === 3 ? 'y' : 't'); } [[12, 7], [11, 8], [10, 8], [9, 9], [8, 9]].forEach(([x, y]) => { at.put(at.CX + x, at.ey + y, 't'); at.put(at.CX + x, at.ey + y + 1, 'u'); }); } },
  cap: { slot: 'head', draw: onHead('cap', 3) },
  gele: { slot: 'head', draw: onHead('gele', 3) },
  crown: { slot: 'head', draw: onHead('crown', 4) },
  headphones: { slot: 'head', draw: at => {
    for (let y = -16; y < 1; y++) for (let x = -18; x <= 18; x++) { const o = (x / 15.6) ** 2 + (y / 9.4) ** 2, i = (x / 13.4) ** 2 + (y / 7) ** 2; if (o <= 1 && i > 1) at.put(at.CX + x + .5, at.ey + y + 1, (x / 14.8) ** 2 + (y / 8.6) ** 2 <= 1 && (x / 14.2) ** 2 + (y / 7.8) ** 2 > 1 ? 'b' : 'k'); }
    [-1, 1].forEach(m => at.paint((x, y) => at.E(x, y, at.CX + m * 14, at.ey + 5, 2.4, 4), (x, y) => y > at.ey + 6 ? 'u' : 't'));
  } },
  tie: { slot: 'neck', draw: at => { if (at.back) return; const y = Math.round(at.hc + at.hy); ['uttu', '.tu.', 'tyt.', 'ytty', 'ttyt', '.yt.', '..t.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && at.put(at.CX - 1.5 + i, y + j, c))); } },
  agbada: { slot: 'robe', sleeve: 'v', draw: at => {
    const top = at.bc - 5, wide = y => 7 + (y - top) * .72;
    at.paint((x, y) => y >= top && y < at.base - 1 && Math.abs(x - at.CX) <= wide(y), (x, y) => { const d = Math.abs(x - at.CX); return d < 1 ? 'q' : d < 2.2 && y < at.bc + 3 ? 'y' : d > wide(y) - 2 && (y & 1) ? 'X' : 'v'; });
  } },
  jersey: { slot: 'body', sleeve: 'G', cloth: (x, y, a) => (Math.abs(Math.floor(x - a.CX)) + Math.floor(y)) % 4 === 0 ? 'w' : 'G' },
  shirt: { slot: 'body', sleeve: 'E', cloth: (x, y, a) => (Math.floor(x) * 5 + Math.floor(y) * 3) % 11 === 0 ? 'l' : Math.abs(x - a.CX) < .8 ? 'e' : 'E' },
  trousers: { slot: 'legs', cloth: (x, y, a) => y > a.bc + .2 ? (Math.abs(x - a.CX) < 1 ? 'D' : 'B') : null },
  boxers: { slot: 'legs', sleeve: '', cloth: (x, y, a) => y > a.bc + .6 ? ((Math.floor(x) * 3 + Math.floor(y) * 2) % 7 === 0 ? 't' : 'p') : Math.abs(x - a.CX) < a.bx - 1 ? 'w' : null },
  belt: { slot: 'waist', cloth: (x, y, a) => { const d = Math.abs(x - a.CX), dy = y - (a.bc + 1); return d < 2.8 && Math.abs(dy) < 2.2 ? (d < 1.2 && Math.abs(dy) < 1 ? 't' : 'y') : Math.abs(dy) < 1.2 ? 'N' : null; } },
  beads: { slot: 'feet', late: at => [-1, 1].forEach(m => ['t', 'w', 'y', 't', 'w', 'y'].forEach((c, i) => at.put(at.CX + m * at.bx - 2.5 + i, at.base - 4 + (i < 1 || i > 4 ? 0 : 1), c))) },
  slides: { slot: 'feet', over: at => [-1, 1].forEach(m => { const f = at.CX + m * (at.bx + .6); at.paint((x, y) => y < at.base && y > at.base - 6 && (at.E(x, y, f, at.base - 1.4, 4, 2.4) || Math.abs(x - f + m * .8) < 2), (x, y) => y > at.base - 2 ? 'x' : y > at.base - 4 && Math.abs(x - f) < 3 ? 'B' : y === at.base - 5 ? 't' : 'w'); }) },
  boots: { slot: 'feet', over: at => [-1, 1].forEach(m => { const f = at.CX + m * (at.bx + .6); at.paint((x, y) => y < at.base && (at.E(x, y, f, at.base - 1.4, 4.2, 2.6) || (Math.abs(x - f + m * .6) < 2.6 && y > at.base - 7)), (x, y) => y > at.base - 2 ? 'o' : x < f - 1.2 ? 'q' : 'y'); }) },
  bag: { slot: 'neck', under: at => { [-1, 1].forEach(m => { for (let y = 0; y < 5; y++) at.put(at.CX + m * 3.6, at.bc - 3 + y, 'D'); }); at.paint((x, y) => x > at.CX + 5 && x < at.CX + 12 && y > at.bc - 6 && y < at.bc + 3, () => 'B'); } },
  umbrella: { slot: 'hand', draw: at => { const h = at.hands[1], y0 = at.ey - 15; for (let y = y0 + 8; y < h[1] + 4; y++) at.put(h[0], y, 'n'); at.paint((x, y) => y <= y0 + 9 && at.E(x, y, h[0] - 3.5, y0 + 9, 15, 8.6), (x, y) => { const d = Math.abs(x - h[0] + 3.5); return (d > 4 && d < 5.6) || (d > 10 && d < 11.4) ? 'w' : 'B'; }); } },
  balloon: { slot: 'hand', draw: at => { const h = at.hands[1]; for (let y = 14; y < h[1]; y++) at.put(h[0] + 6 + Math.round(Math.sin(y * .5) * .6 - Math.max(0, y - h[1] + 6) * .9), y, 'x'); at.paint((x, y) => at.E(x, y, h[0] + 6.5, 8, 5.2, 6), (x, y) => at.E(x, y, h[0] + 4.6, 6, 1.4, 2) ? 'r' : y > 11 ? 't' : 'R'); } },
  flag: { slot: 'hand', draw: inHand('flag', 6, -9) },
  corn: { slot: 'hand', draw: inHand('corn', 3, -7) },
  sheet: { slot: 'cover', draw: at => at.ghost() },
  /* the pond gives him this one. it's a lily pad and a flower, and he has decided it's a hat */
  bloom: { slot: 'bloom', draw: at => { at.stamp(PAD_SMALL, at.CX, Math.round(at.ey) - 12, true); at.stamp(LOTUS, at.CX + 1, Math.round(at.ey) - 18); } },
  vaseline: { slot: 'skin', draw: at => { const s = at.frame % 12 < 6 ? 0 : 1; [[-4, -3], [3, -2], [-9, 3], [10, 1], [0, 4]].forEach(([x, y], i) => { if ((i + s) % 2) { at.put(at.CX + x, at.hc + y, 'w'); at.put(at.CX + x + 1, at.hc + y, 'w'); at.put(at.CX + x, at.hc + y - 1, 'w'); at.put(at.CX + x - 1, at.hc + y, 'w'); at.put(at.CX + x, at.hc + y + 1, 'w'); } else at.put(at.CX + x, at.hc + y, 'w'); }); } },
};
