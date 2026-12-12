export const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DF = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// each day: breakfast | snacks | lunch South ; North | dinner South ; North ; dessert  (items split by /)
export const M = [
  ["Stuffed mix prantha, packed curd/Cold sandwich, ketchup/Mysore bonda, tomato chutney/White bread, jam", "Bread roll, ketchup", "Kara kuzhambu, cabbage poriyal, puliyodharai;Pindi chhole, aloo pyaz masaledar, plain rice, boondi raita, roti & bhatura, pickled salad", "Mysore sambhar, seasonal veg, plain rice;Moong chhilka dal, matar nutri, bhuna onion pulao, roti, fryums", "Gulab jamun"],
  ["Aloo prantha, pickle/Veg stuffed toast, ketchup/Idli with sambhar, coconut chutney/Milk dalia/Brown bread, jam", "Vada pav, ketchup", "Mudha pappu, tomato meal maker, plain rice;Dal milijuli, seasonal veg, veg pulao, plain curd, roti", "Majjiga pulusu, donda kaya fry, soya biryani;Yellow dal fry, palak/kadai paneer, plain rice, roti & missi roti, green salad", "Semiya kheer"],
  ["Poori, aloo curry, black chana masala/Tomato bath, peanut chutney/White bread, jam", "Bombay sandwich, ketchup", "Vankaya curry, mor kuzhambu, lemon rice;Rajma, mix veg, plain rice, fruit raita, roti", "Beerakaya pappu, vada curry, plain rice;Sabut masoor dal, mushroom matar/methi malai matar, veg dum biryani, roti, green salad", "Besan burfi"],
  ["Kulcha (toasted), chana/matar gravy/Vermicelli upma, ketchup/Mix veg utthapam, coconut chutney/Vegetable dalia/Brown bread, jam", "Hakka noodles, ketchup", "Tomato pappu, veg 65/mirchi bajji, bisi belle bath;Yellow dal fry, seasonal veg, jeera onion pulao, lauki mint raita, roti", "Tamarind rasam, potato peas poriyal, plain rice;Maah ki dal, aloo baingan chokha, jeera rice, roti/litti, fryums", "Rasgulla"],
  ["Plain prantha, aloo bhujia/Veg macaroni, ketchup/Minapa punugulu, tomato chutney/White bread, jam", "Bread pakoda, ketchup", "Pachi pulusu, majjiga pulusu;Punjabi kadhi pakoda, aloo matar gravy, plain rice, roti, seasonal veg", "Kandhi pappu, plain rice;Dal palak, paneer do pyaza, matar pulao, roti, green salad", "Moong dal halwa / ice cream"],
  ["Stuffed mooli/onion prantha, packed curd/Aloo bonda, ketchup/Veg rawa upma, tomato gojju/Mix dal sprouts/Brown bread, jam", "Samosa, ketchup", "Sambhar, plain rice;Black chana, mix veg kofta, veg pulao, mix-veg raita, roti", "Meal maker curry, tomato rasam, tomato rice;Arhar dal, mix veg, plain rice, roti & ajwain roti, fryums", "Balushahi"],
  ["Soya paneer prantha, pickle/Indori poha, ketchup/Medu vada, sambhar, peanut chutney/White bread, jam", "Veg coleslaw sandwich, green chutney", "Senaga pappu, bagara baingan, paruppu urundai kulambu, khuska;Matar paneer/matar mushroom, seasonal veg, plain rice, roti, dahi bhalla, green salad", "Vengaya sambhar, artikai vepudu, soya & matar dum biryani;Rajma, aloo shimla mirch, plain rice, roti, green salad", "Kheer"],
  ["Stuffed mix prantha, pickle/Mangalore bajji, coriander coconut chutney/Hot pongal, veg sambhar/Brown bread, jam", "Veg bajji, green chutney", "Garlic pepper rasam, gutti vankaya, tomato rice;Pindi chhole, khatta meetha petha, jeera rice, plain curd, roti & bhatura, pickled onion", "Thakkali sambhar, seasonal veg, plain rice;Hari moong dal, nutri chilly, veg pulao, roti, fryums", "Suji halwa"],
  ["Stuffed aloo/mooli methi prantha, packed curd/Vermicelli upma, ketchup/Minapa punugulu, tomato chutney/Moong sprouts/White bread, jam", "Bhel poori, imly chutney", "Chamagadda pulusu, vegetable sagu, curd rice;Dal makhni, seasonal veg, plain rice, cucumber/ghiya raita, roti", "Tomato pappu, aloo gadda vepudu, chitranna rice;Yellow moong dal, seasonal veg, plain rice, roti, green salad", "Coconut laddu"],
  ["Plain prantha, hing jeera aloo/Sweet dalia/Masala veg idli, coconut chutney/Brown bread, jam", "Pav bhaji", "Drumstick sambhar, potato 65, coconut rice;Lobia dal, mix veg, plain rice, mix-veg raita, roti", "Beerakaya pappu, vegetable kurma, Hyderabadi biryani;Maah chana dal, paneer butter masala, plain rice, roti & spinach roti, fryums", "Gulab jamun"],
  ["Poori, aloo chana curry/Cold sandwich, pickled onion/Veg rawa upma, tomato chutney/Soyaseed sprouts/White bread, jam", "Kachouri, aloo sabji", "Tamarind rasam, mushroom Chettinad curry, pudina rice;Sabut masoor dal, seasonal veg, plain rice, boondi raita, roti", "Pasi paruppu sambar, donda kaya fry, puliyodharai;Rajma rasila, aloo matar dry, veg pulao, roti, green salad", "Besan barfi"],
  ["Missa prantha, pickle/Veg macaroni, ketchup/Idli with sambhar, coconut chutney/Brown bread, jam", "Dabeli, imly chutney", "Pappu charu, soya biryani;Punjabi kadhi pakoda, dum aloo, plain rice, roti, seasonal veg", "Senaga pappu, plain rice;White chana, manchurian, fried rice/noodles, roti, green salad", "Boondi laddu"],
  ["Plain prantha, soya paneer bhurji/Aloo bonda, coconut chutney/Vermicelli upma, ketchup/White bread, jam", "Hakka noodles", "Mysore sambhar, plain rice;Dal palak, soya chaap masala, jeera rice, plain curd, roti", "Avial, meal maker curry, plain rice;Dal makhni, seasonal veg, vegetable khichdi, roti & ajwain roti, green salad", "Gajar ka halwa / ice cream"],
  ["Stuffed gobhi/onion prantha, packed curd/Indori poha, ketchup/Medu vada, sambhar, peanut chutney/Mix dal sprouts/Brown bread, jam", "Not clear in the PDF", "Veg 65/cabbage 65, cabbage pappu, Andhra veg biryani;Rajma, kadai paneer, plain rice, roti", "Kerala urulai roast, pepper rasam, bisi belle bath;Panchratani dal, mix veg, plain rice, roti, fryums", "Fruit custard"]
];

export const T = {
  w: ["7:30–9:30 am", "11:30 am–3:00 pm", "5:00–6:30 pm", "7:30–9:30 pm"],
  h: ["8:00–10:00 am", "12:30–3:00 pm", "5:00–6:30 pm", "7:30–9:30 pm"]
};

export const R = [[450, 570], [690, 900], [1020, 1110], [1170, 1290]];
export const hol = [[480, 600], [750, 900], [1020, 1110], [1170, 1290]];
export const A = new Date(2026, 10, 8);
export const DAY_MS = 864e5;

export function idx(d) {
  return (((Math.round((d - A) / DAY_MS)) % 14) + 14) % 14;
}
