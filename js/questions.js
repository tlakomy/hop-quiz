// Carrot Clash question bank. Each entry: [question, correct answer, wrong, wrong, wrong].
// Answers are shuffled when a question is asked.
window.HOP_CATS = [
  { id: 'hole',   n: 'Down the Rabbit Hole', d: 'Rabbits and hares' },
  { id: 'patch',  n: 'The Carrot Patch',     d: 'Food and plants' },
  { id: 'hist',   n: 'Hop Through History',  d: 'People and the past' },
  { id: 'wild',   n: 'The Wild Warren',      d: 'Animals' },
  { id: 'star',   n: 'Star Hoppers',         d: 'Space and science' },
  { id: 'globe',  n: 'Globe Trotters',       d: 'Geography' },
  { id: 'screen', n: 'Screen Bunnies',       d: 'Film, books and games' },
  { id: 'odd',    n: 'Odd Ears',             d: 'Words, numbers and the rest' }
];

window.HOP_QS = {
  hole: [
    ['What is a baby rabbit properly called?', 'A kit', 'A leveret', 'A pup', 'A joey'],
    ['Unlike rabbits, newborn hares arrive…', 'Furred, with their eyes open', 'Hairless and blind', 'Deep inside a burrow', 'Unable to move for a week'],
    ['Rabbits are not rodents. Which order do they belong to?', 'Lagomorpha', 'Rodentia', 'Eulipotyphla', 'Carnivora'],
    ['What do rabbit keepers call a happy rabbit\u2019s mid-air jump and twist?', 'A binky', 'A zoomie', 'A flop', 'A pronk'],
    ['Rabbits eat a special kind of their own droppings to digest food twice. What are they called?', 'Cecotropes', 'Coprolites', 'Castings', 'Bezoars'],
    ['European rabbits released for hunting in 1859 became a famous plague in which country?', 'Australia', 'Argentina', 'South Africa', 'Canada'],
    ['Roughly how much can a rabbit see around itself without turning its head?', 'Almost 360 degrees', 'About 180 degrees', 'About 240 degrees', 'About 120 degrees'],
    ['Despite the name, a jackrabbit is actually a…', 'Hare', 'Rabbit', 'Pika', 'Rodent']
  ],
  patch: [
    ['Before orange took over, cultivated carrots were mostly which colours?', 'Purple and yellow', 'Green and white', 'Red and black', 'Blue and brown'],
    ['Which spice is made from the dried stigmas of a crocus flower?', 'Saffron', 'Turmeric', 'Sumac', 'Cardamom'],
    ['Botanically speaking, which of these is a true berry?', 'Banana', 'Strawberry', 'Raspberry', 'Blackberry'],
    ['Your body turns the beta-carotene in carrots into which vitamin?', 'Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'],
    ['Most \u201cwasabi\u201d served outside Japan is really which plant, dyed green?', 'Horseradish', 'Ginger', 'Celery root', 'Spinach stems'],
    ['What gives sourdough bread its tang?', 'Acids made by bacteria in the starter', 'A splash of vinegar in the dough', 'Extra salt', 'Baking soda'],
    ['A peanut is not a true nut. What is it?', 'A legume', 'A tuber', 'A drupe', 'A grain'],
    ['Which part of a rhubarb plant is poisonous to eat?', 'The leaves', 'The stalks', 'The skin of the stalks', 'The seeds']
  ],
  hist: [
    ['Which Wonder of the Ancient World stood in Alexandria?', 'The Lighthouse', 'The Colossus', 'The Hanging Gardens', 'The Mausoleum'],
    ['In which year did the Berlin Wall come down?', '1989', '1987', '1990', '1991'],
    ['Who was the first woman to win a Nobel Prize?', 'Marie Curie', 'Bertha von Suttner', 'Selma Lagerl\u00f6f', 'Ir\u00e8ne Joliot-Curie'],
    ['According to a famous story, which leader was mobbed by hundreds of rabbits at a hunt in 1807?', 'Napoleon Bonaparte', 'Tsar Alexander I', 'King George III', 'Frederick the Great'],
    ['Which civilisation built Machu Picchu?', 'The Inca', 'The Maya', 'The Aztecs', 'The Olmecs'],
    ['The shortest war on record, in 1896, lasted under an hour. Britain fought whom?', 'Zanzibar', 'Tonga', 'Bhutan', 'Transvaal'],
    ['Who led the first expedition to reach the South Pole, in 1911?', 'Roald Amundsen', 'Robert Falcon Scott', 'Ernest Shackleton', 'Fridtjof Nansen'],
    ['Who cracked Egyptian hieroglyphs using the Rosetta Stone?', 'Jean-Fran\u00e7ois Champollion', 'Howard Carter', 'Heinrich Schliemann', 'Flinders Petrie']
  ],
  wild: [
    ['How many hearts does an octopus have?', 'Three', 'One', 'Two', 'Eight'],
    ['What is a group of flamingos called?', 'A flamboyance', 'A parade', 'A blush', 'A regatta'],
    ['Which is the only mammal covered in true scales?', 'Pangolin', 'Armadillo', 'Echidna', 'Aardvark'],
    ['Which animal has fingerprints almost indistinguishable from a human\u2019s?', 'Koala', 'Raccoon', 'Sloth', 'Otter'],
    ['What colour is a polar bear\u2019s skin under its fur?', 'Black', 'White', 'Pink', 'Blue-grey'],
    ['Which is the longest-living vertebrate known to science?', 'Greenland shark', 'Gal\u00e1pagos tortoise', 'Bowhead whale', 'Koi carp'],
    ['Which animal produces cube-shaped droppings?', 'Wombat', 'Tasmanian devil', 'Capybara', 'Hedgehog'],
    ['The axolotl is native to lakes in which country?', 'Mexico', 'Japan', 'Peru', 'Indonesia']
  ],
  star: [
    ['China\u2019s Moon rovers are called Yutu. What does the name mean?', 'Jade Rabbit', 'Sky Dragon', 'Moon Palace', 'Silver Hare'],
    ['Which planet takes the longest to spin once on its axis?', 'Venus', 'Mercury', 'Jupiter', 'Neptune'],
    ['Which element has the chemical symbol W?', 'Tungsten', 'Tin', 'Tellurium', 'Vanadium'],
    ['What is the largest moon in the Solar System?', 'Ganymede', 'Titan', 'Callisto', 'Our Moon'],
    ['Roughly how long does sunlight take to reach Earth?', '8 minutes', '8 seconds', '80 minutes', '8 hours'],
    ['Olympus Mons, the tallest volcano in the Solar System, is on which planet?', 'Mars', 'Venus', 'Mercury', 'Earth'],
    ['Through which of these does sound travel fastest?', 'Steel', 'Water', 'Air', 'Helium'],
    ['Absolute zero is how many degrees Celsius?', '\u2212273.15', '\u2212459.67', '\u2212100', '\u2212373.15']
  ],
  globe: [
    ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
    ['Counting overseas territories, which country spans the most time zones?', 'France', 'Russia', 'United States', 'United Kingdom'],
    ['Which of these capitals is NOT on the Danube?', 'Prague', 'Vienna', 'Budapest', 'Belgrade'],
    ['\u014ckunoshima, nicknamed Rabbit Island for its hundreds of tame rabbits, belongs to which country?', 'Japan', 'South Korea', 'Philippines', 'Taiwan'],
    ['Which is the driest non-polar desert on Earth?', 'Atacama', 'Sahara', 'Gobi', 'Namib'],
    ['Mount Kilimanjaro stands in which country?', 'Tanzania', 'Kenya', 'Uganda', 'Ethiopia'],
    ['Which country has the most islands?', 'Sweden', 'Indonesia', 'Philippines', 'Canada'],
    ['Which sea has no coastline at all?', 'The Sargasso Sea', 'The Dead Sea', 'The Coral Sea', 'The Sea of Marmara']
  ],
  screen: [
    ['In \u201cWho Framed Roger Rabbit\u201d, what is the name of Roger\u2019s wife?', 'Jessica', 'Lola', 'Dolores', 'Betty'],
    ['Who played the man whose best friend is an invisible rabbit in \u201cHarvey\u201d (1950)?', 'James Stewart', 'Cary Grant', 'Gregory Peck', 'Henry Fonda'],
    ['In \u201cDonnie Darko\u201d, what is the name of the figure in the rabbit suit?', 'Frank', 'Harvey', 'Roland', 'Jim'],
    ['Bugs Bunny first said \u201cWhat\u2019s up, Doc?\u201d in which 1940 cartoon?', 'A Wild Hare', 'Rabbit Seasoning', 'Hare Tonic', 'What\u2019s Opera, Doc?'],
    ['In \u201cMonty Python and the Holy Grail\u201d, what finally defeats the Killer Rabbit?', 'The Holy Hand Grenade of Antioch', 'A wooden rabbit', 'The Black Knight', 'A shrubbery'],
    ['The Rabbids first appeared as villains in which video game series?', 'Rayman', 'Crash Bandicoot', 'Spyro', 'Earthworm Jim'],
    ['In Lewis Carroll\u2019s book, who is the White Rabbit first afraid of keeping waiting?', 'The Duchess', 'The Queen of Hearts', 'The Mad Hatter', 'The King of Hearts'],
    ['In \u201cWallace & Gromit: The Curse of the Were-Rabbit\u201d, what contest is the town preparing for?', 'A giant vegetable competition', 'A cheese-rolling race', 'A dog show', 'A baking championship']
  ],
  odd: [
    ['Which of these was a Year of the Rabbit in the Chinese zodiac?', '2023', '2021', '2022', '2024'],
    ['In chess, which single move lets you move two of your own pieces at once?', 'Castling', 'En passant', 'Promotion', 'A fork'],
    ['The Fibonacci sequence was introduced with a puzzle about what?', 'Breeding rabbits', 'Stacking cannonballs', 'Sunflower seeds', 'Compound interest'],
    ['Which letter does not appear in the name of any US state?', 'Q', 'J', 'X', 'Z'],
    ['The \u201cFosbury Flop\u201d is a technique in which sport?', 'High jump', 'Diving', 'Gymnastics', 'Figure skating'],
    ['In East Asian folklore, what is the rabbit on the Moon usually doing?', 'Pounding with a mortar and pestle', 'Weaving silver thread', 'Guarding a pearl', 'Sweeping the stars'],
    ['The Easter Bunny tradition was brought to America by immigrants from which country?', 'Germany', 'Ireland', 'The Netherlands', 'Sweden'],
    ['What number is MCMXCIV in Roman numerals?', '1994', '1984', '1996', '2094']
  ]
};
