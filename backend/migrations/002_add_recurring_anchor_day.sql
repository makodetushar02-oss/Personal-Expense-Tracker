-- Remembers the day of month a rule was created for, so a rule set for the
-- 31st returns to the 31st after passing through shorter months.
ALTER TABLE recurring_transactions
  ADD COLUMN IF NOT EXISTS anchor_day SMALLINT CHECK (anchor_day BETWEEN 1 AND 31);

UPDATE recurring_transactions
  SET anchor_day = SUBSTRING(next_run_date FROM 9 FOR 2)::SMALLINT
  WHERE anchor_day IS NULL;
