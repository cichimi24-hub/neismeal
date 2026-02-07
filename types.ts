
export interface EducationOffice {
  code: string;
  name: string;
}

export interface SchoolInfo {
  ATPT_OFCDC_SC_CODE: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
}

export interface MealInfo {
  MLSV_YMD: string;
  MMEAL_SC_NM: string;
  CAL_INFO: string;
  DDISH_NM: string;
  ORPLC_INFO: string;
}

export interface SearchParams {
  officeCode: string;
  schoolName: string;
  startDate: string;
  endDate: string;
}
