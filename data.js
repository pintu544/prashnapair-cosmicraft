const Q=(id,en,hi,optionsEn,optionsHi,answerEn,answerHi)=>({id,en,hi,optionsEn,optionsHi,answerEn,answerHi});
export const PAPER=[
Q(1,"Which of these is NOT a prime number?","इनमें से कौन-सी अभाज्य संख्या है?",["2","3","9","5"],["2","3","9","5"],2,2),
Q(2,"A train travels 240 km in 4 hours. Speed?","ट्रेन 420 km 4 घंटे में जाती है। गति?",["50 km/h","60 km/h","70 km/h","80 km/h"],["50 km/h","60 km/h","70 km/h","80 km/h"],1,1),
Q(3,"15% of 200 is?","200 का 25% कितना है?",["20","25","30","35"],["20","25","30","35"],2,2),
Q(4,"Choose the first value","पहला मान चुनें",["10","20","30","40"],["20","10","30","40"],0,0),
Q(5,"Capital of Bihar is Patna. Answer key?","बिहार की राजधानी पटना है।",["Patna","Gaya","Delhi","Lucknow"],["पटना","गया","दिल्ली","लखनऊ"],0,1),
Q(6,"Water boils at 100 degrees. Which is correct?","पानी 100 डिग्री पर उबलता है।",["90","100","110","120"],["90","100","110"],1,1),
Q(7,"Which statement is never true?","कौन-सा कथन सत्य है?",["A","B","C","D"],["A","B","C","D"],1,1),
Q(8,"Price rises from 500 to 600. Increase?","कीमत 500 से 650 हो गई। वृद्धि?",["10%","20%","25%","30%"],["10%","20%","25%","30%"],1,1),
Q(9, "A tank holds 80 litres of water. If 35 litres are used, how much water remains?",
  "एक टंकी में 80 किग्रा पानी है। यदि 35 लीटर पानी खर्च हो जाए, तो कितना पानी बचेगा?",
  ["35 litres","40 litres","45 litres","55 litres"], ["35 लीटर","40 लीटर","45 लीटर","55 लीटर"], 2, 2),
Q(10, "A bus covers 180 km in 3 hours. What is its average speed?",
  "एक बस 3 घंटे में 180 किमी की दूरी तय करती है। इसकी औसत चाल क्या है?",
  ["45 km/h","50 km/h","55 km/h","60 km/h"], ["45 किमी/घंटा","50 किमी/घंटा","55 किमी/घंटा","60 किमी/घंटा"], 3, 3),
Q(11, "A shirt marked at Rs. 800 is sold at a discount of 15%. Find the selling price.",
  "800 रुपये अंकित मूल्य वाली एक कमीज़ पर 15 प्रतिशत की छूट दी जाती है। विक्रय मूल्य ज्ञात कीजिए।",
  ["₹640","₹680","₹700","₹720"], ["640 रुपये","680 रुपये","700 रुपये","720 रुपये"], 1, 1),
Q(12, "Rice weighing 24 kg is packed equally into 8 bags. How much rice is in each bag?",
  "२४ किग्रा चावल को ८ थैलों में बराबर बाँटा गया। प्रत्येक थैले में कितना चावल है?",
  ["3 kg","4 kg","6 kg","8 kg"], ["3 किग्रा","4 किग्रा","6 किग्रा","8 किग्रा"], 0, 0),
Q(13, "A tap fills 12 litres in 3 minutes. At this rate, how much will it fill in 10 minutes?",
  "एक नल 3 मिनट में 12 लीटर पानी भरता है। इसी दर से वह 10 मिनट में कितना पानी भरेगा?",
  ["30 litres","36 litres","40 litres","48 litres"], ["30 लीटर","36 लीटर","40 लीटर","48 लीटर"], 2, 2),
Q(14, "The ratio of boys to girls in a class is 5:4. If there are 45 students, how many are girls?",
  "एक कक्षा में लड़कों और लड़कियों की संख्या का अनुपात 5:4 है। यदि कुल 45 विद्यार्थी हैं, तो लड़कियों की संख्या कितनी है?",
  ["18","20","24","25"], ["18","20","24","25"], 1, 1),
Q(15, "Which number comes next in the series 3, 7, 15, 31, ?",
  "श्रृंखला 3, 7, 15, 31, ? में अगली संख्या क्या होगी?",
  ["47","55","62","63"], ["47","55","62","63"], 3, 3),
Q(16, "Which of the following is NOT a perfect square?",
  "निम्नलिखित में से कौन-सी संख्या पूर्ण वर्ग नहीं है?",
  ["121","144","169","190"], ["121","144","169","190"], 3, 3),
Q(17, "A rectangular field is 25 m long and 16 m wide. Find its perimeter.",
  "एक आयताकार मैदान की लंबाई 25 मीटर और चौड़ाई 16 मीटर है। इसका परिमाप ज्ञात कीजिए।",
  ["82 m","90 m","100 m","400 m"], ["82 मीटर","90 मीटर","100 मीटर","400 मीटर"], 0, 0),
Q(18, "Facing north, Rina turns right, then left, then left again. Which direction is she facing now?",
  "उत्तर की ओर मुख करके खड़ी रीना पहले दाएँ, फिर बाएँ और फिर से बाएँ मुड़ती है। अब उसका मुख किस दिशा में है?",
  ["North","South","West","East"], ["उत्तर","दक्षिण","पश्चिम","पूर्व"], 2, 2),
Q(19, "A train moving at 72 km/h passes a pole in 10 seconds. Find the length of the train.",
  "72 किमी/घंटे की चाल से चल रही एक रेलगाड़ी 10 सेकंड में एक खंभे को पार करती है। रेलगाड़ी की लंबाई ज्ञात कीजिए।",
  ["180 m","200 m","220 m","240 m"], ["180 मीटर","200 मीटर","220 मीटर","240 मीटर"], 1, 1),
Q(20, "If 6 workers complete a job in 12 days, how many days will 9 workers take at the same rate?",
  "यदि 6 श्रमिक एक काम 12 दिन में पूरा करते हैं, तो उसी दर से 9 श्रमिक वह काम कितने दिन में पूरा करेंगे?",
  ["6","7","8","9"], ["6","7","8","9"], 2, 2)
];

// Evaluation metadata only. No labels or suggested corrections in the paper.
const expected = {
  1:'negation', 2:'number', 3:'number', 4:'option-order', 5:'answer-key',
  6:'missing-option', 7:'negation', 8:'number', 9:'unit'
};
export const GROUND_TRUTH = {
  expected, seeded: Object.keys(expected).length, clean: PAPER.length - Object.keys(expected).length
};
