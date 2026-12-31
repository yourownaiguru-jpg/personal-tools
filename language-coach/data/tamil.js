// Tamil: 26 units. Lines are  Tamil | how to say it in English letters | English.  Dialogue lines start with the speaker (A or B).
// The English-letter guide uses aa = long a, ee = long i, oo = long u, and zh for the special Tamil sound ழ.
export default {
  id: 'tamil',
  units: [
    { t: 'Hello and goodbye', lvl: 'A1',
      tip: 'Vanakkam works for hello and goodbye at any time of the day. Use "neengal" for elders and strangers, and "nee" for friends and children.',
      sound: 'Tamil has no breathy sounds like Hindi. The letter க is said "k" at the start of a word and "g" in the middle: "vanakkam" has a hard "kk".',
      w: `வணக்கம்|vanakkam|hello, goodbye (respectful)
காலை வணக்கம்|kaalai vanakkam|good morning
மாலை வணக்கம்|maalai vanakkam|good evening
இனிய இரவு|iniya iravu|good night
நன்றி|nandri|thank you
தயவு செய்து|thayavu seidhu|please
மன்னிக்கவும்|mannikkavum|excuse me, sorry
ஆம்|aam|yes
இல்லை|illai|no
சரி|sari|OK, all right
மீண்டும் சந்திப்போம்|meendum sandhippom|see you again
போய் வருகிறேன்|poy varugiren|goodbye (I go and come back)`,
      p: `நீங்கள் எப்படி இருக்கிறீர்கள்?|neengal eppadi irukkireergal?|How are you? (polite)
நான் நலமாக இருக்கிறேன்.|naan nalamaaga irukkiren|I am fine.
நீங்கள்?|neengal?|And you?
வரவேற்கிறேன்.|varavetkiren|Welcome.`,
      d: `A|வணக்கம்!|vanakkam|Hello!
B|வணக்கம்! நீங்கள் எப்படி இருக்கிறீர்கள்?|vanakkam! neengal eppadi irukkireergal?|Hello! How are you?
A|நான் நலமாக இருக்கிறேன். நீங்கள்?|naan nalamaaga irukkiren. neengal?|I am fine. And you?
B|நானும் நலம், நன்றி.|naanum nalam, nandri|I am well too, thank you.
A|மீண்டும் சந்திப்போம்.|meendum sandhippom|See you again.` },
    { t: 'Letters and sounds', lvl: 'A1',
      tip: 'Tamil has 12 vowels and 18 main consonants. Each consonant carries an "a" sound unless a small vowel mark changes it. Tamil is written from left to right.',
      sound: 'Tamil has long and short vowels, and the difference changes the meaning. The special letter ழ (zh) is said with the tongue curled back, between "r" and "l".',
      w: `அ|a|a short "a", like "about"
ஆ|aa|a long "aa", like "father"
இ|i|a short "i", like "sit"
ஈ|ee|a long "ee", like "feet"
உ|u|a short "u", like "put"
ஊ|oo|a long "oo", like "moon"
எ|e|a short "e", like "bed"
ஏ|ae|a long "ay", like "say"
ஐ|ai|"ai", like "eye"
ஒ|o|a short "o", like "got"
ஓ|oh|a long "oh", like "go"
ஔ|au|"ow", like "cow"`,
      p: `அம்மா|ammaa|mother
அப்பா|appaa|father
மரம்|maram|tree
பூ|poo|flower`,
      d: `A|இது என்ன?|idhu enna?|What is this?
B|இது மரம்.|idhu maram|This is a tree.
A|அது என்ன?|adhu enna?|What is that?
B|அது பூ.|adhu poo|That is a flower.
A|மிக நன்று!|miga nandru|Very good!` },
    { t: 'About me', lvl: 'A1',
      tip: 'Tamil sentences put the verb at the end: "Naan Bengaloorril vasikkiren" (I Bengaluru-in live). The verb ending changes with the person: -ren for "I".',
      sound: 'The letters ந, ன and ண are three different "n" sounds. In everyday speech they sound alike, so do not worry about the difference yet.',
      w: `நான்|naan|I
நீ|nee|you (friend)
நீங்கள்|neengal|you (respectful)
அவன்|avan|he
அவள்|aval|she
நாங்கள்|naangal|we (not including you)
அவர்கள்|avargal|they
என் பெயர்|en peyar|my name
நான் வசிக்கிறேன்|naan vasikkiren|I live
இருந்து|irundhu|from
வயது|vayadhu|age
இந்தியா|indhiyaa|India`,
      p: `உங்கள் பெயர் என்ன?|ungal peyar enna?|What is your name?
என் பெயர் ராகுல்.|en peyar raahul|My name is Rahul.
நான் பெங்களூரில் வசிக்கிறேன்.|naan bengaloorril vasikkiren|I live in Bengaluru.
எனக்கு பத்து வயது.|enakku pathu vayadhu|I am ten years old.`,
      d: `A|வணக்கம்! உங்கள் பெயர் என்ன?|vanakkam! ungal peyar enna?|Hello! What is your name?
B|என் பெயர் மீனா. உங்கள் பெயர்?|en peyar meenaa. ungal peyar?|My name is Meena. And yours?
A|என் பெயர் ராகுல். நான் இந்தியாவிலிருந்து வருகிறேன்.|en peyar raahul. naan indhiyaavilirundhu varugiren|My name is Rahul. I come from India.
B|நீங்கள் எங்கே வசிக்கிறீர்கள்?|neengal engae vasikkireergal?|Where do you live?
A|நான் பெங்களூரில் வசிக்கிறேன்.|naan bengaloorril vasikkiren|I live in Bengaluru.` },
    { t: 'Numbers 1 to 10', lvl: 'A1',
      tip: 'Say the number before the thing: "irandu paeru" (two people). Use "eththanai" to ask how many, and "evvalavu" to ask how much.',
      sound: 'In "ஒன்று" the last sound is a soft "dru". "ஏழு" ends with the special ழ (zh): "ae-zhu".',
      w: `ஒன்று|ondru|one
இரண்டு|irandu|two
மூன்று|moondru|three
நான்கு|naangu|four
ஐந்து|aindhu|five
ஆறு|aaru|six
ஏழு|aezhu|seven
எட்டு|ettu|eight
ஒன்பது|onbadhu|nine
பத்து|pathu|ten
பூஜ்யம்|poojyam|zero
எத்தனை|eththanai|how many`,
      p: `இது எவ்வளவு?|idhu evvalavu?|How much is this?
எனக்கு இரண்டு சகோதரர்கள் இருக்கிறார்கள்.|enakku irandu sagodharargal irukkiraargal|I have two brothers.
மூன்று பூனைகள் இருக்கின்றன.|moondru poonaigal irukkindrana|There are three cats.
பத்து வரை எண்ணுங்கள்.|pathu varai ennungal|Count up to ten.`,
      d: `A|உனக்கு உடன்பிறந்தவர்கள் இருக்கிறார்களா?|unakku udanpirandhavargal irukkiraargalaa?|Do you have brothers or sisters?
B|ஆம், எனக்கு இரண்டு அண்ணன்களும் ஒரு தங்கையும் இருக்கிறார்கள்.|aam, enakku irandu annangalum oru thangaiyum irukkiraargal|Yes, I have two elder brothers and a younger sister.
A|அவர்களுக்கு எத்தனை வயது?|avargalukku eththanai vayadhu?|How old are they?
B|ஐந்து, எட்டு, பத்து.|aindhu, ettu, pathu|Five, eight and ten.
A|அருமை!|arumai|Wonderful!` },
    { t: 'Family', lvl: 'A1',
      tip: 'Tamil has different words for elder and younger siblings: அண்ணன் (elder brother), தம்பி (younger brother), அக்கா (elder sister), தங்கை (younger sister).',
      sound: 'The double letter in "அக்கா" and "அம்மா" is held a little longer. Say "ak-kaa" and "am-maa" with a short pause in the middle.',
      w: `குடும்பம்|kudumbam|family
அப்பா|appaa|father
அம்மா|ammaa|mother
அண்ணன்|annan|elder brother
தம்பி|thambi|younger brother
அக்கா|akkaa|elder sister
தங்கை|thangai|younger sister
தாத்தா|thaathaa|grandfather
பாட்டி|paatti|grandmother
மாமா|maamaa|mother's brother, uncle
அத்தை|aththai|father's sister, aunt
மகன்|magan|son`,
      p: `இது என் குடும்பம்.|idhu en kudumbam|This is my family.
என் அம்மா பெயர் சீதா.|en ammaa peyar seethaa|My mother's name is Seetha.
எனக்கு ஒரு தம்பி இருக்கிறான்.|enakku oru thambi irukkiraan|I have a younger brother.
என் தாத்தா பாட்டி மைசூரில் வசிக்கிறார்கள்.|en thaathaa paatti maisoorril vasikkiraargal|My grandparents live in Mysore.`,
      d: `A|இது உன் குடும்பமா?|idhu un kudumbamaa?|Is this your family?
B|ஆம். இவர்கள் என் அப்பா, அம்மா.|aam. ivargal en appaa, ammaa|Yes. These are my father and mother.
A|இந்தச் சிறிய பெண் யார்?|indhach siriya pen yaar?|Who is this little girl?
B|அவள் என் தங்கை. அவளுக்கு ஆறு வயது.|aval en thangai. avalukku aaru vayadhu|She is my younger sister. She is six.
A|அவள் மிகவும் அழகாக இருக்கிறாள்!|aval migavum azhagaaga irukkiraal|She is very pretty!` },
    { t: 'Food and drink', lvl: 'A1',
      tip: 'To ask for something, say "enakku … vendum" (to me … is needed). Many Tamil meals are served on a banana leaf, and it is polite to say "saappidungal" (please eat).',
      sound: 'In "தண்ணீர்" the "nn" is held long. "சாப்பாடு" is said "saap-paa-du", where the "p" is doubled.',
      w: `தண்ணீர்|thanneer|water
பால்|paal|milk
தேநீர்|thaeneer|tea
காபி|kaapi|coffee
இட்லி|idli|idli
தோசை|dhosai|dosa
சாதம்|saadham|rice
சாம்பார்|saambaar|sambar
தயிர்|thayir|curd
முட்டை|muttai|egg
இனிப்பு|inippu|sweet
சாப்பாடு|saappaadu|food, meal`,
      p: `எனக்கு தண்ணீர் வேண்டும்.|enakku thanneer vendum|I need water.
எனக்கு பசிக்கிறது.|enakku pasikkiradhu|I am hungry.
எனக்கு தாகமாக இருக்கிறது.|enakku thaagamaaga irukkiradhu|I am thirsty.
சாப்பாடு மிகவும் சுவையாக இருக்கிறது.|saappaadu migavum suvaiyaaga irukkiradhu|The food is very tasty.`,
      d: `A|நீங்கள் என்ன சாப்பிடுகிறீர்கள்?|neengal enna saappidugireergal?|What will you have?
B|எனக்கு ஒரு தேநீர் வேண்டும்.|enakku oru thaeneer vendum|I would like a tea.
A|சாப்பிட என்ன வேண்டும்?|saappida enna vendum?|And what would you like to eat?
B|இரண்டு தோசையும் சாம்பாரும்.|irandu dhosaiyum saambaarum|Two dosas and sambar.
A|சரி. இதோ.|sari. idho|Certainly. Here you are.` },
    { t: 'Colours', lvl: 'A1',
      tip: 'Tamil colour words are nouns, so they often take the ending -aana: நீலமான பை (a blue bag). In casual talk you can just say "neelam pai".',
      sound: '"பச்சை" has a doubled "ch": "pach-chai". "மஞ்சள்" has a nasal "nj" in the middle: "man-jal".',
      w: `சிவப்பு|sivappu|red
நீலம்|neelam|blue
பச்சை|pachchai|green
மஞ்சள்|manjal|yellow
கருப்பு|karuppu|black
வெள்ளை|vellai|white
ஆரஞ்சு|aaranju|orange
இளஞ்சிவப்பு|ilanjivappu|pink
ஊதா|oodhaa|purple
பழுப்பு|pazhuppu|brown
சாம்பல்|saambal|grey
நிறம்|niram|colour`,
      p: `உனக்கு பிடித்த நிறம் எது?|unakku pidiththa niram edhu?|What is your favourite colour?
எனக்கு பிடித்த நிறம் நீலம்.|enakku pidiththa niram neelam|My favourite colour is blue.
வானம் நீலமாக இருக்கிறது.|vaanam neelamaaga irukkiradhu|The sky is blue.
என்னிடம் சிவப்பு பை இருக்கிறது.|ennidam sivappu pai irukkiradhu|I have a red bag.`,
      d: `A|உன் பை என்ன நிறம்?|un pai enna niram?|What colour is your bag?
B|பச்சையும் மஞ்சளும்.|pachchaiyum manjalum|Green and yellow.
A|எனக்கு சிவப்பு பிடிக்கும்.|enakku sivappu pidikkum|I like red.
B|சிவப்பு மிகவும் அழகு.|sivappu migavum azhagu|Red is very beautiful.
A|நன்றி!|nandri|Thank you!` },
    { t: 'Animals', lvl: 'A1',
      tip: 'To say you like something, use "enakku … pidikkum" (to me … is liked). For animals that are living things, Tamil uses "irukku" for have.',
      sound: 'In "குதிரை" the "dh" is a soft sound between "t" and "d". The "r" sound is a quick tap of the tongue.',
      w: `நாய்|naai|dog
பூனை|poonai|cat
பறவை|paravai|bird
மீன்|meen|fish
குதிரை|kudhirai|horse
பசு|pasu|cow
முயல்|muyal|rabbit
யானை|yaanai|elephant
குரங்கு|kurangu|monkey
சிங்கம்|singam|lion
ஆமை|aamai|tortoise
விலங்கு|vilangu|animal`,
      p: `எனக்கு விலங்குகள் பிடிக்கும்.|enakku vilangugal pidikkum|I like animals.
என்னிடம் ஒரு சிறிய நாய் இருக்கிறது.|ennidam oru siriya naai irukkiradhu|I have a small dog.
பூனை தூங்குகிறது.|poonai thoongugiradhu|The cat is sleeping.
யானை மிகப் பெரியது.|yaanai migap periyadhu|The elephant is very big.`,
      d: `A|உன் வீட்டில் செல்லப்பிராணி இருக்கிறதா?|un veettil sellappiraani irukkiradhaa?|Do you have a pet at home?
B|ஆம், என்னிடம் ஒரு கருப்பு பூனை இருக்கிறது.|aam, ennidam oru karuppu poonai irukkiradhu|Yes, I have a black cat.
A|அதன் பெயர் என்ன?|adhan peyar enna?|What is its name?
B|அதன் பெயர் மிமி.|adhan peyar mimi|Its name is Mimi.
A|அது மிகவும் அழகு!|adhu migavum azhagu|It is very cute!` },
    { t: 'Days and time', lvl: 'A1',
      tip: 'In Tamil the days are named after the sun, moon and planets: "ஞாயிறு" (Sunday, the Sun), "திங்கள்" (Monday, the Moon). Add "kizhamai" for "day": ஞாயிற்றுக்கிழமை.',
      sound: '"வியாழன்" has the ழ sound: "vi-yaa-zhan". "ஞாயிறு" begins with a nasal "nj" sound: "njaa-yi-ru".',
      w: `திங்கள்|thingal|Monday
செவ்வாய்|sevvaai|Tuesday
புதன்|pudhan|Wednesday
வியாழன்|viyaazhan|Thursday
வெள்ளி|velli|Friday
சனி|sani|Saturday
ஞாயிறு|njaayiru|Sunday
இன்று|indru|today
நாளை|naalai|tomorrow
நேற்று|naetru|yesterday
நேரம்|naeram|time
காலை|kaalai|morning`,
      p: `இன்று என்ன கிழமை?|indru enna kizhamai?|What day is it today?
இப்போது எட்டு மணி.|ippodhu ettu mani|It is eight o'clock now.
எத்தனை மணிக்கு?|eththanai manikku?|At what time?
நாளை சந்திப்போம்.|naalai sandhippom|See you tomorrow.`,
      d: `A|இன்று என்ன கிழமை?|indru enna kizhamai?|What day is it today?
B|இன்று செவ்வாய்க்கிழமை.|indru sevvaaikkizhamai|Today is Tuesday.
A|பள்ளி எத்தனை மணிக்கு தொடங்கும்?|palli eththanai manikku thodangum?|What time does school start?
B|எட்டரை மணிக்கு.|ettarai manikku|At half past eight.
A|சரி. நாளை சந்திப்போம்.|sari. naalai sandhippom|OK. See you tomorrow.` },
    { t: 'At home', lvl: 'A1',
      tip: 'Add -il to a word to mean "in": அறையில் (in the room). To say "under", use "keezhae" after the word: மேசைக்கு கீழே.',
      sound: '"கதவு" is "kadha-vu": a "k" at the start, a soft "dh" in the middle. "சமையலறை" is a long word: "sa-mai-ya-la-rai".',
      w: `அறை|arai|room
சமையலறை|samaiyalarai|kitchen
வரவேற்பறை|varavetparai|living room
குளியலறை|kuliyalarai|bathroom
கதவு|kadhavu|door
ஜன்னல்|jannal|window
மேசை|maesai|table
நாற்காலி|naarkaali|chair
படுக்கை|padukkai|bed
தோட்டம்|thottam|garden
உள்ளே|ullae|inside
கீழே|keezhae|below, under`,
      p: `இது என் அறை.|idhu en arai|This is my room.
அறையில் ஒரு படுக்கையும் ஒரு மேசையும் இருக்கின்றன.|araiyil oru padukkaiyum oru maesaiyum irukkindrana|There is a bed and a table in the room.
பூனை எங்கே?|poonai engae?|Where is the cat?
அது மேசைக்கு கீழே இருக்கிறது.|adhu maesaikku keezhae irukkiradhu|It is under the table.`,
      d: `A|என் சாவி எங்கே?|en saavi engae?|Where is my key?
B|அது சமையலறையில் இருக்கிறது.|adhu samaiyalaraiyil irukkiradhu|It is in the kitchen.
A|மேசை மேலா?|maesai maelaa?|On the table?
B|இல்லை, நாற்காலிக்கு கீழே.|illai, naarkaalikku keezhae|No, under the chair.
A|கிடைத்துவிட்டது! நன்றி.|kidaiththuvittadhu! nandri|Found it! Thank you.` },
    { t: 'Numbers 11 to 100 and money', lvl: 'A2',
      tip: 'Tamil tens end in -padhu: irupadhu (20), muppadhu (30). Rupees are "roopaai". To ask the price, say "idhu evvalavu?".',
      sound: '"நூறு" is "noo-ru" with a trilled "r" at the end. Roll the "r" lightly.',
      w: `பதினொன்று|pathinondru|eleven
பன்னிரண்டு|pannirandu|twelve
பதினைந்து|pathinaindhu|fifteen
இருபது|irupadhu|twenty
முப்பது|muppadhu|thirty
நாற்பது|naarpadhu|forty
ஐம்பது|aimbadhu|fifty
அறுபது|arubadhu|sixty
எழுபது|ezhubadhu|seventy
எண்பது|enbadhu|eighty
நூறு|nooru|one hundred
ரூபாய்|roopaai|rupee`,
      p: `இது இருபது ரூபாய்.|idhu irupadhu roopaai|This is twenty rupees.
இது மிகவும் விலை அதிகம்.|idhu migavum vilai adhigam|This is very expensive.
கொஞ்சம் குறைவாக கொடுங்கள்.|konjam kuraivaaga kodungal|Please give it for a little less.
நான் பணமாக கொடுக்கிறேன்.|naan panamaaga kodukkiren|I will pay in cash.`,
      d: `A|அண்ணா, இந்தப் புத்தகம் எவ்வளவு?|annaa, indhap puththagam evvalavu?|Brother, how much is this book?
B|பதினைந்து ரூபாய்.|pathinaindhu roopaai|Fifteen rupees.
A|இந்த நோட்டுப் புத்தகம்?|indha nottup puththagam?|And this notebook?
B|இருபத்தைந்து ரூபாய்.|irupaththaindhu roopaai|Twenty-five rupees.
A|இரண்டையும் கொடுங்கள்.|irandaiyum kodungal|Please give me both.` },
    { t: 'Shopping', lvl: 'A2',
      tip: 'In shops, say "annaa" (brother) or "akkaa" (sister) to the seller. To ask for something, say "enakku … vendum".',
      sound: '"கடை" is "kadai". The "ai" sounds like the word "eye". "சட்டை" is "sat-tai", with a doubled "t".',
      w: `கடை|kadai|shop
சந்தை|sandhai|market
வாங்க|vaanga|to buy
விற்க|virkka|to sell
விலை அதிகம்|vilai adhigam|expensive
மலிவு|malivu|cheap
அளவு|alavu|size
பை|pai|bag
காலணிகள்|kaalanigal|shoes
சட்டை|sattai|shirt
கால்சட்டை|kaalsattai|trousers
துணிகள்|thunigal|clothes`,
      p: `எனக்கு ஒரு நீல சட்டை வேண்டும்.|enakku oru neela sattai vendum|I want a blue shirt.
இது பெரிய அளவில் இருக்கிறதா?|idhu periya alavil irukkiradhaa?|Is this available in a bigger size?
நான் பார்க்கிறேன் மட்டும்.|naan paarkkiren mattum|I am just looking.
இது எவ்வளவு?|idhu evvalavu?|How much is this?`,
      d: `A|வாருங்கள், என்ன வேண்டும்?|vaarungal, enna vendum?|Come in, what do you need?
B|என் மகளுக்கு ஒரு பாவாடை வேண்டும்.|en magalukku oru paavaadai vendum|I need a skirt for my daughter.
A|என்ன அளவு?|enna alavu?|What size?
B|எட்டு வயதுக்கு.|ettu vayadhukku|For eight years.
A|இந்த இளஞ்சிவப்பு பாவாடையைப் பாருங்கள். மிக அழகு.|indha ilanjivappu paavaadaiyaip paarungal. miga azhagu|Look at this pink skirt. It is very pretty.` },
    { t: 'Fruit and vegetables', lvl: 'A2',
      tip: 'In the market, quantities are in kilos or "paadhi kilo" (half a kilo). To buy, say "oru kilo … kodungal" (please give one kilo of …).',
      sound: '"வாழைப்பழம்" has the sound ழ twice: "vaa-zhai-p-pa-zham". Practise the curled-tongue ழ slowly.',
      w: `ஆப்பிள்|aappil|apple
வாழைப்பழம்|vaazhaippazham|banana
ஆரஞ்சு|aaranju|orange
மாம்பழம்|maambazham|mango
திராட்சை|thiraatchai|grapes
தக்காளி|thakkaali|tomato
உருளைக்கிழங்கு|urulaikkizhangu|potato
வெங்காயம்|vengaayam|onion
கேரட்|kaeraat|carrot
முட்டைக்கோஸ்|muttaikkoas|cabbage
வெண்டைக்காய்|vendaikkaai|okra
கிலோ|kilo|kilo`,
      p: `ஒரு கிலோ தக்காளி கொடுங்கள்.|oru kilo thakkaali kodungal|Please give me a kilo of tomatoes.
இந்த ஆப்பிள்கள் புதியவை.|indha aappilgal pudhiyavai|These apples are fresh.
எனக்கு மாம்பழம் மிகவும் பிடிக்கும்.|enakku maambazham migavum pidikkum|I like mangoes a lot.
அவ்வளவுதான்.|avvalavudhaan|That is all.`,
      d: `A|வாங்கம்மா, என்ன வேண்டும்?|vaangammaa, enna vendum?|Come, madam, what would you like?
B|இரண்டு கிலோ ஆப்பிள், ஒரு கிலோ கேரட்.|irandu kilo aappil, oru kilo kaeraat|Two kilos of apples and a kilo of carrots.
A|வேறு ஏதாவது?|vaeru aedhaavadhu?|Anything else?
B|இல்லை, அவ்வளவுதான். எவ்வளவு?|illai, avvalavudhaan. evvalavu?|No, that is all. How much?
A|முந்நூறு ரூபாய்.|munnooru roopaai|Three hundred rupees.` },
    { t: 'Body and health', lvl: 'A2',
      tip: 'To say where it hurts, say "enakku … vali" (pain in my …): எனக்கு தலைவலி is a headache. "Vali" means pain.',
      sound: '"வயிறு" is "va-yi-ru". "முதுகு" is "mu-dhu-gu", with a soft "dh" and a soft "g" in the middle.',
      w: `தலை|thalai|head
கை|kai|hand
கால்|kaal|foot, leg
வயிறு|vayiru|stomach
முதுகு|mudhugu|back
கண்|kan|eye
வாய்|vaai|mouth
மூக்கு|mookku|nose
காது|kaadhu|ear
பல்|pal|tooth
மருத்துவர்|maruththuvar|doctor
உடம்பு சரியில்லை|udambu sariyillai|unwell`,
      p: `எனக்கு தலைவலி.|enakku thalaivali|I have a headache.
எனக்கு உடம்பு சரியில்லை.|enakku udambu sariyillai|I am not well.
எனக்கு காய்ச்சல்.|enakku kaaichchal|I have a fever.
நான் மருத்துவரிடம் போக வேண்டும்.|naan maruththuvaridam poga vendum|I must go to the doctor.`,
      d: `A|என்ன ஆயிற்று? நீ நன்றாக இல்லை.|enna aayitru? nee nandraaga illai|What happened? You do not look well.
B|நேற்றிலிருந்து எனக்கு வயிற்று வலி.|naetrilirundhu enakku vayitru vali|I have had stomach pain since yesterday.
A|உனக்கு காய்ச்சல் இருக்கிறதா?|unakku kaaichchal irukkiradhaa?|Do you have a fever?
B|இல்லை, ஆனால் சோர்வாக இருக்கிறது.|illai, aanaal sorvaaga irukkiradhu|No, but I feel tired.
A|ஓய்வு எடு, தண்ணீர் குடி.|oivu edu, thanneer kudi|Rest and drink water.` },
    { t: 'School and work', lvl: 'A2',
      tip: 'Say "naan … vaguppu padikkiren" (I study in class …). For a job, say the job and add -aaga: "en ammaa maruththuvar" (my mother is a doctor).',
      sound: '"பள்ளி" has the retroflex ள: say it with the tongue curled back, like a soft "l". "பள்ளி" is "pa-lli".',
      w: `பள்ளி|palli|school
வகுப்பு|vaguppu|class
ஆசிரியர்|aasiriyar|teacher
மாணவர்|maanavar|student
புத்தகம்|puththagam|book
நோட்டுப் புத்தகம்|nottup puththagam|notebook
பேனா|paenaa|pen
வேலை|vaelai|work, job
அலுவலகம்|aluvalagam|office
பொறியாளர்|poriyaalar|engineer
படிக்க|padikka|to study, to read
வேலை செய்ய|vaelai seiya|to work`,
      p: `நான் ஐந்தாம் வகுப்பு படிக்கிறேன்.|naan aindhaam vaguppu padikkiren|I study in class five.
என் அம்மா மருத்துவர்.|en ammaa maruththuvar|My mother is a doctor.
என் அப்பா அலுவலகத்தில் வேலை செய்கிறார்.|en appaa aluvalagaththil vaelai seigiraar|My father works in an office.
எனக்கு தமிழ் கற்க பிடிக்கும்.|enakku thamizh karka pidikkum|I enjoy learning Tamil.`,
      d: `A|உனக்கு பள்ளி பிடிக்குமா?|unakku palli pidikkumaa?|Do you like school?
B|ஆம், எனக்கு கணிதமும் விளையாட்டும் பிடிக்கும்.|aam, enakku ganithamum vilaiyaattum pidikkum|Yes, I like maths and sport.
A|உன் அப்பா என்ன வேலை செய்கிறார்?|un appaa enna vaelai seigiraar?|What work does your father do?
B|அவர் ஒரு பொறியாளர்.|avar oru poriyaalar|He is an engineer.
A|அது சுவாரஸ்யம்.|adhu suvaarasyam|That is interesting.` },
    { t: 'Weather and seasons', lvl: 'A2',
      tip: 'Say "mazhai peigiradhu" for "it is raining" (rain falls). Tamil Nadu has a hot season (kodai), a rainy season (mazhaikkaalam) and a mild cool season.',
      sound: '"மழை" has the ழ sound: "ma-zhai". "வெயில்" is "ve-yil". Say each syllable clearly.',
      w: `வானிலை|vaanilai|weather
வெயில்|veyil|sunshine
மழை|mazhai|rain
பனி|pani|dew, snow, mist
காற்று|kaatru|wind
மேகம்|maegam|cloud
சூடு|soodu|heat, hot
குளிர்|kulir|cold
கோடை|kodai|summer
குளிர்காலம்|kulirkaalam|winter
மழைக்காலம்|mazhaikkaalam|rainy season
வசந்தம்|vasantham|spring`,
      p: `இன்று வானிலை எப்படி?|indru vaanilai eppadi?|What is the weather like today?
இன்று மிகவும் வெயில்.|indru migavum veyil|It is very sunny and hot today.
மழை பெய்கிறது.|mazhai peigiradhu|It is raining.
எனக்கு குளிர்காலம் பிடிக்கும்.|enakku kulirkaalam pidikkum|I like winter.`,
      d: `A|பெங்களூரில் வானிலை எப்படி?|bengaloorril vaanilai eppadi?|What is the weather like in Bengaluru?
B|இங்கே வானிலை இதமாக இருக்கும், ஆனால் மழைக்காலத்தில் மழை பெய்யும்.|ingae vaanilai idhamaaga irukkum, aanaal mazhaikkaalaththil mazhai peiyum|The weather here is pleasant, but it rains in the rainy season.
A|சென்னையில்?|chennaiyil?|And in Chennai?
B|அங்கே கோடையில் மிகவும் சூடு.|angae kodaiyil migavum soodu|There it is very hot in summer.
A|எனக்கு வசந்தம் மிகவும் பிடிக்கும்.|enakku vasantham migavum pidikkum|I like spring the most.` },
    { t: 'Travel and transport', lvl: 'A2',
      tip: 'Use -il or -aal after the vehicle: ரயிலில் (by train), பேருந்தில் (by bus). Tamil people also say "train" and "bus" in daily talk.',
      sound: '"பயணச்சீட்டு" is "pa-ya-nach-chit-tu". Say the "ch" in the middle clearly and hold the doubled "tt".',
      w: `ரயில்|rayil|train
பேருந்து|paerundhu|bus
கார்|kaar|car
சைக்கிள்|saikkil|bicycle
விமானம்|vimaanam|aeroplane
படகு|padagu|boat
பயணச்சீட்டு|payanachchittu|ticket
ரயில் நிலையம்|rayil nilaiyam|railway station
விமான நிலையம்|vimaana nilaiyam|airport
பயணம்|payanam|journey
போக|poga|to go
வந்து சேர|vandhu saera|to arrive`,
      p: `நான் ரயிலில் செல்கிறேன்.|naan rayilil selgiren|I am going by train.
சென்னைக்கு ஒரு பயணச்சீட்டு கொடுங்கள்.|chennaikku oru payanachchittu kodungal|Please give me one ticket to Chennai.
ரயில் ஒன்பது மணிக்கு புறப்படும்.|rayil onbadhu manikku purappadum|The train leaves at nine o'clock.
ரயில் நிலையம் எங்கே?|rayil nilaiyam engae?|Where is the railway station?`,
      d: `A|சென்னைக்கு இரண்டு பயணச்சீட்டு கொடுங்கள்.|chennaikku irandu payanachchittu kodungal|Two tickets to Chennai, please.
B|இதோ. எண்ணூறு ரூபாய்.|idho. ennooru roopaai|Here you are. Eight hundred rupees.
A|ரயில் எந்த நடைமேடையில் இருந்து புறப்படும்?|rayil endha nadaimaedaiyil irundhu purappadum?|From which platform does the train leave?
B|மூன்றாவது நடைமேடையில்.|moondraavadhu nadaimaedaiyil|From the third platform.
A|நன்றி!|nandri|Thank you!` },
    { t: 'Directions and town', lvl: 'A2',
      tip: 'Say "mannikkavum" (excuse me) to start. "Idadhu" is left, "valadhu" is right, "naeraaga" is straight on. Add "puram" for "side": வலதுபுறம்.',
      sound: '"மருத்துவமனை" is a long word: "ma-ruth-thu-va-ma-nai". Say it in small chunks first.',
      w: `நகரம்|nagaram|town, city
சாலை|saalai|road
இடது|idadhu|left
வலது|valadhu|right
நேராக|naeraaga|straight on
அருகில்|arugil|near
தூரம்|thooram|far, distance
வங்கி|vangi|bank
மருந்தகம்|marundhagam|pharmacy
மருத்துவமனை|maruththuvamanai|hospital
பூங்கா|poongaa|park
உணவகம்|unavagam|restaurant`,
      p: `மன்னிக்கவும், மருத்துவமனை எங்கே?|mannikkavum, maruththuvamanai engae?|Excuse me, where is the hospital?
இடதுபுறம் திரும்புங்கள்.|idadhupuram thirumbungal|Turn left.
நேராக செல்லுங்கள்.|naeraaga sellungal|Go straight.
அது அருகில் தான் இருக்கிறது.|adhu arugil thaan irukkiradhu|It is quite near.`,
      d: `A|மன்னிக்கவும், மருந்தகம் எங்கே இருக்கிறது?|mannikkavum, marundhagam engae irukkiradhu?|Excuse me, where is the pharmacy?
B|நேராக சென்று வலதுபுறம் திரும்புங்கள்.|naeraaga sendru valadhupuram thirumbungal|Go straight and turn right.
A|தூரமா?|thooramaa?|Is it far?
B|இல்லை, ஐந்து நிமிடம் தான்.|illai, aindhu nimidam thaan|No, only five minutes.
A|மிக்க நன்றி!|mikka nandri|Thank you very much!` },
    { t: 'Daily actions', lvl: 'A2',
      tip: 'Tamil verbs have a base form ending in -a (padikka, to study). For the present, add -kiren for "I": padikkiren. For "he": padikkiraan.',
      sound: '"சாப்பிட" is "saap-pi-da". The "p" is doubled and the "d" at the end is soft. Listen to how the word flows.',
      w: `பேச|paesa|to speak
சாப்பிட|saappida|to eat
குடிக்க|kudikka|to drink
தூங்க|thoonga|to sleep
விளையாட|vilaiyaada|to play
படிக்க|padikka|to read, to study
எழுத|ezhudha|to write
கேட்க|kaetka|to listen
பார்க்க|paarkka|to see, to watch
போக|poga|to go
வர|vara|to come
செய்ய|seiya|to do`,
      p: `நான் காலை ஏழு மணிக்கு எழுகிறேன்.|naan kaalai aezhu manikku ezhugiren|I get up at seven in the morning.
நான் நடந்து பள்ளிக்கு செல்கிறேன்.|naan nadandhu pallikku selgiren|I walk to school.
நாங்கள் கால்பந்து விளையாடுகிறோம்.|naangal kaalpandhu vilaiyaadugirom|We play football.
அவன் புத்தகம் படிக்கிறான்.|avan puththagam padikkiraan|He is reading a book.`,
      d: `A|நீ மாலையில் என்ன செய்கிறாய்?|nee maalaiyil enna seigiraai?|What do you do in the evening?
B|முதலில் வீட்டுப்பாடம் செய்கிறேன், பிறகு விளையாடுகிறேன்.|mudhalil veettuppaadam seigiren, piragu vilaiyaadugiren|First I do homework, then I play.
A|நீ தொலைக்காட்சி பார்ப்பாயா?|nee tholaikkaatchi paarppaayaa?|Do you watch TV?
B|கொஞ்சம், ஆனால் படிக்க அதிகம் பிடிக்கும்.|konjam, aanaal padikka adhigam pidikkum|A little, but I like reading more.
A|எனக்கும் தான்.|enakkum thaan|Me too.` },
    { t: 'Asking questions', lvl: 'A2',
      tip: 'To make a yes or no question, add -aa to the end: "nee varuvaayaa?" (will you come?). Question words usually come near the start.',
      sound: 'Raise your voice at the end of a yes or no question. The ending "-aa" is long.',
      w: `யார்|yaar|who
என்ன|enna|what
எங்கே|engae|where
எப்போது|eppodhu|when
ஏன்|aen|why
எப்படி|eppadi|how
எவ்வளவு|evvalavu|how much
எது|edhu|which
ஏனென்றால்|aenendraal|because
ஒருவேளை|oruvaelai|maybe
உண்மையாகவா|unmaiyaagavaa|really
எங்கிருந்து|engirundhu|from where`,
      p: `இது என்ன?|idhu enna?|What is this?
நீ எங்கே வசிக்கிறாய்?|nee engae vasikkiraai?|Where do you live?
நீ ஏன் அழுகிறாய்?|nee aen azhugiraai?|Why are you crying?
நீ என்னுடன் வருவாயா?|nee ennudan varuvaayaa?|Will you come with me?`,
      d: `A|நாளை நீ எங்கே போகிறாய்?|naalai nee engae pogiraai?|Where are you going tomorrow?
B|நான் என் தங்கையுடன் பூங்காவுக்கு போகிறேன்.|naan en thangaiyudan poongaavukku pogiren|I am going to the park with my younger sister.
A|ஏன் பூங்காவுக்கு?|aen poongaavukku?|Why the park?
B|ஏனென்றால் நாளை என் பிறந்தநாள்.|aenendraal naalai en pirandhanaal|Because tomorrow is my birthday.
A|பிறந்தநாள் வாழ்த்துகள்!|pirandhanaal vaazhthugal|Happy birthday!` },
    { t: 'What I did', lvl: 'B1',
      tip: 'The past adds -een to the verb for "I": saappitten (I ate), ponaen (I went). The past marker sits before the person ending.',
      sound: 'In "சாப்பிட்டேன்" the "tt" is doubled: "saap-pit-taen". Hold the double "t" for a beat longer.',
      w: `நேற்று|naetru|yesterday
கடந்த வாரம்|kadandha vaaram|last week
நான் சாப்பிட்டேன்|naan saappittaen|I ate
நான் விளையாடினேன்|naan vilaiyaadinaen|I played
நான் பார்த்தேன்|naan paarththaen|I saw
நான் செய்தேன்|naan seidhaen|I did
நான் போனேன்|naan ponaen|I went
நான் தங்கினேன்|naan thanginaen|I stayed
நான் வாங்கினேன்|naan vaanginaen|I bought
நான் தூங்கினேன்|naan thoonginaen|I slept
ஏற்கனவே|aerkanavae|already
பிறகு|piragu|then, afterwards`,
      p: `நேற்று நான் சந்தைக்கு போனேன்.|naetru naan sandhaikku ponaen|Yesterday I went to the market.
நான் ஒரு படம் பார்த்தேன்.|naan oru padam paarththaen|I watched a film.
நீ என்ன செய்தாய்?|nee enna seidhaai?|What did you do?
நாங்கள் நன்றாக சாப்பிட்டோம்.|naangal nandraaga saappittom|We ate well.`,
      d: `A|வார இறுதியில் நீ என்ன செய்தாய்?|vaara iruthiyil nee enna seidhaai?|What did you do at the weekend?
B|சனிக்கிழமை நான் பாட்டி வீட்டுக்கு போனேன்.|sanikkizhamai naan paatti veettukku ponaen|On Saturday I went to my grandmother's house.
A|என்ன சாப்பிட்டீர்கள்?|enna saappitteergal?|What did you eat?
B|சாதம், சாம்பார், காய்கறி.|saadham, saambaar, kaaikari|Rice, sambar and vegetables.
A|கேட்க நன்றாக இருக்கிறது.|kaetka nandraaga irukkiradhu|That sounds nice.` },
    { t: 'Plans for the future', lvl: 'B1',
      tip: 'The future adds -v- or -pp- before the ending: poven (I will go), sandhippaen (I will meet). Say "naalai" (tomorrow) to make your plan clear.',
      sound: '"போவேன்" is "po-vaen". The "v" is a soft sound between "v" and "w". Say it gently.',
      w: `விரைவில்|viraivil|soon
அடுத்த வாரம்|aduththa vaaram|next week
நான் போவேன்|naan povaen|I will go
நீ போவாய்|nee povaai|you will go
அவன் போவான்|avan povaan|he will go
நாங்கள் போவோம்|naangal povom|we will go
விரும்ப|virumba|to want
முடியும்|mudiyum|can, is able
திட்டம்|thittam|plan
எதிர்காலம்|edhirkaalam|future
நம்புகிறேன்|nambugiren|I hope, I trust
கனவு|kanavu|dream`,
      p: `நாளை நான் என் நண்பனை சந்திப்பேன்.|naalai naan en nanbanai sandhippaen|Tomorrow I will meet my friend.
கோடையில் நாங்கள் சுற்றுலா செல்வோம்.|kodaiyil naangal sutrulaa selvom|We will go on a trip in summer.
நான் மருத்துவராக விரும்புகிறேன்.|naan maruththuvaraaga virumbugiren|I want to become a doctor.
வானிலை நன்றாக இருக்கும் என்று நம்புகிறேன்.|vaanilai nandraaga irukkum endru nambugiren|I hope the weather will be nice.`,
      d: `A|கோடை விடுமுறையில் என்ன செய்வாய்?|kodai vidumuraiyil enna seivaai?|What will you do in the summer holidays?
B|நாங்கள் சென்னைக்கு போவோம்.|naangal chennaikku povom|We will go to Chennai.
A|கடற்கரைக்கு போவீர்களா?|kadarkaraikku poveergalaa?|Will you go to the beach?
B|ஆம், மகாபலிபுரமும் பார்ப்போம்.|aam, mahaabalipuramum paarppom|Yes, and we will see Mahabalipuram too.
A|எவ்வளவு மகிழ்ச்சி!|evvalavu magizhchi|How lovely!` },
    { t: 'Feelings and opinions', lvl: 'B1',
      tip: 'To say how you feel, use the noun and "irukkiren": "magizhchiyaaga irukkiren" (I am happy). To give an opinion, say "en karuththu" (my opinion).',
      sound: '"மகிழ்ச்சி" has the ழ: "ma-gizh-chi". The "zh" is made with the tongue curled back and rounded lips.',
      w: `மகிழ்ச்சி|magizhchi|happiness
சோகம்|sogam|sadness
கோபம்|kobam|anger
சோர்வு|sorvu|tiredness
கவலை|kavalai|worry
பெருமை|perumai|pride
உற்சாகம்|urchaagam|excitement
எனக்கு தோன்றுகிறது|enakku thondrugiradhu|it seems to me
என் கருத்து|en karuththu|my opinion
ஒப்புக்கொள்கிறேன்|oppukkolgiren|I agree
ஒப்புக்கொள்ளவில்லை|oppukkollavillai|I do not agree
சரி|sari|OK, right`,
      p: `நான் இன்று மிகவும் மகிழ்ச்சியாக இருக்கிறேன்.|naan indru migavum magizhchiyaaga irukkiren|I am very happy today.
என் கருத்து, இது நல்ல யோசனை.|en karuththu, idhu nalla yosanai|In my opinion, this is a good idea.
நான் ஒப்புக்கொள்ளவில்லை.|naan oppukkollavillai|I do not agree.
நீ எப்படி உணர்கிறாய்?|nee eppadi unargiraai?|How are you feeling?`,
      d: `A|இன்று நீ எப்படி உணர்கிறாய்?|indru nee eppadi unargiraai?|How are you feeling today?
B|தேர்வைப் பற்றி எனக்கு கொஞ்சம் கவலை.|thaervaip patri enakku konjam kavalai|I am a little worried about the exam.
A|நீ நன்றாக படித்தாய், இல்லையா?|nee nandraaga padiththaai, illaiyaa?|You studied well, did you not?
B|ஆம், எல்லாம் நன்றாக நடக்கும் என்று தோன்றுகிறது.|aam, ellaam nandraaga nadakkum endru thondrugiradhu|Yes, I think everything will go well.
A|நீ வெற்றி பெறுவாய் என்று எனக்கு நம்பிக்கை.|nee vetri peruvaai endru enakku nambikkai|I am sure you will succeed.` },
    { t: 'Restaurant and hotel', lvl: 'B1',
      tip: 'In a restaurant, call the waiter with "annaa" or "sir". "Saivam" means vegetarian and "asaivam" non-vegetarian. Ask for the bill with "bil kondu vaarungal".',
      sound: '"முன்பதிவு" is "mun-pa-dhi-vu". "ஒவ்வாமை" is "ov-vaa-mai", with a doubled "v".',
      w: `முன்பதிவு|munpadhivu|booking
இருவருக்கு மேசை|iruvarukku maesai|a table for two
பட்டியல்|pattiyal|menu
முதன்மை உணவு|mudhanmai unavu|main course
இனிப்பு|inippu|dessert, sweet
பில்|bil|bill
அறை|arai|room
சாவி|saavi|key
காலை உணவு|kaalai unavu|breakfast
சைவம்|saivam|vegetarian
ஒவ்வாமை|ovvaamai|allergy
தட்டு|thattu|plate`,
      p: `நான்கு பேருக்கு ஒரு மேசை வேண்டும்.|naangu paerukku oru maesai vendum|I need a table for four.
நான் சைவம்.|naan saivam|I am vegetarian.
தயவு செய்து பில் கொண்டு வாருங்கள்.|thayavu seidhu bil kondu vaarungal|Please bring the bill.
நான் ஒரு அறை முன்பதிவு செய்தேன்.|naan oru arai munpadhivu seidhaen|I have booked a room.`,
      d: `A|வணக்கம். நீங்கள் முன்பதிவு செய்தீர்களா?|vanakkam. neengal munpadhivu seidheergalaa?|Hello. Have you booked?
B|ஆம், சர்மா பெயரில், நான்கு பேருக்கு.|aam, sarmaa peyaril, naangu paerukku|Yes, in the name of Sharma, for four people.
A|இப்படி வாருங்கள். இதோ பட்டியல்.|ippadi vaarungal. idho pattiyal|Come this way. Here is the menu.
B|நாங்கள் சைவம். நீங்கள் எதைப் பரிந்துரைக்கிறீர்கள்?|naangal saivam. neengal edhaip parindhuraikkireergal?|We are vegetarian. What do you recommend?
A|சாம்பார் சாதமும் தோசையும் நன்றாக இருக்கும்.|saambaar saadhamum dhosaiyum nandraaga irukkum|The sambar rice and dosa are very good.` },
    { t: 'Festivals and culture', lvl: 'B1',
      tip: 'Say "vaazhthugal" (wishes) after a festival name: Dheebaavali vaazhthugal! Pongal is the harvest festival of Tamil Nadu in January.',
      sound: '"பொங்கல்" is "pong-gal". The double letters in "கொண்டாட" are held a little longer: "kon-daa-da".',
      w: `திருவிழா|thiruvizhaa|festival
தீபாவளி|dheebaavali|Diwali
பொங்கல்|pongal|Pongal
ரம்ஜான்|ramjaan|Eid
கிறிஸ்துமஸ்|kiristhumas|Christmas
பிறந்தநாள்|pirandhanaal|birthday
பரிசு|parisu|gift
இசை|isai|music
நடனம்|nadanam|dance
பட்டாசு|pattaasu|firecracker
கொண்டாட|kondaada|to celebrate
பாரம்பரியம்|paarambariyam|tradition`,
      p: `தீபாவளி வாழ்த்துகள்!|dheebaavali vaazhthugal|Happy Diwali!
பிறந்தநாள் வாழ்த்துகள்!|pirandhanaal vaazhthugal|Happy birthday!
நாங்கள் குடும்பத்துடன் தீபாவளி கொண்டாடுகிறோம்.|naangal kudumbaththudan dheebaavali kondaadugirom|We celebrate Diwali with the family.
இது ஒரு அழகான பாரம்பரியம்.|idhu oru azhagaana paarambariyam|This is a beautiful tradition.`,
      d: `A|ஜனவரியில் நீங்கள் என்ன திருவிழா கொண்டாடுவீர்கள்?|janavariyil neengal enna thiruvizhaa kondaaduveergal?|Which festival do you celebrate in January?
B|நாங்கள் பொங்கல் கொண்டாடுவோம், அறுவடைத் திருவிழா.|naangal pongal kondaaduvom, aruvadaith thiruvizhaa|We celebrate Pongal, the harvest festival.
A|நீங்கள் என்ன செய்வீர்கள்?|neengal enna seiveergal?|What do you do?
B|புதிய பானையில் பொங்கல் சமைப்போம், கோலம் போடுவோம்.|pudhiya paanaiyil pongal samaippom, kolam poduvom|We cook pongal in a new pot and draw kolam.
A|எவ்வளவு அழகு!|evvalavu azhagu|How beautiful!` },
    { t: 'Telling my story', lvl: 'B1',
      tip: 'Link your ideas with "mudhalil" (first), "piragu" (then), "aanaal" (but), "adhanaal" (so). They make a short story easy to follow.',
      sound: 'Tamil speech is rhythmic. Say each syllable evenly, and do not rush the long vowels.',
      w: `முதலில்|mudhalil|first
பிறகு|piragu|then
அதன் பிறகு|adhan piragu|after that
இறுதியாக|iruthiyaaga|finally
ஆனால்|aanaal|but
அதனால்|adhanaal|so, therefore
போது|podhu|when, while
இருந்து|irundhu|since, from
எப்போதும்|eppodhum|always
அடிக்கடி|adikkadi|often
சில நேரங்களில்|sila naerangalil|sometimes
ஒருவேளை|oruvaelai|maybe`,
      p: `என் கதையை உங்களுக்கு சொல்கிறேன்.|en kadhaiyai ungalukku solgiren|I will tell you my story.
முதலில் நான் பெங்களூரில் படித்தேன்.|mudhalil naan bengaloorril padiththaen|First I studied in Bengaluru.
இரண்டு ஆண்டுகளாக நான் தமிழ் கற்கிறேன்.|irandu aandugalaaga naan thamizh karkiren|I have been learning Tamil for two years.
என் கனவு உலகம் சுற்றுவது.|en kanavu ulagam sutruvadhu|My dream is to travel the world.`,
      d: `A|நீ எவ்வளவு காலமாக தமிழ் கற்கிறாய்?|nee evvalavu kaalamaaga thamizh karkiraai?|How long have you been learning Tamil?
B|இரண்டு ஆண்டுகளாக. தினமும் கேட்டு திரும்பச் சொல்கிறேன்.|irandu aandugalaaga. dhinamum kaettu thirumbach solgiren|For two years. I listen and repeat every day.
A|உன் குறிக்கோள் என்ன?|un kurikkol enna?|What is your goal?
B|என் நண்பர்களிடம் தமிழில் பேச விரும்புகிறேன்.|en nanbargalidam thamizhil paesa virumbugiren|I want to speak Tamil with my friends.
A|சபாஷ்! நீ நன்றாக பேசுகிறாய்.|sabaash! nee nandraaga paesugiraai|Well done! You speak very well.` },
  ],
};
