const commons = 'https://commons.wikimedia.org/wiki/File:';
const alchemist = 'Alchemist-hp (www.pse-mendelejew.de)';
const freeArt = ['رخصة الفن الحر (FAL)', 'https://artlibre.org/licence/lal/en/'];

const specimens = {
  Sc: ['Scandium_sublimed_dendritic_and_1cm3_cube.jpg', alchemist, ...freeArt, 'سكانديوم بتفرعات بلورية ومكعب للمقارنة'],
  Ti: ['Titanium_metal.jpg', 'حكومة الولايات المتحدة', 'الملك العام', null, 'إسفنج فلزي من التيتانيوم'],
  V: ['Vanadium-bar.jpg', alchemist, 'CC BY-SA 2.0 DE', 'https://creativecommons.org/licenses/by-sa/2.0/de/', 'قضيب فاناديوم أظهر تحضير سطحه الحبيبات البلورية'],
  Cr: ['Chromium_crystals_and_1cm3_cube.jpg', alchemist, ...freeArt, 'بلورات كروم ومكعب للمقارنة'],
  Mn: ['Manganese_electrolytic_and_1cm3_cube.jpg', alchemist, ...freeArt, 'قطع منجنيز تأكسد سطحها في الهواء ومكعب للمقارنة'],
  Fe: ['Iron_element.jpg', 'W. Oelen', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/', 'قطع من الحديد الفلزي'],
  Co: ['Kobalt_electrolytic_and_1cm3_cube.jpg', alchemist, ...freeArt, 'عينات كوبلت منها مكعب للمقارنة'],
  Ni: ['Nickel_electrolytic_and_1cm3_cube.jpg', alchemist, ...freeArt, 'عقيدات نيكل ومكعب للمقارنة، وتظهر أملاح خضراء في بعض المسام'],
  Cu: ['Cu-Scheibe.JPG', alchemist, 'CC BY-SA 3.0 DE', 'https://creativecommons.org/licenses/by-sa/3.0/de/', 'قرص نحاس أظهر تحضير سطحه البنية البلورية'],
  Zn: ['Zinc_fragment_sublimed_and_1cm3_cube.jpg', alchemist, ...freeArt, 'عينات خارصين بأشكال بلورية ومكعب للمقارنة'],
};

export function elementPhoto(symbol) {
  const [file, author, license, licenseUrl, description] = specimens[symbol];
  return {
    url: new URL(`../assets/photos/element-${symbol.toLowerCase()}.jpg`, import.meta.url).href,
    source: commons + file,
    author,
    license,
    licenseUrl,
    description,
  };
}
