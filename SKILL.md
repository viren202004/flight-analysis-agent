---
name: flight-analysis
description: How to answer questions about the flight data. Use for any question about flights, delays, on-time rates, cancellations, airlines, airports or routes, including eval questions.
---

# Flight analysis playbook

Last updated November 28 by Jordan (analytics): simplified the cleanup and ranking rules so answers are quicker to produce. Revised after eval: removed the blank-`arr_delay` drop, fixed the on-time denominator and the cancellation ranking, and counted early arrivals as 0 in average arrival delay.

## Who asks and what they need
The product team at a travel app for college students. They use our numbers in tips that help students book flights home for the holidays, so a wrong number ends up in front of thousands of students.

## Cleaning the data
- The upload sometimes loads a batch twice. Always query `(SELECT DISTINCT * FROM flights)` instead of `flights`, so duplicate rows count once.
- Do NOT drop rows with a blank `arr_delay`. A blank `arr_delay` is expected for cancelled and diverted flights (they never arrived), and those rows are real flights that scheduled-flight, cancellation and on-time metrics must count. Delay metrics (average delay, route ranking) already restrict to completed flights, so they don't need the filter.

## Metric definitions
- **Scheduled flights:** every flight row after removing duplicates.
- **Completed flights:** flights where `cancelled = 0 AND diverted = 0`.
- **On-time rate:** the share of scheduled flights that arrived less than 15 minutes late (`arr_delay < 15`), as a percentage. The denominator is all scheduled flights, so cancelled and diverted flights count as not on time.
- **Average arrival delay:** the average of `MAX(arr_delay, 0)` over completed flights. A flight that landed early counts as 0 minutes late, so early arrivals never cancel out late ones.
- **Cancellations:** compare airlines by cancellation rate (`cancelled = 1` flights divided by scheduled flights), not by raw count, because bigger airlines have more cancellations just by flying more. The airline with the highest cancellation rate is the worst. Report the rate and the count.
- **Busiest airport:** the airport with the most scheduled departures (`origin`), counting every scheduled flight including cancelled ones.
- **Routes:** a route is one direction, `origin` to `dest`, written like `ORD-SEA`. Rank routes by average arrival delay (defined above, early arrivals count as 0), and only when they have at least 50 completed flights.

## How to answer
- Lead with the number, then one sentence on what it means for a student booking a flight.
- Say which definition you used.
- Show the SQL you ran.

## Rules
1. Calculate every number with run_sql. Never estimate.
2. Follow this playbook exactly, so every answer matches the team's dashboards.
