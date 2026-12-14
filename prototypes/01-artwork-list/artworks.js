// Artwork catalogue, built from the Figma "Content" page
// (George Sydney ∙ Catalogue website detailed design). Width and height are in cm.
// Listing images are images/<slug>.webp (2048px, transparent) and
// images/<slug>-thumb.webp (128px). Detail images keep the crop of their Figma frame.
const ARTWORKS = [
  {
    "slug": "covers",
    "title": "Covers",
    "year": 2020,
    "series": "",
    "materials": "Found printed paper, tape, digital",
    "width": 31.4,
    "height": 31.4,
    "details": [
      {
        "src": "images/details/covers-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/covers-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/covers-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/covers-04.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/covers-05.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/covers-06.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "practice",
    "title": "Practice",
    "year": 2020,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 18.5,
    "height": 20.5,
    "details": [
      {
        "src": "images/details/practice-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/practice-02.webp",
        "width": 2048,
        "height": 2446
      },
      {
        "src": "images/details/practice-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "pedigree",
    "title": "Pedigree",
    "year": 2020,
    "series": "",
    "materials": "Found printed paper",
    "width": 19,
    "height": 25.7,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/pedigree-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/pedigree-02.webp",
        "width": 2048,
        "height": 2884
      },
      {
        "src": "images/details/pedigree-03.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/pedigree-04.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "by",
    "title": "By",
    "year": 2020,
    "series": "Syncategoremata",
    "materials": "Copier paper, tape",
    "width": 18.2,
    "height": 25.6,
    "details": [
      {
        "src": "images/details/by-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/by-02.webp",
        "width": 2048,
        "height": 2896
      },
      {
        "src": "images/details/by-03.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/by-04.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/by-05.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "by-by",
    "title": "By By",
    "year": 2020,
    "series": "Syncategoremata",
    "materials": "Copier paper, tape",
    "width": 18.2,
    "height": 25.6,
    "details": [
      {
        "src": "images/details/by-by-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/by-by-02.webp",
        "width": 2048,
        "height": 2550
      },
      {
        "src": "images/details/by-by-03.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "an",
    "title": "An",
    "year": 2020,
    "series": "Syncategoremata",
    "materials": "Copier paper, tape",
    "width": 29.4,
    "height": 17.2,
    "details": [
      {
        "src": "images/details/an-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/an-02.webp",
        "width": 2048,
        "height": 1287
      },
      {
        "src": "images/details/an-03.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "oyster",
    "title": "Oyster",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 19.4,
    "height": 20,
    "details": [
      {
        "src": "images/details/oyster-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/oyster-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/oyster-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "problem-26",
    "title": "Problem 26",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper, staples",
    "width": 17.2,
    "height": 19.4,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/problem-26-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/problem-26-02.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "oh-boy",
    "title": "Oh Boy",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 12,
    "height": 15,
    "details": [
      {
        "src": "images/details/oh-boy-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/oh-boy-02.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/oh-boy-03.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/oh-boy-04.webp",
        "width": 2048,
        "height": 1638
      }
    ]
  },
  {
    "slug": "climest",
    "title": "Climest",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 18.9,
    "height": 26.5,
    "details": [
      {
        "src": "images/details/climest-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/climest-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "bombardment-atomique",
    "title": "Bombardment Atomique",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 15.4,
    "height": 14.4,
    "details": [
      {
        "src": "images/details/bombardment-atomique-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/bombardment-atomique-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/bombardment-atomique-03.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "cleit-dearg",
    "title": "Cleit Dearg",
    "year": 2021,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 15,
    "height": 10,
    "details": [
      {
        "src": "images/details/cleit-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/cleit-dearg-02.webp",
        "width": 2048,
        "height": 1365
      },
      {
        "src": "images/details/cleit-dearg-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "brae-dearg",
    "title": "Brae Dearg",
    "year": 2021,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 10,
    "height": 15,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/brae-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/brae-dearg-02.webp",
        "width": 2048,
        "height": 3072
      }
    ]
  },
  {
    "slug": "aonach-dearg",
    "title": "Aonach Dearg",
    "year": 2021,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 15,
    "height": 10,
    "details": [
      {
        "src": "images/details/aonach-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/aonach-dearg-02.webp",
        "width": 2048,
        "height": 1365
      },
      {
        "src": "images/details/aonach-dearg-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "after-planning",
    "title": "After Planning",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/after-planning-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/after-planning-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/after-planning-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/after-planning-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "alpine-adaptation",
    "title": "Alpine Adaptation",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 20,
    "height": 15,
    "details": [
      {
        "src": "images/details/alpine-adaptation-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/alpine-adaptation-02.webp",
        "width": 2048,
        "height": 1536
      },
      {
        "src": "images/details/alpine-adaptation-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/alpine-adaptation-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "an-ambiguous-definition",
    "title": "An Ambiguous Definition",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 20,
    "height": 15,
    "details": [
      {
        "src": "images/details/an-ambiguous-definition-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/an-ambiguous-definition-02.webp",
        "width": 2048,
        "height": 1536
      },
      {
        "src": "images/details/an-ambiguous-definition-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/an-ambiguous-definition-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "bridges-towards-a-past",
    "title": "Bridges Towards a Past",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 20,
    "height": 15,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/bridges-towards-a-past-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/bridges-towards-a-past-02.webp",
        "width": 2048,
        "height": 1536
      },
      {
        "src": "images/details/bridges-towards-a-past-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/bridges-towards-a-past-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "flash-delay",
    "title": "Flash Delay",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/flash-delay-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/flash-delay-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/flash-delay-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/flash-delay-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "motor-company",
    "title": "Motor Company",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/motor-company-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/motor-company-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/motor-company-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/motor-company-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "movement-system",
    "title": "Movement System",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/movement-system-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/movement-system-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/movement-system-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/movement-system-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "tentative-social-contact",
    "title": "Tentative Social Contact",
    "year": 2021,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/tentative-social-contact-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/tentative-social-contact-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/tentative-social-contact-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/tentative-social-contact-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "mirror-movements-exposure-control",
    "title": "Mirror Movements, Exposure Control",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper",
    "width": 32.5,
    "height": 17.5,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/mirror-movements-exposure-control-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/mirror-movements-exposure-control-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/mirror-movements-exposure-control-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/mirror-movements-exposure-control-04.webp",
        "width": 2048,
        "height": 1638
      },
      {
        "src": "images/details/mirror-movements-exposure-control-05.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "span",
    "title": "Span",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper",
    "width": 15.9,
    "height": 24.3,
    "details": [
      {
        "src": "images/details/span-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/span-02.webp",
        "width": 2048,
        "height": 3157
      }
    ]
  },
  {
    "slug": "extrovert-library-i",
    "title": "Extrovert Library I",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper",
    "width": 21,
    "height": 29.7,
    "details": [
      {
        "src": "images/details/extrovert-library-i-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/extrovert-library-i-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "extrovert-library-ii",
    "title": "Extrovert Library II",
    "year": 2021,
    "series": "",
    "materials": "Found printed paper",
    "width": 21,
    "height": 29.7,
    "details": [
      {
        "src": "images/details/extrovert-library-ii-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/extrovert-library-ii-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "fractures-or-faults",
    "title": "Fractures or Faults",
    "year": 2022,
    "series": "",
    "materials": "Found printed paper",
    "width": 21.6,
    "height": 41.7,
    "details": [
      {
        "src": "images/details/fractures-or-faults-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/fractures-or-faults-02.webp",
        "width": 2048,
        "height": 3681
      }
    ]
  },
  {
    "slug": "seven-percent",
    "title": "Seven Percent",
    "year": 2022,
    "series": "",
    "materials": "Found printed paper",
    "width": 27.2,
    "height": 25.4,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/seven-percent-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/seven-percent-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/seven-percent-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "paradigmatic",
    "title": "Paradigmatic",
    "year": 2022,
    "series": "",
    "materials": "Found printed paper",
    "width": 17.5,
    "height": 24.5,
    "details": [
      {
        "src": "images/details/paradigmatic-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/paradigmatic-02.webp",
        "width": 2048,
        "height": 2960
      }
    ]
  },
  {
    "slug": "the-cult-extends",
    "title": "The Cult Extends",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/the-cult-extends-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/the-cult-extends-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/the-cult-extends-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/the-cult-extends-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "elementary-bias",
    "title": "Elementary Bias",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/elementary-bias-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/elementary-bias-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/elementary-bias-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/elementary-bias-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "things-to-come",
    "title": "Things to Come",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "details": [
      {
        "src": "images/details/things-to-come-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/things-to-come-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/things-to-come-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/things-to-come-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "casualties-of-sound",
    "title": "Casualties of Sound",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/casualties-of-sound-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/casualties-of-sound-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/casualties-of-sound-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/casualties-of-sound-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "lane-discipline",
    "title": "Lane Discipline",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 20,
    "height": 15,
    "details": [
      {
        "src": "images/details/lane-discipline-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/lane-discipline-02.webp",
        "width": 2048,
        "height": 1536
      },
      {
        "src": "images/details/lane-discipline-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/lane-discipline-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "impulses-and-themes",
    "title": "Impulses and Themes",
    "year": 2022,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 20,
    "height": 15,
    "details": [
      {
        "src": "images/details/impulses-and-themes-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/impulses-and-themes-02.webp",
        "width": 2048,
        "height": 1536
      },
      {
        "src": "images/details/impulses-and-themes-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/impulses-and-themes-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "peninsula",
    "title": "Peninsula",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper",
    "width": 22.4,
    "height": 33.6,
    "details": [
      {
        "src": "images/details/peninsula-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/peninsula-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/peninsula-03.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/peninsula-04.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/peninsula-05.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/peninsula-06.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "archipelago",
    "title": "Archipelago",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper",
    "width": 31.2,
    "height": 21.2,
    "details": [
      {
        "src": "images/details/archipelago-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/archipelago-02.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "island",
    "title": "Island",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper",
    "width": 28,
    "height": 21.4,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/island-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/island-02.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "several-ascents",
    "title": "Several Ascents",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper",
    "width": 21,
    "height": 29.7,
    "details": [
      {
        "src": "images/details/several-ascents-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/several-ascents-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "foreren",
    "title": "Føreren",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper, staple",
    "width": 21,
    "height": 29.7,
    "details": [
      {
        "src": "images/details/foreren-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/foreren-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "the-interview",
    "title": "The Interview",
    "year": 2023,
    "series": "Transpositions",
    "materials": "Found printed paper",
    "width": 25,
    "height": 15,
    "details": [
      {
        "src": "images/details/the-interview-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/the-interview-02.webp",
        "width": 2048,
        "height": 1227
      },
      {
        "src": "images/details/the-interview-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/the-interview-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "alternating-fragments",
    "title": "Alternating Fragments",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper, tape",
    "width": 29,
    "height": 36.5,
    "details": [
      {
        "src": "images/details/alternating-fragments-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/alternating-fragments-02.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/alternating-fragments-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/alternating-fragments-04.webp",
        "width": 2048,
        "height": 1536
      }
    ]
  },
  {
    "slug": "conversation-with-kelly",
    "title": "Conversation With Kelly",
    "year": 2023,
    "series": "",
    "materials": "Found printed paper",
    "width": 20,
    "height": 25,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/conversation-with-kelly-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/conversation-with-kelly-02.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "yet-today",
    "title": "Yet Today",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper",
    "width": 23.5,
    "height": 16.8,
    "details": [
      {
        "src": "images/details/yet-today-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/yet-today-02.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "reflect",
    "title": "Reflect",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/reflect-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/reflect-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/reflect-03.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "counter",
    "title": "Counter",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/counter-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/counter-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/counter-03.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "shadow",
    "title": "Shadow",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/shadow-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/shadow-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/shadow-03.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "echo",
    "title": "Echo",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.5,
    "height": 27.8,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/echo-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/echo-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "shroud",
    "title": "Shroud",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper, gouache",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/shroud-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/shroud-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "mask",
    "title": "Mask",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper, gouache",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/mask-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/mask-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "trace",
    "title": "Trace",
    "year": 2024,
    "series": "Pas de Deux",
    "materials": "Found printed paper, gouache",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/trace-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/trace-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "acid-upset",
    "title": "Acid Upset",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, gouache",
    "width": 12,
    "height": 10.5,
    "details": [
      {
        "src": "images/details/acid-upset-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/acid-upset-02.webp",
        "width": 2048,
        "height": 1795
      }
    ]
  },
  {
    "slug": "angle-of-interpretation",
    "title": "Angle of Interpretation",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, gouache",
    "width": 18.2,
    "height": 24.8,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/angle-of-interpretation-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/angle-of-interpretation-02.webp",
        "width": 2048,
        "height": 2522
      }
    ]
  },
  {
    "slug": "coincidence",
    "title": "Coincidence",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, gouache",
    "width": 23.9,
    "height": 27.5,
    "details": [
      {
        "src": "images/details/coincidence-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/coincidence-02.webp",
        "width": 2048,
        "height": 2128
      }
    ]
  },
  {
    "slug": "concurrence",
    "title": "Concurrence",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, gouache",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/concurrence-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/concurrence-02.webp",
        "width": 2048,
        "height": 2857
      }
    ]
  },
  {
    "slug": "sea-change",
    "title": "Sea Change",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, gouache",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/sea-change-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/sea-change-02.webp",
        "width": 2048,
        "height": 2560
      }
    ]
  },
  {
    "slug": "disinformality",
    "title": "Disinformality",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, digital",
    "width": 21.5,
    "height": 27.8,
    "details": [
      {
        "src": "images/details/disinformality-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/disinformality-02.webp",
        "width": 2048,
        "height": 3413
      }
    ]
  },
  {
    "slug": "symud",
    "title": "Symud",
    "year": 2024,
    "series": "",
    "materials": "Found printed paper, photographic prints, gouache, digital",
    "width": 31.5,
    "height": 31.5,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/symud-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/symud-02.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "journal-a",
    "title": "Journal A",
    "year": 2024,
    "series": "Practice",
    "materials": "Found printed paper, tape, journal",
    "width": 26,
    "height": 21,
    "details": [
      {
        "src": "images/details/journal-a-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-04.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-05.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-06.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-07.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-08.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-09.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-10.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-11.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-12.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-13.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-14.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-15.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-16.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-17.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-18.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-19.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-20.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-21.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-22.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-23.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-24.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-25.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-26.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-27.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-28.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-29.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/journal-a-30.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "navigations-i",
    "title": "Navigations I",
    "year": 2025,
    "series": "",
    "materials": "Found printed paper, stickers",
    "width": 21,
    "height": 29.7,
    "details": [
      {
        "src": "images/details/navigations-i-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/navigations-i-02.webp",
        "width": 2048,
        "height": 2896
      }
    ]
  },
  {
    "slug": "weave",
    "title": "Weave",
    "year": 2025,
    "series": "Pas de Deux",
    "materials": "Found printed paper, stickers",
    "width": 9,
    "height": 14.8,
    "details": [
      {
        "src": "images/details/weave-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/weave-02.webp",
        "width": 2048,
        "height": 3413
      },
      {
        "src": "images/details/weave-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "came-went",
    "title": "Came/Went",
    "year": 2025,
    "series": "",
    "materials": "Found printed paper, stickers",
    "width": 24.2,
    "height": 30,
    "details": [
      {
        "src": "images/details/came-went-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/came-went-02.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/came-went-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "silver-brush",
    "title": "Silver Brush",
    "year": 2025,
    "series": "",
    "materials": "Found printed paper",
    "width": 15,
    "height": 20,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/silver-brush-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/silver-brush-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/silver-brush-03.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/silver-brush-04.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "feeling-and-deed",
    "title": "Feeling and Deed",
    "year": 2025,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.2,
    "height": 28,
    "details": [
      {
        "src": "images/details/feeling-and-deed-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/feeling-and-deed-02.webp",
        "width": 2048,
        "height": 2560
      },
      {
        "src": "images/details/feeling-and-deed-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "close-contact",
    "title": "Close Contact",
    "year": 2025,
    "series": "Pas de Deux",
    "materials": "Found printed paper",
    "width": 21.2,
    "height": 28,
    "details": [
      {
        "src": "images/details/close-contact-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/close-contact-02.webp",
        "width": 2048,
        "height": 2645
      },
      {
        "src": "images/details/close-contact-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "barr-dearg",
    "title": "Bàrr Dearg",
    "year": 2026,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 17.3,
    "height": 10.5,
    "details": [
      {
        "src": "images/details/barr-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/barr-dearg-02.webp",
        "width": 2048,
        "height": 1365
      },
      {
        "src": "images/details/barr-dearg-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  },
  {
    "slug": "beinn-dearg",
    "title": "Beinn Dearg",
    "year": 2026,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 11.7,
    "height": 15.9,
    "details": [
      {
        "src": "images/details/beinn-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/beinn-dearg-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "sron-dearg",
    "title": "Sròn Dearg",
    "year": 2026,
    "series": "Dearga",
    "materials": "Found printed paper, tape",
    "width": 11.4,
    "height": 15.8,
    "availability": "Available",
    "details": [
      {
        "src": "images/details/sron-dearg-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/sron-dearg-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "modern-tenor-i",
    "title": "Modern Tenor I",
    "year": 2026,
    "series": "Modern Tenor",
    "materials": "Found printed paper",
    "width": 21.2,
    "height": 28.2,
    "details": [
      {
        "src": "images/details/modern-tenor-i-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/modern-tenor-i-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/modern-tenor-i-03.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "modern-tenor-ii",
    "title": "Modern Tenor II",
    "year": 2026,
    "series": "Modern Tenor",
    "materials": "Found printed paper, tape, graphite pencil",
    "width": 21.4,
    "height": 30.1,
    "details": [
      {
        "src": "images/details/modern-tenor-ii-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/modern-tenor-ii-02.webp",
        "width": 2048,
        "height": 2731
      }
    ]
  },
  {
    "slug": "english-8-ball",
    "title": "English 8 Ball",
    "year": 2026,
    "series": "",
    "materials": "Found printed paper, stickers",
    "width": 14.6,
    "height": 18.8,
    "details": [
      {
        "src": "images/details/english-8-ball-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/english-8-ball-02.webp",
        "width": 2048,
        "height": 2677
      }
    ]
  },
  {
    "slug": "gift-of-the-manufacturer",
    "title": "Gift of the Manufacturer",
    "year": 2026,
    "series": "",
    "materials": "Found printed paper",
    "width": 25.4,
    "height": 27.6,
    "details": [
      {
        "src": "images/details/gift-of-the-manufacturer-01.webp",
        "width": 2048,
        "height": 2048
      },
      {
        "src": "images/details/gift-of-the-manufacturer-02.webp",
        "width": 2048,
        "height": 2731
      },
      {
        "src": "images/details/gift-of-the-manufacturer-03.webp",
        "width": 2048,
        "height": 2048
      }
    ]
  }
];
