const { mc, fill, tf } = require('./helpers');

module.exports = [
  // ===================== B1 =====================
  {
    id: 111, level: 'B1', color: 'blue', icon: 'fa-clock-rotate-left',
    title: 'B1 Present Perfect & Life Experience',
    description: 'Talk about experiences, unfinished time and recent results with have/has + past participle.',
    lesson: [
      ['Form', "have / has + past participle: I have lived | She has written | They have not (haven't) finished"],
      ['For & since', 'for + period of time (for three years) | since + starting point (since 2020)'],
      ['Signal words', 'ever, never, already, yet, just, twice — exact finished times go with Past Simple, not Present Perfect']
    ],
    items: [
      mc('Choose the correct form: "I ___ in this city for three years."', ['have lived', 'live', 'am living', 'lived'], 'have lived', ['have been living'], ['lived']),
      fill('She has been learning English ___ 2020. (for / since)', 'since', ['since'], ['for']),
      tf('We use the Present Perfect for experiences when the exact time is not important.', true),
      fill('Have you ___ been to Japan? (ever / never)', 'ever', ['ever'], ['never']),
      mc('Which sentence is correct?', ['I have seen him yesterday', 'I saw him yesterday', 'I have saw him', 'I have see him'], 'I saw him yesterday', ['Yesterday I saw him'], ['i have seen him yesterday']),
      fill('We have waited ___ two hours! (for / since)', 'for', ['for'], ['since']),
      mc('"Already" usually means...', ['Before now / sooner than expected', 'Not yet', 'Never', 'Tomorrow'], 'Before now / sooner than expected', ['before now', 'sooner than expected'], ['not yet']),
      tf('"I haven\'t finished my homework yet" uses "yet" correctly in a negative sentence.', true),
      fill('He has ___ left the office. (already / yet)', 'already', ['already'], ['yet']),
      mc("Choose the Past Participle of 'write':", ['Wrote', 'Written', 'Writed', 'Writing'], 'Written', ['written'], ['wrote']),
      tf('"Have you ever tried sushi?" asks about life experience.', true),
      fill('They have ___ to London twice. (be)', 'been', ['been'], ['went'])
    ]
  },
  {
    id: 112, level: 'B1', color: 'indigo', icon: 'fa-calendar-check',
    title: 'B1 Future Forms: Will, Going To & Arrangements',
    description: 'Choose the right future form for predictions, plans, spontaneous decisions and timetables.',
    lesson: [
      ['Will', 'Spontaneous decisions and predictions: I think it will rain | Dont worry, Ill help'],
      ['Going to', 'Plans made before speaking and evidence now: Look at the clouds, its going to rain'],
      ['Present Continuous', 'Fixed personal arrangements: Im meeting Tom at six | Timetables use Present Simple: The train leaves at six']
    ],
    items: [
      mc('Which form describes a spontaneous decision?', ['Will', 'Going to', 'Present Continuous', 'Past Simple'], 'Will', ['will', 'll'], ['going to']),
      fill('Look at those clouds! It ___ rain soon. (going to)', 'is going to', ['gonna', 'its going to'], ['will']),
      tf('"I\'m meeting Tom at 6" can describe a fixed future arrangement.', true),
      mc("Choose: \"I think it ___ be cold tomorrow.\"", ['will', 'is going to', 'was', 'has'], 'will', ['probably will'], ['going to']),
      fill('We ___ fly to Rome next Monday. We bought the tickets. (arrangement)', 'are flying', ['we are flying'], ['will fly']),
      mc('Which sentence expresses a plan you decided before speaking?', ["I'm going to visit my aunt", "I'll visit my aunt", 'I visit my aunt', 'I visited my aunt'], "I'm going to visit my aunt", ['Im going to visit my aunt', 'I am going to visit my aunt'], ['ill visit']),
      tf('"Will" is used for predictions with words like "I think" and "probably".', true),
      fill("Don't worry, I ___ help you. (spontaneous)", 'will', ['I will', 'ill'], ['am going to']),
      mc('Which expression usually goes with a fixed arrangement?', ['Tonight at eight', 'Yesterday', 'Always', 'Since 2010'], 'Tonight at eight', ['tonight', 'this evening at eight'], ['always']),
      fill('She ___ start her new job next week. (already decided)', 'is going to', ['will'], ['was going to']),
      tf('We never use the Present Simple for timetables and schedules.', false),
      mc('The train ___ at 6:00 tomorrow. (timetable)', ['leaves', 'will leave', 'left', 'leave'], 'leaves', ['is leaving'], ['leave'])
    ]
  },
  {
    id: 113, level: 'B1', color: 'orange', icon: 'fa-code-branch',
    title: 'B1 Zero, First & Second Conditionals',
    description: 'Use real and unreal conditionals correctly with if, unless and when.',
    lesson: [
      ['Zero', 'If + present, present — general truths: If you heat ice, it melts'],
      ['First', 'If + present, will + base — real future: If it rains, we will stay home'],
      ['Second', 'If + past, would + base — unreal present: If I were rich, I would travel']
    ],
    items: [
      fill('Zero conditional: "If you heat ice, it ___. (melt)"', 'melts', ['melt'], ['melted']),
      mc('First conditional: "If it rains tomorrow, we ___ at home."', ['will stay', 'would stay', 'stayed', 'stay'], 'will stay', ['we will stay'], ['would stay']),
      tf('In the first conditional, we use "will" in the if-clause.', false),
      fill('Second conditional: "If I ___ rich, I would buy an island."', 'were', ['was'], ['am']),
      mc('Which sentence is a second conditional?', ['If I were you, I would apologise', 'If I am you, I will apologise', 'If I was you, I apologise', 'If I will be you, I would'], 'If I were you, I would apologise', ['If I was you, I would apologise'], ['if i am you']),
      fill('"Unless" means ___.', 'if not', ['if not'], ['although']),
      mc("Choose: \"If she studied harder, she ___ the exam.\"", ['would pass', 'will pass', 'passes', 'passed'], 'would pass', ['would pass'], ['will pass']),
      tf('We use the zero conditional for general truths and scientific facts.', true),
      fill('Complete: "If you ___ fire, you get burned." (touch)', 'touch', ['touch'], ['touched']),
      mc('First conditional structure:', ['If + present, will + base', 'If + will, will + base', 'If + past, would + base', 'If + present, present perfect'], 'If + present, will + base', ['if present, will base'], ['if + past, would']),
      tf('"If I were you" is a common way to give advice.', true),
      fill('If you heat water to 100°C, it ___. (boil)', 'boils', ['boil'], ['boiled'])
    ]
  },
  {
    id: 114, level: 'B1', color: 'cyan', icon: 'fa-plane-departure',
    title: 'B1 Travel, Directions & Hotels',
    description: 'Navigate airports, book accommodation, ask for directions and talk about journeys.',
    lesson: [
      ['At the airport', 'boarding pass, check-in, luggage, window seat, delay, gate'],
      ['Directions', 'Could you tell me the way to...? / Go straight ahead / Turn left at the lights'],
      ['Hotels', 'book a room, check in, check out, single / double room, breakfast included']
    ],
    items: [
      mc('At the airport you show your ___ at security.', ['Boarding pass', 'Receipt', 'Menu', 'Price tag'], 'Boarding pass', ['passport', 'boarding card'], ['receipt']),
      fill('We arrived ___ the airport two hours early. (at / in)', 'at', ['at'], ['in']),
      tf('"Check in" at a hotel means to register on arrival.', true),
      mc('Which phrase asks for directions?', ['How much is the hotel?', 'Could you tell me the way to the station?', 'What time is it?', 'Do you like trains?'], 'Could you tell me the way to the station?', ['Where is the station', 'How do I get to the station'], ['what time']),
      fill('Go ___ ahead for 200 metres. (straight)', 'straight', ['straight'], ['left']),
      mc('A simple place to stay for a short trip is a...', ['Hostel', 'Station', 'Museum', 'Bank'], 'Hostel', ['hostel', 'hotel'], ['station']),
      tf('"Luggage" means the bags you travel with.', true),
      fill('The flight was delayed ___ two hours. (for / since)', 'for', ['for'], ['since']),
      mc("Choose: \"I'd like to ___ a room for two nights.\"", ['book', 'buy', 'make', 'do'], 'book', ['reserve'], ['buy']),
      fill('Excuse me, where is the ___ office? (ticket)', 'ticket', ['ticket'], ['tickets']),
      tf('A one-way ticket lets you travel there and back.', false),
      mc('What does "window seat" mean?', ['A seat next to the window', 'A seat in the aisle', 'A seat at the front door', 'A seat outside the plane'], 'A seat next to the window', ['a seat by the window'], ['aisle seat'])
    ]
  },
  {
    id: 115, level: 'B1', color: 'violet', icon: 'fa-link',
    title: 'B1 Linking Words & Phrasal Verbs',
    description: 'Connect ideas with because, although, however, and use common phrasal verbs.',
    lesson: [
      ['Cause & contrast', 'because / as / since → cause | although / however / despite → contrast'],
      ['Phrasal verbs', 'look after = care for | give up = stop trying | find out = discover | put off = postpone'],
      ['Prepositions after verbs', 'look forward to + -ing | succeed in + -ing | result in + noun']
    ],
    items: [
      mc('Which linking word shows cause?', ['Because', 'Although', 'However', 'Unless'], 'Because', ['because', 'as', 'since'], ['although']),
      fill('"I stayed home ___ it was raining." (because / although)', 'because', ['as'], ['although']),
      tf('"Despite" is followed by a noun or -ing form, not a full finite clause.', true),
      mc("What does 'look after' mean?", ['Take care of', 'Search for', 'Admire from far', 'Postpone'], 'Take care of', ['take care of', 'care for'], ['look for']),
      fill("Phrasal verb: \"We have to ___ off the meeting.\" (put / take)", 'put', ['put'], ['take']),
      mc('Which word shows contrast?', ['Although', 'Because', 'So', 'Moreover'], 'Although', ['however', 'but', 'even though'], ['because']),
      tf('"Give up" means to stop trying.', true),
      fill('"I\'m looking forward ___ meeting you." (to / for)', 'to', ['to'], ['for']),
      mc("Choose: \"He was tired, ___ he continued working.\"", ['but', 'so', 'because', 'therefore'], 'but', ['however'], ['so']),
      fill('Phrasal verb meaning "to begin a journey": set ___.', 'off', ['out'], ['up']),
      tf('"Find out" means to discover information.', true),
      mc("What does 'turn down' mean (an offer)?", ['Reject', 'Accept', 'Increase', 'Postpone'], 'Reject', ['refuse', 'decline'], ['accept'])
    ]
  },

  // ===================== B2 =====================
  {
    id: 116, level: 'B2', color: 'purple', icon: 'fa-rotate-left',
    title: 'B2 Third & Mixed Conditionals',
    description: 'Discuss unreal past situations, regrets and their present consequences.',
    lesson: [
      ['Third conditional', 'If + past perfect, would have + past participle: If I had known, I would have told you'],
      ['Mixed conditionals', 'Past condition → present result: If he had trained, he would be a champion now'],
      ['Inversion', 'Had I known, I would have acted differently (formal, no if)']
    ],
    items: [
      fill('Third conditional: "If she had studied, she ___ passed."', 'would have', ["would've"], ['would']),
      mc('Which sentence is third conditional?', ['If I had known, I would have told you', 'If I know, I will tell you', 'If I knew, I would tell you', 'If I know, I told you'], 'If I had known, I would have told you', ['If I had known I would have told you'], ['if i knew']),
      tf('The third conditional describes unreal past situations and imagined past results.', true),
      fill('Mixed conditional: "If he had trained harder, he ___ be a champion now."', 'would', ['would'], ['would have']),
      mc("Choose: 'If I ___ you, I would have apologised.'", ['had been', 'am', 'would be', 'will be'], 'had been', ['were'], ['am']),
      fill('"If only I ___ earlier!" (regret about the past)', 'had known', ['knew'], ['know']),
      mc('Third conditional structure:', ['If + past perfect, would have + past participle', 'If + past simple, would + base', 'If + present, will + base', 'If + past perfect, would + base'], 'If + past perfect, would have + past participle', ['if past perfect, would have past participle'], ['if + past simple']),
      tf('"Could have" and "might have" can replace "would have" in third conditionals.', true),
      fill('If they had left earlier, they ___ not have missed the train. (would)', 'would', ['would'], ['will']),
      mc("Choose: 'Had I known, I ___ differently.'", ['would have acted', 'would act', 'acted', 'had acted'], 'would have acted', ["would've acted"], ['would act']),
      tf('Inversion (Had I known...) removes "if" and moves the auxiliary to the front.', true),
      fill('If she ___ more careful, she would not have lost her passport. (be)', 'had been', ['had been'], ['was'])
    ]
  },
  {
    id: 117, level: 'B2', color: 'slate', icon: 'fa-arrow-right-arrow-left',
    title: 'B2 Passive Voice & Reported Speech',
    description: 'Write formal passive sentences and report what people said, asked and commanded.',
    lesson: [
      ['Passive voice', 'be + past participle: was written, is being repaired, has been finished, will be announced'],
      ['Reported statements', 'Present → past: "I am tired" → He said he was tired | will → would, can → could'],
      ['Reported questions', 'Use statement word order: She asked where I lived (not where did I live)']
    ],
    items: [
      mc("Choose the passive form: \"The book ___ by J.K. Rowling.\"", ['was written', 'wrote', 'is writing', 'has wrote'], 'was written', ['was written'], ['wrote']),
      fill('Passive: "The bridge ___ in 1990." (build)', 'was built', ['was built'], ['built']),
      tf('In passive voice, the object of the active sentence becomes the subject.', true),
      mc("He said, 'I am tired.' → He said that he ___ tired.", ['was', 'is', 'has been', 'will be'], 'was', ['was'], ['is']),
      fill("'Where do you live?' she asked. → She asked where I ___.", 'lived', ['lived'], ['live']),
      mc("Which tense is used in 'The report has been finished'?", ['Present Perfect Passive', 'Past Simple Passive', 'Present Continuous Passive', 'Future Passive'], 'Present Perfect Passive', ['present perfect passive'], ['past simple passive']),
      tf('In reported questions, the word order becomes statement order (no do / does).', true),
      fill("Reported command: 'Don't touch it!' → He told us ___ touch it.", 'not to', ['not to'], ['not']),
      mc("Choose the passive: 'They are repairing the road.'", ['The road is being repaired', 'The road is repairing', 'The road was repaired', 'The road has repaired'], 'The road is being repaired', ['the road is being repaired'], ['the road was repaired']),
      fill("Future passive: 'The results ___ announced tomorrow.' (will / be)", 'will be', ['will be'], ['will']),
      tf('"By + agent" is optional in passive sentences when the agent is unknown or unimportant.', true),
      mc("'I will call you,' he promised. → He promised that he ___ call me.", ['would', 'will', 'can', 'shall'], 'would', ['would'], ['will'])
    ]
  },
  {
    id: 118, level: 'B2', color: 'indigo', icon: 'fa-briefcase',
    title: 'B2 Business Emails, Meetings & Negotiation',
    description: 'Sound professional in emails, meetings and negotiations with polished corporate phrases.',
    lesson: [
      ['Email etiquette', 'Dear Mr. Smith / I hope this email finds you well / Please find attached / Kind regards'],
      ['Meeting language', 'touch base, circle back, elaborate, with all due respect, ballpark figure'],
      ['Negotiation', 'win-win, deadline, step down, on the same page, a mutually beneficial outcome']
    ],
    items: [
      mc('Which is a formal email opening?', ['Hey man', 'Dear Mr. Smith,', 'Yo!', 'Hi dude'], 'Dear Mr. Smith,', ['Dear Mr Smith', 'Dear Sir or Madam'], ['hi']),
      fill("Complete: 'I hope this email ___ you well.'", 'finds', ['finds'], ['found']),
      tf('"Please find attached the report" is professional English.', true),
      mc('A polite sign-off for a formal application:', ['Cheers mate', 'Sincerely yours,', 'XOXO', 'Later'], 'Sincerely yours,', ['Yours sincerely', 'Kind regards', 'Best regards'], ['cheers']),
      fill("Business idiom: \"Let's ___ base next week.\" (touch / kick)", 'touch', ['touch'], ['kick']),
      mc('"Ballpark figure" means...', ['An exact calculation', 'A rough estimate', 'A final invoice', 'A small discount'], 'A rough estimate', ['approximate figure', 'ballpark estimate'], ['exact calculation']),
      tf('"To touch base" means to briefly contact someone for an update.', true),
      fill("Polite disagreement: 'With all due ___, I see it differently.'", 'respect', ['respect'], ['regard']),
      mc("What does 'to step down' mean?", ['To resign', 'To be promoted', 'To start a project', 'To increase salary'], 'To resign', ['resign', 'leave the position'], ['promoted']),
      fill('"Could you ___ on that point?" (explain in more detail)', 'elaborate', ['explain'], ['repeat']),
      tf('A "deadline" is the final date by which something must be done.', true),
      mc('Choose the professional phrase:', ["Let's circle back to this later", 'Lets see you later', 'Call me maybe', 'We will see'], "Let's circle back to this later", ['Lets circle back to this later', 'We can circle back later'], ['call me'])
    ]
  },
  {
    id: 119, level: 'B2', color: 'rose', icon: 'fa-magnifying-glass',
    title: 'B2 Advanced Modals & Deductions',
    description: 'Make deductions and talk about regrets, criticism and past possibilities.',
    lesson: [
      ['Present deduction', "must = certain | might / may / could = possible | can't = impossible"],
      ['Past deduction', "must have + past participle (certain) | might have (possible) | can't have (impossible)"],
      ['Regret & criticism', 'should have + past participle | neednt have (unnecessary but done)']
    ],
    items: [
      mc("Choose: 'The lights are on — he ___ be home.'", ['must', 'might not', "can't", "needn't"], 'must', ['must'], ['might']),
      fill("'He ___ have left early — his coat is still here.' (can't / must)", "can't", ['cant', 'cannot', 'can not'], ['must']),
      tf('"Must have + past participle" expresses a strong deduction about the past.', true),
      mc('Which means "it was possible but did not happen"?', ['might have happened', 'must have happened', 'had to happen', 'should happen'], 'might have happened', ['might have', 'could have'], ['must have']),
      fill("Regret: 'I ___ have studied harder for that exam.' (should / would)", 'should', ['should'], ['would']),
      mc("Choose: 'You ___ have told me earlier!' (criticism)", ['should', 'must', 'may', 'can'], 'should', ['could'], ['may']),
      tf('"Needn\'t have + past participle" means an action was unnecessary but it happened.', true),
      fill("'She's not answering — she ___ be asleep.' (might / must)", 'might', ['may', 'could'], ['must']),
      mc('Which modal expresses a strong obligation in the past?', ['Had to', 'Must', 'Have to', 'Should'], 'Had to', ['had to'], ['must']),
      fill("'He ___ have arrived by now; the train was on time.' (should)", 'should', ['should'], ['will']),
      tf('"May have + past participle" expresses a possible past event.', true),
      mc("Choose: 'You ___ not have bought it — we already had one.' (unnecessary)", ['need', 'must', 'should', 'can'], 'need', ['didnt need to'], ['must'])
    ]
  },
  {
    id: 120, level: 'B2', color: 'teal', icon: 'fa-gem',
    title: 'B2 Collocations & Nuanced Vocabulary',
    description: 'Use precise word combinations and distinguish commonly confused advanced words.',
    lesson: [
      ['Collocations', 'make a decision | commit a crime | play a key role | achieve a goal | mitigate a risk'],
      ['Confusables', 'affect (verb) vs effect (noun) | sensible vs sensitive | impact / influence'],
      ['Precision', 'reliable, nuanced, meticulous, resilient, ambiguous, pragmatic']
    ],
    items: [
      mc("Which word means 'able to be trusted'?", ['Reliable', 'Available', 'Capable', 'Probable'], 'Reliable', ['trustworthy', 'dependable'], ['capable']),
      fill("Collocation: 'make a ___' (decide)", 'decision', ['choice'], ['plan']),
      tf('"Commit a crime" is the correct collocation (not "do a crime").', true),
      mc("Which word means 'a small but important difference in meaning'?", ['Nuance', 'Tendency', 'Outcome', 'Priority'], 'Nuance', ['subtlety'], ['outcome']),
      fill("Collocation: 'play a ___ role' (important)", 'key', ['crucial', 'vital', 'major', 'main'], ['little']),
      mc("Choose: 'The new policy had a significant ___ on sales.'", ['impact', 'affect', 'effect to', 'influence on'], 'impact', ['effect', 'influence'], ['affect']),
      tf('"Affect" is usually a verb and "effect" is usually a noun.', true),
      fill('Word meaning "impossible to believe": ___', 'unbelievable', ['incredible', 'implausible'], ['believable']),
      mc("Which is a formal synonym of 'help'?", ['Assist', 'Aid with', 'Support to', 'Help out with'], 'Assist', ['aid', 'support'], ['help']),
      fill("Collocation: 'achieve a ___' (goal)", 'goal', ['target', 'objective', 'aim'], ['dream']),
      tf('"Outcome" means the result of an action or process.', true),
      mc("Which word means 'showing good judgement and common sense'?", ['Sensible', 'Sensitive', 'Sensational', 'Sensorial'], 'Sensible', ['reasonable', 'prudent'], ['sensitive'])
    ]
  }
];
