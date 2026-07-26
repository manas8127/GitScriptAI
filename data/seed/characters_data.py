"""
Seed data: Characters for "Naagin Ka Badla".

10 main characters with complete metadata for the GitScript AI demo.
portrait_prompt fields are ready for DALL-E 3 generation.
"""

CHARACTERS = [
    {
        "id": "char_001",
        "name": "Vasuki",
        "role": "Female Protagonist",
        "bio": (
            "Vasuki appears to be a 28-year-old woman of striking, otherworldly beauty — "
            "pale skin, jet-black hair that falls to her waist, and eyes the colour of aged copper. "
            "She works as an antique restorer in Delhi, drawn to old objects by an instinct she cannot explain. "
            "She has no memory of her childhood before age twelve, when she was found wandering alone in the forests "
            "near Rajpur. Quiet, precise, and unsettlingly calm in moments of danger, she has spent her adult life "
            "suppressing a rage she does not understand. When the Naagmani calls to her during a Delhi auction — "
            "a crimson jewel in a lot of forgotten estate pieces — everything changes. The Naagmani triggers memories "
            "not her own: the screams of the 1847 Purge, the ivory scales of her ancestors burning under iron blades. "
            "She is, in fact, the last white serpent — a survivor whose memories were sealed by the Elder to protect "
            "her during childhood. As the Naagmani awakens her dormant powers, she must navigate her growing abilities, "
            "the return of suppressed grief, and her burning purpose: to make the Singh bloodline answer for the Purge."
        ),
        "traits": [
            "Controlled exterior concealing volcanic grief",
            "Photographic memory for visual details — a serpent trait",
            "Heightened senses: can detect lies by the micro-tremor in a person's voice",
            "Physical stillness that unnerves others — rarely blinks",
            "Deep empathy for the natural world, especially snakes",
            "Driven by justice, not cruelty — will not kill innocents",
            "Struggles with loneliness; is the last of her kind",
        ],
        "portrait_prompt": (
            "Portrait of Vasuki, a supernatural thriller character. A strikingly beautiful Indian woman, "
            "late twenties, with luminous pale skin, long jet-black hair, and striking copper-gold eyes with "
            "vertical slit pupils barely visible. She wears a deep crimson silk saree edged with gold serpent "
            "embroidery. Around her neck, a pulsing crimson gemstone — the Naagmani. The background is dark "
            "forest at night, emerald mist curling around ancient stone. Mood: ancient power, barely contained grief, "
            "dangerous grace. Cinematic lighting, rich jewel tones, high detail. Bollywood supernatural aesthetic."
        ),
        "first_appearance_ep": 1,
        "episode_ids": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
                        21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38,
                        39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53],
        "relationships": [
            {"target_name": "The Elder", "type": "mentor_student"},
            {"target_name": "Rudra Pratap Singh", "type": "nemesis"},
            {"target_name": "Priya Sharma", "type": "uneasy_alliance"},
            {"target_name": "Seraphina", "type": "ancestral_spirit"},
        ],
    },
    {
        "id": "char_002",
        "name": "Rudra Pratap Singh",
        "role": "Male Antagonist",
        "bio": (
            "Rudra Pratap Singh is 52 years old, the last of the Singh zamindari line — "
            "a man who looks carved from the same ancient stone as his crumbling Rajpur Estate. "
            "Broad-shouldered, silver-haired, with the bearing of someone who has never been told no. "
            "He runs a modern real estate empire from the ancestral haveli he has half-modernised and half-preserved, "
            "as though the ruin itself is a reminder he needs. Unlike his grandfather and father, Rudra knows what "
            "was done in 1847. His father Vikramaditya made sure of that — sat him down at age fifteen with the "
            "family records and said: 'This is what we are. This is why no one touches us.' "
            "Rather than repent, Rudra has spent thirty years fortifying. He has bribed archivists, purchased "
            "ancient scrolls to destroy them, and built a political network through his ally Rajan Seth to ensure "
            "no inquiry can reach him. When the Naagmani appears at auction and a pale woman's hand reaches for it, "
            "he recognises — with cold terror — that the prophecy is real. From that moment, his only goal "
            "is her destruction before she reaches Naag Panchami."
        ),
        "traits": [
            "Commanding presence — rooms fall quiet when he enters",
            "Strategic patience: he plays long games and rarely acts rashly",
            "Profound fear of the supernatural, masked as contempt",
            "Capable of warmth in social situations — a skilled manipulator",
            "Genuinely loves his estate and its history, in a twisted way",
            "Will sacrifice allies without hesitation when strategic necessity demands",
            "Carries an iron ring — a Singh family heirloom from 1847 — always",
        ],
        "portrait_prompt": (
            "Portrait of Rudra Pratap Singh, the antagonist of a supernatural Bollywood thriller. "
            "A commanding Indian man in his early fifties, silver hair swept back, sharp authoritative features. "
            "He wears an immaculate white kurta with subtle gold embroidery, and a heavy iron ring on his right hand. "
            "He stands on the veranda of a ruined Rajputana haveli, desert landscape visible behind him. "
            "Expression: controlled, watchful, carrying the weight of inherited sin. "
            "Lighting: golden hour, long shadows. Mood: old power, cold menace, subtle fear beneath the surface. "
            "Cinematic, rich colour palette."
        ),
        "first_appearance_ep": 2,
        "episode_ids": [2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 22, 24, 25, 27, 29, 30, 32, 34,
                        35, 37, 38, 39, 40, 42, 44, 45, 47, 49, 50, 51, 52],
        "relationships": [
            {"target_name": "Vasuki", "type": "nemesis"},
            {"target_name": "Rajan Seth", "type": "political_ally"},
            {"target_name": "Priya Sharma", "type": "target_to_silence"},
            {"target_name": "Vikram Malhotra", "type": "obstacle"},
        ],
    },
    {
        "id": "char_003",
        "name": "The Elder",
        "role": "Ancient Male Serpent Guardian",
        "bio": (
            "The Elder has no name that mortal tongues can properly form — 'The Elder' is what Vasuki calls him "
            "and the name has stuck. He appears as a man of perhaps seventy: lean, tall, with a shaved head, "
            "deep brown skin weathered by centuries, and eyes that are entirely gold — no iris, no white. "
            "He has been the guardian of the balance between Naag Lok and the mortal world since before the "
            "Mughal era. He sealed himself in Naag Lok after the 1847 Purge — both to mourn and to protect "
            "the last dormant egg he had hidden: Vasuki. He communicates with the mortal world through visions "
            "and, on Naag Panchami, through the portal in the Jungle Shrine. When Vasuki's awakening begins, "
            "he becomes her primary guide — patient, immovable, and carrying a grief so old it has calcified "
            "into something resembling peace. He holds the full truth of the Purge and the prophecy, but "
            "releases information strategically, believing Vasuki must come to her power through discovery "
            "rather than instruction. His one great fear: that Vasuki's rage will consume her before "
            "the prophecy is fulfilled."
        ),
        "traits": [
            "Speaks in measured, archaic Hindi — each sentence weighted, never casual",
            "Never lies, but is masterful at omission",
            "Moves with the stillness of a stone — can stand motionless for hours",
            "Profound sadness under the authority; he has watched everything he loved die",
            "Will not interfere directly in mortal matters — bound by ancient law",
            "Has the ability to appear in dreams but not change them",
            "Deeply proud of Vasuki, though rarely expresses it directly",
        ],
        "portrait_prompt": (
            "Portrait of The Elder, an ancient serpent guardian from a supernatural Bollywood thriller. "
            "A tall, lean Indian man appearing to be in his seventies, shaved head, deeply weathered dark skin. "
            "His eyes are entirely solid gold — no iris, no white. He wears ancient white and gold robes, "
            "serpent motifs woven into the fabric. He stands in the Naag Lok realm: emerald mist, ancient stone "
            "columns carved with serpent reliefs. Expression: ancient grief, absolute authority, timeless patience. "
            "Mood: otherworldly, sacred, profoundly sorrowful. Cinematic lighting from below, gold and green tones."
        ),
        "first_appearance_ep": 3,
        "episode_ids": [3, 4, 5, 7, 10, 14, 19, 22, 25, 27, 30, 33, 38, 41, 44, 47, 49, 51, 52],
        "relationships": [
            {"target_name": "Vasuki", "type": "mentor_guardian"},
            {"target_name": "Seraphina", "type": "fellow_guardian"},
            {"target_name": "The Blind Seer", "type": "unknown — unestablished in canon"},
        ],
    },
    {
        "id": "char_004",
        "name": "Priya Sharma",
        "role": "Young Female Writer and Researcher",
        "bio": (
            "Priya Sharma is 26, a freelance writer based in Delhi who has spent the last two years researching "
            "colonial-era land grabs in Rajasthan for a non-fiction book. She is the kind of person who pulls "
            "on a single loose thread until the whole sweater unravels — methodical, persistent, and convinced "
            "that the truth is always more interesting than the story everyone agrees to tell. She first encounters "
            "Vasuki at the auction where the Naagmani appears. Priya is there to document the sale of the Rajpur "
            "estate records — and she notices Rudra's reaction to Vasuki with the gem. That reaction sends her "
            "down a research path that leads to the 1847 massacre records in a Jaipur archive, then to Dr. Meera "
            "Iyer's mythology expertise, and finally to the terrifying realisation that the supernatural elements "
            "of her story are not metaphor. She becomes Vasuki's unlikely ally — mortal, unarmed, but equipped "
            "with a journalist's instincts and the ability to document everything."
        ),
        "traits": [
            "Fearless curiosity that sometimes overrides self-preservation",
            "Excellent memory for documents and written records",
            "Sceptical by training but adaptable — updates beliefs when evidence demands",
            "Uses humour as a defence mechanism under stress",
            "Deeply loyal to people she considers friends",
            "Tendency to narrate events in her head as prose",
            "Brave in the face of human threats; genuinely terrified of the supernatural",
        ],
        "portrait_prompt": (
            "Portrait of Priya Sharma, a young writer and researcher character from a supernatural Bollywood thriller. "
            "An Indian woman in her mid-twenties, intelligent and alert expression, dark hair in a practical bun, "
            "wire-rimmed glasses. She wears a simple kurta and carries a weathered leather notebook. "
            "Background: a cluttered Delhi archive room, shelves of old documents and ledgers. "
            "Mood: sharp intelligence, slightly dishevelled from too many late nights, quietly determined. "
            "Warm ambient lighting, realistic cinematic style."
        ),
        "first_appearance_ep": 1,
        "episode_ids": [1, 2, 4, 6, 8, 10, 11, 13, 15, 17, 19, 20, 22, 24, 26, 28, 30, 32, 34,
                        36, 38, 40, 42, 44, 46, 48, 50, 51, 52, 53],
        "relationships": [
            {"target_name": "Vasuki", "type": "uneasy_alliance"},
            {"target_name": "Kavya", "type": "childhood_friends"},
            {"target_name": "Vikram Malhotra", "type": "informant_source"},
            {"target_name": "Dr. Meera Iyer", "type": "research_collaborator"},
            {"target_name": "Rudra Pratap Singh", "type": "investigating_antagonist"},
        ],
    },
    {
        "id": "char_005",
        "name": "Vikram Malhotra",
        "role": "Male Police Inspector",
        "bio": (
            "Vikram Malhotra, 38, is a Delhi Police inspector who transferred to the Rajpur district six months ago, "
            "ostensibly for a quiet posting after a difficult domestic situation. He is methodical, fair, "
            "and running on too little sleep. His first case in Rajpur: a series of deaths around the forest "
            "near the Jungle Shrine — all ruled natural causes, all involving Singh Estate labourers who had "
            "been digging in areas they were told not to dig in. Vikram doesn't believe in coincidence. "
            "He also doesn't believe in the supernatural, which creates increasingly strained relations with "
            "reality as the story progresses. He first meets Priya when she tries to access his case files "
            "under a Freedom of Information request, and their antagonistic professional relationship slowly "
            "becomes mutual respect and then something more complicated. By Episode 40, he cannot deny what he "
            "is seeing. His arc is one of a rational man being forced, methodically, to expand his definition "
            "of the possible."
        ),
        "traits": [
            "Rigorously fair — will follow evidence wherever it leads, even against authority",
            "Dry, understated humour that emerges under stress",
            "Protective instinct toward civilians, especially Priya",
            "Stubborn rationalist — requires multiple impossible things to happen before updating beliefs",
            "Keeps a field journal; writes in it every night",
            "Good physical courage; slower to develop moral courage under institutional pressure",
            "Carries an old service revolver and a photograph of his daughter",
        ],
        "portrait_prompt": (
            "Portrait of Vikram Malhotra, a police inspector from a supernatural Bollywood thriller. "
            "An Indian man in his late thirties, rugged features, tired intelligent eyes, slight stubble. "
            "He wears a police uniform with the collar open, tie loosened. A leather field journal is in his "
            "breast pocket. Background: a police station office at night, case files and maps pinned to the wall "
            "behind him. Mood: determined, weary, quietly confronting something he cannot explain. "
            "Harsh fluorescent lighting softened by one warm desk lamp. Cinematic realism."
        ),
        "first_appearance_ep": 4,
        "episode_ids": [4, 6, 8, 10, 12, 15, 17, 19, 21, 24, 26, 28, 30, 33, 35, 37, 39, 41,
                        43, 45, 47, 49, 50, 51, 52],
        "relationships": [
            {"target_name": "Priya Sharma", "type": "complicated_alliance"},
            {"target_name": "Rudra Pratap Singh", "type": "investigating_antagonist"},
            {"target_name": "Rajan Seth", "type": "political_obstacle"},
        ],
    },
    {
        "id": "char_006",
        "name": "Dr. Meera Iyer",
        "role": "Female Historian Specialising in Naag Lok Mythology",
        "bio": (
            "Dr. Meera Iyer is 55, a professor of ancient Indian mythology at Delhi University — "
            "the foremost living expert on Naag Lok texts and serpent deity worship in the Rajputana region. "
            "She has published six books, three of which were dismissed as 'too credulous of folk belief' "
            "by her academic peers, a criticism she wears as a badge of honour. She is the person Priya "
            "calls when the 1847 massacre documents start referencing serpent beings and Naag Lok. "
            "Meera has been waiting, in a sense, for this phone call her entire career. She knows the "
            "ancient texts predict the post-Purge revenge cycle. She knows what the Naagmani is. "
            "What she does not know — and what the story forces her to confront — is that her academic "
            "expertise has left her emotionally unprepared for the reality of the thing she has studied. "
            "Her role becomes critical in Episodes 25-38, where she serves as the primary source "
            "confirming the historical and mythological record — including the white serpent extinction."
        ),
        "traits": [
            "Encyclopaedic knowledge of Naag Lok texts and serpent mythology",
            "Academic rigour balanced with genuine belief in the traditions she studies",
            "Warm, maternal energy toward Priya; complicated admiration for Vasuki",
            "Tendency to lecture — stops mid-crisis to provide historical context",
            "Reads Sanskrit, ancient Hindi, and three other historical scripts",
            "Keeps meticulous cross-referenced notebooks on mythology",
            "Courageous in the face of supernatural revelation — this is what she prepared for",
        ],
        "portrait_prompt": (
            "Portrait of Dr. Meera Iyer, a historian from a supernatural Bollywood thriller. "
            "An Indian woman in her mid-fifties, silver-streaked black hair worn in a loose braid, "
            "reading glasses pushed up on her forehead, academic but elegant cotton saree. "
            "She sits at a desk covered in ancient manuscripts and open books, one of which shows "
            "illustrated serpent deity artwork. Expression: deeply engaged, warmly intelligent, "
            "carrying the weight of knowing things others dismiss. Mood: scholarly authority, quiet wonder. "
            "Warm golden desk lamp lighting, book-lined study background."
        ),
        "first_appearance_ep": 8,
        "episode_ids": [8, 11, 14, 17, 20, 23, 25, 27, 30, 33, 35, 38, 40, 43, 46, 49, 51, 52],
        "relationships": [
            {"target_name": "Priya Sharma", "type": "mentor_collaborator"},
            {"target_name": "Vasuki", "type": "reverent_study_subject"},
            {"target_name": "The Elder", "type": "indirect_knowledge"},
        ],
    },
    {
        "id": "char_007",
        "name": "Rajan Seth",
        "role": "Male Politician and Secret Ally of Rudra",
        "bio": (
            "Rajan Seth, 58, is a veteran state politician — currently the cabinet minister for cultural "
            "heritage and land records in Rajasthan. Polished, well-spoken, and universally described as "
            "'a reasonable man,' he has been Rudra Pratap Singh's political protector for twenty years. "
            "Their relationship predates politics: Rudra has documents that would end Seth's career "
            "and Seth has the ministerial power to make inconvenient investigations disappear. "
            "It is a mutually assured destruction arrangement both men call friendship. "
            "Rajan's specific role in the story is to suppress the 1847 archive documents that Priya is "
            "trying to access, arrange the transfer of Vikram Malhotra out of the Rajpur district, "
            "and provide Rudra with advance warning of any official interest in the estate. "
            "He does not believe in the supernatural. He believes in liability and exposure. "
            "By Episode 45, when he can no longer explain away what is happening, "
            "he tries to exit the arrangement — and discovers Rudra will not permit that."
        ),
        "traits": [
            "Master of plausible deniability — never leaves a direct trace",
            "Charming and apparently reasonable in public settings",
            "Genuinely believes he is the pragmatic one, not the villain",
            "Increasingly panicked as events escalate beyond political management",
            "Self-preserving above all else — loyalty to Rudra is entirely transactional",
            "Well-read, genuinely interested in history — a twisted irony given his role",
            "Smokes in private; immaculate in public",
        ],
        "portrait_prompt": (
            "Portrait of Rajan Seth, a corrupt politician from a supernatural Bollywood thriller. "
            "An Indian man in his late fifties, prosperous and polished, expensive kurta-pajama, "
            "salt-and-pepper well-groomed hair. Expression: superficially warm with calculating eyes. "
            "He stands in a ministerial office — Indian flag behind him, framed certificates on the wall. "
            "Mood: the comfortable confidence of a man who has never faced consequences, with the first "
            "hairline crack of fear beginning to show. Cinematic portrait lighting, political setting."
        ),
        "first_appearance_ep": 9,
        "episode_ids": [9, 12, 17, 22, 25, 29, 33, 37, 40, 43, 45, 47, 49, 51, 52],
        "relationships": [
            {"target_name": "Rudra Pratap Singh", "type": "political_ally_mutual_threat"},
            {"target_name": "Vikram Malhotra", "type": "political_obstacle_to_remove"},
            {"target_name": "Priya Sharma", "type": "target_to_silence"},
        ],
    },
    {
        "id": "char_008",
        "name": "Kavya",
        "role": "Female Childhood Friend of Priya, Becomes Possessed",
        "bio": (
            "Kavya, 26, is Priya's oldest friend — they grew up in the same Delhi neighbourhood, "
            "went to the same school, and have sustained the kind of friendship that requires no explanation. "
            "Kavya is a graphic designer, pragmatic and grounded, who serves as the voice of ordinary reality "
            "in the early episodes — the person who tells Priya she's reading too much into things, "
            "who insists there is a rational explanation, who provides the domestic warmth that makes "
            "the supernatural horror contrast land harder. She accompanies Priya to Rajpur in Episode 20 "
            "against her better judgement, and by Episode 28 she has visited the Jungle Shrine alone — "
            "drawn there by the same compulsion that later reveals itself as possession. "
            "A fragment of a lesser serpent spirit, displaced from Naag Lok during the 1847 Purge "
            "and trapped in the mortal world, finds a host in Kavya's unprotected mind. "
            "Her possession arc is the story's emotional centre: Priya must help both her friend "
            "and the spirit within her find peace."
        ),
        "traits": [
            "Warm, pragmatic, instinctively funny — the social glue between people",
            "Fiercely protective of Priya",
            "Sceptical of the supernatural until she cannot be",
            "Under possession: speaks in archaic Hindi, displays serpent-like physical tics",
            "Post-possession: the experience leaves her with fragments of ancient memory",
            "Creative visual thinker — processes events by sketching them",
            "Fundamentally brave despite being the most human character in the cast",
        ],
        "portrait_prompt": (
            "Portrait of Kavya, a young woman who becomes supernaturally possessed in a Bollywood thriller. "
            "An Indian woman in her mid-twenties, pretty and approachable with warm expressive eyes. "
            "The portrait is split: left half shows her normal self — casual jeans, bright kurta, laughing. "
            "Right half shows her possessed state — the same face, but the eyes now gold-ringed, "
            "skin slightly iridescent with faint scale-like patterns at the temples, expression distant and ancient. "
            "Background transitions from bright Delhi apartment to dark jungle. "
            "Mood: the contrast between the ordinary and the supernatural inhabiting the same body."
        ),
        "first_appearance_ep": 1,
        "episode_ids": [1, 4, 8, 12, 16, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52],
        "relationships": [
            {"target_name": "Priya Sharma", "type": "childhood_best_friends"},
            {"target_name": "Vasuki", "type": "complicated_by_possession"},
        ],
    },
    {
        "id": "char_009",
        "name": "The Blind Seer",
        "role": "Mysterious Gender-Neutral Seer",
        "bio": (
            "The Blind Seer appears only in Episode 51 of Priya's draft screenplay — a figure sitting "
            "cross-legged at the centre of the Jungle Shrine, clothed in white, face obscured by a veil. "
            "They speak in riddles about 'the one who returns wearing scales of memory' and direct Vasuki "
            "toward the final ritual. In Priya's draft, The Blind Seer seems to have full knowledge of "
            "the Naag Panchami ritual and the prophecy's final conditions.\n\n"
            "IMPORTANT NOTE: This character has NO prior establishment in the series. "
            "They appear without introduction, backstory, or foreshadowing in any of Episodes 1-50. "
            "This is a secondary inconsistency in the Ep 53 draft — an unestablished character with "
            "significant narrative importance. Writer attribution: this character was introduced by "
            "Sneha (episode-53-draft branch) without prior coordination with the main writing team (Arjun)."
        ),
        "traits": [
            "UNESTABLISHED — no canonical traits exist outside Episode 51 draft",
            "Speaks in prophecy-adjacent riddles",
            "Appears to have knowledge of Naag Lok that exceeds even the Elder's",
            "White clothing, veiled face, seated posture",
            "Gender presentation deliberately ambiguous",
        ],
        "portrait_prompt": (
            "Portrait of The Blind Seer, an enigmatic figure from a supernatural Bollywood thriller. "
            "A gender-neutral figure seated cross-legged on ancient stone in the centre of a jungle temple. "
            "Clothed entirely in white — white robes, white veil covering the face, white-wrapped hands. "
            "The veil is translucent enough to suggest no eyes beneath it — just smooth skin. "
            "Serpent carvings on the stone behind them. Emerald mist at the edges of the frame. "
            "Mood: profound mystery, ancient authority, the uncanny. "
            "Soft diffused light from an unknown source. No shadow. Supernatural realism."
        ),
        "first_appearance_ep": 51,
        "episode_ids": [51],
        "relationships": [
            {"target_name": "Vasuki", "type": "guide_in_ep51_draft_only"},
            {"target_name": "The Elder", "type": "unknown — unestablished"},
        ],
    },
    {
        "id": "char_010",
        "name": "Seraphina",
        "role": "White Serpent Spirit — Mentioned in Prophecy, Never Appears Physically",
        "bio": (
            "Seraphina is not alive. She is the spirit of the last white serpent known to have existed "
            "before Vasuki — her mother, or grandmother, or something older still; the texts are not clear. "
            "She is mentioned by name in the prophecy text found in Episode 15: 'When Seraphina's line "
            "rises once more from the ash of the Purge, the balance shall be restored.' Her name appears "
            "in the margins of the Jungle Shrine's carvings, in the Elder's accounts, and in the dreams "
            "the Naagmani sends to Vasuki. She is never physically present — she exists as a recorded "
            "history, a name in stone and parchment, the shape of grief made specific. "
            "Her role is as the moral weight of the Great Purge: making the abstract massacre personal "
            "by giving it a named victim. She is the answer to the question 'who exactly was lost?'"
        ),
        "traits": [
            "Not present to have traits — exists only as historical record and spiritual imprint",
            "In Vasuki's Naagmani visions: radiates warmth and an immense sadness",
            "Her final recorded act: hiding the Naagmani in the shrine before the Purge reached her",
            "Described in texts as: 'The greatest white serpent guardian since the creation of Naag Lok'",
            "Her spirit does not speak in visions — only shows Vasuki images of what was lost",
        ],
        "portrait_prompt": (
            "Portrait of Seraphina, a white serpent spirit from a supernatural Bollywood thriller. "
            "A translucent, luminous figure — a beautiful Indian woman seen through a veil of golden light, "
            "as if glimpsed in a waking dream. Her form is half-human, half-serpent: the lower body "
            "trails into ivory-white serpentine scales, but the scales seem to dissolve at the edges "
            "into light. She holds the Naagmani — a deep crimson gem — in both hands, as if offering it. "
            "Expression: deep sorrow, complete love, absolute peace. "
            "Background: the Jungle Shrine in 1847, night, before the fire. "
            "Mood: sacred, tragic, the beauty of something irretrievably lost. Painterly, luminous."
        ),
        "first_appearance_ep": 15,
        "episode_ids": [15, 22, 31, 40, 48, 52],
        "relationships": [
            {"target_name": "Vasuki", "type": "ancestor_spirit"},
            {"target_name": "The Elder", "type": "fellow_ancient_guardian"},
        ],
    },
]
