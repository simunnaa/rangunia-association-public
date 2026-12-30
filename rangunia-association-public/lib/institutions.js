// Bangladesh directory, reviewed December 2026. Each row starts with the
// stored name. The remaining strings are lookup terms, never extra choices.
// https://www.ugc-universities.gov.bd/public-universities
const universities = [
  ["University of Dhaka", "DU", "Dhaka University", "ঢাকা বিশ্ববিদ্যালয়", "ঢাবি"],
  [
    "University of Rajshahi",
    "RU",
    "Rajshahi University",
    "রাজশাহী বিশ্ববিদ্যালয়",
    "রাবি",
  ],
  [
    "Bangladesh Agricultural University",
    "BAU",
    "Mymensingh",
    "বাংলাদেশ কৃষি বিশ্ববিদ্যালয়",
    "বাকৃবি",
  ],
  [
    "Bangladesh University of Engineering and Technology",
    "BUET",
    "Bangladesh University of Engineering & Technology",
    "বুয়েট",
    "ঢাকা",
  ],
  [
    "University of Chittagong",
    "CU",
    "Chittagong University",
    "চট্টগ্রাম বিশ্ববিদ্যালয়",
    "চবি",
  ],
  [
    "Jahangirnagar University",
    "JU",
    "Savar",
    "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",
    "জাবি",
  ],
  ["Islamic University, Bangladesh", "IU", "Kushtia", "ইসলামী বিশ্ববিদ্যালয়"],
  [
    "Shahjalal University of Science and Technology",
    "SUST",
    "Sylhet",
    "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
    "শাবিপ্রবি",
  ],
  ["Khulna University", "KU", "খুলনা বিশ্ববিদ্যালয়", "খুবি"],
  ["National University", "NU", "Gazipur", "জাতীয় বিশ্ববিদ্যালয়"],
  [
    "Bangladesh Open University",
    "BOU",
    "Gazipur",
    "বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয়",
  ],
  [
    "Bangladesh Medical University",
    "BMU",
    "BSMMU",
    "Bangabandhu Sheikh Mujib Medical University",
    "PG Hospital",
    "শাহবাগ",
    "বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয়",
  ],
  [
    "Gazipur Agricultural University",
    "GAU",
    "BSMRAU",
    "Bangabandhu Sheikh Mujibur Rahman Agricultural University",
    "গাজীপুর কৃষি বিশ্ববিদ্যালয়",
  ],
  [
    "Hajee Mohammad Danesh Science and Technology University",
    "HSTU",
    "Dinajpur",
    "হাবিপ্রবি",
  ],
  [
    "Mawlana Bhashani Science and Technology University",
    "MBSTU",
    "Tangail",
    "মাভাবিপ্রবি",
  ],
  ["Patuakhali Science and Technology University", "PSTU", "পবিপ্রবি"],
  [
    "Sher-e-Bangla Agricultural University",
    "SAU",
    "Dhaka",
    "শেরেবাংলা কৃষি বিশ্ববিদ্যালয়",
  ],
  ["Chittagong University of Engineering and Technology", "CUET", "চুয়েট"],
  ["Rajshahi University of Engineering and Technology", "RUET", "রুয়েট"],
  ["Khulna University of Engineering and Technology", "KUET", "কুয়েট"],
  ["Dhaka University of Engineering and Technology", "DUET", "Gazipur", "ডুয়েট"],
  ["Noakhali Science and Technology University", "NSTU", "নোবিপ্রবি"],
  ["Jagannath University", "JnU", "Dhaka", "জগন্নাথ বিশ্ববিদ্যালয়", "জবি"],
  ["Comilla University", "CoU", "কুমিল্লা বিশ্ববিদ্যালয়", "কুবি"],
  [
    "Jatiya Kabi Kazi Nazrul Islam University",
    "JKKNIU",
    "Trishal",
    "Mymensingh",
    "জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়",
  ],
  ["Chittagong Veterinary and Animal Sciences University", "CVASU", "সিভাসু"],
  [
    "Sylhet Agricultural University",
    "SAU",
    "SylAU",
    "সিলেট কৃষি বিশ্ববিদ্যালয়",
    "সিকৃবি",
  ],
  ["Jessore University of Science and Technology", "JUST", "যবিপ্রবি"],
  ["Pabna University of Science and Technology", "PUST", "পাবিপ্রবি"],
  [
    "Begum Rokeya University, Rangpur",
    "BRUR",
    "Begum Rokeya University",
    "বেরোবি",
  ],
  ["Bangladesh University of Professionals", "BUP", "Dhaka", "বিইউপি"],
  [
    "Gopalganj Science and Technology University",
    "GSTU",
    "BSMRSTU",
    "Bangabandhu Sheikh Mujibur Rahman Science and Technology University",
    "বশেমুরবিপ্রবি",
  ],
  ["Bangladesh University of Textiles", "BUTEX", "Dhaka", "বুটেক্স"],
  [
    "University of Barishal",
    "BU",
    "Barishal University",
    "বরিশাল বিশ্ববিদ্যালয়",
    "ববি",
  ],
  ["Rangamati Science and Technology University", "RMSTU", "রাবিপ্রবি"],
  [
    "Bangladesh Maritime University",
    "BMU",
    "BSMRMU",
    "Bangabandhu Sheikh Mujibur Rahman Maritime University",
    "বাংলাদেশ মেরিটাইম বিশ্ববিদ্যালয়",
  ],
  ["Islamic Arabic University", "IAU", "Dhaka", "ইসলামি আরবি বিশ্ববিদ্যালয়"],
  ["Chittagong Medical University", "CMU", "চট্টগ্রাম মেডিকেল বিশ্ববিদ্যালয়"],
  ["Rajshahi Medical University", "RMU", "রাজশাহী মেডিকেল বিশ্ববিদ্যালয়"],
  ["Rabindra University, Bangladesh", "RUB", "Sirajganj", "রবীন্দ্র বিশ্ববিদ্যালয়"],
  [
    "University of Frontier Technology, Bangladesh",
    "UFTB",
    "BDU",
    "Bangabandhu Sheikh Mujibur Rahman Digital University",
    "Gazipur Digital University",
    "Gazipur",
  ],
  ["Netrokona University", "Sheikh Hasina University", "নেত্রকোণা বিশ্ববিদ্যালয়"],
  ["Khulna Agricultural University", "KAU", "খুলনা কৃষি বিশ্ববিদ্যালয়"],
  [
    "Jamalpur Science and Technology University",
    "JSTU",
    "BSFMSTU",
    "Bangamata Sheikh Fojilatunnesa Mujib Science and Technology University",
    "Bangamata Sheikh Fazilatunnesa Mujib Science and Technology University",
  ],
  [
    "Sylhet Medical University",
    "SMU",
    "Bangamata Sheikh Fazilatunnesa Mujib Medical University",
    "Bangamata Sheikh Fojilatunnesa Mujib Medical University",
  ],
  [
    "Aviation and Aerospace University, Bangladesh",
    "AAUB",
    "BSMRAAU",
    "Bangabandhu Sheikh Mujibur Rahman Aviation and Aerospace University",
    "Lalmonirhat",
  ],
  [
    "Chandpur Science and Technology University",
    "CSTU",
    "চাঁদপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
  ],
  [
    "Kishoreganj University",
    "Bangabandhu Sheikh Mujibur Rahman University Kishoreganj",
    "কিশোরগঞ্জ বিশ্ববিদ্যালয়",
  ],
  ["Hobiganj Agricultural University", "HAU", "হবিগঞ্জ কৃষি বিশ্ববিদ্যালয়"],
  [
    "Khulna Medical University",
    "KMU",
    "Sheikh Hasina Medical University",
    "খুলনা মেডিকেল বিশ্ববিদ্যালয়",
  ],
  ["Kurigram Agricultural University", "কুড়িগ্রাম কৃষি বিশ্ববিদ্যালয়"],
  [
    "Sunamganj Science and Technology University",
    "SSTU",
    "সুনামগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
  ],
  [
    "Pirojpur Science and Technology University",
    "BSMRSTU Pirojpur",
    "Bangabandhu Sheikh Mujibur Rahman Science and Technology University Pirojpur",
  ],
  [
    "Naogaon University",
    "Bangabandhu Sheikh Mujibur Rahman University Naogaon",
    "নওগাঁ বিশ্ববিদ্যালয়",
  ],
  ["Meherpur University", "Mujibnagar University", "মেহেরপুর বিশ্ববিদ্যালয়"],
  ["University of Bogura", "Bogura University", "বগুড়া বিশ্ববিদ্যালয়"],
  ["Dhaka Central University", "DCU", "ঢাকা কেন্দ্রীয় বিশ্ববিদ্যালয়"],
  ["Thakurgaon University", "ঠাকুরগাঁও বিশ্ববিদ্যালয়"],
  [
    "Lakshmipur Science and Technology University",
    "লক্ষ্মীপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
  ],
  [
    "Narayanganj Science and Technology University",
    "নারায়ণগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",
  ],
  ["Shariatpur Agricultural University", "শরীয়তপুর কৃষি বিশ্ববিদ্যালয়"],
];

// DGME civilian colleges, the three new government colleges for 2026–27,
// and the government Armed Forces Medical College. Exclude private colleges.
// https://portal.dgme.gov.bd/public?tab=student-summary
// https://www.bssnews.net/others/450327
// https://afmc.edu.bd/upload/FileUpload/1795701753.pdf
const medicalColleges = [
  ["Chandpur Medical College", "চাঁদপুর"],
  ["Chittagong Medical College", "CMC", "চট্টগ্রাম মেডিকেল কলেজ", "চমেক"],
  ["Cox's Bazar Medical College", "CoxMC", "কক্সবাজার"],
  ["Cumilla Medical College", "CuMC", "কুমিল্লা"],
  ["Dhaka Medical College", "DMC", "ঢাকা মেডিকেল কলেজ", "ঢামেক"],
  ["Dinajpur Medical College", "M Abdur Rahim Medical College", "দিনাজপুর"],
  [
    "Faridpur Medical College",
    "FMC",
    "Bangabandhu Sheikh Mujib Medical College",
    "ফরিদপুর",
  ],
  [
    "Gopalganj Medical College",
    "Sheikh Sayera Khatun Medical College",
    "Sheikh Saira Khatun Medical College",
    "গোপালগঞ্জ",
  ],
  [
    "Habiganj Medical College",
    "Sheikh Hasina Medical College Habiganj",
    "হবিগঞ্জ",
  ],
  [
    "Jamalpur Medical College",
    "Sheikh Hasina Medical College Jamalpur",
    "জামালপুর",
  ],
  ["Jashore Medical College", "যশোর"],
  ["Khulna Medical College", "KMC", "খুলনা"],
  ["Kushtia Medical College", "কুষ্টিয়া"],
  ["Magura Medical College", "মাগুরা"],
  ["Manikganj Medical College", "Colonel Malek Medical College", "মানিকগঞ্জ"],
  ["Mugda Medical College", "Dhaka", "মুগদা"],
  ["Mymensingh Medical College", "MMC", "ময়মনসিংহ"],
  ["Naogaon Medical College", "নওগাঁ"],
  ["Netrokona Medical College", "নেত্রকোণা"],
  ["Nilphamari Medical College", "নীলফামারী"],
  ["Noakhali Medical College", "Abdul Malek Ukil Medical College", "নোয়াখালী"],
  ["Pabna Medical College", "পাবনা"],
  ["Patuakhali Medical College", "পটুয়াখালী"],
  ["Rajshahi Medical College", "RMC", "রাজশাহী"],
  ["Rangamati Medical College", "রাঙামাটি"],
  ["Rangpur Medical College", "RpMC", "রংপুর"],
  ["Satkhira Medical College", "সাতক্ষীরা"],
  ["Shaheed Suhrawardy Medical College", "ShSMC", "Dhaka", "শহীদ সোহরাওয়ার্দী"],
  [
    "Shaheed Tajuddin Ahmad Medical College",
    "Gazipur",
    "Shaheed Taj Uddin Ahmad Medical College",
    "Shaheed Tajuddin Ahmed Medical College",
    "গাজীপুর",
  ],
  [
    "Shaheed Ziaur Rahman Medical College",
    "SZMC",
    "Bogura",
    "শহীদ জিয়াউর রহমান",
    "বগুড়া",
  ],
  [
    "Shaheed Syed Nazrul Islam Medical College",
    "SSNIMC",
    "Kishoreganj",
    "Shahid Syed Nazrul Islam Medical College",
    "কিশোরগঞ্জ",
  ],
  [
    "Sher-e-Bangla Medical College",
    "SBMC",
    "Barishal",
    "শের ই বাংলা",
    "বরিশাল",
  ],
  [
    "Sir Salimullah Medical College",
    "SSMC",
    "Dhaka",
    "Mitford",
    "স্যার সলিমুল্লাহ",
  ],
  [
    "Sirajganj Medical College",
    "Shaheed M Monsur Ali Medical College",
    "সিরাজগঞ্জ",
  ],
  [
    "Sunamganj Medical College",
    "Bangabandhu Medical College Sunamganj",
    "সুনামগঞ্জ",
  ],
  [
    "Sylhet M.A.G. Osmani Medical College",
    "SOMC",
    "Sylhet MAG Osmani Medical College",
    "Osmani Medical College",
    "সিলেট",
    "ওসমানী",
  ],
  [
    "Tangail Medical College",
    "Sheikh Hasina Medical College Tangail",
    "টাঙ্গাইল",
  ],
  [
    "Government Employees Medical College",
    "Dhaka",
    "Fulbaria",
    "Sarkari Karmachari Medical College",
    "সরকারি কর্মচারী মেডিকেল কলেজ",
  ],
  ["Narsingdi Medical College", "নরসিংদী"],
  ["Thakurgaon Medical College", "ঠাকুরগাঁও"],
  [
    "Armed Forces Medical College",
    "AFMC",
    "Dhaka Cantonment",
    "আর্মড ফোর্সেস মেডিকেল কলেজ",
  ],
];

function clean(text) {
  return (text || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[.’']/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .replace(/\b(?:chattogram|ctg)\b/g, "chittagong")
    .replace(/\bcumilla\b/g, "comilla")
    .replace(/\bjashore\b/g, "jessore")
    .replace(/\bbarisal\b/g, "barishal")
    .replace(/\bbogra\b/g, "bogura")
    .replace(/\bhobiganj\b/g, "habiganj")
    .replace(/\bnetrakona\b/g, "netrokona")
    .replace(/\blaxmipur\b/g, "lakshmipur");
}

function group(entries, type) {
  return entries
    .map(([name, ...aliases]) => ({
      name,
      type,
      short:
        /^[A-Za-z]{2,8}$/.test(aliases[0]) && /[A-Z].*[A-Z]/.test(aliases[0])
          ? aliases[0]
          : "",
      terms: [name, ...aliases].map(clean),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export const institutions = [
  ...group(universities, "university"),
  ...group(medicalColleges, "medical"),
];

const byName = new Map(institutions.map((row) => [clean(row.name), row]));
// Do not assign ambiguous abbreviations such as BMU or simple place names.
const names = new Map(byName);
for (const row of institutions) {
  for (const alias of row.terms.slice(1)) {
    if (byName.has(alias)) continue;
    const isName =
      /\b(university|college)\b|বিশ্ববিদ্যালয়|কলেজ/.test(alias) ||
      (row.short && alias === clean(row.short));
    if (isName)
      names.set(
        alias,
        names.has(alias) && names.get(alias) !== row ? null : row,
      );
  }
}

export function officialName(text) {
  return names.get(clean(text))?.name || "";
}

export function campusName(text) {
  return officialName(text) || (text || "").trim();
}

export function campusOptions(rows) {
  return [
    ...new Set(rows.map((r) => campusName(r.university)).filter(Boolean)),
  ].sort();
}

function score(row, query, words) {
  if (!query || row.terms.includes(query)) return 0;
  if (names.has(query)) return Infinity;
  if (row.terms.some((term) => term.startsWith(query))) return 1;
  if (words.every((word) => row.terms.some((term) => term.includes(word))))
    return 2;
  return Infinity;
}

export function findInstitutions(text, type = "") {
  const query = clean(text);
  const words = query.split(" ");
  return institutions
    .filter((row) => !type || row.type === type)
    .map((row) => ({ row, score: score(row, query, words) }))
    .filter((hit) => Number.isFinite(hit.score))
    .sort((a, b) => a.score - b.score)
    .map((hit) => hit.row);
}

export function campusMatches(value, text) {
  const row = names.get(clean(value));
  const query = clean(text);
  if (!row || !query) return false;
  return Number.isFinite(score(row, query, query.split(" ")));
}
