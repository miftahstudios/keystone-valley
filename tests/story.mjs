// The whole game in the order a person would meet it. Used without a browser by play.mjs, and on the real page by page.mjs.
export const K = { redeemed: { guilds_price: 'refuse', enforcers_road: 'vouch', caravan_through: 'help' }, truce: { guilds_price: 'refuse', enforcers_road: 'warn', caravan_through: 'out' }, bitter: { guilds_price: 'quiet', enforcers_road: 'nothing', caravan_through: 'cut' } };
const q = id => [id, b => b.quest(id)], u = id => ['upgrade ' + id, b => b.upgrade(id)], stage = n => ['stage ' + n, b => b.stage()];
export const STEPS = [
  ...['new_keys', 'beams_nails', 'first_catch', 'full_table', 'settling_in', 'open_door', 'first_harvest'].map(q), stage(1),
  q('garden_argument'), q('silted_road'), ['gate port', b => b.gate('port')], ...['first_boat', 'guilds_price', 'short_weights', 'guilds_notice', 'nets_sails', 'harbours_table'].map(q), stage(2),
  q('blocked_pass'), ['copper pickaxe', b => b.get('copper_pickaxe')], q('forge_town'), q('second_fire'), q('winter_tools'),
  ...['enforcers_road', 'water_road', 'caravan_through', 'second_caravan', 'wells_again', 'salims_condition', 'hunters_lesson', 'closed_town', 'four_doors', 'towns_ledger', 'guild_reckons'].map(q), ['copper axe', b => b.get('copper_axe')], q('feast_masjid'),
  ['the story is told', b => { b.storyHours = b.hours; b.storyGrind = b.grind; b.storyActive = b.active; }],
  u('shoe_racks'), u('rugs'), u('mihrab'), u('women_section'), stage(3), u('lanterns'), u('minbar'), stage(4), u('carpet_rows'), u('hanging_lamps'), stage(5), u('wudu_men'), u('wudu_women'), ['the masjid is whole', b => { b.masjidHours = b.hours; }],
];
