# تسجيلات أدوات المعمل الكيميائي

أُعدت في 13 ديسمبر 2026. الأصول محلية؛ لا يتصل الطالب بمصدر الصوت الخارجي عند تشغيل التجربة. تسجل `manifest.json` الرابط والقص والكسب والمدة والحجم وبصمة SHA256. القيم dBFS قياسات رقمية للملف، وليست شدة صوت فيزيائية معايرة.

## المصدر والرخصة

| الملف | المصدر وصاحبه | الرخصة |
|---|---|---|
| `drop.mp3` | [water drop 1.aif](https://freesound.org/people/beskhu/sounds/273870/) — beskhu؛ وصفه «a water drop» | CC0 1.0 |
| `pour.mp3` | [Pouring water bottles](https://commons.wikimedia.org/wiki/File:Pouring_water_bottles.ogg) — stephan، PDSounds398 | Public domain |
| `glass.mp3` | [497946](https://freesound.org/people/16FPanskaLipovska_Katerina/sounds/497946/) — 16FPanskaLipovska_Katerina؛ اصطدام كأسين حقيقيين | CC0 1.0 |
| `hammer.mp3` | [hammer on metal saw.wav](https://freesound.org/people/Pagey1969/sounds/566042/) — Pagey1969؛ مطرقة تضرب منشارًا معدنيًا | CC0 1.0 |
| `burner-loop.wav` | [cooking fire flame and gas](https://freesound.org/people/ventousawins/sounds/681413/) — ventousawins؛ لهب وغاز موقد مطبخ | CC0 1.0 |
| `switch-on.mp3` و`switch-off.mp3` | [Dipswitch on off](https://commons.wikimedia.org/wiki/File:Dipswitch_on_off.ogg) — stephan، PDSounds87؛ إعادة استعمال مقتطفات فيزيا لاب | Public domain |
| `slide-tripod.mp3` | [Metal legs guns and gizmos](https://commons.wikimedia.org/wiki/File:Metal_legs_guns_and_gizmos.ogg) — stephan، PDSounds529؛ انزلاق رجل حامل كاميرا، إعادة استعمال مقتطف فيزيا لاب | Public domain |

تثبت صفحات Freesound المذكورة رخصة [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) والسماح بالنسخ والتعديل والتوزيع حتى تجاريًا دون طلب إذن. استُخدمت المعاينات HQ الرسمية العامة التي يتيحها المصدر بصيغة MP3، ولا يُدّعى تنزيل أصول WAV/AIFF التي تتطلب تسجيل الدخول. تصريح [PD-pdsounds.org](https://commons.wikimedia.org/wiki/Template:PD-pdsounds.org) يذكر طرح أصحاب الملفات تسجيلاتهم في الملكية العامة. هذه ملفات Public domain وليست CC0؛ النسب هنا للتتبع.

## المعالجة وحدود الاستعمال

- المقتطفات أحادية 22050Hz وبسرعة تشغيل ثابتة1. MP3 عند48kb/s، وحلقة الموقد PCM16 WAV. قص وكسب محدود وتلاشٍ4ms للمقتطفات فقط؛ لا تركيب نغمات ولا بديل اصطناعي عند فشل التحميل.
- حلقة الموقد مأخوذة من8.00–10.08s، مع مزج دائري80ms لتصبح2s، وكسب+3dB؛ لا تغيّر درجة الصوت مع كمية المتفاعلات أو الحرارة الرمزية. يبدأ كسب التشغيل تدريجيًا خلال60ms.
- القطرة مقربة لارتطام قطرة بسائل، وليست تسجيل سحاحة كيميائية. الصب من زجاجة ماء مقرب لفعل نقل سائل. اصطدام الزجاج مقرب لتحريك القنطرة الزجاجية؛ ليس كل غمس زجاج صوت اصطدام. ضربة المنشار مقربة لفعل مطرقة على فلز، لا قياس صلابة العينة. انزلاق الحامل مقرب لحركة المكبس. المفتاح من جهاز آخر، والموقد من مطبخ، لا تسجيل مطابق للأجهزة المرسومة.
- تبقى حركة الذرات والروابط والأيونات وتغير اللون والترسيب بلا صوت مضاف. لا صوت مخصص للمصباح أو التيار أو التسخين الكهربائي. أزرار التشغيل والإيقاف والخطوة والتسجيل والاختيار المجرد صامتة. يتبع صوت الموقد اللهب المرسوم وتشغيل الحركة، ويتبع الطرق التلامس المرئي بعد فعل الطالب.
- استُبعد «Pressurized fire» رغم رخصته العامة لأن صاحبه يصفه بصوت بشري محاكى. فُحص أيضًا تسجيل تحريك سائل داخل زجاج CC0، ثم لم يُضمّن لعدم وجود قضيب تقليب فعلي مناسب في الأجهزة الحالية.
- تم التحقق HTTP من أوصاف المصادر ورخصها وفك الترميز والمدة والقمة والبصمات. لا يمثل ذلك قبولًا سمعيًا من أحمد؛ لم تُسجل مراجعة استماع بشرية لهذه المقتطفات في هذه الجولة.

## القياسات الرقمية

| الملف | مدة s | الحجم B | Peak / RMS dBFS |
|---|---:|---:|---|
| `drop.mp3` | 0.350 | 2734 | -3.89 / -27.25 |
| `pour.mp3` | 0.880 | 5868 | -8.38 / -30.28 |
| `glass.mp3` | 0.480 | 3517 | -9.64 / -30.09 |
| `hammer.mp3` | 0.650 | 4458 | -10.86 / -37.78 |
| `burner-loop.wav` | 2.000 | 88278 | -19.36 / -31.08 |

التحضير السابق للمفاتيح والانزلاق محفوظ في `reusedSources` و`reusedPreparation` داخل manifest. لم تُنشر تنزيلات خام أو صفحات HTML في مجلد الصوت.


## أصوات الأدوات والعمليات المضافة في ١٤ ديسمبر ٢٠٢٦

كل مقطع جديد مقتطف من تسجيل منشور بترخيص [CC0](https://creativecommons.org/publicdomain/zero/1.0/). استُعملت الحركة الفعلية لتحديد التوقيت. صوت تكسّر الصخور يقرّب تفتّت الخام في الكسّارة، وصوت السوائل والغازات من أدوات ومواد مماثلة. لا نستنتج من التسجيل شدة الظاهرة أو سرعة التفاعل.

تُحفظ أزمنة القطع والبصمات الخاصة بالأصل والنسخة النهائية في `manifest.json`. قُصّ كل ملف على حدة ورُشحت الترددات تحت ٧٥ هرتز وخُففت الحواف، مع دمج متدرج لحلقات الموقد. الصوت أحادي القناة بتردد أخذ عينات ٣٢ كيلوهرتز.

| مجموعة الملفات | المصدر | صاحب التسجيل |
|---|---|---|
| jaw | [200088_RossJuterbock_Marble herb grinder roll MSH-6.wav](https://freesound.org/people/RossJuterbock/sounds/543470/) | RossJuterbock |
| fracture | [Rock Smash](https://freesound.org/people/NeoSpica/sounds/512243/) | NeoSpica |
| fracture | [Kirkstall Rock Crumble .wav](https://freesound.org/people/rokenjocu/sounds/262118/) | rokenjocu |
| rubble | [PiedraDesmoronandose.wav](https://freesound.org/people/Trancox/sounds/391919/) | Trancox |
| rubble | [Gravel Pouring.wav](https://freesound.org/people/cartoonrob/sounds/588467/) | cartoonrob |
| ore | [Dropping Rocks](https://freesound.org/people/iwanPlays/sounds/567250/) | iwanPlays |
| sieve | [pour out gravel on the stairs.wav](https://freesound.org/people/Dalibor/sounds/34175/) | Dalibor |
| dust | [Sand slidding out of shovel slowly.wav](https://freesound.org/people/XfiXy8/sounds/467301/) | XfiXy8 |
| arc | [Welding_Electric Sparks.wav](https://freesound.org/people/weaveofkev/sounds/396240/) | weaveofkev |
| blast, burner | [cooking-gas-burner.wav](https://freesound.org/people/cynthia_1968/sounds/342637/) | cynthia_1968 |
| forge | [metal hammer on metal.wav](https://freesound.org/people/Pagey1969/sounds/566045/) | Pagey1969 |
| alloy | [Hammer metallic.wav](https://freesound.org/people/jedg/sounds/505955/) | jedg |
| magnet | [Metal Flap Magnet.flac](https://freesound.org/people/Slivinson/sounds/582620/) | Slivinson |
| scratch | [Best Sliding metal against Pipe.wav](https://freesound.org/people/Smukey9/sounds/415147/) | Smukey9 |
| rod | [Metal object sliding on wood surface](https://freesound.org/people/dynamique/sounds/368654/) | dynamique |
| transfer | [Drop_PipetteDripFast_7_SFX](https://freesound.org/people/hanasmusic/sounds/841488/) | hanasmusic |
| transfer | [Drop - Water](https://freesound.org/people/mattfinarelli/sounds/533146/) | mattfinarelli |
| acid, burette | [Dripping Water](https://freesound.org/people/eqavox/sounds/683343/) | eqavox |
| chloride, reagent | [Water Dripping](https://freesound.org/people/emilyws/sounds/414542/) | emilyws |
| halide | [Juliet Clarke dripping water .WAV](https://freesound.org/people/julietclarke/sounds/444193/) | julietclarke |
| barium, iron | [AAD WATER DRIPPING INTO WATER](https://freesound.org/people/AwenAudio/sounds/815419/) | AwenAudio |
| cation, distillate | [12. Single drops od water.wav](https://freesound.org/people/16G_Panska_Sand_Nikolas/sounds/498999/) | 16G_Panska_Sand_Nikolas |
| dilution | [Pouring water into a glass](https://freesound.org/people/ahamirikia/sounds/710550/) | ahamirikia |
| rinse | [Pouring water fast into a glass.wav](https://freesound.org/people/PlayPauseAndRewind/sounds/120527/) | PlayPauseAndRewind |
| beaker | [Water is Poured into a Glass](https://freesound.org/people/Mish7913/sounds/741348/) | Mish7913 |
| flask | [Pouring water into a glass](https://freesound.org/people/astonedf/sounds/841426/) | astonedf |
| filter | [trickle](https://freesound.org/people/sangtao/sounds/189672/) | sangtao |
| swirl | [Liquid Swirl.m4a](https://freesound.org/people/JalynCatbtg/sounds/593790/) | JalynCatbtg |
| bridge | [Wine Glass Clink2.m4a](https://freesound.org/people/RoyalRose/sounds/560267/) | RoyalRose |
| balance | [Wine Glass Clink1.m4a](https://freesound.org/people/RoyalRose/sounds/560299/) | RoyalRose |
| fizz | [Bubbles Gentle With Fizz.wav](https://freesound.org/people/murraysortz/sounds/192495/) | murraysortz |
| reaction | [Fizzy Drink.wav](https://freesound.org/people/Rehanjo/sounds/593601/) | Rehanjo |
| gas | [Water Bubbling or Gargling](https://freesound.org/people/Jofae/sounds/363150/) | Jofae |
| boil | [Boiling Liquid.wav](https://freesound.org/people/KidsCastTechy/sounds/42811/) | KidsCastTechy |
| condense | [Bubbling Cauldron Boiling](https://freesound.org/people/Qvantor/sounds/882271/) | Qvantor |
| flame | [Gas burner 01.wav](https://freesound.org/people/PegasusCZ/sounds/569332/) | PegasusCZ |
| lead-on | [Wall plug, electric socket](https://freesound.org/people/BigHoly/sounds/455274/) | BigHoly |
| probe-off, probe-on | [multimeter button clicks.wav](https://freesound.org/people/apanmax/sounds/516323/) | apanmax |
| supply-off, supply-on | [FlickingTheSwitch](https://freesound.org/people/JIM46_PLAYER.TXT/sounds/849697/) | JIM46_PLAYER.TXT |
| clip-on | [FX-metal tool-click 02-090720.wav](https://freesound.org/people/ra_gun/sounds/81266/) | ra_gun |
| battery-off, battery-on | [Brass_Switches_and_Levers_Steampunk/Dieslpunk](https://freesound.org/people/SoundsofTheMachine/sounds/797930/) | SoundsofTheMachine |
| relay-off, relay-on | [Switch On and Off](https://freesound.org/people/Tribunal01/sounds/759792/) | Tribunal01 |
| circuit-off, circuit-on | [Small Toggle Switch](https://freesound.org/people/loganzsound/sounds/877305/) | loganzsound |
| lead-off | [Metal radio plug](https://freesound.org/people/R2dxu/sounds/797795/) | R2dxu |
| clip-off | [metallic_clicks_taps_slides.flac](https://freesound.org/people/TreadheadRad/sounds/527799/) | TreadheadRad |

## مواضع الاستعمال

تُحمّل أدوات الدرس فقط بعد تفعيل الصوت. لثلاثة وأربعين درسًا مجموعات مخصصة من ١٢٦ مقطعًا مستخرجًا من ٤٥ تسجيلًا مرخّصًا. لا يصدر النموذج الجزيئي أو تغيّر اللون صوتًا. تبقى التسجيلات الثمانية الأقدم متاحة للمحرّك العام. يشمل بيان الملفات بصمات المقاطع وأزمنة القص.

في الكسّارة، يُسمع احتكاك الفكّين عند بدء الضغط، ثم تكسّر الحجارة قرب أقصى انغلاق، ثم هبوط الحصى. هذه تسجيلات لأفعال مشابهة تشرح حركة الجهاز. في المعايرة، يُسمع النقل عند وصول السائل، وتتابع السحاحة بقطرتين. ويرتبط الغليان في جهاز الارتجاع بالسوائل، وتغيب قطرات التكاثف عند إيقاف التبريد. تتبدل المقاطع مع تكرار الفعل في الدرس.
