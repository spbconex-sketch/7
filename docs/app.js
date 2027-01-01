const $=s=>document.querySelector(s), modal=$('dialog'), panel=$('#panel');
const modules=['گزارش‌ها','مشتریان','محصولات','تقویم','مالی','فروش'];
const metrics=[['پروژه‌های جاری','۲۴ پروژه','',2],['مشتریان فعال','۱۲٬۵۰۰','↑ ۸٪',1],['درآمد ماهانه','۲۷۵ م','↑ ۱۵٪',6],['فروش امروز','۹۹٫۲ م','↑ ۱۲٪',0]];
const roles=['مدیر ارشد','مدیر پروژه','کارشناس مالی','کارشناس فروش'];
const sample=['سفارش جدید ویلای پیش‌ساخته','پرداخت دریافتی ۵۰ میلیون تومان','یادآوری جلسه با مدیر پروژه','گزارش فروش ماهانه آماده شد'];
const steps=['تهیه پیش‌فاکتور','تأیید مدیر','ارجاع به فروش','پیگیری مشتری','تکمیل'];
const key='banagar7.demo.v1';let orders=[];
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))orders=saved.filter(x=>x&&typeof x.name==='string'&&Number.isInteger(x.step)&&steps[x.step])}catch{}
function add(parent,tag,label,fn){const node=document.createElement(tag);node.textContent=label;if(fn)node.onclick=fn;parent.append(node);return node}
function action(label,fn){return add(panel,'button',label,fn)}
function tile(parent,i,label,page){const b=add($(parent),'button','',()=>openPage(page));const img=add(b,'img','');img.alt='';img.src=i+'.webp';b.onpointerenter=b.onfocus=()=>{if(!document.body.classList.contains('still'))img.src=i+'.gif'};b.onpointerleave=b.onblur=()=>img.src=i+'.webp';add(b,'span',label);return b}
metrics.forEach(([label,n,g,i],j)=>{const b=tile('#metrics',i,label,['پروژه‌ها','مشتریان','مالی','فروش'][j]);add(b,'strong',n);add(b,'small',g)});
modules.forEach((m,i)=>tile('#quick',i,m,m));roles.forEach((r,i)=>add($('#roles'),'button','✓  '+r+' · '+['تمام بخش‌ها','پروژه و فروش','مالی و گزارش‌ها','فروش و مشتریان'][i],()=>permissions(i)));
function events(){const el=$('#events');el.replaceChildren();[...orders.map(x=>x.name+' · '+steps[x.step]),...sample].slice(0,4).forEach((x,i)=>{const b=add(el,'button',x,()=>openPage('اعلان‌ها'));add(b,'small',i<orders.length?'سفارش من':['۲ دقیقه پیش','۵ دقیقه پیش','۱ ساعت پیش','۲ ساعت پیش'][i-orders.length])})}
events();function save(){events();try{localStorage.setItem(key,JSON.stringify(orders))}catch{alert('ذخیره در مرورگر ممکن نیست؛ تغییرات تا بستن صفحه می‌ماند.')}}
function start(name){if(!modal.open)modal.showModal();$('#title').textContent=name;panel.replaceChildren();modal.scrollTop=0}
function permissions(i){start(roles[i]);add(panel,'p','این فهرست فقط پیش‌نمایش نقش است و دسترسی واقعی تغییر نمی‌کند.');[modules.concat('پروژه‌ها'),['پروژه‌ها','فروش'],['مالی','گزارش‌ها'],['فروش','مشتریان']][i].forEach(m=>action(m,()=>openPage(m)))}
function order(x){start(x.name);const step=x.step;steps.forEach((s,j)=>add(panel,'p',(j<step?'✓ ':j===step?'◀ ':'○ ')+s));if(step<4)action('ثبت مرحله «'+steps[step]+'»',()=>{if(step===1&&!confirm('پیش‌فاکتور نمونه تأیید شود؟'))return;x.step++;save();order(x)});action('همه سفارش‌ها',()=>openPage('فروش'))}
function openPage(name){if(name==='خانه'){window.scrollTo(0,0);return}start(name);
 const link=m=>action(m,()=>openPage(m));const list=()=>orders.forEach(x=>action(x.name+' · '+steps[x.step],()=>order(x)));
 switch(name){case 'داشبورد':[...modules,'پروژه‌ها','هادی','نقش‌ها'].forEach(link);break;
 case 'نقش‌ها':roles.forEach((r,i)=>action(r,()=>permissions(i)));break;
 case 'فروش':{const field=add(panel,'input','');field.placeholder='عنوان سفارش نمونه';field.maxLength=70;field.ariaLabel=field.placeholder;action('＋ ایجاد سفارش',()=>{if(!field.value.trim())return field.focus();const x={name:field.value.trim(),step:0};orders.unshift(x);save();order(x)});list();break}
 case 'هادی':{const next=orders.find(x=>x.step<4);add(panel,'p','پیشنهاد محلی بر اساس مرحله سفارش‌ها · بدون اتصال به جارویس');if(next)action('ادامه '+next.name+' · '+steps[next.step],()=>order(next));else add(panel,'p','سفارش بازی نیست. از فروش یک سفارش آزمایشی بساز.');link('فروش');link('تقویم');break}
 case 'اعلان‌ها':list();sample.forEach(x=>add(panel,'p',x));break;
 case 'تنظیمات':action(document.body.classList.contains('still')?'فعال‌سازی حرکت':'توقف حرکت',()=>{document.body.classList.toggle('still');document.querySelectorAll('img[src$=".gif"]').forEach(x=>x.src=x.src.replace('.gif','.webp'));modal.close()});action('دریافت خروجی سفارش‌های نمونه',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(orders)],{type:'application/json'}));a.download='demo-orders.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});break;
 case 'تقویم':add(panel,'p',new Intl.DateTimeFormat('fa-IR',{dateStyle:'full'}).format(new Date()));add(panel,'p','جلسه با مدیر پروژه · ۱۶:۰۰');orders.filter(x=>x.step===3).forEach(x=>action('پیگیری '+x.name,()=>order(x)));break;
 case 'گزارش‌ها':steps.forEach((s,j)=>add(panel,'p',s+' : '+orders.filter(x=>x.step===j).length.toLocaleString('fa-IR')));break;
 default:({مالی:['درآمد ماهانه: ۲۷۵ میلیون تومان','دریافت امروز: ۵۰ میلیون تومان'],مشتریان:['شرکت سازه آریا','گروه ساختمانی آفتاب'],محصولات:['ویلای پیش‌ساخته ۶۰ متری','کانکس کارگاهی'],پروژه‌ها:['۲۴ پروژه جاری','ویلای شمال · در اجرا','دفتر فروش · طراحی']})[name].forEach(s=>add(panel,'p',s));link('فروش')}
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.add('still');
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>openPage(b.dataset.page));$('#close').onclick=()=>modal.close();