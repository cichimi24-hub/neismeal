
import React from 'react';
import { MealInfo } from '../types';

interface MealCardProps {
  meal: MealInfo;
}

const MealCard: React.FC<MealCardProps> = ({ meal }) => {
  const formatDate = (dateStr: string) => {
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return `${year}년 ${month}월 ${day}일`;
  };

  // Clean the menu text (remove numbers in parentheses)
  const cleanMenu = (htmlStr: string) => {
    return htmlStr
      .split('<br/>')
      .map(item => item.replace(/\([0-9.]+\)/g, '').trim())
      .filter(item => item !== "");
  };

  const menuItems = cleanMenu(meal.DDISH_NM);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-slate-800">{formatDate(meal.MLSV_YMD)}</h3>
          <span className="inline-block mt-1 px-3 py-0.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold">
            {meal.MMEAL_SC_NM}
          </span>
        </div>
        <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg text-sm font-bold">
          {meal.CAL_INFO}
        </div>
      </div>
      
      <div className="mt-2">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">오늘의 메뉴</p>
        <ul className="space-y-1.5">
          {menuItems.map((item, idx) => (
            <li key={idx} className="text-slate-700 font-medium">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MealCard;
