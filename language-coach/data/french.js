// French: 26 units. Lines are  French | how to say it | English.  Dialogue lines start with the speaker (A or B).
export default {
  id: 'french',
  units: [
    { t: 'Hello and goodbye', lvl: 'A1',
      tip: 'Say Bonjour until late afternoon and Bonsoir in the evening. Use "vous" with adults you do not know and "tu" with friends and children.',
      sound: 'Most letters at the end of a French word are silent. "Bonjour" ends in "zhoor", with no extra sound after it. The French "r" is made softly at the back of the throat.',
      w: `Bonjour|bohn-ZHOOR|hello, good day
Bonsoir|bohn-SWAHR|good evening
Salut|sah-LOO|hi, bye (friendly)
Au revoir|oh ruh-VWAHR|goodbye
À bientôt|ah byan-TOH|see you soon
Bonne nuit|bun NWEE|good night
Merci|mehr-SEE|thank you
S'il vous plaît|seel voo PLEH|please
De rien|duh RYAN|you're welcome
Pardon|pahr-DOHN|sorry, excuse me
Oui|WEE|yes
Non|NOHN|no`,
      p: `Comment allez-vous ?|koh-mohn tah-lay VOO|How are you? (polite)
Ça va ?|sah VAH|How is it going?
Ça va bien, merci.|sah vah byan mehr-SEE|I am fine, thank you.
Et vous ?|ay VOO|And you? (polite)`,
      d: `A|Bonjour !|bohn-ZHOOR|Hello!
B|Bonjour ! Comment allez-vous ?|bohn-ZHOOR koh-mohn tah-lay VOO|Hello! How are you?
A|Ça va bien, merci. Et vous ?|sah vah byan mehr-SEE ay VOO|I am fine, thank you. And you?
B|Très bien, merci.|treh byan mehr-SEE|Very well, thank you.
A|Au revoir !|oh ruh-VWAHR|Goodbye!` },
    { t: 'Letters and sounds', lvl: 'A1',
      tip: 'French writes accents on vowels: é, è, ê, à, ù, ç. They change the sound or the meaning, so learn them with the word.',
      sound: 'The vowel "u" is said with rounded lips, like saying "ee" with a tiny mouth. The sound "ou" is "oo". The letter "h" is never pronounced.',
      w: `un (le) livre|uhn luh LEEV-ruh|a book
la rue|lah ROO|the street
le pain|luh PAN|the bread
le vin|luh VAN|the wine
la lune|lah LOON|the moon
la fleur|lah FLUR|the flower
le chat|luh SHAH|the cat
le chien|luh SHYAN|the dog
la maison|lah meh-ZOHN|the house
l'eau|LOH|the water
l'hôtel|loh-TEL|the hotel
le garçon|luh gahr-SOHN|the boy`,
      p: `Épelez, s'il vous plaît.|ay-puh-LAY seel voo PLEH|Please spell it.
Comment ça s'écrit ?|koh-mohn sah say-KREE|How do you write that?
Répétez, s'il vous plaît.|ray-pay-TAY seel voo PLEH|Please repeat that.
Plus lentement, s'il vous plaît.|ploo lohnt-MOHN seel voo PLEH|More slowly, please.`,
      d: `A|Je ne comprends pas.|zhuh nuh kohm-PROHN pah|I do not understand.
B|Je répète : bonjour.|zhuh ray-PET bohn-ZHOOR|I repeat: hello.
A|Plus lentement, s'il vous plaît.|ploo lohnt-MOHN seel voo PLEH|More slowly, please.
B|Bon-jour.|bohn-ZHOOR|Hel-lo.
A|Merci beaucoup !|mehr-SEE boh-KOO|Thank you very much!` },
    { t: 'About me', lvl: 'A1',
      tip: 'Je m\'appelle means "I am called". In French you say "I have 8 years" (J\'ai huit ans) to give your age.',
      sound: '"J" in French is like the "s" in "pleasure": zh. "Ch" is "sh". "Gn" is like "ny" in "canyon".',
      w: `je|zhuh|I
tu|too|you (friend)
vous|voo|you (polite, or many)
il|eel|he
elle|el|she
nous|noo|we
je m'appelle|zhuh mah-PEL|my name is
j'habite|zhah-BEET|I live
j'ai … ans|zhay … ohn|I am … years old
je suis|zhuh SWEE|I am
de|duh|from, of
à|ah|in, at, to`,
      p: `Comment tu t'appelles ?|koh-mohn too tah-PEL|What is your name? (friendly)
Je m'appelle Anna.|zhuh mah-PEL ah-NAH|My name is Anna.
J'habite à Bangalore.|zhah-BEET ah bahn-gah-LOR|I live in Bangalore.
Je suis indien.|zhuh swee zan-DYAN|I am Indian. (boy)
Je suis indienne.|zhuh swee zan-DYEN|I am Indian. (girl)`,
      d: `A|Salut ! Comment tu t'appelles ?|sah-LOO koh-mohn too tah-PEL|Hi! What is your name?
B|Je m'appelle Rahul. Et toi ?|zhuh mah-PEL rah-OOL ay TWAH|My name is Rahul. And you?
A|Moi, c'est Léa. J'ai dix ans.|MWAH seh lay-AH zhay dee-ZOHN|I am Léa. I am ten years old.
B|J'habite à Bangalore. Et toi ?|zhah-BEET ah bahn-gah-LOR ay TWAH|I live in Bangalore. And you?
A|J'habite à Paris.|zhah-BEET ah pah-REE|I live in Paris.` },
    { t: 'Numbers 1 to 10', lvl: 'A1',
      tip: 'French uses "il y a" for "there is". Numbers go before the thing: trois pommes, three apples.',
      sound: 'In "six", "huit" and "dix" the last letter is said when the number stands alone, but it goes quiet before a word that starts with a consonant.',
      w: `un|UHN|one
deux|DUH|two
trois|TRWAH|three
quatre|KAH-truh|four
cinq|SANK|five
six|SEES|six
sept|SET|seven
huit|WEET|eight
neuf|NUHF|nine
dix|DEES|ten
zéro|zay-ROH|zero
combien|kohm-BYAN|how many, how much`,
      p: `Combien ça coûte ?|kohm-byan sah KOOT|How much does it cost?
Il y a trois chats.|eel ee ah trwah SHAH|There are three cats.
J'ai deux frères.|zhay duh FRER|I have two brothers.
Compte jusqu'à dix.|kohnt zhoo-skah DEES|Count up to ten.`,
      d: `A|Tu as des frères ou des sœurs ?|too ah day FRER oo day SUR|Do you have brothers or sisters?
B|J'ai deux frères et une sœur.|zhay duh frer ay oon SUR|I have two brothers and one sister.
A|Quel âge ont-ils ?|kel AHZH ohn-TEEL|How old are they?
B|Ils ont cinq et huit ans.|eel zohn sank ay weet OHN|They are five and eight years old.
A|Super !|soo-PER|Great!` },
    { t: 'Family', lvl: 'A1',
      tip: 'Every French noun is masculine or feminine: le père, la mère. The word for "the" changes, so learn them together.',
      sound: 'The sound "an/en" is a nasal vowel: let the air go through your nose and do not say a hard "n".',
      w: `la famille|lah fah-MEE|the family
le père|luh PER|the father
la mère|lah MER|the mother
le frère|luh FRER|the brother
la sœur|lah SUR|the sister
le grand-père|luh grohn-PER|the grandfather
la grand-mère|lah grohn-MER|the grandmother
l'oncle|LOHN-kluh|the uncle
la tante|lah TOHNT|the aunt
le fils|luh FEES|the son
la fille|lah FEEY|the daughter, the girl
l'enfant|loh-FOHN|the child`,
      p: `Voici ma famille.|vwah-SEE mah fah-MEE|Here is my family.
Ma mère s'appelle Sita.|mah MER sah-PEL SEE-tah|My mother is called Sita.
J'ai un petit frère.|zhay uhn puh-TEE FRER|I have a little brother.
Mes grands-parents habitent à Mysore.|may grohn-pah-ROHN ah-BEET ah mee-ZOR|My grandparents live in Mysore.`,
      d: `A|C'est ta famille sur la photo ?|seh tah fah-MEE soor lah foh-TOH|Is that your family in the photo?
B|Oui. Voici mon père et ma mère.|WEE vwah-SEE mohn PER ay mah MER|Yes. Here are my father and my mother.
A|Et la petite fille ?|ay lah puh-TEET FEEY|And the little girl?
B|C'est ma sœur. Elle a six ans.|seh mah SUR el ah SEES OHN|That is my sister. She is six.
A|Elle est mignonne !|el eh mee-NYUN|She is cute!` },
    { t: 'Food and drink', lvl: 'A1',
      tip: 'Say "Je voudrais …" (I would like) to order politely. Use "du, de la, des" for "some".',
      sound: 'The sound "eau" is just "oh". The letters "qu" are said "k": qu\'est-ce que.',
      w: `l'eau|LOH|water
le lait|luh LEH|milk
le thé|luh TAY|tea
le café|luh kah-FAY|coffee
le jus|luh ZHOO|juice
le pain|luh PAN|bread
le riz|luh REE|rice
le fromage|luh froh-MAHZH|cheese
l'œuf|LUF|egg
le gâteau|luh gah-TOH|cake
la soupe|lah SOOP|soup
manger|mohn-ZHAY|to eat`,
      p: `Je voudrais de l'eau, s'il vous plaît.|zhuh voo-DREH duh LOH seel voo PLEH|I would like some water, please.
J'ai faim.|zhay FAN|I am hungry.
J'ai soif.|zhay SWAHF|I am thirsty.
C'est délicieux !|seh day-lee-SYUH|It is delicious!`,
      d: `A|Vous désirez ?|voo day-zee-RAY|What would you like?
B|Je voudrais un jus d'orange, s'il vous plaît.|zhuh voo-DREH uhn zhoo doh-ROHNZH seel voo PLEH|I would like an orange juice, please.
A|Et pour manger ?|ay poor mohn-ZHAY|And to eat?
B|Un croissant, s'il vous plaît.|uhn krwah-SOHN seel voo PLEH|A croissant, please.
A|Voilà. Bon appétit !|vwah-LAH bohn ah-pay-TEE|Here you are. Enjoy your meal!` },
    { t: 'Colours', lvl: 'A1',
      tip: 'Colours come after the noun and agree with it: une robe rouge, un chat noir. Many add an "e" for feminine words.',
      sound: '"Vert" ends with a silent "t" in the masculine but you hear it in the feminine "verte".',
      w: `rouge|ROOZH|red
bleu|BLUH|blue
vert|VER|green
jaune|ZHOHN|yellow
noir|NWAHR|black
blanc|BLOHN|white
orange|oh-ROHNZH|orange
rose|ROHZ|pink
violet|vyoh-LEH|purple
marron|mah-ROHN|brown
gris|GREE|grey
la couleur|lah koo-LUR|the colour`,
      p: `Quelle est ta couleur préférée ?|kel eh tah koo-LUR pray-fay-RAY|What is your favourite colour?
Ma couleur préférée est le bleu.|mah koo-LUR pray-fay-RAY eh luh BLUH|My favourite colour is blue.
J'ai une robe rouge.|zhay oon rob ROOZH|I have a red dress.
Le ciel est bleu.|luh SYEL eh BLUH|The sky is blue.`,
      d: `A|De quelle couleur est ton sac ?|duh kel koo-LUR eh tohn SAHK|What colour is your bag?
B|Il est vert et jaune.|eel eh VER ay ZHOHN|It is green and yellow.
A|Moi, j'aime le rouge.|MWAH zhem luh ROOZH|I like red.
B|Le rouge est très joli.|luh roozh eh treh zhoh-LEE|Red is very pretty.
A|Merci !|mehr-SEE|Thank you!` },
    { t: 'Animals', lvl: 'A1',
      tip: 'To say "I like", use "j\'aime". To say a thing is big or small, use grand and petit.',
      sound: 'The sound "eu" is made with rounded lips, like saying "uh" but with a small round mouth. "Oiseau" is "wah-ZOH".',
      w: `le chien|luh SHYAN|dog
le chat|luh SHAH|cat
l'oiseau|lwah-ZOH|bird
le poisson|luh pwah-SOHN|fish
le cheval|luh shuh-VAL|horse
la vache|lah VAHSH|cow
le lapin|luh lah-PAN|rabbit
l'éléphant|lay-lay-FOHN|elephant
le singe|luh SANZH|monkey
le tigre|luh TEE-gruh|tiger
la tortue|lah tor-TOO|tortoise
l'animal|lah-nee-MAHL|the animal`,
      p: `J'aime les animaux.|zhem lay zah-nee-MOH|I like animals.
J'ai un petit chien.|zhay uhn puh-TEE SHYAN|I have a small dog.
Le chat dort.|luh shah DOR|The cat is sleeping.
L'éléphant est très grand.|lay-lay-FOHN eh treh GROHN|The elephant is very big.`,
      d: `A|Tu as un animal à la maison ?|too ah uhn ah-nee-MAHL ah lah meh-ZOHN|Do you have a pet at home?
B|Oui, j'ai un chat noir.|WEE zhay uhn shah NWAHR|Yes, I have a black cat.
A|Comment il s'appelle ?|koh-mohn eel sah-PEL|What is he called?
B|Il s'appelle Minou.|eel sah-PEL mee-NOO|He is called Minou.
A|Il est mignon !|eel eh mee-NYOHN|He is cute!` },
    { t: 'Days and time', lvl: 'A1',
      tip: 'Days of the week and months are written with a small letter in French: lundi, mardi, janvier.',
      sound: 'Say "mercredi" as "mehr-kruh-DEE" and "samedi" as "sahm-DEE". The final "i" is a clean "ee".',
      w: `lundi|luhn-DEE|Monday
mardi|mahr-DEE|Tuesday
mercredi|mehr-kruh-DEE|Wednesday
jeudi|zhuh-DEE|Thursday
vendredi|vohn-druh-DEE|Friday
samedi|sahm-DEE|Saturday
dimanche|dee-MOHNSH|Sunday
aujourd'hui|oh-zhoor-DWEE|today
demain|duh-MAN|tomorrow
hier|YER|yesterday
l'heure|LUR|the hour, the time
le matin|luh mah-TAN|the morning`,
      p: `Quel jour sommes-nous ?|kel zhoor suhm NOO|What day is it?
Il est huit heures.|eel eh wee TUR|It is eight o'clock.
À quelle heure ?|ah kel UR|At what time?
À demain !|ah duh-MAN|See you tomorrow!`,
      d: `A|Quel jour sommes-nous aujourd'hui ?|kel zhoor suhm noo oh-zhoor-DWEE|What day is it today?
B|Aujourd'hui, c'est mardi.|oh-zhoor-DWEE seh mahr-DEE|Today is Tuesday.
A|Et l'école commence à quelle heure ?|ay lay-KOL koh-MOHNS ah kel UR|And what time does school start?
B|À huit heures et demie.|ah wee tur ay duh-MEE|At half past eight.
A|D'accord. À demain !|dah-KOR ah duh-MAN|OK. See you tomorrow!` },
    { t: 'At home', lvl: 'A1',
      tip: 'Use "il y a" to say what is in a place: Dans ma chambre, il y a un lit. "Dans" means "in".',
      sound: 'The ending "-tion" is "syon". "Chambre" is "shohm-bruh" with a nasal "om".',
      w: `la chambre|lah SHOHM-bruh|the bedroom
la cuisine|lah kwee-ZEEN|the kitchen
le salon|luh sah-LOHN|the living room
la salle de bains|lah sal duh BAN|the bathroom
la porte|lah PORT|the door
la fenêtre|lah fuh-NEH-truh|the window
la table|lah TAH-bluh|the table
la chaise|lah SHEZ|the chair
le lit|luh LEE|the bed
le jardin|luh zhahr-DAN|the garden
dans|DOHN|in
sous|SOO|under`,
      p: `Voici ma chambre.|vwah-SEE mah SHOHM-bruh|Here is my bedroom.
Il y a un lit et une table.|eel ee ah uhn lee ay oon TAH-bluh|There is a bed and a table.
Où est le chat ?|oo eh luh SHAH|Where is the cat?
Il est sous la table.|eel eh soo lah TAH-bluh|He is under the table.`,
      d: `A|Où est ma clé ?|oo eh mah KLAY|Where is my key?
B|Elle est dans la cuisine.|el eh dohn lah kwee-ZEEN|It is in the kitchen.
A|Sur la table ?|soor lah TAH-bluh|On the table?
B|Non, sous la chaise.|nohn soo lah SHEZ|No, under the chair.
A|Merci, je l'ai trouvée !|mehr-SEE zhuh lay troo-VAY|Thanks, I found it!` },
    { t: 'Numbers 11 to 100 and money', lvl: 'A2',
      tip: 'French counts 70 as "sixty-ten" (soixante-dix) and 80 as "four-twenties" (quatre-vingts). In Belgium and Switzerland they say septante and nonante.',
      sound: '"Vingt" is "van". In "quatre-vingts" the final "s" is silent.',
      w: `onze|OHNZ|eleven
douze|DOOZ|twelve
quinze|KANZ|fifteen
vingt|VAN|twenty
trente|TROHNT|thirty
quarante|kah-ROHNT|forty
cinquante|san-KOHNT|fifty
soixante|swah-SOHNT|sixty
soixante-dix|swah-sohnt-DEES|seventy
quatre-vingts|kah-truh-VAN|eighty
cent|SOHN|one hundred
l'euro|luh-ROH|the euro`,
      p: `Ça coûte vingt euros.|sah koot van zuh-ROH|It costs twenty euros.
C'est trop cher.|seh troh SHER|It is too expensive.
Vous acceptez la carte ?|voo zak-sep-TAY lah KART|Do you take cards?
Je paie en espèces.|zhuh PEH ohn es-PES|I pay in cash.`,
      d: `A|Bonjour, c'est combien, ce livre ?|bohn-ZHOOR seh kohm-BYAN suh LEE-vruh|Hello, how much is this book?
B|Quinze euros.|kanz uh-ROH|Fifteen euros.
A|Et le cahier ?|ay luh kah-YAY|And the notebook?
B|Trois euros cinquante.|trwah zuh-ROH san-KOHNT|Three euros fifty.
A|Je prends les deux, merci.|zhuh prohn lay DUH mehr-SEE|I will take both, thank you.` },
    { t: 'Shopping', lvl: 'A2',
      tip: 'Use "je cherche" to say what you are looking for. "Avez-vous" is a polite way to ask "do you have".',
      sound: 'The letters "ch" are "sh" in French: chercher is "sher-SHAY".',
      w: `le magasin|luh mah-gah-ZAN|the shop
le marché|luh mahr-SHAY|the market
acheter|ahsh-TAY|to buy
vendre|VOHN-druh|to sell
cher|SHER|expensive
bon marché|bohn mahr-SHAY|cheap
la taille|lah TAHY|the size
le sac|luh SAHK|the bag
les chaussures|lay shoh-SOOR|the shoes
la chemise|lah shuh-MEEZ|the shirt
le pantalon|luh pohn-tah-LOHN|the trousers
la robe|lah ROB|the dress`,
      p: `Je cherche une chemise bleue.|zhuh SHERSH oon shuh-MEEZ BLUH|I am looking for a blue shirt.
Avez-vous une autre taille ?|ah-vay VOO oon OH-truh TAHY|Do you have another size?
Je peux l'essayer ?|zhuh puh leh-say-YAY|Can I try it on?
Je regarde seulement.|zhuh ruh-GARD suhl-MOHN|I am just looking.`,
      d: `A|Bonjour, je peux vous aider ?|bohn-ZHOOR zhuh puh voo zeh-DAY|Hello, can I help you?
B|Je cherche une robe pour ma fille.|zhuh SHERSH oon rob poor mah FEEY|I am looking for a dress for my daughter.
A|Quelle taille ?|kel TAHY|What size?
B|Huit ans.|wee TOHN|Eight years.
A|Voici une robe rose. Elle est très jolie.|vwah-SEE oon rob ROHZ el eh treh zhoh-LEE|Here is a pink dress. It is very pretty.` },
    { t: 'Fruit and vegetables', lvl: 'A2',
      tip: 'Add "s" for plurals in writing but not in speech: la pomme, les pommes sound almost the same except for "lay".',
      sound: '"Les" is "lay" and "le" is "luh". Listen for the vowel to know if a noun is one or many.',
      w: `la pomme|lah POM|apple
la banane|lah bah-NAHN|banana
l'orange|loh-ROHNZH|orange
la mangue|lah MOHNG|mango
le raisin|luh reh-ZAN|grapes
la tomate|lah toh-MAHT|tomato
la pomme de terre|lah pom duh TER|potato
l'oignon|loh-NYOHN|onion
la carotte|lah kah-ROT|carrot
le chou|luh SHOO|cabbage
la salade|lah sah-LAHD|lettuce, salad
un kilo de|uhn kee-LOH duh|a kilo of`,
      p: `Un kilo de tomates, s'il vous plaît.|uhn kee-loh duh toh-MAHT seel voo PLEH|A kilo of tomatoes, please.
Ces pommes sont fraîches.|say pom sohn FRESH|These apples are fresh.
J'aime les mangues.|zhem lay MOHNG|I like mangoes.
C'est tout, merci.|seh TOO mehr-SEE|That is all, thank you.`,
      d: `A|Bonjour madame. Qu'est-ce que vous voulez ?|bohn-ZHOOR mah-DAHM kes kuh voo voo-LAY|Hello madam. What would you like?
B|Deux kilos de pommes et un kilo de carottes.|duh kee-LOH duh pom ay uhn kee-LOH duh kah-ROT|Two kilos of apples and a kilo of carrots.
A|Voilà. Autre chose ?|vwah-LAH OH-truh SHOHZ|Here you are. Anything else?
B|Non, c'est tout. Ça fait combien ?|nohn seh TOO sah feh kohm-BYAN|No, that is all. How much is that?
A|Neuf euros.|nuh fuh-ROH|Nine euros.` },
    { t: 'Body and health', lvl: 'A2',
      tip: 'To say something hurts, use "j\'ai mal à" plus the body part: J\'ai mal à la tête.',
      sound: '"Tête" has a long "eh". The letter "ê" is the same sound as "è".',
      w: `la tête|lah TET|head
le bras|luh BRAH|arm
la main|lah MAN|hand
la jambe|lah ZHOHMB|leg
le pied|luh PYAY|foot
le ventre|luh VOHN-truh|stomach
le dos|luh DOH|back
l'œil|LUY|eye
la bouche|lah BOOSH|mouth
le nez|luh NAY|nose
le médecin|luh mayd-SAN|the doctor
malade|mah-LAHD|sick`,
      p: `J'ai mal à la tête.|zhay mal ah lah TET|I have a headache.
Je suis malade.|zhuh swee mah-LAHD|I am ill.
J'ai de la fièvre.|zhay duh lah FYEV-ruh|I have a fever.
Je dois voir un médecin.|zhuh dwah vwahr uhn mayd-SAN|I must see a doctor.`,
      d: `A|Qu'est-ce qui ne va pas ?|kes kee nuh vah PAH|What is wrong?
B|J'ai mal au ventre depuis hier.|zhay mal oh VOHN-truh duh-PWEE YER|I have had a stomach ache since yesterday.
A|Tu as de la fièvre ?|too ah duh lah FYEV-ruh|Do you have a fever?
B|Non, mais je suis fatigué.|nohn meh zhuh swee fah-tee-GAY|No, but I am tired.
A|Repose-toi et bois de l'eau.|ruh-POHZ-twah ay bwah duh LOH|Rest and drink water.` },
    { t: 'School and work', lvl: 'A2',
      tip: 'Use "je suis" with a job: Je suis professeur. French does not use "a" before a job here.',
      sound: 'Say "école" as "ay-KOL". The "é" at the start is a clean "ay" sound.',
      w: `l'école|lay-KOL|the school
la classe|lah KLAHS|the class
le professeur|luh proh-feh-SUR|the teacher
l'élève|lay-LEV|the pupil
le livre|luh LEE-vruh|the book
le cahier|luh kah-YAY|the notebook
le stylo|luh stee-LOH|the pen
le travail|luh trah-VAHY|the work
le bureau|luh boo-ROH|the office, the desk
l'ingénieur|lan-zhay-NYUR|the engineer
apprendre|ah-PROHN-druh|to learn
travailler|trah-vah-YAY|to work`,
      p: `Je suis élève en classe cinq.|zhuh swee zay-LEV ohn klahs SANK|I am a pupil in class five.
Ma mère est médecin.|mah MER eh mayd-SAN|My mother is a doctor.
Mon père travaille dans un bureau.|mohn PER trah-VAHY dohn zuhn boo-ROH|My father works in an office.
J'aime apprendre le français.|zhem ah-PROHN-druh luh frohn-SEH|I like learning French.`,
      d: `A|Tu aimes l'école ?|too em lay-KOL|Do you like school?
B|Oui, j'aime les maths et le sport.|WEE zhem lay MAHT ay luh SPOR|Yes, I like maths and sport.
A|Et ton père, il fait quoi ?|ay tohn PER eel feh KWAH|And your father, what does he do?
B|Il est ingénieur.|eel eh tan-zhay-NYUR|He is an engineer.
A|C'est intéressant.|seh tan-tay-reh-SOHN|That is interesting.` },
    { t: 'Weather and seasons', lvl: 'A2',
      tip: 'For weather say "il fait" plus an adjective: il fait chaud, il fait froid. Rain and snow use verbs: il pleut, il neige.',
      sound: '"Soleil" is "soh-LEHY". The "il" at the end is a soft "y" sound.',
      w: `le temps|luh TOHN|the weather
le soleil|luh soh-LEHY|the sun
la pluie|lah PLWEE|the rain
la neige|lah NEZH|the snow
le vent|luh VOHN|the wind
le nuage|luh nwah-ZHAHZH|the cloud
chaud|SHOH|hot
froid|FRWAH|cold
l'été|lay-TAY|summer
l'hiver|lee-VER|winter
le printemps|luh pran-TOHN|spring
l'automne|loh-TON|autumn`,
      p: `Quel temps fait-il ?|kel tohn feh-TEEL|What is the weather like?
Il fait chaud aujourd'hui.|eel feh SHOH oh-zhoor-DWEE|It is hot today.
Il pleut beaucoup.|eel PLUH boh-KOO|It is raining a lot.
J'aime l'hiver.|zhem lee-VER|I like winter.`,
      d: `A|Quel temps fait-il à Bangalore ?|kel tohn feh-teel ah bahn-gah-LOR|What is the weather like in Bangalore?
B|Il fait doux, mais il pleut en été.|eel feh DOO meh eel pluh tohn nay-TAY|It is mild, but it rains in summer.
A|Et à Paris ?|ay ah pah-REE|And in Paris?
B|En hiver, il fait très froid.|ohn nee-VER eel feh treh FRWAH|In winter it is very cold.
A|Moi, je préfère le printemps.|MWAH zhuh pray-FER luh pran-TOHN|I prefer spring.` },
    { t: 'Travel and transport', lvl: 'A2',
      tip: 'Use "en" with vehicles you sit inside (en train, en bus, en voiture) and "à" with "pied" and "vélo".',
      sound: 'In "voiture" say "vwah-TOOR". The "oi" is always "wah".',
      w: `le train|luh TRAN|the train
le bus|luh BOOS|the bus
la voiture|lah vwah-TOOR|the car
le vélo|luh vay-LOH|the bicycle
l'avion|lah-VYOHN|the plane
le bateau|luh bah-TOH|the boat
le billet|luh bee-YEH|the ticket
la gare|lah GAHR|the station
l'aéroport|lah-ay-roh-POR|the airport
le voyage|luh vwah-YAHZH|the trip
partir|pahr-TEER|to leave
arriver|ah-ree-VAY|to arrive`,
      p: `Je voyage en train.|zhuh vwah-YAZH ohn TRAN|I travel by train.
Un billet pour Lyon, s'il vous plaît.|uhn bee-YEH poor lee-OHN seel voo PLEH|A ticket for Lyon, please.
Le train part à neuf heures.|luh tran PAR ah nuh VUR|The train leaves at nine o'clock.
Où est la gare ?|oo eh lah GAHR|Where is the station?`,
      d: `A|Bonjour, un aller-retour pour Paris, s'il vous plaît.|bohn-ZHOOR uhn ah-LAY ruh-TOOR poor pah-REE seel voo PLEH|Hello, a return ticket to Paris, please.
B|Voilà. Quarante euros.|vwah-LAH kah-ROHN tuh-ROH|Here you are. Forty euros.
A|Le train part de quel quai ?|luh tran PAR duh kel KEH|Which platform does the train leave from?
B|Du quai numéro trois.|doo keh noo-may-ROH TRWAH|From platform three.
A|Merci, bonne journée !|mehr-SEE bun zhoor-NAY|Thank you, have a good day!` },
    { t: 'Directions and town', lvl: 'A2',
      tip: 'Say "Excusez-moi" to get attention. "Tout droit" is straight on, "à gauche" is left and "à droite" is right.',
      sound: '"Droite" is "DRWAHT". "Gauche" is "GOHSH", with a round "o".',
      w: `la ville|lah VEEL|the town
la rue|lah ROO|the street
à gauche|ah GOHSH|to the left
à droite|ah DRWAHT|to the right
tout droit|too DRWAH|straight on
près de|PREH duh|near
loin de|LWAN duh|far from
la banque|lah BOHNK|the bank
la pharmacie|lah fahr-mah-SEE|the pharmacy
l'hôpital|loh-pee-TAL|the hospital
le parc|luh PARK|the park
le restaurant|luh res-toh-ROHN|the restaurant`,
      p: `Excusez-moi, où est la pharmacie ?|ex-koo-zay-MWAH oo eh lah fahr-mah-SEE|Excuse me, where is the pharmacy?
Tournez à gauche.|toor-NAY ah GOHSH|Turn left.
Allez tout droit.|ah-LAY too DRWAH|Go straight on.
C'est près d'ici.|seh preh dee-SEE|It is near here.`,
      d: `A|Excusez-moi, où est l'hôpital, s'il vous plaît ?|ex-koo-zay-MWAH oo eh loh-pee-TAL seel voo PLEH|Excuse me, where is the hospital, please?
B|Allez tout droit, puis tournez à droite.|ah-LAY too drwah pwee toor-NAY ah DRWAHT|Go straight on, then turn right.
A|C'est loin ?|seh LWAN|Is it far?
B|Non, c'est à cinq minutes.|nohn seh tah sank mee-NOOT|No, it is five minutes away.
A|Merci beaucoup !|mehr-SEE boh-KOO|Thank you very much!` },
    { t: 'Daily actions', lvl: 'A2',
      tip: 'Most French verbs ending in -er follow one pattern: je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent.',
      sound: 'In "parle", "parles" and "parlent" the ending is silent. Only "parlons" and "parlez" have an ending you hear.',
      w: `parler|pahr-LAY|to speak
manger|mohn-ZHAY|to eat
boire|BWAHR|to drink
dormir|dor-MEER|to sleep
jouer|zhoo-AY|to play
lire|LEER|to read
écrire|ay-KREER|to write
écouter|ay-koo-TAY|to listen
regarder|ruh-gahr-DAY|to watch, to look
aimer|eh-MAY|to like, to love
aller|ah-LAY|to go
faire|FER|to do, to make`,
      p: `Je me lève à sept heures.|zhuh muh LEV ah set UR|I get up at seven.
Je vais à l'école à pied.|zhuh vay ah lay-KOL ah PYAY|I walk to school.
Nous jouons au football.|noo zhoo-OHN oh foot-BOL|We play football.
Il lit un livre.|eel LEE uhn LEE-vruh|He is reading a book.`,
      d: `A|Qu'est-ce que tu fais le soir ?|kes kuh too FEH luh SWAHR|What do you do in the evening?
B|Je fais mes devoirs, puis je joue.|zhuh feh may duh-VWAHR pwee zhuh ZHOO|I do my homework, then I play.
A|Tu regardes la télé ?|too ruh-GARD lah tay-LAY|Do you watch TV?
B|Un peu, mais je préfère lire.|uhn PUH meh zhuh pray-FER LEER|A little, but I prefer reading.
A|Moi aussi.|MWAH oh-SEE|Me too.` },
    { t: 'Asking questions', lvl: 'A2',
      tip: 'Easiest question: raise your voice at the end. "Tu viens ?" For more detail, use a question word at the start.',
      sound: 'Raise your voice at the end of a yes or no question, and lower it at the end of a question that starts with a question word.',
      w: `qui|KEE|who
quoi|KWAH|what
où|OO|where
quand|KOHN|when
pourquoi|poor-KWAH|why
comment|koh-MOHN|how
combien|kohm-BYAN|how many, how much
quel|KEL|which, what
parce que|pahrs-KUH|because
est-ce que|es-kuh|(starts a question)
peut-être|puh-TET-ruh|maybe
vraiment|vreh-MOHN|really`,
      p: `Qu'est-ce que c'est ?|kes kuh SEH|What is it?
Où habites-tu ?|oo ah-BEET-too|Where do you live?
Pourquoi tu pleures ?|poor-kwah too PLUR|Why are you crying?
Tu viens avec moi ?|too VYAN ah-vek MWAH|Are you coming with me?`,
      d: `A|Où vas-tu demain ?|oo vah-TOO duh-MAN|Where are you going tomorrow?
B|Je vais au parc avec ma sœur.|zhuh vay oh PARK ah-vek mah SUR|I am going to the park with my sister.
A|Pourquoi le parc ?|poor-KWAH luh PARK|Why the park?
B|Parce que c'est mon anniversaire.|pahrs-kuh seh moh nah-nee-ver-SER|Because it is my birthday.
A|Joyeux anniversaire !|zhwah-YUH zah-nee-ver-SER|Happy birthday!` },
    { t: 'What I did', lvl: 'B1',
      tip: 'The past is built with "avoir" or "être" plus a short word: J\'ai mangé (I ate), je suis allé (I went).',
      sound: 'The endings -é, -ée, -er and -ez all sound the same: "ay". J\'ai mangé and manger are said alike.',
      w: `hier|YER|yesterday
la semaine dernière|lah suh-MEN dehr-NYER|last week
j'ai mangé|zhay mohn-ZHAY|I ate
j'ai joué|zhay zhoo-AY|I played
j'ai vu|zhay VOO|I saw
j'ai fait|zhay FEH|I did, I made
je suis allé|zhuh swee zah-LAY|I went (boy)
je suis allée|zhuh swee zah-LAY|I went (girl)
je suis resté|zhuh swee res-TAY|I stayed
j'ai acheté|zhay ahsh-TAY|I bought
j'ai dormi|zhay dor-MEE|I slept
déjà|day-ZHAH|already`,
      p: `Hier, je suis allé au marché.|YER zhuh swee zah-LAY oh mahr-SHAY|Yesterday I went to the market.
J'ai regardé un film.|zhay ruh-gahr-DAY uhn FEELM|I watched a film.
Qu'est-ce que tu as fait ?|kes kuh too ah FEH|What did you do?
Nous avons bien mangé.|noo zah-vohn byan mohn-ZHAY|We ate well.`,
      d: `A|Qu'est-ce que tu as fait ce week-end ?|kes kuh too ah feh suh wee-KEND|What did you do this weekend?
B|Samedi, je suis allé chez ma grand-mère.|sahm-DEE zhuh swee zah-LAY shay mah grohn-MER|On Saturday I went to my grandmother's.
A|Vous avez mangé quoi ?|voo zah-vay mohn-ZHAY KWAH|What did you eat?
B|Du riz et des légumes.|doo REE ay day lay-GOOM|Rice and vegetables.
A|Ça a l'air délicieux.|sah ah lehr day-lee-SYUH|That sounds delicious.` },
    { t: 'Plans for the future', lvl: 'B1',
      tip: 'The easy future is "aller" plus a verb: je vais manger (I am going to eat). It sounds natural and is used all the time.',
      sound: '"Je vais" and "je vois" are close but different: "zhuh VEH" (I go) and "zhuh VWAH" (I see).',
      w: `demain|duh-MAN|tomorrow
bientôt|byan-TOH|soon
la semaine prochaine|lah suh-MEN proh-SHEN|next week
je vais|zhuh VEH|I am going to
tu vas|too VAH|you are going to
il va|eel VAH|he is going to
nous allons|noo zah-LOHN|we are going to
vouloir|voo-LWAHR|to want
pouvoir|poo-VWAHR|to be able to
un projet|uhn proh-ZHEH|a plan
l'avenir|lahv-NEER|the future
j'espère|zhes-PER|I hope`,
      p: `Demain, je vais voir mon ami.|duh-MAN zhuh veh VWAHR mohn ah-MEE|Tomorrow I am going to see my friend.
Nous allons voyager en France.|noo zah-lohn vwah-yah-ZHAY ohn FROHNS|We are going to travel to France.
Je veux devenir médecin.|zhuh VUH duh-vuh-NEER mayd-SAN|I want to become a doctor.
J'espère qu'il fera beau.|zhes-PER keel fuh-RAH BOH|I hope the weather will be nice.`,
      d: `A|Qu'est-ce que tu vas faire cet été ?|kes kuh too vah FER set ay-TAY|What are you going to do this summer?
B|Je vais aller en France avec ma famille.|zhuh veh zah-LAY ohn FROHNS ah-vek mah fah-MEE|I am going to go to France with my family.
A|Vous allez visiter Paris ?|voo zah-lay vee-zee-TAY pah-REE|Will you visit Paris?
B|Oui, et nous allons monter à la tour Eiffel.|WEE ay noo zah-lohn mohn-TAY ah lah toor eh-FEL|Yes, and we are going to go up the Eiffel Tower.
A|Quelle chance !|kel SHOHNS|How lucky!` },
    { t: 'Feelings and opinions', lvl: 'B1',
      tip: 'To give an opinion say "Je pense que …" (I think that …). To agree say "Je suis d\'accord".',
      sound: 'The sound "gn" in "magnifique" is "ny". "Content" ends in a nasal "on" with no hard "n".',
      w: `content|kohn-TOHN|happy
triste|TREEST|sad
fâché|fah-SHAY|angry
fatigué|fah-tee-GAY|tired
inquiet|an-KYEH|worried
fier|FYER|proud
excité|ek-see-TAY|excited
je pense que|zhuh POHNS kuh|I think that
je crois que|zhuh KRWAH kuh|I believe that
à mon avis|ah mohn nah-VEE|in my opinion
d'accord|dah-KOR|agreed, OK
pas d'accord|pah dah-KOR|I disagree`,
      p: `Je suis très content aujourd'hui.|zhuh swee treh kohn-TOHN oh-zhoor-DWEE|I am very happy today.
À mon avis, c'est une bonne idée.|ah moh nah-VEE seh toon bun ee-DAY|In my opinion it is a good idea.
Je ne suis pas d'accord.|zhuh nuh swee pah dah-KOR|I do not agree.
Comment tu te sens ?|koh-mohn too tuh SOHN|How do you feel?`,
      d: `A|Comment tu te sens aujourd'hui ?|koh-mohn too tuh sohn oh-zhoor-DWEE|How do you feel today?
B|Je suis un peu inquiet pour l'examen.|zhuh swee zuhn puh an-KYEH poor leg-zah-MAN|I am a little worried about the exam.
A|Tu as bien travaillé, non ?|too ah byan trah-vah-YAY NOHN|You worked hard, did you not?
B|Oui, je crois que ça va aller.|WEE zhuh krwah kuh sah vah ah-LAY|Yes, I think it will be fine.
A|Je suis sûr que tu vas réussir.|zhuh swee SOOR kuh too vah ray-oo-SEER|I am sure you will succeed.` },
    { t: 'Restaurant and hotel', lvl: 'B1',
      tip: 'Say "L\'addition, s\'il vous plaît" to ask for the bill. A "menu" in France is a fixed-price set meal, and the list of dishes is "la carte".',
      sound: '"Addition" is "ah-dee-SYOHN". "Réservation" is "ray-zehr-vah-SYOHN". The ending "-tion" is always "syon".',
      w: `la réservation|lah ray-zehr-vah-SYOHN|the booking
une table pour deux|oon TAH-bluh poor DUH|a table for two
la carte|lah KART|the menu (list of dishes)
l'entrée|lohn-TRAY|the starter
le plat principal|luh plah pran-see-PAL|the main course
le dessert|luh deh-SER|the dessert
l'addition|lah-dee-SYOHN|the bill
la chambre|lah SHOHM-bruh|the room
la clé|lah KLAY|the key
le petit déjeuner|luh puh-TEE day-zhuh-NAY|breakfast
végétarien|vay-zhay-tah-RYAN|vegetarian
l'allergie|lah-lehr-ZHEE|the allergy`,
      p: `Une table pour quatre, s'il vous plaît.|oon TAH-bluh poor KAH-truh seel voo PLEH|A table for four, please.
Je suis végétarien.|zhuh swee vay-zhay-tah-RYAN|I am vegetarian.
L'addition, s'il vous plaît.|lah-dee-SYOHN seel voo PLEH|The bill, please.
J'ai réservé une chambre.|zhay ray-zehr-VAY oon SHOHM-bruh|I have booked a room.`,
      d: `A|Bonsoir. Vous avez réservé ?|bohn-SWAHR voo zah-vay ray-zehr-VAY|Good evening. Have you booked?
B|Oui, au nom de Sharma, pour quatre personnes.|WEE oh nohn duh SHAHR-mah poor kah-truh per-SUN|Yes, in the name of Sharma, for four people.
A|Par ici, s'il vous plaît. Voici la carte.|pahr ee-SEE seel voo PLEH vwah-SEE lah KART|This way, please. Here is the menu.
B|Nous sommes végétariens. Que recommandez-vous ?|noo SUM vay-zhay-tah-RYAN kuh ruh-koh-mohn-day-VOO|We are vegetarian. What do you recommend?
A|Je vous conseille la soupe et les crêpes.|zhuh voo kohn-SEHY lah SOOP ay lay KREP|I recommend the soup and the crêpes.` },
    { t: 'Festivals and culture', lvl: 'B1',
      tip: 'Say "Bonne fête" or "Joyeux …" to wish someone well. France has holidays like le 14 juillet, Bastille Day.',
      sound: '"Noël" is "noh-EL". The two dots on the "ë" tell you to say both vowels separately.',
      w: `la fête|lah FET|the festival, the party
Noël|noh-EL|Christmas
Pâques|PAHK|Easter
Diwali|dee-wah-LEE|Diwali
l'anniversaire|lah-nee-ver-SER|the birthday
le cadeau|luh kah-DOH|the gift
la musique|lah moo-ZEEK|the music
la danse|lah DOHNS|the dance
les feux d'artifice|lay fuh dar-tee-FEES|the fireworks
célébrer|say-lay-BRAY|to celebrate
la tradition|lah trah-dee-SYOHN|the tradition
joyeux|zhwah-YUH|happy, merry`,
      p: `Joyeux Noël !|zhwah-YUH noh-EL|Merry Christmas!
Bonne année !|bun ah-NAY|Happy New Year!
Nous célébrons Diwali en famille.|noo say-lay-BROHN dee-wah-LEE ohn fah-MEE|We celebrate Diwali with family.
C'est une belle tradition.|seh toon bel trah-dee-SYOHN|That is a lovely tradition.`,
      d: `A|Vous fêtez quoi en octobre ?|voo FEH-tay KWAH ohn ok-TOBR|What do you celebrate in October?
B|Nous fêtons Diwali, la fête des lumières.|noo feh-TOHN dee-wah-LEE lah fet day loo-MYER|We celebrate Diwali, the festival of lights.
A|Qu'est-ce que vous faites ?|kes kuh voo FET|What do you do?
B|Nous allumons des lampes et nous mangeons des sucreries.|noo zah-loo-MOHN day LOHMP ay noo mohn-ZHOHN day soo-kruh-REE|We light lamps and eat sweets.
A|C'est magnifique !|seh mah-nyee-FEEK|That is wonderful!` },
    { t: 'Telling my story', lvl: 'B1',
      tip: 'Join ideas with small words: et (and), mais (but), parce que (because), donc (so), puis (then). They make you sound fluent quickly.',
      sound: 'Link words in speech: "Je suis allé" can sound like "zhuh swee zah-LAY". The final "s" joins the next vowel.',
      w: `d'abord|dah-BOR|first
ensuite|ohn-SWEET|then, next
puis|PWEE|then
enfin|ohn-FAN|finally
mais|MEH|but
donc|DOHNK|so
pendant|pohn-DOHN|during, for
depuis|duh-PWEE|since
quand|KOHN|when
toujours|too-ZHOOR|always
souvent|soo-VOHN|often
rarement|rahr-MOHN|rarely`,
      p: `Je vais vous raconter mon histoire.|zhuh veh voo rah-kohn-TAY mohn ees-TWAHR|I am going to tell you my story.
D'abord, j'ai étudié à Bangalore.|dah-BOR zhay ay-too-DYAY ah bahn-gah-LOR|First, I studied in Bangalore.
Depuis deux ans, j'apprends le français.|duh-PWEE duh zohn zhah-PROHN luh frohn-SEH|For two years I have been learning French.
Mon rêve est de voyager.|mohn REV eh duh vwah-yah-ZHAY|My dream is to travel.`,
      d: `A|Depuis quand tu apprends le français ?|duh-PWEE kohn too zah-prohn luh frohn-SEH|How long have you been learning French?
B|Depuis deux ans. J'écoute et je répète tous les jours.|duh-PWEE duh ZOHN zhay-KOOT ay zhuh ray-PET too lay ZHOOR|Two years. I listen and repeat every day.
A|Et ton objectif ?|ay tohn ob-zhek-TEEF|And your goal?
B|Je veux parler avec mes amis français.|zhuh vuh pahr-LAY ah-vek may zah-mee frohn-SEH|I want to speak with my French friends.
A|Bravo, tu parles très bien !|brah-VOH too PARL treh BYAN|Well done, you speak very well!` },
  ],
};
