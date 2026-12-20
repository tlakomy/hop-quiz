// Carrot Clash question pack 3: 10 more questions per category (80 in all).
// Same shape as questions.js: [question, correct answer, wrong, wrong, wrong].
(() => {
const more = {
  hole: [
    ['What is a female rabbit called?', 'A doe', 'A sow', 'A hen', 'A jenny'],
    ['Which is true of a rabbit\u2019s front teeth?', 'They never stop growing', 'They fall out every spring', 'They are hollow', 'They are made of cartilage'],
    ['The network of tunnels where wild rabbits live is called a\u2026', 'Warren', 'Sett', 'Holt', 'Drey'],
    ['Which rabbit breed has ears that hang down instead of standing up?', 'Lop', 'Rex', 'Dutch', 'Himalayan'],
    ['The snowshoe hare is named for its\u2026', 'Large, furry hind feet', 'White winter tail', 'Habit of sliding down hills', 'Shoe-shaped tracks'],
    ['What colour does the mountain hare\u2019s coat turn in winter?', 'White', 'Black', 'Ginger', 'Silver-blue'],
    ['In Aesop\u2019s fable, which animal beats the hare in a race?', 'The tortoise', 'The hedgehog', 'The snail', 'The fox'],
    ['Behind its big front teeth a rabbit has a second, tiny pair. What are they called?', 'Peg teeth', 'Milk teeth', 'Tusks', 'Carnassials'],
    ['What is the proper word for a rabbit giving birth?', 'Kindling', 'Farrowing', 'Whelping', 'Foaling'],
    ['In Beatrix Potter\u2019s tale, which of Mrs Rabbit\u2019s children sneaks into Mr McGregor\u2019s garden?', 'Peter', 'Flopsy', 'Mopsy', 'Cotton-tail']
  ],
  patch: [
    ['Which nut is ground up to make marzipan?', 'Almond', 'Hazelnut', 'Cashew', 'Walnut'],
    ['What is the main ingredient of guacamole?', 'Avocado', 'Green peas', 'Courgette', 'Lime'],
    ['The kiwi fruit originally comes from which country?', 'China', 'New Zealand', 'Chile', 'Italy'],
    ['Which vegetable gives borscht its colour?', 'Beetroot', 'Red cabbage', 'Tomato', 'Radish'],
    ['Chocolate is made from the seeds of which tree?', 'Cacao', 'Carob', 'Kola', 'Coffee'],
    ['Which pasta\u2019s name means \u201clittle worms\u201d in Italian?', 'Vermicelli', 'Farfalle', 'Penne', 'Orecchiette'],
    ['Arborio rice is traditionally used for which dish?', 'Risotto', 'Paella', 'Sushi', 'Biryani'],
    ['What is tahini made from?', 'Sesame seeds', 'Chickpeas', 'Sunflower seeds', 'Almonds'],
    ['Which fruit is dried to make a prune?', 'Plum', 'Fig', 'Date', 'Apricot'],
    ['Which grain is traditional polenta made from?', 'Maize', 'Wheat', 'Barley', 'Millet']
  ],
  hist: [
    ['Who painted the ceiling of the Sistine Chapel?', 'Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Botticelli'],
    ['Which ship carried the Pilgrims to America in 1620?', 'Mayflower', 'Santa Mar\u00eda', 'Endeavour', 'Golden Hind'],
    ['In which year did the Titanic sink?', '1912', '1905', '1918', '1923'],
    ['Which queen reigned over Britain for 63 years, until 1901?', 'Victoria', 'Elizabeth I', 'Anne', 'Mary II'],
    ['The ruins of ancient Troy lie in which modern country?', 'T\u00fcrkiye', 'Greece', 'Italy', 'Egypt'],
    ['Which Roman emperor ordered a wall built across northern Britain in AD 122?', 'Hadrian', 'Nero', 'Trajan', 'Caligula'],
    ['Who was the first woman to fly solo across the Atlantic, in 1932?', 'Amelia Earhart', 'Bessie Coleman', 'Amy Johnson', 'Valentina Tereshkova'],
    ['Which movement, founded in Gda\u0144sk in 1980, helped end communist rule in Poland?', 'Solidarity', 'Charter 77', 'The Velvet Revolution', 'The Singing Revolution'],
    ['Which explorer\u2019s flagship in 1492 was the Santa Mar\u00eda?', 'Christopher Columbus', 'Vasco da Gama', 'Francis Drake', 'James Cook'],
    ['Who discovered the tomb of Tutankhamun in 1922?', 'Howard Carter', 'Heinrich Schliemann', 'Arthur Evans', 'Flinders Petrie']
  ],
  wild: [
    ['Which living bird lays the largest egg?', 'Ostrich', 'Emu', 'Mute swan', 'Golden eagle'],
    ['Which bird is the fastest animal on Earth when it dives?', 'Peregrine falcon', 'Golden eagle', 'Common swift', 'Gannet'],
    ['Which is the largest species of bear?', 'Polar bear', 'Giant panda', 'Sloth bear', 'Black bear'],
    ['Only female mosquitoes bite. Why?', 'They need blood to make eggs', 'Males have no mouth', 'Males only live one day', 'Females are far bigger'],
    ['Which animal\u2019s name comes from the Greek for \u201criver horse\u201d?', 'Hippopotamus', 'Rhinoceros', 'Walrus', 'Manatee'],
    ['What is the largest fish in the sea?', 'Whale shark', 'Great white shark', 'Ocean sunfish', 'Manta ray'],
    ['A newborn kangaroo is roughly the size of a\u2026', 'Jelly bean', 'Tennis ball', 'Banana', 'House cat'],
    ['Which land mammal has the longest pregnancy, about 22 months?', 'African elephant', 'Giraffe', 'Rhinoceros', 'Camel'],
    ['Which is the slowest-moving mammal?', 'Three-toed sloth', 'Koala', 'Giant panda', 'Hedgehog'],
    ['What do you call an animal that eats both plants and meat?', 'An omnivore', 'A herbivore', 'A scavenger', 'A detritivore']
  ],
  star: [
    ['Which planet spins tipped over on its side?', 'Uranus', 'Neptune', 'Saturn', 'Mercury'],
    ['What is the chemical formula of table salt?', 'NaCl', 'KCl', 'CaCO\u2083', 'NaOH'],
    ['Which gas makes up most of Earth\u2019s atmosphere?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon'],
    ['Roughly how fast does light travel?', '300,000 km per second', '300,000 km per hour', '30,000 km per second', '3 million km per second'],
    ['Who published the general theory of relativity in 1915?', 'Albert Einstein', 'Niels Bohr', 'Max Planck', 'Erwin Schr\u00f6dinger'],
    ['Which star is closest to Earth?', 'The Sun', 'Proxima Centauri', 'Sirius', 'Polaris'],
    ['Which blood type is known as the universal donor?', 'O negative', 'AB positive', 'A negative', 'B positive'],
    ['What is the largest organ of the human body?', 'The skin', 'The liver', 'The lungs', 'The brain'],
    ['The Great Red Spot is a giant storm on which planet?', 'Jupiter', 'Mars', 'Saturn', 'Neptune'],
    ['Which space telescope was launched into orbit in 1990?', 'Hubble', 'James Webb', 'Kepler', 'Spitzer']
  ],
  globe: [
    ['Which is the smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
    ['What is the capital of Switzerland?', 'Bern', 'Zurich', 'Geneva', 'Basel'],
    ['Which is the longest river in Europe?', 'The Volga', 'The Danube', 'The Rhine', 'The Dnieper'],
    ['Which country has more pyramids than any other?', 'Sudan', 'Egypt', 'Mexico', 'Peru'],
    ['Angel Falls, the world\u2019s highest waterfall, is in which country?', 'Venezuela', 'Brazil', 'Zambia', 'Canada'],
    ['Which two countries share the longest land border?', 'Canada and the USA', 'Russia and Kazakhstan', 'Chile and Argentina', 'China and Mongolia'],
    ['In which city does the Sagrada Fam\u00edlia stand?', 'Barcelona', 'Madrid', 'Lisbon', 'Seville'],
    ['Which is the largest island in the world?', 'Greenland', 'Madagascar', 'Borneo', 'New Guinea'],
    ['Which mountain range is usually taken as the border between Europe and Asia?', 'The Urals', 'The Alps', 'The Carpathians', 'The Himalayas'],
    ['Which city is split between Europe and Asia by the Bosphorus?', 'Istanbul', 'Athens', 'Cairo', 'Tbilisi']
  ],
  screen: [
    ['In \u201cHarry Potter\u201d, what is the name of Hagrid\u2019s three-headed dog?', 'Fluffy', 'Fang', 'Norbert', 'Buckbeak'],
    ['In \u201cThe Legend of Zelda\u201d games, what is the name of the hero you play?', 'Link', 'Zelda', 'Ganon', 'Epona'],
    ['Who directed \u201cJurassic Park\u201d?', 'Steven Spielberg', 'James Cameron', 'George Lucas', 'Ridley Scott'],
    ['In \u201cThe Lion King\u201d, what kind of animal is Timon?', 'A meerkat', 'A warthog', 'A mongoose', 'A weasel'],
    ['Which Polish author created the Witcher, Geralt of Rivia?', 'Andrzej Sapkowski', 'Stanis\u0142aw Lem', 'Henryk Sienkiewicz', 'Olga Tokarczuk'],
    ['In \u201cThe Matrix\u201d, which colour pill does Neo take?', 'Red', 'Blue', 'Green', 'White'],
    ['Which studio made \u201cSpirited Away\u201d and \u201cMy Neighbor Totoro\u201d?', 'Studio Ghibli', 'Pixar', 'Toei Animation', 'DreamWorks'],
    ['Who wrote \u201cNineteen Eighty-Four\u201d?', 'George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'H. G. Wells'],
    ['In \u201cTetris\u201d, how many squares make up each falling piece?', 'Four', 'Three', 'Five', 'Six'],
    ['In \u201cFrozen\u201d, what is the name of the snowman?', 'Olaf', 'Sven', 'Kristoff', 'Hans']
  ],
  odd: [
    ['How many keys does a standard piano have?', '88', '76', '92', '100'],
    ['Which is the only number whose English name has its letters in alphabetical order?', 'Forty', 'Eight', 'Sixty', 'Twelve'],
    ['How many players does one football team have on the pitch?', '11', '9', '10', '12'],
    ['What is the square root of 144?', '12', '14', '11', '16'],
    ['How many dots are there on a standard six-sided die in total?', '21', '18', '24', '36'],
    ['What is the highest standard break in snooker?', '147', '155', '140', '180'],
    ['What is the fear of spiders called?', 'Arachnophobia', 'Agoraphobia', 'Ophidiophobia', 'Entomophobia'],
    ['What do the interior angles of a triangle add up to?', '180 degrees', '90 degrees', '270 degrees', '360 degrees'],
    ['What is the next prime number after 7?', '11', '9', '13', '8'],
    ['How many letters are in the Greek alphabet?', '24', '22', '26', '28']
  ]
};
for (const k of Object.keys(more)) window.HOP_QS[k].push(...more[k]);
})();
