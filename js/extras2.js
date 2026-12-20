// Carrot Clash extra rounds, pack 2 (English): more pictures, order sets and pairs, plus two new mini-games.
(() => {
window.HOP_PICS.push(
  ['axolotl', 'Which animal is this?', 'Axolotl', 'Olm', 'Fire salamander', 'Mudskipper'],
  ['pangolin', 'Which animal is this?', 'Pangolin', 'Armadillo', 'Aardvark', 'Echidna'],
  ['fennec', 'Which animal is this?', 'Fennec fox', 'Arctic fox', 'Jackal', 'Serval'],
  ['capybara', 'Which animal is this?', 'Capybara', 'Nutria', 'Beaver', 'Marmot'],
  ['cassowary', 'Which bird is this?', 'Cassowary', 'Emu', 'Rhea', 'Hornbill'],
  ['puffin', 'Which bird is this?', 'Puffin', 'Razorbill', 'Toucan', 'Oystercatcher'],
  ['tarsier', 'Which animal is this?', 'Tarsier', 'Slow loris', 'Bushbaby', 'Aye-aye'],
  ['saiga', 'Which animal is this?', 'Saiga', 'Chamois', 'Gazelle', 'Ibex'],
  ['durian', 'What is this fruit?', 'Durian', 'Jackfruit', 'Breadfruit', 'Soursop'],
  ['kohlrabi', 'What is this vegetable?', 'Kohlrabi', 'Celeriac', 'Turnip', 'Fennel'],
  ['physalis', 'What is this fruit?', 'Physalis', 'Kumquat', 'Loquat', 'Sea buckthorn'],
  ['okra', 'What is this vegetable?', 'Okra', 'Edamame', 'Samphire', 'Green chilli'],
  ['sitar', 'What is this instrument?', 'Sitar', 'Oud', 'Balalaika', 'Banjo'],
  ['metronome', 'What is this object?', 'Metronome', 'Barometer', 'Tuning fork', 'Sundial']
);
window.HOP_SORTS.push(
  ['Smallest to largest planet', [['Mercury', '4,879 km across'], ['Mars', '6,779 km across'], ['Earth', '12,742 km across'], ['Jupiter', '139,820 km across']]],
  ['Fewest to most legs', [['Flamingo', '2 legs'], ['Rabbit', '4 legs'], ['Honeybee', '6 legs'], ['Spider', '8 legs']]],
  ['Earliest to latest born', [['Leonardo da Vinci', '1452'], ['William Shakespeare', '1564'], ['Wolfgang Amadeus Mozart', '1756'], ['Albert Einstein', '1879']]],
  ['Fewest to most people', [['Iceland', 'about 0.4 million'], ['Poland', 'about 37 million'], ['Japan', 'about 124 million'], ['India', 'over 1.4 billion']]],
  ['Coldest to hottest', [['Liquid nitrogen', '\u2212196 \u00b0C'], ['Melting ice', '0 \u00b0C'], ['Human body', '37 \u00b0C'], ['Boiling water', '100 \u00b0C']]],
  ['Oldest to newest film', [['Snow White and the Seven Dwarfs', '1937'], ['Star Wars', '1977'], ['Jurassic Park', '1993'], ['Frozen', '2013']]]
);
window.HOP_MATCH.push(
  ['Match each author to the book', [['J. R. R. Tolkien', 'The Hobbit'], ['Jane Austen', 'Pride and Prejudice'], ['Jules Verne', 'Around the World in Eighty Days'], ['Mary Shelley', 'Frankenstein']]],
  ['Match each city to its landmark', [['Paris', 'Eiffel Tower'], ['Rome', 'Colosseum'], ['Sydney', 'Opera House'], ['Agra', 'Taj Mahal']]],
  ['Match each sport to what you hit or throw', [['Badminton', 'Shuttlecock'], ['Ice hockey', 'Puck'], ['Curling', 'Stone'], ['Archery', 'Arrow']]],
  ['Match each planet to its claim to fame', [['Saturn', 'Bright rings'], ['Mars', 'Red dust'], ['Jupiter', 'Great Red Spot'], ['Venus', 'Hottest surface']]],
  ['Match each instrument to its family', [['Trumpet', 'Brass'], ['Violin', 'Strings'], ['Clarinet', 'Woodwind'], ['Timpani', 'Percussion']]],
  ['Match each language to its \u201cthank you\u201d', [['Polish', 'Dzi\u0119kuj\u0119'], ['Spanish', 'Gracias'], ['German', 'Danke'], ['Japanese', 'Arigat\u014d']]]
);

// True or false sets: [title, [[statement, is it true?] x6]]
window.HOP_TF = [
  ['Rabbit facts', [['Rabbits are rodents.', false], ['A rabbit\u2019s teeth never stop growing.', true], ['Rabbits can vomit.', false], ['Hares are born with fur and open eyes.', true], ['A rabbit can see behind itself without turning its head.', true], ['Carrots are the main food of wild rabbits.', false]]],
  ['Animal facts', [['Bats are blind.', false], ['An ostrich\u2019s eye is bigger than its brain.', true], ['Goldfish have a three-second memory.', false], ['Dolphins sleep with half of their brain at a time.', true], ['Wild penguins and polar bears share the same ice.', false], ['Butterflies taste with their feet.', true]]],
  ['Space facts', [['The Sun is a star.', true], ['There is no gravity on the Moon.', false], ['A day on Venus is longer than its year.', true], ['The Great Wall of China is easy to see from the Moon.', false], ['Saturn is the only planet with rings.', false], ['Sunlight takes about eight minutes to reach Earth.', true]]],
  ['Around the world', [['Africa is the largest continent.', false], ['Russia spans eleven time zones.', true], ['The Nile flows north.', true], ['Iceland has more ice than Greenland.', false], ['Istanbul is the capital of T\u00fcrkiye.', false], ['Australia is wider than the Moon.', true]]],
  ['Food facts', [['Tomatoes are botanically fruits.', true], ['Peanuts grow on trees.', false], ['White chocolate is made without cocoa mass.', true], ['Pineapples grow on trees.', false], ['Chillies are hot because of capsaicin.', true], ['Carrots have always been orange.', false]]],
  ['History facts', [['Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.', true], ['Napoleon was unusually short for his time.', false], ['Vikings wore horned helmets in battle.', false], ['The Eiffel Tower was built for the 1889 World\u2019s Fair.', true], ['The first modern Olympics were held in Athens in 1896.', true], ['Julius Caesar was a Roman emperor.', false]]],
  ['The human body', [['We only use 10% of our brains.', false], ['Adults have fewer bones than babies.', true], ['The heart is a muscle.', true], ['Blood in your veins is blue until it meets air.', false], ['The smallest bone in the body is in the ear.', true], ['Humans have five senses and no more.', false]]],
  ['Words and numbers', [['Zero is an even number.', true], ['A leap year has 366 days.', true], ['Roman numerals have a symbol for zero.', false], ['A millennium is 100 years.', false], ['A hexagon has eight sides.', false], ['\u201cRacecar\u201d is a palindrome.', true]]]
];

// Closest-guess questions: [question, answer, slider minimum, slider maximum, step, unit]
window.HOP_GUESS = [
  ['How tall is the Eiffel Tower, in metres?', 330, 100, 600, 5, 'm'],
  ['In which year did the first iPhone go on sale?', 2007, 1995, 2015, 1, ''],
  ['How many countries are members of the United Nations?', 193, 100, 300, 1, ''],
  ['How many teeth does an adult normally have, wisdom teeth included?', 32, 10, 50, 1, ''],
  ['How high is Mount Everest, in metres?', 8849, 5000, 12000, 50, 'm'],
  ['How many days does the Moon take to orbit the Earth?', 27, 5, 60, 1, 'days'],
  ['How many elements are in the periodic table?', 118, 50, 200, 1, ''],
  ['In which year did people first land on the Moon?', 1969, 1940, 1990, 1, ''],
  ['How many strings does a concert harp have?', 47, 10, 80, 1, ''],
  ['How many of a piano\u2019s 88 keys are black?', 36, 10, 70, 1, ''],
  ['What percentage of the Earth\u2019s surface is covered by water?', 71, 30, 100, 1, '%'],
  ['How many time zones does Russia have?', 11, 1, 24, 1, ''],
  ['In which year was the first Harry Potter book published?', 1997, 1980, 2010, 1, ''],
  ['How long is the equator, in thousands of kilometres?', 40, 10, 100, 1, 'thousand km']
];
})();
