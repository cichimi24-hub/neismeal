
import React, { useState, useEffect } from 'react';
import { Search, MapPin, School, Calendar, Info, Loader2 } from 'lucide-react';
import { EDUCATION_OFFICES } from './constants';
import { MealInfo, SchoolInfo, SearchParams } from './types';
import { fetchSchoolInfo, fetchMealInfo } from './services/neisService';
import MealCard from './components/MealCard';

const App: React.FC = () => {
  const [params, setParams] = useState<SearchParams>({
    officeCode: '', // 초기값을 공백으로 설정
    schoolName: '', // 학교명은 공백으로 설정
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [meals, setMeals] = useState<MealInfo[]>([]);
  const [currentSchool, setCurrentSchool] = useState<SchoolInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!params.officeCode) {
      alert('교육청을 선택해주세요.');
      return;
    }
    
    if (!params.schoolName.trim()) {
      alert('학교명을 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setMeals([]);

    try {
      const school = await fetchSchoolInfo(params.officeCode, params.schoolName);
      if (!school) {
        setError('학교를 찾을 수 없습니다. 교육청과 학교명을 다시 확인해주세요.');
        setCurrentSchool(null);
        setIsLoading(false);
        return;
      }

      setCurrentSchool(school);
      const mealData = await fetchMealInfo(school.ATPT_OFCDC_SC_CODE, school.SD_SCHUL_CODE, params.startDate, params.endDate);
      
      if (mealData.length === 0) {
        setError('해당 기간에 조회된 급식 정보가 없습니다.');
      } else {
        setMeals(mealData);
      }
    } catch (err) {
      setError('정보를 가져오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Section */}
      <header className="bg-indigo-600 text-white pt-12 pb-24 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <School className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">학교 급식 정보 조회</h1>
          </div>
          <p className="text-indigo-100 text-lg">전국의 학교 식단을 날짜별로 간편하게 확인해보세요.</p>
        </div>
      </header>

      {/* Floating Search Section */}
      <main className="max-w-6xl mx-auto px-6 -mt-16">
        <form 
          onSubmit={handleSearch}
          className="bg-white rounded-3xl shadow-xl shadow-indigo-100 p-8 border border-slate-100"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500 ml-1">교육청 선택</label>
              <div className="relative">
                <select
                  value={params.officeCode}
                  onChange={(e) => setParams({ ...params, officeCode: e.target.value })}
                  className="w-full h-12 pl-4 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all appearance-none text-slate-700 font-medium"
                >
                  <option value="" disabled>교육청을 선택하세요</option>
                  {EDUCATION_OFFICES.map((office) => (
                    <option key={office.code} value={office.code}>{office.name}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500 ml-1">학교명 입력</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="예: 양정중학교"
                  value={params.schoolName}
                  onChange={(e) => setParams({ ...params, schoolName: e.target.value })}
                  className="w-full h-12 pl-4 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-700 font-medium placeholder:text-slate-300"
                />
              </div>
            </div>

            <div className="md:col-span-1 space-y-2">
              <label className="text-sm font-semibold text-slate-500 ml-1">조회 기간</label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={params.startDate}
                  onChange={(e) => setParams({ ...params, startDate: e.target.value })}
                  className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-700 font-medium"
                />
                <span className="text-slate-400 font-bold">~</span>
                <input
                  type="date"
                  value={params.endDate}
                  onChange={(e) => setParams({ ...params, endDate: e.target.value })}
                  className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-700 font-medium"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span>급식 조회하기</span>
              </button>
            </div>
          </div>
        </form>

        {/* Selected School Banner */}
        {currentSchool && (
          <div className="mt-8 flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 px-6 py-4 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-500">
            <MapPin className="w-5 h-5" />
            <span className="font-semibold">현재 선택된 학교: <span className="underline underline-offset-4 decoration-indigo-300">{currentSchool.SCHUL_NM}</span></span>
          </div>
        )}

        {/* Results Area */}
        <div className="mt-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
              <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
              <p className="font-medium">급식 정보를 불러오는 중입니다...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <div className="p-4 bg-slate-100 rounded-full">
                <Info className="w-10 h-10" />
              </div>
              <p className="text-lg font-semibold">{error}</p>
            </div>
          ) : meals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {meals.map((meal, index) => (
                <MealCard key={`${meal.MLSV_YMD}-${index}`} meal={meal} />
              ))}
            </div>
          ) : !currentSchool && (
            <div className="flex flex-col items-center justify-center py-24 text-slate-300 gap-4 border-2 border-dashed border-slate-200 rounded-3xl">
              <div className="p-6 bg-slate-50 rounded-full">
                <Calendar className="w-16 h-16" />
              </div>
              <p className="text-xl font-medium">검색 결과가 여기에 표시됩니다.</p>
            </div>
          )}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="mt-auto pt-20 pb-10 text-center text-slate-400 text-sm">
        <p>© 2024 School Meal Tracker. Data provided by NEIS Open API.</p>
      </footer>
    </div>
  );
};

export default App;
