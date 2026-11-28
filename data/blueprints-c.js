const { mc, fill, tf } = require('./helpers');

module.exports = [
  {
    id: 121, level: 'C1', color: 'rose', icon: 'fa-arrow-rotate-up-right',
    title: 'C1 Inversion & Emphatic Structures',
    description: 'Master negative inversion, correlatives and dramatic emphasis for advanced writing.',
    lesson: [
      ['Negative inversion', 'Seldom / Rarely / Little / Hardly / Scarcely + auxiliary + subject: Seldom have I seen...'],
      ['Correlatives', 'Not only did she pass..., but she also... | No sooner had he left than...'],
      ['Formal warnings', 'Under no circumstances should you... | Never before had we...']
    ],
    items: [
      fill('Negative inversion: "Seldom ___ such a brilliant performance!"', 'have I seen', ['have i seen'], ['I have seen']),
      mc('Choose the correct inversion:', ['Hardly had we arrived when the storm began', 'Hardly we had arrived when the storm began', 'Hardly had arrived we when the storm began', 'Hardly did we arrived'], 'Hardly had we arrived when the storm began', ['hardly had we arrived when the storm began'], ['hardly we had arrived']),
      tf('After negative adverbials at the start of a sentence, we invert subject and auxiliary.', true),
      fill("Complete: 'Not only ___ the exam, but she also got the highest mark.' (pass)", 'did she pass', ['did she pass'], ['she passed']),
      mc("Choose: 'Under no circumstances ___ this door.'", ['should you open', 'you should open', 'you open', 'do you should open'], 'should you open', ['must you open'], ['you should open']),
      fill("Inversion: 'No sooner had he sat down ___ the phone rang.'", 'than', ['than'], ['when']),
      tf('"Little did she know what lay ahead" is correct negative inversion.', true),
      mc('Which phrase uses inversion correctly?', ['Rarely do we see such talent', 'Rarely we see such talent', 'Rarely see we such talent', 'Rarely did we saw such talent'], 'Rarely do we see such talent', ['rarely do we see such talent'], ['rarely we see']),
      fill("Complete: 'Hardly ___ the meeting started when the alarm went off.' (have / had)", 'had', ['had'], ['have']),
      mc('Choose the emphatic structure:', ['It was John who solved the problem', 'It was John which solved the problem', 'It is John who solved the problem yesterday', 'Was John who solved the problem'], 'It was John who solved the problem', ['it was john who solved the problem'], ['it was john which']),
      tf('"Not until later did we discover the truth" uses inversion after "not until".', true),
      fill("Complete: 'Scarcely had we left ___ it started raining.'", 'when', ['before'], ['than'])
    ]
  },
  {
    id: 122, level: 'C1', color: 'purple', icon: 'fa-scissors',
    title: 'C1 Cleft Sentences & Complex Relative Clauses',
    description: 'Focus information precisely with cleft structures and advanced relative clauses.',
    lesson: [
      ['Cleft sentences', 'It was John who solved it | What surprised me was his honesty | Its the price that worries me'],
      ['Defining relatives', 'who / whom / whose / which / that — no commas; that can replace who or which'],
      ['Non-defining relatives', 'Separated by commas; which can refer to a whole clause: He lied, which surprised us']
    ],
    items: [
      mc('Which is a cleft sentence?', ['What impressed me most was her honesty', 'Her honesty impressed me most', 'She was very honest', 'I was impressed by her honesty'], 'What impressed me most was her honesty', ['what impressed me most was her honesty'], ['her honesty impressed me']),
      fill("Cleft: 'It was the manager ___ made the final decision.'", 'who', ['that'], ['which']),
      tf('Cleft sentences are used to focus attention on a particular part of a sentence.', true),
      mc('Choose the correct relative clause:', ['The man whom I met is a doctor', 'The man which I met is a doctor', 'The man who I met him is a doctor', 'The man whose I met is a doctor'], 'The man whom I met is a doctor', ['the man who i met is a doctor', 'the man i met is a doctor'], ['the man which']),
      fill("'The house, ___ roof was damaged, is being repaired.'", 'whose', ['whose'], ['which']),
      mc('Which relative pronoun refers to things in defining clauses?', ['That', 'Who', 'Whom', 'Whose'], 'That', ['which'], ['who']),
      tf('Non-defining relative clauses are separated by commas.', true),
      fill("Cleft with 'what': '___ surprised me was his complete honesty.'", 'What', ['what'], ['That']),
      mc('Choose the correct sentence:', ['The results, which were expected, arrived late', 'The results, that were expected, arrived late', 'The results which, were expected, arrived late', 'The results, what were expected, arrived late'], 'The results, which were expected, arrived late', ['the results which were expected arrived late'], ['the results that were expected']),
      fill("Cleft: 'It was in Paris ___ we first met.'", 'that', ['that'], ['where']),
      tf('"It is / was ... that / who ..." is the most common cleft structure.', true),
      mc("Which sentence uses 'whose' correctly?", ['The woman whose son is a doctor', "The woman who's son is a doctor", 'The woman which son is a doctor', 'The woman that son is a doctor'], 'The woman whose son is a doctor', ['the woman whose son is a doctor'], ["the woman whos son"])
    ]
  },
  {
    id: 123, level: 'C1', color: 'indigo', icon: 'fa-feather-pointed',
    title: 'C1 Subjunctive & Formal Conditionals',
    description: 'Use the subjunctive, inverted conditionals and highly formal connectors.',
    lesson: [
      ['Subjunctive', 'It is vital that he be present | I suggest that she be promoted — base form, no -s'],
      ['Inverted conditionals', 'Had I known... | Should you need help... | Were it not for...'],
      ['Formal connectors', 'notwithstanding, albeit, hence, provided that, were it not for']
    ],
    items: [
      fill("Subjunctive: 'It is essential that he ___ present.' (be / is)", 'be', ['be'], ['is']),
      mc('Choose the correct subjunctive:', ['I suggest that she be promoted', 'I suggest that she is promoted', 'I suggest her be promoted', 'I suggest that she was promoted'], 'I suggest that she be promoted', ['I suggest she be promoted', 'I suggest that she should be promoted'], ['she is promoted']),
      tf('In the subjunctive, the base form of the verb is used (e.g. "that he go").', true),
      fill("Formal conditional without if: '___ I known, I would have acted differently.'", 'Had', ['had'], ['If']),
      mc("Choose: '___ you require assistance, please contact us.'", ['Should', 'If should', 'Would', 'Had'], 'Should', ['if you should'], ['would']),
      fill('"If I ___ you, I would accept the offer." (subjunctive)', 'were', ['was'], ['am']),
      tf('"Were it not for your help, we would have failed" is a formal inverted conditional.', true),
      mc('Which verb typically triggers the subjunctive?', ['Demand', 'Think', 'Believe', 'Say'], 'Demand', ['insist', 'suggest', 'require', 'recommend'], ['think']),
      fill("Subjunctive in wishes: 'I wish I ___ more time.' (have / had)", 'had', ['had'], ['have']),
      mc('Choose the formal phrase:', ['Notwithstanding the delay', 'Despite of the delay', 'Although of the delay', 'In spite the delay'], 'Notwithstanding the delay', ['despite the delay', 'in spite of the delay'], ['despite of']),
      tf('"Albeit" means although and belongs to formal English.', true),
      fill("Complete: 'Whether he agrees ___ not, we will proceed.'", 'or', ['or'], ['and'])
    ]
  },
  {
    id: 124, level: 'C1', color: 'amber', icon: 'fa-book-open-reader',
    title: 'C1 Advanced Lexis & Register',
    description: 'Choose precise, sophisticated vocabulary and match the level of formality.',
    lesson: [
      ['Precision', 'transient, nuanced, meticulous, resilient, ambiguous, pragmatic'],
      ['Register', 'colloquial = conversational | formal writing prefers respond, assist, hence, mitigate'],
      ['Confusables', 'apathetic vs empathetic | sensible vs sensitive | affect vs effect']
    ],
    items: [
      mc("Which word means 'temporary, not lasting'?", ['Transient', 'Eternal', 'Stable', 'Permanent'], 'Transient', ['temporary', 'brief'], ['eternal']),
      fill("Formal verb for 'answer / reply': ___", 'respond', ['reply'], ['ask']),
      tf('"Albeit" and "notwithstanding" belong to formal written English.', true),
      mc("Which word means 'open to more than one interpretation'?", ['Ambiguous', 'Explicit', 'Clear', 'Literal'], 'Ambiguous', ['vague'], ['explicit']),
      fill('Word meaning "showing extreme care about details": ___', 'meticulous', ['thorough', 'scrupulous'], ['careless']),
      mc('Choose the most formal option:', ['We regret to inform you', 'Sorry to tell you', 'Bad news', 'Too bad'], 'We regret to inform you', ['we are sorry to inform you'], ['sorry']),
      tf('"Colloquial" language is informal and typical of everyday speech.', true),
      fill('Word meaning "able to recover quickly after difficulties": ___', 'resilient', ['adaptable'], ['fragile']),
      mc("Which word means 'showing no interest or emotion'?", ['Apathetic', 'Empathetic', 'Enthusiastic', 'Eager'], 'Apathetic', ['indifferent'], ['empathetic']),
      fill("Formal connector meaning 'therefore': ___", 'hence', ['therefore', 'thus', 'consequently'], ['however']),
      tf('"Pragmatic" means dealing with things in a practical, realistic way.', true),
      mc('Choose the precise verb:', ['Mitigate the risk', 'Lower down the risk', 'Make the risk small', 'Reduce the risk down'], 'Mitigate the risk', ['reduce the risk', 'minimise the risk'], ['increase the risk'])
    ]
  },
  {
    id: 125, level: 'C1', color: 'emerald', icon: 'fa-masks-theater',
    title: 'C1 Idioms, Rhetoric & Literary Devices',
    description: 'Decipher advanced idioms and recognise metaphor, simile, irony and hyperbole.',
    lesson: [
      ['Literary idioms', 'play devils advocate | a double-edged sword | a pyrrhic victory | the lions share'],
      ['Figures of speech', 'metaphor (direct comparison) | simile (like / as) | hyperbole (exaggeration) | irony'],
      ['Typical phrases', 'through the grapevine | take it with a grain of salt | the ball is in your court']
    ],
    items: [
      mc("What does 'play devil's advocate' mean?", ['Argue against an idea to test it', 'Betray a friend', 'Refuse to speak', 'Worship evil'], 'Argue against an idea to test it', ['argue the opposite for debate'], ['betray']),
      fill("Idiom: 'A double-edged ___.'", 'sword', ['sword'], ['blade']),
      tf('"Burn the candle at both ends" means to overwork from early morning until late at night.', true),
      mc('What is a "pyrrhic victory"?', ['A victory at devastating cost', 'A cheating victory', 'An easy win', 'A sports trophy'], 'A victory at devastating cost', ['a victory that costs more than its worth'], ['easy win']),
      fill("Complete: 'Through the ___.' (rumours / gossip)", 'grapevine', ['grape vine'], ['window']),
      mc("Which device compares two things directly ('time is a thief')?", ['Metaphor', 'Simile', 'Hyperbole', 'Irony'], 'Metaphor', ['metaphor'], ['simile']),
      tf('A simile uses "like" or "as" to compare things.', true),
      fill("Idiom: 'Take it with a grain of ___.'", 'salt', ['salt'], ['sugar']),
      mc("What does 'steal someone's thunder' mean?", ['Take credit for their idea', 'Beat them in a race', 'Rob their house', 'Lend them a hand'], 'Take credit for their idea', ['outshine someone'], ['rob']),
      fill("Complete: 'The ball is in your ___.' (your turn to act)", 'court', ['court'], ['hand']),
      tf('"A blessing in disguise" describes something bad that turns out well.', true),
      mc('Which phrase means "the largest part"?', ["The lion's share", 'The lions den', 'A lionheart', "The lion's roar"], "The lion's share", ['the largest part'], ['smallest part'])
    ]
  }
];
