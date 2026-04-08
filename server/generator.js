// ─── Passage Generator ───
// Generates coherent reading passages from a large sentence bank
// organized by topic. Supports any title/topic, length, and difficulty.

const topicBank = {
  // Each topic has sentences at 3 difficulty tiers
  technology: {
    easy: [
      "Technology has changed the way we live, work, and communicate with each other.",
      "Smartphones allow us to access information from anywhere in the world at any time.",
      "The internet connects billions of people and makes sharing knowledge easier than ever.",
      "Social media platforms let people stay in touch with friends and family across the globe.",
      "Computers can perform millions of calculations in a single second.",
      "Electric cars are becoming more popular as people look for cleaner ways to travel.",
      "Video calls make it possible to see someone face to face even when they are far away.",
      "Apps on our phones help us with everything from cooking to exercising to learning new languages.",
      "Robots are now used in factories to build cars, electronics, and many other products.",
      "Cloud storage means you can save your files online and access them from any device.",
      "Artificial intelligence is being used to recommend movies, songs, and products we might enjoy.",
      "Wearable devices like smartwatches can track our steps, heart rate, and sleep patterns.",
      "Online shopping has made it possible to buy almost anything without leaving your home.",
      "Digital maps and GPS help us navigate to new places without getting lost.",
      "Streaming services have changed how we watch movies and listen to music.",
    ],
    medium: [
      "Machine learning algorithms analyze vast datasets to identify patterns that would be impossible for humans to detect manually.",
      "The development of fifth-generation wireless networks promises to deliver data speeds up to one hundred times faster than current technology.",
      "Blockchain technology creates decentralized, tamper-proof records that could revolutionize industries from finance to healthcare.",
      "Quantum computing harnesses the principles of quantum mechanics to solve complex problems that classical computers cannot handle efficiently.",
      "Autonomous vehicles rely on a combination of sensors, cameras, and artificial intelligence to navigate roads without human intervention.",
      "The Internet of Things connects everyday objects to the internet, enabling them to send and receive data for smarter functionality.",
      "Cybersecurity threats have grown more sophisticated, requiring advanced encryption methods and constant vigilance to protect sensitive data.",
      "Virtual reality technology creates immersive digital environments that are increasingly used in education, training, and entertainment.",
      "Edge computing processes data closer to where it is generated, reducing latency and improving response times for critical applications.",
      "Biotechnology combines biological systems with engineering principles to develop new medical treatments and agricultural solutions.",
      "Natural language processing enables computers to understand, interpret, and generate human language with increasing accuracy.",
      "Renewable energy technologies, including solar panels and wind turbines, are becoming more efficient and affordable each year.",
    ],
    hard: [
      "The convergence of artificial intelligence with edge computing architectures enables real-time inference at unprecedented scale, fundamentally altering the paradigm of distributed systems design.",
      "Homomorphic encryption allows computations to be performed on ciphertext, producing encrypted results that, when decrypted, match operations performed on the plaintext, thereby preserving data privacy during processing.",
      "Neuromorphic computing architectures, inspired by the structure and function of biological neural networks, promise to overcome the von Neumann bottleneck by integrating memory and processing within the same substrate.",
      "Federated learning enables machine learning models to be trained across decentralized devices holding local data samples, without exchanging raw data, thus addressing critical privacy and bandwidth constraints.",
      "The theoretical implications of quantum supremacy extend beyond computational speedup, challenging fundamental assumptions about the relationship between computational complexity classes P and NP.",
      "Topological quantum error correction utilizes anyonic excitations in two-dimensional systems to encode quantum information in a manner inherently resistant to local perturbations and decoherence.",
      "Advanced persistent threats employ sophisticated multi-stage attack vectors that leverage zero-day vulnerabilities, supply chain compromises, and social engineering to infiltrate high-value targets.",
      "The integration of generative adversarial networks with transformer architectures has produced multimodal foundation models capable of reasoning across text, image, and audio domains simultaneously.",
    ]
  },
  science: {
    easy: [
      "The Earth revolves around the Sun, completing one full orbit every three hundred and sixty-five days.",
      "Water covers about seventy percent of our planet's surface, mostly in the form of oceans.",
      "Plants use sunlight, water, and carbon dioxide to make their own food through a process called photosynthesis.",
      "The human body contains approximately two hundred and six bones that provide structure and protection.",
      "Gravity is the force that keeps us on the ground and causes objects to fall when dropped.",
      "Sound travels through the air in waves, and it moves faster through water and solid objects.",
      "The Moon affects our ocean tides by pulling on Earth's water with its gravitational force.",
      "Dinosaurs lived on Earth for over one hundred and sixty million years before going extinct.",
      "Our galaxy, the Milky Way, contains an estimated two hundred billion stars.",
      "DNA carries the genetic instructions that make each living thing unique.",
      "The speed of light is the fastest speed possible in the universe.",
      "Volcanoes erupt when hot molten rock from deep inside the Earth reaches the surface.",
      "The human brain contains roughly eighty-six billion neurons that work together to control everything we do.",
      "Rainbows form when sunlight passes through water droplets and splits into its component colors.",
    ],
    medium: [
      "Mitochondria, often called the powerhouses of the cell, generate most of the adenosine triphosphate used as a source of chemical energy throughout the organism.",
      "The theory of plate tectonics explains how the Earth's lithosphere is divided into several large plates that move, float, and sometimes fracture, causing earthquakes and volcanic activity.",
      "Photovoltaic cells convert solar radiation directly into electrical energy through the photovoltaic effect, a phenomenon first observed by Edmond Becquerel in eighteen thirty-nine.",
      "Epigenetic modifications alter gene expression without changing the underlying DNA sequence, influencing cellular development and potentially being passed to subsequent generations.",
      "The Doppler effect describes the change in frequency of a wave relative to an observer moving relative to the wave source, applicable to both sound and electromagnetic radiation.",
      "Coral reefs support approximately twenty-five percent of all marine species despite covering less than one percent of the ocean floor, making them among the most biodiverse ecosystems on Earth.",
      "Stem cells possess the remarkable ability to develop into many different cell types in the body, serving as an internal repair system that can divide without limit to replenish other cells.",
      "The greenhouse effect occurs when certain gases in Earth's atmosphere trap thermal radiation from the surface, maintaining temperatures suitable for life but intensifying with increased emissions.",
      "Superconductors are materials that conduct electricity with zero resistance below a critical temperature, enabling applications from magnetic resonance imaging to particle accelerators.",
    ],
    hard: [
      "The Heisenberg uncertainty principle establishes a fundamental limit to the precision with which complementary pairs of physical properties, such as position and momentum, can be simultaneously determined.",
      "Protein folding, the process by which a polypeptide chain assumes its functional three-dimensional structure, is governed by thermodynamic principles and remains one of the grand challenges in computational biology.",
      "The renormalization group provides a mathematical framework for systematically investigating changes in physical systems as viewed at different length scales, revealing universal behavior near critical phase transitions.",
      "Gravitational lensing, predicted by general relativity, occurs when massive objects curve spacetime sufficiently to deflect the trajectory of photons from distant sources, providing a tool for mapping dark matter distribution.",
      "The endosymbiotic theory posits that mitochondria and chloroplasts originated as free-living prokaryotes that were engulfed by ancestral eukaryotic cells, establishing a mutualistic relationship that fundamentally shaped the evolution of complex life.",
      "Topological insulators represent a quantum state of matter characterized by an insulating bulk and conducting surface states protected by time-reversal symmetry, with implications for spintronics and quantum computation.",
    ]
  },
  health: {
    easy: [
      "Regular exercise helps keep our heart strong and can improve our mood throughout the day.",
      "Drinking enough water is important because our body needs it for almost every function it performs.",
      "Getting seven to eight hours of sleep each night helps our body repair itself and keeps our mind sharp.",
      "Eating fruits and vegetables provides our body with vitamins and minerals it needs to stay healthy.",
      "Washing your hands regularly is one of the best ways to prevent the spread of germs and illness.",
      "Walking for just thirty minutes a day can reduce the risk of heart disease and improve overall fitness.",
      "Stress can affect both our physical and mental health if we do not find healthy ways to manage it.",
      "Brushing your teeth twice a day helps prevent cavities and keeps your gums healthy.",
      "Spending time outdoors in nature has been shown to reduce anxiety and improve mental well-being.",
      "A balanced diet includes proteins, carbohydrates, healthy fats, vitamins, and minerals in the right amounts.",
      "Laughter triggers the release of endorphins, the body's natural feel-good chemicals.",
      "Good posture while sitting and standing helps prevent back pain and muscle strain.",
      "Sunscreen protects our skin from harmful ultraviolet rays that can cause sunburn and increase cancer risk.",
    ],
    medium: [
      "The gut microbiome, comprising trillions of microorganisms residing in the digestive tract, plays a crucial role in immune function, nutrient absorption, and even mental health regulation.",
      "Chronic inflammation, often driven by poor diet, lack of exercise, and prolonged stress, has been identified as a contributing factor in numerous diseases including cardiovascular disease and diabetes.",
      "Intermittent fasting research suggests that time-restricted eating patterns may improve metabolic markers, enhance cellular repair processes, and potentially extend lifespan in various model organisms.",
      "The Mediterranean diet, characterized by high consumption of olive oil, fish, whole grains, and vegetables, has been consistently associated with reduced cardiovascular mortality and improved cognitive function.",
      "Neuroplasticity, the brain's ability to reorganize itself by forming new neural connections throughout life, means that cognitive decline is not inevitable and can be mitigated through targeted mental exercises.",
      "Adequate vitamin D levels, primarily obtained through sun exposure and dietary sources, are essential for calcium absorption, immune function, and the prevention of bone-related disorders.",
      "Sleep deprivation disrupts the glymphatic system, a waste clearance mechanism in the brain, potentially accelerating the accumulation of proteins associated with neurodegenerative diseases.",
      "Mindfulness meditation has been shown through clinical studies to reduce cortisol levels, decrease blood pressure, and produce measurable changes in brain regions associated with attention and emotional regulation.",
    ],
    hard: [
      "The hypothalamic-pituitary-adrenal axis orchestrates the neuroendocrine stress response through a cascade of corticotropin-releasing hormone, adrenocorticotropic hormone, and cortisol, with chronic dysregulation implicated in psychiatric and metabolic disorders.",
      "Pharmacogenomics examines how genetic variation influences individual responses to medications, enabling precision medicine approaches that optimize therapeutic efficacy while minimizing adverse drug reactions based on a patient's genomic profile.",
      "The tumor microenvironment comprises a complex ecosystem of cancer cells, immune cells, fibroblasts, and extracellular matrix components whose dynamic interactions determine tumor progression, metastatic potential, and therapeutic resistance.",
      "Telomere attrition, the progressive shortening of protective chromosomal end-caps during cellular division, serves as both a biomarker of biological aging and a mechanistic driver of cellular senescence and organismal decline.",
      "The blood-brain barrier, formed by specialized endothelial cells with tight junctions, selectively restricts molecular transit between systemic circulation and the central nervous system, presenting significant challenges for neurological drug delivery.",
    ]
  },
  history: {
    easy: [
      "Ancient Egypt was one of the earliest and longest-lasting civilizations in human history, lasting over three thousand years.",
      "The printing press, invented by Johannes Gutenberg around fourteen forty, made books cheaper and helped spread knowledge across Europe.",
      "The Great Wall of China was built over many centuries to protect the northern borders from invaders.",
      "World War Two lasted from nineteen thirty-nine to nineteen forty-five and involved most of the world's nations.",
      "The ancient Romans built roads, aqueducts, and buildings that were so well made that some still stand today.",
      "The Renaissance was a period of great cultural and artistic achievement that began in Italy in the fourteenth century.",
      "Christopher Columbus sailed across the Atlantic Ocean in fourteen ninety-two and reached the Americas.",
      "The Industrial Revolution began in Britain in the late seventeen hundreds and transformed manufacturing and transportation.",
      "Ancient Greek thinkers like Socrates, Plato, and Aristotle laid the foundations for Western philosophy and science.",
      "The invention of the wheel, around thirty-five hundred years before the common era, was one of humanity's most important achievements.",
      "The Silk Road was an ancient network of trade routes connecting East Asia with the Mediterranean world.",
      "Democracy first developed in ancient Athens, where citizens could directly vote on laws and policies.",
    ],
    medium: [
      "The French Revolution of seventeen eighty-nine fundamentally restructured European political philosophy, replacing monarchical absolutism with principles of popular sovereignty and individual rights.",
      "The Columbian Exchange facilitated the transfer of plants, animals, diseases, and cultural practices between the Eastern and Western hemispheres, profoundly reshaping ecosystems and societies on both sides of the Atlantic.",
      "The Magna Carta of twelve fifteen established the principle that the monarch was subject to the rule of law, laying groundwork for constitutional governance that would influence democracies worldwide.",
      "The Meiji Restoration of eighteen sixty-eight transformed Japan from a feudal society into a modern industrialized nation within a single generation, representing one of history's most rapid periods of national modernization.",
      "The transatlantic slave trade forcibly displaced an estimated twelve million Africans between the sixteenth and nineteenth centuries, creating demographic, economic, and cultural consequences that continue to shape the modern world.",
      "The Space Race between the United States and Soviet Union during the Cold War era drove unprecedented investment in scientific research and culminated in the Apollo eleven Moon landing in nineteen sixty-nine.",
      "The fall of the Berlin Wall in nineteen eighty-nine symbolized the end of the Cold War division of Europe and precipitated the reunification of Germany and the dissolution of the Soviet Union.",
    ],
    hard: [
      "The Westphalian system of sovereign nation-states, emerging from the Peace of Westphalia in sixteen forty-eight, established the foundational principles of territorial sovereignty and non-interference that continue to undergird international relations.",
      "The dialectical materialism underpinning Marxist historiography posits that material conditions and economic forces, rather than ideas or cultural factors, constitute the primary drivers of historical change and social transformation.",
      "The Bretton Woods conference of nineteen forty-four established the institutional architecture of the post-war international monetary system, creating the International Monetary Fund and World Bank while pegging currencies to gold-backed dollars.",
      "The Treaty of Tordesillas in fourteen ninety-four divided the newly discovered lands outside Europe between the Portuguese and Spanish empires along a meridian, establishing a precedent for European colonial territorial claims.",
      "The Antonine Plague of one sixty-five to one eighty, likely caused by smallpox, decimated the Roman Empire's population by an estimated five million people, precipitating economic contraction and military vulnerability along frontier provinces.",
    ]
  },
  nature: {
    easy: [
      "Forests are home to more than eighty percent of the world's land-based plants and animals.",
      "Butterflies go through four stages of life: egg, caterpillar, chrysalis, and adult butterfly.",
      "The Amazon Rainforest produces about twenty percent of the world's oxygen.",
      "Dolphins are highly intelligent mammals that live in groups called pods and communicate using clicks and whistles.",
      "Bees play a vital role in our food system by pollinating many of the crops we eat every day.",
      "Mountains are formed over millions of years when the Earth's tectonic plates push against each other.",
      "The Arctic and Antarctic regions are home to unique wildlife adapted to extreme cold conditions.",
      "Trees absorb carbon dioxide from the air and release oxygen, helping to clean the atmosphere.",
      "Migration is a natural behavior where animals travel long distances to find food or warmer weather.",
      "Coral reefs are sometimes called the rainforests of the sea because of the incredible variety of life they support.",
      "Elephants are the largest land animals and can live for up to seventy years in the wild.",
      "Rivers carry water from mountains to the ocean, shaping landscapes and providing habitats along the way.",
    ],
    medium: [
      "Mycorrhizal networks, sometimes called the wood wide web, connect trees underground through fungal filaments, enabling them to share nutrients, water, and chemical warning signals.",
      "Keystone species exert a disproportionately large influence on their ecosystems relative to their abundance, and their removal can trigger cascading effects that fundamentally alter community structure.",
      "Ocean acidification, caused by the absorption of excess atmospheric carbon dioxide, threatens marine organisms that build calcium carbonate shells and skeletons, including corals, mollusks, and certain plankton species.",
      "Circadian rhythms are biological oscillations with approximately twenty-four-hour periods that regulate sleep-wake cycles, hormone release, and metabolic processes in virtually all living organisms.",
      "The water cycle involves continuous movement of water through evaporation from surface bodies, atmospheric condensation into clouds, precipitation, and subsequent collection in rivers, lakes, and underground aquifers.",
      "Predator-prey relationships drive evolutionary arms races, with each species developing increasingly sophisticated adaptations for catching food or avoiding being caught over successive generations.",
      "Wetlands serve as natural water filtration systems, absorbing pollutants and excess nutrients while simultaneously providing critical breeding habitat for numerous fish, bird, and amphibian species.",
    ],
    hard: [
      "Biogeochemical cycling of nitrogen involves complex transformations between atmospheric dinitrogen, ammonium, nitrite, and nitrate mediated by specialized microbial communities performing fixation, nitrification, and denitrification processes.",
      "The theory of island biogeography, developed by MacArthur and Wilson, predicts that species richness on islands reflects a dynamic equilibrium between immigration rates that decrease with distance from the mainland and extinction rates that increase with decreasing island area.",
      "Trophic cascades demonstrate how predators can indirectly influence primary producers through intermediate consumers, as exemplified by the reintroduction of wolves to Yellowstone altering elk grazing patterns and subsequently restoring riparian vegetation communities.",
      "The Gaia hypothesis proposes that living organisms interact with their inorganic surroundings to form a synergistic, self-regulating system that maintains conditions favorable for life, though the degree of intentionality implied remains scientifically contentious.",
      "Phenotypic plasticity allows organisms to modify their morphology, physiology, or behavior in response to environmental cues without genetic change, representing an adaptive mechanism distinct from but complementary to evolutionary adaptation.",
    ]
  },
  psychology: {
    easy: [
      "Our brain continues to develop and change throughout our entire life, not just during childhood.",
      "People tend to remember things better when they connect new information to something they already know.",
      "Positive thinking can improve your health, relationships, and ability to handle difficult situations.",
      "Most people can hold about seven items in their short-term memory at any given time.",
      "Our emotions affect the way we make decisions, sometimes without us even realizing it.",
      "Children learn a great deal about the world by watching and copying the behavior of adults around them.",
      "Practicing a skill regularly helps create stronger connections in the brain, making the skill easier over time.",
      "Colors can influence our moods and feelings, which is why they are carefully chosen in advertising and design.",
      "People are more likely to help others when they are in a good mood.",
      "First impressions are formed within just a few seconds of meeting someone new.",
      "Music can affect our emotions, heart rate, and even how we perceive the passage of time.",
      "Writing down your goals makes you significantly more likely to achieve them.",
    ],
    medium: [
      "Cognitive dissonance occurs when individuals hold contradictory beliefs or when their actions conflict with their values, creating psychological discomfort that motivates attitude or behavior change.",
      "The bystander effect demonstrates that individuals are less likely to offer help in emergency situations when other people are present, partly due to diffusion of responsibility and social influence.",
      "Confirmation bias leads people to seek, interpret, and remember information in ways that confirm their preexisting beliefs while giving disproportionately less attention to contradictory evidence.",
      "Attachment theory proposes that the quality of early bonds between children and caregivers significantly influences emotional development, relationship patterns, and psychological well-being throughout the lifespan.",
      "Flow state, described by psychologist Mihaly Csikszentmihalyi, is a mental state of complete absorption in an activity where the challenge level perfectly matches the individual's skill level.",
      "The Dunning-Kruger effect is a cognitive bias in which people with limited competence in a domain overestimate their own abilities while experts tend to underestimate theirs.",
      "Learned helplessness occurs when repeated exposure to uncontrollable adverse events leads individuals to believe they cannot influence outcomes, resulting in passive acceptance even when escape becomes possible.",
    ],
    hard: [
      "Terror management theory posits that awareness of mortality produces existential anxiety managed through cultural worldviews and self-esteem, which function as anxiety buffers against the paralyzing terror of death awareness.",
      "The default mode network, a constellation of brain regions active during internally focused cognition, exhibits altered connectivity patterns in major depressive disorder, suggesting a neurobiological substrate for rumination and self-referential processing.",
      "Bayesian models of perception propose that the brain continuously generates probabilistic predictions about incoming sensory information, updating beliefs through the integration of prior expectations with likelihood functions derived from new evidence.",
      "Epigenetic mechanisms, including DNA methylation and histone modification, mediate the biological embedding of early childhood adversity, potentially transmitting stress vulnerability across generations through non-genomic inheritance.",
      "The predictive processing framework reconceptualizes perception as a process of hierarchical Bayesian inference, where cortical regions continuously minimize prediction error by updating generative models of environmental causes.",
    ]
  },
  space: {
    easy: [
      "The Sun is a star at the center of our solar system, and it provides the light and heat that make life on Earth possible.",
      "There are eight planets in our solar system, and Earth is the third one from the Sun.",
      "The Moon is Earth's only natural satellite and is about one quarter the size of our planet.",
      "Stars that we see at night are actually very far away, and their light takes years to reach us.",
      "Astronauts experience weightlessness in space because they are in constant free fall around the Earth.",
      "Mars is often called the Red Planet because of the iron oxide on its surface that gives it a reddish appearance.",
      "A light year is the distance that light travels in one year, which is about six trillion miles.",
      "Jupiter is the largest planet in our solar system and could fit more than one thousand Earths inside it.",
      "The International Space Station orbits the Earth about sixteen times every day at a speed of seventeen thousand miles per hour.",
      "Saturn is famous for its beautiful rings, which are made up of billions of pieces of ice and rock.",
      "Comets are balls of ice and dust that develop glowing tails as they approach the Sun.",
    ],
    medium: [
      "Exoplanets orbiting within the habitable zones of their host stars, where liquid water could theoretically exist, represent prime candidates in the search for extraterrestrial life.",
      "Neutron stars are the collapsed remnants of massive stars that have undergone supernova explosions, with densities so extreme that a teaspoon of neutron star material would weigh approximately six billion tons.",
      "The cosmic microwave background radiation, discovered in nineteen sixty-five, provides a snapshot of the universe approximately three hundred eighty thousand years after the Big Bang.",
      "Dark matter constitutes approximately twenty-seven percent of the universe's total mass-energy content, yet it does not interact with electromagnetic radiation, making it detectable only through gravitational effects.",
      "Solar wind, a continuous stream of charged particles emanating from the Sun's corona, interacts with Earth's magnetosphere to produce auroral displays near the polar regions.",
      "The Kuiper Belt extends beyond Neptune's orbit and contains thousands of icy bodies, including the dwarf planet Pluto, representing remnants from the early formation of the solar system.",
      "Gravitational waves, first directly detected in twenty fifteen by the LIGO observatory, are ripples in spacetime caused by accelerating massive objects such as merging black holes.",
    ],
    hard: [
      "The inflationary epoch, a period of exponential expansion occurring within the first fraction of a second after the Big Bang, explains the observed isotropy and flatness of the universe while providing a mechanism for generating primordial density fluctuations.",
      "Hawking radiation arises from quantum pair production near the event horizon of black holes, where virtual particle-antiparticle pairs become separated by tidal gravitational forces, resulting in net energy emission and gradual black hole evaporation.",
      "The metallicity gradient observed in galactic stellar populations reflects the progressive enrichment of the interstellar medium through nucleosynthetic processes occurring in successive generations of stars, from primordial hydrogen-helium composition to heavy-element-enriched later generations.",
      "Type Ia supernovae, resulting from thermonuclear detonation of carbon-oxygen white dwarfs accreting matter from binary companions, serve as standardizable candles whose luminosity-decline-rate relationship enables precise cosmological distance measurements.",
      "The holographic principle suggests that the information content of a volume of space can be encoded on its boundary surface at Planck-scale density, implying that three-dimensional reality may emerge from a two-dimensional information structure.",
    ]
  }
};

// Map keywords in title to topics
function detectTopic(title) {
  const t = title.toLowerCase();
  const mapping = {
    technology: ['tech', 'computer', 'software', 'ai', 'artificial', 'robot', 'digital', 'internet', 'code', 'programming', 'cyber', 'app', 'machine', 'algorithm', 'data', 'phone', 'device', 'virtual', 'blockchain', 'cloud'],
    science: ['science', 'physics', 'chemistry', 'biology', 'atom', 'molecule', 'experiment', 'research', 'lab', 'cell', 'energy', 'element', 'evolution', 'genetic', 'dna', 'quantum', 'particle', 'wave'],
    health: ['health', 'medical', 'medicine', 'doctor', 'body', 'brain', 'exercise', 'fitness', 'diet', 'sleep', 'mental', 'wellness', 'nutrition', 'disease', 'immune', 'heart', 'food', 'vitamin'],
    history: ['history', 'ancient', 'war', 'empire', 'civilization', 'revolution', 'king', 'queen', 'century', 'medieval', 'colonial', 'dynasty', 'battle', 'treaty', 'independence'],
    nature: ['nature', 'animal', 'plant', 'ocean', 'forest', 'river', 'mountain', 'climate', 'weather', 'environment', 'wildlife', 'ecosystem', 'earth', 'tree', 'flower', 'bird', 'fish', 'marine'],
    psychology: ['psychology', 'mind', 'behavior', 'emotion', 'memory', 'learning', 'habit', 'motivation', 'personality', 'anxiety', 'stress', 'cognitive', 'thought', 'feeling', 'dream', 'perception'],
    space: ['space', 'planet', 'star', 'galaxy', 'universe', 'moon', 'sun', 'orbit', 'nasa', 'astronaut', 'rocket', 'cosmos', 'asteroid', 'telescope', 'mars', 'jupiter', 'saturn', 'nebula', 'solar']
  };

  for (const [topic, keywords] of Object.entries(mapping)) {
    for (const kw of keywords) {
      if (t.includes(kw)) return topic;
    }
  }

  // Default: pick a random topic
  const topics = Object.keys(topicBank);
  return topics[Math.floor(Math.random() * topics.length)];
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Generate a passage
 * @param {string} title - Topic hint
 * @param {string} difficulty - Easy | Medium | Hard
 * @param {string} length - short | medium | long
 * @returns {{ text: string, wordCount: number, category: string }}
 */
function generatePassage(title, difficulty = 'Medium', length = 'medium') {
  const topic = detectTopic(title);
  const diff = difficulty.toLowerCase();

  // Target word counts
  const targets = { short: 60, medium: 120, long: 220 };
  const target = targets[length] || 120;
  const tolerance = Math.round(target * 0.25);

  // Get sentences for the detected topic and difficulty
  const bank = topicBank[topic];
  let primary = bank[diff] || bank.medium;

  // Also pull some sentences from adjacent difficulty for variety
  let secondary = [];
  if (diff === 'easy') secondary = (bank.medium || []).slice(0, 3);
  else if (diff === 'hard') secondary = (bank.medium || []).slice(0, 3);
  else {
    secondary = [...(bank.easy || []).slice(0, 2), ...(bank.hard || []).slice(0, 2)];
  }

  const allSentences = shuffleArray([...primary, ...secondary]);

  // Build passage by adding sentences until we reach target
  let text = '';
  let wordCount = 0;

  for (const sentence of allSentences) {
    const sentenceWords = sentence.split(/\s+/).length;
    if (wordCount + sentenceWords > target + tolerance && wordCount >= target - tolerance) break;
    text += (text ? ' ' : '') + sentence;
    wordCount += sentenceWords;
    if (wordCount >= target - tolerance && wordCount <= target + tolerance) break;
  }

  // If we're still short, pull from other topics
  if (wordCount < target - tolerance) {
    const otherTopics = Object.keys(topicBank).filter(t => t !== topic);
    for (const ot of shuffleArray(otherTopics)) {
      const otherSentences = shuffleArray(topicBank[ot][diff] || topicBank[ot].medium);
      for (const sentence of otherSentences) {
        const sentenceWords = sentence.split(/\s+/).length;
        text += ' ' + sentence;
        wordCount += sentenceWords;
        if (wordCount >= target - tolerance) break;
      }
      if (wordCount >= target - tolerance) break;
    }
  }

  // Capitalize topic name
  const categoryName = topic.charAt(0).toUpperCase() + topic.slice(1);

  return {
    text: text.trim(),
    wordCount: text.trim().split(/\s+/).filter(Boolean).length,
    category: categoryName
  };
}

module.exports = { generatePassage };
