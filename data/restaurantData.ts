
import { Source } from "../types";

export interface RestaurantItem {
  category: string;
  name: string;
  restaurant: string;
  calories: number;
  price: number;
  description: string;
  ingredients: string[];
  source?: Source;
}

export const HK_RESTAURANT_DB: RestaurantItem[] = [
  // --- 連鎖店 / Chains ---
  {
    category: "Noodles",
    name: "清湯雞肉米線 (走腐皮)",
    restaurant: "譚仔雲南米線 (TamJai)",
    calories: 450,
    price: 45,
    description: "清湯底熱量較低，雞肉提供優質蛋白質。",
    ingredients: ["米線", "雞肉", "芽菜", "韭菜"],
    source: { title: "譚仔雲南米線 Menu", uri: "https://www.tamjai-samgor.com" }
  },
  {
    category: "Noodles",
    name: "番茄湯牛肉米線",
    restaurant: "譚仔三哥 (TamJai SamGor)",
    calories: 550,
    price: 48,
    description: "番茄湯底含茄紅素，牛肉補鐵。",
    ingredients: ["米線", "牛肉", "番茄湯"],
    source: { title: "譚仔三哥 Menu", uri: "https://www.tjsamgor.com" }
  },
  {
    category: "Fast Food",
    name: "切雞飯 (走汁/去皮)",
    restaurant: "大家樂 (Café de Coral)",
    calories: 500,
    price: 55,
    description: "經典燒味，去皮走汁可大幅減少脂肪攝取。",
    ingredients: ["白飯", "切雞", "青菜"],
    source: { title: "大家樂 Menu", uri: "https://www.cafedecoralfastfood.com" }
  },
  {
    category: "Fast Food",
    name: "焗素豬扒飯",
    restaurant: "大快活 (Fairwood)",
    calories: 650,
    price: 58,
    description: "素食選擇，較傳統焗豬扒飯少油。",
    ingredients: ["炒飯底", "素豬扒", "茄汁", "芝士"],
    source: { title: "大快活 Menu", uri: "https://www.fairwood.com.hk" }
  },
  {
    category: "Japanese",
    name: "三文魚壽司 (4件) + 茶碗蒸",
    restaurant: "壽司郎 (Sushiro)",
    calories: 400,
    price: 60,
    description: "富含奧米加3脂肪酸，茶碗蒸低卡高蛋白。",
    ingredients: ["壽司飯", "三文魚", "雞蛋", "冬菇"],
    source: { title: "Sushiro HK", uri: "https://www.sushiro.hk" }
  },
  {
    category: "Japanese",
    name: "牛肉飯 (中/野菜)",
    restaurant: "吉野家 (Yoshinoya)",
    calories: 600,
    price: 45,
    description: "選擇野菜牛肉飯可增加纖維攝取。",
    ingredients: ["白飯", "肥牛", "西蘭花/椰菜花"],
    source: { title: "Yoshinoya HK", uri: "https://www.yoshinoya.com.hk" }
  },
  {
    category: "Western",
    name: "香草雞胸沙律",
    restaurant: "Subway",
    calories: 300,
    price: 48,
    description: "極低卡高蛋白選擇，建議搭配黑醋汁。",
    ingredients: ["雞胸肉", "生菜", "番茄", "青瓜"],
    source: { title: "Subway HK", uri: "https://www.subway.com.hk" }
  },
  {
    category: "Western",
    name: "麥香雞 (走醬) + 粟米杯",
    restaurant: "麥當勞 (McDonald's)",
    calories: 450,
    price: 35,
    description: "走醬後熱量大減，配粟米代替薯條更健康。",
    ingredients: ["麵包", "炸雞扒", "生菜", "粟米"],
    source: { title: "McDonald's HK", uri: "https://mcdonalds.com.hk" }
  },
  {
    category: "Congee",
    name: "皮蛋瘦肉粥 + 油菜 (走蠔油)",
    restaurant: "海皇粥店 (Ocean Empire)",
    calories: 350,
    price: 50,
    description: "暖胃低脂之選，瘦肉提供蛋白質。",
    ingredients: ["粥", "皮蛋", "瘦肉", "菜心"],
    source: { title: "海皇粥店", uri: "https://www.oceanempire.com.hk" }
  },
  
  // --- 常見茶餐廳菜式 (Generic) ---
  {
    category: "Cha Chaan Teng",
    name: "雪菜肉絲米粉 + 煎蛋",
    restaurant: "一般茶餐廳 (Cha Chaan Teng)",
    calories: 400,
    price: 45,
    description: "茶餐廳常餐較健康的選擇，米粉非油炸。",
    ingredients: ["米粉", "雪菜", "肉絲", "雞蛋"],
    source: { title: "OpenRice - 茶餐廳", uri: "https://www.openrice.com" }
  },
  {
    category: "Cha Chaan Teng",
    name: "鮮茄牛肉飯 (少飯/走汁)",
    restaurant: "一般茶餐廳 (Cha Chaan Teng)",
    calories: 550,
    price: 55,
    description: "番茄含有豐富維他命C，牛肉補血。",
    ingredients: ["白飯", "牛肉", "番茄", "洋蔥"],
    source: { title: "OpenRice - 茶餐廳", uri: "https://www.openrice.com" }
  },
  {
    category: "Thai",
    name: "泰式海南雞飯 (去皮/走油飯)",
    restaurant: "一般泰國餐廳",
    calories: 550,
    price: 65,
    description: "海南雞肉質嫩滑，去皮後脂肪量適中。",
    ingredients: ["雞肉", "黃薑飯", "青瓜"],
    source: { title: "OpenRice - 泰國菜", uri: "https://www.openrice.com" }
  }
];
