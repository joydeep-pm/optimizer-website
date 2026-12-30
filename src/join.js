const form=document.getElementById('join'),says=document.getElementById('joinSays'),send=form.querySelector('button')
// Closed until the service says it can take a sign-up, so nobody meets a form that cannot work.
fetch('/api/join').then(r=>r.ok?r.json():{}).then(({open})=>{
 if(open!==true)return
 form.hidden=false;document.getElementById('soon').hidden=true
 document.querySelectorAll('[data-join]').forEach(a=>{a.hash='join';a.textContent='Get early access'})
}).catch(()=>{})
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled)return
 send.disabled=true;says.className='';says.textContent='Sending…'
 let error='That did not go through. Please try again.'
 try{
  const answer=await fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
  const body=await answer.json()
  error=answer.ok&&body.ok?'':body.error||error
 }catch{/* Offline, or the page is open somewhere without the sign-up service. */}
 send.disabled=false
 says.className=error?'bad':'good'
 says.textContent=error||'You’re on the list. We’ll write when there’s a place for you.'
 if(!error)form.reset()
}
/** Fills in the place someone last looked at. */
export function savingFor(name){const pick=form.elements.place;if([...pick.options].some(o=>o.value===name))pick.value=name}
