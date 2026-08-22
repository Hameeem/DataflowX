// Built-in benchmark datasets for 1-click test drive

export const SAMPLE_DATASETS = [
  {
    id: 'historical_trends_3yr',
    name: '3-Year Historical Revenue & Growth Trends (2022-2024)',
    description: '36 months of chronological revenue, active users, orders, and marketing spend for deep historical trend & seasonality analysis.',
    category: 'Historical Trends & Time-Series',
    data: [
      { date: "2022-01-01", year: 2022, month: 1, month_name: "Jan 2022", revenue: 45000, orders: 1200, active_users: 8500, marketing_spend: 12000, cac: 10.00, region: "North America" },
      { date: "2022-02-01", year: 2022, month: 2, month_name: "Feb 2022", revenue: 48500, orders: 1310, active_users: 9100, marketing_spend: 12500, cac: 9.54, region: "North America" },
      { date: "2022-03-01", year: 2022, month: 3, month_name: "Mar 2022", revenue: 52000, orders: 1420, active_users: 9800, marketing_spend: 13000, cac: 9.15, region: "North America" },
      { date: "2022-04-01", year: 2022, month: 4, month_name: "Apr 2022", revenue: 51200, orders: 1390, active_users: 9750, marketing_spend: 12800, cac: 9.20, region: "North America" },
      { date: "2022-05-01", year: 2022, month: 5, month_name: "May 2022", revenue: 56000, orders: 1550, active_users: 10400, marketing_spend: 14000, cac: 9.03, region: "North America" },
      { date: "2022-06-01", year: 2022, month: 6, month_name: "Jun 2022", revenue: 61000, orders: 1680, active_users: 11200, marketing_spend: 15000, cac: 8.92, region: "North America" },
      { date: "2022-07-01", year: 2022, month: 7, month_name: "Jul 2022", revenue: 59500, orders: 1620, active_users: 11000, marketing_spend: 14500, cac: 8.95, region: "North America" },
      { date: "2022-08-01", year: 2022, month: 8, month_name: "Aug 2022", revenue: 64000, orders: 1750, active_users: 11800, marketing_spend: 15500, cac: 8.85, region: "North America" },
      { date: "2022-09-01", year: 2022, month: 9, month_name: "Sep 2022", revenue: 68000, orders: 1890, active_users: 12400, marketing_spend: 16000, cac: 8.46, region: "North America" },
      { date: "2022-10-01", year: 2022, month: 10, month_name: "Oct 2022", revenue: 73000, orders: 2010, active_users: 13100, marketing_spend: 17000, cac: 8.45, region: "North America" },
      { date: "2022-11-01", year: 2022, month: 11, month_name: "Nov 2022", revenue: 89000, orders: 2450, active_users: 15200, marketing_spend: 21000, cac: 8.57, region: "North America" },
      { date: "2022-12-01", year: 2022, month: 12, month_name: "Dec 2022", revenue: 105000, orders: 2900, active_users: 17800, marketing_spend: 25000, cac: 8.62, region: "North America" },

      { date: "2023-01-01", year: 2023, month: 1, month_name: "Jan 2023", revenue: 68000, orders: 1850, active_users: 13500, marketing_spend: 16500, cac: 8.91, region: "North America" },
      { date: "2023-02-01", year: 2023, month: 2, month_name: "Feb 2023", revenue: 72000, orders: 1980, active_users: 14200, marketing_spend: 17000, cac: 8.58, region: "North America" },
      { date: "2023-03-01", year: 2023, month: 3, month_name: "Mar 2023", revenue: 79000, orders: 2150, active_users: 15100, marketing_spend: 18000, cac: 8.37, region: "North America" },
      { date: "2023-04-01", year: 2023, month: 4, month_name: "Apr 2023", revenue: 77500, orders: 2100, active_users: 14900, marketing_spend: 17800, cac: 8.47, region: "North America" },
      { date: "2023-05-01", year: 2023, month: 5, month_name: "May 2023", revenue: 84000, orders: 2300, active_users: 16000, marketing_spend: 19000, cac: 8.26, region: "North America" },
      { date: "2023-06-01", year: 2023, month: 6, month_name: "Jun 2023", revenue: 91000, orders: 2500, active_users: 17200, marketing_spend: 20500, cac: 8.20, region: "North America" },
      { date: "2023-07-01", year: 2023, month: 7, month_name: "Jul 2023", revenue: 88500, orders: 2420, active_users: 16800, marketing_spend: 19800, cac: 8.18, region: "North America" },
      { date: "2023-08-01", year: 2023, month: 8, month_name: "Aug 2023", revenue: 96000, orders: 2650, active_users: 18100, marketing_spend: 21500, cac: 8.11, region: "North America" },
      { date: "2023-09-01", year: 2023, month: 9, month_name: "Sep 2023", revenue: 102000, orders: 2800, active_users: 19000, marketing_spend: 22500, cac: 8.03, region: "North America" },
      { date: "2023-10-01", year: 2023, month: 10, month_name: "Oct 2023", revenue: 110000, orders: 3020, active_users: 20400, marketing_spend: 24000, cac: 7.94, region: "North America" },
      { date: "2023-11-01", year: 2023, month: 11, month_name: "Nov 2023", revenue: 135000, orders: 3700, active_users: 24100, marketing_spend: 29000, cac: 7.83, region: "North America" },
      { date: "2023-12-01", year: 2023, month: 12, month_name: "Dec 2023", revenue: 158000, orders: 4350, active_users: 28200, marketing_spend: 34000, cac: 7.81, region: "North America" },

      { date: "2024-01-01", year: 2024, month: 1, month_name: "Jan 2024", revenue: 105000, orders: 2880, active_users: 20500, marketing_spend: 23500, cac: 8.15, region: "North America" },
      { date: "2024-02-01", year: 2024, month: 2, month_name: "Feb 2024", revenue: 112000, orders: 3050, active_users: 21800, marketing_spend: 24500, cac: 8.03, region: "North America" },
      { date: "2024-03-01", year: 2024, month: 3, month_name: "Mar 2024", revenue: 122000, orders: 3320, active_users: 23500, marketing_spend: 26500, cac: 7.98, region: "North America" },
      { date: "2024-04-01", year: 2024, month: 4, month_name: "Apr 2024", revenue: 119500, orders: 3250, active_users: 23100, marketing_spend: 25800, cac: 7.93, region: "North America" },
      { date: "2024-05-01", year: 2024, month: 5, month_name: "May 2024", revenue: 130000, orders: 3550, active_users: 25000, marketing_spend: 28000, cac: 7.88, region: "North America" },
      { date: "2024-06-01", year: 2024, month: 6, month_name: "Jun 2024", revenue: 142000, orders: 3880, active_users: 27200, marketing_spend: 30000, cac: 7.73, region: "North America" },
      { date: "2024-07-01", year: 2024, month: 7, month_name: "Jul 2024", revenue: 138000, orders: 3750, active_users: 26500, marketing_spend: 29500, cac: 7.86, region: "North America" },
      { date: "2024-08-01", year: 2024, month: 8, month_name: "Aug 2024", revenue: 151000, orders: 4120, active_users: 28900, marketing_spend: 32000, cac: 7.76, region: "North America" },
      { date: "2024-09-01", year: 2024, month: 9, month_name: "Sep 2024", revenue: 160000, orders: 4380, active_users: 30200, marketing_spend: 33500, cac: 7.64, region: "North America" },
      { date: "2024-10-01", year: 2024, month: 10, month_name: "Oct 2024", revenue: 172000, orders: 4700, active_users: 32500, marketing_spend: 36000, cac: 7.65, region: "North America" },
      { date: "2024-11-01", year: 2024, month: 11, month_name: "Nov 2024", revenue: 215000, orders: 5850, active_users: 39100, marketing_spend: 44000, cac: 7.52, region: "North America" },
      { date: "2024-12-01", year: 2024, month: 12, month_name: "Dec 2024", revenue: 248000, orders: 6750, active_users: 45000, marketing_spend: 50000, cac: 7.40, region: "North America" }
    ]
  },
  {
    id: 'ecommerce_orders',
    name: 'E-Commerce Orders & Inventory (Dirty Dataset)',
    description: 'Includes missing values, negative prices, duplicate records, malformed emails, and invalid currencies.',
    category: 'Sales & Inventory',
    data: [
      { order_id: "ORD-1001", customer_id: "CUST-501", customer_name: "Alice Smith", email: "alice@example.com", region: "North America", order_date: "2024-01-15", category: "Electronics", product_name: "Wireless Headphones", unit_price: 149.99, quantity: 2, total_amount: 299.98, payment_status: "COMPLETED", rating: 5, stock_qty: 45 },
      { order_id: "ORD-1002", customer_id: "CUST-502", customer_name: "Bob Jones", email: "bob.j@gmail.com", region: "Europe", order_date: "2024-01-16", category: "Furniture", product_name: "Ergonomic Desk Chair", unit_price: 280.00, quantity: 1, total_amount: 280.00, payment_status: "COMPLETED", rating: 4, stock_qty: 12 },
      { order_id: "ORD-1003", customer_id: "CUST-503", customer_name: "Charlie Brown", email: "invalid_email_at_test", region: "Asia Pacific", order_date: "2024-01-16", category: "Electronics", product_name: "Mechanical Keyboard", unit_price: -89.99, quantity: 1, total_amount: -89.99, payment_status: "PENDING", rating: null, stock_qty: 0 },
      { order_id: "ORD-1004", customer_id: "CUST-501", customer_name: "Alice Smith", email: "alice@example.com", region: "North America", order_date: "2024-01-17", category: "Electronics", product_name: "4K Monitor", unit_price: 450.00, quantity: 2, total_amount: 900.00, payment_status: "COMPLETED", rating: 5, stock_qty: 8 },
      { order_id: "ORD-1005", customer_id: null, customer_name: "Diana Prince", email: "diana@wonder.com", region: "Europe", order_date: "2024-01-18", category: "Apparel", product_name: "Running Shoes", unit_price: 120.00, quantity: -3, total_amount: -360.00, payment_status: "REFUNDED", rating: 2, stock_qty: 100 },
      { order_id: "ORD-1001", customer_id: "CUST-501", customer_name: "Alice Smith", email: "alice@example.com", region: "North America", order_date: "2024-01-15", category: "Electronics", product_name: "Wireless Headphones", unit_price: 149.99, quantity: 2, total_amount: 299.98, payment_status: "COMPLETED", rating: 5, stock_qty: 45 },
      { order_id: "ORD-1007", customer_id: "CUST-505", customer_name: "Evan Wright", email: "evan.w@tech.io", region: "South America", order_date: "2024-01-20", category: "Electronics", product_name: "USB-C Dock", unit_price: 85.50, quantity: 10, total_amount: 855.00, payment_status: "COMPLETED", rating: 4, stock_qty: 30 },
      { order_id: "ORD-1008", customer_id: "CUST-506", customer_name: "Fiona Gallagher", email: "fiona@gallagher.co", region: "Europe", order_date: "2024-01-21", category: "Furniture", product_name: "Standing Desk", unit_price: 650.00, quantity: 1, total_amount: 650.00, payment_status: "FAILED", rating: 1, stock_qty: 5 },
      { order_id: "ORD-1009", customer_id: "CUST-507", customer_name: "George Clark", email: "george@clark.org", region: "Asia Pacific", order_date: "2024-01-22", category: "Apparel", product_name: "Winter Jacket", unit_price: 199.99, quantity: null, total_amount: null, payment_status: "COMPLETED", rating: 3, stock_qty: 18 },
      { order_id: "ORD-1010", customer_id: "CUST-508", customer_name: "Hannah Abbott", email: "hannah@abbott.net", region: "North America", order_date: "2024-01-23", category: "Electronics", product_name: "Smart Watch", unit_price: 299.00, quantity: 1, total_amount: 299.00, payment_status: "COMPLETED", rating: 5, stock_qty: 60 }
    ]
  },
  {
    id: 'customer_churn',
    name: 'Customer Churn Predictive Dataset',
    description: 'Target metric: `churned` (0 or 1). Contains customer tenure, monthly spend, support calls, and contract type for predictive classification.',
    category: 'Predictive ML Benchmark',
    data: [
      { customer_id: "C-101", tenure_months: 12, monthly_charges: 65.5, total_charges: 786.0, support_tickets: 1, contract_type: "Month-to-Month", tech_support: "No", churned: 1 },
      { customer_id: "C-102", tenure_months: 48, monthly_charges: 89.0, total_charges: 4272.0, support_tickets: 0, contract_type: "Two-Year", tech_support: "Yes", churned: 0 },
      { customer_id: "C-103", tenure_months: 3, monthly_charges: 110.2, total_charges: 330.6, support_tickets: 5, contract_type: "Month-to-Month", tech_support: "No", churned: 1 },
      { customer_id: "C-104", tenure_months: 60, monthly_charges: 45.0, total_charges: 2700.0, support_tickets: 0, contract_type: "Two-Year", tech_support: "Yes", churned: 0 },
      { customer_id: "C-105", tenure_months: 8, monthly_charges: 95.0, total_charges: 760.0, support_tickets: 4, contract_type: "Month-to-Month", tech_support: "No", churned: 1 },
      { customer_id: "C-106", tenure_months: 24, monthly_charges: 70.0, total_charges: 1680.0, support_tickets: 2, contract_type: "One-Year", tech_support: "Yes", churned: 0 }
    ]
  }
];
