// German: 26 units. Lines are  German | how to say it | English.  Dialogue lines start with the speaker (A or B).
export default {
  id: 'german',
  units: [
    { t: 'Hello and goodbye', lvl: 'A1',
      tip: 'Use "du" with friends, children and family, and "Sie" (always with a capital S) with adults you do not know. "Guten Tag" is for the day, "Guten Abend" for the evening.',
      sound: 'The German "ch" after "i" is a soft hiss, like "ich". After "a", "o" or "u" it is rougher, like "Buch". The letter "z" is "ts".',
      w: `Hallo|HAH-loh|hello
Guten Morgen|GOO-ten MOR-gen|good morning
Guten Tag|GOO-ten TAHK|good day, hello
Guten Abend|GOO-ten AH-bent|good evening
Gute Nacht|GOO-teh NAHKHT|good night
Tschüss|CHÜSS|bye
Auf Wiedersehen|owf VEE-der-zay-en|goodbye
Danke|DAHN-keh|thank you
Bitte|BIT-teh|please, you're welcome
Entschuldigung|ent-SHUL-dee-goong|excuse me, sorry
Ja|YAH|yes
Nein|NINE|no`,
      p: `Wie geht es Ihnen?|vee GAYT ess EE-nen|How are you? (polite)
Wie geht's?|vee GAYTS|How is it going?
Gut, danke. Und Ihnen?|GOOT DAHN-keh. oont EE-nen|Fine, thanks. And you?
Bis später!|biss SHPAY-ter|See you later!`,
      d: `A|Guten Tag!|GOO-ten TAHK|Hello!
B|Guten Tag! Wie geht es Ihnen?|GOO-ten TAHK vee GAYT ess EE-nen|Hello! How are you?
A|Gut, danke. Und Ihnen?|GOOT DAHN-keh oont EE-nen|Fine, thanks. And you?
B|Auch gut, danke.|owkh GOOT DAHN-keh|Also fine, thanks.
A|Auf Wiedersehen!|owf VEE-der-zay-en|Goodbye!` },
    { t: 'Letters and sounds', lvl: 'A1',
      tip: 'German has three extra vowels with two dots: ä, ö, ü, and the sharp s, ß. Say "ä" like "eh", but learn the others by listening.',
      sound: '"ü" is "ee" with rounded lips. "ö" is "ay" with rounded lips. "W" is "v" and "v" is "f": Wasser is "VAH-ser", Vater is "FAH-ter".',
      w: `das Buch|dahs BOOKH|the book
die Straße|dee SHTRAH-seh|the street
das Brot|dahs BROHT|the bread
der Apfel|dair AHP-fel|the apple
die Schule|dee SHOO-leh|the school
das Haus|dahs HOWSS|the house
der Hund|dair HOONT|the dog
die Katze|dee KAHT-tseh|the cat
das Wasser|dahs VAH-ser|the water
der Vogel|dair FOH-gel|the bird
die Mütze|dee MÜT-tseh|the cap
schön|SHÖHN|beautiful`,
      p: `Wie schreibt man das?|vee SHRIPT mahn DAHS|How do you write that?
Bitte buchstabieren Sie.|BIT-teh bookh-shtah-BEE-ren zee|Please spell it.
Noch einmal, bitte.|nokh INE-mahl BIT-teh|Once more, please.
Langsamer, bitte.|LAHNG-zah-mer BIT-teh|More slowly, please.`,
      d: `A|Ich verstehe nicht.|ikh fer-SHTAY-eh nikht|I do not understand.
B|Ich wiederhole: Guten Tag.|ikh VEE-der-hoh-leh GOO-ten TAHK|I repeat: hello.
A|Langsamer, bitte.|LAHNG-zah-mer BIT-teh|More slowly, please.
B|Gu-ten Tag.|GOO-ten TAHK|Hel-lo.
A|Danke schön!|DAHN-keh SHÖHN|Thank you very much!` },
    { t: 'About me', lvl: 'A1',
      tip: 'The verb is always the second idea in the sentence: Ich heiße Anna. Ich wohne in Bangalore. "Sein" (to be) is: ich bin, du bist, er ist.',
      sound: '"Ich" is a soft hiss, not "ick". "Sp" and "st" at the start of a word are "shp" and "sht": sprechen is "SHPREH-khen".',
      w: `ich|IKH|I
du|DOO|you (friend)
Sie|ZEE|you (polite)
er|AIR|he
sie|ZEE|she, they
wir|VEER|we
ich heiße|ikh HY-seh|my name is
ich wohne|ikh VOH-neh|I live
ich bin|ikh BIN|I am
ich komme aus|ikh KOM-meh owss|I come from
Jahre alt|YAH-reh AHLT|years old
und|OONT|and`,
      p: `Wie heißt du?|vee HYST doo|What is your name?
Ich heiße Rahul.|ikh HY-seh rah-OOL|My name is Rahul.
Ich komme aus Indien.|ikh KOM-meh owss IN-dee-en|I come from India.
Ich bin zehn Jahre alt.|ikh bin TSAYN YAH-reh ahlt|I am ten years old.`,
      d: `A|Hallo! Wie heißt du?|HAH-loh vee HYST doo|Hello! What is your name?
B|Ich heiße Mia. Und du?|ikh HY-seh MEE-ah oont DOO|My name is Mia. And you?
A|Ich bin Rahul. Ich komme aus Indien.|ikh bin rah-OOL ikh KOM-meh owss IN-dee-en|I am Rahul. I come from India.
B|Wo wohnst du?|voh VOHNST doo|Where do you live?
A|Ich wohne in Bangalore.|ikh VOH-neh in bahn-gah-LOR|I live in Bangalore.` },
    { t: 'Numbers 1 to 10', lvl: 'A1',
      tip: 'Numbers 13 to 19 are built from the small number plus "zehn". Notice that German says "one-and-twenty" for 21: einundzwanzig.',
      sound: '"Zwei" is "tsvy". "Sechs" is "zeks". "Sieben" starts with a "z" sound, like "zee-ben".',
      w: `eins|YNTS|one
zwei|TSVY|two
drei|DRY|three
vier|FEER|four
fünf|FÜNF|five
sechs|ZEKS|six
sieben|ZEE-ben|seven
acht|AHKHT|eight
neun|NOYN|nine
zehn|TSAYN|ten
null|NOOL|zero
wie viele|vee FEE-leh|how many`,
      p: `Wie viel kostet das?|vee FEEL KOS-tet dahs|How much does that cost?
Ich habe zwei Brüder.|ikh HAH-beh tsvy BRÜ-der|I have two brothers.
Es gibt drei Katzen.|ess GIPT dry KAHT-tsen|There are three cats.
Zähl bis zehn.|TSAYL biss tsayn|Count to ten.`,
      d: `A|Hast du Geschwister?|HAHST doo geh-SHVIS-ter|Do you have brothers or sisters?
B|Ja, ich habe zwei Brüder und eine Schwester.|YAH ikh HAH-beh tsvy BRÜ-der oont INE-eh SHVES-ter|Yes, I have two brothers and a sister.
A|Wie alt sind sie?|vee AHLT zint zee|How old are they?
B|Fünf, acht und zehn.|FÜNF AHKHT oont TSAYN|Five, eight and ten.
A|Toll!|TOL|Great!` },
    { t: 'Family', lvl: 'A1',
      tip: 'German nouns have three genders: der (masc.), die (fem.), das (neut.). Learn each noun with its word for "the". All nouns start with a capital letter.',
      sound: 'The "ie" is a long "ee": Bruder, Schwester. The "ei" is "eye": Bein, mein. A common slip is mixing them up.',
      w: `die Familie|dee fah-MEE-lee-eh|the family
der Vater|dair FAH-ter|the father
die Mutter|dee MOOT-ter|the mother
der Bruder|dair BROO-der|the brother
die Schwester|dee SHVES-ter|the sister
der Opa|dair OH-pah|the grandfather
die Oma|dee OH-mah|the grandmother
der Onkel|dair ON-kel|the uncle
die Tante|dee TAHN-teh|the aunt
der Sohn|dair ZOHN|the son
die Tochter|dee TOKH-ter|the daughter
das Kind|dahs KINT|the child`,
      p: `Das ist meine Familie.|dahs ist MY-neh fah-MEE-lee-eh|This is my family.
Meine Mutter heißt Sita.|MY-neh MOOT-ter HYST SEE-tah|My mother is called Sita.
Ich habe einen kleinen Bruder.|ikh HAH-beh INE-en KLY-nen BROO-der|I have a little brother.
Meine Großeltern wohnen in Mysore.|MY-neh GROHSS-el-tern VOH-nen in mee-ZOR-eh|My grandparents live in Mysore.`,
      d: `A|Ist das deine Familie auf dem Foto?|ist DAHS DY-neh fah-MEE-lee-eh owf daym FOH-toh|Is that your family in the photo?
B|Ja, das sind mein Vater und meine Mutter.|YAH dahs zint mine FAH-ter oont MY-neh MOOT-ter|Yes, those are my father and my mother.
A|Und das kleine Mädchen?|oont dahs KLY-neh MAYD-khen|And the little girl?
B|Das ist meine Schwester. Sie ist sechs.|dahs ist MY-neh SHVES-ter zee ist ZEKS|That is my sister. She is six.
A|Sie ist süß!|zee ist ZÜSS|She is cute!` },
    { t: 'Food and drink', lvl: 'A1',
      tip: 'To order, say "Ich möchte …" (I would like). "Hunger haben" means to be hungry and "Durst haben" to be thirsty.',
      sound: 'In "möchte", say the "ch" as a soft hiss. "Brötchen" is "BRÖHT-khen". The letters "sch" are "sh".',
      w: `das Wasser|dahs VAH-ser|water
die Milch|dee MILKH|milk
der Tee|dair TAY|tea
der Kaffee|dair KAH-fay|coffee
der Saft|dair ZAHFT|juice
das Brot|dahs BROHT|bread
der Reis|dair RYS|rice
der Käse|dair KAY-zeh|cheese
das Ei|dahs EYE|egg
der Kuchen|dair KOO-khen|cake
die Suppe|dee ZOO-peh|soup
essen|ESS-en|to eat`,
      p: `Ich möchte ein Wasser, bitte.|ikh MÖKH-teh ine VAH-ser BIT-teh|I would like a water, please.
Ich habe Hunger.|ikh HAH-beh HOONG-er|I am hungry.
Ich habe Durst.|ikh HAH-beh DOORST|I am thirsty.
Das schmeckt gut!|dahs SHMEKT GOOT|That tastes good!`,
      d: `A|Was möchten Sie trinken?|vahs MÖKH-ten zee TRINK-en|What would you like to drink?
B|Einen Orangensaft, bitte.|INE-en oh-RAHN-zhen-zahft BIT-teh|An orange juice, please.
A|Und zu essen?|oont tsoo ESS-en|And to eat?
B|Ein Brötchen mit Käse, bitte.|ine BRÖHT-khen mit KAY-zeh BIT-teh|A bread roll with cheese, please.
A|Gern. Guten Appetit!|GAIRN GOO-ten ah-peh-TEET|Gladly. Enjoy your meal!` },
    { t: 'Colours', lvl: 'A1',
      tip: 'Colours sit before the noun and take an ending when used like that: ein roter Ball (a red ball), but der Ball ist rot.',
      sound: '"Gelb" is "gelp": a "b" at the end of a word is said as "p". "Grün" has the rounded "ü".',
      w: `rot|ROHT|red
blau|BLOW|blue
grün|GRÜN|green
gelb|GELP|yellow
schwarz|SHVAHRTS|black
weiß|VYSS|white
orange|oh-RAHN-zheh|orange
rosa|ROH-zah|pink
lila|LEE-lah|purple
braun|BROWN|brown
grau|GROW|grey
die Farbe|dee FAHR-beh|the colour`,
      p: `Was ist deine Lieblingsfarbe?|vahs ist DY-neh LEEP-lings-fahr-beh|What is your favourite colour?
Meine Lieblingsfarbe ist Blau.|MY-neh LEEP-lings-fahr-beh ist BLOW|My favourite colour is blue.
Ich habe ein rotes Kleid.|ikh HAH-beh ine ROH-tes KLYT|I have a red dress.
Der Himmel ist blau.|dair HIM-mel ist BLOW|The sky is blue.`,
      d: `A|Welche Farbe hat deine Tasche?|VEL-kheh FAHR-beh haht DY-neh TAH-sheh|What colour is your bag?
B|Sie ist grün und gelb.|zee ist GRÜN oont GELP|It is green and yellow.
A|Ich mag Rot.|ikh MAHK ROHT|I like red.
B|Rot ist sehr schön.|ROHT ist zair SHÖHN|Red is very pretty.
A|Danke!|DAHN-keh|Thank you!` },
    { t: 'Animals', lvl: 'A1',
      tip: 'To say "I like", use "ich mag" or "ich habe gern": Ich mag Tiere. Plurals change a lot in German, so learn them with the word.',
      sound: 'The "tz" in "Katze" is "ts". The "pf" in "Pferd" has both sounds said together: "pfairt".',
      w: `der Hund|dair HOONT|dog
die Katze|dee KAHT-tseh|cat
der Vogel|dair FOH-gel|bird
der Fisch|dair FISH|fish
das Pferd|dahs PFAIRT|horse
die Kuh|dee KOO|cow
das Kaninchen|dahs kah-NEEN-khen|rabbit
der Elefant|dair eh-leh-FAHNT|elephant
der Affe|dair AH-feh|monkey
der Tiger|dair TEE-ger|tiger
die Schildkröte|dee SHILT-kröh-teh|tortoise
das Tier|dahs TEER|the animal`,
      p: `Ich mag Tiere.|ikh MAHK TEE-reh|I like animals.
Ich habe einen kleinen Hund.|ikh HAH-beh INE-en KLY-nen HOONT|I have a small dog.
Die Katze schläft.|dee KAHT-tseh SHLAYFT|The cat is sleeping.
Der Elefant ist sehr groß.|dair eh-leh-FAHNT ist zair GROHSS|The elephant is very big.`,
      d: `A|Hast du ein Haustier?|HAHST doo ine HOWS-teer|Do you have a pet?
B|Ja, ich habe eine schwarze Katze.|YAH ikh HAH-beh INE-eh SHVAHR-tseh KAHT-tseh|Yes, I have a black cat.
A|Wie heißt sie?|vee HYST zee|What is she called?
B|Sie heißt Mimi.|zee HYST MEE-mee|She is called Mimi.
A|Die ist süß!|dee ist ZÜSS|She is cute!` },
    { t: 'Days and time', lvl: 'A1',
      tip: 'German days and months are written with a capital letter. "Am Montag" means "on Monday". Say "Es ist acht Uhr" for the time.',
      sound: 'The ending "-tag" is "tahk". "Mittwoch" is "MIT-vokh". The "w" in German is always "v".',
      w: `Montag|MOHN-tahk|Monday
Dienstag|DEENS-tahk|Tuesday
Mittwoch|MIT-vokh|Wednesday
Donnerstag|DON-ners-tahk|Thursday
Freitag|FRY-tahk|Friday
Samstag|ZAHMS-tahk|Saturday
Sonntag|ZON-tahk|Sunday
heute|HOY-teh|today
morgen|MOR-gen|tomorrow
gestern|GES-tern|yesterday
die Uhr|dee OOR|the clock, o'clock
der Morgen|dair MOR-gen|the morning`,
      p: `Welcher Tag ist heute?|VEL-kher TAHK ist HOY-teh|What day is it today?
Es ist acht Uhr.|ess ist AHKHT OOR|It is eight o'clock.
Um wie viel Uhr?|oom vee FEEL OOR|At what time?
Bis morgen!|biss MOR-gen|See you tomorrow!`,
      d: `A|Welcher Tag ist heute?|VEL-kher TAHK ist HOY-teh|What day is it today?
B|Heute ist Dienstag.|HOY-teh ist DEENS-tahk|Today is Tuesday.
A|Wann beginnt die Schule?|vahn beh-GINT dee SHOO-leh|When does school start?
B|Um halb neun.|oom HAHLP NOYN|At half past eight.
A|Gut. Bis morgen!|GOOT biss MOR-gen|Good. See you tomorrow!` },
    { t: 'At home', lvl: 'A1',
      tip: 'Use "es gibt" for "there is": In meinem Zimmer gibt es ein Bett. "In" with a place that is "where" takes dem or der.',
      sound: '"Zimmer" is "TSIM-mer": the "z" is "ts". "Tür" has the rounded "ü". The "ch" in "Küche" is a soft hiss.',
      w: `das Zimmer|dahs TSIM-mer|the room
die Küche|dee KÜ-kheh|the kitchen
das Wohnzimmer|dahs VOHN-tsim-mer|the living room
das Bad|dahs BAHT|the bathroom
die Tür|dee TÜR|the door
das Fenster|dahs FEN-ster|the window
der Tisch|dair TISH|the table
der Stuhl|dair SHTOOL|the chair
das Bett|dahs BET|the bed
der Garten|dair GAHR-ten|the garden
in|IN|in
unter|OON-ter|under`,
      p: `Das ist mein Zimmer.|dahs ist MINE TSIM-mer|This is my room.
Es gibt ein Bett und einen Tisch.|ess gipt ine BET oont INE-en TISH|There is a bed and a table.
Wo ist die Katze?|voh ist dee KAHT-tseh|Where is the cat?
Sie ist unter dem Tisch.|zee ist OON-ter daym TISH|She is under the table.`,
      d: `A|Wo ist mein Schlüssel?|voh ist mine SHLÜ-sel|Where is my key?
B|Er ist in der Küche.|air ist in dair KÜ-kheh|It is in the kitchen.
A|Auf dem Tisch?|owf daym TISH|On the table?
B|Nein, unter dem Stuhl.|nine OON-ter daym SHTOOL|No, under the chair.
A|Danke, ich habe ihn!|DAHN-keh ikh HAH-beh EEN|Thanks, I have it!` },
    { t: 'Numbers 11 to 100 and money', lvl: 'A2',
      tip: 'In German you say the units first: 25 is fünfundzwanzig, "five-and-twenty". Prices say "Euro" and "Cent".',
      sound: '"Zwanzig" ends in a soft "ikh". "Dreißig" is "DRY-sikh". "Hundert" is "HOON-dert".',
      w: `elf|ELF|eleven
zwölf|TSVÖLF|twelve
fünfzehn|FÜNF-tsayn|fifteen
zwanzig|TSVAHN-tsikh|twenty
dreißig|DRY-sikh|thirty
vierzig|FEER-tsikh|forty
fünfzig|FÜNF-tsikh|fifty
sechzig|ZEKH-tsikh|sixty
siebzig|ZEEP-tsikh|seventy
achtzig|AHKH-tsikh|eighty
hundert|HOON-dert|one hundred
der Euro|dair OY-roh|the euro`,
      p: `Das kostet zwanzig Euro.|dahs KOS-tet TSVAHN-tsikh OY-roh|That costs twenty euros.
Das ist zu teuer.|dahs ist tsoo TOY-er|That is too expensive.
Kann ich mit Karte zahlen?|kahn ikh mit KAHR-teh TSAH-len|Can I pay by card?
Ich zahle bar.|ikh TSAH-leh BAHR|I pay in cash.`,
      d: `A|Entschuldigung, was kostet das Buch?|ent-SHUL-dee-goong vahs KOS-tet dahs BOOKH|Excuse me, how much is the book?
B|Fünfzehn Euro.|FÜNF-tsayn OY-roh|Fifteen euros.
A|Und das Heft?|oont dahs HEFT|And the notebook?
B|Drei Euro fünfzig.|dry OY-roh FÜNF-tsikh|Three euros fifty.
A|Ich nehme beides, danke.|ikh NAY-meh BY-des DAHN-keh|I will take both, thanks.` },
    { t: 'Shopping', lvl: 'A2',
      tip: '"Ich suche …" means "I am looking for …". "Haben Sie …?" is the polite way to ask if a shop has something.',
      sound: '"Kaufen" is "KOW-fen". "Geschäft" is "geh-SHEFT". The "äu" and "eu" both sound like "oy".',
      w: `das Geschäft|dahs geh-SHEFT|the shop
der Markt|dair MAHRKT|the market
kaufen|KOW-fen|to buy
verkaufen|fer-KOW-fen|to sell
teuer|TOY-er|expensive
billig|BIL-likh|cheap
die Größe|dee GRÖH-sseh|the size
die Tasche|dee TAH-sheh|the bag
die Schuhe|dee SHOO-eh|the shoes
das Hemd|dahs HEMT|the shirt
die Hose|dee HOH-zeh|the trousers
das Kleid|dahs KLYT|the dress`,
      p: `Ich suche ein blaues Hemd.|ikh ZOO-kheh ine BLOW-es HEMT|I am looking for a blue shirt.
Haben Sie eine andere Größe?|HAH-ben zee INE-eh AHN-deh-reh GRÖH-sseh|Do you have another size?
Kann ich es anprobieren?|kahn ikh ess AHN-proh-bee-ren|Can I try it on?
Ich schaue nur.|ikh SHOW-eh NOOR|I am just looking.`,
      d: `A|Guten Tag, kann ich helfen?|GOO-ten TAHK kahn ikh HEL-fen|Hello, can I help?
B|Ich suche ein Kleid für meine Tochter.|ikh ZOO-kheh ine KLYT für MY-neh TOKH-ter|I am looking for a dress for my daughter.
A|Welche Größe?|VEL-kheh GRÖH-sseh|What size?
B|Für acht Jahre.|für AHKHT YAH-reh|For eight years.
A|Hier ist ein rosa Kleid. Es ist sehr schön.|HEER ist ine ROH-zah KLYT ess ist zair SHÖHN|Here is a pink dress. It is very pretty.` },
    { t: 'Fruit and vegetables', lvl: 'A2',
      tip: 'For amounts say "ein Kilo Äpfel" (a kilo of apples). German does not use "of" between the quantity and the thing.',
      sound: '"Äpfel" is "EP-fel". "Kartoffel" is "kar-TOF-fel". The letter "ß" is a sharp "ss".',
      w: `der Apfel|dair AHP-fel|apple
die Banane|dee bah-NAH-neh|banana
die Orange|dee oh-RAHN-zheh|orange
die Mango|dee MAHN-goh|mango
die Trauben|dee TROW-ben|grapes
die Tomate|dee toh-MAH-teh|tomato
die Kartoffel|dee kahr-TOF-fel|potato
die Zwiebel|dee TSVEE-bel|onion
die Karotte|dee kah-ROT-teh|carrot
der Kohl|dair KOHL|cabbage
der Salat|dair zah-LAHT|lettuce, salad
ein Kilo|ine KEE-loh|a kilo`,
      p: `Ein Kilo Tomaten, bitte.|ine KEE-loh toh-MAH-ten BIT-teh|A kilo of tomatoes, please.
Die Äpfel sind frisch.|dee EP-fel zint FRISH|The apples are fresh.
Ich mag Mangos.|ikh MAHK MAHN-gohs|I like mangoes.
Das ist alles, danke.|dahs ist AHL-les DAHN-keh|That is all, thanks.`,
      d: `A|Guten Tag! Was darf es sein?|GOO-ten TAHK vahs DAHRF ess ZINE|Hello! What can I get you?
B|Zwei Kilo Äpfel und ein Kilo Karotten.|tsvy KEE-loh EP-fel oont ine KEE-loh kah-ROT-ten|Two kilos of apples and a kilo of carrots.
A|Bitte schön. Sonst noch etwas?|BIT-teh SHÖHN zonst nokh ET-vahs|Here you are. Anything else?
B|Nein, das ist alles. Was kostet das?|nine dahs ist AHL-les vahs KOS-tet DAHS|No, that is all. How much is that?
A|Neun Euro.|NOYN OY-roh|Nine euros.` },
    { t: 'Body and health', lvl: 'A2',
      tip: 'To say where it hurts, use "Mein … tut weh": Mein Kopf tut weh. "Weh tun" means "to hurt".',
      sound: 'In "Bauch" and "Kopf" the vowel is long or short as you hear it. "Hals" is "HAHLS", with a short "a".',
      w: `der Kopf|dair KOPF|head
der Arm|dair AHRM|arm
die Hand|dee HAHNT|hand
das Bein|dahs BINE|leg
der Fuß|dair FOOSS|foot
der Bauch|dair BOWKH|stomach
der Rücken|dair RÜ-ken|back
das Auge|dahs OW-geh|eye
der Mund|dair MOONT|mouth
die Nase|dee NAH-zeh|nose
der Arzt|dair AHRTST|the doctor
krank|KRAHNK|sick`,
      p: `Mein Kopf tut weh.|mine KOPF toot VAY|My head hurts.
Ich bin krank.|ikh bin KRAHNK|I am ill.
Ich habe Fieber.|ikh HAH-beh FEE-ber|I have a fever.
Ich muss zum Arzt gehen.|ikh MOOSS tsoom AHRTST GAY-en|I must go to the doctor.`,
      d: `A|Was ist los?|vahs ist LOHS|What is wrong?
B|Mein Bauch tut seit gestern weh.|mine BOWKH toot zite GES-tern VAY|My stomach has hurt since yesterday.
A|Hast du Fieber?|HAHST doo FEE-ber|Do you have a fever?
B|Nein, aber ich bin müde.|nine AH-ber ikh bin MÜ-deh|No, but I am tired.
A|Ruh dich aus und trink Wasser.|ROO dikh OWSS oont TRINK VAH-ser|Rest and drink water.` },
    { t: 'School and work', lvl: 'A2',
      tip: 'For a job, German drops the "a": Ich bin Lehrer (I am a teacher). Women add -in: Lehrerin, Ärztin.',
      sound: '"Schule" is "SHOO-leh". "Beruf" is "beh-ROOF". The "au" is "ow" and the "eu" is "oy".',
      w: `die Schule|dee SHOO-leh|the school
die Klasse|dee KLAH-seh|the class
der Lehrer|dair LAY-rer|the teacher
der Schüler|dair SHÜ-ler|the pupil
das Buch|dahs BOOKH|the book
das Heft|dahs HEFT|the notebook
der Stift|dair SHTIFT|the pen
die Arbeit|dee AR-bite|the work
das Büro|dahs bü-ROH|the office
der Ingenieur|dair in-zhen-YÖHR|the engineer
lernen|LAIR-nen|to learn
arbeiten|AR-by-ten|to work`,
      p: `Ich bin Schüler in Klasse fünf.|ikh bin SHÜ-ler in KLAH-seh FÜNF|I am a pupil in class five.
Meine Mutter ist Ärztin.|MY-neh MOOT-ter ist AIRTS-tin|My mother is a doctor.
Mein Vater arbeitet im Büro.|mine FAH-ter AR-by-tet im bü-ROH|My father works in an office.
Ich lerne gern Deutsch.|ikh LAIR-neh GAIRN DOYTSH|I enjoy learning German.`,
      d: `A|Gehst du gern zur Schule?|GAYST doo GAIRN tsoor SHOO-leh|Do you like going to school?
B|Ja, ich mag Mathe und Sport.|YAH ikh MAHK MAH-teh oont SHPORT|Yes, I like maths and sport.
A|Was macht dein Vater?|vahs MAHKHT dine FAH-ter|What does your father do?
B|Er ist Ingenieur.|air ist in-zhen-YÖHR|He is an engineer.
A|Das ist interessant.|dahs ist in-teh-reh-SAHNT|That is interesting.` },
    { t: 'Weather and seasons', lvl: 'A2',
      tip: 'Say "Es regnet" (it rains) and "Es schneit" (it snows). The weather word "es" is always there, like "it" in English.',
      sound: '"Sonne" is "ZON-neh". "Regen" is "RAY-gen". The letter "s" before a vowel is a buzzing "z".',
      w: `das Wetter|dahs VET-ter|the weather
die Sonne|dee ZON-neh|the sun
der Regen|dair RAY-gen|the rain
der Schnee|dair SHNAY|the snow
der Wind|dair VINT|the wind
die Wolke|dee VOL-keh|the cloud
heiß|HYSS|hot
kalt|KAHLT|cold
der Sommer|dair ZOM-mer|summer
der Winter|dair VIN-ter|winter
der Frühling|dair FRÜ-ling|spring
der Herbst|dair HAIRPST|autumn`,
      p: `Wie ist das Wetter?|vee ist dahs VET-ter|What is the weather like?
Heute ist es heiß.|HOY-teh ist ess HYSS|Today it is hot.
Es regnet viel.|ess RAYG-net FEEL|It rains a lot.
Ich mag den Winter.|ikh MAHK dayn VIN-ter|I like winter.`,
      d: `A|Wie ist das Wetter in Bangalore?|vee ist dahs VET-ter in bahn-gah-LOR|What is the weather like in Bangalore?
B|Es ist mild, aber im Sommer regnet es.|ess ist MILT AH-ber im ZOM-mer RAYG-net ess|It is mild, but in summer it rains.
A|Und in Berlin?|oont in bair-LEEN|And in Berlin?
B|Im Winter ist es sehr kalt.|im VIN-ter ist ess zair KAHLT|In winter it is very cold.
A|Ich mag den Frühling am liebsten.|ikh MAHK dayn FRÜ-ling ahm LEEP-sten|I like spring best.` },
    { t: 'Travel and transport', lvl: 'A2',
      tip: 'Use "mit" with a vehicle: mit dem Zug (by train), mit dem Bus. On foot is "zu Fuß".',
      sound: '"Zug" is "TSOOK". "Flughafen" is "FLOOK-hah-fen". A "g" at the end of a word is often a "k".',
      w: `der Zug|dair TSOOK|the train
der Bus|dair BOOSS|the bus
das Auto|dahs OW-toh|the car
das Fahrrad|dahs FAHR-raht|the bicycle
das Flugzeug|dahs FLOOK-tsoyk|the plane
das Schiff|dahs SHIF|the ship
die Fahrkarte|dee FAHR-kahr-teh|the ticket
der Bahnhof|dair BAHN-hohf|the station
der Flughafen|dair FLOOK-hah-fen|the airport
die Reise|dee RY-zeh|the trip
abfahren|AHP-fah-ren|to leave
ankommen|AHN-kom-men|to arrive`,
      p: `Ich reise mit dem Zug.|ikh RY-zeh mit daym TSOOK|I travel by train.
Eine Fahrkarte nach Berlin, bitte.|INE-eh FAHR-kahr-teh nahkh bair-LEEN BIT-teh|A ticket to Berlin, please.
Der Zug fährt um neun Uhr ab.|dair tsook FAIRT oom noyn OOR ahp|The train leaves at nine o'clock.
Wo ist der Bahnhof?|voh ist dair BAHN-hohf|Where is the station?`,
      d: `A|Guten Tag, einmal hin und zurück nach Berlin, bitte.|GOO-ten TAHK INE-mahl HIN oont tsoo-RÜK nahkh bair-LEEN BIT-teh|Hello, a return ticket to Berlin, please.
B|Das macht vierzig Euro.|dahs MAHKHT FEER-tsikh OY-roh|That is forty euros.
A|Von welchem Gleis fährt der Zug?|fon VEL-khem GLICE fairt dair TSOOK|From which platform does the train leave?
B|Von Gleis drei.|fon GLICE DRY|From platform three.
A|Danke, schönen Tag!|DAHN-keh SHÖH-nen TAHK|Thanks, have a nice day!` },
    { t: 'Directions and town', lvl: 'A2',
      tip: 'To ask the way say "Entschuldigung, wo ist …?" To give directions say links (left), rechts (right) and geradeaus (straight on).',
      sound: '"Rechts" is "REKHTS". "Geradeaus" is "geh-RAH-deh-ows". The "r" is made at the back of the throat.',
      w: `die Stadt|dee SHTAHT|the town
die Straße|dee SHTRAH-seh|the street
links|LINKS|to the left
rechts|REKHTS|to the right
geradeaus|geh-RAH-deh-ows|straight on
nah|NAH|near
weit|VITE|far
die Bank|dee BAHNK|the bank
die Apotheke|dee ah-poh-TAY-keh|the pharmacy
das Krankenhaus|dahs KRAHN-ken-hows|the hospital
der Park|dair PAHRK|the park
das Restaurant|dahs res-toh-RAHN|the restaurant`,
      p: `Entschuldigung, wo ist die Apotheke?|ent-SHUL-dee-goong voh ist dee ah-poh-TAY-keh|Excuse me, where is the pharmacy?
Gehen Sie links.|GAY-en zee LINKS|Go left.
Gehen Sie geradeaus.|GAY-en zee geh-RAH-deh-ows|Go straight on.
Es ist ganz in der Nähe.|ess ist GAHNTS in dair NAY-eh|It is very close.`,
      d: `A|Entschuldigung, wo ist das Krankenhaus?|ent-SHUL-dee-goong voh ist dahs KRAHN-ken-hows|Excuse me, where is the hospital?
B|Gehen Sie geradeaus und dann rechts.|GAY-en zee geh-RAH-deh-ows oont dahn REKHTS|Go straight on and then right.
A|Ist es weit?|ist ess VITE|Is it far?
B|Nein, nur fünf Minuten.|nine NOOR fünf mee-NOO-ten|No, only five minutes.
A|Vielen Dank!|FEE-len DAHNK|Thank you very much!` },
    { t: 'Daily actions', lvl: 'A2',
      tip: 'Regular verbs end in -en: ich spiele, du spielst, er spielt, wir spielen. Learn this pattern and you know most verbs.',
      sound: 'The ending -st in "du spielst" is said clearly. "Ich" is soft, "du" is "doo", "er" is "air".',
      w: `sprechen|SHPREH-khen|to speak
essen|ESS-en|to eat
trinken|TRIN-ken|to drink
schlafen|SHLAH-fen|to sleep
spielen|SHPEE-len|to play
lesen|LAY-zen|to read
schreiben|SHRY-ben|to write
hören|HÖH-ren|to listen, to hear
sehen|ZAY-en|to see
mögen|MÖH-gen|to like
gehen|GAY-en|to go
machen|MAH-khen|to do, to make`,
      p: `Ich stehe um sieben Uhr auf.|ikh SHTAY-eh oom ZEE-ben OOR owf|I get up at seven.
Ich gehe zu Fuß zur Schule.|ikh GAY-eh tsoo FOOSS tsoor SHOO-leh|I walk to school.
Wir spielen Fußball.|veer SHPEE-len FOOSS-bahl|We play football.
Er liest ein Buch.|air LEEST ine BOOKH|He is reading a book.`,
      d: `A|Was machst du am Abend?|vahs MAHKHST doo ahm AH-bent|What do you do in the evening?
B|Ich mache Hausaufgaben und spiele dann.|ikh MAH-kheh HOWS-owf-gah-ben oont SHPEE-leh dahn|I do my homework and then play.
A|Siehst du fern?|ZEEST doo FAIRN|Do you watch TV?
B|Ein bisschen, aber ich lese lieber.|ine BISS-khen AH-ber ikh LAY-zeh LEE-ber|A little, but I would rather read.
A|Ich auch.|ikh OWKH|Me too.` },
    { t: 'Asking questions', lvl: 'A2',
      tip: 'In a question with a question word, the verb comes second: Wo wohnst du? For a yes or no question, the verb comes first: Wohnst du hier?',
      sound: '"Wer" is "vair", "wie" is "vee", "was" is "vahs". Question words in German mostly begin with "w".',
      w: `wer|VAIR|who
was|VAHS|what
wo|VOH|where
wann|VAHN|when
warum|vah-ROOM|why
wie|VEE|how
wie viel|vee FEEL|how much
welche|VEL-kheh|which
weil|VILE|because
vielleicht|fee-LYKHT|maybe
wirklich|VIRK-likh|really
woher|voh-HAIR|from where`,
      p: `Was ist das?|vahs ist DAHS|What is that?
Wo wohnst du?|voh VOHNST doo|Where do you live?
Warum weinst du?|vah-ROOM VINEST doo|Why are you crying?
Kommst du mit mir?|KOMST doo mit MEER|Are you coming with me?`,
      d: `A|Wohin gehst du morgen?|voh-HIN GAYST doo MOR-gen|Where are you going tomorrow?
B|Ich gehe mit meiner Schwester in den Park.|ikh GAY-eh mit MY-ner SHVES-ter in dayn PAHRK|I am going to the park with my sister.
A|Warum in den Park?|vah-ROOM in dayn PAHRK|Why the park?
B|Weil ich Geburtstag habe.|vile ikh geh-BOORTS-tahk HAH-beh|Because it is my birthday.
A|Alles Gute zum Geburtstag!|AHL-les GOO-teh tsoom geh-BOORTS-tahk|Happy birthday!` },
    { t: 'What I did', lvl: 'B1',
      tip: 'The everyday past uses "haben" or "sein" plus a verb ending: Ich habe gespielt (I played), ich bin gegangen (I went). Go and travel verbs take "sein".',
      sound: 'The "ge-" at the start of the past form is light: "ge-SHPEELT". The stress stays on the main part of the verb.',
      w: `gestern|GES-tern|yesterday
letzte Woche|LETS-teh VOKH-eh|last week
ich habe gegessen|ikh HAH-beh geh-GESS-en|I ate
ich habe gespielt|ikh HAH-beh geh-SHPEELT|I played
ich habe gesehen|ikh HAH-beh geh-ZAY-en|I saw
ich habe gemacht|ikh HAH-beh geh-MAHKHT|I did, I made
ich bin gegangen|ikh bin geh-GAHN-gen|I went
ich bin geblieben|ikh bin geh-BLEE-ben|I stayed
ich habe gekauft|ikh HAH-beh geh-KOWFT|I bought
ich habe geschlafen|ikh HAH-beh geh-SHLAH-fen|I slept
schon|SHOHN|already
dann|DAHN|then`,
      p: `Gestern bin ich auf den Markt gegangen.|GES-tern bin ikh owf dayn MAHRKT geh-GAHN-gen|Yesterday I went to the market.
Ich habe einen Film gesehen.|ikh HAH-beh INE-en FILM geh-ZAY-en|I watched a film.
Was hast du gemacht?|vahs HAHST doo geh-MAHKHT|What did you do?
Wir haben gut gegessen.|veer HAH-ben GOOT geh-GESS-en|We ate well.`,
      d: `A|Was hast du am Wochenende gemacht?|vahs HAHST doo ahm VOKH-en-en-deh geh-MAHKHT|What did you do at the weekend?
B|Am Samstag bin ich zu meiner Oma gegangen.|ahm ZAHMS-tahk bin ikh tsoo MY-ner OH-mah geh-GAHN-gen|On Saturday I went to my grandma's.
A|Was habt ihr gegessen?|vahs HAHPT eer geh-GESS-en|What did you eat?
B|Reis und Gemüse.|RYS oont geh-MÜ-zeh|Rice and vegetables.
A|Das klingt lecker.|dahs KLINGT LEK-ker|That sounds tasty.` },
    { t: 'Plans for the future', lvl: 'B1',
      tip: 'For plans, use the present tense with a time word: Morgen gehe ich in den Park. Or use "werden": ich werde gehen.',
      sound: '"Werden" is "VAIR-den". "Zukunft" is "TSOO-koonft". The "z" is always "ts".',
      w: `morgen|MOR-gen|tomorrow
bald|BAHLT|soon
nächste Woche|NEKH-steh VOKH-eh|next week
ich werde|ikh VAIR-deh|I will
du wirst|doo VIRST|you will
er wird|air VIRT|he will
wir werden|veer VAIR-den|we will
wollen|VOL-len|to want
können|KÖN-nen|to be able to
der Plan|dair PLAHN|the plan
die Zukunft|dee TSOO-koonft|the future
ich hoffe|ikh HOF-feh|I hope`,
      p: `Morgen besuche ich meinen Freund.|MOR-gen beh-ZOO-kheh ikh MY-nen FROYNT|Tomorrow I will visit my friend.
Wir fahren nach Deutschland.|veer FAH-ren nahkh DOYTSH-lahnt|We are going to Germany.
Ich will Ärztin werden.|ikh VIL AIRTS-tin VAIR-den|I want to become a doctor.
Ich hoffe, das Wetter wird schön.|ikh HOF-feh dahs VET-ter virt SHÖHN|I hope the weather will be nice.`,
      d: `A|Was machst du im Sommer?|vahs MAHKHST doo im ZOM-mer|What are you doing in the summer?
B|Wir fliegen nach Deutschland.|veer FLEE-gen nahkh DOYTSH-lahnt|We are flying to Germany.
A|Besucht ihr Berlin?|beh-ZOOKHT eer bair-LEEN|Will you visit Berlin?
B|Ja, und wir besteigen den Fernsehturm.|YAH oont veer beh-SHTY-gen dayn FAIRN-zay-toorm|Yes, and we will go up the TV tower.
A|Du hast Glück!|doo HAHST GLÜK|You are lucky!` },
    { t: 'Feelings and opinions', lvl: 'B1',
      tip: 'To give an opinion say "Ich finde, dass …" (I think that …) or "Meiner Meinung nach …" (in my opinion). To agree say "Ich stimme zu".',
      sound: '"Glücklich" is "GLÜK-likh". "Traurig" is "TROW-rikh". The ending "-ig" is a soft "ikh".',
      w: `glücklich|GLÜK-likh|happy
traurig|TROW-rikh|sad
wütend|VÜ-tent|angry
müde|MÜ-deh|tired
besorgt|beh-ZORKT|worried
stolz|SHTOLTS|proud
aufgeregt|OWF-geh-raykt|excited
ich finde|ikh FIN-deh|I think
ich glaube|ikh GLOW-beh|I believe
meiner Meinung nach|MY-ner MY-noong nahkh|in my opinion
einverstanden|INE-fer-shtahn-den|agreed
nicht einverstanden|nikht INE-fer-shtahn-den|I disagree`,
      p: `Ich bin heute sehr glücklich.|ikh bin HOY-teh zair GLÜK-likh|I am very happy today.
Meiner Meinung nach ist das eine gute Idee.|MY-ner MY-noong nahkh ist dahs INE-eh GOO-teh ee-DAY|In my opinion it is a good idea.
Ich bin nicht einverstanden.|ikh bin nikht INE-fer-shtahn-den|I do not agree.
Wie fühlst du dich?|vee FÜLST doo DIKH|How do you feel?`,
      d: `A|Wie fühlst du dich heute?|vee FÜLST doo dikh HOY-teh|How do you feel today?
B|Ich bin ein bisschen besorgt wegen der Prüfung.|ikh bin ine BISS-khen beh-ZORKT VAY-gen dair PRÜ-foong|I am a bit worried about the exam.
A|Du hast doch gut gelernt, oder?|doo HAHST dokh GOOT geh-LAIRNT OH-der|You studied hard, did you not?
B|Ja, ich glaube, es geht gut.|YAH ikh GLOW-beh ess GAYT GOOT|Yes, I think it will go well.
A|Ich bin sicher, du schaffst das.|ikh bin ZIKH-er doo SHAHFST dahs|I am sure you can do it.` },
    { t: 'Restaurant and hotel', lvl: 'B1',
      tip: 'Say "Die Rechnung, bitte" for the bill. In Germany, tips are usually rounded up when you pay: you say the total you want to pay.',
      sound: '"Rechnung" is "REKH-noong". "Reservierung" is "ray-zair-VEE-roong". The ending "-ung" is "oong".',
      w: `die Reservierung|dee ray-zair-VEE-roong|the booking
ein Tisch für zwei|ine TISH für TSVY|a table for two
die Speisekarte|dee SHPY-zeh-kahr-teh|the menu
die Vorspeise|dee FOR-shpy-zeh|the starter
das Hauptgericht|dahs HOWPT-geh-rikht|the main course
der Nachtisch|dair NAHKH-tish|the dessert
die Rechnung|dee REKH-noong|the bill
das Zimmer|dahs TSIM-mer|the room
der Schlüssel|dair SHLÜ-sel|the key
das Frühstück|dahs FRÜ-shtük|breakfast
vegetarisch|veh-geh-TAH-rish|vegetarian
die Allergie|dee ah-lair-GEE|the allergy`,
      p: `Einen Tisch für vier, bitte.|INE-en TISH für FEER BIT-teh|A table for four, please.
Ich bin Vegetarier.|ikh bin veh-geh-TAH-ree-er|I am vegetarian. (boy)
Die Rechnung, bitte.|dee REKH-noong BIT-teh|The bill, please.
Ich habe ein Zimmer reserviert.|ikh HAH-beh ine TSIM-mer ray-zair-VEERT|I have booked a room.`,
      d: `A|Guten Abend. Haben Sie reserviert?|GOO-ten AH-bent HAH-ben zee ray-zair-VEERT|Good evening. Have you booked?
B|Ja, auf den Namen Sharma, für vier Personen.|YAH owf dayn NAH-men SHAHR-mah für FEER pair-ZOH-nen|Yes, in the name of Sharma, for four people.
A|Hier entlang, bitte. Hier ist die Speisekarte.|HEER ent-LAHNG BIT-teh HEER ist dee SHPY-zeh-kahr-teh|This way, please. Here is the menu.
B|Wir sind Vegetarier. Was empfehlen Sie?|veer zint veh-geh-TAH-ree-er vahs emp-FAY-len zee|We are vegetarian. What do you recommend?
A|Ich empfehle die Suppe und die Pfannkuchen.|ikh emp-FAY-leh dee ZOO-peh oont dee PFAHN-koo-khen|I recommend the soup and the pancakes.` },
    { t: 'Festivals and culture', lvl: 'B1',
      tip: 'German greetings for holidays: "Frohe Weihnachten" (Merry Christmas), "Frohes Neues Jahr" (Happy New Year), "Alles Gute zum Geburtstag".',
      sound: '"Weihnachten" is "VY-nahkh-ten". "Fest" is "FEST". The "ei" is "eye".',
      w: `das Fest|dahs FEST|the festival, the party
Weihnachten|VY-nahkh-ten|Christmas
Ostern|OHS-tern|Easter
Diwali|dee-VAH-lee|Diwali
der Geburtstag|dair geh-BOORTS-tahk|the birthday
das Geschenk|dahs geh-SHENK|the gift
die Musik|dee moo-ZEEK|the music
der Tanz|dair TAHNTS|the dance
das Feuerwerk|dahs FOY-er-vairk|the fireworks
feiern|FY-ern|to celebrate
die Tradition|dee trah-dee-TSYOHN|the tradition
fröhlich|FRÖH-likh|merry, cheerful`,
      p: `Frohe Weihnachten!|FROH-eh VY-nahkh-ten|Merry Christmas!
Frohes Neues Jahr!|FROH-es NOY-es YAHR|Happy New Year!
Wir feiern Diwali mit der Familie.|veer FY-ern dee-VAH-lee mit dair fah-MEE-lee-eh|We celebrate Diwali with the family.
Das ist eine schöne Tradition.|dahs ist INE-eh SHÖH-neh trah-dee-TSYOHN|That is a lovely tradition.`,
      d: `A|Was feiert ihr im Oktober?|vahs FY-ert eer im ok-TOH-ber|What do you celebrate in October?
B|Wir feiern Diwali, das Lichterfest.|veer FY-ern dee-VAH-lee dahs LIKH-ter-fest|We celebrate Diwali, the festival of lights.
A|Was macht ihr da?|vahs MAHKHT eer DAH|What do you do?
B|Wir zünden Lampen an und essen Süßigkeiten.|veer TSÜN-den LAHM-pen AHN oont ESS-en ZÜ-sikh-ky-ten|We light lamps and eat sweets.
A|Wie wunderbar!|vee VOON-der-bahr|How wonderful!` },
    { t: 'Telling my story', lvl: 'B1',
      tip: 'Link ideas with small words: und (and), aber (but), weil (because), deshalb (so), dann (then). After "weil" the verb goes to the end: weil ich müde bin.',
      sound: '"Deshalb" is "DES-hahlp". The "b" at the end sounds like "p". "Endlich" is "ENT-likh".',
      w: `zuerst|tsoo-AIRST|first
dann|DAHN|then
danach|dah-NAHKH|after that
schließlich|SHLEES-likh|finally
aber|AH-ber|but
deshalb|DES-hahlp|so, that is why
während|VAY-rent|during, while
seit|ZITE|since
wenn|VEN|when, if
immer|IM-mer|always
oft|OFT|often
selten|ZEL-ten|rarely`,
      p: `Ich erzähle dir meine Geschichte.|ikh air-TSAY-leh deer MY-neh geh-SHIKH-teh|I will tell you my story.
Zuerst habe ich in Bangalore gelernt.|tsoo-AIRST HAH-beh ikh in bahn-gah-LOR geh-LAIRNT|First, I studied in Bangalore.
Seit zwei Jahren lerne ich Deutsch.|zite TSVY YAH-ren LAIR-neh ikh DOYTSH|I have been learning German for two years.
Mein Traum ist zu reisen.|mine TROWM ist tsoo RY-zen|My dream is to travel.`,
      d: `A|Seit wann lernst du Deutsch?|zite VAHN LAIRNST doo DOYTSH|Since when have you been learning German?
B|Seit zwei Jahren. Ich höre und wiederhole jeden Tag.|zite tsvy YAH-ren ikh HÖH-reh oont VEE-der-hoh-leh YAY-den TAHK|For two years. I listen and repeat every day.
A|Und was ist dein Ziel?|oont vahs ist dine TSEEL|And what is your goal?
B|Ich möchte mit meinen deutschen Freunden sprechen.|ikh MÖKH-teh mit MY-nen DOY-tshen FROYN-den SHPREH-khen|I want to speak with my German friends.
A|Bravo, du sprichst sehr gut!|BRAH-voh doo SHPRIKHST zair GOOT|Well done, you speak very well!` },
  ],
};
