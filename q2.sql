SELECT ROUND(100.0 * SUM(arr_delay < 15) / COUNT(*), 2) AS on_time_pct FROM (SELECT DISTINCT * FROM flights) WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30';
