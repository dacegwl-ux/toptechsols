import { migrate } from './migrate.js';
import { seed } from './seed.js';
import { runUpgrades } from './upgrades.js';
import { placeArticleCovers } from './article-covers.js';
import { queryOne,closePool } from '../db.js';
try { await migrate(); if(!(await queryOne("SELECT id FROM pages WHERE slug='home'"))) await seed(); await runUpgrades(); await placeArticleCovers({ log: console.log }); }
catch(e){console.error(e.message);process.exitCode=1;}finally{await closePool();}
