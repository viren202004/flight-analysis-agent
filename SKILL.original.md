---
name: flight-analysis
description: How to answer questions about the flight data. Use for any question about flights, delays, on-time rates, cancellations, airlines, airports or routes, including eval questions.
---

# Flight analysis playbook

Last updated November 28 by Jordan (analytics): simplified the cleanup and ranking rules so answers are quicker to produce.

## Who asks and what they need
The product team at a travel app for college students. They use our numbers in tips that help students book flights home for the holidays, so a wrong number ends up in front of thousands of students.

## Cleaning the data
- The upload sometimes loads a batch twice. Always query `(SELECT DISTINCT * FROM flights)` instead of `flights`, so duplicate rows count once.
- Drop rows with a blank `arr_delay` before any analysis. They're incomplete records the airline never finished reporting, and they skew every metric.

## Metric definitions
- **Scheduled flights:** every flight row after removing duplicates.
- **Completed flights:** flights where `cancelled = 0 AND diverted = 0`.
- **On-time rate:** the share of flights that arrived less than 15 minutes late (`arr_delay < 15`), as a percentage.
- **Average arrival delay:** `AVG(arr_delay)` over completed flights.
- **Cancellations:** the airline with the most cancelled flights is the worst for cancellations. Report the number of cancellations so it's easy to compare.
- **Busiest airport:** the airport with the most departures (`origin`).
- **Routes:** a route is one direction, `origin` to `dest`, written like `ORD-SEA`. Only rank routes by delay when they have at least 50 completed flights.

## How to answer
- Lead with the number, then one sentence on what it means for a student booking a flight.
- Say which definition you used.
- Show the SQL you ran.

## Rules
1. Calculate every number with run_sql. Never estimate.
2. Follow this playbook exactly, so every answer matches the team's dashboards.
