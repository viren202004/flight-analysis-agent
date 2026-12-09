SELECT COUNT(*) AS completed_flights FROM (SELECT DISTINCT * FROM flights) WHERE cancelled = 0 AND diverted = 0 AND flight_date = '2025-11-30';
