/* Everything gunn says. Rewrite anything in here; no code depends on the wording.

   [square brackets] are how he feels while he says it. You can change feeling in the middle of a line.
   He can be: normal happy excited hello love greedy hungry smug proud bored suspicious thinking shrug shock
   nervous sad pleading crying sulking angry tight asleep yawn munch dizzy spicy

   {curly} words get filled in:
     {status}  one of the phrases just below
     {title} {mins}  a story or essay, and how long it takes to read
     {place}   where the visitor seems to be       {frac} {price} {score} {big}  fractions
     {thing}   one of his things                   {bug} {right}  his answer, and the right one
     {show}    something on television             {tap} {mouse}  "tap" and "finger" on a phone, "click" and "mouse" on a computer
     {weather} what it's like outside, if he checked
     {ask} {left} {fake} {owes}  what he wants, what you'd have after that, what he says you have, what he owes you
     {n} {kept} {all} {you} {him} {secs}  numbers

   Where there is a list, he goes through all of it before he repeats himself. */

const LINES = {

  /* ---------------- what jesutomisin is currently doing ---------------- */

  statuses: [
    'a writer', 'working on being happy', 'trying his best', 'mysterious', 'an alleged author', 'in love', 'inspired !', 'present in this moment',
    'overthinking', 'listening', 'failing slowly and sexily', 'tired', 'going mad', 'teaching, poorly', 'doing pretty good these days', 'who he is.', 'observing',
  ],
  /* "working on ..." */
  working: [
    'a new novel about vitamins and explosions.', 'finding the perfect word.', 'too many things, all at once, all the time.', 'having more time to read.',
    'understanding silence.', 'a short story.', 'actioning therapy.', 'cleaning his house.', 'changing something on this website.',
  ],
  /* {show}: what gunn watches on television */
  shows: ['glee', 'pluribus', 'severance', 'ted lasso', 'shrinking', 'how i met your mother', 'friends', 'seinfeld', 'brooklyn nine-nine'],

  /* ---------------- the empty page ---------------- */

  greeting: "[hello] hello! i'm gunn. jesutomisin is currently {status}. feel free to stick around",
  update: 'jesutomisin is now {status}.',
  /* if they followed a link to a page that isn't there. 404.html sends them here */
  lost: ['[munch] there was a page here. i ate it.', '[normal] if you came for his stories, i can take you there.'],
  lostPicks: ['take me there', 'no'], lostNo: '[shrug] ok. feel free to stick around.',
  /* he acts out how jesutomisin is doing */
  acts: {
    'a writer': 'proud', 'working on being happy': 'happy', 'trying his best': 'pleading', 'mysterious': 'suspicious',
    'an alleged author': 'suspicious', 'in love': 'love', 'inspired !': 'excited', 'present in this moment': 'happy',
    'overthinking': 'thinking', 'listening': 'normal', 'failing slowly and sexily': 'smug', 'tired': 'yawn',
    'going mad': 'dizzy', 'teaching, poorly': 'shrug', 'doing pretty good these days': 'proud', 'who he is.': 'shrug', 'observing': 'suspicious',
  },

  /* small talk. he asks once, straight after he has said hello. the sky turns into whatever they say, and he believes anything */
  outside: {
    ask: "[normal] so. what's it like outside ?",
    answers: ['hot', 'raining', 'snowing', 'no idea'],
    hot: '[angry] close the door ! the AC is on.',
    rain: "[tight] thank you. now it's raining on me too.",
    snow: '[shock] snow ? [crying] do you want to kill me ?',
    ignored: '[bored] i was only making conversation.',
    /* if they have no idea, he offers to check. he can't look anything up until they've said yes to this, so it has to say how he finds out */
    offer: '[suspicious] when last did you go outside ? [normal] i can check for you. your internet tells me roughly where you are.',
    offerPicks: ['check', 'leave it'],
    checking: '[thinking] hold on.',
    found: "[proud] it's {weather}. [smug] now you don't have to go out.",
    weather: { clear: 'clear', some: 'a little cloudy', cloud: 'cloudy', fog: 'foggy', drizzle: 'drizzling', rain: 'raining', storm: 'raining, with thunder', snow: 'snowing' },
    notFound: "[shrug] your internet won't tell me. [bored] look out of the window.",
    leave: "[shrug] ok. we'll never know.",
    again: '[shrug] me neither.',                                                /* if they have no idea again, after they've told him not to check */
  },

  firstBug: "[hungry] that looks like some good food. i can't see it properly. tap it for me ?",
  seesBug: ['[hungry] there\'s another one.', '[excited] feed me ! feed me !', '[hungry] please. i will collapse', '[hungry] that one looks good, damn.'],
  fed: [
    "[munch] thank you. i hadn't eaten today.",
    "[munch] he was supposed to feed me, but he's {status}.",
    '[happy] that one was yummy.',
    '[munch] it was still talking.',
    "[love] you're my favourite visitor.",
    "[proud] that's {n} you've fed me. i'm counting.",
    '[munch] that was a good one.',
  ],
  missedBug: ['[sad] bro. that was my breakfast.', '[sad] it flew past you and you were just looking.', '[sulking] there goes my lunch.'],
  gotItMyself: '[smug] i got that one by myself.',
  licked: ['[suspicious] that was the sky.', "[sad] you made me lick the sky. it's cold.", '[bored] the bug is the one that is moving.'],

  poked: ['[tight] that tickles.', "[suspicious] we've only just met. catch me lunch first.", "[happy] that's my stomach.", '[proud] i\'m soft, abi ?', "[sulking] i'm not a button.", '[love] do it again, wink wink.'],
  pokedTooMuch: "[dizzy] ok. ok. that's enough.",
  sky: ["[bored] there's nothing there.", "[shrug] that's just the sky.", '[suspicious] what are you looking for ?'],
  scrolled: "[shrug] there's nothing down there. it's only me.",
  wokeUp: "[nervous] i wasn't sleeping.",
  leaving: "[shock] you're going ? [pleading] but you haven't read anything yet nw.",
  tabAway: ['gunn is waiting for you', 'please come back', "gunn's family is in debt"],

  /* if they touch the plug. after the last one he pulls it out */
  plug: ["[nervous] don't touch that. that's the plug.", "[suspicious] i said don't touch it. it's holding back the whole pond.", '[bored] ok. fine. you want water ? here. water.'],

  ask: '[excited] do you want to play a game ?',
  askYesNo: ['yes', 'no'],
  askIgnored: '[bored] i asked if you want to play a game.',
  askAgain: ['[pleading] what about now ?', '[excited] do you want to play a game now ?', '[sulking] it\'s only a small game.'],
  yes: '[excited] ok !',
  no: ['[sad] oh. ok.', "[bored] ok. i'll ask again.", "[sulking] tsw. i didn't even want to play with you sef."],

  /* ---------------- the games ---------------- */

  games: {
    quiz: 'general knowledge',
    words: 'word search',
    fractions: 'vulgar fractions',
    cross: 'crossword',
  },
  welcome: "[proud] pick one. i'm good at all of them.",
  pickAnother: ['[normal] pick another one.', "[smug] pick one that you're good at this time.", '[happy] which one now ?'],
  leave: 'leave the pond', back: 'back', stop: 'stop',
  again: 'another round', another: 'another game', shop: 'the shop',
  youWin: ["[sulking] ok. you're smart small.", '[suspicious] fine. you win.', '[bored] i let you win sha.'],
  heWins: ["[proud] i've always known that i'm very smart.", "[smug] don't feel bad. i'm a very smart frog.", '[proud] another one for me.'],
  nobodyWins: "[shrug] so we're both daft.",
  so: ['[normal] so. another round ?', "[smug] anyway. do you want to lose again ?", '[happy] where were we ? another one ?'],      // after he has stopped to sell you something
  /* only once you've beaten him at all four */
  verdict: "[shock] so you won at everything ? [crying] congratulations. you're smarter than a frog. [bored] should we call bella hadid ?",
  stopped: ["[bored] you're stopping ? ok. i'll say you were busy.", '[smug] quitter !'],

  /* ---------------- closing time. he decides how many rounds you get. it's different every time, and he doesn't tell you ----------------
     any: whenever. you: only if you're winning. him: only if he is */
  closing: {
    any: [
      "[bored] ok. that's enough. i'm ending this.",
      "[yawn] i'm tired. [normal] i'm not playing again. i don't care who won.",
      "[shock] look at the time. [normal] i don't have a clock. but look at it.",
      "[nervous] my mother is calling me. [normal] let's wait in the shop.",
      '[normal] this game is closed for public holiday. [happy] the shop is open.',
      "[thinking] you've been playing for {n}. [pleading] you could have read something.",
    ],
    you: ["[suspicious] you're getting too good at this. i don't want to play again.", "[sulking] i don't want to play this one anymore. [normal] no reason."],
    him: ["[proud] i've decided that i should quit while i'm ahead.", "[smug] i don't want to disgrace you. let's go to the shop."],
  },
  /* and then what he says when you get to the shop. he has picked something for you to read */
  sent: ["[happy] so, while we're here. it's called {title}. {hook}", "[proud] i've picked one for you. it's {title}. it only takes {mins}.", '[pleading] the game will open again. but first, {title}. {hook}'],
  sentNo: ['[sulking] ok. so you only came for the games.', '[sad] i picked it especially for you.', "[bored] ok. look at the other ones. i'm not going anywhere."],

  /* ---------------- vulgar fractions ---------------- */

  fractions: {
    intro: [
      '[normal] these are my things. [sad] i borrowed money from some bugs, and now they\'re coming to carry my things away.',
      "[smug] {tap} on a bug and i'll eat it. if i eat it, i don't owe it any money. [happy] save 5/8 of my things and you win.",
    ],
    introAgain: "[nervous] they're back. these are my cousin's things, so please.",
    label: 'my things',
    firstHit: '[smug] good. i owed that one {frac}. you can have it.',
    hit: [
      '[munch] that one was a lawyer.', '[munch] he was asking about my mother.', "[smug] that's one less bug calling me.",
      '[happy] good. who is next ?', '[munch] that one had a receipt. i ate the receipt.', "[smug] i'll pay you tomorrow. oh, sorry. there's no tomorrow.",
      '[munch] she had a family. [happy] they were delicious too.',
    ],
    saved: ['[love] my {thing} !', '[happy] thank you. put my {thing} down gently.', '[love] you saved my {thing}.'],
    streak: ["[shock] you don't mean it.", '[suspicious] have you played this before ?', '[tight] please slow down. i have to swallow.'],
    miss: [
      '[bored] air ball !', "[bored] you missed. {tap} where the bug is going to be.",
      '[suspicious] the bug was right there. i was looking at it.', '[suspicious] are you okay ?', "[normal] is it your {mouse} ? you can tell me if it's your {mouse}.",
    ],
    missStreak: ['[angry] please respect yourself and drop the {mouse}.', "[sulking] that's {n} in a row.", '[bored] the bugs are not even running from you anymore.'],
    lick: ['[shock] why did you make me lick my {thing} ?', "[suspicious] that's my {thing}. i don't eat my {thing}."],
    spam: '[angry] one at a time. i have one tongue.',
    idle: ["[pleading] they're taking my things !", '[bored] i was here when you said yes to helping me.', "[nervous] it's the small ones that are moving."],
    notMe: "[sulking] don't {tap} on me. {tap} on the bugs.",
    things: { chair: 'chair', tv: 'television', fan: 'fan', gen: 'generator', photo: "mother's picture", clock: 'clock', calendar: 'calendar', certificate: 'certificate' },
    lost: {
      chair: '[sad] that was my chair. where will my visitors sit ?',
      tv: '[crying] not the television. i was going to watch {show}.',
      fan: '[sad] they took my fan. do you know how hot it is ?',
      gen: "[shock] the generator ! i haven't finished paying for it.",
      photo: "[crying] that's my mother !",
      clock: '[nervous] they took the clock. what time is it ?',
      calendar: "[shrug] i mean i don't use a physical calendar anymore.",
      certificate: '[angry] that was my certificate. now nobody will believe that i finished school.',
    },
    /* each time you win, there are more of them the next time */
    more: ["[nervous] they're back. there are more of them.", "[shock] they've told their cousins.", '[nervous] why are they running ?', "[crying] that's the whole church.", "[bored] they've stopped knocking.", '[dizzy] how do i owe all of these people ?'],
    cousin: "[happy] my cousin brought another {thing}. [nervous] i didn't tell him about the bugs.",
    aunty: '[love] the blue one is my aunty. [nervous] please don\'t touch her.',
    ateAunty: ['[shock] that was my aunty !', '[crying] aunty ! [munch] aunty.', '[nervous] apostle can NOT hear about this.'],
    end: {
      all: "[shock] you kept everything ? [suspicious] you don't mean it.",
      most: '[happy] {kept}/{all}. i can live with that.',
      some: "[bored] {kept}/{all}. ok. i'll manage.",
      few: '[sad] so this {kept}/{all} is what you left me.',
      none: '[crying] you let them take everything. even my mother.',
    },
  },

  /* ---------------- general knowledge ---------------- */

  quiz: {
    where: "[normal] your computer says you're in {place}. is that true ?",
    whereYesNo: ['yes', 'no'],
    whereElse: '[suspicious] ok. so where are you ?',
    whereUnknown: "[thinking] i can't tell where you are. where are you ?",
    placeTitle: 'where are you ?',
    notThere: "i'm not in {place}",
    nowhere: 'somewhere else',
    noIdea: "[shrug] i don't know anything about there. i'll ask you about animals.",
    intro: "[proud] i'll ask, and we'll both answer, so it's fair.",
    introAway: "[thinking] i've never been to {place}. [proud] but how different can it be ? we'll both answer, so it's fair.",
    question: 'question',
    water: '[nervous] the pond is coming up. answer fast.',
    more: ["[smug] ok. now i'll ask you the hard ones.", '[proud] five more. i wrote these ones myself.', "[suspicious] five more. don't search for them.", '[thinking] five more. [smug] i already know what i\'m going to say.'],
    drowned: ['[shrug] the paper is wet. it was {right}.', '[bored] you were still thinking. it was {right}.', "[sad] now nobody can read it. it was {right}."],
    locks: ["[smug] easy. {bug}.", "[smug] {bug}. i didn't even have to think.", '[proud] {bug}. next.', "[thinking] hm. [smug] {bug}.", '[smug] everybody knows this one. {bug}.'],
    youRight: ["[suspicious] that's what i was going to say.", '[sulking] lucky.', '[shrug] they must have changed it.', '[bored] ok. but "{bug}" was also a good answer.'],
    overZero: "[smug] 1/0. you can't divide by zero, so it doesn't count.",
    bothRight: ['[proud] we both got it. i got it first.', '[happy] you see ? sometimes you listen.'],
    heRight: ['[excited] i got it ! did you see ? i got it !', '[smug] {bug}. i told you.'],
    bothWrong: ['[shrug] it was "{right}". nobody could have known that.', '[bored] {right}. ok. so we both failed.'],
    end: { you: '[suspicious] {you} to {him}. [sulking] you googled. or asked AI.', him: '[proud] {him} to {you}. i said a bug every time, and i still beat you.', same: '[proud] {you} each. and i only ever said bugs.' },   // out of five
  },

  /* ---------------- word search ---------------- */

  words: {
    intro: "[normal] find the words on that list. [smug] i'll be looking for my own words.",
    found: ["[happy] good. that's {frac}.", '[suspicious] i saw that one already.', '[normal] ok. next one.', '[proud] i was looking at it the whole time.'],
    ate: ['[munch] {bug}. found it. i ate it.', '[excited] {bug} ! [munch] thank you.', '[munch] there was a {bug} in there. there isn\'t anymore.'],
    wrong: ["[shrug] that's not a word and i've read a lot of words.", '[suspicious] what is "{n}" ?'],
    one: "[smug] well done. that's one letter. now {tap} the rest.",               /* if they pick one letter and stop */
    hint: "[nervous] i'm not supposed to tell you, but look at the {n} that's shaking.",
    heFinished: "[excited] i've found all of mine ! [smug] you can take your time.",
    end: "[proud] that's all of them. you've now read {n} words of {title}. [pleading] you may as well read the actual thing.",
    endPlain: ["[proud] that's all of them.", '[happy] all of them ? [suspicious] ok.', '[normal] good. that paper is finished.'],
    more: ["[smug] that one was for children. here's a proper one.", '[proud] i wrote this one myself. some of them are backwards.', "[normal] here's another one. [hungry] i haven't eaten."],
    vowels: "[munch] i ate the vowels on your list. [smug] you don't need them.",
    hungry: "[hungry] i've finished mine. i'm starting on yours.",
    ateYours: ['[munch] {bug}. that was one of yours. sorry.', '[munch] {bug}. it tasted like paper.', "[munch] i've eaten {bug}. you were taking too long."],
    lost: "[proud] you found {you} and i ate {him}. [munch] so i'm smarter, and i'm full.",
  },

  /* ---------------- crossword ---------------- */

  cross: {
    intro: "[proud] it's about him. i've already done {n} of them. mine are the green ones.",
    right: ["[happy] yes. that's {frac}.", '[normal] ok. correct.', "[suspicious] how did you know that ? i live here and i didn't know that."],
    replaced: ["[sulking] oh. so it wasn't {bug}.", '[suspicious] are you sure it\'s not {bug} ?', '[bored] {bug} would have been nicer.'],
    mineRight: "[proud] leave that one. that one is correct. i got that one.",
    hint: ['[thinking] {n} letters. [smug] try {bug}.', '[smug] {n} letters ? that\'s {bug}.', "[thinking] have you tried {bug} ?"],
    end: ["[suspicious] so that's him. [happy] now you know him better than his students.", "[proud] finished. [nervous] don't show him this.", '[shock] you finished it ? [suspicious] in pen ?'],
    more: ["[smug] i've made the next one harder. i did it with my eyes closed.", '[proud] this one is longer. so am i.', "[normal] here's another one. [suspicious] i know all the answers."],
    water: '[nervous] the pond is rising. write faster.',
    helps: ["[happy] i've done one for you. it's {bug}.", '[proud] that space was empty, so i put {bug}.', "[smug] {bug}. you're welcome."],
    letter: ["[nervous] it has {l} in it. you didn't hear it from me.", "[bored] ok. {l}. i've put it there for you.", '[suspicious] {l}. [normal] i was going to say that.'],
    drowned: '[shrug] the paper is wet. nobody can read it now. [proud] so i win.',
  },

  /* ---------------- the shop ---------------- */

  store: {
    open: '[happy] this is the shop. you have {score}. buy me something.',
    poor: "[sad] this is the shop. you have {score} so you're broke but you can still look.",
    cant: "[bored] it's {price}. you have {score}. this is why they teach fractions.",
    done: 'leave the shop',
    boughtNothing: ['[sulking] ok. so you only came to look.', "[bored] you didn't buy anything. do you need money ?"],
    putOn: ['[proud] how do i look ?', '[happy] better.', '[smug] i know.'],
    tookOff: ['[sad] ok.', '[bored] it was itching me anyway.', '[sulking] i liked that one.'],
    locked: '[shrug] that one is for {n}. come back then.',
    buy: 'buy for', back: 'back on {n}', wear: 'wear', off: 'take off', kept: 'he has it', from: 'from', reads: 'free. it only costs you time', hour: 'of an hour',
    fiction: 'short fiction', essays: 'essays', more: '{n} more', ebook: 'the ebook', want: 'what do you want ?',
    shelves: { you: 'for you', frog: 'for the frog', family: "for the frog's family", site: 'a normal website' },
    floor: "[suspicious] you've come all the way down here. [greedy] there are two slots left. do you want to double your money ?",      /* when they get to the bottom */
  },

  /* ---------------- his business. it's a ponzi ---------------- */

  scheme: {
    name: 'double your money',
    note: "you give me 1/2 and i double it. take it out any time you like. it's not a pyramid. it's a family tree",     /* the picture next to it is a pyramid */
    give: 'give him 1/2', ask: 'how ?', take: 'take it out', bring: 'bring two people',
    /* if they ask him how */
    how: [
      '[happy] you give me 1/2, and i buy bugs with it. bugs have a lot of children, so your money doubles.',
      '[nervous] i ate the bugs. [normal] so now you bring two people, and i pay you with their money. [happy] then they bring two people. everybody eats.',
      "[suspicious] who said ponzi ? in a ponzi, the man runs away. [proud] i'm a frog. i can't run.",
    ],
    small: 'small print: {big} is the same as {price}',
    poor: "[sad] you don't have 1/2. go and play something. i'll wait here.",
    in: '[excited] thank you ! look at it. look at it growing. [greedy] oya, go and bring two people.',
    /* when they come back to look at it */
    status: "[proud] you gave me 1/2. now it's {big}. both numbers have doubled.",
    /* taking it out. he tries three times to stop them */
    sure: "[suspicious] you want to take it out ? it's {big}. that's a bigger number than 1/2. look at it.",
    surePicks: ['leave it', 'i want it back'],
    left: '[love] good. trust the process.',
    paused: "[nervous] we've closed for the holidays. it's only a temporary measure.",
    pausedPicks: ['ok', 'i want it back'],
    gone: "[crying] it's not here. i used it to pay the person before you. [pleading] bring somebody, and i'll pay you with theirs.",
    gonePicks: ['bring two people', 'i want it back'],
    shouting: "[crying] ok ! ok. please don't shout.",
    out: "[sulking] here's your {big}. [smug] count it.",
    /* bringing two people. the message is what they send, so it has the address in it */
    message: "gunn the frog is doubling people's money. i gave him 1/2 and it's already {big}. he says it's not a ponzi. join under me: jesutomisin.vercel.app",
    copied: "[excited] i've copied a message for you. send it to your family. [greedy] you see ? now it's {big}.",
    notCopied: "[nervous] i can't copy it from here. tell them i said it's growing.",
  },

  /* ---------------- the pitches. he goes down this list, and when he gets to the end he goes back to the line marked "from here" ---------------- */

  pitches: [
    { about: 'story', say: ["[normal] do you like reading ? he wrote something short. it's called {title}. [happy] {hook}"], no: "[normal] ok. it's not by force." },
    { about: 'book', say: ["[normal] he also has a book. it's called how to get rid of ants. [smug] i could have told him. you eat them. but he wrote a whole book."], no: "[bored] ok. i'll keep it here for you." },
    { about: 'money', say: ['[greedy] do you like money ?'], picks: ['yes', 'no'], yes: "[excited] me too ! give me 1/2 and i'll double it.", no: "[suspicious] everybody likes money. you don't have to be shy." },
    /* from here */
    { about: 'story', loop: true, say: ["[pleading] you've been here for {n} minutes. {title} takes {mins}. {hook}"], no: "[sulking] you have time to look at a frog, but you don't have {mins}." },
    { about: 'book', say: ["[proud] good {time}. i'm not here to disturb you. i only have one book to show you.", "[proud] it's $9.99, and there is no ant it cannot cure."], no: "[sulking] the last person bought two. i'm not saying it because of you." },
    { about: 'money', say: ["[suspicious] i don't tell everybody this. it's a business. it's bugs. so really, it's agriculture.", "[smug] join first. when you join, you'll understand."], no: "[bored] ok. don't say i didn't tell you." },
    { about: 'story', say: ["[sad] he checks, you know. he asks me if anybody read {title}. do you want me to lie to him ?"], no: '[crying] ok. [bored] ok.', next: true },
    { about: 'debt', say: [
      '[crying] my family is in debt.',
      '[crying] my sister had children. she had four thousand of them. we did a naming ceremony for each one.',
      '[crying] with rice.',
      "[sad] so we borrowed money from the bugs. now they're calling my mother.",
      '[normal] anyway. have you read {title} ? {hook}',
    ], no: "[normal] ok. i'll tell my mother." },
    { about: 'book', say: ['[thinking] if you buy the book, he pays me. if he pays me, i pay the bugs. [pleading] you see how it\'s joined together ?'], no: '[sad] ok. i\'ll tell them to come tomorrow.' },
    { about: 'money', say: ['[greedy] your 1/2 could have been 2/4 by now. i\'m just saying.'], no: "[suspicious] you're afraid of success." },
    { about: 'story', say: ["[pleading] please read one. just one. i told him you would. it's called {title}."], no: '[suspicious] is it because i\'m a frog ?' },
    { about: 'debt', say: [
      '[nervous] they went to my mother\'s house yesterday. forty of them.',
      '[crying] they sat down. they asked for malt.',
      "[crying] we don't have malt.",
      '[normal] anyway. {title}. {mins}. {hook}',
    ], no: '[normal] ok. forget i said anything.' },
  ],
  pitchOpen: { story: 'read it', book: 'see the book', money: 'give him 1/2' },
  pitchNo: 'not now',
  invested: "[greedy] your money is now {big}. [love] bring two people and i'll double it again.",   /* the business, once you're in it */
  /* short ones, for when there's a game going on and he can't stop to ask */
  ads: [
    "[smug] this game is brought to you by how to get rid of ants. it's $9.99.",
    '[pleading] while you\'re thinking: {title}. {mins}.',
    "[normal] this one is for my mother. [sad] she's hiding from some bugs.",
    '[proud] have you read {title} ? {hook}',
    "[nervous] if the phone rings, i'm not here.",
  ],
  adOut: '[greedy] your money could be doubling right now.',                    /* if you haven't given him any */
  adIn: '[greedy] your money is {big} now. i just checked.',                     /* if you have */

  /* ---------------- how he feels about your money. it depends how much of it there is ---------------- */
  money: {
    /* you have less than 1. he feels sorry for the two of you */
    none: [
      "[pleading] you have {score}. i'm not asking. [sad] i'm just saying that i don't have {score}.",
      "[sad] only {score} ? [normal] it's ok. we'll suffer together.",
      '[pleading] when you make it, remember who was here.',
    ],
    /* 1 to 5. he asks */
    some: [
      "[pleading] can i have {ask} ? [normal] it's for rice.",
      "[thinking] i've calculated it. [pleading] if you give me {ask}, you'll still have {left}.",
      "[pleading] it's my mother's birthday. can i have {ask} ? [nervous] it's always my mother's birthday.",
      "[sad] i've never held {ask} before. [pleading] just to hold it.",
    ],
    /* 5 to 15. he's sure that it's his. lie: the number at the bottom agrees with him, for a while. ask: you can give it to him */
    plenty: [
      { say: '[suspicious] {score} ? [normal] no. you had {fake} when you came in. i remember.', lie: true },
      { say: "[thinking] you said you'd give me {ask} today. [suspicious] you were very happy when you said it.", ask: true },
      { say: "[normal] that's my {score}. i gave it to you to hold. [suspicious] you don't remember ?" },
      { say: "[normal] you gave me {ask} yesterday, and you said the same again today. [happy] so.", ask: true },
      { say: "[suspicious] i counted it while you were reading. it's {fake}. [normal] count it again.", lie: true },
    ],
    /* more than 15. borrow: he has already taken it. again: only if he owes you already */
    rich: [
      { say: '[crying] {score} ! do you know what i could do with {score} ? [sad] i could sleep.' },
      { say: "[nervous] i've borrowed {ask}. [normal] i was going to tell you.", borrow: true },
      { say: "[crying] they're outside. they've brought chairs. [pleading] please, {ask}.", ask: true },
      { say: "[nervous] i've borrowed {ask} again. [suspicious] why were you counting it ?", borrow: true, again: true },
      { say: "[crying] my mother has moved into the generator. [pleading] just {ask}. please.", ask: true },
    ],
    give: 'give him {ask}', no: 'no', deny: "i didn't say that",
    gave: ['[love] God bless you. [greedy] do you have more ?', "[love] i'll pay you back on friday. [normal]", '[crying] nobody has ever done this for me. [normal] thank you.'],
    refused: ["[sad] ok. i'll tell them you said no.", '[suspicious] so you have {score}, and you have no heart.', '[sulking] ok. i was only asking.'],
    denied: ['[normal] ok. [suspicious] but you said it.', "[suspicious] it's written down. [normal] i can't find it now.", "[sulking] so i'm a liar ?"],
    /* in the shop, once he has borrowed from you. on fridays he really does pay */
    owes: 'what gunn owes you', askBack: 'ask for it back',
    excuses: ['[nervous] friday. i said friday.', '[normal] which money ?', "[happy] i've invested it for you. [normal] it's bugs.", '[sad] i gave it to my sister. she has four thousand children.', "[suspicious] who told you ?", '[normal] the person who has it has travelled.'],
    paid: "[shock] it's friday ? [crying] ok. here's your {owes}. [sulking] i didn't think you'd come back.",
  },

  went: ["[excited] he's going to be so happy.", '[love] thank you. i\'ll tell him.', '[shock] really ? [love] really ?'],
  backTooFast: "[suspicious] that was {secs} seconds. it takes {mins}.",
  backSlow: "[love] you read it ! [proud] i'm going to tell everybody.",
  minute: ['less than a minute', 'one minute', 'two minutes', 'three minutes', 'four minutes', 'five minutes', 'six minutes', 'seven minutes', 'eight minutes', 'nine minutes', 'ten minutes'],

  /* ---------------- when they ask to speak to the manager ---------------- */

  manager: {
    says: [
      '[nervous] what did i do ?', '[suspicious] is this about the business ?', "[bored] he's not here. he's never here.", "[pleading] tell him i've been good.",
      "[smug] you can't report me. i live here.", '[nervous] if he asks, i fed myself.', "[shock] you're writing to him ? [pleading] say that i was helpful.",
    ],
    forgot: "[dizzy] ok. i've forgotten it. [suspicious] who are you ?",         /* if he checked the weather, and they make him forget it */
  },

  /* ---------------- the very bottom of the shop. you can only get there if gunn owns a snorkel ---------------- */

  under: ["[nervous] ok. so there's a normal website down here.", "[sad] i didn't tell you because you would have read it and gone. everybody reads it and goes."],
  upAgain: "[nervous] don't tell anybody what you saw.",
  /* what's written on it */
  normal: {
    is: 'jesutomisin is {status}.',
    text: ['he is, so far, the author of two short story collections. one is pretty good and the other is wretched yet adored. he is currently working on {work}'],
  },
};
