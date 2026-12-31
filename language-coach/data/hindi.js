// Hindi: 26 units. Lines are  Hindi | how to say it in English letters | English.  Dialogue lines start with the speaker (A or B).
// The English-letter guide uses aa = long a, ee = long i, oo = long u, and "h" after a letter for a breath of air (kh, gh, th, dh, bh).
export default {
  id: 'hindi',
  units: [
    { t: 'Hello and goodbye', lvl: 'A1',
      tip: 'Namaste works at any time of day, for hello and goodbye. Add "ji" after a name to be respectful: Sharma ji. Use "aap" for elders and "tum" for friends.',
      sound: 'Hindi has no silent letters, so every letter is said. The "h" in "bh", "dh", "kh" is a puff of air, not a separate "h" sound.',
      w: `नमस्ते|namaste|hello, goodbye (respectful)
नमस्कार|namaskaar|greetings (formal)
सुप्रभात|suprabhaat|good morning
शुभ रात्रि|shubh raatri|good night
धन्यवाद|dhanyavaad|thank you
शुक्रिया|shukriyaa|thanks
कृपया|kripayaa|please
माफ़ कीजिए|maaf keejiye|excuse me, sorry
हाँ|haan|yes
नहीं|nahin|no
फिर मिलेंगे|phir milenge|see you again
अलविदा|alvidaa|goodbye`,
      p: `आप कैसे हैं?|aap kaise hain?|How are you? (polite)
मैं ठीक हूँ।|main theek hoon|I am fine.
और आप?|aur aap?|And you?
आपका स्वागत है।|aapkaa svaagat hai|You are welcome.`,
      d: `A|नमस्ते!|namaste|Hello!
B|नमस्ते! आप कैसे हैं?|namaste! aap kaise hain?|Hello! How are you?
A|मैं ठीक हूँ। और आप?|main theek hoon. aur aap?|I am fine. And you?
B|मैं भी ठीक हूँ, धन्यवाद।|main bhee theek hoon, dhanyavaad|I am fine too, thank you.
A|फिर मिलेंगे। नमस्ते!|phir milenge. namaste|See you again. Goodbye!` },
    { t: 'Letters and sounds', lvl: 'A1',
      tip: 'Hindi is written from left to right with a line along the top. Each letter has one sound. A vowel after a consonant is shown by a small mark (a "matra"), so क + ा makes का (kaa).',
      sound: 'Short vowels (अ इ उ) are quick, long vowels (आ ई ऊ) are held longer. Listen to the difference between इ (sit) and ई (feet).',
      w: `अ|a|a short "a", like the "a" in "about"
आ|aa|a long "aa", like "father"
इ|i|a short "i", like "sit"
ई|ee|a long "ee", like "feet"
उ|u|a short "u", like "put"
ऊ|oo|a long "oo", like "moon"
ए|e|"ay", like "play" but shorter
ऐ|ai|"a" like in "cat", a broad sound
ओ|o|"o" like in "go"
औ|au|"aw" like in "law"
क|ka|the sound "ka"
ग|ga|the sound "ga"`,
      p: `आम|aam|mango
कमल|kamal|lotus
गाय|gaay|cow
ऊँट|oont|camel`,
      d: `A|यह क्या है?|yah kyaa hai?|What is this?
B|यह आम है।|yah aam hai|This is a mango.
A|और यह?|aur yah?|And this?
B|यह कमल है।|yah kamal hai|This is a lotus.
A|बहुत अच्छा!|bahut achchhaa|Very good!` },
    { t: 'About me', lvl: 'A1',
      tip: 'Hindi verbs agree with the speaker. A boy says "main rehtaa hoon" and a girl says "main rehtee hoon". Say your own form.',
      sound: 'The sound "ट" (t) is made with the tongue curled back, "त" (t) with the tongue on the teeth. Say both slowly to feel the difference.',
      w: `मैं|main|I
तुम|tum|you (friend)
आप|aap|you (respectful)
वह|vah|he, she, that
हम|ham|we
वे|ve|they
मेरा नाम|meraa naam|my name
मैं रहता हूँ|main rehtaa hoon|I live (boy)
मैं रहती हूँ|main rehtee hoon|I live (girl)
मैं … से हूँ|main … se hoon|I am from …
साल|saal|year, years
भारत|bhaarat|India`,
      p: `आपका नाम क्या है?|aapkaa naam kyaa hai?|What is your name?
मेरा नाम राहुल है।|meraa naam raahul hai|My name is Rahul.
मैं बेंगलुरु में रहता हूँ।|main bengaluru mein rehtaa hoon|I live in Bengaluru.
मैं दस साल का हूँ।|main das saal kaa hoon|I am ten years old.`,
      d: `A|नमस्ते! आपका नाम क्या है?|namaste! aapkaa naam kyaa hai?|Hello! What is your name?
B|मेरा नाम सीमा है। और आपका?|meraa naam seemaa hai. aur aapkaa?|My name is Seema. And yours?
A|मेरा नाम राहुल है। मैं भारत से हूँ।|meraa naam raahul hai. main bhaarat se hoon|My name is Rahul. I am from India.
B|आप कहाँ रहते हैं?|aap kahaan rehte hain?|Where do you live?
A|मैं बेंगलुरु में रहता हूँ।|main bengaluru mein rehtaa hoon|I live in Bengaluru.` },
    { t: 'Numbers 1 to 10', lvl: 'A1',
      tip: 'Hindi numbers do not follow a neat pattern after ten, so learn them one by one. Use "kitne" for a count (how many) and "kitnaa" for an amount (how much).',
      sound: '"चार" has a "ch" as in "chair". "छह" has a puff of air after "ch": chh. "आठ" ends with the curled-tongue "th".',
      w: `एक|ek|one
दो|do|two
तीन|teen|three
चार|chaar|four
पाँच|paanch|five
छह|chhah|six
सात|saat|seven
आठ|aath|eight
नौ|nau|nine
दस|das|ten
शून्य|shoonya|zero
कितने|kitne|how many`,
      p: `यह कितने का है?|yah kitne kaa hai?|How much is this?
मेरे दो भाई हैं।|mere do bhaai hain|I have two brothers.
तीन बिल्लियाँ हैं।|teen billiyaan hain|There are three cats.
दस तक गिनो।|das tak gino|Count up to ten.`,
      d: `A|क्या तुम्हारे भाई-बहन हैं?|kyaa tumhaare bhaai-behen hain?|Do you have brothers or sisters?
B|हाँ, मेरे दो भाई और एक बहन है।|haan, mere do bhaai aur ek behen hai|Yes, I have two brothers and a sister.
A|वे कितने साल के हैं?|ve kitne saal ke hain?|How old are they?
B|पाँच, आठ और दस साल के।|paanch, aath aur das saal ke|Five, eight and ten years old.
A|बहुत बढ़िया!|bahut badhiyaa|Great!` },
    { t: 'Family', lvl: 'A1',
      tip: 'Hindi has separate names for relatives: दादा is your father\'s father, नाना is your mother\'s father. Aunts and uncles also have separate names by side of the family.',
      sound: 'The "भ" in "bhaai" is a "b" with a puff of air. Hold your hand in front of your mouth and feel the breath.',
      w: `परिवार|parivaar|family
पिता|pitaa|father
माँ|maa|mother
भाई|bhaai|brother
बहन|behen|sister
दादा|daadaa|paternal grandfather
दादी|daadee|paternal grandmother
नाना|naanaa|maternal grandfather
नानी|naanee|maternal grandmother
चाचा|chaachaa|father's younger brother
चाची|chaachee|wife of chaachaa
बेटा|betaa|son`,
      p: `यह मेरा परिवार है।|yah meraa parivaar hai|This is my family.
मेरी माँ का नाम सीता है।|meree maa kaa naam seetaa hai|My mother's name is Sita.
मेरा एक छोटा भाई है।|meraa ek chhotaa bhaai hai|I have a little brother.
मेरे दादा-दादी मैसूर में रहते हैं।|mere daadaa-daadee maisoor mein rehte hain|My grandparents live in Mysore.`,
      d: `A|क्या यह तुम्हारा परिवार है?|kyaa yah tumhaaraa parivaar hai?|Is this your family?
B|हाँ। ये मेरे पिता और मेरी माँ हैं।|haan. ye mere pitaa aur meree maa hain|Yes. These are my father and my mother.
A|और यह छोटी लड़की?|aur yah chhotee ladkee?|And this little girl?
B|यह मेरी बहन है। वह छह साल की है।|yah meree behen hai. vah chhah saal kee hai|This is my sister. She is six years old.
A|वह बहुत प्यारी है!|vah bahut pyaaree hai|She is very sweet!` },
    { t: 'Food and drink', lvl: 'A1',
      tip: 'To ask for something, say "mujhe … chaahiye" (I need or want …). "Khaanaa" means both "food" and "to eat".',
      sound: '"दूध" has a long "oo" and a curled-tongue "dh". "रोटी" is "rotee": the "r" is a quick tap of the tongue.',
      w: `पानी|paanee|water
दूध|doodh|milk
चाय|chaay|tea
कॉफ़ी|kofee|coffee
रोटी|rotee|flatbread
चावल|chaaval|rice
दाल|daal|lentils
सब्ज़ी|sabzee|vegetable dish
दही|dahee|curd, yoghurt
अंडा|andaa|egg
मिठाई|mithaaee|sweets
खाना|khaanaa|food, to eat`,
      p: `मुझे पानी चाहिए।|mujhe paanee chaahiye|I need water.
मुझे भूख लगी है।|mujhe bhookh lagee hai|I am hungry.
मुझे प्यास लगी है।|mujhe pyaas lagee hai|I am thirsty.
खाना बहुत स्वादिष्ट है।|khaanaa bahut svaadisht hai|The food is very tasty.`,
      d: `A|आप क्या लेंगे?|aap kyaa lenge?|What will you have?
B|मुझे एक चाय चाहिए।|mujhe ek chaay chaahiye|I would like a tea.
A|और खाने में?|aur khaane mein?|And to eat?
B|दाल, चावल और दो रोटी।|daal, chaaval aur do rotee|Dal, rice and two rotis.
A|ज़रूर। यह लीजिए।|zaroor. yah leejiye|Certainly. Here you are.` },
    { t: 'Colours', lvl: 'A1',
      tip: 'Colour words that end in -aa change with the noun: नीला बस्ता (blue bag, masculine), नीली किताब (blue book, feminine).',
      sound: '"नीला" has a long "ee" and the "l" is a clear one. "सफ़ेद" has an "f" sound, shown by the dot under फ.',
      w: `लाल|laal|red
नीला|neelaa|blue
हरा|haraa|green
पीला|peelaa|yellow
काला|kaalaa|black
सफ़ेद|safed|white
नारंगी|naarangee|orange
गुलाबी|gulaabee|pink
बैंगनी|baingnee|purple
भूरा|bhooraa|brown
धूसर|dhoosar|grey
रंग|rang|colour`,
      p: `तुम्हारा पसंदीदा रंग कौन सा है?|tumhaaraa pasandeedaa rang kaun saa hai?|What is your favourite colour?
मेरा पसंदीदा रंग नीला है।|meraa pasandeedaa rang neelaa hai|My favourite colour is blue.
आसमान नीला है।|aasmaan neelaa hai|The sky is blue.
मेरे पास लाल बस्ता है।|mere paas laal bastaa hai|I have a red bag.`,
      d: `A|तुम्हारा बस्ता किस रंग का है?|tumhaaraa bastaa kis rang kaa hai?|What colour is your bag?
B|हरा और पीला।|haraa aur peelaa|Green and yellow.
A|मुझे लाल रंग पसंद है।|mujhe laal rang pasand hai|I like red.
B|लाल बहुत सुंदर है।|laal bahut sundar hai|Red is very pretty.
A|धन्यवाद!|dhanyavaad|Thank you!` },
    { t: 'Animals', lvl: 'A1',
      tip: 'To say you like something, use "mujhe … pasand hai" (to me … is liked). For many things, the verb is "hain".',
      sound: '"ड़" in "चिड़िया" is a quick flap of the tongue, not a strong "d". Say "chi-di-yaa" lightly.',
      w: `कुत्ता|kuttaa|dog
बिल्ली|billee|cat
चिड़िया|chidiyaa|bird
मछली|machhlee|fish
घोड़ा|ghodaa|horse
गाय|gaay|cow
खरगोश|khargosh|rabbit
हाथी|haathee|elephant
बंदर|bandar|monkey
शेर|sher|lion
कछुआ|kachhuaa|tortoise
जानवर|jaanvar|animal`,
      p: `मुझे जानवर पसंद हैं।|mujhe jaanvar pasand hain|I like animals.
मेरे पास एक छोटा कुत्ता है।|mere paas ek chhotaa kuttaa hai|I have a small dog.
बिल्ली सो रही है।|billee so rahee hai|The cat is sleeping.
हाथी बहुत बड़ा है।|haathee bahut badaa hai|The elephant is very big.`,
      d: `A|क्या तुम्हारे घर में कोई जानवर है?|kyaa tumhaare ghar mein koee jaanvar hai?|Do you have a pet at home?
B|हाँ, मेरी एक काली बिल्ली है।|haan, meree ek kaalee billee hai|Yes, I have a black cat.
A|उसका नाम क्या है?|uskaa naam kyaa hai?|What is her name?
B|उसका नाम मिनी है।|uskaa naam minee hai|Her name is Mini.
A|वह बहुत प्यारी है!|vah bahut pyaaree hai|She is very sweet!` },
    { t: 'Days and time', lvl: 'A1',
      tip: 'The word "kal" means both "yesterday" and "tomorrow". The verb tells you which one: "kal gayaa" is yesterday, "kal jaaoongaa" is tomorrow.',
      sound: '"बजे" is said "ba-je". The "j" is the same as in "jam". "सोमवार" ends with "vaar", meaning day.',
      w: `सोमवार|somvaar|Monday
मंगलवार|mangalvaar|Tuesday
बुधवार|budhvaar|Wednesday
गुरुवार|guruvaar|Thursday
शुक्रवार|shukravaar|Friday
शनिवार|shanivaar|Saturday
रविवार|ravivaar|Sunday
आज|aaj|today
कल|kal|yesterday, tomorrow
समय|samay|time
बजे|baje|o'clock
सुबह|subah|morning`,
      p: `आज कौन सा दिन है?|aaj kaun saa din hai?|What day is it today?
अभी आठ बजे हैं।|abhee aath baje hain|It is eight o'clock now.
कितने बजे?|kitne baje?|At what time?
कल मिलते हैं।|kal milte hain|See you tomorrow.`,
      d: `A|आज कौन सा दिन है?|aaj kaun saa din hai?|What day is it today?
B|आज मंगलवार है।|aaj mangalvaar hai|Today is Tuesday.
A|स्कूल कितने बजे शुरू होता है?|skool kitne baje shuroo hotaa hai?|What time does school start?
B|साढ़े आठ बजे।|saadhe aath baje|At half past eight.
A|ठीक है। कल मिलते हैं।|theek hai. kal milte hain|OK. See you tomorrow.` },
    { t: 'At home', lvl: 'A1',
      tip: '"Mein" means "in", "par" means "on" and "ke neeche" means "under". Hindi puts the place word after the noun: kamre mein (in the room).',
      sound: '"खिड़की" has the flap "ड़". "रसोई" is "ra-so-ee". Say each vowel separately.',
      w: `कमरा|kamraa|room
रसोई|rasoee|kitchen
बैठक|baithak|living room
स्नानघर|snaanghar|bathroom
दरवाज़ा|darvaazaa|door
खिड़की|khidkee|window
मेज़|mez|table
कुर्सी|kursee|chair
बिस्तर|bistar|bed
बग़ीचा|bageechaa|garden
में|mein|in
नीचे|neeche|below, under`,
      p: `यह मेरा कमरा है।|yah meraa kamraa hai|This is my room.
कमरे में एक बिस्तर और एक मेज़ है।|kamre mein ek bistar aur ek mez hai|There is a bed and a table in the room.
बिल्ली कहाँ है?|billee kahaan hai?|Where is the cat?
वह मेज़ के नीचे है।|vah mez ke neeche hai|She is under the table.`,
      d: `A|मेरी चाबी कहाँ है?|meree chaabee kahaan hai?|Where is my key?
B|वह रसोई में है।|vah rasoee mein hai|It is in the kitchen.
A|मेज़ पर?|mez par?|On the table?
B|नहीं, कुर्सी के नीचे।|nahin, kursee ke neeche|No, under the chair.
A|मिल गई! धन्यवाद।|mil gaee! dhanyavaad|Found it! Thank you.` },
    { t: 'Numbers 11 to 100 and money', lvl: 'A2',
      tip: 'Hindi numbers from 11 to 99 are all different words, so practise them in small groups. The rupee is "rupayaa", and many people say "rupaye" for more than one.',
      sound: '"ग्यारह" is "gyaa-rah". "सौ" is "sau", like "sow" (the pig) but shorter.',
      w: `ग्यारह|gyaarah|eleven
बारह|baarah|twelve
पंद्रह|pandrah|fifteen
बीस|bees|twenty
तीस|tees|thirty
चालीस|chaalees|forty
पचास|pachaas|fifty
साठ|saath|sixty
सत्तर|sattar|seventy
अस्सी|assee|eighty
सौ|sau|one hundred
रुपया|rupayaa|rupee`,
      p: `यह बीस रुपये का है।|yah bees rupaye kaa hai|This costs twenty rupees.
यह बहुत महँगा है।|yah bahut mehngaa hai|This is very expensive.
कुछ सस्ता दीजिए।|kuchh sastaa deejiye|Please give me something cheaper.
मैं नक़द दूँगा।|main nakad doongaa|I will pay cash. (boy)`,
      d: `A|भैया, यह किताब कितने की है?|bhaiyaa, yah kitaab kitne kee hai?|Brother, how much is this book?
B|पंद्रह रुपये की।|pandrah rupaye kee|Fifteen rupees.
A|और यह कॉपी?|aur yah kopee?|And this notebook?
B|पच्चीस रुपये की।|pachchees rupaye kee|Twenty-five rupees.
A|मुझे दोनों दीजिए।|mujhe donon deejiye|Please give me both.` },
    { t: 'Shopping', lvl: 'A2',
      tip: 'Use "mujhe … chaahiye" to say what you want. In bazaars, it is polite to say "bhaiyaa" (brother) or "didi" (sister) to the seller.',
      sound: '"दुकान" is "du-kaan". "खरीदना" has the puff-of-air "kh": "kha-ree-dnaa".',
      w: `दुकान|dukaan|shop
बाज़ार|baazaar|market
ख़रीदना|khareedanaa|to buy
बेचना|bechanaa|to sell
महँगा|mehngaa|expensive
सस्ता|sastaa|cheap
नाप|naap|size
थैला|thailaa|bag
जूते|joote|shoes
कमीज़|kameez|shirt
पैंट|paint|trousers
कपड़े|kapde|clothes`,
      p: `मुझे एक नीली कमीज़ चाहिए।|mujhe ek neelee kameez chaahiye|I want a blue shirt.
क्या यह बड़े नाप में है?|kyaa yah bade naap mein hai?|Do you have this in a bigger size?
मैं बस देख रहा हूँ।|main bas dekh rahaa hoon|I am just looking.
कितने का है?|kitne kaa hai?|How much is it?`,
      d: `A|नमस्ते, मैं आपकी क्या मदद करूँ?|namaste, main aapkee kyaa madad karoon?|Hello, how can I help you?
B|मुझे अपनी बेटी के लिए फ़्रॉक चाहिए।|mujhe apnee betee ke liye frok chaahiye|I want a frock for my daughter.
A|कौन सा नाप?|kaun saa naap?|Which size?
B|आठ साल का।|aath saal kaa|For eight years.
A|यह गुलाबी फ़्रॉक देखिए। बहुत सुंदर है।|yah gulaabee frok dekhiye. bahut sundar hai|Look at this pink frock. It is very pretty.` },
    { t: 'Fruit and vegetables', lvl: 'A2',
      tip: 'Weights in Indian markets are in kilos and grams: "ek kilo" (one kilo), "aadhaa kilo" (half a kilo), "paav bhar" (a quarter kilo).',
      sound: '"आलू" is "aa-loo". "प्याज़" has a "z" sound from the dot under ज. "भिंडी" begins with the breathy "bh".',
      w: `सेब|seb|apple
केला|kelaa|banana
संतरा|santaraa|orange
आम|aam|mango
अंगूर|angoor|grapes
टमाटर|tamaatar|tomato
आलू|aaloo|potato
प्याज़|pyaaz|onion
गाजर|gaajar|carrot
पत्तागोभी|pattaagobhee|cabbage
भिंडी|bhindee|okra
किलो|kilo|kilo`,
      p: `एक किलो टमाटर दीजिए।|ek kilo tamaatar deejiye|Please give me a kilo of tomatoes.
ये सेब ताज़े हैं।|ye seb taaze hain|These apples are fresh.
मुझे आम बहुत पसंद हैं।|mujhe aam bahut pasand hain|I like mangoes a lot.
बस, इतना ही।|bas, itnaa hee|That is all.`,
      d: `A|आइए बहन जी, क्या चाहिए?|aaie behen jee, kyaa chaahiye?|Come, madam, what would you like?
B|दो किलो सेब और एक किलो गाजर।|do kilo seb aur ek kilo gaajar|Two kilos of apples and a kilo of carrots.
A|और कुछ?|aur kuchh?|Anything else?
B|नहीं, बस इतना ही। कितने हुए?|nahin, bas itnaa hee. kitne hue?|No, that is all. How much is it?
A|तीन सौ रुपये।|teen sau rupaye|Three hundred rupees.` },
    { t: 'Body and health', lvl: 'A2',
      tip: 'To say something hurts, say "mere … mein dard hai" (there is pain in my …). "Dard" means pain.',
      sound: '"पीठ" ends with the curled-tongue "th". "पेट" is "pet" with a hard "t" made with the tongue curled back.',
      w: `सिर|sir|head
हाथ|haath|hand, arm
पैर|pair|foot, leg
पेट|pet|stomach
पीठ|peeth|back
आँख|aankh|eye
मुँह|munh|mouth
नाक|naak|nose
कान|kaan|ear
दाँत|daant|tooth
डॉक्टर|doktar|doctor
बीमार|beemaar|sick`,
      p: `मेरे सिर में दर्द है।|mere sir mein dard hai|I have a headache.
मैं बीमार हूँ।|main beemaar hoon|I am sick.
मुझे बुखार है।|mujhe bukhaar hai|I have a fever.
मुझे डॉक्टर के पास जाना है।|mujhe doktar ke paas jaanaa hai|I must go to the doctor.`,
      d: `A|क्या हुआ? तुम ठीक नहीं लग रहे।|kyaa huaa? tum theek nahin lag rahe|What happened? You do not look well.
B|कल से मेरे पेट में दर्द है।|kal se mere pet mein dard hai|I have had stomach pain since yesterday.
A|क्या तुम्हें बुखार है?|kyaa tumhen bukhaar hai?|Do you have a fever?
B|नहीं, पर मैं थका हुआ हूँ।|nahin, par main thakaa huaa hoon|No, but I am tired.
A|आराम करो और पानी पियो।|aaraam karo aur paanee piyo|Rest and drink water.` },
    { t: 'School and work', lvl: 'A2',
      tip: 'Say "main … mein padhtaa hoon" (I study in …) for school. Jobs use "hain" for respect: "meree maa doktar hain" (my mother is a doctor).',
      sound: '"पढ़ना" has the flap "ढ़". It sounds like "padh-naa", with a quick tap in the middle.',
      w: `स्कूल|skool|school
कक्षा|kakshaa|class
शिक्षक|shikshak|teacher
विद्यार्थी|vidyaarthee|student
किताब|kitaab|book
कॉपी|kopee|notebook
कलम|kalam|pen
काम|kaam|work
दफ़्तर|daftar|office
इंजीनियर|injeeniyar|engineer
पढ़ना|padhnaa|to study, to read
काम करना|kaam karnaa|to work`,
      p: `मैं पाँचवीं कक्षा में पढ़ता हूँ।|main paanchaveen kakshaa mein padhtaa hoon|I study in the fifth class.
मेरी माँ डॉक्टर हैं।|meree maa doktar hain|My mother is a doctor.
मेरे पिता दफ़्तर में काम करते हैं।|mere pitaa daftar mein kaam karte hain|My father works in an office.
मुझे हिंदी सीखना अच्छा लगता है।|mujhe hindee seekhnaa achchhaa lagtaa hai|I enjoy learning Hindi.`,
      d: `A|क्या तुम्हें स्कूल अच्छा लगता है?|kyaa tumhen skool achchhaa lagtaa hai?|Do you like school?
B|हाँ, मुझे गणित और खेल पसंद हैं।|haan, mujhe ganit aur khel pasand hain|Yes, I like maths and sport.
A|तुम्हारे पिता क्या करते हैं?|tumhaare pitaa kyaa karte hain?|What does your father do?
B|वे इंजीनियर हैं।|ve injeeniyar hain|He is an engineer.
A|यह दिलचस्प है।|yah dilchasp hai|That is interesting.` },
    { t: 'Weather and seasons', lvl: 'A2',
      tip: 'India has three main seasons: गर्मी (summer), बरसात (monsoon) and सर्दी (winter). Say "mausam" for weather: "aaj mausam achchhaa hai".',
      sound: '"बारिश" is "baa-rish". "बर्फ़" has an "f" sound. "हवा" is "ha-vaa".',
      w: `मौसम|mausam|weather
धूप|dhoop|sunshine
बारिश|baarish|rain
बर्फ़|barf|snow, ice
हवा|havaa|wind, air
बादल|baadal|cloud
गरम|garam|hot
ठंडा|thandaa|cold
गर्मी|garmee|summer, heat
सर्दी|sardee|winter, cold
बरसात|barsaat|monsoon
वसंत|vasant|spring`,
      p: `आज मौसम कैसा है?|aaj mausam kaisaa hai?|What is the weather like today?
आज बहुत गरमी है।|aaj bahut garmee hai|It is very hot today.
बारिश हो रही है।|baarish ho rahee hai|It is raining.
मुझे सर्दी का मौसम पसंद है।|mujhe sardee kaa mausam pasand hai|I like the winter season.`,
      d: `A|बेंगलुरु में मौसम कैसा रहता है?|bengaluru mein mausam kaisaa rehtaa hai?|What is the weather like in Bengaluru?
B|यहाँ मौसम अच्छा रहता है, पर बरसात में बारिश होती है।|yahaan mausam achchhaa rehtaa hai, par barsaat mein baarish hotee hai|The weather here is nice, but it rains in the monsoon.
A|और दिल्ली में?|aur dillee mein?|And in Delhi?
B|वहाँ सर्दी में बहुत ठंड पड़ती है।|vahaan sardee mein bahut thand padtee hai|There it gets very cold in winter.
A|मुझे वसंत सबसे अच्छा लगता है।|mujhe vasant sabse achchhaa lagtaa hai|I like spring the best.` },
    { t: 'Travel and transport', lvl: 'A2',
      tip: 'Use "se" for the vehicle: "relgaadee se" (by train), "bas se" (by bus). The train is also called "train" in daily speech.',
      sound: '"हवाई जहाज़" is "ha-vaa-ee ja-haaz". The last "z" is a buzzing sound from the dot under ज.',
      w: `रेलगाड़ी|relgaadee|train
बस|bas|bus
कार|kaar|car
साइकिल|saaikil|bicycle
हवाई जहाज़|havaaee jahaaz|aeroplane
नाव|naav|boat
टिकट|tikat|ticket
स्टेशन|steshan|station
हवाई अड्डा|havaaee addaa|airport
यात्रा|yaatraa|journey
जाना|jaanaa|to go
पहुँचना|pahunchnaa|to arrive`,
      p: `मैं रेलगाड़ी से जाता हूँ।|main relgaadee se jaataa hoon|I go by train.
दिल्ली का एक टिकट दीजिए।|dillee kaa ek tikat deejiye|Please give me one ticket to Delhi.
गाड़ी नौ बजे छूटती है।|gaadee nau baje chhootee hai|The train leaves at nine o'clock.
स्टेशन कहाँ है?|steshan kahaan hai?|Where is the station?`,
      d: `A|दिल्ली के लिए दो टिकट दीजिए।|dillee ke liye do tikat deejiye|Two tickets for Delhi, please.
B|यह लीजिए। आठ सौ रुपये।|yah leejiye. aath sau rupaye|Here you are. Eight hundred rupees.
A|गाड़ी किस प्लेटफ़ॉर्म से छूटेगी?|gaadee kis pletform se chhootegee?|From which platform will the train leave?
B|प्लेटफ़ॉर्म नंबर तीन से।|pletform nambar teen se|From platform number three.
A|धन्यवाद!|dhanyavaad|Thank you!` },
    { t: 'Directions and town', lvl: 'A2',
      tip: 'Use "maaf keejiye" to start a question to a stranger. "Seedhaa" is straight, "baayen" is left, "daayen" is right.',
      sound: '"दाएँ" and "बाएँ" end with a nasal sound. Let some air come through your nose at the end.',
      w: `शहर|shehar|city
सड़क|sadak|road
बाएँ|baayen|left
दाएँ|daayen|right
सीधा|seedhaa|straight
पास|paas|near
दूर|door|far
बैंक|baink|bank
दवाख़ाना|davaakhaanaa|pharmacy
अस्पताल|aspataal|hospital
पार्क|paark|park
रेस्तराँ|restaraan|restaurant`,
      p: `माफ़ कीजिए, अस्पताल कहाँ है?|maaf keejiye, aspataal kahaan hai?|Excuse me, where is the hospital?
बाएँ मुड़िए।|baayen mudie|Turn left.
सीधे जाइए।|seedhe jaaie|Go straight.
यह यहाँ से पास है।|yah yahaan se paas hai|It is close to here.`,
      d: `A|माफ़ कीजिए, दवाख़ाना कहाँ है?|maaf keejiye, davaakhaanaa kahaan hai?|Excuse me, where is the pharmacy?
B|सीधे जाइए, फिर दाएँ मुड़िए।|seedhe jaaie, phir daayen mudie|Go straight, then turn right.
A|क्या यह दूर है?|kyaa yah door hai?|Is it far?
B|नहीं, पाँच मिनट का रास्ता है।|nahin, paanch minat kaa raastaa hai|No, it is a five-minute walk.
A|बहुत धन्यवाद!|bahut dhanyavaad|Thank you very much!` },
    { t: 'Daily actions', lvl: 'A2',
      tip: 'Hindi verbs have a base form ending in -naa: bolnaa (to speak). For the present, use the stem + taa/tee + hoon/hai: main boltaa hoon.',
      sound: 'In "लिखना" the "kh" has a puff of air. Practise "li-kh-naa" with a small breath after the "k".',
      w: `बोलना|bolnaa|to speak
खाना|khaanaa|to eat
पीना|peenaa|to drink
सोना|sonaa|to sleep
खेलना|khelnaa|to play
पढ़ना|padhnaa|to read, to study
लिखना|likhnaa|to write
सुनना|sunnaa|to listen
देखना|dekhnaa|to see, to watch
जाना|jaanaa|to go
आना|aanaa|to come
करना|karnaa|to do`,
      p: `मैं सुबह सात बजे उठता हूँ।|main subah saat baje uthtaa hoon|I get up at seven in the morning.
मैं पैदल स्कूल जाता हूँ।|main paidal skool jaataa hoon|I walk to school.
हम फ़ुटबॉल खेलते हैं।|ham futbol khelte hain|We play football.
वह किताब पढ़ रहा है।|vah kitaab padh rahaa hai|He is reading a book.`,
      d: `A|तुम शाम को क्या करते हो?|tum shaam ko kyaa karte ho?|What do you do in the evening?
B|मैं पहले होमवर्क करता हूँ, फिर खेलता हूँ।|main pehle homvark kartaa hoon, phir kheltaa hoon|First I do homework, then I play.
A|क्या तुम टीवी देखते हो?|kyaa tum teevee dekhte ho?|Do you watch TV?
B|थोड़ा, पर मुझे पढ़ना ज़्यादा पसंद है।|thodaa, par mujhe padhnaa zyaadaa pasand hai|A little, but I prefer reading.
A|मुझे भी।|mujhe bhee|Me too.` },
    { t: 'Asking questions', lvl: 'A2',
      tip: 'In Hindi, add "kyaa" at the start to turn a sentence into a yes or no question: "Kyaa tum aaoge?" Question words usually go before the verb.',
      sound: '"क्यों" is "kyon" with a nasal ending. "कहाँ" is "ka-haan", with a nasal long "aa".',
      w: `कौन|kaun|who
क्या|kyaa|what
कहाँ|kahaan|where
कब|kab|when
क्यों|kyon|why
कैसे|kaise|how
कितना|kitnaa|how much
कौन सा|kaun saa|which
क्योंकि|kyonki|because
शायद|shaayad|maybe
सच|sach|truth, really
कहाँ से|kahaan se|from where`,
      p: `यह क्या है?|yah kyaa hai?|What is this?
तुम कहाँ रहते हो?|tum kahaan rehte ho?|Where do you live?
तुम क्यों रो रहे हो?|tum kyon ro rahe ho?|Why are you crying?
क्या तुम मेरे साथ आओगे?|kyaa tum mere saath aaoge?|Will you come with me?`,
      d: `A|तुम कल कहाँ जा रहे हो?|tum kal kahaan jaa rahe ho?|Where are you going tomorrow?
B|मैं अपनी बहन के साथ पार्क जा रहा हूँ।|main apnee behen ke saath paark jaa rahaa hoon|I am going to the park with my sister.
A|पार्क क्यों?|paark kyon?|Why the park?
B|क्योंकि कल मेरा जन्मदिन है।|kyonki kal meraa janmadin hai|Because tomorrow is my birthday.
A|जन्मदिन मुबारक हो!|janmadin mubaarak ho|Happy birthday!` },
    { t: 'What I did', lvl: 'B1',
      tip: 'For the past, the verb often ends in -aa, -ee or -e to match the thing done: "maine kelaa khaayaa" (I ate a banana) but "maine rotee khaayee" (I ate a roti).',
      sound: 'The word "ने" (ne) is a small marker said quickly, like "ne" in "never" without the "v". "मैंने" is "main-ne".',
      w: `कल|kal|yesterday
पिछले हफ़्ते|pichhle hafte|last week
मैंने खाया|mainne khaayaa|I ate
मैंने खेला|mainne khelaa|I played
मैंने देखा|mainne dekhaa|I saw
मैंने किया|mainne kiyaa|I did
मैं गया|main gayaa|I went (boy)
मैं गई|main gaee|I went (girl)
मैं रुका|main rukaa|I stayed (boy)
मैंने ख़रीदा|mainne khareedaa|I bought
मैं सोया|main soyaa|I slept (boy)
फिर|phir|then`,
      p: `कल मैं बाज़ार गया।|kal main baazaar gayaa|Yesterday I went to the market.
मैंने एक फ़िल्म देखी।|mainne ek film dekhee|I watched a film.
तुमने क्या किया?|tumne kyaa kiyaa?|What did you do?
हमने अच्छा खाना खाया।|hamne achchhaa khaanaa khaayaa|We ate good food.`,
      d: `A|तुमने इस हफ़्ते के आख़िर में क्या किया?|tumne is hafte ke aakhir mein kyaa kiyaa?|What did you do at the weekend?
B|शनिवार को मैं नानी के घर गया।|shanivaar ko main naanee ke ghar gayaa|On Saturday I went to my grandmother's house.
A|तुमने क्या खाया?|tumne kyaa khaayaa?|What did you eat?
B|दाल, चावल और सब्ज़ी।|daal, chaaval aur sabzee|Dal, rice and vegetables.
A|सुनकर बहुत अच्छा लगा।|sunkar bahut achchhaa lagaa|That sounds lovely.` },
    { t: 'Plans for the future', lvl: 'B1',
      tip: 'The future adds -oongaa/-oongee (I), -oge (you), -egaa (he or she) and -enge (we). Boys say jaaoongaa, girls say jaaoongee.',
      sound: '"जाऊँगा" is "jaa-oon-gaa". Let the "oon" be nasal. "योजना" is "yo-jan-aa".',
      w: `जल्दी|jaldee|soon, quickly
अगले हफ़्ते|agle hafte|next week
मैं जाऊँगा|main jaaoongaa|I will go (boy)
मैं जाऊँगी|main jaaoongee|I will go (girl)
तुम जाओगे|tum jaaoge|you will go
वह जाएगा|vah jaayegaa|he will go
हम जाएँगे|ham jaayenge|we will go
चाहना|chaahnaa|to want
सकना|saknaa|to be able to
योजना|yojnaa|plan
भविष्य|bhavishya|future
मुझे आशा है|mujhe aashaa hai|I hope`,
      p: `कल मैं अपने दोस्त से मिलूँगा।|kal main apne dost se miloongaa|Tomorrow I will meet my friend.
हम गर्मियों में घूमने जाएँगे।|ham garmiyon mein ghoomne jaayenge|We will go travelling in the summer.
मैं डॉक्टर बनना चाहता हूँ।|main doktar bannaa chaahtaa hoon|I want to become a doctor.
मुझे आशा है कि मौसम अच्छा होगा।|mujhe aashaa hai ki mausam achchhaa hogaa|I hope the weather will be nice.`,
      d: `A|तुम गर्मी की छुट्टियों में क्या करोगे?|tum garmee kee chhuttiyon mein kyaa karoge?|What will you do in the summer holidays?
B|हम दिल्ली जाएँगे।|ham dillee jaayenge|We will go to Delhi.
A|क्या तुम लाल क़िला देखोगे?|kyaa tum laal qilaa dekhoge?|Will you see the Red Fort?
B|हाँ, और ताज महल भी जाएँगे।|haan, aur taaj mahal bhee jaayenge|Yes, and we will visit the Taj Mahal too.
A|कितना मज़ा आएगा!|kitnaa mazaa aayegaa|How much fun it will be!` },
    { t: 'Feelings and opinions', lvl: 'B1',
      tip: 'To say how you feel, use "main … hoon": main khush hoon. To give an opinion, begin with "mujhe lagtaa hai" (it seems to me).',
      sound: '"ख़ुश" starts with a rough "kh" from the back of the throat, like the "ch" in Scottish "loch".',
      w: `ख़ुश|khush|happy
उदास|udaas|sad
ग़ुस्सा|gussaa|angry
थका|thakaa|tired
चिंतित|chintit|worried
उत्साहित|utsaahit|excited
मुझे लगता है|mujhe lagtaa hai|I think, it seems to me
मेरे विचार से|mere vichaar se|in my opinion
सहमत|sahmat|agree
असहमत|asahmat|disagree
ठीक है|theek hai|OK, all right
बिलकुल|bilkul|exactly, absolutely`,
      p: `मैं आज बहुत ख़ुश हूँ।|main aaj bahut khush hoon|I am very happy today.
मेरे विचार से यह अच्छा विचार है।|mere vichaar se yah achchhaa vichaar hai|In my opinion this is a good idea.
मैं सहमत नहीं हूँ।|main sahmat nahin hoon|I do not agree.
तुम कैसा महसूस कर रहे हो?|tum kaisaa mehsoos kar rahe ho?|How are you feeling?`,
      d: `A|आज तुम कैसा महसूस कर रहे हो?|aaj tum kaisaa mehsoos kar rahe ho?|How are you feeling today?
B|मैं परीक्षा के बारे में थोड़ा चिंतित हूँ।|main pareeksha ke baare mein thodaa chintit hoon|I am a little worried about the exam.
A|तुमने तो अच्छी तैयारी की है, है ना?|tumne to achchhee taiyaaree kee hai, hai naa?|You have prepared well, have you not?
B|हाँ, मुझे लगता है सब ठीक होगा।|haan, mujhe lagtaa hai sab theek hogaa|Yes, I think all will be fine.
A|मुझे पूरा भरोसा है कि तुम सफल होगे।|mujhe pooraa bharosaa hai ki tum safal hoge|I am quite sure you will succeed.` },
    { t: 'Restaurant and hotel', lvl: 'B1',
      tip: 'In a restaurant say "bhaiyaa" or "sir" to call the waiter. "Thaalee" is a plate of many dishes. Say "bil laaiye" to ask for the bill.',
      sound: '"आरक्षण" is "aa-rak-shan". The "क्ष" is "ksh". "शाकाहारी" is "shaa-kaa-haa-ree".',
      w: `आरक्षण|aarakshan|reservation
मेज़|mez|table
मेनू|menoo|menu
मुख्य भोजन|mukhya bhojan|main course
मिठाई|mithaaee|dessert, sweets
बिल|bil|bill
कमरा|kamraa|room
चाबी|chaabee|key
नाश्ता|naashtaa|breakfast
शाकाहारी|shaakaahaaree|vegetarian
एलर्जी|elarjee|allergy
थाली|thaalee|plate, a meal on a plate`,
      p: `चार लोगों के लिए एक मेज़ चाहिए।|chaar logon ke liye ek mez chaahiye|I need a table for four.
मैं शाकाहारी हूँ।|main shaakaahaaree hoon|I am vegetarian.
कृपया बिल लाइए।|kripayaa bil laaie|Please bring the bill.
मैंने एक कमरा बुक किया है।|mainne ek kamraa buk kiyaa hai|I have booked a room.`,
      d: `A|नमस्ते। क्या आपने आरक्षण किया है?|namaste. kyaa aapne aarakshan kiyaa hai?|Hello. Have you made a reservation?
B|हाँ, शर्मा के नाम से, चार लोगों के लिए।|haan, sharmaa ke naam se, chaar logon ke liye|Yes, in the name of Sharma, for four people.
A|इधर आइए। यह मेनू है।|idhar aaie. yah menoo hai|Come this way. Here is the menu.
B|हम शाकाहारी हैं। आप क्या सुझाव देंगे?|ham shaakaahaaree hain. aap kyaa sujhaav denge?|We are vegetarian. What do you suggest?
A|आप दाल मखनी और पनीर की सब्ज़ी लीजिए।|aap daal makhanee aur paneer kee sabzee leejiye|Please try the dal makhani and the paneer dish.` },
    { t: 'Festivals and culture', lvl: 'B1',
      tip: 'Say "shubhakaamanaayen" (good wishes) after a festival name: "Deevaalee kee shubhakaamanaayen!". For birthdays say "janmadin mubaarak ho".',
      sound: '"त्योहार" is "tyo-haar". Say "tyo" as one quick sound. "दीवाली" is "dee-vaa-lee".',
      w: `त्योहार|tyohaar|festival
दीवाली|deevaalee|Diwali
होली|holee|Holi
ईद|eed|Eid
क्रिसमस|krismas|Christmas
जन्मदिन|janmadin|birthday
उपहार|upahaar|gift
संगीत|sangeet|music
नृत्य|nritya|dance
पटाख़े|pataakhe|firecrackers
मनाना|manaanaa|to celebrate
परंपरा|parampara|tradition`,
      p: `दीवाली की शुभकामनाएँ!|deevaalee kee shubhakaamanaayen|Happy Diwali!
जन्मदिन मुबारक हो!|janmadin mubaarak ho|Happy birthday!
हम परिवार के साथ दीवाली मनाते हैं।|ham parivaar ke saath deevaalee manaate hain|We celebrate Diwali with family.
यह एक सुंदर परंपरा है।|yah ek sundar parampara hai|This is a beautiful tradition.`,
      d: `A|आप अक्टूबर में कौन सा त्योहार मनाते हैं?|aap aktoobar mein kaun saa tyohaar manaate hain?|Which festival do you celebrate in October?
B|हम दीवाली मनाते हैं, रोशनी का त्योहार।|ham deevaalee manaate hain, roshnee kaa tyohaar|We celebrate Diwali, the festival of lights.
A|आप क्या-क्या करते हैं?|aap kyaa-kyaa karte hain?|What do you do?
B|हम दीये जलाते हैं और मिठाई खाते हैं।|ham deeye jalaate hain aur mithaaee khaate hain|We light lamps and eat sweets.
A|कितना सुंदर!|kitnaa sundar|How beautiful!` },
    { t: 'Telling my story', lvl: 'B1',
      tip: 'Join ideas with "aur" (and), "lekin" (but), "isliye" (so) and "kyonki" (because). They make your sentences flow and sound natural.',
      sound: 'In normal speech, Hindi runs words together, so listen to the whole sentence, not word by word. Practise by repeating after the audio.',
      w: `सबसे पहले|sabse pehle|first of all
फिर|phir|then
उसके बाद|uske baad|after that
आख़िर में|aakhir mein|finally
लेकिन|lekin|but
इसलिए|isliye|so, therefore
के दौरान|ke dauraan|during
जब से|jab se|since
हमेशा|hamesha|always
अक्सर|aksar|often
कभी-कभी|kabhee-kabhee|sometimes
शायद|shaayad|maybe`,
      p: `मैं आपको अपनी कहानी सुनाता हूँ।|main aapko apnee kahaanee sunaataa hoon|I will tell you my story.
सबसे पहले मैंने बेंगलुरु में पढ़ाई की।|sabse pehle mainne bengaluru mein padhaaee kee|First of all, I studied in Bengaluru.
दो साल से मैं हिंदी सीख रहा हूँ।|do saal se main hindee seekh rahaa hoon|I have been learning Hindi for two years.
मेरा सपना दुनिया घूमना है।|meraa sapnaa duniyaa ghoomnaa hai|My dream is to travel the world.`,
      d: `A|तुम कब से हिंदी सीख रहे हो?|tum kab se hindee seekh rahe ho?|Since when have you been learning Hindi?
B|दो साल से। मैं रोज़ सुनता और दोहराता हूँ।|do saal se. main roz suntaa aur dohraataa hoon|For two years. I listen and repeat every day.
A|तुम्हारा लक्ष्य क्या है?|tumhaaraa lakshya kyaa hai?|What is your goal?
B|मैं अपने दोस्तों से हिंदी में बात करना चाहता हूँ।|main apne doston se hindee mein baat karnaa chaahtaa hoon|I want to talk to my friends in Hindi.
A|शाबाश! तुम बहुत अच्छा बोलते हो।|shaabaash! tum bahut achchhaa bolte ho|Well done! You speak very well.` },
  ],
};
