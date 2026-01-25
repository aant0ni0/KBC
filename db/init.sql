CREATE TABLE coupons (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount_percent NUMERIC(5,4) NOT NULL DEFAULT 0,
    description TEXT
);

CREATE TABLE rules (
    id SERIAL PRIMARY KEY,
    coupon_id INTEGER REFERENCES coupons(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    value TEXT,
    item_id VARCHAR(50)
);



WITH ins AS (
  INSERT INTO coupons (code, discount_amount, discount_percent, description)
  VALUES
    ('LATO2026', 0, 0.15, 'Summer 15% off'),
    ('BURGER_PROMO', 20, 0, '20 PLN off for burger'),
    ('EXPIRED_2024', 50, 0, 'Kupon który już wygasł')
  RETURNING id, code
)
INSERT INTO rules (coupon_id, type, value, item_id)
SELECT id, 'MinimumValueRule', '100', NULL FROM ins WHERE code='LATO2026'
UNION ALL
SELECT id, 'MinimumValueRule', '50', NULL FROM ins WHERE code='BURGER_PROMO'
UNION ALL
SELECT id, 'RequiredItemRule', 'Burger XXL', 'item-burger-xxl' FROM ins WHERE code='BURGER_PROMO'
UNION ALL
SELECT id, 'DateExpiryRule', '2024-01-01', NULL FROM ins WHERE code='EXPIRED_2024';