
import { FlashcardSet } from "../types";

export const initialSets: FlashcardSet[] = [
  {
    id: "chapter-7-verbs",
    title: "Chapter 7: Verbs (ကြိယာများ)",
    category: "Verbs",
    createdAt: Date.now(),
    cards: [
      { id: "c7-1", thai: "กิน", myanmar: "စားသည်", pronunciation: "Gin" },
      { id: "c7-2", thai: "อิ่ม", myanmar: "ဝသည်", pronunciation: "Im" },
      { id: "c7-3", thai: "นอน", myanmar: "အိပ်သည်", pronunciation: "Non" },
      { id: "c7-4", thai: "ผอม", myanmar: "ပိန်သည်", pronunciation: "Phom" },
      { id: "c7-5", thai: "สอน", myanmar: "သင်ကြားသည်", pronunciation: "Sorn" },
      { id: "c7-6", thai: "ดื่ม", myanmar: "သောက်သည်", pronunciation: "Deum" },
      { id: "c7-7", thai: "ตื่น", myanmar: "နိုးသည်", pronunciation: "Teun" },
      { id: "c7-8", thai: "อ่าน", myanmar: "ဖတ်သည်", pronunciation: "Arn" },
      { id: "c7-9", thai: "เรียน", myanmar: "လေ့လာသည်", pronunciation: "Rian" },
      { id: "c7-10", thai: "เขียน", myanmar: "ရေးသည်", pronunciation: "Khian" },
      { id: "c7-11", thai: "ฟัง", myanmar: "နားထောင်သည်", pronunciation: "Fang" },
      { id: "c7-12", thai: "นั่ง", myanmar: "ထိုင်သည်", pronunciation: "Nang" },
      { id: "c7-13", thai: "เดิน", myanmar: "လမ်းလျှောက်သည်", pronunciation: "Doen" },
      { id: "c7-14", thai: "วิ่ง", myanmar: "ပြေးသည်", pronunciation: "Wing" },
      { id: "c7-15", thai: "หิว", myanmar: "ဗိုက်ဆာသည်", pronunciation: "Hiu" },
      { id: "c7-16", thai: "เล่น", myanmar: "ကစားသည်", pronunciation: "Len" },
      { id: "c7-17", thai: "ว่าง", myanmar: "အား/လပ်လပ်သည်", pronunciation: "Wang" },
      { id: "c7-18", thai: "ยืน", myanmar: "မတ်တပ်ရပ်သည်", pronunciation: "Yeun" },
      { id: "c7-19", thai: "ยืม", myanmar: "ချေးငှားသည်", pronunciation: "Yeum" },
      { id: "c7-20", thai: "ยิ้ม", myanmar: "ပြုံးသည်", pronunciation: "Yim" }
    ]
  },
  {
    id: "chapter-8-nouns",
    title: "Chapter 8: Nouns (နာမ်များ)",
    category: "Nouns",
    createdAt: Date.now() - 500,
    cards: [
      { id: "c8-1", thai: "บ้าน", myanmar: "အိမ်", pronunciation: "Ban" },
      { id: "c8-2", thai: "โรงเรียน", myanmar: "ကျောင်း", pronunciation: "Rong-rian" },
      { id: "c8-3", thai: "น้ำ", myanmar: "ရေ", pronunciation: "Nam" },
      { id: "c8-4", thai: "ข้าว", myanmar: "ထမင်း", pronunciation: "Khao" },
      { id: "c8-5", thai: "หนังสือ", myanmar: "စာအုပ်", pronunciation: "Nang-sue" },
      { id: "c8-6", thai: "รถ", myanmar: "ကား", pronunciation: "Rot" },
      { id: "c8-7", thai: "เงิน", myanmar: "ပိုက်ဆံ", pronunciation: "Ngoen" },
      { id: "c8-8", thai: "เพื่อน", myanmar: "သူငယ်ချင်း", pronunciation: "Puean" }
    ]
  },
  {
    id: "chapter-9-phrases",
    title: "Chapter 9: Sentences (ဝါကျများ)",
    category: "Phrases",
    createdAt: Date.now() - 1000,
    cards: [
      { id: "c9-1", thai: "ฉันรักคุณ", myanmar: "ကျွန်တော်/ကျွန်မ ရှင့်ကိုချစ်တယ်", pronunciation: "Chan rak khun" },
      { id: "c9-2", thai: "ไปไหน", myanmar: "ဘယ်သွားမလဲ", pronunciation: "Pai nai" },
      { id: "c9-3", thai: "กินข้าวหรือยัง", myanmar: "ထမင်းစားပြီးပြီလား", pronunciation: "Gin khao rue yang" },
      { id: "c9-4", thai: "ราคาเท่าไหร่", myanmar: "ဈေးဘယ်လောက်လဲ", pronunciation: "Ra-kha thao-rai" },
      { id: "c9-5", thai: "ขอโทษครับ/ค่ะ", myanmar: "တောင်းပန်ပါတယ်", pronunciation: "Kho thot krap/ka" }
    ]
  }
];
