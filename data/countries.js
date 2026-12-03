// Données complètes des pays du monde (noms et capitales en français)
// id = code ISO 3166-1 numérique (compatible avec world-atlas countries-110m.json)
// iso2 = code ISO 3166-1 alpha-2 (pour les drapeaux SVG/PNG)

export const CONTINENTS = [
  "Tous",
  "Afrique",
  "Amérique du Nord",
  "Amérique du Sud",
  "Asie",
  "Europe",
  "Océanie"
];

export const COUNTRIES = [
  // === AFRIQUE ===
  { id: "710", iso2: "za", name: "Afrique du Sud", capital: "Pretoria", continent: "Afrique", lat: -29.0, lon: 24.0 },
  { id: "012", iso2: "dz", name: "Algérie", capital: "Alger", continent: "Afrique", lat: 28.0, lon: 3.0 },
  { id: "024", iso2: "ao", name: "Angola", capital: "Luanda", continent: "Afrique", lat: -12.5, lon: 18.5 },
  { id: "204", iso2: "bj", name: "Bénin", capital: "Porto-Novo", continent: "Afrique", lat: 9.5, lon: 2.25 },
  { id: "072", iso2: "bw", name: "Botswana", capital: "Gaborone", continent: "Afrique", lat: -22.0, lon: 24.0 },
  { id: "854", iso2: "bf", name: "Burkina Faso", capital: "Ouagadougou", continent: "Afrique", lat: 13.0, lon: -2.0 },
  { id: "108", iso2: "bi", name: "Burundi", capital: "Gitega", continent: "Afrique", lat: -3.5, lon: 30.0 },
  { id: "132", iso2: "cv", name: "Cap-Vert", capital: "Praia", continent: "Afrique", lat: 16.0, lon: -24.0, micro: true },
  { id: "120", iso2: "cm", name: "Cameroun", capital: "Yaoundé", continent: "Afrique", lat: 6.0, lon: 12.0 },
  { id: "174", iso2: "km", name: "Comores", capital: "Moroni", continent: "Afrique", lat: -12.17, lon: 44.25, micro: true },
  { id: "178", iso2: "cg", name: "Congo", capital: "Brazzaville", continent: "Afrique", lat: -1.0, lon: 15.0 },
  { id: "180", iso2: "cd", name: "République démocratique du Congo", capital: "Kinshasa", continent: "Afrique", lat: -2.5, lon: 23.5 },
  { id: "384", iso2: "ci", name: "Côte d'Ivoire", capital: "Yamoussoukro", continent: "Afrique", lat: 8.0, lon: -5.0 },
  { id: "262", iso2: "dj", name: "Djibouti", capital: "Djibouti", continent: "Afrique", lat: 11.5, lon: 43.0 },
  { id: "818", iso2: "eg", name: "Égypte", capital: "Le Caire", continent: "Afrique", lat: 27.0, lon: 30.0 },
  { id: "232", iso2: "er", name: "Érythrée", capital: "Asmara", continent: "Afrique", lat: 15.0, lon: 39.0 },
  { id: "748", iso2: "sz", name: "Eswatini", capital: "Mbabane", continent: "Afrique", lat: -26.5, lon: 31.5 },
  { id: "231", iso2: "et", name: "Éthiopie", capital: "Addis-Abeba", continent: "Afrique", lat: 8.0, lon: 38.0 },
  { id: "266", iso2: "ga", name: "Gabon", capital: "Libreville", continent: "Afrique", lat: -1.0, lon: 11.75 },
  { id: "270", iso2: "gm", name: "Gambie", capital: "Banjul", continent: "Afrique", lat: 13.47, lon: -16.57 },
  { id: "288", iso2: "gh", name: "Ghana", capital: "Accra", continent: "Afrique", lat: 8.0, lon: -2.0 },
  { id: "324", iso2: "gn", name: "Guinée", capital: "Conakry", continent: "Afrique", lat: 11.0, lon: -10.0 },
  { id: "624", iso2: "gw", name: "Guinée-Bissau", capital: "Bissau", continent: "Afrique", lat: 12.0, lon: -15.0 },
  { id: "226", iso2: "gq", name: "Guinée équatoriale", capital: "Malabo", continent: "Afrique", lat: 2.0, lon: 10.0 },
  { id: "404", iso2: "ke", name: "Kenya", capital: "Nairobi", continent: "Afrique", lat: 1.0, lon: 38.0 },
  { id: "426", iso2: "ls", name: "Lesotho", capital: "Maseru", continent: "Afrique", lat: -29.5, lon: 28.5 },
  { id: "430", iso2: "lr", name: "Liberia", capital: "Monrovia", continent: "Afrique", lat: 6.5, lon: -9.5 },
  { id: "434", iso2: "ly", name: "Libye", capital: "Tripoli", continent: "Afrique", lat: 25.0, lon: 17.0 },
  { id: "450", iso2: "mg", name: "Madagascar", capital: "Antananarivo", continent: "Afrique", lat: -20.0, lon: 47.0 },
  { id: "454", iso2: "mw", name: "Malawi", capital: "Lilongwe", continent: "Afrique", lat: -13.5, lon: 34.0 },
  { id: "466", iso2: "ml", name: "Mali", capital: "Bamako", continent: "Afrique", lat: 17.0, lon: -4.0 },
  { id: "504", iso2: "ma", name: "Maroc", capital: "Rabat", continent: "Afrique", lat: 32.0, lon: -5.0 },
  { id: "480", iso2: "mu", name: "Maurice", capital: "Port-Louis", continent: "Afrique", lat: -20.28, lon: 57.55, micro: true },
  { id: "478", iso2: "mr", name: "Mauritanie", capital: "Nouakchott", continent: "Afrique", lat: 20.0, lon: -12.0 },
  { id: "508", iso2: "mz", name: "Mozambique", capital: "Maputo", continent: "Afrique", lat: -18.25, lon: 35.0 },
  { id: "516", iso2: "na", name: "Namibie", capital: "Windhoek", continent: "Afrique", lat: -22.0, lon: 17.0 },
  { id: "562", iso2: "ne", name: "Niger", capital: "Niamey", continent: "Afrique", lat: 16.0, lon: 8.0 },
  { id: "566", iso2: "ng", name: "Nigeria", capital: "Abuja", continent: "Afrique", lat: 10.0, lon: 8.0 },
  { id: "800", iso2: "ug", name: "Ouganda", capital: "Kampala", continent: "Afrique", lat: 1.0, lon: 32.0 },
  { id: "140", iso2: "cf", name: "République centrafricaine", capital: "Bangui", continent: "Afrique", lat: 7.0, lon: 21.0 },
  { id: "646", iso2: "rw", name: "Rwanda", capital: "Kigali", continent: "Afrique", lat: -2.0, lon: 30.0 },
  { id: "678", iso2: "st", name: "Sao Tomé-et-Principe", capital: "São Tomé", continent: "Afrique", lat: 1.0, lon: 7.0, micro: true },
  { id: "686", iso2: "sn", name: "Sénégal", capital: "Dakar", continent: "Afrique", lat: 14.0, lon: -14.0 },
  { id: "690", iso2: "sc", name: "Seychelles", capital: "Victoria", continent: "Afrique", lat: -4.58, lon: 55.67, micro: true },
  { id: "694", iso2: "sl", name: "Sierra Leone", capital: "Freetown", continent: "Afrique", lat: 8.5, lon: -11.5 },
  { id: "706", iso2: "so", name: "Somalie", capital: "Mogadiscio", continent: "Afrique", lat: 10.0, lon: 49.0 },
  { id: "729", iso2: "sd", name: "Soudan", capital: "Khartoum", continent: "Afrique", lat: 15.0, lon: 30.0 },
  { id: "728", iso2: "ss", name: "Soudan du Sud", capital: "Djouba", continent: "Afrique", lat: 7.0, lon: 30.0 },
  { id: "834", iso2: "tz", name: "Tanzanie", capital: "Dodoma", continent: "Afrique", lat: -6.0, lon: 35.0 },
  { id: "148", iso2: "td", name: "Tchad", capital: "N'Djaména", continent: "Afrique", lat: 15.0, lon: 19.0 },
  { id: "768", iso2: "tg", name: "Togo", capital: "Lomé", continent: "Afrique", lat: 8.0, lon: 1.17 },
  { id: "788", iso2: "tn", name: "Tunisie", capital: "Tunis", continent: "Afrique", lat: 34.0, lon: 9.0 },
  { id: "894", iso2: "zm", name: "Zambie", capital: "Lusaka", continent: "Afrique", lat: -15.0, lon: 30.0 },
  { id: "716", iso2: "zw", name: "Zimbabwe", capital: "Harare", continent: "Afrique", lat: -20.0, lon: 30.0 },
  { id: "732", iso2: "eh", name: "Sahara occidental", capital: "Laâyoune", continent: "Afrique", lat: 24.5, lon: -13.0 },

  // === AMÉRIQUE DU NORD ===
  { id: "028", iso2: "ag", name: "Antigua-et-Barbuda", capital: "Saint John's", continent: "Amérique du Nord", lat: 17.05, lon: -61.8, micro: true },
  { id: "044", iso2: "bs", name: "Bahamas", capital: "Nassau", continent: "Amérique du Nord", lat: 24.25, lon: -76.0 },
  { id: "052", iso2: "bb", name: "Barbade", capital: "Bridgetown", continent: "Amérique du Nord", lat: 13.17, lon: -59.53, micro: true },
  { id: "084", iso2: "bz", name: "Belize", capital: "Belmopan", continent: "Amérique du Nord", lat: 17.25, lon: -88.75 },
  { id: "124", iso2: "ca", name: "Canada", capital: "Ottawa", continent: "Amérique du Nord", lat: 60.0, lon: -95.0 },
  { id: "188", iso2: "cr", name: "Costa Rica", capital: "San José", continent: "Amérique du Nord", lat: 10.0, lon: -84.0 },
  { id: "192", iso2: "cu", name: "Cuba", capital: "La Havane", continent: "Amérique du Nord", lat: 21.5, lon: -80.0 },
  { id: "212", iso2: "dm", name: "Dominique", capital: "Roseau", continent: "Amérique du Nord", lat: 15.42, lon: -61.33, micro: true },
  { id: "840", iso2: "us", name: "États-Unis", capital: "Washington", continent: "Amérique du Nord", lat: 38.0, lon: -97.0 },
  { id: "308", iso2: "gd", name: "Grenade", capital: "Saint-Georges", continent: "Amérique du Nord", lat: 12.12, lon: -61.67, micro: true },
  { id: "304", iso2: "gl", name: "Groenland", capital: "Nuuk", continent: "Amérique du Nord", lat: 72.0, lon: -40.0 },
  { id: "320", iso2: "gt", name: "Guatemala", capital: "Guatemala", continent: "Amérique du Nord", lat: 15.5, lon: -90.25 },
  { id: "332", iso2: "ht", name: "Haïti", capital: "Port-au-Prince", continent: "Amérique du Nord", lat: 19.0, lon: -72.42 },
  { id: "340", iso2: "hn", name: "Honduras", capital: "Tegucigalpa", continent: "Amérique du Nord", lat: 15.0, lon: -86.5 },
  { id: "388", iso2: "jm", name: "Jamaïque", capital: "Kingston", continent: "Amérique du Nord", lat: 18.25, lon: -77.5 },
  { id: "484", iso2: "mx", name: "Mexique", capital: "Mexico", continent: "Amérique du Nord", lat: 23.0, lon: -102.0 },
  { id: "558", iso2: "ni", name: "Nicaragua", capital: "Managua", continent: "Amérique du Nord", lat: 13.0, lon: -85.0 },
  { id: "591", iso2: "pa", name: "Panama", capital: "Panama", continent: "Amérique du Nord", lat: 9.0, lon: -80.0 },
  { id: "630", iso2: "pr", name: "Porto Rico", capital: "San Juan", continent: "Amérique du Nord", lat: 18.25, lon: -66.5 },
  { id: "214", iso2: "do", name: "République dominicaine", capital: "Saint-Domingue", continent: "Amérique du Nord", lat: 19.0, lon: -70.67 },
  { id: "659", iso2: "kn", name: "Saint-Christophe-et-Niévès", capital: "Basseterre", continent: "Amérique du Nord", lat: 17.33, lon: -62.75, micro: true },
  { id: "662", iso2: "lc", name: "Sainte-Lucie", capital: "Castries", continent: "Amérique du Nord", lat: 13.88, lon: -60.97, micro: true },
  { id: "670", iso2: "vc", name: "Saint-Vincent-et-les-Grenadines", capital: "Kingstown", continent: "Amérique du Nord", lat: 13.25, lon: -61.2, micro: true },
  { id: "222", iso2: "sv", name: "Salvador", capital: "San Salvador", continent: "Amérique du Nord", lat: 13.83, lon: -88.92 },
  { id: "780", iso2: "tt", name: "Trinité-et-Tobago", capital: "Port-d'Espagne", continent: "Amérique du Nord", lat: 11.0, lon: -61.0 },

  // === AMÉRIQUE DU SUD ===
  { id: "032", iso2: "ar", name: "Argentine", capital: "Buenos Aires", continent: "Amérique du Sud", lat: -34.0, lon: -64.0 },
  { id: "068", iso2: "bo", name: "Bolivie", capital: "Sucre", continent: "Amérique du Sud", lat: -17.0, lon: -65.0 },
  { id: "076", iso2: "br", name: "Brésil", capital: "Brasília", continent: "Amérique du Sud", lat: -10.0, lon: -55.0 },
  { id: "152", iso2: "cl", name: "Chili", capital: "Santiago", continent: "Amérique du Sud", lat: -30.0, lon: -71.0 },
  { id: "170", iso2: "co", name: "Colombie", capital: "Bogota", continent: "Amérique du Sud", lat: 4.0, lon: -72.0 },
  { id: "218", iso2: "ec", name: "Équateur", capital: "Quito", continent: "Amérique du Sud", lat: -2.0, lon: -77.5 },
  { id: "328", iso2: "gy", name: "Guyana", capital: "Georgetown", continent: "Amérique du Sud", lat: 5.0, lon: -59.0 },
  { id: "600", iso2: "py", name: "Paraguay", capital: "Asuncion", continent: "Amérique du Sud", lat: -23.0, lon: -58.0 },
  { id: "604", iso2: "pe", name: "Pérou", capital: "Lima", continent: "Amérique du Sud", lat: -10.0, lon: -76.0 },
  { id: "740", iso2: "sr", name: "Suriname", capital: "Paramaribo", continent: "Amérique du Sud", lat: 4.0, lon: -56.0 },
  { id: "858", iso2: "uy", name: "Uruguay", capital: "Montevideo", continent: "Amérique du Sud", lat: -33.0, lon: -56.0 },
  { id: "862", iso2: "ve", name: "Venezuela", capital: "Caracas", continent: "Amérique du Sud", lat: 8.0, lon: -66.0 },
  { id: "238", iso2: "fk", name: "Îles Malouines", capital: "Stanley", continent: "Amérique du Sud", lat: -51.75, lon: -59.0 },

  // === ASIE ===
  { id: "004", iso2: "af", name: "Afghanistan", capital: "Kaboul", continent: "Asie", lat: 33.0, lon: 65.0 },
  { id: "682", iso2: "sa", name: "Arabie saoudite", capital: "Riyad", continent: "Asie", lat: 25.0, lon: 45.0 },
  { id: "051", iso2: "am", name: "Arménie", capital: "Erevan", continent: "Asie", lat: 40.0, lon: 45.0 },
  { id: "031", iso2: "az", name: "Azerbaïdjan", capital: "Bakou", continent: "Asie", lat: 40.5, lon: 47.5 },
  { id: "048", iso2: "bh", name: "Bahreïn", capital: "Manama", continent: "Asie", lat: 26.0, lon: 50.55, micro: true },
  { id: "050", iso2: "bd", name: "Bangladesh", capital: "Dacca", continent: "Asie", lat: 24.0, lon: 90.0 },
  { id: "064", iso2: "bt", name: "Bhoutan", capital: "Thimphou", continent: "Asie", lat: 27.5, lon: 90.5 },
  { id: "104", iso2: "mm", name: "Birmanie (Myanmar)", capital: "Naypyidaw", continent: "Asie", lat: 22.0, lon: 98.0 },
  { id: "096", iso2: "bn", name: "Brunei", capital: "Bandar Seri Begawan", continent: "Asie", lat: 4.5, lon: 114.67 },
  { id: "116", iso2: "kh", name: "Cambodge", capital: "Phnom Penh", continent: "Asie", lat: 13.0, lon: 105.0 },
  { id: "156", iso2: "cn", name: "Chine", capital: "Pékin", continent: "Asie", lat: 35.0, lon: 105.0 },
  { id: "408", iso2: "kp", name: "Corée du Nord", capital: "Pyongyang", continent: "Asie", lat: 40.0, lon: 127.0 },
  { id: "410", iso2: "kr", name: "Corée du Sud", capital: "Séoul", continent: "Asie", lat: 37.0, lon: 127.5 },
  { id: "784", iso2: "ae", name: "Émirats arabes unis", capital: "Abou Dabi", continent: "Asie", lat: 24.0, lon: 54.0 },
  { id: "268", iso2: "ge", name: "Géorgie", capital: "Tbilissi", continent: "Asie", lat: 42.0, lon: 43.5 },
  { id: "356", iso2: "in", name: "Inde", capital: "New Delhi", continent: "Asie", lat: 20.0, lon: 77.0 },
  { id: "360", iso2: "id", name: "Indonésie", capital: "Jakarta", continent: "Asie", lat: -5.0, lon: 120.0 },
  { id: "368", iso2: "iq", name: "Irak", capital: "Bagdad", continent: "Asie", lat: 33.0, lon: 44.0 },
  { id: "364", iso2: "ir", name: "Iran", capital: "Téhéran", continent: "Asie", lat: 32.0, lon: 53.0 },
  { id: "376", iso2: "il", name: "Israël", capital: "Jérusalem", continent: "Asie", lat: 31.5, lon: 34.75 },
  { id: "392", iso2: "jp", name: "Japon", capital: "Tokyo", continent: "Asie", lat: 36.0, lon: 138.0 },
  { id: "400", iso2: "jo", name: "Jordanie", capital: "Amman", continent: "Asie", lat: 31.0, lon: 36.0 },
  { id: "398", iso2: "kz", name: "Kazakhstan", capital: "Astana", continent: "Asie", lat: 48.0, lon: 68.0 },
  { id: "417", iso2: "kg", name: "Kirghizistan", capital: "Bichkek", continent: "Asie", lat: 41.0, lon: 75.0 },
  { id: "414", iso2: "kw", name: "Koweït", capital: "Koweït", continent: "Asie", lat: 29.5, lon: 45.75 },
  { id: "418", iso2: "la", name: "Laos", capital: "Vientiane", continent: "Asie", lat: 18.0, lon: 105.0 },
  { id: "422", iso2: "lb", name: "Liban", capital: "Beyrouth", continent: "Asie", lat: 33.83, lon: 35.83 },
  { id: "458", iso2: "my", name: "Malaisie", capital: "Kuala Lumpur", continent: "Asie", lat: 2.5, lon: 112.5 },
  { id: "462", iso2: "mv", name: "Maldives", capital: "Malé", continent: "Asie", lat: 3.25, lon: 73.0, micro: true },
  { id: "496", iso2: "mn", name: "Mongolie", capital: "Oulan-Bator", continent: "Asie", lat: 46.0, lon: 105.0 },
  { id: "524", iso2: "np", name: "Népal", capital: "Katmandou", continent: "Asie", lat: 28.0, lon: 84.0 },
  { id: "512", iso2: "om", name: "Oman", capital: "Mascate", continent: "Asie", lat: 21.0, lon: 57.0 },
  { id: "860", iso2: "uz", name: "Ouzbékistan", capital: "Tachkent", continent: "Asie", lat: 41.0, lon: 64.0 },
  { id: "586", iso2: "pk", name: "Pakistan", capital: "Islamabad", continent: "Asie", lat: 30.0, lon: 70.0 },
  { id: "275", iso2: "ps", name: "Palestine", capital: "Jérusalem-Est / Ramallah", continent: "Asie", lat: 31.9, lon: 35.2 },
  { id: "608", iso2: "ph", name: "Philippines", capital: "Manille", continent: "Asie", lat: 13.0, lon: 122.0 },
  { id: "634", iso2: "qa", name: "Qatar", capital: "Doha", continent: "Asie", lat: 25.5, lon: 51.25 },
  { id: "702", iso2: "sg", name: "Singapour", capital: "Singapour", continent: "Asie", lat: 1.37, lon: 103.8, micro: true },
  { id: "144", iso2: "lk", name: "Sri Lanka", capital: "Sri Jayawardenepura Kotte", continent: "Asie", lat: 7.0, lon: 81.0 },
  { id: "760", iso2: "sy", name: "Syrie", capital: "Damas", continent: "Asie", lat: 35.0, lon: 38.0 },
  { id: "762", iso2: "tj", name: "Tadjikistan", capital: "Douchanbé", continent: "Asie", lat: 39.0, lon: 71.0 },
  { id: "158", iso2: "tw", name: "Taïwan", capital: "Taipei", continent: "Asie", lat: 23.5, lon: 121.0 },
  { id: "764", iso2: "th", name: "Thaïlande", capital: "Bangkok", continent: "Asie", lat: 15.0, lon: 100.0 },
  { id: "626", iso2: "tl", name: "Timor oriental", capital: "Dili", continent: "Asie", lat: -8.83, lon: 125.92 },
  { id: "795", iso2: "tm", name: "Turkménistan", capital: "Achgabat", continent: "Asie", lat: 40.0, lon: 60.0 },
  { id: "792", iso2: "tr", name: "Turquie", capital: "Ankara", continent: "Asie", lat: 39.0, lon: 35.0 },
  { id: "704", iso2: "vn", name: "Viêt Nam", capital: "Hanoï", continent: "Asie", lat: 16.17, lon: 107.83 },
  { id: "887", iso2: "ye", name: "Yémen", capital: "Sanaa", continent: "Asie", lat: 15.0, lon: 48.0 },

  // === EUROPE ===
  { id: "008", iso2: "al", name: "Albanie", capital: "Tirana", continent: "Europe", lat: 41.0, lon: 20.0 },
  { id: "276", iso2: "de", name: "Allemagne", capital: "Berlin", continent: "Europe", lat: 51.0, lon: 9.0 },
  { id: "020", iso2: "ad", name: "Andorre", capital: "Andorre-la-Vieille", continent: "Europe", lat: 42.5, lon: 1.5, micro: true },
  { id: "040", iso2: "at", name: "Autriche", capital: "Vienne", continent: "Europe", lat: 47.33, lon: 13.33 },
  { id: "056", iso2: "be", name: "Belgique", capital: "Bruxelles", continent: "Europe", lat: 50.83, lon: 4.0 },
  { id: "112", iso2: "by", name: "Biélorussie", capital: "Minsk", continent: "Europe", lat: 53.0, lon: 28.0 },
  { id: "070", iso2: "ba", name: "Bosnie-Herzégovine", capital: "Sarajevo", continent: "Europe", lat: 44.0, lon: 18.0 },
  { id: "100", iso2: "bg", name: "Bulgarie", capital: "Sofia", continent: "Europe", lat: 43.0, lon: 25.0 },
  { id: "196", iso2: "cy", name: "Chypre", capital: "Nicosie", continent: "Europe", lat: 35.0, lon: 33.0 },
  { id: "191", iso2: "hr", name: "Croatie", capital: "Zagreb", continent: "Europe", lat: 45.17, lon: 15.5 },
  { id: "208", iso2: "dk", name: "Danemark", capital: "Copenhague", continent: "Europe", lat: 56.0, lon: 10.0 },
  { id: "724", iso2: "es", name: "Espagne", capital: "Madrid", continent: "Europe", lat: 40.0, lon: -4.0 },
  { id: "233", iso2: "ee", name: "Estonie", capital: "Tallinn", continent: "Europe", lat: 59.0, lon: 26.0 },
  { id: "246", iso2: "fi", name: "Finlande", capital: "Helsinki", continent: "Europe", lat: 64.0, lon: 26.0 },
  { id: "250", iso2: "fr", name: "France", capital: "Paris", continent: "Europe", lat: 46.0, lon: 2.0 },
  { id: "300", iso2: "gr", name: "Grèce", capital: "Athènes", continent: "Europe", lat: 39.0, lon: 22.0 },
  { id: "348", iso2: "hu", name: "Hongrie", capital: "Budapest", continent: "Europe", lat: 47.0, lon: 20.0 },
  { id: "372", iso2: "ie", name: "Irlande", capital: "Dublin", continent: "Europe", lat: 53.0, lon: -8.0 },
  { id: "352", iso2: "is", name: "Islande", capital: "Reykjavik", continent: "Europe", lat: 65.0, lon: -18.0 },
  { id: "380", iso2: "it", name: "Italie", capital: "Rome", continent: "Europe", lat: 42.83, lon: 12.83 },
  { id: "999", iso2: "xk", name: "Kosovo", capital: "Pristina", continent: "Europe", lat: 42.6, lon: 20.9, micro: true },
  { id: "428", iso2: "lv", name: "Lettonie", capital: "Riga", continent: "Europe", lat: 57.0, lon: 25.0 },
  { id: "438", iso2: "li", name: "Liechtenstein", capital: "Vaduz", continent: "Europe", lat: 47.27, lon: 9.53, micro: true },
  { id: "440", iso2: "lt", name: "Lituanie", capital: "Vilnius", continent: "Europe", lat: 56.0, lon: 24.0 },
  { id: "442", iso2: "lu", name: "Luxembourg", capital: "Luxembourg", continent: "Europe", lat: 49.75, lon: 6.17 },
  { id: "807", iso2: "mk", name: "Macédoine du Nord", capital: "Skopje", continent: "Europe", lat: 41.83, lon: 22.0 },
  { id: "470", iso2: "mt", name: "Malte", capital: "La Valette", continent: "Europe", lat: 35.83, lon: 14.58, micro: true },
  { id: "498", iso2: "md", name: "Moldavie", capital: "Chisinau", continent: "Europe", lat: 47.0, lon: 29.0 },
  { id: "492", iso2: "mc", name: "Monaco", capital: "Monaco", continent: "Europe", lat: 43.73, lon: 7.42, micro: true },
  { id: "499", iso2: "me", name: "Monténégro", capital: "Podgorica", continent: "Europe", lat: 42.5, lon: 19.3 },
  { id: "578", iso2: "no", name: "Norvège", capital: "Oslo", continent: "Europe", lat: 62.0, lon: 10.0 },
  { id: "528", iso2: "nl", name: "Pays-Bas", capital: "Amsterdam", continent: "Europe", lat: 52.5, lon: 5.75 },
  { id: "616", iso2: "pl", name: "Pologne", capital: "Varsovie", continent: "Europe", lat: 52.0, lon: 20.0 },
  { id: "620", iso2: "pt", name: "Portugal", capital: "Lisbonne", continent: "Europe", lat: 39.5, lon: -8.0 },
  { id: "642", iso2: "ro", name: "Roumanie", capital: "Bucarest", continent: "Europe", lat: 46.0, lon: 25.0 },
  { id: "826", iso2: "gb", name: "Royaume-Uni", capital: "Londres", continent: "Europe", lat: 54.0, lon: -2.0 },
  { id: "643", iso2: "ru", name: "Russie", capital: "Moscou", continent: "Europe", lat: 60.0, lon: 100.0 },
  { id: "674", iso2: "sm", name: "Saint-Marin", capital: "Saint-Marin", continent: "Europe", lat: 43.93, lon: 12.42, micro: true },
  { id: "688", iso2: "rs", name: "Serbie", capital: "Belgrade", continent: "Europe", lat: 44.0, lon: 21.0 },
  { id: "703", iso2: "sk", name: "Slovaquie", capital: "Bratislava", continent: "Europe", lat: 48.67, lon: 19.5 },
  { id: "705", iso2: "si", name: "Slovénie", capital: "Ljubljana", continent: "Europe", lat: 46.12, lon: 14.82 },
  { id: "752", iso2: "se", name: "Suède", capital: "Stockholm", continent: "Europe", lat: 62.0, lon: 15.0 },
  { id: "756", iso2: "ch", name: "Suisse", capital: "Berne", continent: "Europe", lat: 47.0, lon: 8.0 },
  { id: "203", iso2: "cz", name: "Tchéquie", capital: "Prague", continent: "Europe", lat: 49.75, lon: 15.5 },
  { id: "804", iso2: "ua", name: "Ukraine", capital: "Kiev", continent: "Europe", lat: 49.0, lon: 32.0 },
  { id: "336", iso2: "va", name: "Vatican", capital: "Cité du Vatican", continent: "Europe", lat: 41.9, lon: 12.45, micro: true },

  // === OCÉANIE ===
  { id: "036", iso2: "au", name: "Australie", capital: "Canberra", continent: "Océanie", lat: -27.0, lon: 133.0 },
  { id: "242", iso2: "fj", name: "Fidji", capital: "Suva", continent: "Océanie", lat: -18.0, lon: 175.0 },
  { id: "296", iso2: "ki", name: "Kiribati", capital: "Tarawa-Sud", continent: "Océanie", lat: 1.42, lon: 173.0, micro: true },
  { id: "584", iso2: "mh", name: "Îles Marshall", capital: "Majuro", continent: "Océanie", lat: 9.0, lon: 168.0, micro: true },
  { id: "583", iso2: "fm", name: "Micronésie", capital: "Palikir", continent: "Océanie", lat: 6.92, lon: 158.25, micro: true },
  { id: "520", iso2: "nr", name: "Nauru", capital: "Yaren", continent: "Océanie", lat: -0.53, lon: 166.92, micro: true },
  { id: "540", iso2: "nc", name: "Nouvelle-Calédonie", capital: "Nouméa", continent: "Océanie", lat: -21.5, lon: 165.5 },
  { id: "554", iso2: "nz", name: "Nouvelle-Zélande", capital: "Wellington", continent: "Océanie", lat: -41.0, lon: 174.0 },
  { id: "585", iso2: "pw", name: "Palaos", capital: "Ngerulmud", continent: "Océanie", lat: 7.5, lon: 134.5, micro: true },
  { id: "598", iso2: "pg", name: "Papouasie-Nouvelle-Guinée", capital: "Port Moresby", continent: "Océanie", lat: -6.0, lon: 147.0 },
  { id: "090", iso2: "sb", name: "Îles Salomon", capital: "Honiara", continent: "Océanie", lat: -8.0, lon: 159.0 },
  { id: "882", iso2: "ws", name: "Samoa", capital: "Apia", continent: "Océanie", lat: -13.58, lon: -172.33, micro: true },
  { id: "776", iso2: "to", name: "Tonga", capital: "Nuku'alofa", continent: "Océanie", lat: -20.0, lon: -175.0, micro: true },
  { id: "798", iso2: "tv", name: "Tuvalu", capital: "Funafuti", continent: "Océanie", lat: -8.0, lon: 178.0, micro: true },
  { id: "548", iso2: "vu", name: "Vanuatu", capital: "Port-Vila", continent: "Océanie", lat: -16.0, lon: 167.0 }
];

// Index par code numérique ISO (avec et sans zéros initiaux pour correspondance fiable)
export const COUNTRY_BY_ID = new Map();
for (const country of COUNTRIES) {
  COUNTRY_BY_ID.set(country.id, country);
  COUNTRY_BY_ID.set(String(Number(country.id)), country);
}

// Pays les plus connus (niveau Facile) et intermédiaires (niveau Moyen)
const EASY_ISO2 = new Set([
  "fr", "de", "es", "it", "gb", "pt", "be", "ch", "nl", "se", "no", "pl", "gr", "ru", "ua", "ie", "at", "dk", "fi",
  "us", "ca", "mx", "cu",
  "br", "ar", "cl", "co", "pe", "ve",
  "cn", "jp", "kr", "in", "th", "vn", "id", "tr", "sa", "ae", "il", "ir", "pk", "ph",
  "eg", "ma", "dz", "tn", "za", "ng", "ke", "sn", "ci", "cm", "et", "mg",
  "au", "nz"
]);

const MEDIUM_ISO2 = new Set([
  ...EASY_ISO2,
  "cz", "hu", "ro", "bg", "hr", "rs", "sk", "si", "is", "lu", "by", "lt", "lv", "ee", "al", "ba", "cy", "mt", "md", "me", "mk",
  "gt", "cr", "pa", "do", "ht", "jm", "hn", "ni", "sv", "bs", "pr", "gl",
  "ec", "bo", "py", "uy", "gy", "sr",
  "my", "sg", "tw", "kz", "uz", "af", "iq", "sy", "jo", "lb", "qa", "kw", "om", "ye", "bd", "lk", "np", "mm", "kh", "la", "mn", "kp", "ge", "am", "az",
  "ly", "sd", "gh", "tz", "ug", "ao", "mz", "zm", "zw", "na", "bw", "ml", "ne", "td", "bf", "gn", "bj", "tg", "ga", "cg", "cd", "rw", "so", "mu", "cv",
  "fj", "pg", "nc"
]);

export function getCountryDifficulty(country) {
  if (EASY_ISO2.has(country.iso2)) return 1;
  if (MEDIUM_ISO2.has(country.iso2)) return 2;
  return 3;
}

// URL du drapeau SVG haute qualité (flagcdn.com) + PNG compact pour l'affichage direct sur la carte
export function getFlagUrl(iso2) {
  return `https://flagcdn.com/${iso2.toLowerCase()}.svg`;
}

export function getMapFlagUrl(iso2) {
  return `https://flagcdn.com/w80/${iso2.toLowerCase()}.png`;
}

export function getFlagEmoji(iso2) {
  return iso2
    .toUpperCase()
    .replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
}
