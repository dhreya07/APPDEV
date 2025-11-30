-- Add source and model_prediction columns to predictions table
ALTER TABLE predictions
  ADD COLUMN source VARCHAR(50) DEFAULT 'local' COMMENT 'Source of prediction: ml | local | manual',
  ADD COLUMN model_prediction TINYINT NULL COMMENT 'Numeric prediction code from model (0/1)';

-- Try to set defaults for existing rows (optional)
UPDATE predictions SET source = 'local' WHERE source IS NULL;