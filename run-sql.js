#!/usr/bin/env node
// Helper: run a .sql file read-only against data/flights.db and print rows.
const fs=require("fs");const {openDb,logEvent,print}=require("./lib/common");
const f=process.argv[2];const sql=fs.readFileSync(f,"utf8");
const rows=openDb().prepare(sql).all();
logEvent({type:"tool",tool:"run_sql",ok:true,args:{file:f}});
print(rows.slice(0,15));
