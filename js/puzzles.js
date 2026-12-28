/* The questions, the word lists and the clues. */

/* ------------------------------------------------------------------ general knowledge
   gunn always picks the bug. in the questions about places it's always wrong, and in the ones about animals it's always right */

/* the visitor's clock says roughly where they are. nothing is asked for, and nothing leaves the page.
   these are the places with their own questions. everywhere else gets the ones under ANYWHERE */
const PLACES = {
  'Africa/Lagos': 'nigeria', 'Africa/Accra': 'ghana', 'Africa/Nairobi': 'kenya', 'Africa/Kigali': 'rwanda',
  'Africa/Johannesburg': 'south africa', 'Indian/Mauritius': 'mauritius', 'Europe/London': 'the uk',
  'America/New_York': 'the us', 'America/Detroit': 'the us', 'America/Chicago': 'the us', 'America/Denver': 'the us', 'America/Phoenix': 'the us',
  'America/Los_Angeles': 'the us', 'America/Anchorage': 'the us', 'Pacific/Honolulu': 'the us',
};
const QUESTIONS = {
  nigeria: [
    { q: 'what do people shout when the light comes back ?', right: 'up NEPA !', wrong: ['happy new year !', 'goal !'], bug: 'moth !' },
    { q: 'what is egusi ?', right: 'melon seeds', wrong: ['groundnuts', 'beans'], bug: 'ground beetles' },
    { q: 'when did nigeria become independent ?', right: '1960', wrong: ['1957', '1963'], bug: 'the year of the locust' },
    { q: 'what is the capital ?', right: 'abuja', wrong: ['lagos', 'kano'], bug: 'a very big anthill' },
  ],
  ghana: [
    { q: 'when did ghana become independent ?', right: '1957', wrong: ['1960', '1947'], bug: 'the year of the locust' },
    { q: 'what colour is the star on the flag ?', right: 'black', wrong: ['gold', 'white'], bug: "that's not a star, that's a beetle" },
    { q: 'what is kenkey made from ?', right: 'fermented corn', wrong: ['cassava', 'rice'], bug: 'crickets' },
    { q: 'who made lake volta ?', right: 'people did, with a dam', wrong: ['a volcano', 'a meteorite'], bug: 'termites' },
  ],
  kenya: [
    { q: 'what is a matatu ?', right: 'a minibus', wrong: ['a dance', 'a stew'], bug: 'a very loud beetle' },
    { q: 'what is ugali made from ?', right: 'maize flour', wrong: ['rice', 'yam'], bug: 'flying ants' },
    { q: 'what does the name "nairobi" come from ?', right: 'cool water', wrong: ['big market', 'red hill'], bug: 'mosquitoes' },
    { q: 'when did kenya become independent ?', right: '1963', wrong: ['1957', '1970'], bug: 'the year of the locust' },
  ],
  rwanda: [
    { q: 'what happens on the last saturday of the month ?', right: 'everybody goes out to clean', wrong: ['everybody sleeps', 'a football match'], bug: 'the ants have a meeting' },
    { q: 'what did they ban in 2008 ?', right: 'plastic bags', wrong: ['loud music', 'sugar'], bug: 'wasps' },
    { q: "it's called the land of a thousand what ?", right: 'hills', wrong: ['lakes', 'roads'], bug: 'grasshoppers' },
  ],
  'south africa': [
    { q: 'how many official languages are there ?', right: 'twelve', wrong: ['nine', 'two'], bug: "one, and it's crickets" },
    { q: 'what is a robot ?', right: 'a traffic light', wrong: ['a policeman', 'a dance'], bug: 'an ant with a job' },
    { q: 'what is biltong ?', right: 'dried meat', wrong: ['a drum', 'a hat'], bug: 'dried locusts' },
  ],
  mauritius: [
    { q: 'which bird is on the coat of arms ?', right: 'the dodo', wrong: ['the chicken', 'the pigeon'], bug: 'a very big moth' },
    { q: 'what is inside a dholl puri ?', right: 'split peas', wrong: ['cheese', 'fish'], bug: 'termites' },
    { q: 'when did mauritius become independent ?', right: '1968', wrong: ['1960', '1992'], bug: 'the year of the locust' },
    { q: 'what is the blue on the flag for ?', right: 'the ocean', wrong: ['the sky', 'the mountains'], bug: 'blue butterflies' },
  ],
  'the uk': [
    { q: 'what exactly is big ben ?', right: 'a bell', wrong: ['a tower', 'a man'], bug: 'a wasp' },
    { q: 'what does "mind the gap" mean ?', right: "don't fall beside the train", wrong: ['look after your teeth', 'the shop is closed'], bug: "there's an ant" },
    { q: 'what colour are the postboxes ?', right: 'red', wrong: ['blue', 'black'], bug: 'the same colour as a bee' },
  ],
  'the us': [
    { q: 'how many stripes are on the flag ?', right: 'thirteen', wrong: ['fifty', 'seven'], bug: 'it depends on the bee' },
    { q: 'how many states are there ?', right: 'fifty', wrong: ['forty-eight', 'fifty-two'], bug: 'one for every ant' },
    { q: 'what do they call football ?', right: 'soccer', wrong: ['foot game', "they don't have it"], bug: 'beetle ball' },
  ],
  /* for everybody else, and for later on */
  animals: [
    { q: 'what does a frog use to help it swallow ?', right: 'its eyes', wrong: ['its hands', 'a glass of water'], bug: 'another bug' },
    { q: 'how many hearts does an octopus have ?', right: 'three', wrong: ['one', 'eight'], bug: 'none. it has ants' },
    { q: 'what does a tadpole turn into ?', right: 'a frog', wrong: ['a fish', 'a lizard'], bug: 'a mosquito' },
    { q: 'which one of these is a mammal ?', right: 'a bat', wrong: ['a penguin', 'a shark'], bug: 'a wasp' },
    { q: 'what do you call a lot of frogs ?', right: 'an army', wrong: ['a choir', 'a salad', 'a queue'], bug: 'a swarm' },
    { q: 'how does a frog drink ?', right: 'through its skin', wrong: ['with its tongue', 'with a straw', 'it asks'], bug: 'it squeezes a fly' },
    { q: 'where does an octopus keep its brain ?', right: 'around its throat', wrong: ['in its foot', 'at home', 'in its eye'], bug: 'in an ant' },
  ],
};
/* for every other country. the browser already knows the time there, and the local words for days and countries,
   so gunn (in questions.js) can work out the right answers by himself. {place} and {word} get filled in */
const ANYWHERE = {
  time: { q: 'what time is it in lagos right now ?', bug: 'time to eat a fly' },
  letters: { q: 'how many letters are there in "{place}" ?', bug: 'as many as a centipede has legs' },
  today: { q: 'what day is it in {place} ?', bug: 'flyday' },
  day: { q: 'what day is "{word}" ?', bug: 'flyday' },
  country: { q: 'where is "{word}" ?', bug: 'inside an anthill' },
};
const BUG_QUESTIONS = [
  { q: 'which of these comes in the most different kinds ?', bug: 'beetles', wrong: ['birds', 'monkeys', 'fish'] },
  { q: 'who makes honey ?', bug: 'bees', wrong: ['cows', 'trees', 'the supermarket'] },
  { q: 'which one of these is an insect ?', bug: 'a beetle', wrong: ['a spider', 'a snail', 'a worm'] },
  { q: 'what do frogs eat ?', bug: 'bugs', wrong: ['bread', 'grass', 'rice'] },
  { q: 'where does silk for clothes come from ?', bug: 'a moth', wrong: ['a sheep', 'a goat', 'a tree'] },
  { q: 'which one of these has six legs ?', bug: 'an ant', wrong: ['a spider', 'a crab', 'a lizard', 'a chair'] },
  { q: 'which one of these glows in the dark ?', bug: 'a firefly', wrong: ['a goat', 'a hen', 'a landlord', 'a cow'] },
  { q: 'who builds a tall house out of mud and spit ?', bug: 'termites', wrong: ['goats', 'snakes', 'engineers', 'sheep'] },
  { q: 'who tells its family where the food is by dancing ?', bug: 'a bee', wrong: ['a dog', 'a goat', 'a hen', 'an uncle'] },
  { q: 'which one of these hears with its legs ?', bug: 'a cricket', wrong: ['a rabbit', 'an owl', 'a cat', 'a horse'] },
  { q: 'which one of these tastes things with its feet ?', bug: 'a butterfly', wrong: ['a snake', 'a cat', 'a parrot', 'a cow'] },
  { q: 'which one of these has five eyes ?', bug: 'a wasp', wrong: ['a crab', 'a goat', 'a fish', 'a teacher'] },
  { q: 'who was flying first ?', bug: 'dragonflies', wrong: ['birds', 'bats', 'aeroplanes', 'angels'] },
  { q: 'which one of these can walk on water ?', bug: 'a pond skater', wrong: ['a goat', 'a hen', 'a cat', 'a horse'] },
  { q: 'which one of these can carry many times its own weight ?', bug: 'an ant', wrong: ['a horse', 'a cow', 'a man', 'a taxi'] },
  { q: 'which one of these bites the most people ?', bug: 'a mosquito', wrong: ['a shark', 'a snake', 'a dog', 'a baby'] },
];
/* and when those run out, he makes them up. questions.js works out the answers. bugs: what he says instead */
const MADE_UP = {
  sum: { q: 'what is {a} + {b} ?', bugs: ['a fly and a half', 'two beetles', '3/4 of a moth'] },
  debt: { q: 'i borrowed {a} from a fly and {b} from a moth. how much do i owe ?', bugs: ['nothing. i ate them', 'one bug'] },
  back: { q: 'i borrowed {a} from a wasp and gave back {b}. how much do i still owe ?', bugs: ['nothing. i ate the wasp', 'a smaller wasp'] },
  biggest: { q: 'which one of these is the biggest ?', bugs: ['a rhinoceros beetle', 'the queen ant'] },
  weekday: { q: 'what day was {date} ?', bugs: ['flyday', 'the day the ants came'] },
  clock: { q: 'what time is it in {city} right now ?', bugs: ['time to eat a fly', 'moth o\'clock'] },
  day: { q: 'what day is "{word}" ? it\'s {language}', bugs: ['flyday', 'the day before flyday'] },
  country: { q: 'where is "{word}" ? it\'s {language}', bugs: ['inside an anthill', 'where the locusts live'] },
  letters: { q: 'how many letters are there in {title} ?', bugs: ['as many as a centipede has legs', 'ask the bookworm'] },
  legs: { q: '{a} and {b} come to your house. how many legs is that ?', bugs: ['none. i ate them', 'too many. call the ants'] },
};
const LEGS = { ants: 6, spiders: 8, goats: 4, hens: 2, crabs: 10, moths: 6, frogs: 4, uncles: 2 };
const CITIES = {
  lagos: 'Africa/Lagos', accra: 'Africa/Accra', nairobi: 'Africa/Nairobi', cairo: 'Africa/Cairo', johannesburg: 'Africa/Johannesburg', london: 'Europe/London', 'new york': 'America/New_York',
  'los angeles': 'America/Los_Angeles', 'são paulo': 'America/Sao_Paulo', dubai: 'Asia/Dubai', delhi: 'Asia/Kolkata', kathmandu: 'Asia/Kathmandu', tokyo: 'Asia/Tokyo', sydney: 'Australia/Sydney', honolulu: 'Pacific/Honolulu',
};

/* ------------------------------------------------------------------ word search. where there's a title, every word is in the story */
const WORD_SETS = [
  { title: 'how to get rid of ants', what: "everything niran's boss sent him to buy", u: ANTS_BOOK, words: ['VASELINE', 'TISSUES', 'EGGS', 'BATTERIES', 'MORTEIN', 'COMBS'] },
  { title: 'spicy ramen noodles', what: 'everything that goes in the pot', u: RAMEN, words: ['ONIONS', 'GARLIC', 'PEPPERS', 'CHILLIES', 'RAMEN', 'SALT', 'EGG'] },
  { title: 'belle full', what: 'everything seyi ate, or wanted to', u: ANTS_BOOK, words: ['OFADA', 'AYAMASE', 'CHICKEN', 'PLANTAINS', 'BEANS', 'RICE', 'MEAT'] },
  { title: 'spicy!', what: "what's in morolayo's kitchen on a sunday", u: ANTS_BOOK, words: ['TOMATOES', 'PEPPERS', 'ONIONS', 'GINGER', 'RICE', 'WINGS', 'BLENDER'] },
];
/* these come later, when he's writing them himself */
const MORE_SETS = [
  { what: 'what the manager says he is', words: ['NIGERIAN', 'AUTHOR', 'TEACHER', 'ENGINEER', 'CURIOUS', 'ANXIOUS', 'CHAOTIC', 'PASSIONATE', 'SURVIVING'] },
  { what: 'words out of his titles', words: ['BANQUET', 'SOLITUDE', 'RAMEN', 'PLENTY', 'PROXY', 'VORACIOUS', 'WORLD', 'MONSTROUS', 'MAXIMALISM'] },
  { what: "money that gunn doesn't have", words: ['NAIRA', 'CEDI', 'SHILLING', 'RAND', 'FRANC', 'POUND', 'DOLLAR', 'RUPEE', 'KWACHA'] },
  { what: 'everything you need to pay him', words: ['HALF', 'THIRD', 'QUARTER', 'FIFTH', 'EIGHTH', 'NUMERATOR', 'IMPROPER', 'VULGAR'] },
  { what: 'what gunn wants for his birthday', words: ['GLASSES', 'AGBADA', 'SNORKEL', 'HEADPHONES', 'CROWN', 'TROUSERS', 'UMBRELLA', 'GELE', 'BALLOON'] },
  { what: "what's in the pond", words: ['WATER', 'LILY', 'PLUG', 'TADPOLE', 'MUD', 'MOON', 'BUBBLES', 'SECRETS'] },
  { what: "what the bugs took from gunn's house", words: ['CHAIR', 'TELEVISION', 'FAN', 'GENERATOR', 'CLOCK', 'CALENDAR', 'PICTURE', 'CERTIFICATE'] },
];
const BUG_WORDS = ['ANT', 'FLY', 'BEE', 'MOTH', 'WASP', 'GNAT', 'ROACH', 'MIDGE', 'APHID', 'LOCUST', 'BEETLE', 'CRICKET'];

/* ------------------------------------------------------------------ crossword */
const CLUES = [
  { a: 'ANTS', q: 'his second book is about how to get rid of these' },
  { a: 'WINDOWS', q: 'his first book. most houses have them' },
  { a: 'SOLITUDE', q: 'being alone. also the story where a man talks to the ground' },
  { a: 'RAMEN', q: 'spicy ____ noodles. his story, and also a recipe' },
  { a: 'WELLINGTON', q: 'beef ____. he wrote it for a christmas anthology' },
  { a: 'LOGOUT', q: "sometimes, it's better to ____. he said so in an essay" },
  { a: 'MONEY', q: "he wrote that he doesn't like making this" },
  { a: 'TEACHER', q: 'his other job. he says he does it poorly' },
  { a: 'NOVEL', q: "what he's writing now. it has vitamins and explosions in it" },
  { a: 'AGAIN', q: 'his story in the travelling men book. you say it when you liked something' },
  { a: 'ENGINEER', q: "he's also one of these. nobody knows when he sleeps" },
  { a: 'GUNN', q: 'the best looking frog on this website' },
  { a: 'COMPUTERS', q: 'he wrote an essay about why he hates these' },
  { a: 'EMI', q: 'his story about a man who has stopped dreaming' },
  { a: 'MFA', q: 'what he told his practical dad that he wants to do' },
  { a: 'AFOSHE', q: 'his horror story. leave a light on' },
  { a: 'BANQUET', q: '____ for all! everybody in it is hungry, and fighting' },
  { a: 'PLENTY', q: 'in this one, three men come over to talk about love' },
  { a: 'SNEEZE', q: 'mr. noname takes this to the market' },
  { a: 'GHOST', q: 'shuffering and shmiling is about one of these and his records' },
  { a: 'BELLE', q: '____ full. his story about party rice' },
  { a: 'HUSBAND', q: '____ material. a story in how to get rid of ants' },
  { a: 'LAGOS', q: 'synecdoche, ____! a story, and also a city' },
  { a: 'CANDLE', q: 'a story in windows. it gives you light' },
  { a: 'TROUSERS', q: 'blue ____. a story in windows, and what gunn wants to wear' },
  { a: 'MIRRORS', q: 'in feel a way, a man walks into a room full of these' },
  { a: 'PROXY', q: 'joy by ____. an essay' },
  { a: 'SINS', q: 'big ____, little ____. an essay' },
  { a: 'WITCHES', q: 'he wrote an essay about love. it has these in it' },
  { a: 'LIGHTHOUSE', q: 'a whole world, contained has some noodles in it, and one of these' },
  { a: 'TWITTER', q: 'in forgetting america, he tries to leave this' },
  { a: 'PROVERB', q: 'his mother has one of these for everything' },
  { a: 'SUBSTACK', q: 'where he puts his essays' },
  { a: 'VITAMINS', q: 'his next novel has explosions in it, and these' },
  { a: 'NIGERIAN', q: 'the first thing he says he is' },
  { a: 'THUMB', q: "what the manager is holding up in his picture" },
  { a: 'MANAGER', q: 'you can speak to him. the button is at the top' },
  { a: 'FROG', q: 'gunn is one of these' },
  { a: 'PLUG', q: "it's holding the whole pond. don't touch it" },
  { a: 'POND', q: 'where you are now. it goes down a hole when you leave' },
  { a: 'HALF', q: 'what gunn wants you to put in his business' },
  { a: 'DEBT', q: "what gunn's family is in" },
  { a: 'TADPOLE', q: 'gunn, before' },
  { a: 'SNORKEL', q: 'gunn says there is nothing down there. so why is he selling one ?' },
];
/* what gunn thinks the answer is, by how many letters there are */
const BUG_BY_LENGTH = { 3: ['FLY', 'BEE'], 4: ['MOTH', 'WASP', 'GNAT', 'FLEA'], 5: ['ROACH', 'APHID', 'MIDGE'], 6: ['BEETLE', 'LOCUST', 'HORNET'], 7: ['TERMITE', 'CRICKET', 'LADYBUG'], 8: ['MOSQUITO', 'HONEYBEE'], 9: ['DRAGONFLY', 'BUMBLEBEE'], 10: ['BLUEBOTTLE'] };
