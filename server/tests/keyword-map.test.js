import { expect, it } from 'vitest';
import { query, queryOne, withTransaction } from '../src/db.js';
import { upgradeKeywordMap } from '../src/cli/keyword-map.js';
import { config } from '../src/config.js';

// Integration test for the existing isolated test database. All fixture writes
// and the upgrade itself are rolled back; never run this on a production DB.
it('initializes blank mapped keywords, retains recorded clears, and preserves publication fields', async ()=>{
  if (!/test/i.test(config.db.database)) throw new Error('Test database required');
  const rollback = new Error('rollback phase5 fixture');
  try {
    await withTransaction(async conn=>{
      const page=slug=>queryOne('SELECT * FROM pages WHERE slug=?',[slug],conn);
      const service=slug=>queryOne('SELECT * FROM services WHERE slug=?',[slug],conn);
      const home=await page('home');
      expect(home).toBeTruthy();
      await query("UPDATE pages SET focus_keyword='' WHERE id=?",[home.id],conn);
      await query("INSERT INTO audit_events(action,resource_type,resource_id,detail_json) VALUES ('keyword.update','page',?,?)",[String(home.id),JSON.stringify({before:'Old keyword',after:''})],conn);
      const industry=await page('restaurant-website-design');
      expect(industry).toBeTruthy();
      await query("DELETE FROM audit_events WHERE resource_type='page' AND resource_id=? AND action='keyword.update'",[String(industry.id)],conn);
      await query("UPDATE pages SET focus_keyword='',updated_at='2020-01-01 00:00:00' WHERE id=?",[industry.id],conn);
      const before=await page('restaurant-website-design');
      const sw=await service('custom-software-development');
      expect(sw).toBeTruthy();
      await query("UPDATE services SET focus_keyword='Administrator target',answer_intro='Administrator introduction' WHERE id=?",[sw.id],conn);
      const beforeService=await service('custom-software-development');
      await upgradeKeywordMap(conn);
      expect((await page('home')).focus_keyword).toBe('');
      const after=await page('restaurant-website-design');
      expect(after).toEqual({...before,focus_keyword:'restaurant website design'});
      expect(await service('custom-software-development')).toEqual(beforeService);
      await upgradeKeywordMap(conn);
      expect(await page('restaurant-website-design')).toEqual(after);
      throw rollback;
    });
  } catch(error) {if(error!==rollback)throw error;}
});
