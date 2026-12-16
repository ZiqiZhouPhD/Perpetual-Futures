(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fmt = (x,d=2) => !Number.isFinite(x) ? 'Diverges' :
    (Math.abs(x) < 0.5 * 10 ** (-d) ? 0 : x).toLocaleString('en-US', {minimumFractionDigits:d,maximumFractionDigits:d});
  const pct = x => x>0 && x<.0005 ? '<0.05%' : fmt(100*x,1)+'%';
  const days = x => x+(x === 1 ? ' day' : ' days');
  const pts = x => fmt(x)+' pts';
  const rows = (n, fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
  const line = (min,max,fn,n=160) => rows(n,t=>{const x=min+(max-min)*t; return [x,fn(x)];});
  const ink = 'var(--chart)', alt = 'var(--second)';
  const num = x => Number(x.toFixed(2));
  const mark = (x,y,c=ink) => '<circle cx="'+num(x)+'" cy="'+num(y)+'" r="4.5" fill="'+c+'" stroke="var(--panel)" stroke-width="1.8"/>';
  const path = arr => arr.map(([x,y],i)=>(i?'L':'M')+num(x)+' '+num(y)).join('');
  function plot(node,opts) {
    const {xlim,ylim,xticks,yticks,xf=String,yf=String,layers}=opts;
    const w = Math.max(240, node.clientWidth), h = node.closest('.hero') ? 200 : 225;
    const l = Math.max(30,...yticks.map(v=>yf(v).length*7+10));
    const right = w - Math.max(15,xf(xticks.at(-1)).length*4);
    const bottom = h-29;
    const X = x=>l+(x-xlim[0])/(xlim[1]-xlim[0])*(right-l);
    const Y = y=>bottom-(y-ylim[0])/(ylim[1]-ylim[0])*(bottom-10);
    let html = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+opts.alt+'">';
    const tick = (x,y,t,a)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+t+'</text>';
    for(const v of yticks) {
      html += '<path d="M'+l+' '+Y(v)+'H'+right+'" stroke="currentColor" opacity="'+(v===0?.42:.18)+'"/>';
      html += tick(l-8,Y(v)+4,yf(v),'end');
    }
    for(const v of xticks) html += tick(X(v),h-7,xf(v),'middle');
    for(const s of layers) {
      const c = s.color || ink;
      if (s.dot) html+=mark(X(s.dot[0]),Y(s.dot[1]),c);
      if (s.rule !== undefined) html+='<path d="M'+X(s.rule)+' 10V'+bottom+'" stroke="currentColor" stroke-dasharray="3 4" opacity=".75"/>';
      if (s.bars) for(const [start,end,value] of s.bars) {
        const width = X(end)-X(start);
        html+='<rect x="'+X(start)+'" y="'+Math.min(Y(0),Y(value))+'" width="'+Math.max(.5,width-Math.min(width*.12,3))+'" height="'+Math.abs(Y(0)-Y(value))+'" fill="'+c+'" opacity=".73"/>';
      }
      if (!s.data) continue;
      const points = s.data.map(([x,y])=>[X(x),Y(y)]);
      const d = path(points);
      if(s.shade) html+='<path d="'+d+'L'+points.at(-1)[0]+' '+Y(0)+'L'+points[0][0]+' '+Y(0)+'Z" fill="'+c+'" opacity=".11"/>';
      html+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+(s.dash?2:2.6)+'" fill="none" stroke-linejoin="round" '+(s.dash?'stroke-dasharray="6 5"':'')+'/>';
    }
    node.innerHTML = html+'</svg>';
    return px=>xlim[0]+(px-l)/(right-l)*(xlim[1]-xlim[0]);
  }

  // Presets change the same native controls used by mouse, touch and keyboard.
  // A chart with a pick index also accepts horizontal drags on its x axis.
  const figures = {
    decay: {name:'Position decay', pick:1},
    funding: {name:'Funding cap',pick:0,presets:{'Below cap':[6,.2],'At the kink':[12,.2],'Negative basis':[-18,.2]}},
    ledger: {name:'Daily gains',presets:{'Flat quote':[12,0,60],'Basis reverses':[-12,20,10]}},
    carry: {name:'Carry and maturity',pick:0,presets:{'Negative carry':[540,-8],'Zero carry':[365,0],'Long duration':[730,10]}},
    reset: {name:'Coupon reset',pick:1,presets:{'Zero interest':[60,0],'Negative rate':[365,-5],'Two years':[730,10]}},
    timing: {name:'Two settlement conventions',presets:{'Flat basis':[3,1,0],'Sign reversal':[3,-2,1],'60-day rule':[60,2,0]}},
    settlement: {name:'Sampling error',pick:1,scale:24,presets:{'Once daily':[1,0,6],'Hourly':[24,0,6],'Late entry':[4,17,6]}},
    grid: {name:'Finite strip',presets:{'Short horizon':[60,6,3],'Finer spacing':[180,30,3],'Flat curve':[180,6,0]}}
  };

  function table(head,rows,caption) {
    const cells=(row,tag)=>row.map(v=>'<'+tag+(tag==='th'?' scope="col"':'')+'>'+v+'</'+tag+'>').join('');
    return '<table><caption>'+caption+'</caption><thead><tr>'+cells(head,'th')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+cells(row,'td')+'</tr>').join('')+'</tbody></table>';
  }

  function lab(key,title,legend,inputs,compute) {
    const box = $('lab-'+key);
    const config = figures[key];
    const presets = Object.entries(config.presets || {});
    box.setAttribute('role','group');
    box.setAttribute('aria-label',title);
    const id = i=>key+'-control-'+i;
    const chartHTML = legend ?
      '<div class="key">'+legend.map((name,i)=>'<span class="key'+i+'">'+name+'</span>').join('')+'</div>'+
      '<div class="plot"></div>' : '<div class="account"></div>';
    const heading = key==='decay'?'h2': 'h4';
    box.innerHTML = '<div class="lab-head"><'+heading+'>'+title+'</'+heading+'><button type="button" class="reset" aria-label="Reset '+config.name.toLowerCase()+'">Reset</button></div>'+
      chartHTML+'<div class="fields">'+inputs.map(([label,min,max,step,val],i)=>
        '<div><label for="'+id(i)+'">'+label+'</label><span class="value" aria-hidden="true"></span>'+
        '<input id="'+id(i)+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></div>').join('')+
      '</div><div class="totals" aria-live="polite" aria-atomic="true"></div>'+
      '<div class="insight"></div>'+
      (presets.length?'<div class="presets"><span>Try</span>'+presets.map(([name])=>
        '<button type="button" aria-pressed="false">'+name+'</button>').join('')+'</div>':'')+
      (key==='grid'?'<details class="holdings"><summary>Inspect each expiry</summary><div></div></details>':'');
    const fields = [...box.querySelectorAll('input')];
    const outputs = box.querySelectorAll('.value');
    const buttons = box.querySelectorAll('.presets button');
    const chart = box.querySelector('.plot');
    const account = box.querySelector('.account');
    const holdings = box.querySelector('.holdings div');
    let data, point;
    function redraw() {
      if(chart) point = plot(chart,data);
    }
    function refresh() {
      const values = fields.map((el,i)=>{
        const value = el.valueAsNumber;
        const text = (inputs[i][5] || String)(value);
        outputs[i].textContent = text;
        el.setAttribute('aria-valuetext',text);
        return value;
      });
      data = compute(...values);
      redraw();
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',
        String(presets[i][1].every((v,j)=>v===values[j]))));
      if(account) account.innerHTML=data.account;
      if(holdings) holdings.innerHTML=data.holdings;
      box.querySelector('.totals').innerHTML = data.metrics.map(([label,value])=>
        '<div><small>'+label+'</small><strong>'+value+'</strong></div>').join('');
      box.querySelector('.insight').textContent=data.note;
    }
    function setValues(values) {
      fields.forEach((el,i)=>{el.value=values[i];});
      refresh();
    }
    fields.forEach(el=>el.addEventListener('input', refresh));
    box.querySelector('.reset').addEventListener('click',()=>setValues(inputs.map(row=>row[4])));
    buttons.forEach((button,i)=>button.addEventListener('click',()=>setValues(presets[i][1])));
    refresh();
    if(chart) new ResizeObserver(redraw).observe(chart);
    if(config.pick !== undefined) {
      chart.classList.add('pick');
      const input=fields[config.pick];
      const choose=e=>{
        const value=point(e.clientX-chart.getBoundingClientRect().left)*(config.scale || 1);
        const snapped=+input.min + Math.round((value-input.min)/input.step)*input.step;
        const before=input.value;
        input.value=snapped;
        if (before!==input.value) refresh();
      };
      chart.addEventListener('pointerdown',e=>{
        if(!e.isPrimary || e.button!==0) return;
        chart.setPointerCapture(e.pointerId);
        choose(e);
      });
      chart.addEventListener('pointermove',e=>{
        if(chart.hasPointerCapture(e.pointerId)) choose(e);
      });
    }
  }

  lab('decay','How much of the position survives?',['Exponential strip','Single future'],[
    ['Mean maturity',15,120,5,60,days],['Elapsed',0,180,1,30,days]
  ],(D,t)=>{
    const {remaining,single} = Strip.survival(D,t);
    return {
      xlim:[0,180],ylim:[0,1],xticks:[0,45,90,135,180],xf:v=>v+'d',yticks:[0,.25,.5,.75,1],yf:v=>100*v+'%',
      layers:[{data:line(0,180,x=>Math.exp(-x/D)),shade:true},{data:[[0,1],[D,1],[D,0],[180,0]],color:alt,dash:true},
        {rule:t},{dot:[t,single],color:alt},{dot:[t,remaining]}],
      alt:'Surviving weight over 180 days. The single future expires on day '+D+'. The exponential mix decays smoothly.',
      metrics:[['Strip remaining',pct(remaining)],['Mean life of strip',days(D)],['Single future',single?days(D-t)+' left':'Expired']],
      note:t===0?'Both start with the same mean maturity. Drag across the curve to let the contracts age.':
        'At day '+t+', replace '+pct(1-remaining)+' of the original unit to restore the full strip. Drag across the curve to change the day.'
    };
  });

  lab('funding','Daily payment vs. basis in points',['Capped payment','Linear payment'],[
    ['Basis',-30,30,1,18,pts],['Daily cap',.05,.5,.05,.2,pts]
  ],(b,m)=>{
    const D = 60;
    const {average,marginal,rate} = Strip.funding(D,b,m);
    return {
      xlim:[-30,30],ylim:[-.5,.5],xticks:[-30,-15,0,15,30],yticks:[-.5,-.25,0,.25,.5],
      layers:[{data:line(-30,30,x=>x/D),color:alt,dash:true},
        {data:line(-30,30,x=>Strip.funding(D,x,m).rate,120)},{rule:b},{dot:[b,rate]}],
      alt:'Daily payment in points against basis in points, for a 60-day rule capped at '+m+' points per day.',
      metrics:[[rate<0?'Long receives / day':'Long pays / day',fmt(Math.abs(rate),4)+' pts'],['Average duration',fmt(average,1)+' days'],
        ['Marginal duration',marginal===null?'Undefined':isFinite(marginal)?days(marginal):'No finite value']],
      note:b===0?'At zero basis, 60 days is the limit of the ratio. Funding itself is zero.':
        marginal===null?'The payment reaches the cap here. The slope differs on the two sides, so no unique marginal duration exists.':
        isFinite(marginal)?'The cap is inactive. A one-point change in basis changes the daily payment by 1/60 of a point.':
        'Beyond ±'+fmt(m*D,0)+' points, a larger spread in the same direction leaves the payment unchanged. Covering the basis takes longer.'
    };
  });

  lab('ledger','A day in the long’s account',['Net gain (pts)','Quote change (pts)'],[
    ['Closing basis',-12,24,1,8,pts],['Spot move',-12,24,1,5,pts],
    ['Duration',2,90,1,10,days]
  ],(b,move,D)=>{
    const start=12;
    const at=x=>Strip.ledger(D,start,start+(b-start)*x,move*x,x);
    const {change,paid,gain}=at(1);
    const top=Math.max(1,Math.ceil(Math.max(Math.abs(change),Math.abs(gain)+Math.abs(start-b)/D*.125)/2)*2);
    return {
      xlim:[0,1],ylim:[-top,top],xticks:[0,.25,.5,.75,1],xf:x=>(24*x)+'h',yticks:[-top,-top/2,0,top/2,top],
      layers:[{data:line(0,1,x=>at(x).change),color:alt,dash:true},{data:line(0,1,x=>at(x).gain)},{dot:[1,gain]}],
      alt:'Cumulative quote change and net gain in points over one day with linear changes in spot and basis. Opening basis is 12 points.',
      metrics:[['Quote change',pts(change)],['Funding paid',pts(paid)],['Net gain',pts(gain)]],
      note:'Starting at 12 points, the basis averages '+fmt((start+b)/2,1)+' points. '+(paid===0?
        'Payments in the two directions cancel over the day.':'Divide that average by '+D+' to get the day’s charge. The gap between the lines is accrued funding.')
    };
  });

  lab('carry','One expiry or a mix?',['Perpetual basis (pts)','Dated basis (pts)'],[
    ['Duration',10,730,5,60,days],['Net carry / year',-12,12,.5,3,x=>fmt(x,1)+'%']
  ],(D,c)=>{
    const S=5000, at=x=>Strip.price(S,c/100,x/365);
    const {dated,perpetual}=at(D);
    const top=Math.max(1,Math.ceil(Math.abs(at(730).perpetual-S)/4)*4,
      Math.ceil(Math.abs(at(730).dated-S)/4)*4);
    const ymin=c<0?-top:0, ymax=c<0?0:top;
    return {
      xlim:[0,730],ylim:[ymin,ymax],xticks:[0,180,365,545,730],xf:x=>x+'d',yticks:rows(4,t=>ymin+top*t),
      layers:[{data:line(0,730,x=>at(x).perpetual-S)},{data:line(0,730,x=>at(x).dated-S),color:alt,dash:true},
        {rule:D},{dot:[D,dated-S],color:alt},{dot:[D,perpetual-S]}],
      alt:'Basis in points against maturity in days at an index level of 5,000. The exponential mix lies on or above the single future.',
      metrics:[['Perpetual quote',fmt(perpetual)],['Dated quote',fmt(dated)],['Difference',fmt(perpetual-dated,4)+' pts']],
      note:c===0?'With zero carry every maturity quotes 5,000. Spreading the maturities makes no difference.':
        'At spot 5,000, the spread of maturities raises the quote even when carry is negative. The carry sensitivity is equivalent to '+fmt(D/(1-c/100*D/365),1)+' days.'
    };
  });

  lab('reset','Two clocks for the same coupon stream',['Reset duration (days)','Runoff time (days)'],[
    ['Runoff time',15,730,5,60,days],['Annual interest',-5,15,.5,5,x=>fmt(x,1)+'%']
  ],(D,r)=>{
    const at=x=>Strip.resetDays(D,x/100);
    const low=at(15), high=at(-5);
    const ticks=[low,low+(D-low)/3,low+2*(D-low)/3,D,high];
    return {
      xlim:[-5,15],ylim:[low,high],xticks:[-5,0,5,10,15],xf:x=>x+'%',yticks:ticks,yf:y=>fmt(y,D<90?2:1),
      layers:[{data:[[ -5,D],[15,D]],color:alt,dash:true},{data:line(-5,15,at)},{rule:r},{dot:[r,at(r)]}],
      alt:'Reset duration in days falls as annual interest rises. The clocks agree at zero interest.',
      metrics:[['Runoff time',days(D)],['Reset duration',fmt(at(r))+' days'],['Difference',fmt(at(r)-D)+' days']],
      note:r===0?'At zero interest the remaining coupon payments have their full undiscounted weight. The durations agree.':
        (r>0?'Discounting reduces':'Negative interest increases')+' the value of the remaining coupons. A '+D+'-day funding target would require '+fmt(at(-r))+' days of runoff.'
    };
  });

  lab('timing','Same futures, two ways to settle',null,[
    ['Opening duration',1,60,1,3,days],['Closing strip basis',-5,5,.5,2,pts],['Spot move',-5,5,.5,0,pts]
  ],(D,b,move)=>{
    const {alpha,beta,start,end,heldMean}=Strip.timing(D,1,1,b,move);
    const row=(name,r)=>[name,fmt(r.change,3),fmt(r.payment,3),fmt(r.gain,3)];
    return {
      account:table(['Basis used','Change','Paid','Gain'],[row('Closing',end),row('Opening',start)],
        'One day · Initial strip basis of 1 point · All amounts in points'),
      metrics:[['Closing coefficient',pct(alpha)],['Opening coefficient',pct(beta)],['Mean life held',days(heldMean)]],
      note:Math.abs(b-1)<1e-9?'The strip basis is unchanged. The payments agree. Both gains equal the spot move less that payment.':
        'Switching to the opening quote '+(start.payment>end.payment?'increases':'reduces')+' both the payment and the quote change by '+fmt(Math.abs(start.payment-end.payment),3)+' points. The gain stays the same.'
    };
  });

  lab('settlement','Accrued funding over one day',['Basis path (pts)','Start samples (pts)'],[
    ['Intervals',1,48,1,4],['Entry hour',0,23,1,0,x=>x+'h'],['Midday bump',-12,12,1,6,pts]
  ],(steps,entry,A)=>{
    const {basis,exact,left,intervals}=Strip.settlement(60,steps,A,entry/24);
    return {
      xlim:[0,1],ylim:[-8,24],xticks:[0,.25,.5,.75,1],xf:x=>x*24+'h',yticks:[-8,0,8,16,24],
      layers:[{rule:entry/24},{data:line(0,1,basis)},
        {data:intervals.flatMap(i=>[[i.start,i.value],[i.end,i.value]]),dash:true,color:alt}],
      alt:'Basis in points over a day. The start-sampled steps begin when the position opens. Funding uses 60-day duration.',
      metrics:[['Integral (pts)',fmt(exact,4)],['Sampled (pts)',fmt(left,4)],['Sample error',fmt(left-exact,4)]],
      note:'The long holds for '+(24-entry)+' of 24 hours. '+(fmt(left,4)===fmt(exact,4)?'The payments agree to four decimals.':
        'Sampling at each start '+(left>exact?'raises':'lowers')+' the signed funding payment by '+fmt(Math.abs(left-exact),4)+' points.')
    };
  });

  lab('grid','How many expiries are enough?',['Weight per bucket'],[
    ['Horizon',30,720,15,180,days],['Buckets',1,36,1,6],['Net carry / year',-12,12,.5,3,x=>fmt(x,1)+'%']
  ],(H,n,c)=>{
    const {buckets,approx,truncated,full,mass,boundary}=Strip.grid(60,H,n,c/100,5000);
    const top=Math.ceil(10*buckets[0].weight)/10;
    return {
      xlim:[0,H],ylim:[0,top],xticks:[0,H/3,2*H/3,H],xf:v=>v+'d',yticks:[0,top/2,top],yf:x=>Math.round(x*100)+'%',
      layers:[{bars:buckets.map((b,i)=>[i*H/n,(i+1)*H/n,b.weight])}],
      alt:'Normalized quantities for '+n+' midpoint futures over '+H+' days at 60-day duration.',
      metrics:[['Tail error',fmt(truncated-full,3)+' pts'],['Grid error',fmt(approx-truncated,3)+' pts'],['Total error',fmt(approx-full,3)+' pts']],
      note:'Omitting '+pct(1-mass)+' of the weight and using '+n+(n===1?' expiry':' expiries')+
        ' gives '+fmt(approx,3)+' against '+fmt(full,3)+' for the full strip. The moving cutoff adds a signed adjustment of '+fmt(boundary,4)+' points per day.',
      holdings:table(['Day','Weight','Quote','Weighted'],buckets.map(b=>[
        fmt(b.maturity,2),fmt(100*b.weight,3)+'%',fmt(b.quote,2),fmt(b.quote*b.weight,3)]),
        'Midpoint maturities · Quotes and contributions in points')
    };
  });

  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map(a=>$(a.hash.slice(1)));
  const menu = document.querySelector('.chapters');
  const progress = document.querySelector('.progress');
  document.querySelectorAll('.jump').forEach(select=>{
    const group = document.createElement('optgroup');
    group.label='Interactive figures';
    for(const [key,entry] of Object.entries(figures))
      group.append(new Option(entry.name,'lab-'+key));
    select.append(group);
    select.addEventListener('change',()=>{
      const target=$(select.value);
      if(!target) return;
      if(location.hash==='#'+target.id) target.scrollIntoView();
      else location.hash=target.id;
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      select.value=select===menu ? sections[current].id : '';
    });
  });
  let current;
  function track() {
    const max=document.documentElement.scrollHeight-window.innerHeight;
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,max)))+')';
    const idx = scrollY>=max-1 ? sections.length-1 :
      Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top < window.innerHeight*.32));
    if (idx === current) return;
    current=idx;
    menu.value=sections[idx].id;
    links.forEach((a,i)=>i===idx?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  const proofs=[...document.querySelectorAll('.proof')];
  function updateProofs(){
    $('proofs').textContent=proofs.every(p=>p.open)?'Hide all proofs':'Show all proofs';
    track();
  }
  proofs.forEach(detail=>detail.addEventListener('toggle',updateProofs));
  $('proofs').onclick=()=>{
    const open=proofs.some(d=>!d.open);
    // Keep the current reading position when preceding derivations change height.
    const anchor=document.elementFromPoint(innerWidth*.55,innerHeight*.34)?.closest('.proof,p,.lab,h2,h3,.level1');
    const block=anchor?.closest('.proof') || anchor;
    const old=block?.getBoundingClientRect().top;
    proofs.forEach(d=>d.open=open);
    if (block) window.scrollBy(0,block.getBoundingClientRect().top-old);
    updateProofs();
  };
  function revealProof(){
    const target=$(location.hash.slice(1));
    if(target?.classList.contains('proof')) target.open=true;
  }
  window.addEventListener('hashchange',revealProof);
  revealProof();
  let printState;
  window.addEventListener('beforeprint',()=>{
    if(!printState) printState=proofs.map(d=>d.open);
    proofs.forEach(d=>d.open=true);
  });
  window.addEventListener('afterprint',()=>{
    if(printState) proofs.forEach((d,i)=>d.open=printState[i]);
    printState=null;
  });
  window.addEventListener('resize',track);
  window.addEventListener('scroll',track,{passive:true});
  track();
  $('print').onclick=()=>window.print();
  document.querySelector('a[href="#notices"]').onclick=()=>{$('notices').open=true;};
})();
