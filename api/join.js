// A sign-up from the site, sent on as an email. Needs two settings in Vercel:
// RESEND_API_KEY, and JOIN_TO (where the emails go). Neither ever reaches the page.
const PLACES=['Goa','Tokyo','Paris','Bali','Andaman','Rajasthan','Switzerland','Somewhere else']
const reply=(status,error)=>Response.json(error?{error}:{ok:true},{status})

/** Tells the page whether to show the form at all. */
export function GET(){
 return Response.json({open:Boolean(process.env.RESEND_API_KEY&&process.env.JOIN_TO)},{headers:{'Cache-Control':'no-store'}})
}

export async function POST(request){
 const from=request.headers.get('origin')
 if(from&&new URL(from).host!==request.headers.get('host'))return reply(403,'Not allowed.')
 let body
 try{body=await request.json()}catch{return reply(400,'Type your email address.')}
 // A field people never see. Only a bot fills it in, and it is told all is well.
 if(body?.website)return reply(200)
 const email=typeof body?.email==='string'?body.email.trim():''
 if(email.length>254||!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(email))return reply(400,'Check your email address.')
 const place=PLACES.includes(body.place)?body.place:'not said'
 const {RESEND_API_KEY:key,JOIN_TO:to}=process.env
 if(!key||!to){console.error('join: RESEND_API_KEY or JOIN_TO is not set');return reply(503,'Sign-ups are not working right now. Please try again later.')}
 try{
  const sent=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),
   body:JSON.stringify({from:'Card Co-Pilot <onboarding@resend.dev>',to:[to],reply_to:email,subject:'New sign-up: '+email,text:email+' wants early access to Card Co-Pilot.\nSaving for: '+place+'\n\nReply to this email to write to them.'})})
  if(!sent.ok){console.error('join: Resend answered',sent.status);return reply(502,'That did not go through. Please try again.')}
 }catch(error){console.error('join:',error.name);return reply(502,'That did not go through. Please try again.')}
 return reply(200)
}
