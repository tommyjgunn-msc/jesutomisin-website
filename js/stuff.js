/* What there is to read, and what there is to buy.
   To add something to the shop: draw it in icons.js, then add a line to STOCK with the same key. */

const ANTS_BOOK = 'https://pagebookstore.com/products/how-to-get-rid-of-ants?_pos=1&_sid=4d0305b23&_ss=r';
const WINDOWS_BOOK = 'https://www.amazon.com/windows-Jesutomisin-Ipinmoye/dp/9789820178';
const AFRITONDO_BOOK = 'https://www.amazon.com/Travelling-Men-Dont-Die-Captivating/dp/1739490223';
const RAMEN = 'https://www.havehashad.com/hadposts/spicy-ramen-noodles';

/* e: the ebook, if there is one */
const BOOKS = [
  { t: 'how to get rid of ants', img: 'images/howtogetridofants.jpg', usd: 9.99, u: ANTS_BOOK },
  { t: 'windows', img: 'images/windows.jpg', usd: 9.99, u: WINDOWS_BOOK, e: { usd: 5.99, u: 'https://www.amazon.com/windows-Jesutomisin-Ipinmoye-ebook/dp/B08D9GLWPJ/ref=tmm_kin_swatch_0' } },
  { t: "travelling men don't die", img: 'images/travellingmen.jpg', usd: 14.63, u: AFRITONDO_BOOK, e: { usd: 6.62, u: 'https://www.amazon.com/Travelling-Men-Dont-Die-Captivating-ebook/dp/B0DJDVWRLC/ref=tmm_kin_swatch_0' } },
];

/* newest first.
   w: how many words, so gunn can work out how long it takes. leave it out if you don't know, and no time is shown.
   hook: what he says about it. no hook, no pitch: the heavy ones are only listed, he never sells them */
const SUB = 'https://jesutomisin.substack.com/p/';
const FICTION = [
  { t: 'emi', at: 'will this be a problem ?, 2026', w: 2019, u: 'https://willthisbeaproblem.co.ke/2026/11/10/emi/', hook: "it's about a man of fifty-two who has stopped dreaming." },
  { t: 'banquet for all!', at: 'khōréō, 2026', w: 4650, u: 'https://www.khoreomag.com/fiction/banquet-for-all/', hook: 'the kuyes are hungry, and the kuyes are fighting. it\'s the same problem.' },
  { t: 'what is before is hereafter', at: 'expat press, 2026', w: 3735, u: 'https://expatpress.com/what-is-before-is-hereafter-jesutomisin-ipinmoye/' },
  { t: 'tomorrow bless you, mr. noname', at: 'substack, 2025', w: 846, u: SUB + 'tomorrow-bless-you-mr-noname', hook: "it's about a man who takes a sneeze to the market." },
  { t: 'popping buttons!', at: 'twisted tongue press, 2025', w: 1302, u: 'https://twistedtonguepress.com/fiction/poppingbuttons/' },
  { t: 'afoshe', at: 'ojuju, 2025', w: 3996, u: 'https://ojujumagazine.wordpress.com/2025/10/24/afoshe/', hook: "it's a horror story. leave a light on." },
  { t: 'tfw u tell ur practical dad u want to do a mfa', at: 'cloudscent journal, 2025', w: 990, u: 'https://www.cloudscentjournal.com/issue-5/jesutomisin-ipinmoye', hook: 'his dad finds out what an mfa is.' },
  { t: 'solitude', at: 'happy noisemakers, 2024', w: 2312, u: 'https://happynoisemaker.com/solitude-hnm-prize-for-storytelling/', hook: 'the ground talks in it.' },
  { t: 'again!', at: "in travelling men don't die, 2024", u: AFRITONDO_BOOK },
  { t: 'beef wellington', at: 'brittle paper, 2023', u: 'https://brittlepaper.com/2023/12/table-setting-an-anthology-of-festive-african-writing-vol-ii-freedownload/' },
  { t: 'god-sent punishments are blessings, rarely', at: 'hobart after dark, 2022', w: 368, u: 'https://www.havehashad.com/hadposts/god-sent-punishments-can-be-a-blessing-rarely', hook: 'he speaks to God, and God tells him confusing things.' },
  { t: 'spicy ramen noodles', at: 'hobart after dark, 2022', w: 279, u: RAMEN, hook: "it's a recipe. you'll cry, but it's also a recipe." },
  { t: 'shuffering and shmiling', at: 'kenga, 2022', w: 2990, u: 'https://issuu.com/kengapublishing/docs/final_design_file_-_kenga_mag_-_music_issue_-_gen_/57', hook: "it's about a ghost and his record collection." },
  { t: 'plenty.', at: 'medium, 2021', w: 2242, u: 'https://jipinmoye17.medium.com/plenty-d3f1069a837e', hook: 'three men come over to talk about love.' },
  { t: 'this too shall pass', at: 'kreative diadem, 2020', w: 861, u: 'https://kreativediadem.com/this-too-shall-pass-by-jesutomisin-ipinmoye/' },
];
const ESSAYS = [
  { t: 'feel a way', at: 'substack, 25 december 2026', w: 2085, u: SUB + 'feel-a-way', hook: 'a man walks into a room full of mirrors.' },
  { t: 'joy by proxy', at: 'substack, 4 december 2026', w: 1994, u: SUB + 'joy-by-proxy', hook: "he's in a dark room looking for a wall." },
  { t: 'green, yellow, black.', at: 'substack, 2026', w: 2189, u: SUB + 'green-yellow-black' },
  { t: 'v is for voracious', at: 'substack, 2026', w: 2155, u: SUB + 'v-is-for-voracious' },
  { t: 'a whole world, contained.', at: 'substack, 2026', w: 1110, u: SUB + 'a-whole-world-contained', hook: "it's about a film, a lighthouse and some noodles." },
  { t: 'rationalising.', at: 'substack, 2026', w: 209, u: SUB + 'rationalising', hook: "he can't decide whether to go to a party." },
  { t: 'love, being, and other monstrous things', at: 'substack, 2026', w: 3539, u: SUB + 'love-being-and-other-monstrous-things', hook: "it's about witches. it's also about love." },
  { t: 'big sins, little sins', at: 'substack, 2026', w: 3630, u: SUB + 'big-sins-little-sins', hook: "it's about whether lying is as bad as murder." },
  { t: 'maximalism', at: 'substack, 2026', w: 1959, u: SUB + 'maximalism', hook: 'he went to an art exhibition for the free wine.' },
  { t: "ruminations on place, fantasy, and nkereuwem albert's the bone river", at: 'vector, 2025', w: 1217, u: 'https://vector-bsfa.com/2025/12/04/ruminations-on-place-fantasy-and-nkereuwem-alberts-the-bone-river/', hook: "it's about somebody else's book. he liked it." },
  { t: 'forgetting america.', at: 'substack, 2025', w: 2398, u: SUB + 'forgetting-america', hook: "he's trying to leave twitter." },
  { t: "if it's worth doing.", at: 'substack, 2025', w: 2956, u: SUB + 'if-its-worth-doing', hook: 'his mother is in this one. she has a proverb for everything.' },
  { t: 'thesis + antithesis', at: 'substack, 2025', w: 523, u: SUB + 'thesis-antithesis' },
  { t: 'stuck time.', at: 'substack, 2025', w: 1744, u: SUB + 'stuck-time', hook: 'his friend moves away, and time stops.' },
  { t: "sometimes, it's better to logout", at: 'iko africa, 2024', w: 4398, u: 'https://www.ikoafrica.com/user/read/65b0125bc57d201b572ef7f8?recommendations=false' },     // iko's page was giving an error in december 2026, so he doesn't sell it. if it's back, add  hook: "it's about the crusades. then it's about instagram."
  { t: 'on chatgpt, my luddite awakening, and why i hate computers', at: 'kenga, 2022', w: 2162, u: 'https://web.archive.org/web/20221224105839/https://kengadigital.com/stories/fuckcomputers', hook: "it's about why he hates computers. you're on one." },
];

/* ------------------------------------------------------------------ the shop
   everything is on one shelf, in this order. whatever is only here for a while goes to the front, and whatever isn't here yet goes to the end.
   when: the only days you can buy it, month-day to month-day. once it's bought, it's his all year. called: what that time of year is called
   from: the story it comes out of, and where to read it
   eat: he eats it straight away. again: you can buy it more than once */
const ants = t => ({ t, u: ANTS_BOOK }), win = t => ({ t, u: WINDOWS_BOOK });
const NOVEL = { t: "the novel he's writing now" };

const STOCK = {
  glasses: { name: 'reading glasses', note: "so i can see what you're pointing at", price: [3, 4], bought: "[shock] oh. [happy] so that's what you look like." },
  spray: { name: 'insect spray', note: "please don't buy this one", price: [1, 9], from: ants('how to get rid of ants'), bought: "[shock] who are you trying to kill ? [crying] that's my lunch !" },
  agbada: { name: 'an agbada', note: 'for when i become an important person', price: [7, 2], bought: '[proud] please, call me chief.' },
  parcel: { name: 'a parcel', note: "a man left it at the post office and didn't come back", price: [1, 3], from: ants('lalubu street, oke ilewo'), bought: "[suspicious] don't open it. [nervous] i mean it." },
  rice: { name: 'a pack of party rice', note: "six of these are missing. i don't know anything about it", price: [3, 7], eat: true, again: true, from: ants('belle full'), bought: "[munch] i said i don't know anything about it." },
  cap: { name: 'a cap', note: "it doesn't do anything", price: [5, 3], bought: "[smug] it doesn't do anything. i just wanted it." },
  calabash: { name: 'a calabash', note: 'for finding a husband. leave it at a junction', price: [4, 5], from: ants('husband material'), bought: "[love] i'm not looking for a husband. [shrug] it's just good to have one." },
  tongue: { name: 'a faster tongue', note: 'for your own benefit', price: [4, 3], bought: "[proud] it's faster now, so next time it's your fault." },
  tree: { name: 'a cashew tree', note: 'be polite to it. it might be somebody', price: [9, 4], from: ants('that space should have been left blank'), bought: "[nervous] good evening, sir. [normal] you have to greet it." },
  shades: { name: 'dark glasses', note: "so the bugs won't know it's me", price: [7, 8], bought: "[smug] who is gunn ? i don't know any gunn." },
  pepper: { name: 'one pepper', note: "to remind me that i'm alive", price: [1, 6], eat: true, again: true, from: ants('spicy!'), bought: "[spicy] i'm alive ! i'm alive !" },
  gele: { name: 'a gele', note: 'somebody has to help you tie it', price: [3, 2], from: ants("we don't speak of that"), bought: '[love] how do i look ? [proud] it took two of us.' },
  headphones: { name: 'headphones', note: "so i can't hear the bugs", price: [5, 6], bought: '[happy] they have been shouting my name since morning.' },
  belt: { name: 'a wrestling belt', note: 'it belonged to a man nobody could move', price: [9, 5], from: ants('that space should have been left blank'), bought: "[angry] come and move me. [smug] you see ? you can't." },
  ramen: { name: 'spicy ramen noodles', note: 'with a fried egg on top', price: [1, 2], eat: true, again: true, from: { t: 'spicy ramen noodles', u: RAMEN }, bought: "[munch] next time, you're making it." },
  snorkel: { name: 'a snorkel', note: 'somebody left it here', price: [1, 2], bought: "[nervous] a snorkel ? for what ? there's nothing down there. don't scroll down." },
  shirt: { name: 'his finest shirt', note: "some insects ate holes in it. i've dealt with them", price: [5, 4], from: win('anyone can bless you'), bought: '[proud] a bus conductor wore this to an important office.' },
  jersey: { name: 'a football jersey', note: 'we lost, but i still wear it', price: [4, 3], bought: '[sad] we lost. [proud] but look at me.' },
  candle: { name: 'a candle', note: 'for when they take the light', price: [2, 5], from: win('candle'), bought: '[happy] now somebody can sew.' },
  tie: { name: 'a tie', note: 'for business meetings', price: [2, 3], bought: '[proud] do you like money ? [smug] you see ? it\'s better with the tie.' },
  vitamins: { name: 'vitamins', note: "he's researching them", price: [3, 8], eat: true, again: true, from: NOVEL, bought: '[excited] i feel strong. [dizzy] i think i took too many.' },
  trousers: { name: 'blue trousers', note: "they were outside somebody's door", price: [2, 3], from: win('blue trousers'), bought: '[happy] they fit. [nervous] whose are they ?' },
  slides: { name: 'socks and slides', note: 'for going outside', price: [3, 5], bought: "[happy] i'm not going anywhere. but i could." },
  beads: { name: 'ankle beads', note: "they're for power", price: [3, 5], from: ants('good sh!t'), bought: '[proud] do you feel it ? [suspicious] i feel it.' },
  explosion: { name: 'an explosion', note: "he's researching these too", price: [8, 3], eat: true, again: true, from: NOVEL, bought: "[shock] ... [normal] that's the end of chapter one." },
  play: { name: 'a part in a play', note: 'no auditions, just come', price: [2, 7], again: true, from: ants('synecdoche, lagos!'), bought: '[crying] mother ! cry, mother ! [proud] that was acting.' },
  crown: { name: 'a crown', note: "don't worry about the price", price: [33, 2], bought: '[shock] you bought it ? [crying] nobody has ever bought it.' },

  goggles: { name: 'christmas goggles', note: 'everybody got these when they were seven', price: [5, 4], called: 'christmas', when: ['12-01', '01-06'], bought: '[excited] everything is blue !' },
  vaseline: { name: 'vaseline', note: "it's harmattan. look at my skin", price: [1, 2], called: 'harmattan', when: ['11-15', '02-28'], bought: "[proud] i'm shining." },
  accent: { name: 'a foreign accent', note: "he's just come back for christmas", price: [7, 3], called: 'december', when: ['12-10', '01-10'], bought: '[smug] i only went for two weeks, innit.', wearWord: ['use it', 'stop'] },
  agbalumo: { name: 'agbalumo', note: 'you chew it until it becomes gum', price: [1, 4], called: 'agbalumo season', when: ['12-01', '04-15'], eat: true, again: true, bought: "[tight] it's sour. [happy] give me another one." },
  boxers: { name: 'boxers and singlet', note: "it's what men get for valentine's", price: [3, 4], called: "valentine's", when: ['02-01', '02-20'], bought: "[love] you shouldn't have. [suspicious] really." },
  mango: { name: 'a mango', note: "it's from the neighbour's tree", price: [1, 3], called: 'mango season', when: ['03-01', '06-30'], eat: true, again: true, bought: '[munch] it fell by itself.' },
  nothing: { name: 'nothing', note: 'you can only get it today', price: [1, 1], called: 'april fools', when: ['04-01', '04-01'], again: true, bought: '[smug] thank you for buying nothing.' },
  balloon: { name: 'a balloon', note: "for children's day. i'm small, so it counts", price: [1, 2], called: "children's day", when: ['05-20', '05-31'], bought: "[excited] it's pulling me !" },
  ram: { name: 'a ram', note: "don't give it a name", price: [11, 2], called: 'sallah', when: 'sallah', bought: '[love] his name is sunday. [nervous] i know. i know.' },
  umbrella: { name: 'an umbrella', note: "it's only raining on me", price: [4, 5], called: 'the rains', when: ['06-01', '09-30'], bought: '[proud] now it can rain.' },
  boots: { name: 'rain boots', note: 'for the road outside', price: [3, 5], called: 'the rains', when: ['06-01', '09-30'], bought: "[happy] i live in water. i don't know why i wanted these." },
  corn: { name: 'roasted corn', note: "with coconut, if you're a good person", price: [1, 3], called: 'corn season', when: ['06-01', '08-31'], bought: "[happy] i'm not going to eat it now. i'm going to hold it." },
  yam: { name: 'a new yam', note: "you can't eat it before the festival", price: [2, 3], called: 'new yam', when: ['08-01', '08-31'], eat: true, again: true, bought: '[munch] happy new yam.' },
  bag: { name: 'a school bag', note: "he's a teacher. i have to set an example", price: [2, 3], called: 'the first day of school', when: ['09-01', '09-30'], bought: "[sad] i don't want to go." },
  flag: { name: 'a small flag', note: 'you have to wave it', price: [1, 1], called: 'independence day', when: ['09-25', '10-07'], bought: '[excited] happy independence !' },
  sheet: { name: 'a bedsheet', note: 'for halloween. i cut the holes myself', price: [1, 5], called: 'halloween', when: ['10-20', '11-02'], bought: "[normal] boo. [happy] it's me. it's gunn." },
};
/* things he can't wear or eat. he keeps them next to him */
const KEEPSAKES = ['tree', 'ram', 'calabash', 'candle', 'parcel', 'spray'];
