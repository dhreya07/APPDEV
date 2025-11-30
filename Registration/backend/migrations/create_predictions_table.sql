-- Create predictions table for Harvest Prediction feature
-- This table stores crop profitability forecasts submitted by users

CREATE TABLE IF NOT EXISTS predictions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  crop VARCHAR(255) NOT NULL COMMENT 'Name of the crop (e.g., Rice, Corn, Tomato)',
  month VARCHAR(7) NOT NULL COMMENT 'Prediction month in YYYY-MM format',
  result VARCHAR(50) NOT NULL COMMENT 'Profitability result: "Profitable" or "Not Profitable"',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when prediction was created',
  
  INDEX idx_crop (crop),
  INDEX idx_month (month),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Stores harvest profitability predictions for crop planning';

-- Sample data (optional - for testing)
INSERT INTO predictions (crop, month, result) VALUES
('Rice', '2026-01', 'Profitable'),
('Rice', '2026-02', 'Profitable'),
('Rice', '2026-03', 'Not Profitable'),
('Corn', '2026-01', 'Profitable'),
('Corn', '2026-02', 'Not Profitable'),
('Tomato', '2026-01', 'Profitable');
