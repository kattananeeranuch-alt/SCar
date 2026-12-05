export type JobItem = {
  id: string;
  name: string;
  cost: number;
  price: number;
  note: string | null;
  sort: number;
};

export type Job = {
  id: string;
  job_date: string;
  brand: string;
  plate: string;
  plate_key: string;
  province: string | null;
  customer_name: string | null;
  phone: string | null;
  note: string | null;
  created_at: string;
};

export type JobWithItems = Job & { job_items: JobItem[] };

export type Expense = {
  id: string;
  expense_date: string;
  category: string;
  amount: number;
  note: string | null;
};
