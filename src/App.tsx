import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Utensils, Users, Search, Loader2, Star, ChefHat, Wallet, Sparkles } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Restaurant {
  name: string;
  category: string;
  description: string;
  signatureMenu: string;
  priceRange: string;
  rating: string;
}

export default function App() {
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [companion, setCompanion] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Restaurant[]>([]);
  const [error, setError] = useState('');

  const categories = ['한식', '중식', '일식', '양식', '아시안', '카페/디저트', '고기/구이', '술집'];
  const companions = ['혼자 밥먹기', '친구와 함께', '연인과 데이트', '가족 외식', '직장인 단체/회식'];

  const handleSearch = async () => {
    if (!location.trim()) {
      setError('어디서 드실 예정인지 입력해주세요! (예: 강남역, 부산 해운대)');
      return;
    }
    setError('');
    setLoading(true);
    setResults([]);

    try {
      const prompt = `
        당신은 한국의 트렌디하고 정확한 전문 맛집 큐레이터입니다.
        다음 조건에 맞는 평점이 높고 실제 사람들이 많이 찾는 리얼 맛집 3곳을 추천해주세요. 
        
        [조건]
        - 장소: ${location}
        - 음식 종류: ${category ? category : '상관없음 (가장 인기있는 곳으로)'}
        - 상황/동행: ${companion ? companion : '상관없음'}

        사용자가 실제로 바로 방문하기 좋은 곳 위주로 선정하고, 아래 JSON 배열 형식으로만 응답을 반환하세요.
        [
          {
            "name": "식당 이름 (실제 존재하는 식당 이름)",
            "category": "음식 종류 (예: 한식, 이탈리안 등)",
            "description": "이 식당을 이 상황에 추천하는 구체적이고 매력적인 이유 (2~3문장)",
            "signatureMenu": "대표 인기 메뉴 1~2개",
            "priceRange": "1인당 예상 가격대 (예: 1~2만원대)",
            "rating": "예상 별점 (예: 4.5)"
          }
        ]
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text) as Restaurant[];
        setResults(parsed);
      } else {
        throw new Error('No response');
      }
    } catch (err) {
      console.error(err);
      setError('앗, 맛집을 찾는 중에 문제가 발생했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#3D3A35] font-sans pb-20">
      {/* Header */}
      <header className="bg-[#FDFBF7] px-6 py-5 sticky top-0 z-10 border-b border-[#E8E2D9]">
        <div className="max-w-2xl mx-auto flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
            <Utensils size={20} strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-serif font-semibold tracking-tight text-[#5A5A40]">
            오늘 뭐 먹지? <span className="text-[#D48166] font-sans text-lg italic ml-2">AI 푸드 큐레이터</span>
          </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 mt-8">
        {/* Search Form */}
        <section className="bg-white p-6 md:p-8 rounded-3xl border border-[#E8E2D9] space-y-8 shadow-sm">
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#5A5A40]">
              <MapPin size={18} className="text-[#D48166]" />
              어디서 드시나요?
            </label>
            <input
              type="text"
              placeholder="예: 성수동, 강남역, 해운대"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-5 py-3.5 bg-[#F5F2ED] border border-[#E8E2D9] rounded-full focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 focus:border-[#5A5A40] transition-all text-[#3D3A35] placeholder-[#A39E93]"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#5A5A40]">
              <ChefHat size={18} className="text-[#D48166]" />
              어떤 종류의 음식이 땡기시나요? <span className="text-[#A39E93] font-normal text-xs">(선택)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(category === cat ? '' : cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    category === cat
                      ? 'bg-[#D48166] text-white border border-[#D48166]'
                      : 'bg-white border border-[#E8E2D9] text-[#7A746B] hover:bg-[#F5F2ED]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#5A5A40]">
              <Users size={18} className="text-[#D48166]" />
              누구와 함께 하시나요? <span className="text-[#A39E93] font-normal text-xs">(선택)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {companions.map((comp) => (
                <button
                  key={comp}
                  onClick={() => setCompanion(companion === comp ? '' : comp)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    companion === comp
                      ? 'bg-[#D48166] text-white border border-[#D48166]'
                      : 'bg-white border border-[#E8E2D9] text-[#7A746B] hover:bg-[#F5F2ED]'
                  }`}
                >
                  {comp}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="text-[#D48166] text-sm font-medium px-2"
            >
              * {error}
            </motion.p>
          )}

          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 bg-[#5A5A40] hover:bg-[#4A453E] disabled:bg-[#A39E93] text-white rounded-full font-bold text-lg transition-colors shadow-sm active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                숨은 맛집 찾는 중...
              </>
            ) : (
              <>
                <Search size={22} />
                내 취향저격 맛집 찾기
              </>
            )}
          </button>
        </section>

        {/* Results */}
        <AnimatePresence>
          {results.length > 0 && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 space-y-6"
            >
              <div className="flex items-center gap-2 px-2">
                <Sparkles size={20} className="text-[#D48166]" />
                <h2 className="text-2xl font-serif italic text-[#4A453E] mb-1">
                  <span className="text-[#D48166] not-italic font-sans font-bold">{location}</span>의 추천 맛집 베스트 3
                </h2>
              </div>
              
              <div className="grid gap-5">
                {results.map((restaurant, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="group bg-white rounded-3xl p-6 border border-[#E8E2D9] hover:border-[#D48166] transition-colors relative overflow-hidden shadow-sm"
                  >
                    <div className="absolute top-0 right-0 bg-[#F5F2ED] text-[#D48166] font-bold px-4 py-2 rounded-bl-3xl border-l border-b border-[#E8E2D9] text-sm flex items-center gap-1 group-hover:bg-[#D48166] group-hover:text-white transition-colors">
                      <Star size={14} className="fill-current" />
                      {restaurant.rating}
                    </div>

                    <div className="mb-4 pr-16">
                      <span className="inline-block px-3 py-1 bg-[#F5F2ED] text-[#7A746B] text-xs font-semibold rounded-full mb-3">
                        {restaurant.category}
                      </span>
                      <h3 className="font-serif text-2xl text-[#3D3A35] mb-2 leading-tight">
                        {restaurant.name}
                      </h3>
                      <p className="text-[#8C867A] text-sm leading-relaxed">
                        {restaurant.description}
                      </p>
                    </div>

                    <div className="space-y-3 mt-6 p-5 bg-[#FDFBF7] border border-[#E8E2D9] rounded-2xl">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-white rounded-full border border-[#E8E2D9] text-[#7A746B] shrink-0">
                          <ChefHat size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#A39E93] mb-0.5 uppercase tracking-wider">대표 메뉴</p>
                          <p className="text-sm font-semibold text-[#5A5A40]">{restaurant.signatureMenu}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-white rounded-full border border-[#E8E2D9] text-[#7A746B] shrink-0">
                          <Wallet size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#A39E93] mb-0.5 uppercase tracking-wider">예상 가격대</p>
                          <p className="text-sm font-semibold text-[#5A5A40]">{restaurant.priceRange}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
