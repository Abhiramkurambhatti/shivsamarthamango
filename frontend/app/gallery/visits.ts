// Within each visit, keep the presentation, opening and tasting together.
// WhatsApp exports have no capture times. Order follows the visible activity.
export const visits = [
  { en: "An office visit", mr: "कार्यालयातील भेट", ids: ["visit-16", "visit-15"] },
  { en: "From the box to the first taste", mr: "पेटीतून पहिल्या घासापर्यंत", ids: ["guest-presentation", 9] },
  { en: "Sharing the harvest at home", mr: "घरी हापूसची भेट", ids: [30, 27, 29] },
  { en: "Unwrapping the gift", mr: "भेटीची पेटी उघडताना", ids: [32, 33] },
  { en: "A presentation in the reception room", mr: "स्वागतकक्षातील भेट", ids: ["guest-reception", 7] },
  { en: "A ribbon around the peti", mr: "फितीने सजवलेली पेटी", ids: [13] },
  { en: "Opening the first box", mr: "पहिली पेटी उघडताना", ids: [5, "guest-fruit"] },
  { en: "A conversation over Hapus", mr: "हापूसच्या निमित्ताने गप्पा", ids: [24, 26] },
  { en: "At the mango exhibition", mr: "आंबा प्रदर्शनात", ids: ["guest-display", "guest-stall", "guest-doorway"] },
  { en: "At the farm stall", mr: "शेतकऱ्यांच्या दालनात", ids: ["guest-showcase", "guest-gift"] },
  { en: "A welcome with Hapus", mr: "हापूसने स्वागत", ids: ["guest-welcome"] },
  { en: "A family gathering", mr: "कौटुंबिक भेट", ids: ["guest-gathering"] },
  { en: "A gift from Devgad", mr: "देवगडची भेट", ids: ["guest-library"] },
  { en: "Meeting at the airport", mr: "विमानतळावरील भेट", ids: [14] },
  { en: "A visit to the police office", mr: "पोलीस कार्यालयातील भेट", ids: [34] },
  { en: "A pair of gift boxes", mr: "हापूसच्या दोन पेट्या", ids: [31] },
  { en: "Tasting together", mr: "एकत्र आस्वाद", ids: [23] },
];

// The keys refer to the numbered visits on the farm's photo sheet.
const rijiju = ["Kiren Rijiju","किरेन रिजिजू","Union Minister of Parliamentary Affairs, India","केंद्रीय संसदीय कार्यमंत्री"];
const kulkarni = ["Medha Kulkarni","मेधा कुलकर्णी","Member of Rajya Sabha","राज्यसभा सदस्य"];
export const chouhan = ["Shri Shivraj Singh Chouhan","श्री. शिवराज सिंह चौहान","Union Minister of Agriculture and Farmers Welfare, India","केंद्रीय कृषी आणि शेतकरी कल्याण मंत्री"];
const guests: Record<number,string[]> = {
  1: rijiju, 2: rijiju, 3: chouhan,
  4: ["Murlidhar Mohol","मुरलीधर मोहोळ","Union Minister of State for Civil Aviation, India","केंद्रीय नागरी विमान वाहतूक राज्यमंत्री"],
  5: ["Nitin Gadkari","नितीन गडकरी","Union Minister of Road Transport and Highways, India","केंद्रीय रस्ते वाहतूक आणि महामार्ग मंत्री"],
  6: ["Devendra Fadnavis","देवेंद्र फडणवीस","Chief Minister of Maharashtra","मुख्यमंत्री, महाराष्ट्र"],
  7: kulkarni, 8: kulkarni,
  14: ["Amitesh Kumar","अमितेश कुमार","IPS Officer, Commissioner of Police, Pune City","भारतीय पोलीस सेवा, पोलीस आयुक्त, पुणे शहर"],
  17: ["Dattatray Vithoba Bharne","दत्तात्रय विठोबा भरणे","Minister of Agriculture, Government of Maharashtra","कृषिमंत्री, महाराष्ट्र शासन"],
};
export const visitGuests = new Map<string | number,string[]>();
visits.forEach(({ids}, index) => {
  const guest = guests[index + 1];
  if (guest) ids.forEach(id => visitGuests.set(id, guest));
});
export const specialVisit = visits[2];
