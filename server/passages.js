const passages = [
  // ─── SHORT PASSAGES (50-80 words) ───
  {
    id: 101,
    title: "Morning Coffee",
    category: "Lifestyle",
    difficulty: "Easy",
    length: "short",
    text: `Coffee is the most popular beverage in the world after water. Every day, over two billion cups are consumed globally. The caffeine in coffee works by blocking adenosine receptors in the brain, which reduces feelings of tiredness and increases alertness. Studies have shown that moderate coffee consumption may lower the risk of certain diseases, including type two diabetes and Parkinson's disease.`,
    wordCount: 62,
    questions: [
      {
        id: 1,
        question: "What is the most popular beverage after water?",
        options: ["Tea", "Coffee", "Juice", "Milk"],
        correct: 1
      },
      {
        id: 2,
        question: "How does caffeine work in the brain?",
        options: [
          "It increases adenosine",
          "It blocks adenosine receptors",
          "It produces dopamine",
          "It reduces blood flow"
        ],
        correct: 1
      }
    ]
  },
  {
    id: 102,
    title: "The Speed of Light",
    category: "Science",
    difficulty: "Easy",
    length: "short",
    text: `Light travels at approximately three hundred thousand kilometers per second in a vacuum. At this speed, light from the Sun takes about eight minutes to reach Earth. Nothing in the universe can travel faster than light according to Einstein's theory of relativity. This cosmic speed limit shapes our understanding of space, time, and the fundamental nature of the universe itself.`,
    wordCount: 58,
    questions: [
      {
        id: 1,
        question: "How long does sunlight take to reach Earth?",
        options: ["2 minutes", "5 minutes", "8 minutes", "12 minutes"],
        correct: 2
      },
      {
        id: 2,
        question: "Whose theory states nothing travels faster than light?",
        options: ["Newton", "Einstein", "Hawking", "Galileo"],
        correct: 1
      }
    ]
  },
  {
    id: 103,
    title: "Why We Dream",
    category: "Psychology",
    difficulty: "Easy",
    length: "short",
    text: `Scientists still debate why humans dream. One leading theory suggests dreams help process emotions and consolidate memories from the day. During REM sleep, the brain is almost as active as when awake. Most people dream for about two hours each night, though many dreams are forgotten within minutes of waking up. Some researchers believe dreams serve as a kind of overnight therapy for the mind.`,
    wordCount: 63,
    questions: [
      {
        id: 1,
        question: "How long do most people dream each night?",
        options: ["30 minutes", "1 hour", "2 hours", "4 hours"],
        correct: 2
      },
      {
        id: 2,
        question: "What happens to the brain during REM sleep?",
        options: [
          "It shuts down completely",
          "It is almost as active as when awake",
          "It only processes vision",
          "It slows down significantly"
        ],
        correct: 1
      }
    ]
  },
  {
    id: 104,
    title: "Honey Never Spoils",
    category: "Science",
    difficulty: "Easy",
    length: "short",
    text: `Archaeologists have discovered pots of honey in ancient Egyptian tombs that are over three thousand years old and still perfectly edible. Honey's remarkable longevity comes from its low moisture content, acidic pH, and the natural hydrogen peroxide produced by an enzyme that bees add during production. These properties create an environment where bacteria and microorganisms simply cannot survive or grow.`,
    wordCount: 59,
    questions: [
      {
        id: 1,
        question: "How old was the honey found in Egyptian tombs?",
        options: ["500 years", "1000 years", "3000 years", "5000 years"],
        correct: 2
      },
      {
        id: 2,
        question: "What chemical do bees add that helps preserve honey?",
        options: ["Alcohol", "Vinegar", "Hydrogen peroxide", "Salt"],
        correct: 2
      }
    ]
  },

  {
    id: 105,
    title: "Quantum Computing Basics",
    category: "Technology",
    difficulty: "Medium",
    length: "short",
    text: `Unlike classical computers that use bits representing zero or one, quantum computers use qubits that can exist in multiple states simultaneously through a property called superposition. When qubits become entangled, measuring one instantly affects the other regardless of distance. These properties allow quantum computers to solve certain problems exponentially faster than classical machines, particularly in cryptography, drug discovery, and optimization.`,
    wordCount: 60,
    questions: [
      {
        id: 1,
        question: "What is superposition?",
        options: [
          "A type of computer chip",
          "Qubits existing in multiple states simultaneously",
          "A programming language",
          "A cooling technique"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "What happens when qubits become entangled?",
        options: [
          "They stop working",
          "They double in speed",
          "Measuring one instantly affects the other",
          "They become classical bits"
        ],
        correct: 2
      }
    ]
  },
  {
    id: 106,
    title: "Black Holes Explained",
    category: "Science",
    difficulty: "Hard",
    length: "short",
    text: `A black hole forms when a massive star exhausts its nuclear fuel and collapses under its own gravity into an infinitely dense point called a singularity. The boundary surrounding it, known as the event horizon, marks the point beyond which nothing, not even light, can escape. Hawking radiation theory suggests black holes slowly evaporate over immense timescales by emitting particles through quantum effects near the event horizon.`,
    wordCount: 66,
    questions: [
      {
        id: 1,
        question: "What is a singularity?",
        options: [
          "The edge of a black hole",
          "An infinitely dense point at the center",
          "A type of radiation",
          "A dying star"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "What is the event horizon?",
        options: [
          "The center of a black hole",
          "The boundary beyond which nothing can escape",
          "A type of telescope",
          "The explosion that creates a black hole"
        ],
        correct: 1
      }
    ]
  },
  {
    id: 107,
    title: "The Placebo Effect",
    category: "Health",
    difficulty: "Medium",
    length: "short",
    text: `The placebo effect occurs when patients experience real improvements in their condition after receiving an inactive treatment they believe is real medicine. Brain imaging studies reveal that placebos trigger the release of endorphins and dopamine, the same chemicals activated by actual medications. Remarkably, placebos can reduce pain, lower blood pressure, and improve symptoms of depression, demonstrating the powerful connection between mind and body in healing.`,
    wordCount: 64,
    questions: [
      {
        id: 1,
        question: "What chemicals do placebos trigger?",
        options: [
          "Adrenaline and cortisol",
          "Endorphins and dopamine",
          "Insulin and glucose",
          "Serotonin and melatonin"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "Which is NOT mentioned as a placebo effect?",
        options: [
          "Reduce pain",
          "Lower blood pressure",
          "Cure cancer",
          "Improve depression symptoms"
        ],
        correct: 2
      }
    ]
  },

  // ─── MEDIUM PASSAGES (100-150 words) ───
  {
    id: 201,
    title: "The Power of Habits",
    category: "Psychology",
    difficulty: "Easy",
    length: "medium",
    text: `Every habit follows the same neurological loop consisting of three components: a cue, a routine, and a reward. The cue triggers your brain to start a behavior automatically. The routine is the behavior itself. The reward helps your brain decide if this loop is worth remembering. Over time, this loop becomes automatic as the neural pathways grow stronger through repetition. Research suggests it takes an average of sixty-six days for a new behavior to become automatic. One effective strategy for building new habits is habit stacking, which involves linking a new desired behavior to an existing established habit. For example, if you want to start meditating, you might commit to two minutes of meditation immediately after your morning coffee. Breaking bad habits requires identifying the cue and reward, then substituting a different routine.`,
    wordCount: 127,
    questions: [
      {
        id: 1,
        question: "What are the three components of a habit loop?",
        options: [
          "Start, process, finish",
          "Cue, routine, reward",
          "Trigger, action, outcome",
          "Input, processing, output"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "How many days does it take for a new habit to become automatic?",
        options: ["21 days", "30 days", "66 days", "90 days"],
        correct: 2
      },
      {
        id: 3,
        question: "What is 'habit stacking'?",
        options: [
          "Doing multiple habits at once",
          "Linking a new behavior to an existing habit",
          "Tracking habits in a journal",
          "Gradually increasing difficulty"
        ],
        correct: 1
      }
    ]
  },
  {
    id: 202,
    title: "Life in the Deep Ocean",
    category: "Science",
    difficulty: "Medium",
    length: "medium",
    text: `The deep sea below two hundred meters represents over sixty-five percent of Earth's surface and remains largely unexplored. In these lightless depths, organisms have evolved remarkable adaptations. Bioluminescence, the ability to produce light through chemical reactions, is found in an estimated seventy-six percent of deep-sea creatures. Hydrothermal vents discovered in 1977 support entire ecosystems based on chemosynthesis rather than photosynthesis. These vents release superheated mineral-rich water around which communities of giant tube worms and ghostly white crabs thrive. Scientists have catalogued roughly two hundred forty thousand marine species, but estimates suggest between one and two million species remain undiscovered. Every deep-sea expedition reveals new species and biochemical compounds with potential medical applications.`,
    wordCount: 118,
    questions: [
      {
        id: 1,
        question: "What percentage of deep-sea creatures have bioluminescence?",
        options: ["50%", "65%", "76%", "90%"],
        correct: 2
      },
      {
        id: 2,
        question: "When were hydrothermal vents discovered?",
        options: ["1967", "1977", "1987", "1997"],
        correct: 1
      },
      {
        id: 3,
        question: "What process do vent ecosystems use instead of photosynthesis?",
        options: ["Fermentation", "Chemosynthesis", "Decomposition", "Respiration"],
        correct: 1
      }
    ]
  },
  {
    id: 203,
    title: "The Sleep Crisis",
    category: "Health",
    difficulty: "Easy",
    length: "medium",
    text: `Sleep is an active biological process affecting virtually every system in the human body. During sleep, the brain consolidates memories, processes emotions, and removes toxic waste through the glymphatic system discovered in 2012. Sleep architecture consists of ninety-minute cycles alternating between non-REM and REM stages. Deep slow-wave sleep is crucial for physical restoration, while REM sleep plays a vital role in emotional regulation and creative problem-solving. The Centers for Disease Control estimates that one in three adults fails to get the recommended seven or more hours of sleep per night. Chronic sleep deprivation increases the risk of cardiovascular disease, obesity, diabetes, and depression. Maintaining a consistent schedule and limiting screen time before bed can dramatically improve sleep quality.`,
    wordCount: 119,
    questions: [
      {
        id: 1,
        question: "How long is each sleep cycle?",
        options: ["30 minutes", "60 minutes", "90 minutes", "120 minutes"],
        correct: 2
      },
      {
        id: 2,
        question: "What fraction of adults don't get enough sleep?",
        options: ["1 in 2", "1 in 3", "1 in 4", "1 in 5"],
        correct: 1
      }
    ]
  },

  {
    id: 204,
    title: "CRISPR Gene Editing",
    category: "Technology",
    difficulty: "Hard",
    length: "medium",
    text: `CRISPR-Cas9 is a revolutionary gene-editing technology that allows scientists to precisely modify DNA sequences in living organisms. Derived from a natural defense mechanism that bacteria use against viruses, CRISPR works like molecular scissors guided by a custom RNA sequence to locate and cut specific genes. Once cut, the cell's natural repair mechanisms can be harnessed to delete, replace, or insert new genetic material. The technology has already shown promise in treating sickle cell disease, certain cancers, and hereditary blindness in clinical trials. However, ethical concerns mount as the technology advances. The 2018 case of a Chinese scientist creating gene-edited human embryos sparked international condemnation and renewed calls for strict regulation. Questions about germline editing, where changes pass to future generations, and equitable access to genetic therapies remain hotly debated among scientists, ethicists, and policymakers worldwide.`,
    wordCount: 132,
    questions: [
      {
        id: 1,
        question: "Where does CRISPR originally come from?",
        options: [
          "Artificial intelligence",
          "Bacterial defense against viruses",
          "Plant cells",
          "Human immune system"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "What is germline editing?",
        options: [
          "Editing genes in adults only",
          "Changes that pass to future generations",
          "Editing plant DNA",
          "Removing all mutations"
        ],
        correct: 1
      },
      {
        id: 3,
        question: "Which disease has CRISPR shown promise in treating?",
        options: [
          "Common cold",
          "Sickle cell disease",
          "Broken bones",
          "Allergies"
        ],
        correct: 1
      }
    ]
  },
  {
    id: 205,
    title: "The Psychology of Color",
    category: "Psychology",
    difficulty: "Medium",
    length: "medium",
    text: `Colors influence human behavior and emotions in ways that extend far beyond personal preference. Research has demonstrated that red increases heart rate and creates urgency, which is why it dominates sale signs and fast-food branding. Blue promotes trust and calmness, making it the preferred choice for banks, hospitals, and social media platforms. Green signals nature, health, and tranquility, while yellow captures attention and stimulates optimism. Studies in retail environments found that warm-colored stores encourage browsing but can increase perceived wait times, whereas cool-colored spaces feel more spacious and relaxing. The impact extends to productivity as well. Workers in blue offices report feeling more focused, while green environments boost creativity. These findings have transformed fields from marketing to architecture to healthcare design.`,
    wordCount: 122,
    questions: [
      {
        id: 1,
        question: "Why does red dominate sale signs?",
        options: [
          "It's the cheapest color to print",
          "It increases heart rate and creates urgency",
          "It's the most visible color",
          "It represents wealth"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "Which color boosts creativity according to the passage?",
        options: ["Red", "Blue", "Green", "Yellow"],
        correct: 2
      },
      {
        id: 3,
        question: "Why do banks prefer blue?",
        options: [
          "It's cheap",
          "It promotes trust and calmness",
          "It symbolizes money",
          "It's gender neutral"
        ],
        correct: 1
      }
    ]
  },

  // ─── LONG PASSAGES (180+ words — original ones) ───
  {
    id: 1,
    title: "The Art of Deep Work",
    category: "Productivity",
    difficulty: "Easy",
    length: "long",
    text: `In an increasingly distracted world, the ability to perform deep work is becoming both rare and valuable. Deep work refers to professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit. These efforts create new value, improve your skill, and are hard to replicate. Cal Newport, a computer science professor at Georgetown University, argues that the ability to concentrate without distraction on a cognitively demanding task is one of the most valuable skills in our economy. Yet most people have lost this ability due to constant connectivity and the allure of social media. The key to cultivating deep work is to establish rituals and routines that minimize the amount of willpower necessary to transition into a state of unbroken concentration. This might mean scheduling specific blocks of time for focused work, creating a dedicated workspace free from interruptions, or developing a shutdown ritual that signals the end of the workday. By treating deep work as a serious professional practice rather than an afterthought, individuals can produce higher quality output in less time, learn complex new skills more quickly, and ultimately find greater satisfaction in their professional lives.`,
    wordCount: 176,
    questions: [
      {
        id: 1,
        question: "What does 'deep work' refer to?",
        options: [
          "Working overtime at the office",
          "Activities performed in distraction-free concentration",
          "Physical labor requiring stamina",
          "Collaborative brainstorming sessions"
        ],
        correct: 1
      },
      {
        id: 2,
        question: "Who is Cal Newport?",
        options: [
          "A psychologist at Harvard",
          "A tech CEO",
          "A computer science professor at Georgetown",
          "A productivity coach"
        ],
        correct: 2
      },
      {
        id: 3,
        question: "What is one method to cultivate deep work?",
        options: [
          "Multitasking throughout the day",
          "Checking emails frequently",
          "Scheduling specific blocks of time for focused work",
          "Working in open office spaces"
        ],
        correct: 2
      }
    ]
  },
  {
    id: 3,
    title: "The Rise of Artificial Intelligence",
    category: "Technology",
    difficulty: "Medium",
    length: "long",
    text: `Artificial intelligence has transitioned from the realm of science fiction into an integral part of our daily lives, often in ways we barely notice. From the algorithms that curate our social media feeds to the voice assistants that respond to our spoken commands, AI systems are woven into the fabric of modern existence. The current wave of AI advancement, often referred to as the era of deep learning, began around 2012 when neural networks demonstrated unprecedented performance in image recognition tasks. Since then, progress has been exponential. Large language models can now generate human-like text, engage in complex reasoning, and even write functional computer code. Computer vision systems can identify diseases in medical imaging with accuracy that rivals or exceeds that of trained specialists. Autonomous vehicles are navigating city streets, and robotic systems are performing increasingly sophisticated manufacturing tasks. However, this rapid advancement brings significant challenges. Questions about bias in AI systems, the displacement of human workers, privacy concerns related to data collection, and the concentration of AI capabilities among a small number of large technology companies are generating intense debate among policymakers, ethicists, and the public. The alignment problem, ensuring that AI systems pursue goals that are beneficial to humanity rather than potentially harmful ones, is considered by many researchers to be one of the most important technical challenges of our time. As AI systems become more capable, the decisions we make today about how to develop, regulate, and deploy these technologies will shape the trajectory of human civilization for decades to come.`,
    wordCount: 233,
    questions: [
      {
        id: 1,
        question: "When did the deep learning era approximately begin?",
        options: ["2000", "2008", "2012", "2016"],
        correct: 2
      },
      {
        id: 2,
        question: "What is the 'alignment problem'?",
        options: [
          "Making AI faster",
          "Ensuring AI pursues goals beneficial to humanity",
          "Reducing AI costs",
          "Training AI to recognize images"
        ],
        correct: 1
      },
      {
        id: 3,
        question: "Which is NOT mentioned as a challenge of AI?",
        options: [
          "Bias in AI systems",
          "Worker displacement",
          "High electricity costs",
          "Privacy concerns"
        ],
        correct: 2
      }
    ]
  },
  {
    id: 5,
    title: "The Economics of Space Exploration",
    category: "Science",
    difficulty: "Hard",
    length: "long",
    text: `The economics of space exploration have undergone a dramatic transformation in the twenty-first century, shifting from exclusively government-funded endeavors to a dynamic marketplace where private companies compete alongside national space agencies. This transition, often called the commercialization of space, has been driven primarily by reductions in launch costs. SpaceX's development of reusable rocket technology has decreased the cost of reaching low Earth orbit from approximately ten thousand dollars per kilogram to under three thousand dollars, with future systems promising to push costs below one thousand dollars per kilogram. This economic shift has catalyzed a wave of entrepreneurial activity across the space sector. Companies are pursuing satellite internet constellations, in-space manufacturing, asteroid mining, and space tourism as viable business ventures. Morgan Stanley has projected that the global space economy could generate revenue exceeding one trillion dollars by 2040, compared to approximately four hundred billion dollars in 2023. Satellite services currently represent the largest commercial segment, with applications spanning telecommunications, Earth observation, navigation, and climate monitoring. The emergence of small satellite technology has democratized access to space, enabling universities, developing nations, and small companies to deploy orbital assets at a fraction of historical costs. Meanwhile, governments continue to play a crucial role, not only as customers for commercial launch services but as funders of fundamental research and deep space exploration missions that lack immediate commercial returns. The Artemis program, an international collaboration led by NASA to establish a sustainable human presence on the Moon, exemplifies this partnership model, relying heavily on commercial contractors while pursuing scientific and strategic objectives that transcend profit motives. As the space economy matures, questions about regulatory frameworks, space debris management, resource rights, and the equitable distribution of space-derived benefits are becoming increasingly urgent, demanding thoughtful governance of humanity's expanding presence beyond Earth.`,
    wordCount: 271,
    questions: [
      {
        id: 1,
        question: "What is the projected global space economy by 2040?",
        options: ["$400B", "$700B", "Over $1 trillion", "$500B"],
        correct: 2
      },
      {
        id: 2,
        question: "What reduced per-kilogram launch costs to under $3000?",
        options: ["Government subsidies", "Reusable rockets", "Smaller satellites", "New fuel types"],
        correct: 1
      },
      {
        id: 3,
        question: "What is the Artemis program?",
        options: [
          "SpaceX's Mars plan",
          "Establishing human presence on the Moon",
          "A satellite internet constellation",
          "An asteroid mining initiative"
        ],
        correct: 1
      }
    ]
  }
];

module.exports = passages;
