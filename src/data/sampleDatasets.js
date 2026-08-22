// Built-in benchmark datasets for 1-click test drive

export const SAMPLE_DATASETS = [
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
      { order_id: "ORD-1001", customer_id: "CUST-501", customer_name: "Alice Smith", email: "alice@example.com", region: "North America", order_date: "2024-01-15", category: "Electronics", product_name: "Wireless Headphones", unit_price: 149.99, quantity: 2, total_amount: 299.98, payment_status: "COMPLETED", rating: 5, stock_qty: 45 }, // Duplicate
      { order_id: "ORD-1007", customer_id: "CUST-505", customer_name: "Evan Wright", email: "evan.w@tech.io", region: "South America", order_date: "2024-01-20", category: "Electronics", product_name: "USB-C Dock", unit_price: 85.50, quantity: 10, total_amount: 855.00, payment_status: "COMPLETED", rating: 4, stock_qty: 30 },
      { order_id: "ORD-1008", customer_id: "CUST-506", customer_name: "Fiona Gallagher", email: "fiona@gallagher.co", region: "Europe", order_date: "2024-01-21", category: "Furniture", product_name: "Standing Desk", unit_price: 650.00, quantity: 1, total_amount: 650.00, payment_status: "FAILED", rating: 1, stock_qty: 5 },
      { order_id: "ORD-1009", customer_id: "CUST-507", customer_name: "George Clark", email: "george@clark.org", region: "Asia Pacific", order_date: "2024-01-22", category: "Apparel", product_name: "Winter Jacket", unit_price: 199.99, quantity: null, total_amount: null, payment_status: "COMPLETED", rating: 3, stock_qty: 18 },
      { order_id: "ORD-1010", customer_id: "CUST-508", customer_name: "Hannah Abbott", email: "hannah@abbott.net", region: "North America", order_date: "2024-01-23", category: "Electronics", product_name: "Smart Watch", unit_price: 299.00, quantity: 1, total_amount: 299.00, payment_status: "COMPLETED", rating: 5, stock_qty: 60 },
      { order_id: "ORD-1011", customer_id: "CUST-509", customer_name: "Ian Malcolm", email: "ian@dino.org", region: "North America", order_date: "2024-01-24", category: "Books", product_name: "Chaos Theory Guide", unit_price: 45.00, quantity: 4, total_amount: 180.00, payment_status: "COMPLETED", rating: 5, stock_qty: 200 },
      { order_id: "ORD-1012", customer_id: "CUST-510", customer_name: "Julia Roberts", email: "julia@cinema.com", region: "Europe", order_date: "2024-01-25", category: "Apparel", product_name: "Designer Sunglasses", unit_price: 220.00, quantity: 1, total_amount: 220.00, payment_status: "COMPLETED", rating: 4, stock_qty: 15 },
      { order_id: "ORD-1013", customer_id: "CUST-511", customer_name: "Kevin Bacon", email: "kevin@sixdegrees.com", region: "North America", order_date: "2024-01-26", category: "Electronics", product_name: "Bluetooth Speaker", unit_price: 99.00, quantity: 3, total_amount: 297.00, payment_status: "COMPLETED", rating: 4, stock_qty: 85 },
      { order_id: "ORD-1014", customer_id: "CUST-512", customer_name: "Laura Croft", email: "tomb@raider.io", region: "Europe", order_date: "2024-01-27", category: "Sports", product_name: "Climbing Harness", unit_price: 135.00, quantity: 2, total_amount: 270.00, payment_status: "COMPLETED", rating: 5, stock_qty: 25 },
      { order_id: "ORD-1015", customer_id: "CUST-513", customer_name: "Michael Scott", email: "m.scott@dundermifflin.com", region: "North America", order_date: "2024-01-28", category: "Office", product_name: "Paper Ream 500s", unit_price: 32.00, quantity: 50, total_amount: 1600.00, payment_status: "COMPLETED", rating: 5, stock_qty: 500 }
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
      { customer_id: "C-106", tenure_months: 24, monthly_charges: 70.0, total_charges: 1680.0, support_tickets: 2, contract_type: "One-Year", tech_support: "Yes", churned: 0 },
      { customer_id: "C-107", tenure_months: 1, monthly_charges: 85.0, total_charges: 85.0, support_tickets: 6, contract_type: "Month-to-Month", tech_support: "No", churned: 1 },
      { customer_id: "C-108", tenure_months: 36, monthly_charges: 55.0, total_charges: 1980.0, support_tickets: 1, contract_type: "One-Year", tech_support: "Yes", churned: 0 },
      { customer_id: "C-109", tenure_months: 72, monthly_charges: 115.0, total_charges: 8280.0, support_tickets: 0, contract_type: "Two-Year", tech_support: "Yes", churned: 0 },
      { customer_id: "C-110", tenure_months: 5, monthly_charges: 99.0, total_charges: 495.0, support_tickets: 3, contract_type: "Month-to-Month", tech_support: "No", churned: 1 },
      { customer_id: "C-111", tenure_months: 18, monthly_charges: 62.0, total_charges: 1116.0, support_tickets: 2, contract_type: "One-Year", tech_support: "No", churned: 0 },
      { customer_id: "C-112", tenure_months: 2, monthly_charges: 78.0, total_charges: 156.0, support_tickets: 4, contract_type: "Month-to-Month", tech_support: "No", churned: 1 }
    ]
  },
  {
    id: 'housing_prices',
    name: 'Real Estate Price Prediction (Regression)',
    description: 'Target metric: `price`. Predict home prices based on sqft, bedrooms, bathrooms, age, and proximity to city center.',
    category: 'Regression & Forecasting',
    data: [
      { house_id: "H-1", sqft: 1400, bedrooms: 3, bathrooms: 2, house_age: 15, distance_km: 5.2, price: 345000 },
      { house_id: "H-2", sqft: 2200, bedrooms: 4, bathrooms: 3, house_age: 5, distance_km: 2.1, price: 580000 },
      { house_id: "H-3", sqft: 950, bedrooms: 2, bathrooms: 1, house_age: 30, distance_km: 12.0, price: 210000 },
      { house_id: "H-4", sqft: 3100, bedrooms: 5, bathrooms: 4, house_age: 2, distance_km: 1.5, price: 890000 },
      { house_id: "H-5", sqft: 1800, bedrooms: 3, bathrooms: 2.5, house_age: 10, distance_km: 8.0, price: 425000 },
      { house_id: "H-6", sqft: 1250, bedrooms: 2, bathrooms: 1.5, house_age: 20, distance_km: 9.5, price: 285000 },
      { house_id: "H-7", sqft: 2600, bedrooms: 4, bathrooms: 3, house_age: 8, distance_km: 3.4, price: 670000 },
      { house_id: "H-8", sqft: 1600, bedrooms: 3, bathrooms: 2, house_age: 12, distance_km: 6.8, price: 380000 },
      { house_id: "H-9", sqft: 3800, bedrooms: 5, bathrooms: 4.5, house_age: 1, distance_km: 0.8, price: 1150000 },
      { house_id: "H-10", sqft: 1100, bedrooms: 2, bathrooms: 1, house_age: 25, distance_km: 14.2, price: 230000 }
    ]
  }
];
