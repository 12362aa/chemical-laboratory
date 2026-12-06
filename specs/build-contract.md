# عقد التكامل بين وحدات الموقع

كل مساهم يملك ملفاته فقط، ويقرأ AGENTS.md. لا تعطل فحصًا لتمرير بيانات ناقصة.

## البيانات

كل src/data/chapterN.js يصدر `export const chapterN = {...}`. الباب:

```js
{ id: N, title, subtitle, accent, icon, printedPages: [start,end],
  lessons: [lesson], review: { intro, topics: [{title, explanation, equations:[], workedExamples:[]}], questions:[] },
  exam: {title, durationMinutes, instructions:[], questions:[]} }
```

الدرس:

```js
{ id:'N-k', title, printedPages:[start,end], pdfPages:[start,end],
  intro, explanation:[paragraphs], equations:[{equation,conditions,explanation}],
  lab:{type:'own-specific-type',title,description},
  workedExamples:[{question,steps:[],answer}], misconceptions:[], summary:[],
  questions:[{id,type:'mcq',prompt,options:[],answer:0,explanation},
             {id,type:'written',prompt,modelAnswer,markingPoints:[]}]
}
```

إذا تضمن معيار السؤال المكتوب أوزانًا محددة، أضف `markingWeights:[...]` بأوزان رقمية بالترتيب نفسه لـ`markingPoints`. يجب أن تكون موجبة ومجموعها `marks`. المعايير المركبة تفصل إلى خطوات تسمح بالدرجة الجزئية؛ لا يستنتج التطبيق الوزن من الكلمات العربية. المعايير بلا أوزان صريحة توزع درجة السؤال بالتساوي على نقاطها.

النص العادي والمركبات بصيغةASCII مثل Fe2O3 وFe(OH)3، والأسهمUnicode→/⇌؛ الواجهة تحوّل أرقام الصيغ إلىsubوتحافظ على الأرقام الأخرى. حقولequation تستخدم الصيغة البشرية الواضحة نفسها. لا تضفHTMLمن محتوى البيانات. لا تخلطcharge3+بالمعامل3؛ أضفشرحًا نصيًا للالتباس.

لا تفرض عدد دروس اعتباطيًا؛ قسّم بما يغطي كل موضوع ومهارة وتفاعل في المصدر. لكل درس تدريب أصلي كافٍ يتضمن3اختيارات و3مكتوبة على الأقل، وأمثلة محلولة متنوعة؛ المراجعة والورقة تضافان مستقلتين. راجع علميًا ولا تملأ العدد بسؤال مكرر.

## الأجهزة والحسابات

- src/labs/chapterN.js يصدر `mountLab(host, lesson)`، يملأhostويعيددالةتنظيف؛ يختارالتجربةحسبlesson.lab.type،وليسرقمالصفحةفقط.
- src/chemistry/chapterN.js يحوي الدوال النقية، واختباراتها tests/chapterN.test.js بـnode:test.
- يمكنك إنشاء chapterN.css ثم استيراده فيchapterN.js بـإضافةlinkنسبيبالتحميلمرةواحدة، أو الاكتفاء بالكلاسات المشتركة. لا تغيرstyles.cssأوapp.jsمنغيرمالكهما.
- الكلاسات المشتركة:lab-toolbar،lab-controls،control-field،lab-viewport،lab-scene،readings،reading،lab-note،lab-notebook،primary،secondary. SVGبعرضمرنviewBoxوملصقاتمقروءة؛ لا تتجاوزعرضالصفحة. المقاديرالمهمةخارجSVGأيضًا.
- كل وحدة مسؤولة عنloopمحدودrequestAnimationFrameوcancelعندالتنظيف،pause/reset/step،prefers-reduced-motion،وأحداثكيبوردوضوابطمعlabels. الأزرارتؤثرفيالجهازنفسه،لاسلايدشو.
- اجعل الألوان والأجهزة والنتائج والفعل متنوعة حسب الظاهرة. يمكن مشاركة رسم الزجاج ولكن لا تجعل كل الأبواب نفس البيشر والمزالق.
- يمكن استيراد `escapeHTML` و`chemHTML` و`createNotebook` منsrc/labs/kit.js؛ سيكتبهماالجذر. createNotebook(host,key)يعيد{record(label,values),destroy()}،ولايفرضأجهزةأوحسابات.

## التحقق والتسليم

specs/chapterN.mdقبلالكتابة،وجدولالتغطيةمنالمصدرمعصفحاتومتعلقاتالموقع. سجّلفحوصكالحقيقيةفيtmp/chapterN-handoff.md؛الجذر يجمعVERIFICATION.md. لا تكتبنجاحمتصفحمالمتشغله. لاتفترضقبولأحمدللكيمياء.
