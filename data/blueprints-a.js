const { mc, fill, tf, verbDrill } = require('./helpers');

module.exports = [
  // ===================== A1 =====================
  {
    id: 101, level: 'A1', color: 'emerald', icon: 'fa-handshake',
    title: 'A1 Greetings & Introductions',
    description: 'Say hello, introduce yourself, ask simple questions and reply politely in everyday English.',
    lesson: [
      ['Greetings', 'Good morning / Good afternoon / Good evening are time-based greetings | Hi and Hello are informal and used at any time'],
      ['Introducing yourself', 'My name is Sara. / I am Sara. / I am from Morocco. | Nice to meet you is said when you meet someone for the first time'],
      ['Basic questions', 'How are you? → I am fine, thank you. | What is your name? / How old are you? / Where are you from?']
    ],
    items: [
      mc('Which phrase is a morning greeting?', ['Good morning', 'Good night', 'Sweet dreams', 'See you later'], 'Good morning', ['Hello, good morning'], ['hi']),
      fill('Complete the introduction: "My name ___ Sara."', 'is', ["'s", 's'], ['are', 'am']),
      tf('"How are you?" asks about a person\'s health or mood.', true),
      mc('Someone says "Nice to meet you." What is a natural reply?', ['Nice to meet you too', 'I am fine, thanks', 'Good night', 'See you'], 'Nice to meet you too', ['Nice to meet you as well', 'Likewise', 'You too'], ['nice to meet you']),
      fill('Ask the question: "___ old are you?"', 'How', ['how', 'How old'], ['What']),
      mc('Which is a polite way to say goodbye?', ['Goodbye', 'Hi', 'Hello', 'Hey'], 'Goodbye', ['Bye', 'Good bye', 'See you'], ['hello']),
      tf('"What is your name?" means "How old are you?".', false),
      fill('Complete: "I ___ from Morocco." (origin)', 'am', ["'m", 'am from'], ['is', 'are']),
      mc('Choose the correct response to "How are you?"', ["I'm fine, thank you", 'My name is Tom', 'I am 20', "It's a book"], "I'm fine, thank you", ['Fine, thanks', "I'm good, thank you", 'Very well, thanks'], ['fine']),
      fill('"___ do you live?" — "In Casablanca."', 'Where', ['where', 'Where about'], ['What']),
      tf('In English, "Hi" is an informal way to say "Hello".', true),
      mc('Which phrase introduces yourself formally?', ["I'm pleased to meet you. My name is Mr. Ali.", "Yo, what's up?", 'Hey dude', 'Ciao'], "I'm pleased to meet you. My name is Mr. Ali.", ['Pleased to meet you, my name is Mr. Ali', 'Nice to meet you, I am Mr. Ali'], ['my name is ali'])
    ]
  },
  {
    id: 102, level: 'A1', color: 'sky', icon: 'fa-calendar-days',
    title: 'A1 Numbers, Days, Dates & Time',
    description: 'Count, tell the time, name the days and months, and use at / on / in correctly.',
    lesson: [
      ['Numbers', 'Thirteen to nineteen end in -teen | Twenty, thirty, forty (no u), fifty'],
      ['Days and months', 'Days and months always start with a capital letter | We say on Monday, in April, in 1998'],
      ['Telling the time', 'At is used for clock times: at 8:00 | Quarter past = 15 minutes after, half past = 30 minutes after']
    ],
    items: [
      fill('What number comes after twelve? ___', 'Thirteen', ['13', 'thirteen'], ['fourteen']),
      mc('Which is the correct spelling of the day after Monday?', ['Tuedsay', 'Tuesday', 'Tusday', 'Tewesday'], 'Tuesday', ['tuesday'], ['thursday']),
      tf('Days of the week in English start with a capital letter.', true),
      fill('The meeting starts ___ 9:00 AM.', 'at', ['at'], ['on', 'in']),
      mc('We use "on" with...', ['days and dates', 'clock times', 'only months', 'only years'], 'days and dates', ['days', 'dates', 'days and dates'], ['months']),
      fill('It is half past eight. Write the time in numbers: ___', '8:30', ['8.30', 'eight thirty', '20:30'], ['8:13']),
      tf('"Quarter past three" means 3:15.', true),
      mc('What is the ordinal form of "one"?', ['First', 'Oneth', 'One', 'Onest'], 'First', ['1st', 'first'], ['once']),
      fill('The month after April is ___.', 'May', ['may'], ['June']),
      mc('Choose the preposition: "I was born ___ 1998."', ['in', 'on', 'at', 'to'], 'in', ['in'], ['on']),
      tf('"Midnight" is 12:00 at night.', true),
      fill('The weekend days are Saturday and ___.', 'Sunday', ['sunday'], ['Monday'])
    ]
  },
  {
    id: 103, level: 'A1', color: 'indigo', icon: 'fa-people-roof',
    title: 'A1 Family, People & Possession',
    description: 'Family vocabulary, have got, possessive apostrophes and possessive pronouns.',
    lesson: [
      ['Family words', 'mother / father / parents | brother / sister / grandparents | uncle / aunt / cousin'],
      ['Have got', "I / you / we / they have got | he / she / it has got | negative: have not got (haven't got)"],
      ['Possession', "Sarahs book → Sarah's book | plural: the students books → the students' books"]
    ],
    items: [
      fill("Your mother's brother is your ___.", 'uncle', ['uncle'], ['aunt']),
      mc("Choose the correct possessive: \"This is ___ book.\" (Sarah)", ["Sarah's", 'Of Sarah', 'Sarahs book', 'Sarah'], "Sarah's", [], ['Sarah']),
      tf('"They have got two children" means they have two children.', true),
      fill('He ___ got a sister. (have / has)', 'has', ['haz'], ['have']),
      mc('The daughter of your uncle is your...', ['cousin', 'sister', 'aunt', 'niece'], 'cousin', ['cousin'], ['sister']),
      fill("The plural of 'child' is ___.", 'children', ['children', 'childrens'], ['childs']),
      tf("\"My parent's car\" (one parent) uses the apostrophe correctly.", true),
      mc('Which sentence is correct?', ['She have got a brother', 'She has got a brother', 'She have a brother', 'She got has brother'], 'She has got a brother', ['She has a brother'], ['she have got']),
      fill("Your father's mother is your ___.", 'grandmother', ['grandma', 'grand mother'], ['aunt']),
      mc("'Husband' is the opposite of...", ['wife', 'brother', 'niece', 'son'], 'wife', ['wife'], ['sister']),
      tf('We use "their" to show possession for a group of people.', true),
      fill("Complete: \"I've ___ two brothers and one sister.\"", 'got', ['get'], ['have'])
    ]
  },
  {
    id: 104, level: 'A1', color: 'orange', icon: 'fa-utensils',
    title: 'A1 Food, Drink & Restaurant Basics',
    description: 'Order food politely, count and uncount nouns, and use some / any correctly.',
    lesson: [
      ['Ordering', "I'd like a sandwich, please. / Can I have some water? / Could I have the bill, please?"],
      ['Countable & uncountable', 'a banana / two bananas but some water, some rice (no plural)'],
      ['Some and any', 'We usually use some in positive sentences and any in negatives and questions']
    ],
    items: [
      mc('What is a polite way to order?', ['I order a table', "I'd like a sandwich, please", 'Give me food now', 'I have a menu number'], "I'd like a sandwich, please", ['A sandwich, please', 'Can I have a sandwich, please'], ['sandwich']),
      fill('Countable or uncountable? "There ___ some water on the table."', 'is', ['is'], ['are']),
      tf('"How much" is used with countable plural nouns like "apples".', false),
      mc('Which one is a drink?', ['Orange juice', 'Bread', 'Cheese', 'Rice'], 'Orange juice', ['juice', 'orange juice'], ['orange']),
      fill("I'd like ___ apple. (a / an)", 'an', ['a n'], ['a']),
      mc('"Could I have the bill, please?" means...', ['Ask for the menu', 'Ask to pay', 'Order dessert', 'Reserve a table'], 'Ask to pay', ['The check, please', 'Ask for the bill', 'To pay'], ['menu']),
      tf("British 'chips' are called 'fries' in American English.", true),
      fill("There isn't ___ milk in the fridge. (some / any)", 'any', ['any'], ['some']),
      mc('Which word means a meal in the middle of the day?', ['Lunch', 'Breakfast', 'Dinner', 'Snack'], 'Lunch', ['lunch'], ['dinner']),
      fill("I don't like coffee. I ___ tea. (prefer / like)", 'prefer', ['prefer'], ['like']),
      tf('"Spicy" food contains strong spices or chili.', true),
      mc('Choose the polite request:', ['Give me water', 'Can I have some water, please?', 'Water now', 'I want water'], 'Can I have some water, please?', ['Can I have water, please', 'Could I have some water'], ['some water'])
    ]
  },
  {
    id: 105, level: 'A1', color: 'blue', icon: 'fa-clock',
    title: 'A1 Daily Routines & Present Simple',
    description: 'Talk about habits with the Present Simple, third-person -s and frequency adverbs.',
    lesson: [
      ['Present Simple', "Use for routines and facts: I work / She works | Negatives: do not (don't), does not (doesn't)"],
      ['Third person', 'He / she / it + verb-s: wakes, goes, watches, does'],
      ['Frequency', 'always (100%) → usually → often → sometimes → rarely → never (0%)']
    ],
    items: [
      fill('She ___ up at 7 AM every day. (wake)', 'wakes', ['wake'], ['waking']),
      mc('Which frequency adverb means 100%?', ['Always', 'Sometimes', 'Never', 'Rarely'], 'Always', ['always'], ['often']),
      tf('In the Present Simple, third-person singular verbs usually end in -s.', true),
      fill("He doesn't ___ coffee. (drink)", 'drink', ['drink'], ['drinks']),
      mc('Choose the correct question: "___ you go to school?"', ['Do', 'Does', 'Are', 'Is'], 'Do', ['do'], ['does']),
      fill('I ___ to work by bus. (go)', 'go', ['go'], ['goes']),
      tf('"I am go to school every day" is grammatically correct.', false),
      mc('What does "occasionally" mean?', ['Very often', 'Sometimes', 'Never', 'Always'], 'Sometimes', ['sometimes', 'from time to time', 'occasionally'], ['often']),
      fill('My brother ___ his homework after dinner. (do)', 'does', ['dos'], ['do']),
      mc('Which sentence uses the Present Simple correctly?', ['He likes cats', 'He like cats', 'He is like cats', 'He liking cats'], 'He likes cats', ['He likes cats'], ['he like cats']),
      tf('We use the Present Simple for habits and routines.', true),
      fill('They ___ TV in the evening. (watch)', 'watch', ['watch'], ['watches'])
    ]
  },

  // ===================== A2 =====================
  {
    id: 106, level: 'A2', color: 'amber', icon: 'fa-bolt',
    title: 'A2 Past Simple & Irregular Verbs',
    description: 'Master the most common irregular verbs in the Past Simple and Past Participle forms.',
    lesson: [
      ['Past Simple', 'Use for finished actions: I went yesterday. Regular verbs add -ed: worked, played'],
      ['Irregular verbs', 'go → went → gone | see → saw → seen | eat → ate → eaten | take → took → taken'],
      ['Negatives & questions', 'did not (didnt) + base form: He didnt go. | Did you see him?']
    ],
    items: verbDrill([
      ['go', 'went', 'gone'], ['see', 'saw', 'seen'], ['eat', 'ate', 'eaten'],
      ['take', 'took', 'taken'], ['come', 'came', 'come'], ['buy', 'bought', 'bought']
    ], 12)
  },
  {
    id: 107, level: 'A2', color: 'cyan', icon: 'fa-map-location-dot',
    title: 'A2 There Was / There Were & Places',
    description: 'Describe towns, rooms and locations in the past with prepositions of place.',
    lesson: [
      ['There was / were', "There was + singular | There were + plural | There wasn't / There weren't for negatives"],
      ['Prepositions of place', 'in, on, under, behind, next to, between, in front of, opposite'],
      ['Directions', 'Turn left / right | Go straight ahead | Its next to the bank']
    ],
    items: [
      fill('There ___ a book on the table yesterday. (singular)', 'was', ['was'], ['were']),
      mc('Choose: "There ___ two cats in the garden last night."', ['was', 'were', 'is', 'are'], 'were', ['were'], ['was']),
      tf('"There was" is used with singular nouns in the past.', true),
      fill("Where is the cat? It's ___ the table. (under)", 'under', ['under', 'below'], ['on']),
      mc('Which preposition describes something on top of a surface?', ['Under', 'On', 'In', 'Behind'], 'On', ['on', 'on top of'], ['in']),
      fill('The bank is ___ the post office and the bakery. (between)', 'between', ['between'], ['next']),
      tf('"Next to" and "beside" have the same meaning.', true),
      mc('How do you ask about a place?', ['Where is the station?', 'What is station?', 'Who is station?', 'When is station?'], 'Where is the station?', ['Wheres the station', 'Where is the train station'], ['what is the station']),
      fill("There ___ any milk in the fridge yesterday. (negative, singular)", "wasn't", ['wasnt', 'was not', 'wasn t'], ['was']),
      mc("The opposite of 'in front of' is...", ['Behind', 'Next to', 'Under', 'Inside'], 'Behind', ['behind'], ['in']),
      tf('We use "there were" for plural nouns in the past.', true),
      fill('Turn ___ at the traffic lights. (right)', 'right', ['right'], ['left'])
    ]
  },
  {
    id: 108, level: 'A2', color: 'purple', icon: 'fa-arrow-up-right-dots',
    title: 'A2 Comparatives & Superlatives',
    description: 'Compare people and things with -er / -est, more / most, as...as and than.',
    lesson: [
      ['Short adjectives', 'big → bigger → the biggest | Add -er / -est; double the last consonant when needed'],
      ['Long adjectives', 'interesting → more interesting → the most interesting'],
      ['Irregular forms', 'good → better → the best | bad → worse → the worst']
    ],
    items: [
      mc("The comparative of 'big' is...", ['Bigger', 'More big', 'Bigest', 'Bigger than'], 'Bigger', ['bigger'], ['bigest']),
      fill('This book is ___ than that one. (interesting)', 'more interesting', ['more interesting'], ['interestinger']),
      tf('For short adjectives we usually add -er to make the comparative.', true),
      mc("The superlative of 'good' is...", ['Goodest', 'Best', 'More good', 'Most good'], 'Best', ['best', 'the best'], ['goodest']),
      fill('She is the ___ girl in the class. (tall)', 'tallest', ['the tallest'], ['taller']),
      mc('Which sentence is correct?', ['He is more taller than me', 'He is taller than me', 'He is tall than me', 'He is the taller than me'], 'He is taller than me', ['Hes taller than me'], ['he is more taller', 'he is taller then me']),
      tf('"As fast as" is used to say two things are equal.', true),
      fill('This test is not as ___ as the last one. (difficult)', 'difficult', ['difficult'], ['more difficult']),
      mc("The comparative of 'bad' is...", ['Badder', 'Worse', 'Worst', 'More bad'], 'Worse', ['worse'], ['worst']),
      fill('The ___ mountain in the world is Everest. (high)', 'highest', ['the highest'], ['higher']),
      tf('We use "than" after comparative adjectives.', true),
      mc('Which is the correct superlative?', ['Most beautiful', 'The most beautiful', 'The beautifulest', 'More beautiful'], 'The most beautiful', ['most beautiful'], ['beautifulest'])
    ]
  },
  {
    id: 109, level: 'A2', color: 'teal', icon: 'fa-universal-access',
    title: 'A2 Can, Must, Should & Have To',
    description: 'Use modals for ability, obligation, advice, permission and possibility.',
    lesson: [
      ['Form', 'modal + bare infinitive: can go, must go, should go (never must to go)'],
      ['Meaning', 'can = ability | must / have to = obligation | should = advice | might = possibility'],
      ['Politeness', 'Could you...? / May I...? are polite requests and permission questions']
    ],
    items: [
      mc('Which modal shows ability?', ['Can', 'Must', 'Should', 'May'], 'Can', ['can', 'could'], ['must']),
      fill("You ___ not smoke here. It's forbidden. (must / can)", 'must', ['mustnt', 'must not'], ['can']),
      tf('After modal verbs we use the bare infinitive (go, not to go).', true),
      mc('Choose the polite request:', ['Give me the salt', 'Could you pass the salt?', 'You must pass the salt', 'Pass me'], 'Could you pass the salt?', ['Can you pass the salt', 'Could you pass me the salt'], ['pass the salt']),
      fill('He ___ swim when he was five. (ability in the past)', 'could', ['could'], ['can']),
      mc('Which modal expresses obligation?', ['Have to', 'Might', 'May', 'Could'], 'Have to', ['have to', 'must'], ['should']),
      tf('"I must to go" is grammatically correct.', false),
      fill("You ___ see a doctor. It's a good idea. (advice)", 'should', ['ought to'], ['must']),
      mc("Choose: \"It ___ be Tom at the door — he is in London.\"", ["can't", 'must', 'should', 'will'], "can't", ['cant', 'cannot', 'can not'], ['must']),
      fill("We ___ wear a uniform at school. It's obligatory. (have / has)", 'have', ['have to'], ['has']),
      tf('"May I come in?" is a formal way to ask permission.', true),
      mc('Which modal is used for possibilities?', ['Might', 'Mustnt', 'Would rather', 'Had better'], 'Might', ['might', 'may', 'could'], ['must'])
    ]
  },
  {
    id: 110, level: 'A2', color: 'lime', icon: 'fa-bag-shopping',
    title: 'A2 Shopping, Clothes & Money',
    description: 'Buy clothes, ask about prices and sizes, pay and complain politely in a shop.',
    lesson: [
      ['Useful questions', 'How much is it? / Do you have this in a bigger size? / Can I help you?'],
      ['Shopping words', 'checkout, receipt, discount, fitting room, customer, price tag'],
      ['Clothes', 'a jumper (UK) = a sweater (US) | trainers (UK) = sneakers (US)']
    ],
    items: [
      mc('How do you ask the price?', ['How much is this?', 'How many is this?', 'What time is this?', 'Where is this?'], 'How much is this?', ['How much does it cost', 'How much is it'], ['how much']),
      fill('Can I ___ this jacket on? (try)', 'try', ['try it'], ['take']),
      tf('"How much" is used with uncountable nouns like "money".', true),
      mc('The place where you pay is the...', ['Counter / checkout', 'Shelf', 'Fitting room', 'Window'], 'Counter / checkout', ['checkout', 'counter', 'till'], ['shelf']),
      fill("It's too expensive. Can you give me a ___?", 'discount', ['reduce the price', 'cheaper'], ['receipt']),
      mc('Which is a clothing item?', ['Sweater', 'Receipt', 'Basket', 'Price tag'], 'Sweater', ['sweater', 'jumper'], ['basket']),
      tf('If clothes "fit", they are the right size.', true),
      fill("I'd like to pay by ___ card. (credit)", 'credit', ['credit', 'debit', 'card'], ['cash']),
      mc("Choose the correct plural: 'two ___'", ['Shoes', 'Shoeses', "Shoe's", 'Shoez'], 'Shoes', ['shoes', 'pairs of shoes'], ['shoe']),
      fill('Do you have this in a bigger ___? (size)', 'size', ['size'], ['colour']),
      tf('A "receipt" proves that you paid for something.', true),
      mc('A polite question from a shop assistant:', ['What do you want?', 'Can I help you?', 'Buy something.', 'Hurry up.'], 'Can I help you?', ['How can I help you', 'Can I help you with anything'], ['help'])
    ]
  }
];
