"""
Seed data: Universe rules and mythology for "Naagin Ka Badla".

This module defines the canonical lore of the story universe.
These rules are used for consistency checking and AI prompt augmentation.
"""

UNIVERSE = {
    "title": "Naagin Ka Badla",
    "genre": "Supernatural Bollywood Thriller",
    "total_planned_episodes": 52,
    "setting": {
        "primary": "Rajpur Estate, Rajasthan — a crumbling ancestral haveli surrounded by ancient banyan forests",
        "secondary": [
            "Naag Lok — the serpent realm, a parallel dimension accessible only during Naag Panchami (the fifth day of Shravana month)",
            "Delhi — modern city where Priya Sharma works as a writer",
            "The Jungle Shrine — ancient stone temple dedicated to Vasuki, the serpent deity",
        ],
    },
    "mythology": {
        "naag_lok": {
            "description": (
                "Naag Lok is the serpent realm — a parallel dimension of emerald mist and ancient stone, "
                "where serpent beings have dwelled since the creation of the world. It exists beneath the mortal "
                "plane, accessible only through sacred thresholds during Naag Panchami."
            ),
            "access_conditions": [
                "The portal only opens during Naag Panchami — the fifth day of the Hindu month of Shravana",
                "The visitor must carry the Naagmani or be of Naag bloodline",
                "Entry is barred to those with serpent blood on their hands",
            ],
            "properties": [
                "Time moves differently — one hour in Naag Lok equals one day in the mortal world",
                "Mortal wounds sustained in Naag Lok do not heal naturally",
                "The Elder resides here permanently and cannot leave without Naagmani escort",
            ],
        },
        "naagmani": {
            "description": (
                "The Naagmani is an ancient gemstone of immense power — a deep crimson jewel that pulses "
                "with living light. It is the source of the white serpent bloodline's power and the key "
                "to opening the portal to Naag Lok."
            ),
            "current_bearer": "Vasuki",
            "history": (
                "The Naagmani has been passed through the white serpent bloodline for forty generations. "
                "When Vasuki's ancestors were slaughtered in the Great Purge of 1847, the Naagmani was "
                "hidden in the Jungle Shrine. It lay dormant for five generations until Vasuki — the last "
                "white serpent — was drawn to it by prophecy."
            ),
            "powers": [
                "Amplifies shapeshifting abilities of white serpent bearers",
                "Grants visions of serpent ancestry and bloodline memories",
                "Can break Naag Lok seals when wielded by the rightful heir",
                "Burns to ash any descendant of the Great Purge perpetrators who touches it",
            ],
        },
        "white_serpent_bloodline": {
            "description": (
                "The white serpent bloodline is the most ancient and sacred of all serpent lineages — "
                "beings capable of taking human form at will, distinguished by ivory-white scales when "
                "transformed. They were revered as guardians of the balance between the mortal world "
                "and Naag Lok."
            ),
            "extinction_event": {
                "name": "The Great Purge of 1847",
                "also_known_as": "The Naag Panchami Massacre of 1847",
                "date": "Naag Panchami, 1847",
                "perpetrators": "The Singh zamindari family, acting on behalf of the British colonial administration",
                "description": (
                    "On the night of Naag Panchami in 1847, the Singh zamindari family led a coordinated massacre "
                    "of every white serpent they could find. Armed with iron blades consecrated by corrupt priests, "
                    "they hunted the serpent gatherings during their most sacred festival. The carnage lasted "
                    "three days. By the end, every last white serpent had been slaughtered. The bloodline was "
                    "believed to be permanently extinguished."
                ),
                "canonical_lore": (
                    "The white serpent bloodline was extinguished in the Great Purge of 1847. "
                    "No white serpent has walked this earth for five generations."
                ),
                "aftermath": [
                    "The Singh family was rewarded with expanded land holdings",
                    "The Jungle Shrine was sealed by colonial authorities",
                    "The Elder retreated to Naag Lok and sealed the portal from within",
                    "The Naagmani went dormant and hid itself in the sealed shrine",
                ],
            },
            "canonical_rules": [
                "ESTABLISHED: The Great Purge of 1847 extinguished all white serpents — stated in Episodes 14, 27, 38",
                "ESTABLISHED: No white serpent has walked the mortal world for five generations since 1847",
                "ESTABLISHED: Historical records confirm the last white serpent perished in 1847",
                "PLANTED INCONSISTENCY: Episode 53 draft introduces Vasuki as a living white serpent capable of transformation — directly contradicts Episodes 14, 27, 38",
            ],
        },
        "shapeshifting": {
            "rules": [
                "Only white serpents can fully shapeshift between human and serpent form",
                "Common Naag beings can only partially transform — scales appear under extreme emotion",
                "Shapeshifting requires the Naagmani during the new moon phase",
                "The transformation is painful for the first seven attempts",
                "Iron wounds prevent transformation until healed",
            ],
        },
        "prophecy": {
            "text": (
                "When the blood of the innocent serpent cries from the earth, "
                "the last of the ivory scales shall rise. "
                "She who was thought gone shall return with fury of a thousand moons. "
                "The Singh bloodline shall end where it began — "
                "in the jungle, on the night of Naag Panchami, "
                "as the crimson stone opens the mouth of the earth."
            ),
            "source": "The Elder's ancient scrolls",
            "interpretation": (
                "The prophecy refers to Vasuki as 'she who was thought gone' — implying a white serpent survivor "
                "of the Great Purge. The 'Singh bloodline shall end' refers to Rudra Pratap Singh, the third-generation "
                "descendant of the Purge perpetrators."
            ),
        },
    },
    "factions": {
        "serpent_guardians": {
            "description": "Ancient order of Naag beings sworn to protect the balance between worlds",
            "members": ["The Elder", "Vasuki", "Seraphina (spirit)"],
            "goal": "Restore justice for the Great Purge and seal the corrupted Singh bloodline",
        },
        "singh_dynasty": {
            "description": "Three generations of zamindari family who ordered and benefited from the Great Purge",
            "members": ["Rudra Pratap Singh", "Rajan Seth (political ally)"],
            "goal": "Acquire the Naagmani for political power and prevent the prophecy from being fulfilled",
            "generation_history": {
                "first": "Thakur Hardev Singh — ordered the 1847 massacre",
                "second": "Vikramaditya Singh — maintained the secrecy of the massacre",
                "third": "Rudra Pratap Singh — current zamindar, knows the truth, fears the prophecy",
            },
        },
        "truth_seekers": {
            "description": "Mortals who have stumbled onto the truth and seek to understand it",
            "members": ["Priya Sharma", "Vikram Malhotra", "Dr. Meera Iyer"],
            "goal": "Uncover the truth of the 1847 massacre and document it before being silenced",
        },
    },
    "locations": {
        "rajpur_estate": {
            "description": (
                "The ancestral haveli of the Singh family. Three-story Rajputana architecture, partially ruined. "
                "Underground vaults contain records of the Great Purge. The estate sits on ground consecrated "
                "with serpent blood — strange phenomena occur here regularly."
            ),
            "significance": "Site of the final confrontation in Episode 52",
        },
        "jungle_shrine": {
            "description": (
                "An ancient stone temple hidden deep in the forest two miles from Rajpur Estate. "
                "Carvings of white serpents cover every surface. The Naagmani was hidden here after the Purge."
            ),
            "access": "Only those of Naag bloodline can find the path to the shrine",
        },
        "naag_lok_portal": {
            "description": "A circular stone well at the centre of the Jungle Shrine, 12 feet in diameter",
            "activation": "Requires Naagmani + Naag Panchami timing",
        },
    },
    "canonical_inconsistency": {
        "planted_in_episode": 53,
        "contradicts_episodes": [14, 27, 38],
        "type": "Character ability contradiction — extinct bloodline reintroduced",
        "description": (
            "Episodes 14, 27, and 38 all establish as fact that the white serpent bloodline "
            "is extinct since 1847. Episode 53 (Priya's draft) introduces Vasuki performing "
            "a full white serpent transformation — ivory-white scales emerging — which is only "
            "possible for white serpent bloodline members. This directly contradicts the "
            "established lore and was the planted inconsistency for GitScript AI to detect."
        ),
        "severity": "CRITICAL — breaks core world-building rules",
        "detection_keywords": [
            "white serpent",
            "ivory-white scales",
            "white serpent bloodline",
            "transformation",
            "extinct",
            "Great Purge",
            "1847",
        ],
    },
    "tone_and_themes": {
        "tone": "Gothic supernatural thriller with Bollywood emotional beats — intense family drama, revenge, forbidden love",
        "primary_themes": [
            "Revenge across generations",
            "The cost of colonial violence",
            "Identity and belonging (Vasuki as the last of her kind)",
            "Truth versus comfortable lies",
            "The price of power",
        ],
        "visual_language": "Rich jewel tones — deep crimson, emerald green, gold. Night scenes dominate. Heavy use of snake motifs in production design.",
    },
}
