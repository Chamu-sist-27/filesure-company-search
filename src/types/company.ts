export interface Company {
  companyNumber: string;
  name: string;
  oldName: string | null;
  state: string;
  incorporated: string;
  status: string;
  paidUpCapitalInr: number;
}

export interface CsvParseResult {
  companies: Company[];
  warnings: string[];
}
