// Each figure below was worked out by the app's own code (src/points, src/trips in Credit-Card-Co-Pilot)
// on 30 December 2026 from made-up balances and prices. Run it again before changing a number.
export const trips={
 tokyo:{name:'Tokyo',month:'October 2027',bill:'₹1,04,000',covers:'₹61,600',share:59,toGo:'42,400 points to go',when:'On track. As you spend now, you get there in September 2027.'},
 andaman:{name:'Andaman',month:'May 2027',bill:'₹80,000',covers:'₹61,600',share:77,toGo:'18,400 points to go',when:'On track. As you spend now, you get there in April 2027.'},
 bali:{name:'Bali',month:'August 2027',bill:'₹84,000',covers:'₹61,600',share:73,toGo:'22,400 points to go',when:'On track. As you spend now, you get there in May 2027.'},
 paris:{name:'Paris',month:'June 2027',bill:'₹1,46,000',covers:'₹61,600',share:42,toGo:'84,400 points to go',when:'As you spend now, you get there in May 2028, 11 months after you travel.',late:true},
 rajasthan:{name:'Rajasthan',month:'February 2027',bill:'₹52,000',covers:'₹52,000',share:100,toGo:'Points enough',when:'Your points cover the flights and hotels.'},
 switzerland:{name:'Switzerland',month:'May 2028',bill:'₹1,50,000',covers:'₹61,600',share:41,toGo:'88,400 points to go',when:'To make it in time, earn about 5,600 points a month. You earn about 5,200.',late:true}
}

/** One hotel, ₹24,000 on the bank's site and ₹21,000 elsewhere. */
export const room=[
 {card:'HSBC Premier',best:'Book with the bank.',by:'₹5,010 better',rows:[['On the bank’s site','₹24,000','₹8,640 in points','₹15,360',true],['Elsewhere','₹21,000','₹630 in points','₹20,370']]},
 {card:'Axis Atlas',best:'Book it elsewhere.',by:'₹2,220 better',rows:[['On the bank’s site','₹24,000','₹1,200 in points','₹22,800'],['Elsewhere','₹21,000','₹420 in points','₹20,580',true]]}
]
/** One seat: 27,000 KrisFlyer miles and ₹3,000 tax, or ₹42,000 in cash. Paid with Axis Atlas. */
export const seat=[
 {when:'Until 31 December',best:'Use your points.',by:'Each mile saves ₹2.89',rows:[['With points','and ₹3,000 in tax','','13,500 miles',true],['With cash','keep your miles','','₹42,000']]},
 {when:'From 1 January 2027',best:'Pay cash.',by:'Each mile saves only ₹0.72',rows:[['With points','and ₹3,000 in tax','','54,000 miles'],['With cash','keep your miles','','₹42,000',true]]}
]
