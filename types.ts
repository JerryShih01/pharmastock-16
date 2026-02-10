export interface DrugData {
  id: string;
  hospitalCode: string;
  drugName: string;
  firstDayArea: string;
  udArea: string;
  stockArea: string;
}

export interface ExcelColumnMapping {
  hospitalCode: string[];
  drugName: string[];
  firstDayArea: string[];
  udArea: string[];
  stockArea: string[];
}

export const DEFAULT_COLUMN_MAPPING: ExcelColumnMapping = {
  hospitalCode: ['院內碼', 'code', 'id', '料號', 'drug_code', 'hospital_code'],
  drugName: ['藥品名稱', 'name', 'drug_name', '品名', '商品名', '中文名', '英文名'],
  firstDayArea: ['首日', '首日區', 'first_day', 'daily', 'fd'],
  udArea: ['ud', 'ud區', 'unit_dose', 'single_dose'],
  stockArea: ['庫存', '庫存區', 'stock', 'store', 'inventory'],
};