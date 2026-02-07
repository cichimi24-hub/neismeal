
import { NEIS_API_KEY, NEIS_BASE_URL } from '../constants';
import { SchoolInfo, MealInfo } from '../types';

export const fetchSchoolInfo = async (officeCode: string, schoolName: string): Promise<SchoolInfo | null> => {
  const url = `${NEIS_BASE_URL}/schoolInfo?KEY=${NEIS_API_KEY}&Type=json&ATPT_OFCDC_SC_CODE=${officeCode}&SCHUL_NM=${encodeURIComponent(schoolName)}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.schoolInfo) {
      const info = data.schoolInfo[1].row[0];
      return {
        ATPT_OFCDC_SC_CODE: info.ATPT_OFCDC_SC_CODE,
        SD_SCHUL_CODE: info.SD_SCHUL_CODE,
        SCHUL_NM: info.SCHUL_NM,
      };
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch school info:", error);
    return null;
  }
};

export const fetchMealInfo = async (
  officeCode: string, 
  schoolCode: string, 
  startDate: string, 
  endDate: string
): Promise<MealInfo[]> => {
  // Convert YYYY-MM-DD to YYYYMMDD
  const formatYMD = (dateStr: string) => dateStr.replace(/-/g, '');
  
  const fromYmd = formatYMD(startDate);
  const toYmd = formatYMD(endDate);
  
  const url = `${NEIS_BASE_URL}/mealServiceDietInfo?KEY=${NEIS_API_KEY}&Type=json&ATPT_OFCDC_SC_CODE=${officeCode}&SD_SCHUL_CODE=${schoolCode}&MLSV_FROM_YMD=${fromYmd}&MLSV_TO_YMD=${toYmd}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.mealServiceDietInfo) {
      return data.mealServiceDietInfo[1].row.map((item: any) => ({
        MLSV_YMD: item.MLSV_YMD,
        MMEAL_SC_NM: item.MMEAL_SC_NM,
        CAL_INFO: item.CAL_INFO,
        DDISH_NM: item.DDISH_NM,
        ORPLC_INFO: item.ORPLC_INFO,
      }));
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch meal info:", error);
    return [];
  }
};
