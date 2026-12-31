// Kannada: 26 units. Lines are  Kannada | how to say it in English letters | English.  Dialogue lines start with the speaker (A or B).
// The English-letter guide uses aa = long a, ee = long i, oo = long u. Capital letters (T, D, N, L) mark the tongue-curled-back sounds.
export default {
  id: 'kannada',
  units: [
    { t: 'Hello and goodbye', lvl: 'A1',
      tip: 'Namaskaara works for hello and goodbye. Use "neevu" for elders and people you do not know, and "neenu" for friends and children.',
      sound: 'Most Kannada words end with a short "u" sound, such as "neeru" (water) and "haalu" (milk). Say that last "u" lightly.',
      w: `ನಮಸ್ಕಾರ|namaskaara|hello, goodbye
ಶುಭೋದಯ|shubhodaya|good morning
ಶುಭ ಸಂಜೆ|shubha sanje|good evening
ಶುಭ ರಾತ್ರಿ|shubha raatri|good night
ಧನ್ಯವಾದಗಳು|dhanyavaadagaLu|thank you
ದಯವಿಟ್ಟು|dayavittu|please
ಕ್ಷಮಿಸಿ|kshamisi|excuse me, sorry
ಹೌದು|haudu|yes
ಇಲ್ಲ|illa|no
ಸರಿ|sari|OK, all right
ಮತ್ತೆ ಸಿಗೋಣ|matte sigoNa|see you again
ಹೋಗಿ ಬರುತ್ತೇನೆ|hogi baruttene|goodbye (I go and come back)`,
      p: `ನೀವು ಹೇಗಿದ್ದೀರಿ?|neevu hegiddiri?|How are you? (polite)
ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ.|naanu chennaagiddene|I am fine.
ಮತ್ತು ನೀವು?|mattu neevu?|And you?
ಸ್ವಾಗತ.|svaagata|Welcome.`,
      d: `A|ನಮಸ್ಕಾರ!|namaskaara|Hello!
B|ನಮಸ್ಕಾರ! ನೀವು ಹೇಗಿದ್ದೀರಿ?|namaskaara! neevu hegiddiri?|Hello! How are you?
A|ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ. ನೀವು?|naanu chennaagiddene. neevu?|I am fine. And you?
B|ನಾನೂ ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು.|naanoo chennaagiddene, dhanyavaadagaLu|I am fine too, thank you.
A|ಮತ್ತೆ ಸಿಗೋಣ.|matte sigoNa|See you again.` },
    { t: 'Letters and sounds', lvl: 'A1',
      tip: 'Kannada is written from left to right. Each consonant has an "a" built in, and a small mark changes the vowel. The script is rounded and each letter has one sound.',
      sound: 'Kannada separates short and long vowels, and this changes meaning. Compare ಇ (short i) and ಈ (long ee). The letter ಳ (L) is said with the tongue curled back.',
      w: `ಅ|a|a short "a", like "about"
ಆ|aa|a long "aa", like "father"
ಇ|i|a short "i", like "sit"
ಈ|ee|a long "ee", like "feet"
ಉ|u|a short "u", like "put"
ಊ|oo|a long "oo", like "moon"
ಎ|e|a short "e", like "bed"
ಏ|ae|a long "ay", like "say"
ಐ|ai|"ai", like "eye"
ಒ|o|a short "o", like "got"
ಓ|oh|a long "oh", like "go"
ಔ|au|"ow", like "cow"`,
      p: `ಅಮ್ಮ|amma|mother
ಅಪ್ಪ|appa|father
ಮರ|mara|tree
ಹೂವು|hoovu|flower`,
      d: `A|ಇದು ಏನು?|idu enu?|What is this?
B|ಇದು ಮರ.|idu mara|This is a tree.
A|ಅದು ಏನು?|adu enu?|What is that?
B|ಅದು ಹೂವು.|adu hoovu|That is a flower.
A|ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!|tumbaa chennaagide|Very good!` },
    { t: 'About me', lvl: 'A1',
      tip: 'Kannada puts the verb at the end of the sentence: "Naanu bengaLoorinalli vaasisuttene" (I Bengaluru-in live). The verb ending changes with the person.',
      sound: 'Kannada has two "t" and two "d" sounds. One is made with the tongue on the teeth, the other with the tongue curled back. In early learning, keep them gentle and clear.',
      w: `ನಾನು|naanu|I
ನೀನು|neenu|you (friend)
ನೀವು|neevu|you (respectful)
ಅವನು|avanu|he
ಅವಳು|avaLu|she
ನಾವು|naavu|we
ಅವರು|avaru|they, he or she (respectful)
ನನ್ನ ಹೆಸರು|nanna hesaru|my name
ನಾನು ವಾಸಿಸುತ್ತೇನೆ|naanu vaasisuttene|I live
ಇಂದ ಬಂದಿದ್ದೇನೆ|inda bandiddene|I have come from
ವಯಸ್ಸು|vayassu|age
ಭಾರತ|bhaarata|India`,
      p: `ನಿಮ್ಮ ಹೆಸರೇನು?|nimma hesarenu?|What is your name?
ನನ್ನ ಹೆಸರು ರಾಹುಲ್.|nanna hesaru raahul|My name is Rahul.
ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ವಾಸಿಸುತ್ತೇನೆ.|naanu bengaLoorinalli vaasisuttene|I live in Bengaluru.
ನನಗೆ ಹತ್ತು ವರ್ಷ.|nanage hattu varsha|I am ten years old.`,
      d: `A|ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಹೆಸರೇನು?|namaskaara! nimma hesarenu?|Hello! What is your name?
B|ನನ್ನ ಹೆಸರು ಮೀನಾ. ನಿಮ್ಮ ಹೆಸರು?|nanna hesaru meenaa. nimma hesaru?|My name is Meena. And yours?
A|ನನ್ನ ಹೆಸರು ರಾಹುಲ್. ನಾನು ಭಾರತದಿಂದ ಬಂದಿದ್ದೇನೆ.|nanna hesaru raahul. naanu bhaaratadinda bandiddene|My name is Rahul. I have come from India.
B|ನೀವು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?|neevu elli vaasisuttiri?|Where do you live?
A|ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ವಾಸಿಸುತ್ತೇನೆ.|naanu bengaLoorinalli vaasisuttene|I live in Bengaluru.` },
    { t: 'Numbers 1 to 10', lvl: 'A1',
      tip: 'Say the number before the noun: "eraDu pustaka" (two books). Use "eshtu" to ask how many or how much.',
      sound: '"ಒಂದು" has a nasal sound before the "d": "on-du". "ಏಳು" ends with the curled-tongue "L": "ae-Lu".',
      w: `ಒಂದು|ondu|one
ಎರಡು|eraDu|two
ಮೂರು|mooru|three
ನಾಲ್ಕು|naalku|four
ಐದು|aidu|five
ಆರು|aaru|six
ಏಳು|eLu|seven
ಎಂಟು|enTu|eight
ಒಂಬತ್ತು|ombattu|nine
ಹತ್ತು|hattu|ten
ಸೊನ್ನೆ|sonne|zero
ಎಷ್ಟು|eshTu|how many, how much`,
      p: `ಇದರ ಬೆಲೆ ಎಷ್ಟು?|idara bele eshTu?|How much is this?
ನನಗೆ ಇಬ್ಬರು ಸಹೋದರರು ಇದ್ದಾರೆ.|nanage ibbaru sahodararu iddaare|I have two brothers.
ಮೂರು ಬೆಕ್ಕುಗಳು ಇವೆ.|mooru bekkugaLu ive|There are three cats.
ಹತ್ತರವರೆಗೆ ಎಣಿಸಿ.|hattaravarege eNisi|Count up to ten.`,
      d: `A|ನಿನಗೆ ಅಣ್ಣ ತಮ್ಮ ಇದ್ದಾರೆಯೇ?|ninage aNNa tamma iddaareye?|Do you have brothers?
B|ಹೌದು, ನನಗೆ ಇಬ್ಬರು ಅಣ್ಣಂದಿರು ಮತ್ತು ಒಬ್ಬ ತಂಗಿ ಇದ್ದಾರೆ.|haudu, nanage ibbaru aNNandiru mattu obba tangi iddaare|Yes, I have two elder brothers and a younger sister.
A|ಅವರಿಗೆ ಎಷ್ಟು ವಯಸ್ಸು?|avarige eshTu vayassu?|How old are they?
B|ಐದು, ಎಂಟು ಮತ್ತು ಹತ್ತು.|aidu, enTu mattu hattu|Five, eight and ten.
A|ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!|tumbaa chennaagide|That is wonderful!` },
    { t: 'Family', lvl: 'A1',
      tip: 'Kannada has separate words for elder and younger siblings: ಅಣ್ಣ (elder brother), ತಮ್ಮ (younger brother), ಅಕ್ಕ (elder sister), ತಂಗಿ (younger sister).',
      sound: 'Double letters are held a little longer. Say "ak-ka" and "am-ma" with a tiny pause in the middle.',
      w: `ಕುಟುಂಬ|kuTumba|family
ಅಪ್ಪ|appa|father
ಅಮ್ಮ|amma|mother
ಅಣ್ಣ|aNNa|elder brother
ತಮ್ಮ|tamma|younger brother
ಅಕ್ಕ|akka|elder sister
ತಂಗಿ|tangi|younger sister
ಅಜ್ಜ|ajja|grandfather
ಅಜ್ಜಿ|ajji|grandmother
ಮಾವ|maava|uncle (mother's brother)
ಚಿಕ್ಕಮ್ಮ|chikkamma|aunt (mother's younger sister)
ಮಗ|maga|son`,
      p: `ಇದು ನನ್ನ ಕುಟುಂಬ.|idu nanna kuTumba|This is my family.
ನನ್ನ ಅಮ್ಮನ ಹೆಸರು ಸೀತಾ.|nanna ammana hesaru seetaa|My mother's name is Seetha.
ನನಗೆ ಒಬ್ಬ ತಮ್ಮ ಇದ್ದಾನೆ.|nanage obba tamma iddaane|I have a younger brother.
ನನ್ನ ಅಜ್ಜ ಅಜ್ಜಿ ಮೈಸೂರಿನಲ್ಲಿ ವಾಸಿಸುತ್ತಾರೆ.|nanna ajja ajji maisoorinalli vaasisuttaare|My grandparents live in Mysuru.`,
      d: `A|ಇದು ನಿನ್ನ ಕುಟುಂಬವೇ?|idu ninna kuTumbave?|Is this your family?
B|ಹೌದು. ಇವರು ನನ್ನ ಅಪ್ಪ ಮತ್ತು ಅಮ್ಮ.|haudu. ivaru nanna appa mattu amma|Yes. These are my father and mother.
A|ಈ ಚಿಕ್ಕ ಹುಡುಗಿ ಯಾರು?|ii chikka huDugi yaaru?|Who is this little girl?
B|ಅವಳು ನನ್ನ ತಂಗಿ. ಅವಳಿಗೆ ಆರು ವರ್ಷ.|avaLu nanna tangi. avaLige aaru varsha|She is my younger sister. She is six.
A|ಅವಳು ತುಂಬಾ ಮುದ್ದಾಗಿದ್ದಾಳೆ!|avaLu tumbaa muddaagiddaaLe|She is very cute!` },
    { t: 'Food and drink', lvl: 'A1',
      tip: 'To ask for something, say "nanage … beku" (to me … is needed). "ooTa" means a meal, and a common way to invite someone is "ooTa maaDi" (please eat).',
      sound: '"ಊಟ" has a long "oo" and a curled-tongue "T". "ದೋಸೆ" is "do-se", with a long "o".',
      w: `ನೀರು|neeru|water
ಹಾಲು|haalu|milk
ಚಹಾ|chahaa|tea
ಕಾಫಿ|kaaphi|coffee
ಇಡ್ಲಿ|iDli|idli
ದೋಸೆ|dose|dosa
ಅನ್ನ|anna|cooked rice
ಸಾರು|saaru|rasam, thin curry
ಮೊಸರು|mosaru|curd
ಮೊಟ್ಟೆ|moTTe|egg
ಸಿಹಿ|sihi|sweet
ಊಟ|ooTa|meal`,
      p: `ನನಗೆ ನೀರು ಬೇಕು.|nanage neeru beku|I need water.
ನನಗೆ ಹಸಿವಾಗಿದೆ.|nanage hasivaagide|I am hungry.
ನನಗೆ ಬಾಯಾರಿಕೆ ಆಗಿದೆ.|nanage baayaarike aagide|I am thirsty.
ಊಟ ತುಂಬಾ ರುಚಿಯಾಗಿದೆ.|ooTa tumbaa ruchiyaagide|The meal is very tasty.`,
      d: `A|ನೀವು ಏನು ತೆಗೆದುಕೊಳ್ಳುತ್ತೀರಿ?|neevu enu tegedukoLLuttiri?|What will you have?
B|ನನಗೆ ಒಂದು ಕಾಫಿ ಬೇಕು.|nanage ondu kaaphi beku|I would like a coffee.
A|ತಿನ್ನಲು ಏನು ಬೇಕು?|tinnalu enu beku?|And what would you like to eat?
B|ಎರಡು ದೋಸೆ ಮತ್ತು ಸಾಂಬಾರ್.|eraDu dose mattu saambaar|Two dosas and sambar.
A|ಸರಿ. ಇಗೋ.|sari. igo|Certainly. Here you are.` },
    { t: 'Colours', lvl: 'A1',
      tip: 'Colour words in Kannada are nouns and adjectives at once: ಕೆಂಪು ಚೀಲ (a red bag). To say "is red", add -aagide: ಕೆಂಪಾಗಿದೆ.',
      sound: '"ಹಳದಿ" has the curled-tongue "L": "ha-La-di". "ಬಿಳಿ" is "bi-Li". Practise the "L" slowly.',
      w: `ಕೆಂಪು|kempu|red
ನೀಲಿ|neeli|blue
ಹಸಿರು|hasiru|green
ಹಳದಿ|haLadi|yellow
ಕಪ್ಪು|kappu|black
ಬಿಳಿ|biLi|white
ಕಿತ್ತಳೆ|kittaLe|orange
ಗುಲಾಬಿ|gulaabi|pink
ನೇರಳೆ|neraLe|purple
ಕಂದು|kandu|brown
ಬೂದು|boodu|grey
ಬಣ್ಣ|baNNa|colour`,
      p: `ನಿನ್ನ ಇಷ್ಟದ ಬಣ್ಣ ಯಾವುದು?|ninna ishTada baNNa yaavudu?|What is your favourite colour?
ನನ್ನ ಇಷ್ಟದ ಬಣ್ಣ ನೀಲಿ.|nanna ishTada baNNa neeli|My favourite colour is blue.
ಆಕಾಶ ನೀಲಿಯಾಗಿದೆ.|aakaasha neeliyaagide|The sky is blue.
ನನ್ನ ಬಳಿ ಕೆಂಪು ಚೀಲ ಇದೆ.|nanna baLi kempu cheela ide|I have a red bag.`,
      d: `A|ನಿನ್ನ ಚೀಲ ಯಾವ ಬಣ್ಣ?|ninna cheela yaava baNNa?|What colour is your bag?
B|ಹಸಿರು ಮತ್ತು ಹಳದಿ.|hasiru mattu haLadi|Green and yellow.
A|ನನಗೆ ಕೆಂಪು ಇಷ್ಟ.|nanage kempu ishTa|I like red.
B|ಕೆಂಪು ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ.|kempu tumbaa chennaagide|Red is very nice.
A|ಧನ್ಯವಾದಗಳು!|dhanyavaadagaLu|Thank you!` },
    { t: 'Animals', lvl: 'A1',
      tip: 'To say you like something, say "nanage … ishTa" (to me … is liked). The plural of most nouns adds -gaLu: ಪ್ರಾಣಿಗಳು (animals).',
      sound: '"ಕುದುರೆ" is "ku-du-re". The "r" is a quick tap of the tongue. "ಹಕ್ಕಿ" has a doubled "k": "hak-ki".',
      w: `ನಾಯಿ|naayi|dog
ಬೆಕ್ಕು|bekku|cat
ಹಕ್ಕಿ|hakki|bird
ಮೀನು|meenu|fish
ಕುದುರೆ|kudure|horse
ಹಸು|hasu|cow
ಮೊಲ|mola|rabbit
ಆನೆ|aane|elephant
ಕೋತಿ|koti|monkey
ಸಿಂಹ|simha|lion
ಆಮೆ|aame|tortoise
ಪ್ರಾಣಿ|praaNi|animal`,
      p: `ನನಗೆ ಪ್ರಾಣಿಗಳು ಇಷ್ಟ.|nanage praaNigaLu ishTa|I like animals.
ನನ್ನ ಬಳಿ ಒಂದು ಚಿಕ್ಕ ನಾಯಿ ಇದೆ.|nanna baLi ondu chikka naayi ide|I have a small dog.
ಬೆಕ್ಕು ಮಲಗಿದೆ.|bekku malagide|The cat is sleeping.
ಆನೆ ತುಂಬಾ ದೊಡ್ಡದು.|aane tumbaa doDDadu|The elephant is very big.`,
      d: `A|ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಸಾಕುಪ್ರಾಣಿ ಇದೆಯೇ?|nimma maneyalli saakupraaNi ideye?|Do you have a pet at home?
B|ಹೌದು, ನನ್ನ ಬಳಿ ಒಂದು ಕಪ್ಪು ಬೆಕ್ಕು ಇದೆ.|haudu, nanna baLi ondu kappu bekku ide|Yes, I have a black cat.
A|ಅದರ ಹೆಸರೇನು?|adara hesarenu?|What is its name?
B|ಅದರ ಹೆಸರು ಮಿಮಿ.|adara hesaru mimi|Its name is Mimi.
A|ಅದು ತುಂಬಾ ಮುದ್ದಾಗಿದೆ!|adu tumbaa muddaagide|It is very cute!` },
    { t: 'Days and time', lvl: 'A1',
      tip: 'Kannada days end in -vaara: somavaara (Monday). "Gante" means both "hour" and "o clock", and "naaLe" means tomorrow.',
      sound: '"ಬೆಳಿಗ್ಗೆ" has the curled-tongue "L" and a doubled "g": "be-Lig-ge". "ಗಂಟೆ" is "gan-Te" with a curled-tongue "T".',
      w: `ಸೋಮವಾರ|somavaara|Monday
ಮಂಗಳವಾರ|mangaLavaara|Tuesday
ಬುಧವಾರ|budhavaara|Wednesday
ಗುರುವಾರ|guruvaara|Thursday
ಶುಕ್ರವಾರ|shukravaara|Friday
ಶನಿವಾರ|shanivaara|Saturday
ಭಾನುವಾರ|bhaanuvaara|Sunday
ಇಂದು|indu|today
ನಾಳೆ|naaLe|tomorrow
ನಿನ್ನೆ|ninne|yesterday
ಸಮಯ|samaya|time
ಬೆಳಿಗ್ಗೆ|beLigge|morning`,
      p: `ಇಂದು ಯಾವ ದಿನ?|indu yaava dina?|What day is it today?
ಈಗ ಎಂಟು ಗಂಟೆ.|iiga enTu ganTe|It is eight o'clock now.
ಎಷ್ಟು ಗಂಟೆಗೆ?|eshTu ganTege?|At what time?
ನಾಳೆ ಸಿಗೋಣ.|naaLe sigoNa|See you tomorrow.`,
      d: `A|ಇಂದು ಯಾವ ದಿನ?|indu yaava dina?|What day is it today?
B|ಇಂದು ಮಂಗಳವಾರ.|indu mangaLavaara|Today is Tuesday.
A|ಶಾಲೆ ಎಷ್ಟು ಗಂಟೆಗೆ ಶುರುವಾಗುತ್ತದೆ?|shaale eshTu ganTege shuruvaaguttade?|What time does school start?
B|ಎಂಟೂವರೆಗೆ.|enTuvarege|At half past eight.
A|ಸರಿ. ನಾಳೆ ಸಿಗೋಣ.|sari. naaLe sigoNa|OK. See you tomorrow.` },
    { t: 'At home', lvl: 'A1',
      tip: 'Add -alli to a word to mean "in": ಕೋಣೆಯಲ್ಲಿ (in the room). To say "under" use "keLage" after the word: ಮೇಜಿನ ಕೆಳಗೆ.',
      sound: '"ಬಾಗಿಲು" is "baa-gi-lu". "ಕಿಟಕಿ" is "ki-Ta-ki", with a curled-tongue "T" in the middle.',
      w: `ಕೋಣೆ|koNe|room
ಅಡುಗೆಮನೆ|aduge mane|kitchen
ಹಜಾರ|hajaara|living room, hall
ಸ್ನಾನದ ಮನೆ|snaanada mane|bathroom
ಬಾಗಿಲು|baagilu|door
ಕಿಟಕಿ|kiTaki|window
ಮೇಜು|meju|table
ಕುರ್ಚಿ|kurchi|chair
ಹಾಸಿಗೆ|haasige|bed
ತೋಟ|toTa|garden
ಒಳಗೆ|oLage|inside
ಕೆಳಗೆ|keLage|below, under`,
      p: `ಇದು ನನ್ನ ಕೋಣೆ.|idu nanna koNe|This is my room.
ಕೋಣೆಯಲ್ಲಿ ಒಂದು ಹಾಸಿಗೆ ಮತ್ತು ಒಂದು ಮೇಜು ಇದೆ.|koNeyalli ondu haasige mattu ondu meju ide|There is a bed and a table in the room.
ಬೆಕ್ಕು ಎಲ್ಲಿದೆ?|bekku ellide?|Where is the cat?
ಅದು ಮೇಜಿನ ಕೆಳಗೆ ಇದೆ.|adu mejina keLage ide|It is under the table.`,
      d: `A|ನನ್ನ ಕೀಲಿ ಎಲ್ಲಿದೆ?|nanna keeli ellide?|Where is my key?
B|ಅದು ಅಡುಗೆಮನೆಯಲ್ಲಿ ಇದೆ.|adu adugemaneyalli ide|It is in the kitchen.
A|ಮೇಜಿನ ಮೇಲೆಯೇ?|mejina meleye?|On the table?
B|ಇಲ್ಲ, ಕುರ್ಚಿಯ ಕೆಳಗೆ.|illa, kurchiya keLage|No, under the chair.
A|ಸಿಕ್ಕಿತು! ಧನ್ಯವಾದಗಳು.|sikkitu! dhanyavaadagaLu|Found it! Thank you.` },
    { t: 'Numbers 11 to 100 and money', lvl: 'A2',
      tip: 'Kannada tens end in -vattu or -attu: ippattu (20), moovattu (30). Say "roopaayi" for rupee. To ask the price, say "idara bele eshTu?".',
      sound: '"ನೂರು" is "noo-ru". The "r" is a quick tap. "ಐವತ್ತು" has a doubled "tt".',
      w: `ಹನ್ನೊಂದು|hannondu|eleven
ಹನ್ನೆರಡು|hanneraDu|twelve
ಹದಿನೈದು|hadinaidu|fifteen
ಇಪ್ಪತ್ತು|ippattu|twenty
ಮೂವತ್ತು|moovattu|thirty
ನಲವತ್ತು|nalavattu|forty
ಐವತ್ತು|aivattu|fifty
ಅರವತ್ತು|aravattu|sixty
ಎಪ್ಪತ್ತು|eppattu|seventy
ಎಂಬತ್ತು|embattu|eighty
ನೂರು|nooru|one hundred
ರೂಪಾಯಿ|roopaayi|rupee`,
      p: `ಇದು ಇಪ್ಪತ್ತು ರೂಪಾಯಿ.|idu ippattu roopaayi|This is twenty rupees.
ಇದು ತುಂಬಾ ದುಬಾರಿ.|idu tumbaa dubaari|This is very expensive.
ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ.|svalpa kaDime maaDi|Please reduce it a little.
ನಾನು ನಗದು ಕೊಡುತ್ತೇನೆ.|naanu nagadu koduttene|I will pay in cash.`,
      d: `A|ಅಣ್ಣ, ಈ ಪುಸ್ತಕದ ಬೆಲೆ ಎಷ್ಟು?|aNNa, ii pustakada bele eshTu?|Brother, how much is this book?
B|ಹದಿನೈದು ರೂಪಾಯಿ.|hadinaidu roopaayi|Fifteen rupees.
A|ಈ ನೋಟ್‌ಬುಕ್?|ii nootbuk?|And this notebook?
B|ಇಪ್ಪತ್ತೈದು ರೂಪಾಯಿ.|ippattaidu roopaayi|Twenty-five rupees.
A|ಎರಡೂ ಕೊಡಿ.|eraDoo koDi|Please give me both.` },
    { t: 'Shopping', lvl: 'A2',
      tip: 'To ask for something in a shop, say "nanage … beku". To ask if they have it, say "ide-ya?" meaning "is it there?".',
      sound: '"ಅಂಗಡಿ" is "an-ga-Di" with a curled-tongue "D". "ಅಂಗಿ" is "an-gi".',
      w: `ಅಂಗಡಿ|angaDi|shop
ಸಂತೆ|sante|market
ಕೊಳ್ಳಲು|koLLalu|to buy
ಮಾರಲು|maaralu|to sell
ದುಬಾರಿ|dubaari|expensive
ಅಗ್ಗ|agga|cheap
ಗಾತ್ರ|gaatra|size
ಚೀಲ|cheela|bag
ಶೂ|shoo|shoes
ಅಂಗಿ|angi|shirt
ಪ್ಯಾಂಟ್|pyaanT|trousers
ಬಟ್ಟೆ|baTTe|clothes`,
      p: `ನನಗೆ ಒಂದು ನೀಲಿ ಅಂಗಿ ಬೇಕು.|nanage ondu neeli angi beku|I want a blue shirt.
ಇದು ದೊಡ್ಡ ಗಾತ್ರದಲ್ಲಿ ಇದೆಯೇ?|idu doDDa gaatradalli ideye?|Is this available in a bigger size?
ನಾನು ಸುಮ್ಮನೆ ನೋಡುತ್ತಿದ್ದೇನೆ.|naanu summane noduttiddene|I am just looking.
ಇದು ಎಷ್ಟು?|idu eshTu?|How much is this?`,
      d: `A|ಬನ್ನಿ, ಏನು ಬೇಕು?|banni, enu beku?|Come in, what do you need?
B|ನನ್ನ ಮಗಳಿಗೆ ಒಂದು ಲಂಗ ಬೇಕು.|nanna magaLige ondu langa beku|I need a skirt for my daughter.
A|ಯಾವ ಗಾತ್ರ?|yaava gaatra?|What size?
B|ಎಂಟು ವರ್ಷದವರಿಗೆ.|enTu varshadavarige|For an eight-year-old.
A|ಈ ಗುಲಾಬಿ ಲಂಗ ನೋಡಿ. ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ.|ii gulaabi langa noDi. tumbaa chennaagide|Look at this pink skirt. It is very nice.` },
    { t: 'Fruit and vegetables', lvl: 'A2',
      tip: 'In the market, say "ondu kilo … koDi" (please give one kilo of …). "ashTe saaku" means "that is enough".',
      sound: '"ಈರುಳ್ಳಿ" has a curled-tongue "LL" in the middle: "ii-ruL-Li". "ಬಾಳೆಹಣ್ಣು" has a curled-tongue "N": "baa-Le-haN-Nu".',
      w: `ಸೇಬು|sebu|apple
ಬಾಳೆಹಣ್ಣು|baaLehaNNu|banana
ಕಿತ್ತಳೆ ಹಣ್ಣು|kittaLe haNNu|orange fruit
ಮಾವಿನಹಣ್ಣು|maavinahaNNu|mango
ದ್ರಾಕ್ಷಿ|draakshi|grapes
ಟೊಮೆಟೊ|tomeTo|tomato
ಆಲೂಗಡ್ಡೆ|aaloogaDDe|potato
ಈರುಳ್ಳಿ|iiruLLi|onion
ಕ್ಯಾರೆಟ್|kyaareT|carrot
ಎಲೆಕೋಸು|elekosu|cabbage
ಬೆಂಡೆಕಾಯಿ|benDekaayi|okra
ಕಿಲೋ|kilo|kilo`,
      p: `ಒಂದು ಕಿಲೋ ಟೊಮೆಟೊ ಕೊಡಿ.|ondu kilo tomeTo koDi|Please give me a kilo of tomatoes.
ಈ ಸೇಬುಗಳು ತಾಜಾ ಇವೆ.|ii sebugaLu taajaa ive|These apples are fresh.
ನನಗೆ ಮಾವಿನಹಣ್ಣು ತುಂಬಾ ಇಷ್ಟ.|nanage maavinahaNNu tumbaa ishTa|I like mangoes very much.
ಅಷ್ಟೇ ಸಾಕು.|ashTe saaku|That is enough.`,
      d: `A|ಬನ್ನಿ ಅಮ್ಮ, ಏನು ಬೇಕು?|banni amma, enu beku?|Come, madam, what do you need?
B|ಎರಡು ಕಿಲೋ ಸೇಬು ಮತ್ತು ಒಂದು ಕಿಲೋ ಕ್ಯಾರೆಟ್.|eraDu kilo sebu mattu ondu kilo kyaareT|Two kilos of apples and a kilo of carrots.
A|ಇನ್ನೇನಾದರೂ?|innenaadaroo?|Anything else?
B|ಇಲ್ಲ, ಅಷ್ಟೇ. ಎಷ್ಟಾಯಿತು?|illa, ashTe. eshTaayitu?|No, that is all. How much is it?
A|ಮುನ್ನೂರು ರೂಪಾಯಿ.|munnooru roopaayi|Three hundred rupees.` },
    { t: 'Body and health', lvl: 'A2',
      tip: 'To say something hurts, say "nanage … novu" (to me … pain): ತಲೆನೋವು is a headache. "Novu" means pain.',
      sound: '"ಹೊಟ್ಟೆ" has a curled-tongue doubled "TT": "hoT-Te". "ಹಲ್ಲು" is "hal-lu".',
      w: `ತಲೆ|tale|head
ಕೈ|kai|hand
ಕಾಲು|kaalu|foot, leg
ಹೊಟ್ಟೆ|hoTTe|stomach
ಬೆನ್ನು|bennu|back
ಕಣ್ಣು|kaNNu|eye
ಬಾಯಿ|baayi|mouth
ಮೂಗು|moogu|nose
ಕಿವಿ|kivi|ear
ಹಲ್ಲು|hallu|tooth
ವೈದ್ಯರು|vaidyaru|doctor
ಹುಷಾರಿಲ್ಲ|hushaarilla|unwell`,
      p: `ನನಗೆ ತಲೆನೋವು.|nanage talenovu|I have a headache.
ನನಗೆ ಹುಷಾರಿಲ್ಲ.|nanage hushaarilla|I am not well.
ನನಗೆ ಜ್ವರ ಇದೆ.|nanage jvara ide|I have a fever.
ನಾನು ವೈದ್ಯರ ಬಳಿ ಹೋಗಬೇಕು.|naanu vaidyara baLi hogabeku|I must go to the doctor.`,
      d: `A|ಏನಾಯಿತು? ನೀನು ಚೆನ್ನಾಗಿಲ್ಲ.|enaayitu? neenu chennaagilla|What happened? You do not look well.
B|ನಿನ್ನೆಯಿಂದ ನನಗೆ ಹೊಟ್ಟೆ ನೋವು.|ninneyinda nanage hoTTe novu|I have had stomach pain since yesterday.
A|ನಿನಗೆ ಜ್ವರ ಇದೆಯೇ?|ninage jvara ideye?|Do you have a fever?
B|ಇಲ್ಲ, ಆದರೆ ಆಯಾಸ ಆಗಿದೆ.|illa, aadare aayaasa aagide|No, but I feel tired.
A|ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೋ, ನೀರು ಕುಡಿ.|vishraanti tegedukO, neeru kuDi|Rest and drink water.` },
    { t: 'School and work', lvl: 'A2',
      tip: 'Say "naanu … taragatiyalli oduttene" (I study in class …). For a job, say the job word with the person: "nanna amma vaidyaru" (my mother is a doctor).',
      sound: '"ಕಚೇರಿ" is "ka-che-ri". "ಶಿಕ್ಷಕರು" has the sound "kSh": "shik-sha-ka-ru".',
      w: `ಶಾಲೆ|shaale|school
ತರಗತಿ|taragati|class
ಶಿಕ್ಷಕರು|shikshakaru|teacher
ವಿದ್ಯಾರ್ಥಿ|vidyaarthi|student
ಪುಸ್ತಕ|pustaka|book
ನೋಟ್‌ಬುಕ್|nootbuk|notebook
ಪೆನ್|pen|pen
ಕೆಲಸ|kelasa|work, job
ಕಚೇರಿ|kacheri|office
ಇಂಜಿನಿಯರ್|injiniyar|engineer
ಓದಲು|odalu|to read, to study
ಕೆಲಸ ಮಾಡಲು|kelasa maaDalu|to work`,
      p: `ನಾನು ಐದನೇ ತರಗತಿಯಲ್ಲಿ ಓದುತ್ತೇನೆ.|naanu aidane taragatiyalli oduttene|I study in class five.
ನನ್ನ ಅಮ್ಮ ವೈದ್ಯರು.|nanna amma vaidyaru|My mother is a doctor.
ನನ್ನ ಅಪ್ಪ ಕಚೇರಿಯಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಾರೆ.|nanna appa kacheriyalli kelasa maaDuttaare|My father works in an office.
ನನಗೆ ಕನ್ನಡ ಕಲಿಯುವುದು ಇಷ್ಟ.|nanage kannaDa kaliyuvudu ishTa|I enjoy learning Kannada.`,
      d: `A|ನಿನಗೆ ಶಾಲೆ ಇಷ್ಟವೇ?|ninage shaale ishTave?|Do you like school?
B|ಹೌದು, ನನಗೆ ಗಣಿತ ಮತ್ತು ಆಟ ಇಷ್ಟ.|haudu, nanage gaNita mattu aaTa ishTa|Yes, I like maths and games.
A|ನಿನ್ನ ಅಪ್ಪ ಏನು ಕೆಲಸ ಮಾಡುತ್ತಾರೆ?|ninna appa enu kelasa maaDuttaare?|What work does your father do?
B|ಅವರು ಇಂಜಿನಿಯರ್.|avaru injiniyar|He is an engineer.
A|ಅದು ಆಸಕ್ತಿದಾಯಕ.|adu aasaktidaayaka|That is interesting.` },
    { t: 'Weather and seasons', lvl: 'A2',
      tip: 'Say "maLe baruttide" for "it is raining" (rain is coming). The seasons are besige (summer), maLegaala (rainy season) and chaLigaala (winter).',
      sound: '"ಮಳೆ" has the curled-tongue "L": "ma-Le". "ಗಾಳಿ" is "gaa-Li". "ಚಳಿ" is "cha-Li".',
      w: `ಹವಾಮಾನ|havaamaana|weather
ಬಿಸಿಲು|bisilu|sunshine
ಮಳೆ|maLe|rain
ಹಿಮ|hima|snow, frost
ಗಾಳಿ|gaaLi|wind
ಮೋಡ|moDa|cloud
ಬಿಸಿ|bisi|hot
ಚಳಿ|chaLi|cold
ಬೇಸಿಗೆ|besige|summer
ಚಳಿಗಾಲ|chaLigaala|winter
ಮಳೆಗಾಲ|maLegaala|rainy season
ವಸಂತ|vasanta|spring`,
      p: `ಇಂದು ಹವಾಮಾನ ಹೇಗಿದೆ?|indu havaamaana hegide?|What is the weather like today?
ಇಂದು ತುಂಬಾ ಬಿಸಿಲು.|indu tumbaa bisilu|It is very sunny and hot today.
ಮಳೆ ಬರುತ್ತಿದೆ.|maLe baruttide|It is raining.
ನನಗೆ ಚಳಿಗಾಲ ಇಷ್ಟ.|nanage chaLigaala ishTa|I like winter.`,
      d: `A|ಬೆಂಗಳೂರಿನಲ್ಲಿ ಹವಾಮಾನ ಹೇಗಿರುತ್ತದೆ?|bengaLoorinalli havaamaana hegiruttade?|What is the weather like in Bengaluru?
B|ಇಲ್ಲಿ ಹವಾಮಾನ ಹಿತವಾಗಿರುತ್ತದೆ, ಆದರೆ ಮಳೆಗಾಲದಲ್ಲಿ ಮಳೆ ಬರುತ್ತದೆ.|illi havaamaana hitavaagiruttade, aadare maLegaaladalli maLe baruttade|The weather here is pleasant, but it rains in the rainy season.
A|ದೆಹಲಿಯಲ್ಲಿ?|dehaliyalli?|And in Delhi?
B|ಅಲ್ಲಿ ಚಳಿಗಾಲದಲ್ಲಿ ತುಂಬಾ ಚಳಿ.|alli chaLigaaladalli tumbaa chaLi|There it is very cold in winter.
A|ನನಗೆ ವಸಂತ ಎಲ್ಲಕ್ಕಿಂತ ಇಷ್ಟ.|nanage vasanta ellakkinta ishTa|I like spring best of all.` },
    { t: 'Travel and transport', lvl: 'A2',
      tip: 'Add -inalli after the vehicle to mean "by": railinalli (by train), bassinalli (by bus). In daily speech people also say "train" and "bus".',
      sound: '"ಟಿಕೆಟ್" is "ti-keT". "ನಿಲ್ದಾಣ" is "nil-daa-Na", with a curled-tongue "N" at the end.',
      w: `ರೈಲು|railu|train
ಬಸ್ಸು|bassu|bus
ಕಾರು|kaaru|car
ಸೈಕಲ್|saikal|bicycle
ವಿಮಾನ|vimaana|aeroplane
ದೋಣಿ|doNi|boat
ಟಿಕೆಟ್|tikeT|ticket
ರೈಲು ನಿಲ್ದಾಣ|railu nildaaNa|railway station
ವಿಮಾನ ನಿಲ್ದಾಣ|vimaana nildaaNa|airport
ಪ್ರಯಾಣ|prayaaNa|journey
ಹೋಗಲು|hogalu|to go
ತಲುಪಲು|talupalu|to arrive`,
      p: `ನಾನು ರೈಲಿನಲ್ಲಿ ಹೋಗುತ್ತೇನೆ.|naanu railinalli hoguttene|I go by train.
ಮೈಸೂರಿಗೆ ಒಂದು ಟಿಕೆಟ್ ಕೊಡಿ.|maisoorige ondu tikeT koDi|Please give me a ticket to Mysuru.
ರೈಲು ಒಂಬತ್ತು ಗಂಟೆಗೆ ಹೊರಡುತ್ತದೆ.|railu ombattu ganTege horaduttade|The train leaves at nine o'clock.
ರೈಲು ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?|railu nildaaNa ellide?|Where is the railway station?`,
      d: `A|ಮೈಸೂರಿಗೆ ಎರಡು ಟಿಕೆಟ್ ಕೊಡಿ.|maisoorige eraDu tikeT koDi|Two tickets to Mysuru, please.
B|ಇಗೋ. ನೂರು ರೂಪಾಯಿ.|igo. nooru roopaayi|Here you are. One hundred rupees.
A|ರೈಲು ಯಾವ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ನಿಂದ ಹೊರಡುತ್ತದೆ?|railu yaava plaaTphaarminda horaduttade?|From which platform does the train leave?
B|ಮೂರನೇ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ನಿಂದ.|mooraneee plaaTphaarminda|From the third platform.
A|ಧನ್ಯವಾದಗಳು!|dhanyavaadagaLu|Thank you!` },
    { t: 'Directions and town', lvl: 'A2',
      tip: 'Start with "kshamisi" (excuse me). "eDa" is left, "bala" is right, "nera" is straight. Add -kke to say "to": eDakke (to the left).',
      sound: '"ಆಸ್ಪತ್ರೆ" is "aas-pat-re". "ಉದ್ಯಾನ" is "ud-yaa-na".',
      w: `ನಗರ|nagara|city, town
ರಸ್ತೆ|raste|road
ಎಡ|eDa|left
ಬಲ|bala|right
ನೇರ|nera|straight
ಹತ್ತಿರ|hattira|near
ದೂರ|doora|far
ಬ್ಯಾಂಕ್|byaank|bank
ಔಷಧಿ ಅಂಗಡಿ|aushadhi angaDi|pharmacy
ಆಸ್ಪತ್ರೆ|aaspatre|hospital
ಉದ್ಯಾನ|udyaana|park
ಹೋಟೆಲ್|hoTel|restaurant, eating place`,
      p: `ಕ್ಷಮಿಸಿ, ಆಸ್ಪತ್ರೆ ಎಲ್ಲಿದೆ?|kshamisi, aaspatre ellide?|Excuse me, where is the hospital?
ಎಡಕ್ಕೆ ತಿರುಗಿ.|eDakke tirugi|Turn left.
ನೇರವಾಗಿ ಹೋಗಿ.|neravaagi hogi|Go straight.
ಅದು ಹತ್ತಿರದಲ್ಲೇ ಇದೆ.|adu hattiradalle ide|It is quite near.`,
      d: `A|ಕ್ಷಮಿಸಿ, ಔಷಧಿ ಅಂಗಡಿ ಎಲ್ಲಿದೆ?|kshamisi, aushadhi angaDi ellide?|Excuse me, where is the pharmacy?
B|ನೇರವಾಗಿ ಹೋಗಿ, ಆಮೇಲೆ ಬಲಕ್ಕೆ ತಿರುಗಿ.|neravaagi hogi, aamele balakke tirugi|Go straight, then turn right.
A|ದೂರವೇ?|doorave?|Is it far?
B|ಇಲ್ಲ, ಐದು ನಿಮಿಷ ಅಷ್ಟೇ.|illa, aidu nimisha ashTe|No, only five minutes.
A|ತುಂಬಾ ಧನ್ಯವಾದಗಳು!|tumbaa dhanyavaadagaLu|Thank you very much!` },
    { t: 'Daily actions', lvl: 'A2',
      tip: 'Kannada verbs have a base form ending in -alu (maaDalu, to do). For "I", change it to -utteene: maaDuttene (I do). For "he": maaDuttaane.',
      sound: '"ತಿನ್ನಲು" has a doubled "n": "tin-na-lu". "ಮಲಗಲು" is "ma-la-ga-lu". Say all the vowels clearly.',
      w: `ಮಾತನಾಡಲು|maatanaaDalu|to speak
ತಿನ್ನಲು|tinnalu|to eat
ಕುಡಿಯಲು|kuDiyalu|to drink
ಮಲಗಲು|malagalu|to sleep
ಆಡಲು|aaDalu|to play
ಓದಲು|odalu|to read, to study
ಬರೆಯಲು|bareyalu|to write
ಕೇಳಲು|keLalu|to listen
ನೋಡಲು|noDalu|to see, to watch
ಹೋಗಲು|hogalu|to go
ಬರಲು|baralu|to come
ಮಾಡಲು|maaDalu|to do`,
      p: `ನಾನು ಬೆಳಿಗ್ಗೆ ಏಳು ಗಂಟೆಗೆ ಏಳುತ್ತೇನೆ.|naanu beLigge eLu ganTege eLuttene|I get up at seven in the morning.
ನಾನು ನಡೆದು ಶಾಲೆಗೆ ಹೋಗುತ್ತೇನೆ.|naanu naDedu shaalege hoguttene|I walk to school.
ನಾವು ಫುಟ್ಬಾಲ್ ಆಡುತ್ತೇವೆ.|naavu phuTbaal aaDuttEve|We play football.
ಅವನು ಪುಸ್ತಕ ಓದುತ್ತಿದ್ದಾನೆ.|avanu pustaka oduttiddaane|He is reading a book.`,
      d: `A|ನೀನು ಸಂಜೆ ಏನು ಮಾಡುತ್ತೀಯ?|neenu sanje enu maaDuttiya?|What do you do in the evening?
B|ಮೊದಲು ಹೋಮ್‌ವರ್ಕ್ ಮಾಡುತ್ತೇನೆ, ಆಮೇಲೆ ಆಡುತ್ತೇನೆ.|modalu homvark maaDuttene, aamele aaDuttene|First I do homework, then I play.
A|ನೀನು ಟಿವಿ ನೋಡುತ್ತೀಯಾ?|neenu Tivi noDuttiyaa?|Do you watch TV?
B|ಸ್ವಲ್ಪ, ಆದರೆ ಓದುವುದು ಹೆಚ್ಚು ಇಷ್ಟ.|svalpa, aadare oduvudu hechchu ishTa|A little, but I like reading more.
A|ನನಗೂ ಹಾಗೆಯೇ.|nanagoo haageye|Me too.` },
    { t: 'Asking questions', lvl: 'A2',
      tip: 'To make a yes or no question, add -aa or -ve at the end: "neenu baruttiyaa?" (will you come?). Question words usually come near the start.',
      sound: 'Raise your voice at the end of a yes or no question. The ending "-aa" is long.',
      w: `ಯಾರು|yaaru|who
ಏನು|enu|what
ಎಲ್ಲಿ|elli|where
ಯಾವಾಗ|yaavaaga|when
ಏಕೆ|eke|why
ಹೇಗೆ|hege|how
ಎಷ್ಟು|eshTu|how much, how many
ಯಾವುದು|yaavudu|which
ಏಕೆಂದರೆ|ekendare|because
ಬಹುಶಃ|bahushaha|maybe
ನಿಜವಾಗಿಯೂ|nijavaagiyoo|really
ಎಲ್ಲಿಂದ|ellinda|from where`,
      p: `ಇದು ಏನು?|idu enu?|What is this?
ನೀನು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತೀಯ?|neenu elli vaasisuttiya?|Where do you live?
ನೀನು ಏಕೆ ಅಳುತ್ತಿದ್ದೀಯ?|neenu eke aLuttiddiya?|Why are you crying?
ನೀನು ನನ್ನ ಜೊತೆ ಬರುತ್ತೀಯಾ?|neenu nanna jote baruttiyaa?|Will you come with me?`,
      d: `A|ನಾಳೆ ನೀನು ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತೀಯ?|naaLe neenu ellige hogutteeya?|Where are you going tomorrow?
B|ನಾನು ನನ್ನ ತಂಗಿಯ ಜೊತೆ ಉದ್ಯಾನಕ್ಕೆ ಹೋಗುತ್ತೇನೆ.|naanu nanna tangiya jote udyaanakke hoguttene|I am going to the park with my younger sister.
A|ಉದ್ಯಾನಕ್ಕೆ ಏಕೆ?|udyaanakke eke?|Why the park?
B|ಏಕೆಂದರೆ ನಾಳೆ ನನ್ನ ಹುಟ್ಟುಹಬ್ಬ.|ekendare naaLe nanna huTTuhabba|Because tomorrow is my birthday.
A|ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು!|huTTuhabbada shubhaashayagaLu|Happy birthday!` },
    { t: 'What I did', lvl: 'B1',
      tip: 'The past adds -de or -ide for "I": tinde (I ate), noDide (I saw), hOde (I went). The ending stays much the same for most verbs.',
      sound: '"ಹೋದೆ" is "ho-de" with a long "o". Be careful not to shorten the first vowel.',
      w: `ನಿನ್ನೆ|ninne|yesterday
ಕಳೆದ ವಾರ|kaLeda vaara|last week
ನಾನು ತಿಂದೆ|naanu tinde|I ate
ನಾನು ಆಡಿದೆ|naanu aaDide|I played
ನಾನು ನೋಡಿದೆ|naanu noDide|I saw
ನಾನು ಮಾಡಿದೆ|naanu maaDide|I did
ನಾನು ಹೋದೆ|naanu hode|I went
ನಾನು ಇದ್ದೆ|naanu idde|I stayed, I was
ನಾನು ಕೊಂಡೆ|naanu konde|I bought
ನಾನು ಮಲಗಿದೆ|naanu malagide|I slept
ಈಗಾಗಲೇ|iigaagale|already
ನಂತರ|nantara|then, afterwards`,
      p: `ನಿನ್ನೆ ನಾನು ಸಂತೆಗೆ ಹೋದೆ.|ninne naanu santege hode|Yesterday I went to the market.
ನಾನು ಒಂದು ಸಿನಿಮಾ ನೋಡಿದೆ.|naanu ondu sinimaa noDide|I watched a film.
ನೀನು ಏನು ಮಾಡಿದೆ?|neenu enu maaDide?|What did you do?
ನಾವು ಚೆನ್ನಾಗಿ ಊಟ ಮಾಡಿದೆವು.|naavu chennaagi ooTa maaDidevu|We ate well.`,
      d: `A|ವಾರಾಂತ್ಯದಲ್ಲಿ ನೀನು ಏನು ಮಾಡಿದೆ?|vaaraantyadalli neenu enu maaDide?|What did you do at the weekend?
B|ಶನಿವಾರ ನಾನು ಅಜ್ಜಿಯ ಮನೆಗೆ ಹೋದೆ.|shanivaara naanu ajjiya manege hode|On Saturday I went to my grandmother's house.
A|ನೀವು ಏನು ತಿಂದಿರಿ?|neevu enu tindiri?|What did you eat?
B|ಅನ್ನ, ಸಾರು ಮತ್ತು ತರಕಾರಿ.|anna, saaru mattu tarakaari|Rice, rasam and vegetables.
A|ಕೇಳಲು ಚೆನ್ನಾಗಿದೆ.|keLalu chennaagide|That sounds nice.` },
    { t: 'Plans for the future', lvl: 'B1',
      tip: 'The future uses the same -uttene ending as the present: "naaLe hoguttene" (I will go tomorrow). A time word like "naaLe" makes it clear.',
      sound: '"ಭವಿಷ್ಯ" has a breathy "bh": "bha-vish-ya". Let a small puff of air out after the "b".',
      w: `ಶೀಘ್ರದಲ್ಲೇ|sheeghradalle|soon
ಮುಂದಿನ ವಾರ|mundina vaara|next week
ನಾನು ಹೋಗುತ್ತೇನೆ|naanu hoguttene|I will go
ನೀನು ಹೋಗುತ್ತೀಯ|neenu hogutteeya|you will go
ಅವನು ಹೋಗುತ್ತಾನೆ|avanu hoguttaane|he will go
ನಾವು ಹೋಗುತ್ತೇವೆ|naavu hoguttEve|we will go
ಬಯಸಲು|bayasalu|to want
ಸಾಧ್ಯ|saadhya|possible, can
ಯೋಜನೆ|yojane|plan
ಭವಿಷ್ಯ|bhavishya|future
ಭರವಸೆ ಇದೆ|bharavase ide|I hope
ಕನಸು|kanasu|dream`,
      p: `ನಾಳೆ ನಾನು ನನ್ನ ಸ್ನೇಹಿತನನ್ನು ಭೇಟಿಯಾಗುತ್ತೇನೆ.|naaLe naanu nanna snehitananu bhetiyaaguttene|Tomorrow I will meet my friend.
ಬೇಸಿಗೆಯಲ್ಲಿ ನಾವು ಪ್ರವಾಸ ಹೋಗುತ್ತೇವೆ.|besigeyalli naavu pravaasa hoguttEve|We will go on a trip in summer.
ನಾನು ವೈದ್ಯನಾಗಲು ಬಯಸುತ್ತೇನೆ.|naanu vaidyanaagalu bayasuttene|I want to become a doctor.
ಹವಾಮಾನ ಚೆನ್ನಾಗಿರುತ್ತದೆ ಎಂದು ಭರವಸೆ ಇದೆ.|havaamaana chennaagiruttade endu bharavase ide|I hope the weather will be good.`,
      d: `A|ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ನೀನು ಏನು ಮಾಡುತ್ತೀಯ?|besige rajeyalli neenu enu maaDuttiya?|What will you do in the summer holidays?
B|ನಾವು ಮೈಸೂರಿಗೆ ಹೋಗುತ್ತೇವೆ.|naavu maisoorige hoguttEve|We will go to Mysuru.
A|ನೀವು ಅರಮನೆ ನೋಡುತ್ತೀರಾ?|neevu aramane noDuttiraa?|Will you see the palace?
B|ಹೌದು, ಚಾಮುಂಡಿ ಬೆಟ್ಟಕ್ಕೂ ಹೋಗುತ್ತೇವೆ.|haudu, chaamunDi beTTakkoo hoguttEve|Yes, and we will go to Chamundi Hills too.
A|ಎಷ್ಟು ಖುಷಿ!|eshTu khushi|How happy!` },
    { t: 'Feelings and opinions', lvl: 'B1',
      tip: 'To say how you feel, use the noun with -vaagiddene: "santoshavaagiddene" (I am happy). To give an opinion, say "nanna abhipraayadalli" (in my opinion).',
      sound: '"ಸಂತೋಷ" has a nasal "n" before the "t": "san-to-sha". "ಅಭಿಪ್ರಾಯ" has a breathy "bh": "a-bhi-praa-ya".',
      w: `ಸಂತೋಷ|santosha|joy, happiness
ದುಃಖ|duHkha|sadness
ಕೋಪ|kopa|anger
ಆಯಾಸ|aayaasa|tiredness
ಚಿಂತೆ|chinte|worry
ಹೆಮ್ಮೆ|hemme|pride
ಉತ್ಸಾಹ|utsaaha|excitement
ನನಗೆ ಅನಿಸುತ್ತದೆ|nanage anisuttade|I feel that, I think
ನನ್ನ ಅಭಿಪ್ರಾಯದಲ್ಲಿ|nanna abhipraayadalli|in my opinion
ಒಪ್ಪುತ್ತೇನೆ|opputtene|I agree
ಒಪ್ಪುವುದಿಲ್ಲ|oppuvudilla|I do not agree
ಸರಿ|sari|OK, right`,
      p: `ನಾನು ಇಂದು ತುಂಬಾ ಸಂತೋಷವಾಗಿದ್ದೇನೆ.|naanu indu tumbaa santoshavaagiddene|I am very happy today.
ನನ್ನ ಅಭಿಪ್ರಾಯದಲ್ಲಿ ಇದು ಒಳ್ಳೆಯ ಯೋಚನೆ.|nanna abhipraayadalli idu oLLeya yochane|In my opinion this is a good idea.
ನಾನು ಒಪ್ಪುವುದಿಲ್ಲ.|naanu oppuvudilla|I do not agree.
ನಿನಗೆ ಹೇಗನಿಸುತ್ತಿದೆ?|ninage heganisuttide?|How are you feeling?`,
      d: `A|ಇಂದು ನಿನಗೆ ಹೇಗನಿಸುತ್ತಿದೆ?|indu ninage heganisuttide?|How are you feeling today?
B|ಪರೀಕ್ಷೆಯ ಬಗ್ಗೆ ನನಗೆ ಸ್ವಲ್ಪ ಚಿಂತೆ.|pareekSheya bagge nanage svalpa chinte|I am a little worried about the exam.
A|ನೀನು ಚೆನ್ನಾಗಿ ಓದಿದ್ದೀಯಲ್ಲವೇ?|neenu chennaagi odiddiyallave?|You have studied well, have you not?
B|ಹೌದು, ಎಲ್ಲಾ ಚೆನ್ನಾಗಿ ಆಗುತ್ತದೆ ಅನಿಸುತ್ತದೆ.|haudu, ellaa chennaagi aaguttade anisuttade|Yes, I think everything will go well.
A|ನೀನು ಗೆಲ್ಲುತ್ತೀಯ ಎಂದು ನನಗೆ ನಂಬಿಕೆ ಇದೆ.|neenu gelluttiya endu nanage nambike ide|I am sure you will succeed.` },
    { t: 'Restaurant and hotel', lvl: 'B1',
      tip: 'In a restaurant, call the waiter with "anna" or "sir". "Sasyaahaari" means vegetarian. Ask for the bill with "dayavittu bil tanni".',
      sound: '"ಕಾದಿರಿಸುವಿಕೆ" is a long word: "kaa-di-ri-su-vi-ke". Say it in small pieces first.',
      w: `ಮುಂಗಡ ಕಾದಿರಿಸುವಿಕೆ|mungaDa kaadirisuvike|booking
ಇಬ್ಬರಿಗೆ ಮೇಜು|ibbarige meju|a table for two
ಮೆನು|menu|menu
ಮುಖ್ಯ ಊಟ|mukhya ooTa|main course
ಸಿಹಿ ತಿಂಡಿ|sihi tiNDi|dessert
ಬಿಲ್|bil|bill
ಕೋಣೆ|koNe|room
ಕೀಲಿ|keeli|key
ಬೆಳಗಿನ ಉಪಾಹಾರ|beLagina upaahaara|breakfast
ಸಸ್ಯಾಹಾರಿ|sasyaahaari|vegetarian
ಅಲರ್ಜಿ|alarji|allergy
ತಟ್ಟೆ|taTTe|plate`,
      p: `ನಾಲ್ಕು ಜನರಿಗೆ ಒಂದು ಮೇಜು ಬೇಕು.|naalku janarige ondu meju beku|I need a table for four people.
ನಾನು ಸಸ್ಯಾಹಾರಿ.|naanu sasyaahaari|I am vegetarian.
ದಯವಿಟ್ಟು ಬಿಲ್ ತನ್ನಿ.|dayavittu bil tanni|Please bring the bill.
ನಾನು ಒಂದು ಕೋಣೆ ಕಾದಿರಿಸಿದ್ದೇನೆ.|naanu ondu koNe kaadirisiddene|I have booked a room.`,
      d: `A|ನಮಸ್ಕಾರ. ನೀವು ಮುಂಗಡ ಕಾದಿರಿಸಿದ್ದೀರಾ?|namaskaara. neevu mungaDa kaadirisiddiraa?|Hello. Have you booked?
B|ಹೌದು, ಶರ್ಮಾ ಅವರ ಹೆಸರಿನಲ್ಲಿ, ನಾಲ್ಕು ಜನರಿಗೆ.|haudu, sharmaa avara hesarinalli, naalku janarige|Yes, in the name of Sharma, for four people.
A|ಇತ್ತ ಬನ್ನಿ. ಇಗೋ ಮೆನು.|itta banni. igo menu|Come this way. Here is the menu.
B|ನಾವು ಸಸ್ಯಾಹಾರಿಗಳು. ನೀವು ಏನು ಸೂಚಿಸುತ್ತೀರಿ?|naavu sasyaahaarigaLu. neevu enu soochisuttiri?|We are vegetarian. What do you suggest?
A|ಬಿಸಿಬೇಳೆ ಬಾತ್ ಮತ್ತು ದೋಸೆ ಚೆನ್ನಾಗಿರುತ್ತದೆ.|bisibeLe baat mattu dose chennaagiruttade|The bisi bele bath and dosa are very good.` },
    { t: 'Festivals and culture', lvl: 'B1',
      tip: 'Say "shubhaashayagaLu" (good wishes) after a festival name: "Deepaavali habbada shubhaashayagaLu!" Ugadi is the Kannada new year and Sankranti is the harvest festival.',
      sound: '"ಹಬ್ಬ" has a doubled "b": "hab-ba". "ಸಂಕ್ರಾಂತಿ" has a nasal "n" and a long "aa": "san-kraan-ti".',
      w: `ಹಬ್ಬ|habba|festival
ದೀಪಾವಳಿ|deepaavaLi|Diwali
ಸಂಕ್ರಾಂತಿ|sankraanti|Sankranti
ಯುಗಾದಿ|yugaadi|Ugadi, new year
ಕ್ರಿಸ್ಮಸ್|krismas|Christmas
ಹುಟ್ಟುಹಬ್ಬ|huTTuhabba|birthday
ಉಡುಗೊರೆ|uDugore|gift
ಸಂಗೀತ|sangeeta|music
ನೃತ್ಯ|nritya|dance
ಪಟಾಕಿ|paTaaki|firecracker
ಆಚರಿಸಲು|aacharisalu|to celebrate
ಸಂಪ್ರದಾಯ|sampradaaya|tradition`,
      p: `ದೀಪಾವಳಿ ಹಬ್ಬದ ಶುಭಾಶಯಗಳು!|deepaavaLi habbada shubhaashayagaLu|Happy Diwali!
ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು!|huTTuhabbada shubhaashayagaLu|Happy birthday!
ನಾವು ಕುಟುಂಬದೊಂದಿಗೆ ದೀಪಾವಳಿ ಆಚರಿಸುತ್ತೇವೆ.|naavu kuTumbadondige deepaavaLi aacharisuttEve|We celebrate Diwali with the family.
ಇದು ಒಂದು ಸುಂದರ ಸಂಪ್ರದಾಯ.|idu ondu sundara sampradaaya|This is a beautiful tradition.`,
      d: `A|ಯುಗಾದಿಯಲ್ಲಿ ನೀವು ಏನು ಮಾಡುತ್ತೀರಿ?|yugaadiyalli neevu enu maaDuttiri?|What do you do at Ugadi?
B|ನಾವು ಬೇವು ಬೆಲ್ಲ ತಿನ್ನುತ್ತೇವೆ.|naavu bevu bella tinnuttEve|We eat neem and jaggery.
A|ಅದರ ಅರ್ಥ ಏನು?|adara artha enu?|What does it mean?
B|ಜೀವನದಲ್ಲಿ ಸಿಹಿ ಕಹಿ ಎರಡೂ ಇರುತ್ತವೆ ಎಂದು.|jeevanadalli sihi kahi eraDoo iruttave endu|That life has both sweet and bitter.
A|ಎಷ್ಟು ಸುಂದರವಾದ ಸಂಪ್ರದಾಯ!|eshTu sundaravaada sampradaaya|What a beautiful tradition!` },
    { t: 'Telling my story', lvl: 'B1',
      tip: 'Link your ideas with "modalu" (first), "nantara" (then), "aadare" (but), "aaddarinda" (so). They make a short story easy to follow.',
      sound: 'Kannada speech has an even rhythm. Say each syllable evenly and keep long vowels long.',
      w: `ಮೊದಲು|modalu|first
ನಂತರ|nantara|then
ಅದರ ನಂತರ|adara nantara|after that
ಕೊನೆಗೆ|konege|finally
ಆದರೆ|aadare|but
ಆದ್ದರಿಂದ|aaddarinda|so, therefore
ಸಮಯದಲ್ಲಿ|samayadalli|during
ಇಂದ|inda|since, from
ಯಾವಾಗಲೂ|yaavaagaloo|always
ಆಗಾಗ|aagaaga|often
ಕೆಲವೊಮ್ಮೆ|kelavomme|sometimes
ಬಹುಶಃ|bahushaha|maybe`,
      p: `ನನ್ನ ಕತೆಯನ್ನು ನಿಮಗೆ ಹೇಳುತ್ತೇನೆ.|nanna kateyannu nimage heLuttene|I will tell you my story.
ಮೊದಲು ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ಓದಿದೆ.|modalu naanu bengaLoorinalli odide|First I studied in Bengaluru.
ಎರಡು ವರ್ಷಗಳಿಂದ ನಾನು ಕನ್ನಡ ಕಲಿಯುತ್ತಿದ್ದೇನೆ.|eraDu varshagaLinda naanu kannaDa kaliyuttiddene|I have been learning Kannada for two years.
ನನ್ನ ಕನಸು ಪ್ರಪಂಚ ಸುತ್ತುವುದು.|nanna kanasu prapancha suttuvudu|My dream is to travel the world.`,
      d: `A|ನೀನು ಎಷ್ಟು ಕಾಲದಿಂದ ಕನ್ನಡ ಕಲಿಯುತ್ತಿದ್ದೀಯ?|neenu eshTu kaaladinda kannaDa kaliyuttiddiya?|How long have you been learning Kannada?
B|ಎರಡು ವರ್ಷಗಳಿಂದ. ಪ್ರತಿದಿನ ಕೇಳಿ ಹೇಳುತ್ತೇನೆ.|eraDu varshagaLinda. pratidina keLi heLuttene|For two years. I listen and repeat every day.
A|ನಿನ್ನ ಗುರಿ ಏನು?|ninna guri enu?|What is your goal?
B|ನನ್ನ ಗೆಳೆಯರ ಜೊತೆ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಲು ಬಯಸುತ್ತೇನೆ.|nanna geLeyara jote kannaDadalli maatanaaDalu bayasuttene|I want to talk with my friends in Kannada.
A|ಶಭಾಷ್! ನೀನು ಚೆನ್ನಾಗಿ ಮಾತನಾಡುತ್ತೀಯ.|shabhaash! neenu chennaagi maatanaaDuttiya|Well done! You speak very well.` },
  ],
};
