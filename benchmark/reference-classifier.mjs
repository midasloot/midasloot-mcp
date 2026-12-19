const SKU_CATEGORIES = [
  {
    id: "coffee-espresso",
    label: "Coffee & Espresso",
    queryMatchRe: /\b(espresso|barista\s+(?:express|pro|touch)|bambino|bes\d{3}|magnifica|ecam\d+|la\s+specialista|fellow\s+ode|baratza|encore\s+esp|moccamaster|kbgv|coffee\s+(?:maker|machine|grinder)|burr\s+grinder)\b/i,
    primaryUnitRe: /\b(espresso\s+(?:machine|maker)|barista\s+(?:express|pro|touch)|bambino(?:\s+plus)?|coffee\s+(?:maker|machine|brewer)|burr\s+grinder|coffee\s+grinder|magnifica|moccamaster|super-?automatic)\b/i,
    accessoryTrapRe: /\b(portafilter\s+(?:only|replacement)|bottomless\s+portafilter|naked\s+portafilter|filter\s+basket|espresso\s+basket|pressurized\s+basket|unpressurized\s+basket|water\s+filter(?:\s+pack|\s+cartridge|\s+replacement)?|descal(?:er|ing)\s+(?:powder|tablets?|solution|liquid)|cleaning\s+(?:tablets?|disc|kit)|dosing\s+(?:funnel|ring|cup)|wdt\s+tool|puck\s+screen|knock\s+box|tamping\s+mat|calibrated\s+tamper|coffee\s+tamper|shower\s+screen|group\s+head\s+gasket|silicone\s+gasket|steam\s+ring|steam\s+wand\s+tip|frothing\s+pitcher|milk\s+jug|glass\s+carafe\s+only|thermal\s+carafe\s+only|carafe\s+lid|filter\s+holder\s+only|hopper\s+lid|replacement\s+burr(?:s)?|ssp\s+burrs|single\s+dose\s+bellows|paper\s+filters?)\b/i,
    crossCategoryExclusionRe: /\b(smart\s+oven|air\s*fryer|toaster\s+oven|juicer|tea\s+(?:maker|infuser)|electric\s+kettle|blender|ice\s+cream\s+maker|kettle\s+only|vacuum|headphones)\b/i
  },
  {
    id: "vacuums-floor-care",
    label: "Vacuums & Floor Care",
    queryMatchRe: /\b(vacuum|dyson\s+v\d+|roborock|qrevo|s8\s+maxv|shark\s+stratos|iz\d{3}|bissell\s+little\s+green|carpet\s+cleaner|cordless\s+stick|robot\s+vacuum|roomba|floor\s+care)\b/i,
    primaryUnitRe: /\b(vacuum(?:\s+cleaner)?|cordless\s+(?:stick|vacuum)|robot\s+(?:vacuum|mop)|carpet\s+(?:cleaner|washer)|upholstery\s+cleaner|wet\s+dry\s+vacuum|little\s+green|qrevo|stratos)\b/i,
    accessoryTrapRe: /\b(replacement\s+(?:hepa\s+)?filter|hepa\s+filter\s+(?:pack|kit|set|replacement)|dust\s+bag(?:s)?|vacuum\s+bag(?:s)?|mop\s+pad(?:s)?|mop\s+cloth(?:es)?|side\s+brush(?:es)?|main\s+brush|roller\s+brush|brush\s*roll(?:er)?|brush\s*bar|cleaner\s+head\s+(?:only|replacement|attachment)|fluffy\s+optic\s+head\s+only|motorbar\s+head\s+only|torque\s+drive\s+head\s+only|extension\s+(?:hose|wand)|replacement\s+(?:hose|wand|battery|charger|dock|motor|bin|canister)|wall\s+(?:dock|mount|bracket)\s+only|floor\s+dok\s+only|trigger\s+lock|crevice\s+tool|upholstery\s+tool|pet\s+grooming\s+tool|cleaning\s+formula|cleaning\s+solution|hose\s+assembly|dirty\s+water\s+tank\s+only)\b/i,
    crossCategoryExclusionRe: /\b(supersonic|hair\s*dryer|airwrap|airstrait|corrale|purifier|humidifier|hot\s*\+\s*cool|tower\s+fan|heater|espresso|headphones|air\s*fryer)\b/i
  },
  {
    id: "kitchen-appliances",
    label: "Kitchen Appliances",
    queryMatchRe: /\b(creami|nc\d{3}|dualzone|dz\d{3}|air\s*fryer|stand\s+mixer|kitchenaid|ksm\d+|vitamix|e310|5200|instant\s+pot|duo\d{2}|smart\s+oven|bov\d{3}|blender|ice\s+cream\s+maker|pressure\s+cooker)\b/i,
    primaryUnitRe: /\b(ice\s+cream(?:\s+[\w&-]+){0,4}\s+maker|frozen\s+(?:treat|dessert)\s+maker|air\s*fryer|stand\s+mixer|countertop\s+mixer|blender|pressure\s+cooker|multi-?cooker|toaster\s+oven|smart\s+oven|convection\s+oven|instant\s+pot|vitamix)\b/i,
    accessoryTrapRe: /\b(motor\s+base|power\s+base|base\s+only|extra\s+pints?|pint\s+containers?|pints?\s+and\s+lids|4[\s-]?pack\s+pints?|outer\s+bowl\s+lid|creamify\s+paddle|paddle\s+blade|replacement\s+blade|air\s+fryer\s+(?:liners?|parchment|silicone\s+liners?|rack|skewer|basket\s+only|crisper\s+plate)|pasta\s+roller\s+attachment|ice\s+cream\s+maker\s+attachment|meat\s+grinder\s+attachment|spiralizer\s+attachment|shave\s+ice\s+attachment|pouring\s+shield|flex\s+edge\s+beater|dough\s+hook\s+only|wire\s+whip\s+only|stainless\s+steel\s+bowl\s+only|replacement\s+(?:container|pitcher|jar|lid|tamper|sealing\s+ring|gasket|inner\s+pot|steam\s+rack|crumb\s+tray|baking\s+pan)|silicone\s+sealing\s+ring|tempering\s+lid|cookbook\s+only|recipe\s+book)\b/i,
    crossCategoryExclusionRe: /\b(espresso\s+machine|coffee\s+maker|woodfire\s+outdoor\s+grill|vacuum|hair\s*dryer|2-slice\s+toaster|hand\s+blender|dishwasher|cordless\s+drill)\b/i
  },
  {
    id: "audio-headphones",
    label: "Audio & Headphones",
    queryMatchRe: /\b(headphones?|earbuds?|wh-?1000xm\d|wf-?1000xm\d|airpods|mtjv3|mqd83|mxp\d{2}|quietcomfort|qc\s*ultra|momentum\s*4|sonos\s+era|shokz|openrun|noise\s+cancelling|anc\s+headphones?)\b/i,
    primaryUnitRe: /\b(headphones?|over-?ear|earbuds?|true\s+wireless|airpods|smart\s+speaker|wireless\s+speaker|bone\s+conduction\s+headphones?|open-?ear\s+headphones?|headset)\b/i,
    accessoryTrapRe: /\b(ear\s*pads?|earpads?|ear\s*cushions?|ear\s*tips?|memory\s+foam\s+tips?|silicone\s+tips?|headband\s+(?:cover|pad|cushion|protector|replacement)|charging\s+case\s+only|case\s+only|replacement\s+(?:charging\s+)?case|protective\s+case|silicone\s+case|hard\s+(?:shell\s+)?(?:travel\s+|carrying\s+)?case|carrying\s+case\s+(?:for|only)|(?:left|right|single)\s+(?:earbud|airpod|earphone|pod|side)|(?:earbud|airpod)\s+only|replacement\s+(?:left|right)\s+(?:earbud|airpod)|audio\s+cable|aux\s+cable|charging\s+cable|usb-?c\s+cable|magnetic\s+charger\s+cable|headphone\s+stand|desk\s+stand|wall\s+mount\s+(?:for|only)|floor\s+stand\s+(?:for|only)|dust\s+guard|skin\s+decal|carabiner\s+case|anti-?lost\s+strap)\b/i,
    crossCategoryExclusionRe: /\b(bravia\s+tv|oled\s+tv|playstation|ps5|alpha\s+a7|mirrorless\s+camera|apple\s+watch|apple\s+tv|ipad|macbook|iphone|soundbar|subwoofer)\b/i
  },
  {
    id: "tvs-monitors",
    label: "TVs & Monitors",
    queryMatchRe: /\b(oled\s*tv|lg\s+c4|oled\d{2}c4|samsung\s+s90d|qn\d{2}s90d|ultrasharp|u2723qe|alienware\s+aw3423|ultragear|27gs95qe|studio\s+display|4k\s+monitor|gaming\s+monitor|qd-?oled|television)\b/i,
    primaryUnitRe: /\b(oled\s+(?:4k\s+)?(?:smart\s+)?tv|smart\s+tv|television|4k\s+monitor|gaming\s+monitor|curved\s+monitor|ultrawide\s+monitor|studio\s+display|qd-?oled\s+(?:tv|monitor)|computer\s+monitor|display\s+monitor)\b/i,
    accessoryTrapRe: /\b(tv\s+wall\s+mount|wall\s+mount\s+bracket|vesa\s+(?:mount|adapter|arm)|monitor\s+(?:arm|stand|riser)\s+(?:only|for)|replacement\s+(?:remote|stand|legs|base|power\s+cord|power\s+board|main\s+board|t-?con\s+board)|magic\s+remote\s+(?:only|for|replacement)|solarcell\s+remote|remote\s+control\s+(?:only|for|replacement)|hdmi\s+2\.1\s+cable|displayport\s+cable|thunderbolt\s+cable|anti-?glare\s+screen\s+protector|privacy\s+screen|dust\s+cover|led\s+backlight\s+strip|bias\s+lighting|tilt-?adjustable\s+stand\s+only|calibration\s+sensor)\b/i,
    crossCategoryExclusionRe: /\b(galaxy\s+s\d{2}|galaxy\s+tab|galaxy\s+watch|bespoke\s+jet|washtower|refrigerator|cordzero|soundbar|laptop|desktop\s+pc|macbook|ipad)\b/i
  },
  {
    id: "laptops-tablets",
    label: "Laptops & Tablets",
    queryMatchRe: /\b(macbook\s+(?:air|pro)|ipad\s+(?:air|pro|mini)|dell\s+xps|thinkpad\s+x1|galaxy\s+tab\s+s9|sm-?x\d{3}|laptop|notebook|tablet)\b/i,
    primaryUnitRe: /\b(macbook(?:\s+(?:air|pro))?|ipad(?:\s+(?:air|pro|mini))?|laptop|notebook|ultrabook|thinkpad|galaxy\s+tab|tablet|2-in-1\s+pc)\b/i,
    accessoryTrapRe: /\b(laptop\s+(?:sleeve|bag|case|backpack|stand|cooling\s+pad)|hardshell\s+case|hard\s+shell\s+case|protective\s+(?:case|cover|folio)|folio\s+(?:case|cover)|keyboard\s+case|magic\s+keyboard\s+(?:only|for)|apple\s+pencil|s\s+pen\s+(?:only|replacement)|screen\s+protector|tempered\s+glass|privacy\s+filter|keyboard\s+cover|skin\s+decal|usb-?c\s+(?:hub|dock|charger|adapter|cable)|magsafe\s+(?:3\s+)?(?:charger|cable)|power\s+adapter|ac\s+adapter|replacement\s+(?:battery|screen|lcd|digitizer|fan|keyboard|trackpad)|trackpad\s+protector|webcam\s+cover)\b/i,
    crossCategoryExclusionRe: /\b(iphone|airpods|apple\s+watch|apple\s+tv|studio\s+display|monitor|desktop\s+tower|gaming\s+chair|printer|smartwatch|galaxy\s+buds|galaxy\s+s\d{2})\b/i
  },
  {
    id: "power-tools-batteries",
    label: "Power Tools & Batteries",
    queryMatchRe: /\b(dewalt\s+dc[df]\d{3}|milwaukee\s+m18|2904-2[02]|2953-2[02]|makita\s+xsh\d{2}|ryobi\s+pbl\w+|bosch\s+gex18v|hammer\s+drill|impact\s+driver|circular\s+saw|orbital\s+sander|power\s+tool)\b/i,
    primaryUnitRe: /\b(hammer\s+drill|drill\/driver|drill\s+driver|impact\s+driver|circular\s+saw|orbital\s+sander|random\s+orbit\s+sander|combo\s+kit|drill\s+kit|driver\s+kit|saw\s+kit)\b/i,
    accessoryTrapRe: /\b(replacement\s+battery|battery\s+pack\s+(?:only|for)|2-?pack\s+batteries|charger\s+(?:only|for)|rapid\s+charger|dual\s+port\s+charger|drill\s+bit\s+set|impact\s+bit\s+set|driver\s+bit\s+set|saw\s+blade(?:s)?(?:\s+only|\s+pack)?|sanding\s+discs?|sandpaper\s+pack|dust\s+bag\s+only|tool\s+bag\s+only|carrying\s+bag\s+only|hard\s+case\s+only|packout\s+(?:case|box|organizer)|belt\s+(?:clip|hook)|bit\s+holder|chuck\s+replacement|side\s+handle\s+only|wall\s+mount\s+holder|battery\s+adapter)\b/i,
    crossCategoryExclusionRe: /\b(bluetooth\s+speaker|jobsite\s+radio|heated\s+jacket|cooler|work\s+light|flashlight|leaf\s+blower|lawn\s+mower|vacuum|headphones)\b/i
  },
  {
    id: "smart-home-security",
    label: "Smart Home & Security",
    queryMatchRe: /\b(switchbot\s+hub|unifi\s+dream\s+machine|udm-?pro|synology|ds\d{3}\+?|ecobee\s+smart\s+thermostat|arlo\s+pro|ring\s+battery\s+doorbell|philips\s+hue\s+bridge|smart\s+thermostat|video\s+doorbell|nas\s+enclosure)\b/i,
    primaryUnitRe: /\b(smart\s+hub|hub\s*2|dream\s+machine|network\s+gateway|diskstation|nas(?:\s+enclosure)?|smart\s+thermostat|security\s+camera|spotlight\s+camera|video\s+doorbell|battery\s+doorbell|hue\s+bridge)\b/i,
    accessoryTrapRe: /\b(remote\s+(?:control\s+)?(?:only|for)|wall\s+plate|trim\s+kit|corner\s+kit|angle\s+mount|wedge\s+mount|no-?drill\s+mount|anti-?theft\s+mount|solar\s+panel\s+(?:charger|for|only)|replacement\s+battery|quick\s+release\s+battery|chime\s+(?:pro\s+)?only|power\s+adapter|usb\s+power\s+cable|magnetic\s+charging\s+cable|silicone\s+skin|weatherproof\s+cover|rack\s+mount\s+ears|drive\s+tray|hdd\s+caddy|ram\s+upgrade\s+module|nvme\s+ssd\s+only|smartsensor\s+(?:2-?pack|only)|dimmer\s+switch\s+only|light\s+strip\s+extension|doorbell\s+transformer)\b/i,
    crossCategoryExclusionRe: /\b(robot\s+vacuum|curtain\s+3|lock\s+pro|smart\s+lock|air\s+purifier|light\s+bulb\s+4-?pack|coffee\s+maker|headphones|cordless\s+drill|hammer\s+drill)\b/i
  },
  {
    id: "cameras-drones",
    label: "Cameras & Drones",
    queryMatchRe: /\b(sony\s+(?:alpha\s+)?a7|ilce-?7m4|fujifilm\s+x100vi|canon\s+eos\s+r6|dji\s+mini\s+4\s+pro|osmo\s+pocket\s+3|gopro\s+hero\s*13|insta360\s+x4|mirrorless\s+camera|action\s+camera|camera\s+drone)\b/i,
    primaryUnitRe: /\b(mirrorless\s+camera|digital\s+camera|camera\s+body|compact\s+camera|drone|quadcopter|gimbal\s+camera|pocket\s+camera|action\s+camera|360\s+camera|hero\s*13|x100vi|a7\s*iv|r6\s+mark\s+ii)\b/i,
    accessoryTrapRe: /\b(replacement\s+(?:battery|propellers?|blades?)|intelligent\s+flight\s+battery|enduro\s+battery|battery\s+charging\s+hub|nd\s+filter\s+set|uv\s+filter|lens\s+hood|lens\s+cap|screen\s+protector|tempered\s+glass|camera\s+cage|l-?bracket|thumb\s+grip|leather\s+half\s+case|carrying\s+case\s+(?:for|only)|hard\s+case\s+(?:for|only)|waterproof\s+housing|dive\s+case|invisible\s+selfie\s+stick|tripod\s+(?:for|only)|chest\s+mount|head\s+strap|sd\s+card\s+only|microsd\s+card|landing\s+pad|propeller\s+guard|gimbal\s+protector|remote\s+controller\s+only|rc\s*2\s+controller\s+only|neck\s+strap|hot\s+shoe\s+cover)\b/i,
    crossCategoryExclusionRe: /\b(pixma\s+printer|inkjet\s+printer|selphy\s+printer|bravia\s+tv|headphones|portable\s+power\s+station|wireless\s+microphone\s+system|dji\s+mic\s+2|playstation|smartwatch|dash\s+cam(?:era)?)\b/i
  },
  {
    id: "fitness-recovery",
    label: "Fitness & Recovery",
    queryMatchRe: /\b(theragun|garmin\s+(?:forerunner|fenix)|oura\s+ring|bowflex\s+selecttech|concept2\s+rowerg|normatec|massage\s+gun|gps\s+running\s+watch|adjustable\s+dumbbells?|rowing\s+machine|compression\s+boots?)\b/i,
    primaryUnitRe: /\b(massage\s+gun|percussion\s+massager|theragun|gps\s+(?:running\s+|multisport\s+)?(?:smart)?watch|smart\s+ring|oura\s+ring|adjustable\s+dumbbells?|rowing\s+machine|rowerg|compression\s+(?:system|boots?)|normatec)\b/i,
    accessoryTrapRe: /\b(sizing\s+kit|ring\s+sizer|charging\s+(?:dock|cradle|cable|puck)\s+(?:only|for)|watch\s+band|silicone\s+strap|nylon\s+band|screen\s+protector|bumper\s+case|replacement\s+(?:attachment|head|tip|battery|charger|hose|boot\s+only|seat\s+pad|handle|chain)|dumbbell\s+stand\s+(?:only|for)|media\s+rack\s+only|pm5\s+(?:performance\s+)?monitor\s+only|carrying\s+case\s+(?:only|for)|travel\s+case\s+(?:only|for)|floor\s+mat\s+(?:only|for)|heart\s+rate\s+strap\s+only)\b/i,
    crossCategoryExclusionRe: /\b(drivesmart|gps\s+navigator|dash\s+cam|fishfinder|treadmill|elliptical|espresso|headphones|laptop)\b/i
  },
  {
    id: "lawn-outdoor",
    label: "Lawn & Outdoor",
    queryMatchRe: /\b(ego\s+(?:power\+?\s+)?(?:lm\d{4}|lb\d{4})|weber\s+genesis|traeger\s+pro\s*575|yeti\s+tundra|jackery\s+explorer|ecoflow\s+delta|lawn\s+mower|leaf\s+blower|gas\s+grill|pellet\s+grill|hard\s+cooler|portable\s+power\s+station)\b/i,
    primaryUnitRe: /\b(lawn\s+mower|self-?propelled\s+mower|leaf\s+blower|cordless\s+blower|gas\s+grill|pellet\s+grill|smoker\s+grill|hard\s+cooler|rotomolded\s+cooler|portable\s+(?:battery\s+)?power\s+station|solar\s+generator)\b/i,
    accessoryTrapRe: /\b(grill\s+cover|mower\s+cover|protective\s+cover|carrying\s+bag\s+(?:only|for)|replacement\s+(?:blade|blades|grates?|flavorizer\s+bars?|burner\s+tubes?|igniter|meat\s+probe|drip\s+tray\s+liners?|bucket\s+liners?|gasket|drain\s+plug|latch|battery|charger)|wood\s+pellets?\s+bag|dry\s+goods\s+basket|cooler\s+divider|seat\s+cushion\s+(?:only|for)|tie-?down\s+kit|ice\s+pack|solar\s+panel\s+(?:only|for)|solarsaga\s+100w\s+(?:only|panel)|extra\s+battery\s+(?:only|module)|expansion\s+battery|car\s+charging\s+cable|gutter\s+attachment|flat\s+nozzle\s+attachment|mulching\s+plug|grass\s+bag\s+only|chimney\s+starter|grill\s+brush|tongs)\b/i,
    crossCategoryExclusionRe: /\b(rambler\s+\d+\s*oz|tumbler|dog\s+bowl|camino\s+carryall|chainsaw|snow\s+blower|string\s+trimmer|hedge\s+trimmer|headphones|laptop|espresso)\b/i
  },
  {
    id: "office-ergonomics",
    label: "Office & Ergonomics",
    queryMatchRe: /\b(herman\s+miller\s+aeron|steelcase\s+leap|mx\s+master\s+3s|keychron\s+q1|flexispot\s+e7|brother\s+hl-?l\d{4}|benq\s+screenbar|ergonomic\s+(?:office\s+)?chair|standing\s+desk|mechanical\s+keyboard|laser\s+printer|monitor\s+light\s+bar)\b/i,
    primaryUnitRe: /\b(office\s+chair|task\s+chair|ergonomic\s+chair|aeron\s+chair|leap\s+(?:v2\s+)?chair|wireless\s+mouse|ergonomic\s+mouse|mechanical\s+keyboard|standing\s+desk|laser\s+printer|monitor\s+light\s+bar|screenbar)\b/i,
    accessoryTrapRe: /\b(headrest\s+(?:only|for|attachment)|atlas\s+headrest|replacement\s+(?:arm\s*pads?|armrests?|casters?|wheels?|gas\s+cylinder|lumbar\s+(?:pad|support)|seat\s+mesh|keycaps?|switches?|mouse\s+feet|skates|receiver|dongle|drum\s+unit|toner\s+cartridge)|toner\s+cartridge|high\s+yield\s+toner|tn\d{3}\s+toner|dr\d{3}\s+drum|bolt\s+usb\s+receiver\s+only|logi\s+bolt\s+receiver|travel\s+case\s+(?:only|for)|carrying\s+case\s+(?:only|for)|grip\s+tape|wrist\s+rest\s+(?:only|for)|coiled\s+cable|cable\s+management\s+tray|under-?desk\s+drawer|keyboard\s+tray|anti-?fatigue\s+mat|wireless\s+controller\s+only|webcam\s+accessory\s+mount|desk\s+pad|mouse\s+pad)\b/i,
    crossCategoryExclusionRe: /\b(nelson\s+bubble\s+lamp|eames\s+lounge|mx\s+keys\s+s|brio\s+4k\s+webcam|yeti\s+microphone|gaming\s+monitor|laptop|espresso\s+machine|vacuum)\b/i
  }
];
const SKU_PRODUCT_FAMILIES = [
  // -------------------- 1. COFFEE & ESPRESSO (8) --------------------
  {
    id: "breville-barista-express-bes870xl",
    categoryId: "coffee-espresso",
    brand: "Breville",
    canonicalName: "Breville Barista Express Espresso Machine (BES870XL)",
    queryMatchRe: /\b(?:breville\s+)?(?:barista\s+express|bes870\w*)\b/i,
    queryExcludeRe: /\b(?:impress|bes876)\b/i,
    offerIdentityRe: /\b(?:barista\s+express|bes870)\b/i,
    modelCodes: ["BES870XL", "BES870BSS", "BES870CBXL", "BES870"],
    minNewPriceUsd: 420,
    minRefurbPriceUsd: 260,
    typicalMsrpUsd: 749.95,
    siblingConflicts: [
      { label: "Breville Barista Express Impress (BES876)", matchRe: /\b(?:impress|bes876)\b/i },
      { label: "Breville Barista Pro (BES878)", matchRe: /\b(?:barista\s+pro|bes878)\b/i },
      { label: "Breville Barista Touch (BES880/BES881)", matchRe: /\b(?:barista\s+touch|bes880|bes881)\b/i },
      { label: "Breville Bambino Plus (BES500)", matchRe: /\b(?:bambino\s+plus|bes500)\b/i },
      { label: "Breville Bambino (BES450)", matchRe: /\b(?:bambino|bes450)\b/i },
      { label: "Breville Dual Boiler (BES920XL)", matchRe: /\b(?:dual\s+boiler|bes920)\b/i },
      { label: "220V/240V Non-US Voltage Variant (BES870E)", matchRe: /\b(?:bes870e|220v|230v|240v|eu\s+plug|uk\s+plug)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Extended espresso bundle/kit for standalone machine query",
        queryExcludeRe: /\b(?:bundle|combo|kit|\+)\b/i,
        offerRe: /\b(?:bundle|combo|starter\s+pack|\+\s*(?:smart\s+grinder|knock\s+box|scale|beans|frothing\s+kit))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:smart\s+oven|bov\d{3}|air\s*fryer|juicer|tea\s+maker|kettle|waffle\s+maker|toaster)\b/i
  },
  {
    id: "breville-barista-pro-bes878",
    categoryId: "coffee-espresso",
    brand: "Breville",
    canonicalName: "Breville Barista Pro Espresso Machine (BES878)",
    queryMatchRe: /\b(?:breville\s+)?(?:barista\s+pro|bes878\w*)\b/i,
    offerIdentityRe: /\b(?:barista\s+pro|bes878)\b/i,
    modelCodes: ["BES878BSS", "BES878BTR", "BES878"],
    minNewPriceUsd: 520,
    minRefurbPriceUsd: 340,
    typicalMsrpUsd: 849.95,
    siblingConflicts: [
      { label: "Breville Barista Express (BES870XL)", matchRe: /\b(?:barista\s+express|bes870|bes876)\b/i },
      { label: "Breville Barista Touch (BES880/BES881)", matchRe: /\b(?:barista\s+touch|bes880|bes881)\b/i },
      { label: "Breville Bambino / Plus (BES450/BES500)", matchRe: /\b(?:bambino|bes450|bes500)\b/i },
      { label: "220V/240V Non-US Voltage Variant", matchRe: /\b(?:220v|230v|240v|eu\s+plug|uk\s+plug)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:smart\s+oven|bov\d{3}|air\s*fryer|juicer|tea\s+maker|toaster)\b/i
  },
  {
    id: "breville-bambino-plus-bes500",
    categoryId: "coffee-espresso",
    brand: "Breville",
    canonicalName: "Breville Bambino Plus Espresso Machine (BES500)",
    queryMatchRe: /\b(?:breville\s+)?(?:bambino\s+plus|bes500\w*)\b/i,
    offerIdentityRe: /\b(?:bambino\s+plus|bes500)\b/i,
    modelCodes: ["BES500BSS", "BES500BTR", "BES500"],
    minNewPriceUsd: 330,
    minRefurbPriceUsd: 200,
    typicalMsrpUsd: 499.95,
    siblingConflicts: [
      { label: "Breville Bambino Base Model (BES450)", matchRe: /\bbes450\b/i },
      { label: "Breville Barista Express/Pro/Touch", matchRe: /\b(?:barista\s+(?:express|pro|touch)|bes870|bes876|bes878|bes880|bes881)\b/i },
      { label: "220V/240V Non-US Voltage Variant", matchRe: /\b(?:220v|230v|240v|eu\s+plug|uk\s+plug)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:smart\s+oven|bov\d{3}|air\s*fryer|juicer|toaster|kettle)\b/i
  },
  {
    id: "breville-bambino-bes450",
    categoryId: "coffee-espresso",
    brand: "Breville",
    canonicalName: "Breville Bambino Espresso Machine (BES450)",
    queryMatchRe: /\b(?:breville\s+)?(?:bambino|bes450\w*)\b/i,
    queryExcludeRe: /\b(?:plus|bes500)\b/i,
    offerIdentityRe: /\b(?:bambino|bes450)\b/i,
    modelCodes: ["BES450BSS", "BES450"],
    minNewPriceUsd: 190,
    minRefurbPriceUsd: 120,
    typicalMsrpUsd: 299.95,
    siblingConflicts: [
      { label: "Breville Bambino Plus (BES500)", matchRe: /\b(?:bambino\s+plus|bes500)\b/i },
      { label: "Breville Barista Express/Pro/Touch", matchRe: /\b(?:barista\s+(?:express|pro|touch)|bes870|bes876|bes878|bes880)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:smart\s+oven|bov\d{3}|air\s*fryer|juicer|tea\s+(?:maker|infuser)|electric\s+kettle|toaster)\b/i
  },
  {
    id: "delonghi-magnifica-evo",
    categoryId: "coffee-espresso",
    brand: "De'Longhi",
    brandAliases: ["delonghi", "de'longhi", "de longhi"],
    canonicalName: "De'Longhi Magnifica Evo Automatic Espresso Machine (ECAM29084SB)",
    queryMatchRe: /\b(?:de'?longhi\s+)?(?:magnifica\s+evo|ecam290\w*)\b/i,
    offerIdentityRe: /\b(?:magnifica\s+evo|ecam290)\b/i,
    modelCodes: ["ECAM29084SB", "ECAM29043SB", "ECAM290"],
    minNewPriceUsd: 420,
    minRefurbPriceUsd: 270,
    typicalMsrpUsd: 799.95,
    siblingConflicts: [
      { label: "De'Longhi Magnifica Start (ECAM220)", matchRe: /\b(?:magnifica\s+start|ecam220|ecam221)\b/i },
      { label: "De'Longhi Dinamica / Plus", matchRe: /\b(?:dinamica|ecam350|ecam370)\b/i },
      { label: "De'Longhi La Specialista", matchRe: /\b(?:la\s+specialista|ec9355|ec9665|ec9865)\b/i },
      { label: "De'Longhi Stilosa / Dedica", matchRe: /\b(?:stilosa|dedica|ec260|ec685)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:portable\s+air\s+conditioner|space\s+heater|dehumidifier|oil-?filled\s+radiator|toaster\s+oven)\b/i
  },
  {
    id: "fellow-ode-gen2",
    categoryId: "coffee-espresso",
    brand: "Fellow",
    canonicalName: "Fellow Ode Brew Grinder Gen 2",
    queryMatchRe: /\bfellow\s+ode\s*(?:brew\s+grinder\s*)?(?:gen\s*2|generation\s*2|2nd\s*gen)\b/i,
    offerIdentityRe: /\bode\b.*\b(?:gen\s*2|generation\s*2|2nd\s*gen)\b|\b(?:gen\s*2|generation\s*2)\b.*\bode\b/i,
    modelCodes: ["ODEGEN2", "A1212MB"],
    minNewPriceUsd: 220,
    minRefurbPriceUsd: 150,
    typicalMsrpUsd: 345,
    siblingConflicts: [
      { label: "Fellow Ode Gen 1", matchRe: /\b(?:gen\s*1|generation\s*1|1st\s*gen)\b/i },
      { label: "Fellow Opus Conical Burr Grinder", matchRe: /\bopus\b/i },
      { label: "Fellow Stagg EKG Kettle", matchRe: /\b(?:stagg|ekg|corvo|kettle)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:stagg\s+ekg|electric\s+kettle|carter\s+move\s+mug|atmos\s+canister|aiden\s+brewer)\b/i
  },
  {
    id: "baratza-encore-esp",
    categoryId: "coffee-espresso",
    brand: "Baratza",
    canonicalName: "Baratza Encore ESP Conical Burr Grinder (ZCG495)",
    queryMatchRe: /\b(?:baratza\s+)?(?:encore\s+esp|zcg495\w*)\b/i,
    offerIdentityRe: /\b(?:encore\s+esp|zcg495)\b/i,
    modelCodes: ["ZCG495BLK", "ZCG495WHT", "ZCG495"],
    minNewPriceUsd: 130,
    minRefurbPriceUsd: 90,
    typicalMsrpUsd: 199.95,
    siblingConflicts: [
      { label: "Classic Baratza Encore (ZCG485, non-ESP)", matchRe: /\bzcg485\b/i },
      { label: "Baratza Virtuoso+ (ZCG587)", matchRe: /\b(?:virtuoso|zcg587)\b/i },
      { label: "Baratza Sette 270 / 30", matchRe: /\bsette\b/i }
    ]
  },
  {
    id: "technivorm-moccamaster-kbgv",
    categoryId: "coffee-espresso",
    brand: "Technivorm",
    brandAliases: ["technivorm", "moccamaster"],
    canonicalName: "Technivorm Moccamaster KBGV Select 10-Cup Coffee Maker",
    queryMatchRe: /\b(?:technivorm\s+)?moccamaster\s+kbgv(?:\s+select)?\b|\b53941\b/i,
    offerIdentityRe: /\b(?:kbgv|5394\d|5395\d)\b/i,
    modelCodes: ["KBGV", "53941", "53948"],
    minNewPriceUsd: 220,
    minRefurbPriceUsd: 150,
    typicalMsrpUsd: 359,
    siblingConflicts: [
      { label: "Moccamaster KBT Thermal (53923)", matchRe: /\b(?:kbt|kbgt|53923)\b/i },
      { label: "Moccamaster Cup-One (69212)", matchRe: /\b(?:cup[\s-]?one|69212)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:km5\b.*grinder|burr\s+coffee\s+grinder)\b/i
  },
  // -------------------- 2. VACUUMS & FLOOR CARE (8) --------------------
  {
    id: "dyson-v15-detect",
    categoryId: "vacuums-floor-care",
    brand: "Dyson",
    canonicalName: "Dyson V15 Detect Cordless Vacuum",
    queryMatchRe: /\bdyson\s+v15\s+detect\b|\bdyson\s+v15\b/i,
    queryExcludeRe: /\b(?:v15s|submarine)\b/i,
    offerIdentityRe: /\bv15\b/i,
    modelCodes: ["V15DETECT", "V15"],
    minNewPriceUsd: 380,
    minRefurbPriceUsd: 240,
    typicalMsrpUsd: 749.99,
    siblingConflicts: [
      { label: "Dyson V15s Detect Submarine (wet roller)", matchRe: /\b(?:v15s|submarine)\b/i },
      { label: "Dyson Gen5detect / Gen5outsize", matchRe: /\bgen5(?:detect|outsize)?\b/i },
      { label: "Dyson V12 Detect Slim", matchRe: /\bv12\b/i },
      { label: "Dyson V11 / V10 / V8 / V7", matchRe: /\b(?:v11|v10|v8|v7|ball\s+animal|outsize)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Extended Dyson Complete / Absolute / + Floor Dok bundle",
        queryExcludeRe: /\b(?:complete|absolute|extra|dok|dock|bundle|plus|\+)\b/i,
        offerRe: /\b(?:complete|absolute|detect\+|extra|\+\s*(?:floor\s*)?dok|with\s+(?:floor\s*)?dok|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:supersonic|airwrap|corrale|airstrait|hair\s*dryer|styler|purifier|humidifier|hot\s*\+\s*cool|fan|heater|zone\s+headphones)\b/i
  },
  {
    id: "dyson-v15s-submarine",
    categoryId: "vacuums-floor-care",
    brand: "Dyson",
    canonicalName: "Dyson V15s Detect Submarine Wet & Dry Vacuum",
    queryMatchRe: /\bdyson\s+v15s\b|\bv15s\s+(?:detect\s+)?submarine\b/i,
    offerIdentityRe: /\b(?:v15s|submarine)\b/i,
    modelCodes: ["V15SSUBMARINE", "V15S"],
    minNewPriceUsd: 520,
    minRefurbPriceUsd: 340,
    typicalMsrpUsd: 949.99,
    siblingConflicts: [
      { label: "Standard Dyson V15 Detect (dry only)", matchRe: /\bv15\s+detect\b(?!.*\bsubmarine\b)/i },
      { label: "Dyson WashG1", matchRe: /\bwashg1\b/i },
      { label: "Dyson V12 / V11 / V8 / Gen5", matchRe: /\b(?:v12|v11|v10|v8|gen5)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:supersonic|airwrap|corrale|airstrait|hair\s*dryer|purifier|humidifier|fan|heater)\b/i
  },
  {
    id: "dyson-v11",
    categoryId: "vacuums-floor-care",
    brand: "Dyson",
    canonicalName: "Dyson V11 Cordless Vacuum",
    queryMatchRe: /\bdyson\s+v11\b/i,
    offerIdentityRe: /\bv11\b/i,
    modelCodes: ["V11"],
    minNewPriceUsd: 290,
    minRefurbPriceUsd: 180,
    typicalMsrpUsd: 569.99,
    siblingConflicts: [
      { label: "Dyson V15 / V12 / V10 / V8 / Gen5", matchRe: /\b(?:v15s?|v12|v10|v8|v7|gen5)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:supersonic|airwrap|corrale|airstrait|hair\s*dryer|purifier|humidifier|fan)\b/i
  },
  {
    id: "dyson-v8",
    categoryId: "vacuums-floor-care",
    brand: "Dyson",
    canonicalName: "Dyson V8 Cordless Vacuum",
    queryMatchRe: /\bdyson\s+v8\b/i,
    offerIdentityRe: /\bv8\b/i,
    modelCodes: ["V8"],
    minNewPriceUsd: 210,
    minRefurbPriceUsd: 130,
    typicalMsrpUsd: 469.99,
    siblingConflicts: [
      { label: "Dyson V15 / V12 / V11 / V10 / V7 / Gen5", matchRe: /\b(?:v15s?|v12|v11|v10|v7|gen5)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:supersonic|airwrap|corrale|airstrait|hair\s*dryer|purifier|humidifier|fan)\b/i
  },
  {
    id: "roborock-qrevo-s",
    categoryId: "vacuums-floor-care",
    brand: "Roborock",
    canonicalName: "Roborock Qrevo S Robot Vacuum and Mop",
    queryMatchRe: /\broborock\s+q\s*revo\s+s\b/i,
    offerIdentityRe: /\bq\s*revo\s+s\b/i,
    modelCodes: ["QREVOS"],
    minNewPriceUsd: 380,
    minRefurbPriceUsd: 260,
    typicalMsrpUsd: 799.99,
    siblingConflicts: [
      { label: "Roborock Qrevo Master / MaxV / Pro / Plus / Curv", matchRe: /\bq\s*revo\s+(?:master|maxv|pro|plus|curv|edge|slim)\b/i },
      { label: "Roborock S8 / S7 / Q5 / Q7 / Q8 Series", matchRe: /\b(?:s8\s*(?:maxv|pro)?|s7\s*max|q5\s*pro|q7\s*max|q8\s*max)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:dyad\s+pro|flexi\s+pro|wet\s+dry\s+stick|cordless\s+stick\s+vacuum|washer\s+dryer)\b/i
  },
  {
    id: "roborock-s8-maxv-ultra",
    categoryId: "vacuums-floor-care",
    brand: "Roborock",
    canonicalName: "Roborock S8 MaxV Ultra Robot Vacuum and Mop",
    queryMatchRe: /\broborock\s+s8\s+maxv\s+ultra\b/i,
    offerIdentityRe: /\bs8\s+maxv\s+ultra\b/i,
    modelCodes: ["S8MAXVULTRA"],
    minNewPriceUsd: 899,
    minRefurbPriceUsd: 620,
    typicalMsrpUsd: 1799.99,
    siblingConflicts: [
      { label: "Roborock S8 Pro Ultra / S8 Max Ultra / S8+", matchRe: /\bs8\s+(?:pro\s+ultra|max\s+ultra|plus|\+)\b/i },
      { label: "Roborock Qrevo Series", matchRe: /\bq\s*revo\b/i },
      { label: "Roborock S7 / Q5 / Q8 Series", matchRe: /\b(?:s7|q5|q7|q8)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:dyad\s+pro|flexi\s+pro|cordless\s+stick)\b/i
  },
  {
    id: "shark-stratos-iz862h",
    categoryId: "vacuums-floor-care",
    brand: "Shark",
    brandAliases: ["shark", "sharkninja"],
    canonicalName: "Shark Stratos Cordless Vacuum (IZ862H)",
    queryMatchRe: /\b(?:shark\s+)?(?:stratos\s+cordless|iz862h)\b/i,
    offerIdentityRe: /\b(?:iz862h|stratos\s+cordless)\b/i,
    modelCodes: ["IZ862H"],
    minNewPriceUsd: 199,
    minRefurbPriceUsd: 120,
    typicalMsrpUsd: 499.99,
    siblingConflicts: [
      { label: "Shark Stratos Upright (AZ3002)", matchRe: /\b(?:az3002|upright\s+vacuum)\b/i },
      { label: "Shark Vertex / Pro / Detect Pro Cordless", matchRe: /\b(?:iz682h|iz562h|iw3511|iw1111|vertex|detect\s+pro|navigator|nv352)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:flexstyle|speedstyle|hair\s*dryer|air\s+purifier|hydrovac|steam\s+mop|cryoglow)\b/i
  },
  {
    id: "bissell-little-green-1400b",
    categoryId: "vacuums-floor-care",
    brand: "Bissell",
    canonicalName: "BISSELL Little Green Multi-Purpose Portable Carpet Cleaner (1400B)",
    queryMatchRe: /\bbissell\s+little\s+green\b|\b1400b\b/i,
    queryExcludeRe: /\b(?:proheat|hydrosteam|pet\s+pro|2513|3618|3353|2891)\b/i,
    offerIdentityRe: /\b(?:little\s+green|1400b)\b/i,
    modelCodes: ["1400B", "1400M"],
    minNewPriceUsd: 70,
    minRefurbPriceUsd: 45,
    typicalMsrpUsd: 123.59,
    siblingConflicts: [
      { label: "BISSELL Little Green ProHeat (2513G)", matchRe: /\b(?:proheat|2513\w*)\b/i },
      { label: "BISSELL Little Green HydroSteam (3618)", matchRe: /\b(?:hydrosteam|3618\w*)\b/i },
      { label: "BISSELL Little Green Pet Pro (3907/2891)", matchRe: /\b(?:pet\s+pro|3907\w*|2891\w*|spotclean\s+pro|3624)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:crosswave|spinwave|powerfresh\s+steam\s+mop|featherweight\s+stick)\b/i
  },
  // -------------------- 3. KITCHEN APPLIANCES (8) --------------------
  {
    id: "ninja-creami-nc301",
    categoryId: "kitchen-appliances",
    brand: "Ninja",
    brandAliases: ["ninja", "sharkninja"],
    canonicalName: "Ninja CREAMi 7-in-1 Ice Cream Maker (NC301)",
    queryMatchRe: /\bninja\s+creami\s+nc301\b|\bnc301\b|\bninja\s+creami\s+7[\s-]?in[\s-]?1\b/i,
    queryExcludeRe: /\b(?:deluxe|nc501|11[\s-]?in[\s-]?1|nc350|nc300|nc299|swirl|nc701|breeze|nc401)\b/i,
    offerIdentityRe: /\b(?:nc301|7[\s-]?in[\s-]?1|7[\s-]?one[\s-]?touch)\b/i,
    modelCodes: ["NC301", "NC301C", "NC301WH", "NC301NV"],
    minNewPriceUsd: 130,
    minRefurbPriceUsd: 80,
    typicalMsrpUsd: 199.99,
    siblingConflicts: [
      { label: "Ninja CREAMi Deluxe 11-in-1 (NC501)", matchRe: /\b(?:nc501|deluxe|11[\s-]?in[\s-]?1)\b/i },
      { label: "Ninja CREAMi 5-in-1 / Walmart Variant (NC300/NC299/NC350)", matchRe: /\b(?:nc350|nc300|nc299|nc201|5[\s-]?in[\s-]?1)\b/i },
      { label: "Ninja CREAMi Swirl (NC701) / Breeze (NC401)", matchRe: /\b(?:nc701|swirl|nc401|breeze)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Ninja CREAMi extended pint/sleeve bundle",
        queryExcludeRe: /\b(?:bundle|combo|kit|pack|\+)\b/i,
        offerRe: /\b(?:value\s+bundle|mega\s+bundle|\+\s*\d+\s*extra\s+pints|bundle\s+with\s+\d+\s+pints)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:air\s*fryer|dualzone|dz\d{3}|sl\d{3}|af\d{3}|blender|slushi|woodfire\s+grill|coffee\s+maker|toaster\s+oven)\b/i
  },
  {
    id: "ninja-creami-deluxe-nc501",
    categoryId: "kitchen-appliances",
    brand: "Ninja",
    brandAliases: ["ninja", "sharkninja"],
    canonicalName: "Ninja CREAMi Deluxe 11-in-1 Ice Cream Maker (NC501)",
    queryMatchRe: /\b(?:ninja\s+)?creami\s+deluxe\b|\bnc501\b/i,
    offerIdentityRe: /\b(?:nc501|creami\s+deluxe|11[\s-]?in[\s-]?1)\b/i,
    modelCodes: ["NC501", "NC501C"],
    minNewPriceUsd: 165,
    minRefurbPriceUsd: 105,
    typicalMsrpUsd: 249.99,
    siblingConflicts: [
      { label: "Ninja CREAMi Original 7-in-1 (NC301)", matchRe: /\b(?:nc301|7[\s-]?in[\s-]?1)\b/i },
      { label: "Ninja CREAMi 5-in-1 (NC300/NC299/NC350)", matchRe: /\b(?:nc350|nc300|nc299|5[\s-]?in[\s-]?1)\b/i },
      { label: "Ninja CREAMi Swirl / Breeze", matchRe: /\b(?:nc701|swirl|nc401|breeze)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:air\s*fryer|dualzone|dz\d{3}|blender|slushi|woodfire\s+grill)\b/i
  },
  {
    id: "ninja-dualzone-dz201",
    categoryId: "kitchen-appliances",
    brand: "Ninja",
    brandAliases: ["ninja", "sharkninja"],
    canonicalName: "Ninja Foodi 8-Qt 6-in-1 DualZone Air Fryer (DZ201)",
    queryMatchRe: /\b(?:ninja\s+)?(?:dualzone\s+air\s*fryer\s+dz201|dz201)\b/i,
    offerIdentityRe: /\b(?:dz201|8[\s-]?qt.*dualzone|dualzone.*8[\s-]?qt)\b/i,
    modelCodes: ["DZ201"],
    minNewPriceUsd: 85,
    minRefurbPriceUsd: 55,
    typicalMsrpUsd: 199.99,
    siblingConflicts: [
      { label: "Ninja DoubleStack (SL201/SL401)", matchRe: /\b(?:doublestack|sl201|sl401)\b/i },
      { label: "Ninja DualZone XL 10-Qt (DZ401/DZ550)", matchRe: /\b(?:dz401|dz550|dz551|10[\s-]?qt)\b/i },
      { label: "Ninja FlexBasket (DZ071/AD350)", matchRe: /\b(?:flexbasket|dz071|ad350|dz801|af101|af161)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:creami|ice\s+cream\s+maker|nc\d{3}|blender|woodfire\s+grill|coffee\s+maker)\b/i
  },
  {
    id: "kitchenaid-artisan-ksm150ps",
    categoryId: "kitchen-appliances",
    brand: "KitchenAid",
    canonicalName: "KitchenAid Artisan Series 5-Qt Tilt-Head Stand Mixer (KSM150PS)",
    queryMatchRe: /\bkitchenaid\s+artisan(?:\s+5[\s-]?qt)?(?:\s+stand\s+mixer)?\b|\bksm150\w*\b/i,
    queryExcludeRe: /\b(?:mini|3\.5[\s-]?qt|ksm3311)\b/i,
    offerIdentityRe: /\b(?:artisan|ksm150|5[\s-]?qt.*tilt[\s-]?head)\b/i,
    modelCodes: ["KSM150PS", "KSM150PSER", "KSM150"],
    minNewPriceUsd: 260,
    minRefurbPriceUsd: 180,
    typicalMsrpUsd: 449.99,
    siblingConflicts: [
      { label: "KitchenAid Artisan Mini 3.5-Qt (KSM3311X)", matchRe: /\b(?:artisan\s+mini|3\.5[\s-]?qt|ksm3311)\b/i },
      { label: "KitchenAid Classic 4.5-Qt (K45SS)", matchRe: /\b(?:classic\s+(?:series|plus)|4\.5[\s-]?qt|k45ss|ksm75)\b/i },
      { label: "KitchenAid Bowl-Lift 5.5-Qt / 7-Qt (KSM55/KSM70)", matchRe: /\b(?:bowl[\s-]?lift|5\.5[\s-]?qt|7[\s-]?qt|ksm55|ksm60|ksm70|pro\s+600)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:2-?slice\s+toaster|4-?slice\s+toaster|hand\s+blender|hand\s+mixer|food\s+processor|dishwasher|espresso\s+machine|coffee\s+maker)\b/i
  },
  {
    id: "vitamix-explorian-e310",
    categoryId: "kitchen-appliances",
    brand: "Vitamix",
    canonicalName: "Vitamix Explorian Blender (E310)",
    queryMatchRe: /\bvitamix\s+(?:explorian\s+)?e310\b/i,
    offerIdentityRe: /\be310\b/i,
    modelCodes: ["E310"],
    minNewPriceUsd: 210,
    minRefurbPriceUsd: 150,
    typicalMsrpUsd: 349.95,
    siblingConflicts: [
      { label: "Vitamix E320 / E520", matchRe: /\b(?:e320|e520)\b/i },
      { label: "Vitamix 5200 / Propel / Ascent Series", matchRe: /\b(?:5200|a3500|a2500|a2300|propel\s+\d{3}|ascent|venturist)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:immersion\s+blender|foodcycler|composter)\b/i
  },
  {
    id: "vitamix-5200",
    categoryId: "kitchen-appliances",
    brand: "Vitamix",
    canonicalName: "Vitamix 5200 Professional-Grade Blender",
    queryMatchRe: /\bvitamix\s+5200\b|\bvm0103\b/i,
    offerIdentityRe: /\b(?:5200|vm0103)\b/i,
    modelCodes: ["5200", "VM0103"],
    minNewPriceUsd: 290,
    minRefurbPriceUsd: 200,
    typicalMsrpUsd: 549.95,
    siblingConflicts: [
      { label: "Vitamix Explorian (E310/E320)", matchRe: /\b(?:explorian|e310|e320|e520)\b/i },
      { label: "Vitamix Ascent / Propel Series", matchRe: /\b(?:ascent|a3500|a2500|a2300|propel|7500)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:immersion\s+blender|foodcycler)\b/i
  },
  {
    id: "instant-pot-duo-6qt",
    categoryId: "kitchen-appliances",
    brand: "Instant Pot",
    brandAliases: ["instant pot", "instant brands"],
    canonicalName: "Instant Pot Duo 7-in-1 Electric Pressure Cooker 6-Qt (DUO60)",
    queryMatchRe: /\binstant\s+pot\s+duo\s*(?:7[\s-]?in[\s-]?1\s*)?(?:6[\s-]?qt|duo60)\b|\bduo60\b/i,
    queryExcludeRe: /\b(?:plus|crisp|evo|pro|8[\s-]?qt|3[\s-]?qt|mini)\b/i,
    offerIdentityRe: /\b(?:duo\s*60|duo\b.*\b6[\s-]?qt|6[\s-]?qt\b.*\bduo)\b/i,
    modelCodes: ["DUO60"],
    minNewPriceUsd: 55,
    minRefurbPriceUsd: 38,
    typicalMsrpUsd: 99.99,
    siblingConflicts: [
      { label: "Instant Pot Duo 8-Qt (DUO80) / Mini 3-Qt (DUO30)", matchRe: /\b(?:duo80|duo30|8[\s-]?qt|3[\s-]?qt|mini)\b/i },
      { label: "Instant Pot Duo Plus / Duo Crisp / Pro / Rio", matchRe: /\b(?:duo\s+plus|duo\s+crisp|pro\s+crisp|instant\s+pot\s+pro|rio|ultra)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:vortex(?:\s+plus)?\b.*air\s*fryer|coffee\s+maker|milk\s+frother|air\s+purifier)\b/i
  },
  {
    id: "breville-smart-oven-bov900bss",
    categoryId: "kitchen-appliances",
    brand: "Breville",
    canonicalName: "Breville Smart Oven Air Fryer Pro (BOV900BSS)",
    queryMatchRe: /\b(?:breville\s+)?(?:smart\s+oven\s+air\s*fryer\s+pro|bov900\w*)\b/i,
    offerIdentityRe: /\b(?:bov900|smart\s+oven\s+air\s*fryer\s+pro)\b/i,
    modelCodes: ["BOV900BSS", "BOV900"],
    minNewPriceUsd: 260,
    minRefurbPriceUsd: 180,
    typicalMsrpUsd: 399.95,
    siblingConflicts: [
      { label: "Breville Smart Oven Air Fryer (BOV860BSS, non-Pro)", matchRe: /\bbov860\b|\bsmart\s+oven\s+air\s*fryer\b(?!.*\bpro\b)/i },
      { label: "Breville Smart Oven Pro (BOV845) / Standard (BOV800) / Mini (BOV450)", matchRe: /\b(?:bov845|bov800|bov450|mini\s+smart\s+oven|joule\s+oven)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:espresso|barista\s+(?:express|pro|touch)|bambino|bes\d{3}|juicer|kettle|waffle)\b/i
  },
  // -------------------- 4. AUDIO & HEADPHONES (8) --------------------
  {
    id: "sony-wh1000xm5",
    categoryId: "audio-headphones",
    brand: "Sony",
    canonicalName: "Sony WH-1000XM5 Wireless Noise Cancelling Over-Ear Headphones",
    queryMatchRe: /\b(?:sony\s+)?wh-?1000xm5\b/i,
    offerIdentityRe: /\bwh-?1000xm5\b/i,
    modelCodes: ["WH1000XM5", "WH-1000XM5"],
    minNewPriceUsd: 175,
    minRefurbPriceUsd: 115,
    typicalMsrpUsd: 399.99,
    siblingConflicts: [
      { label: "Sony WF-1000XM5 In-Ear Earbuds", matchRe: /\b(?:wf-?1000xm5|earbuds?)\b/i },
      { label: "Sony WH-1000XM4 / WH-1000XM3", matchRe: /\b(?:wh-?1000xm4|wh-?1000xm3|\bxm4\b|\bxm3\b)\b/i },
      { label: "Sony ULT WEAR / WH-CH720N / WH-CH520", matchRe: /\b(?:ult\s+wear|ch720n|ch520|wh-?xb910n)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:alpha\s+a7|ilce|bravia\s+tv|oled\s+tv|playstation|ps5|soundbar|ht-?a\d{4})\b/i
  },
  {
    id: "sony-wf1000xm5",
    categoryId: "audio-headphones",
    brand: "Sony",
    canonicalName: "Sony WF-1000XM5 Truly Wireless Noise Cancelling Earbuds",
    queryMatchRe: /\b(?:sony\s+)?wf-?1000xm5\b/i,
    offerIdentityRe: /\bwf-?1000xm5\b/i,
    modelCodes: ["WF1000XM5", "WF-1000XM5"],
    minNewPriceUsd: 140,
    minRefurbPriceUsd: 90,
    typicalMsrpUsd: 299.99,
    siblingConflicts: [
      { label: "Sony WH-1000XM5 Over-Ear Headphones", matchRe: /\b(?:wh-?1000xm5|over-?ear\s+headphones?)\b/i },
      { label: "Sony WF-1000XM4 / LinkBuds", matchRe: /\b(?:wf-?1000xm4|linkbuds|wf-?c700n|wf-?c500)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:alpha\s+a7|ilce|bravia\s+tv|playstation|ps5|soundbar)\b/i
  },
  {
    id: "apple-airpods-pro-2-usbc",
    categoryId: "audio-headphones",
    brand: "Apple",
    brandAliases: ["apple", "airpods"],
    canonicalName: "Apple AirPods Pro (2nd Generation) with MagSafe Case (USB-C)",
    queryMatchRe: /\bairpods\s+pro\s*(?:2|2nd|second|ii)\b|\bmtjv3\b/i,
    offerIdentityRe: /\b(?:airpods\s+pro\s*(?:2|2nd|ii)|airpods\s+pro\b.*\(?2nd\s+gen|mtjv3\w*|mqd83\w*)\b/i,
    modelCodes: ["MTJV3LL/A", "MTJV3AM/A", "MTJV3"],
    minNewPriceUsd: 130,
    minRefurbPriceUsd: 85,
    typicalMsrpUsd: 249,
    siblingConflicts: [
      { label: "Apple AirPods Pro 2 Lightning (MQD83)", matchRe: /\b(?:mqd83|lightning\s+(?:charging\s+)?case)\b/i, allowIfQueryRe: /\blightning\b/i },
      { label: "Apple AirPods Pro 1st Gen (MWP22)", matchRe: /\b(?:1st\s+gen|first\s+gen|mwp22|mlwk3)\b/i },
      { label: "Apple AirPods Pro 3", matchRe: /\bairpods\s+pro\s*(?:3|3rd)\b/i },
      { label: "Apple AirPods 4 / AirPods 3 / AirPods Max", matchRe: /\b(?:airpods\s*4|airpods\s*3|airpods\s*\(3rd|airpods\s+max|mxp63|mxp93)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:apple\s+watch|apple\s+tv|ipad|macbook|iphone|homepod|airtag)\b/i
  },
  {
    id: "apple-airpods-4-anc",
    categoryId: "audio-headphones",
    brand: "Apple",
    brandAliases: ["apple", "airpods"],
    canonicalName: "Apple AirPods 4 with Active Noise Cancellation (MXP93)",
    queryMatchRe: /\bairpods\s*4\b.*\b(?:anc|active\s+noise\s+cancel\w*)\b|\bmxp93\b/i,
    offerIdentityRe: /\b(?:airpods\s*4\b.*\b(?:anc|active\s+noise\s+cancel\w*)|mxp93\w*)\b/i,
    modelCodes: ["MXP93LL/A", "MXP93"],
    minNewPriceUsd: 115,
    minRefurbPriceUsd: 80,
    typicalMsrpUsd: 179,
    siblingConflicts: [
      { label: "Apple AirPods 4 without ANC (MXP63)", matchRe: /\b(?:mxp63|without\s+(?:anc|active\s+noise))\b/i },
      { label: "Apple AirPods Pro 2 / AirPods 3 / AirPods Max", matchRe: /\b(?:airpods\s+pro|airpods\s*3|airpods\s*\(?3rd\s+gen|airpods\s+max|mtjv3)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:apple\s+watch|apple\s+tv|ipad|macbook|iphone|homepod)\b/i
  },
  {
    id: "bose-qc-ultra-headphones",
    categoryId: "audio-headphones",
    brand: "Bose",
    canonicalName: "Bose QuietComfort Ultra Wireless Noise Cancelling Headphones",
    queryMatchRe: /\bbose\s+(?:quietcomfort|qc)\s+ultra\s+headphones?\b|\bbose\s+quietcomfort\s+ultra\b/i,
    queryExcludeRe: /\bearbuds?\b/i,
    offerIdentityRe: /\b(?:quietcomfort|qc)\s+ultra\b/i,
    modelCodes: ["880066-0100", "QCULTRA"],
    minNewPriceUsd: 240,
    minRefurbPriceUsd: 170,
    typicalMsrpUsd: 429,
    siblingConflicts: [
      { label: "Bose QuietComfort Ultra Earbuds", matchRe: /\bearbuds?\b/i },
      { label: "Bose QuietComfort (Standard) / QC45 / NC 700", matchRe: /\b(?:qc45|quietcomfort\s+45|quietcomfort\s+sc|nc\s*700|noise\s+cancelling\s+headphones\s+700)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:soundlink|smart\s+soundbar|smart\s+ultra\s+soundbar|tv\s+speaker|s1\s+pro)\b/i
  },
  {
    id: "sennheiser-momentum-4",
    categoryId: "audio-headphones",
    brand: "Sennheiser",
    canonicalName: "Sennheiser MOMENTUM 4 Wireless Over-Ear Headphones",
    queryMatchRe: /\bsennheiser\s+momentum\s*4\b|\bm4aebt\b/i,
    queryExcludeRe: /\b(?:true\s+wireless|mtw4|earbuds?)\b/i,
    offerIdentityRe: /\b(?:momentum\s*4|m4aebt)\b/i,
    modelCodes: ["M4AEBT", "509266"],
    minNewPriceUsd: 165,
    minRefurbPriceUsd: 110,
    typicalMsrpUsd: 379.95,
    siblingConflicts: [
      { label: "Sennheiser MOMENTUM True Wireless 4 Earbuds (MTW4)", matchRe: /\b(?:true\s+wireless|mtw4|earbuds?)\b/i },
      { label: "Sennheiser ACCENTUM / ACCENTUM Plus", matchRe: /\baccentum\b/i },
      { label: "Sennheiser HD 600 / HD 650 / HD 560S", matchRe: /\bhd\s*(?:600|650|660|560s|450bt)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ambeo\s+soundbar|profile\s+usb\s+microphone)\b/i
  },
  {
    id: "sonos-era-100",
    categoryId: "audio-headphones",
    brand: "Sonos",
    canonicalName: "Sonos Era 100 Wireless Smart Speaker",
    queryMatchRe: /\bsonos\s+era\s*100\b/i,
    offerIdentityRe: /\bera\s*100\b/i,
    modelCodes: ["E10G1US1BLK", "E10G1US1", "ERA100"],
    minNewPriceUsd: 145,
    minRefurbPriceUsd: 105,
    typicalMsrpUsd: 249,
    siblingConflicts: [
      { label: "Sonos Era 300", matchRe: /\bera\s*300\b/i },
      { label: "Sonos One SL / Roam / Move / Five", matchRe: /\b(?:one\s+sl|roam|move\s*2?|sonos\s+five|beam|arc\s+ultra|sub\s+mini)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Sonos Era 100 2-Pack / Stereo Pair bundle",
        queryExcludeRe: /\b(?:pair|2[\s-]?pack|set\s+of\s+2|stereo|bundle)\b/i,
        offerRe: /\b(?:2[\s-]?pack|stereo\s+pair|pair\s+of\s+2|set\s+of\s+2|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:sonos\s+ace\s+headphones|beam\s+gen|arc\s+soundbar|sub\s+gen)\b/i
  },
  {
    id: "shokz-openrun-pro-2",
    categoryId: "audio-headphones",
    brand: "Shokz",
    canonicalName: "Shokz OpenRun Pro 2 Open-Ear Bone Conduction Headphones (S820)",
    queryMatchRe: /\bshokz\s+openrun\s+pro\s*2\b|\bs820\b/i,
    offerIdentityRe: /\b(?:openrun\s+pro\s*2|s820)\b/i,
    modelCodes: ["S820", "S821"],
    minNewPriceUsd: 115,
    minRefurbPriceUsd: 80,
    typicalMsrpUsd: 179.95,
    siblingConflicts: [
      { label: "Shokz OpenRun Pro Gen 1 (S810)", matchRe: /\b(?:s810|openrun\s+pro\b(?!\s*2))\b/i },
      { label: "Shokz OpenRun (S803) / OpenFit / OpenSwim", matchRe: /\b(?:s803|openfit|openswim|openmove|opencomm)\b/i }
    ]
  },
  // -------------------- 5. TVS & MONITORS (7) --------------------
  {
    id: "lg-c4-oled-65",
    categoryId: "tvs-monitors",
    brand: "LG",
    canonicalName: "LG 65-Inch Class OLED evo C4 Series 4K Smart TV (OLED65C4PUA)",
    queryMatchRe: /\blg\s+(?:65[\s-]?inch\s+)?(?:oled\s+)?c4\s+(?:65|oled\s+65)\b|\boled65c4\w*\b|\blg\s+c4\s+65/i,
    offerIdentityRe: /\b(?:oled65c4|65[\s"'-]?(?:inch|in|class)?.*\bc4\b|\bc4\b.*65[\s"'-]?(?:inch|in|class)?)\b/i,
    modelCodes: ["OLED65C4PUA", "OLED65C4AUA"],
    minNewPriceUsd: 950,
    minRefurbPriceUsd: 680,
    typicalMsrpUsd: 2699.99,
    siblingConflicts: [
      { label: "LG C4 Different Screen Size (42/48/55/77/83-inch)", matchRe: /\b(?:oled(?:42|48|55|77|83)c4|(?:42|48|55|77|83)[\s"'-]?(?:inch|in|class))\b/i },
      { label: "LG B4 / G4 / C3 / C2 OLED", matchRe: /\b(?:oled\d{2}(?:b4|g4|c3|c2|b3)|\bb4\b|\bg4\b|\bc3\b|\bc2\b|qned|ut75)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ultragear|gaming\s+monitor|washtower|cordzero|refrigerator|soundbar|gram\s+laptop)\b/i
  },
  {
    id: "lg-c4-oled-55",
    categoryId: "tvs-monitors",
    brand: "LG",
    canonicalName: "LG 55-Inch Class OLED evo C4 Series 4K Smart TV (OLED55C4PUA)",
    queryMatchRe: /\blg\s+(?:55[\s-]?inch\s+)?(?:oled\s+)?c4\s+(?:55|oled\s+55)\b|\boled55c4\w*\b|\blg\s+c4\s+55/i,
    offerIdentityRe: /\b(?:oled55c4|55[\s"'-]?(?:inch|in|class)?.*\bc4\b|\bc4\b.*55[\s"'-]?(?:inch|in|class)?)\b/i,
    modelCodes: ["OLED55C4PUA", "OLED55C4AUA"],
    minNewPriceUsd: 780,
    minRefurbPriceUsd: 550,
    typicalMsrpUsd: 1999.99,
    siblingConflicts: [
      { label: "LG C4 Different Screen Size (42/48/65/77/83-inch)", matchRe: /\b(?:oled(?:42|48|65|77|83)c4|(?:42|48|65|77|83)[\s"'-]?(?:inch|in|class))\b/i },
      { label: "LG B4 / G4 / C3 OLED", matchRe: /\b(?:oled\d{2}(?:b4|g4|c3|b3)|\bb4\b|\bg4\b|\bc3\b)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ultragear|gaming\s+monitor|washtower|cordzero|soundbar|gram\s+laptop)\b/i
  },
  {
    id: "samsung-s90d-oled-65",
    categoryId: "tvs-monitors",
    brand: "Samsung",
    canonicalName: "Samsung 65-Inch Class OLED S90D 4K Smart TV (QN65S90D)",
    queryMatchRe: /\bsamsung\s+(?:65[\s-]?inch\s+)?(?:oled\s+)?s90d\s*65\b|\bqn65s90d\w*\b|\bsamsung\s+s90d\s+65/i,
    offerIdentityRe: /\b(?:qn65s90d|65[\s"'-]?(?:inch|in|class)?.*\bs90d\b|\bs90d\b.*65[\s"'-]?(?:inch|in|class)?)\b/i,
    modelCodes: ["QN65S90DAFXZA", "QN65S90D"],
    minNewPriceUsd: 950,
    minRefurbPriceUsd: 680,
    typicalMsrpUsd: 2699.99,
    siblingConflicts: [
      { label: "Samsung S90D Different Screen Size (48/55/77/83-inch)", matchRe: /\b(?:qn(?:48|55|77|83)s90d|(?:48|55|77|83)[\s"'-]?(?:inch|in|class))\b/i },
      { label: "Samsung S95D / S90C / S85D / Q80D / DU7200", matchRe: /\b(?:s95d|s90c|s85d|q80d|qn85d|qn90d|du7200|the\s+frame|crystal\s+uhd)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:galaxy\s+s\d{2}|galaxy\s+tab|galaxy\s+watch|bespoke\s+jet|odyssey\s+monitor|soundbar)\b/i
  },
  {
    id: "dell-ultrasharp-u2723qe",
    categoryId: "tvs-monitors",
    brand: "Dell",
    canonicalName: "Dell UltraSharp 27 4K USB-C Hub Monitor (U2723QE)",
    queryMatchRe: /\b(?:dell\s+)?(?:ultrasharp\s+)?u2723qe\b/i,
    offerIdentityRe: /\bu2723qe\b/i,
    modelCodes: ["U2723QE"],
    minNewPriceUsd: 330,
    minRefurbPriceUsd: 220,
    typicalMsrpUsd: 579.99,
    siblingConflicts: [
      { label: "Dell U2724DE / U2724D (1440p) / U3223QE (32-inch)", matchRe: /\b(?:u2724de|u2724d|u3223qe|u2722de|s2722qc|p2723qe|p2723de)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:xps\s+1[345]|inspiron|latitude|optiplex|dock\s+wd\d{2}|laptop)\b/i
  },
  {
    id: "alienware-aw3423dwf",
    categoryId: "tvs-monitors",
    brand: "Alienware",
    brandAliases: ["alienware", "dell"],
    canonicalName: "Alienware 34 Curved QD-OLED Gaming Monitor (AW3423DWF)",
    queryMatchRe: /\b(?:alienware\s+)?aw3423dwf\b/i,
    offerIdentityRe: /\baw3423dwf\b/i,
    modelCodes: ["AW3423DWF"],
    minNewPriceUsd: 480,
    minRefurbPriceUsd: 340,
    typicalMsrpUsd: 899.99,
    siblingConflicts: [
      { label: "Alienware AW3423DW (G-Sync module variant)", matchRe: /\baw3423dw\b(?!f)/i },
      { label: "Alienware AW3225QF / AW2725DF / AW3420DW", matchRe: /\b(?:aw3225qf|aw2725df|aw2725q|aw3420dw)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:gaming\s+laptop|m16|x16|aurora\s+r\d{2}|gaming\s+headset|gaming\s+mouse|keyboard)\b/i
  },
  {
    id: "lg-ultragear-27gs95qe",
    categoryId: "tvs-monitors",
    brand: "LG",
    canonicalName: "LG UltraGear 27-Inch OLED QHD 240Hz Gaming Monitor (27GS95QE)",
    queryMatchRe: /\b(?:lg\s+)?(?:ultragear\s+)?27gs95qe\b/i,
    offerIdentityRe: /\b27gs95qe\b/i,
    modelCodes: ["27GS95QE", "27GS95QE-B"],
    minNewPriceUsd: 450,
    minRefurbPriceUsd: 320,
    typicalMsrpUsd: 899.99,
    siblingConflicts: [
      { label: "LG 27GR95QE (2023 older gen) / 32GS95UE / 27GP850", matchRe: /\b(?:27gr95qe|32gs95ue|27gp850|27gl83a|45gs95qe|34gs95qe)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:oled\d{2}c4|smart\s+tv|washtower|cordzero|gram\s+laptop)\b/i
  },
  {
    id: "apple-studio-display",
    categoryId: "tvs-monitors",
    brand: "Apple",
    canonicalName: "Apple Studio Display 27-Inch 5K Retina (Standard Glass)",
    queryMatchRe: /\bapple\s+studio\s+display\b|\bmk0u3\b/i,
    offerIdentityRe: /\b(?:studio\s+display|mk0u3|mk0q3|mmyd3)\b/i,
    modelCodes: ["MK0U3LL/A", "MK0Q3LL/A"],
    minNewPriceUsd: 1150,
    minRefurbPriceUsd: 880,
    typicalMsrpUsd: 1599,
    siblingConflicts: [
      { label: "Apple Pro Display XDR", matchRe: /\bpro\s+display\s+xdr\b/i },
      { label: "LG UltraFine 5K / Samsung ViewFinity S9", matchRe: /\b(?:ultrafine\s+5k|viewfinity\s+s9|asus\s+proart)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:mac\s+studio\s+(?:desktop|m2)|macbook|ipad|iphone|airpods|apple\s+watch)\b/i
  },
  // -------------------- 6. LAPTOPS & TABLETS (7) --------------------
  {
    id: "apple-macbook-air-13-m3",
    categoryId: "laptops-tablets",
    brand: "Apple",
    canonicalName: "Apple MacBook Air 13-Inch (M3 Chip)",
    queryMatchRe: /\bmacbook\s+air\s+13[\s"'-]?(?:inch\s+)?m3\b|\bmrxn3\b/i,
    offerIdentityRe: /\bmacbook\s+air\b.*\b13\b.*\bm3\b|\bmrxn3\b|\bmrxv3\b|\bmrxp3\b/i,
    modelCodes: ["MRXN3LL/A", "MRXV3LL/A", "MRXP3LL/A"],
    minNewPriceUsd: 699,
    minRefurbPriceUsd: 520,
    typicalMsrpUsd: 1099,
    siblingConflicts: [
      { label: "MacBook Air 15-Inch M3", matchRe: /\b(?:15[\s"'-]?(?:inch|in)|mryp3|mrym3)\b/i },
      { label: "MacBook Air M2 / M1 / M4", matchRe: /\b(?:m2\s+chip|\bm2\b|m1\s+chip|\bm1\b|m4\s+chip|\bm4\b)\b/i },
      { label: "MacBook Pro 14 / 16", matchRe: /\bmacbook\s+pro\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ipad|iphone|airpods|apple\s+watch|mac\s+mini|imac|studio\s+display)\b/i
  },
  {
    id: "apple-macbook-pro-14-m4",
    categoryId: "laptops-tablets",
    brand: "Apple",
    canonicalName: "Apple MacBook Pro 14-Inch (M4 Chip)",
    queryMatchRe: /\bmacbook\s+pro\s+14[\s"'-]?(?:inch\s+)?m4\b|\bmw2u3\b/i,
    queryExcludeRe: /\b(?:m4\s+pro|m4\s+max)\b/i,
    offerIdentityRe: /\bmacbook\s+pro\b.*\b14\b.*\bm4\b|\bmw2u3\b|\bmw2w3\b/i,
    modelCodes: ["MW2U3LL/A", "MW2W3LL/A"],
    minNewPriceUsd: 1150,
    minRefurbPriceUsd: 880,
    typicalMsrpUsd: 1599,
    siblingConflicts: [
      { label: "MacBook Pro 14 M4 Pro / M4 Max", matchRe: /\bm4\s+(?:pro|max)\b/i },
      { label: "MacBook Pro 16-Inch", matchRe: /\b16[\s"'-]?(?:inch|in)\b/i },
      { label: "MacBook Pro M3 / M2 / M1", matchRe: /\b(?:m3|m2|m1)\b/i },
      { label: "MacBook Air", matchRe: /\bmacbook\s+air\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ipad|iphone|airpods|apple\s+watch|mac\s+mini|studio\s+display)\b/i
  },
  {
    id: "apple-ipad-air-11-m2",
    categoryId: "laptops-tablets",
    brand: "Apple",
    canonicalName: "Apple iPad Air 11-Inch (M2 Chip)",
    queryMatchRe: /\bipad\s+air\s+11[\s"'-]?(?:inch\s+)?m2\b|\bmuwc3\b/i,
    offerIdentityRe: /\bipad\s+air\b.*\b11\b.*\bm2\b|\bmuwc3\b|\bmuwd3\b/i,
    modelCodes: ["MUWC3LL/A", "MUWD3LL/A"],
    minNewPriceUsd: 399,
    minRefurbPriceUsd: 299,
    typicalMsrpUsd: 599,
    siblingConflicts: [
      { label: "iPad Air 13-Inch M2", matchRe: /\b13[\s"'-]?(?:inch|in)\b/i },
      { label: "iPad Air M1 (5th Gen) / M3", matchRe: /\b(?:m1|5th\s+gen|m3)\b/i },
      { label: "iPad Pro / iPad 10th Gen / iPad Mini", matchRe: /\b(?:ipad\s+pro|ipad\s+(?:10th|9th)|ipad\s+mini)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:macbook|iphone|airpods|apple\s+watch|apple\s+tv|studio\s+display)\b/i
  },
  {
    id: "apple-ipad-pro-11-m4",
    categoryId: "laptops-tablets",
    brand: "Apple",
    canonicalName: "Apple iPad Pro 11-Inch (M4 OLED)",
    queryMatchRe: /\bipad\s+pro\s+11[\s"'-]?(?:inch\s+)?m4\b|\bmvv83\b/i,
    offerIdentityRe: /\bipad\s+pro\b.*\b11\b.*\bm4\b|\bmvv83\b|\bmvv93\b/i,
    modelCodes: ["MVV83LL/A", "MVV93LL/A"],
    minNewPriceUsd: 699,
    minRefurbPriceUsd: 520,
    typicalMsrpUsd: 999,
    siblingConflicts: [
      { label: "iPad Pro 13-Inch M4", matchRe: /\b13[\s"'-]?(?:inch|in)\b/i },
      { label: "iPad Pro M2 / M1", matchRe: /\b(?:m2|m1|4th\s+gen|3rd\s+gen)\b/i },
      { label: "iPad Air / iPad Mini / iPad 10th Gen", matchRe: /\b(?:ipad\s+air|ipad\s+mini|ipad\s+10th)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:macbook|iphone|airpods|apple\s+watch|studio\s+display)\b/i
  },
  {
    id: "dell-xps-13-9340",
    categoryId: "laptops-tablets",
    brand: "Dell",
    canonicalName: "Dell XPS 13 Laptop (9340)",
    queryMatchRe: /\bdell\s+xps\s+13\s+9340\b|\bxps\s+9340\b/i,
    offerIdentityRe: /\b9340\b/i,
    modelCodes: ["XPS9340", "9340"],
    minNewPriceUsd: 799,
    minRefurbPriceUsd: 550,
    typicalMsrpUsd: 1299.99,
    siblingConflicts: [
      { label: "Dell XPS 13 9315 / 9345 (Snapdragon) / 9320", matchRe: /\b(?:9315|9345|9320|9310)\b/i },
      { label: "Dell XPS 14 / XPS 15 / XPS 16", matchRe: /\b(?:xps\s+14|xps\s+15|xps\s+16|9440|9530|9640)\b/i },
      { label: "Dell Inspiron / Latitude", matchRe: /\b(?:inspiron|latitude|vostro)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:ultrasharp|monitor|u2723qe|optiplex\s+desktop|dock)\b/i
  },
  {
    id: "lenovo-thinkpad-x1-carbon-gen12",
    categoryId: "laptops-tablets",
    brand: "Lenovo",
    canonicalName: "Lenovo ThinkPad X1 Carbon Gen 12 Laptop",
    queryMatchRe: /\bthinkpad\s+x1\s+carbon\s+gen\s*12\b|\b21kc\b/i,
    offerIdentityRe: /\b(?:x1\s+carbon\s+gen\s*12|21kc)\b/i,
    modelCodes: ["21KC", "X1CG12"],
    minNewPriceUsd: 950,
    minRefurbPriceUsd: 680,
    typicalMsrpUsd: 1899,
    siblingConflicts: [
      { label: "ThinkPad X1 Carbon Gen 11 / Gen 10 / Gen 9", matchRe: /\bgen\s*(?:11|10|9|8)\b|\b(?:21hm|21cb)\b/i },
      { label: "ThinkPad X1 2-in-1 / X1 Yoga / T14 / X13", matchRe: /\b(?:x1\s+yoga|x1\s+2-in-1|thinkpad\s+t14|thinkpad\s+x13|ideapad)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:thinkvision\s+monitor|thinkcentre\s+desktop|legion\s+go|tab\s+p12)\b/i
  },
  {
    id: "samsung-galaxy-tab-s9",
    categoryId: "laptops-tablets",
    brand: "Samsung",
    canonicalName: "Samsung Galaxy Tab S9 11-Inch (SM-X710)",
    queryMatchRe: /\bgalaxy\s+tab\s+s9\b|\bsm-?x710\b/i,
    queryExcludeRe: /\b(?:fe|plus|\+|ultra|x510|x810|x910)\b/i,
    offerIdentityRe: /\b(?:tab\s+s9\b|sm-?x710)\b/i,
    modelCodes: ["SM-X710", "X710"],
    minNewPriceUsd: 450,
    minRefurbPriceUsd: 320,
    typicalMsrpUsd: 799.99,
    siblingConflicts: [
      { label: "Galaxy Tab S9 FE (SM-X510)", matchRe: /\b(?:s9\s+fe|sm-?x510|sm-?x610)\b/i },
      { label: "Galaxy Tab S9+ (SM-X810) / S9 Ultra (SM-X910)", matchRe: /\b(?:s9\+|s9\s+plus|s9\s+ultra|sm-?x810|sm-?x910|12\.4[\s"'-]?inch|14\.6[\s"'-]?inch)\b/i },
      { label: "Galaxy Tab A9+ / Tab S8 / Tab S10", matchRe: /\b(?:tab\s+a9|tab\s+s8|tab\s+s10)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:galaxy\s+s24|galaxy\s+s25|galaxy\s+buds|galaxy\s+watch|oled\s+tv|s90d|bespoke\s+jet)\b/i
  },
  // -------------------- 7. POWER TOOLS & BATTERIES (7) --------------------
  {
    id: "dewalt-dcd996",
    categoryId: "power-tools-batteries",
    brand: "DeWalt",
    canonicalName: "DEWALT 20V MAX XR 1/2-In Hammer Drill (DCD996B / DCD996P2)",
    queryMatchRe: /\b(?:dewalt\s+)?dcd996\w*\b/i,
    offerIdentityRe: /\bdcd996\w*\b/i,
    modelCodes: ["DCD996B", "DCD996P2", "DCD996"],
    minNewPriceUsd: 110,
    minRefurbPriceUsd: 75,
    typicalMsrpUsd: 219,
    siblingConflicts: [
      { label: "DEWALT DCD999 FlexVolt Advantage", matchRe: /\bdcd999\w*\b/i },
      { label: "DEWALT DCD805 / DCD800 / DCD796 / DCD771", matchRe: /\b(?:dcd805|dcd800|dcd796|dcd791|dcd771|dcd1007)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (DCD996B, no battery/charger) offered for Kit query (DCD996P2)",
        queryRe: /\b(?:dcd996p2|kit|with\s+batter|combo)\b/i,
        offerRe: /\b(?:dcd996b|bare\s+tool|tool\s+only|battery\s+(?:&|and)\s+charger\s+(?:not\s+included|sold\s+separately)|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Full battery/charger kit (DCD996P2) offered for Bare Tool query (DCD996B)",
        queryRe: /\b(?:dcd996b|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:dcd996p2|with\s+(?:2x?\s*)?(?:5\.0\s*ah\s+)?batter(?:y|ies)\s+(?:&|and)\s+charger|hammer\s+drill\s+kit)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:bluetooth\s+speaker|jobsite\s+radio|heated\s+jacket|cooler|work\s+light|shop\s+vac|leaf\s+blower)\b/i
  },
  {
    id: "dewalt-dcf850",
    categoryId: "power-tools-batteries",
    brand: "DeWalt",
    canonicalName: "DEWALT ATOMIC 20V MAX 1/4-In Impact Driver (DCF850B / DCF850P1)",
    queryMatchRe: /\b(?:dewalt\s+)?dcf850\w*\b/i,
    offerIdentityRe: /\bdcf850\w*\b/i,
    modelCodes: ["DCF850B", "DCF850P1", "DCF850"],
    minNewPriceUsd: 80,
    minRefurbPriceUsd: 55,
    typicalMsrpUsd: 169,
    siblingConflicts: [
      { label: "DEWALT DCF845 / DCF887 / DCF840 / DCF860", matchRe: /\b(?:dcf845|dcf887|dcf840|dcf860|dcf809|dcf787)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (DCF850B) offered for Kit query (DCF850P1)",
        queryRe: /\b(?:dcf850p1|kit|with\s+batter)\b/i,
        offerRe: /\b(?:dcf850b|bare\s+tool|tool\s+only|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Kit (DCF850P1) offered for Bare Tool query (DCF850B)",
        queryRe: /\b(?:dcf850b|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:dcf850p1|impact\s+driver\s+kit|with\s+5\.0\s*ah\s+battery\s+(?:&|and)\s+charger)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:bluetooth\s+speaker|jobsite\s+radio|heated\s+jacket|cooler|work\s+light)\b/i
  },
  {
    id: "milwaukee-2904",
    categoryId: "power-tools-batteries",
    brand: "Milwaukee",
    canonicalName: "Milwaukee M18 FUEL 1/2-In Hammer Drill (2904-20 / 2904-22)",
    queryMatchRe: /\b(?:milwaukee\s+)?(?:m18\s+fuel\s+hammer\s+drill\s+)?2904(?:-(?:20|22))?\b/i,
    offerIdentityRe: /\b2904(?:-(?:20|22))?\b/i,
    modelCodes: ["2904-20", "2904-22"],
    minNewPriceUsd: 120,
    minRefurbPriceUsd: 85,
    typicalMsrpUsd: 199,
    siblingConflicts: [
      { label: "Milwaukee 2804 Gen 3 / 2606 Brushed / 3404 M12 FUEL", matchRe: /\b(?:2804|2606|2903|3404|m12\s+fuel)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (2904-20) offered for Kit query (2904-22)",
        queryRe: /\b(?:2904-22|kit|with\s+batter)\b/i,
        offerRe: /\b(?:2904-20|bare\s+tool|tool\s+only|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Kit (2904-22) offered for Bare Tool query (2904-20)",
        queryRe: /\b(?:2904-20|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:2904-22|hammer\s+drill\s+kit|with\s+(?:2|two)\s+(?:xc)?5\.0\s+batteries)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:packout\s+cooler|jobsite\s+radio|heated\s+hoodie|work\s+light|shop\s+vac)\b/i
  },
  {
    id: "milwaukee-2953",
    categoryId: "power-tools-batteries",
    brand: "Milwaukee",
    canonicalName: "Milwaukee M18 FUEL 1/4-In Hex Impact Driver (2953-20 / 2953-22)",
    queryMatchRe: /\b(?:milwaukee\s+)?(?:m18\s+fuel\s+impact\s+driver\s+)?2953(?:-(?:20|22))?\b/i,
    offerIdentityRe: /\b2953(?:-(?:20|22))?\b/i,
    modelCodes: ["2953-20", "2953-22"],
    minNewPriceUsd: 95,
    minRefurbPriceUsd: 65,
    typicalMsrpUsd: 149,
    siblingConflicts: [
      { label: "Milwaukee 2853 Gen 3 / 2760 Surge / 3453 M12 FUEL", matchRe: /\b(?:2853|2760|2656|3453|m12\s+fuel)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (2953-20) offered for Kit query (2953-22)",
        queryRe: /\b(?:2953-22|kit|with\s+batter)\b/i,
        offerRe: /\b(?:2953-20|bare\s+tool|tool\s+only|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Kit (2953-22) offered for Bare Tool query (2953-20)",
        queryRe: /\b(?:2953-20|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:2953-22|impact\s+driver\s+kit|with\s+2\s+xc5\.0\s+batteries)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:packout\s+cooler|jobsite\s+radio|heated\s+jacket|work\s+light)\b/i
  },
  {
    id: "makita-xsh03",
    categoryId: "power-tools-batteries",
    brand: "Makita",
    canonicalName: "Makita 18V LXT Brushless 6-1/2-In Circular Saw (XSH03Z / XSH03M)",
    queryMatchRe: /\b(?:makita\s+)?xsh03\w*\b/i,
    offerIdentityRe: /\bxsh03\w*\b/i,
    modelCodes: ["XSH03Z", "XSH03M"],
    minNewPriceUsd: 130,
    minRefurbPriceUsd: 90,
    typicalMsrpUsd: 219,
    siblingConflicts: [
      { label: "Makita XSH06Z (36V) / XSS02Z (Brushed) / XSH04Z", matchRe: /\b(?:xsh06|xsh04|xsh07|xss02|xsr01)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (XSH03Z) offered for Kit query (XSH03M)",
        queryRe: /\b(?:xsh03m|kit|with\s+batter)\b/i,
        offerRe: /\b(?:xsh03z|bare\s+tool|tool\s+only|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Kit (XSH03M) offered for Bare Tool query (XSH03Z)",
        queryRe: /\b(?:xsh03z|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:xsh03m|circular\s+saw\s+kit|with\s+4\.0\s*ah\s+battery)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:coffee\s+maker|jobsite\s+radio|leaf\s+blower|vacuum|cooler)\b/i
  },
  {
    id: "ryobi-pbldd01",
    categoryId: "power-tools-batteries",
    brand: "Ryobi",
    canonicalName: "RYOBI ONE+ HP 18V Brushless 1/2-In Drill/Driver (PBLDD01B / PBLDD01K)",
    queryMatchRe: /\b(?:ryobi\s+)?pbldd01\w*\b/i,
    offerIdentityRe: /\bpbldd01\w*\b/i,
    modelCodes: ["PBLDD01B", "PBLDD01K"],
    minNewPriceUsd: 65,
    minRefurbPriceUsd: 45,
    typicalMsrpUsd: 129,
    siblingConflicts: [
      { label: "RYOBI PDD209 Brushed / PBLHM101 Hammer Drill / PCL206", matchRe: /\b(?:pdd209|pblhm101|pcl206|psbdd01)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (PBLDD01B) offered for Kit query (PBLDD01K)",
        queryRe: /\b(?:pbldd01k|kit|with\s+batter)\b/i,
        offerRe: /\b(?:pbldd01b|bare\s+tool|tool\s+only|no\s+battery)\b/i
      },
      {
        kind: "kit_for_bare_tool",
        label: "Kit (PBLDD01K) offered for Bare Tool query (PBLDD01B)",
        queryRe: /\b(?:pbldd01b|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:pbldd01k|drill\s+kit|with\s+2\.0\s*ah\s+batteries)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:pressure\s+washer|inflator|leaf\s+blower|fan|bluetooth\s+speaker)\b/i
  },
  {
    id: "bosch-gex18v-5n",
    categoryId: "power-tools-batteries",
    brand: "Bosch",
    canonicalName: "Bosch 18V Brushless 5-In Random Orbit Sander (GEX18V-5N)",
    queryMatchRe: /\b(?:bosch\s+)?gex18v-?5\w*\b/i,
    offerIdentityRe: /\bgex18v-?5\w*\b/i,
    modelCodes: ["GEX18V-5N", "GEX18V-5B15"],
    minNewPriceUsd: 85,
    minRefurbPriceUsd: 60,
    typicalMsrpUsd: 149,
    siblingConflicts: [
      { label: "Bosch ROS20VSC Corded / GEX18V-6N 6-Inch", matchRe: /\b(?:ros20vsc|gex18v-?6|get75-?6n|corded)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare tool (GEX18V-5N) offered for Kit query (GEX18V-5B15)",
        queryRe: /\b(?:gex18v-?5b15|kit|with\s+batter)\b/i,
        offerRe: /\b(?:gex18v-?5n|bare\s+tool|tool\s+only|no\s+battery)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:dishwasher|laser\s+measure|refrigerator|espresso|mixer)\b/i
  },
  // -------------------- 8. SMART HOME & SECURITY (7) --------------------
  {
    id: "switchbot-hub-2",
    categoryId: "smart-home-security",
    brand: "SwitchBot",
    brandAliases: ["switchbot", "switch-bot"],
    canonicalName: "SwitchBot Hub 2 Matter-Enabled Smart Hub (W3202106)",
    queryMatchRe: /\bswitchbot\s+hub\s*2\b|\bw3202106\b/i,
    offerIdentityRe: /\b(?:hub\s*2|w3202106)\b/i,
    modelCodes: ["W3202106", "HUB2"],
    minNewPriceUsd: 38,
    minRefurbPriceUsd: 26,
    typicalMsrpUsd: 69.99,
    siblingConflicts: [
      { label: "SwitchBot Hub Mini / Hub 3", matchRe: /\b(?:hub\s*mini|hub\s*3)\b/i },
      { label: "SwitchBot Remote / Meter Plus / Bot / Keypad", matchRe: /\b(?:switchbot\s+remote|meter\s+plus|bot\s+smart|keypad\s+touch)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "SwitchBot Hub 2 + Curtain/Bot/Lock Combo Bundle",
        queryExcludeRe: /\b(?:bundle|combo|kit|pack|\+)\b/i,
        offerRe: /\b(?:bundle|combo|starter\s+kit|with\s+(?:curtain|bot|lock|meter|remote)|\+\s*(?:curtain|bot|lock|meter))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:curtain\s*3|lock\s+pro|robot\s+vacuum|k10\+|s10\s+robot|humidifier|blind\s+tilt)\b/i
  },
  {
    id: "ubiquiti-udm-pro",
    categoryId: "smart-home-security",
    brand: "Ubiquiti",
    brandAliases: ["ubiquiti", "unifi"],
    canonicalName: "Ubiquiti UniFi Dream Machine Pro (UDM-Pro)",
    queryMatchRe: /\b(?:ubiquiti\s+|unifi\s+)?(?:dream\s+machine\s+pro|udm-?pro)\b/i,
    queryExcludeRe: /\b(?:pro\s+max|se|special\s+edition)\b/i,
    offerIdentityRe: /\b(?:udm-?pro\b(?!-?max)|dream\s+machine\s+pro\b(?!\s+max))\b/i,
    modelCodes: ["UDM-PRO", "UDMPRO"],
    minNewPriceUsd: 260,
    minRefurbPriceUsd: 190,
    typicalMsrpUsd: 379,
    siblingConflicts: [
      { label: "UniFi Dream Machine SE (UDM-SE)", matchRe: /\b(?:udm-?se|special\s+edition)\b/i },
      { label: "UniFi Dream Machine Pro Max (UDM-Pro-Max)", matchRe: /\b(?:udm-?pro-?max|pro\s+max)\b/i },
      { label: "UniFi Cloud Gateway Ultra / Max / Express", matchRe: /\b(?:ucg-?ultra|ucg-?max|unifi\s+express|uxg-?lite|udr)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:access\s+point|u6\s+pro|u7\s+pro|g5\s+bullet\s+camera|poe\s+switch)\b/i
  },
  {
    id: "synology-ds923-plus",
    categoryId: "smart-home-security",
    brand: "Synology",
    canonicalName: "Synology 4-Bay DiskStation DS923+ (Diskless)",
    queryMatchRe: /\b(?:synology\s+)?ds923\+?\b/i,
    offerIdentityRe: /\bds923\+?\b/i,
    modelCodes: ["DS923+"],
    minNewPriceUsd: 420,
    minRefurbPriceUsd: 300,
    typicalMsrpUsd: 599.99,
    siblingConflicts: [
      { label: "Synology DS423+ / DS224+ / DS1522+ / DS920+ / DS723+", matchRe: /\b(?:ds423|ds224|ds1522|ds920|ds723|ds223|ds1821)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Synology DS923+ Populated Hard Drive Bundle",
        queryExcludeRe: /\b(?:bundle|tb|populated|with\s+drives?|hat3300|ironwolf)\b/i,
        offerRe: /\b(?:\d+tb\s+bundle|populated\s+with|bundle\s+with\s+\d+x?\s*\d+tb|with\s+\d+\s*x\s*\d+tb\s+hard\s+drives?)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:rt6600ax|wrx560|wi-?fi\s*\d*\s+router|bc500\s+camera)\b/i
  },
  {
    id: "ecobee-smart-thermostat-premium",
    categoryId: "smart-home-security",
    brand: "ecobee",
    canonicalName: "ecobee Smart Thermostat Premium (EB-STATE6-01)",
    queryMatchRe: /\becobee\s+smart\s+thermostat\s+premium\b|\beb-?state6-?01\b/i,
    offerIdentityRe: /\b(?:smart\s+thermostat\s+premium|eb-?state6-?01)\b/i,
    modelCodes: ["EB-STATE6-01"],
    minNewPriceUsd: 165,
    minRefurbPriceUsd: 115,
    typicalMsrpUsd: 249.99,
    siblingConflicts: [
      { label: "ecobee Smart Thermostat Enhanced (EB-STATE6L-01)", matchRe: /\b(?:enhanced|eb-?state6l)\b/i },
      { label: "ecobee Smart Thermostat Essential / ecobee3 lite", matchRe: /\b(?:essential|ecobee3\s+lite|eb-?state3lt)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:smartcamera|smart\s+doorbell|switch\+|contact\s+sensor)\b/i
  },
  {
    id: "arlo-pro-5s-2k",
    categoryId: "smart-home-security",
    brand: "Arlo",
    canonicalName: "Arlo Pro 5S 2K Spotlight Security Camera (VMC4060P)",
    queryMatchRe: /\barlo\s+pro\s*5s\b|\bvmc4060p\b/i,
    offerIdentityRe: /\b(?:pro\s*5s|vmc4060p)\b/i,
    modelCodes: ["VMC4060P"],
    minNewPriceUsd: 120,
    minRefurbPriceUsd: 80,
    typicalMsrpUsd: 249.99,
    siblingConflicts: [
      { label: "Arlo Pro 4 / Ultra 2 / Essential 2K", matchRe: /\b(?:pro\s*4|ultra\s*2|essential\s*2k|pro\s*3|vmc4050|vmc3050)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Arlo Pro 5S Multi-Camera Kit (2-Cam / 3-Cam / 4-Cam)",
        queryExcludeRe: /\b(?:2-?cam|3-?cam|4-?cam|pack|kit|bundle)\b/i,
        offerRe: /\b(?:[234][\s-]?(?:camera|cam|pack)\s+(?:kit|bundle|system))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:video\s+doorbell|floodlight\s+only|home\s+security\s+keypad)\b/i
  },
  {
    id: "ring-battery-doorbell-plus",
    categoryId: "smart-home-security",
    brand: "Ring",
    canonicalName: "Ring Battery Doorbell Plus (Head-to-Toe HD+)",
    queryMatchRe: /\bring\s+battery\s+doorbell\s+plus\b/i,
    offerIdentityRe: /\bbattery\s+doorbell\s+plus\b/i,
    modelCodes: ["B09WZBPX7K"],
    minNewPriceUsd: 85,
    minRefurbPriceUsd: 60,
    typicalMsrpUsd: 149.99,
    siblingConflicts: [
      { label: "Ring Battery Doorbell Pro / Wired / Base 2024", matchRe: /\b(?:doorbell\s+pro|doorbell\s+wired|doorbell\s*\(?2024(?:\s+release)?\)?|doorbell\s+2nd\s+gen|peephole\s+cam)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Ring Battery Doorbell Plus + Chime / Echo Show Bundle",
        queryExcludeRe: /\b(?:bundle|with\s+chime|with\s+echo|\+)\b/i,
        offerRe: /\b(?:bundle|with\s+chime|with\s+echo\s+show|\+\s*(?:chime|echo|stick\s+up\s+cam))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:alarm\s+\d+-?piece\s+kit|floodlight\s+cam|indoor\s+cam|car\s+cam)\b/i
  },
  {
    id: "philips-hue-bridge",
    categoryId: "smart-home-security",
    brand: "Philips Hue",
    brandAliases: ["philips hue", "philips", "hue"],
    canonicalName: "Philips Hue Smart Bridge (Model 558478)",
    queryMatchRe: /\bphilips\s+hue\s+(?:smart\s+)?bridge\b|\b558478\b/i,
    offerIdentityRe: /\b(?:hue\b.*\bbridge|558478)\b/i,
    modelCodes: ["558478", "458471"],
    minNewPriceUsd: 35,
    minRefurbPriceUsd: 24,
    typicalMsrpUsd: 59.99,
    siblingConflicts: [
      { label: "Philips Hue Play HDMI Sync Box", matchRe: /\bsync\s+box\b/i },
      { label: "Philips Hue Dimmer Switch / Smart Button / Tap Dial", matchRe: /\b(?:dimmer\s+switch|smart\s+button|tap\s+dial)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Philips Hue Starter Kit with Bulbs",
        queryExcludeRe: /\b(?:starter\s+kit|bundle|with\s+bulbs)\b/i,
        offerRe: /\b(?:starter\s+kit|with\s+\d+\s+(?:color|white)\s+bulbs|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:play\s+light\s+bar|gradient\s+lightstrip|secure\s+camera|sonicare\s+toothbrush)\b/i
  },
  // -------------------- 9. CAMERAS & DRONES (7) --------------------
  {
    id: "sony-a7-iv-body",
    categoryId: "cameras-drones",
    brand: "Sony",
    canonicalName: "Sony Alpha a7 IV Full-Frame Mirrorless Camera Body (ILCE-7M4)",
    queryMatchRe: /\bsony\s+(?:alpha\s+)?(?:a7\s*(?:iv|4)|ilce-?7m4)\b/i,
    queryExcludeRe: /\b(?:ilce-?7m4k|28-?70mm|lens\s+kit)\b/i,
    offerIdentityRe: /\b(?:a7\s*(?:iv|4)|ilce-?7m4)\b/i,
    modelCodes: ["ILCE-7M4", "ILCE7M4"],
    minNewPriceUsd: 1650,
    minRefurbPriceUsd: 1250,
    typicalMsrpUsd: 2498,
    siblingConflicts: [
      { label: "Sony a7 III (ILCE-7M3)", matchRe: /\b(?:a7\s*(?:iii|3)|ilce-?7m3)\b/i },
      { label: "Sony a7C II / a7R V / a7S III / a6700", matchRe: /\b(?:a7c\s*(?:ii|r)?|ilce-?7cm2|a7r\s*(?:v|iv|5|4)|ilce-?7rm5|a7s\s*(?:iii|3)|a6700|zv-?e1)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Sony a7 IV Lens / Accessory Mega Bundle",
        queryExcludeRe: /\b(?:kit|bundle|with\s+28-?70|lens)\b/i,
        offerRe: /\b(?:ilce-?7m4k|with\s+28-?70mm\s+lens|accessory\s+bundle|creator\s+bundle|\+\s*(?:64gb|128gb|tripod|bag))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:wh-?1000xm|wf-?1000xm|bravia\s+tv|playstation|ps5|soundbar)\b/i
  },
  {
    id: "fujifilm-x100vi",
    categoryId: "cameras-drones",
    brand: "Fujifilm",
    canonicalName: "Fujifilm X100VI Digital Camera",
    queryMatchRe: /\b(?:fujifilm\s+)?x100vi\b/i,
    offerIdentityRe: /\bx100vi\b/i,
    modelCodes: ["X100VI"],
    minNewPriceUsd: 1250,
    minRefurbPriceUsd: 950,
    typicalMsrpUsd: 1599.95,
    siblingConflicts: [
      { label: "Fujifilm X100V / X100F / X100T", matchRe: /\b(?:x100v\b(?!i)|x100f|x100t|x100s)\b/i },
      { label: "Fujifilm X-T50 / X-T5 / X-S20 / X-M5", matchRe: /\b(?:x-?t50|x-?t5|x-?s20|x-?m5|x-?e4)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:instax\s+mini|instax\s+link\s+printer|photo\s+film\s+pack)\b/i
  },
  {
    id: "canon-eos-r6-mark-ii",
    categoryId: "cameras-drones",
    brand: "Canon",
    canonicalName: "Canon EOS R6 Mark II Mirrorless Camera Body",
    queryMatchRe: /\bcanon\s+eos\s+r6\s+(?:mark\s+ii|mk\s*ii|ii)\b/i,
    offerIdentityRe: /\beos\s+r6\s+(?:mark\s+ii|mk\s*ii|ii)\b/i,
    modelCodes: ["5666C002", "EOSR6MK2"],
    minNewPriceUsd: 1500,
    minRefurbPriceUsd: 1150,
    typicalMsrpUsd: 2499,
    siblingConflicts: [
      { label: "Canon EOS R6 Mark I (original)", matchRe: /\beos\s+r6\b(?!\s*(?:mark\s+ii|mk\s*ii|ii))/i },
      { label: "Canon EOS R8 / R5 / R7 / R50 / RP", matchRe: /\beos\s+(?:r8|r5|r7|r50|r10|rp)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Canon EOS R6 Mark II Lens/Accessory Bundle",
        queryExcludeRe: /\b(?:kit|bundle|with\s+rf\s*24-?105|lens)\b/i,
        offerRe: /\b(?:with\s+rf\s*24-?105mm|lens\s+kit|deluxe\s+bundle|\+\s*(?:sd\s+card|tripod|bag))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:pixma|imageclass|selphy|inkjet\s+printer|laser\s+printer|powershot\s+g7)\b/i
  },
  {
    id: "dji-mini-4-pro",
    categoryId: "cameras-drones",
    brand: "DJI",
    canonicalName: "DJI Mini 4 Pro Drone (with RC-N2 or RC 2)",
    queryMatchRe: /\bdji\s+mini\s*4\s+pro\b/i,
    queryExcludeRe: /\bfly\s+more\s+combo\b/i,
    offerIdentityRe: /\bmini\s*4\s+pro\b/i,
    modelCodes: ["CP.MA.00000731.01", "MINI4PRO"],
    minNewPriceUsd: 540,
    minRefurbPriceUsd: 400,
    typicalMsrpUsd: 759,
    siblingConflicts: [
      { label: "DJI Mini 3 Pro / Mini 3 / Mini 4K / Mini 2 SE", matchRe: /\b(?:mini\s*3\s+pro|mini\s*3\b|mini\s*4k|mini\s*2\s*se)\b/i },
      { label: "DJI Air 3 / Air 3S / Avata 2 / Mavic 3", matchRe: /\b(?:air\s*3s?|avata\s*2|mavic\s*3|dji\s+neo)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "DJI Mini 4 Pro Fly More Combo / Plus Bundle",
        queryExcludeRe: /\b(?:fly\s+more|combo|bundle)\b/i,
        offerRe: /\b(?:fly\s+more\s+combo|mega\s+bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:osmo\s+pocket|osmo\s+action|osmo\s+mobile|dji\s+mic\s*2|dji\s+power\s+1000|ronin\s+rs)\b/i
  },
  {
    id: "dji-osmo-pocket-3",
    categoryId: "cameras-drones",
    brand: "DJI",
    canonicalName: "DJI Osmo Pocket 3 Gimbal Camera",
    queryMatchRe: /\bdji\s+osmo\s+pocket\s*3\b|\bosmo\s+pocket\s*3\b/i,
    queryExcludeRe: /\bcreator\s+combo\b/i,
    offerIdentityRe: /\bosmo\s+pocket\s*3\b/i,
    modelCodes: ["CP.OS.00000301.01", "OSMOPOCKET3"],
    minNewPriceUsd: 370,
    minRefurbPriceUsd: 270,
    typicalMsrpUsd: 519,
    siblingConflicts: [
      { label: "DJI Pocket 2", matchRe: /\bpocket\s*2\b/i },
      { label: "DJI Osmo Action 4 / 5 Pro / Osmo Mobile 6", matchRe: /\b(?:osmo\s+action|osmo\s+mobile)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "DJI Osmo Pocket 3 Creator Combo Bundle",
        queryExcludeRe: /\b(?:creator\s+combo|combo|bundle)\b/i,
        offerRe: /\b(?:creator\s+combo|vlogging\s+bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:mini\s*4\s+pro|air\s*3|avata\s*2|dji\s+mic\s*2|dji\s+power\s+1000)\b/i
  },
  {
    id: "gopro-hero13-black",
    categoryId: "cameras-drones",
    brand: "GoPro",
    canonicalName: "GoPro HERO13 Black Action Camera",
    queryMatchRe: /\bgopro\s+hero\s*13(?:\s+black)?\b/i,
    queryExcludeRe: /\b(?:creator\s+edition|bundle)\b/i,
    offerIdentityRe: /\bhero\s*13\b/i,
    modelCodes: ["CHDHX-131-CN", "HERO13"],
    minNewPriceUsd: 250,
    minRefurbPriceUsd: 180,
    typicalMsrpUsd: 399.99,
    siblingConflicts: [
      { label: "GoPro HERO12 / HERO11 / HERO10 / HERO (2024) / MAX", matchRe: /\b(?:hero\s*12|hero\s*11|hero\s*10|gopro\s+hero\s*\(?2024\)?|gopro\s+max)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "GoPro HERO13 Creator Edition / Accessory Bundle",
        queryExcludeRe: /\b(?:creator\s+edition|bundle|kit)\b/i,
        offerRe: /\b(?:creator\s+edition|accessory\s+bundle|50-?in-?1\s+bundle)\b/i
      }
    ]
  },
  {
    id: "insta360-x4",
    categoryId: "cameras-drones",
    brand: "Insta360",
    canonicalName: "Insta360 X4 8K 360 Action Camera",
    queryMatchRe: /\binsta360\s+x4\b/i,
    queryExcludeRe: /\b(?:bundle|kit|get-?set|motorcycle|snow)\b/i,
    offerIdentityRe: /\binsta360\s+x4\b|\bx4\b/i,
    modelCodes: ["CINSABMA", "INSTA360X4"],
    minNewPriceUsd: 340,
    minRefurbPriceUsd: 240,
    typicalMsrpUsd: 499.99,
    siblingConflicts: [
      { label: "Insta360 X3 / Ace Pro / Ace Pro 2 / GO 3S", matchRe: /\b(?:insta360\s+x3|\bx3\b|ace\s+pro|go\s*3s?)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Insta360 X4 Motorcycle/Get-Set Bundle",
        queryExcludeRe: /\b(?:bundle|kit|combo)\b/i,
        offerRe: /\b(?:motorcycle\s+bundle|get-?set\s+bundle|ultimate\s+bundle|snow\s+bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:link\s*2|webcam|flow\s+pro\s+gimbal)\b/i
  },
  // -------------------- 10. FITNESS & RECOVERY (7) --------------------
  {
    id: "theragun-pro-plus",
    categoryId: "fitness-recovery",
    brand: "Therabody",
    brandAliases: ["therabody", "theragun"],
    canonicalName: "Therabody Theragun PRO Plus Percussive Therapy Device",
    queryMatchRe: /\btheragun\s+pro\s+plus\b/i,
    offerIdentityRe: /\btheragun\s+pro\s+plus\b/i,
    modelCodes: ["THERAGUNPROPLUS"],
    minNewPriceUsd: 380,
    minRefurbPriceUsd: 260,
    typicalMsrpUsd: 599,
    siblingConflicts: [
      { label: "Theragun PRO (non-Plus) / Prime / Relief / Mini / Sense", matchRe: /\b(?:theragun\s+(?:prime|relief|mini|sense)|theragun\s+pro\b(?!\s+plus))\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:smartgoggles|theramask|recoveryair|wave\s+roller)\b/i
  },
  {
    id: "garmin-forerunner-265",
    categoryId: "fitness-recovery",
    brand: "Garmin",
    canonicalName: "Garmin Forerunner 265 GPS Running Smartwatch (46mm)",
    queryMatchRe: /\bgarmin\s+forerunner\s+265\b|\bforerunner\s+265\b/i,
    queryExcludeRe: /\b265s\b/i,
    offerIdentityRe: /\bforerunner\s+265\b(?!s)/i,
    modelCodes: ["010-02810-00", "FR265"],
    minNewPriceUsd: 280,
    minRefurbPriceUsd: 195,
    typicalMsrpUsd: 449.99,
    siblingConflicts: [
      { label: "Garmin Forerunner 265S (42mm smaller model)", matchRe: /\b265s\b/i },
      { label: "Garmin Forerunner 165 / 255 / 965 / 55 / Venu 3", matchRe: /\b(?:forerunner\s+(?:165|255|965|955|55)|venu\s*3|fenix\s*7|instinct\s*2)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:drivesmart|gps\s+navigator|dash\s+cam|fishfinder|striker|edge\s+\d{3,4}\s+bike|inreach)\b/i
  },
  {
    id: "garmin-fenix-7-pro",
    categoryId: "fitness-recovery",
    brand: "Garmin",
    canonicalName: "Garmin fenix 7 Pro Solar / Sapphire Solar (47mm)",
    queryMatchRe: /\bgarmin\s+f[eē]nix\s*7\s+pro\b/i,
    queryExcludeRe: /\b(?:7x|7s)\b/i,
    offerIdentityRe: /\bf[eē]nix\s*7\s+pro\b/i,
    modelCodes: ["010-02777-10", "FENIX7PRO"],
    minNewPriceUsd: 520,
    minRefurbPriceUsd: 380,
    typicalMsrpUsd: 899.99,
    siblingConflicts: [
      { label: "Garmin fenix 7X Pro (51mm) / 7S Pro (42mm)", matchRe: /\bf[eē]nix\s*(?:7x|7s)\b/i },
      { label: "Garmin fenix 7 (non-Pro) / fenix 8 / Epix Pro", matchRe: /\b(?:f[eē]nix\s*7\b(?!\s+pro)|f[eē]nix\s*8|epix\s+pro|forerunner\s+\d{3})\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:drivesmart|dash\s+cam|fishfinder|edge\s+1040|inreach)\b/i
  },
  {
    id: "oura-ring-4",
    categoryId: "fitness-recovery",
    brand: "Oura",
    canonicalName: "Oura Ring 4 Smart Ring",
    queryMatchRe: /\boura\s+ring\s*(?:gen\s*)?4\b/i,
    offerIdentityRe: /\boura\s+ring\s*(?:gen\s*)?4\b/i,
    modelCodes: ["OURARING4"],
    minNewPriceUsd: 240,
    minRefurbPriceUsd: 170,
    typicalMsrpUsd: 349,
    familyAccessoryRe: /\b(?:sizing\s+kit|ring\s+sizer|charger\s+set\s+only)\b/i,
    siblingConflicts: [
      { label: "Oura Ring Gen 3 (Heritage / Horizon)", matchRe: /\b(?:gen\s*3|generation\s*3|horizon|heritage)\b/i }
    ]
  },
  {
    id: "bowflex-selecttech-552",
    categoryId: "fitness-recovery",
    brand: "Bowflex",
    canonicalName: "Bowflex SelectTech 552 Adjustable Dumbbells (Pair)",
    queryMatchRe: /\bbowflex\s+selecttech\s+552\b/i,
    queryExcludeRe: /\b(?:single|1\s+dumbbell|one\s+dumbbell)\b/i,
    offerIdentityRe: /\bselecttech\s+552\b/i,
    modelCodes: ["100131", "SELECTTECH552"],
    minNewPriceUsd: 260,
    minRefurbPriceUsd: 180,
    typicalMsrpUsd: 429,
    siblingConflicts: [
      { label: "Bowflex SelectTech 1090 / 840 Kettlebell", matchRe: /\b(?:selecttech\s+1090|selecttech\s+840|kettlebell)\b/i }
    ],
    bundleRules: [
      {
        kind: "single_for_pair",
        label: "Single Dumbbell (1 unit) offered instead of standard Pair",
        queryExcludeRe: /\b(?:single|1\s+unit|one\s+dumbbell)\b/i,
        offerRe: /\b(?:single\s+dumbbell|1\s+dumbbell|sold\s+individually|single\s+unit|qty\s*1\s+dumbbell)\b/i
      },
      {
        kind: "extended_bundle_for_standalone",
        label: "Bowflex 552 + Stand + Bench Bundle",
        queryExcludeRe: /\b(?:with\s+stand|bundle|bench|\+)\b/i,
        offerRe: /\b(?:with\s+dumbbell\s+stand|\+\s*(?:stand|media\s+rack|bench)|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:velocore|exercise\s+bike|max\s+trainer|treadmill|weight\s+bench\s+only)\b/i
  },
  {
    id: "concept2-rowerg",
    categoryId: "fitness-recovery",
    brand: "Concept2",
    canonicalName: "Concept2 RowErg Indoor Rowing Machine (with PM5)",
    queryMatchRe: /\bconcept2\s+(?:rowerg|model\s+d)\b/i,
    offerIdentityRe: /\b(?:rowerg|model\s+d\s+indoor\s+rower)\b/i,
    modelCodes: ["ROWERG-PM5"],
    minNewPriceUsd: 780,
    minRefurbPriceUsd: 580,
    typicalMsrpUsd: 990,
    siblingConflicts: [
      { label: "Concept2 SkiErg / BikeErg", matchRe: /\b(?:skierg|bikeerg)\b/i }
    ]
  },
  {
    id: "hyperice-normatec-3-legs",
    categoryId: "fitness-recovery",
    brand: "Hyperice",
    canonicalName: "Hyperice Normatec 3 Legs Dynamic Air Compression System",
    queryMatchRe: /\b(?:hyperice\s+)?normatec\s*3(?:\s+legs)?\b/i,
    queryExcludeRe: /\b(?:lower\s+body|full\s+body|pro)\b/i,
    offerIdentityRe: /\bnormatec\s*3\b/i,
    modelCodes: ["60080", "NORMATEC3"],
    minNewPriceUsd: 520,
    minRefurbPriceUsd: 380,
    typicalMsrpUsd: 799,
    siblingConflicts: [
      { label: "Normatec 2.0 / Normatec Go / Normatec 3 Lower Body", matchRe: /\b(?:normatec\s*2\.0|normatec\s+go|lower\s+body|full\s+body)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:hypervolt|venom\s+2|vyper\s+3|hypersphere)\b/i
  },
  // -------------------- 11. LAWN & OUTDOOR (7) --------------------
  {
    id: "ego-lm2135sp",
    categoryId: "lawn-outdoor",
    brand: "EGO",
    brandAliases: ["ego", "ego power+"],
    canonicalName: "EGO POWER+ 56V 21-In Select Cut Self-Propelled Lawn Mower (LM2135SP)",
    queryMatchRe: /\bego\s+(?:power\+?\s+)?lm2135sp\b|\blm2135sp\b/i,
    offerIdentityRe: /\b(?:lm2135sp|lm2130sp)\b/i,
    modelCodes: ["LM2135SP"],
    minNewPriceUsd: 420,
    minRefurbPriceUsd: 300,
    typicalMsrpUsd: 749,
    siblingConflicts: [
      { label: "EGO LM2102SP / LM2156SP / LM2167SP / LM2114", matchRe: /\b(?:lm2102sp|lm2156sp|lm2167sp|lm2114|lm2206sp|lm2100)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare Tool Mower (LM2130SP, no battery/charger) offered for Kit (LM2135SP)",
        queryExcludeRe: /\b(?:lm2130sp|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:lm2130sp|bare\s+tool|tool\s+only|battery\s+(?:&|and)\s+charger\s+not\s+included)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:leaf\s+blower|lb\d{4}|chainsaw|cs\d{4}|snow\s+blower|string\s+trimmer|hedge\s+trimmer|nexus\s+power)\b/i
  },
  {
    id: "ego-lb7654",
    categoryId: "lawn-outdoor",
    brand: "EGO",
    brandAliases: ["ego", "ego power+"],
    canonicalName: "EGO POWER+ 56V 765 CFM Leaf Blower Kit (LB7654)",
    queryMatchRe: /\bego\s+(?:power\+?\s+)?(?:765\s*cfm\s+)?lb7654\b|\blb7654\b/i,
    offerIdentityRe: /\b(?:lb7654|lb7650|765\s*cfm)\b/i,
    modelCodes: ["LB7654"],
    minNewPriceUsd: 199,
    minRefurbPriceUsd: 140,
    typicalMsrpUsd: 329,
    siblingConflicts: [
      { label: "EGO LB6504 / LB6151 / LB5302 / LB6703", matchRe: /\b(?:lb6504|lb6500|lb6151|lb5302|lb6703|650\s*cfm|615\s*cfm|530\s*cfm)\b/i }
    ],
    bundleRules: [
      {
        kind: "bare_tool_for_kit",
        label: "Bare Tool Blower (LB7650, no battery) offered for Kit (LB7654)",
        queryExcludeRe: /\b(?:lb7650|bare\s+tool|tool\s+only)\b/i,
        offerRe: /\b(?:lb7650|bare\s+tool|tool\s+only|no\s+battery)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:lawn\s+mower|lm\d{4}|chainsaw|snow\s+blower|string\s+trimmer)\b/i
  },
  {
    id: "weber-genesis-e325s",
    categoryId: "lawn-outdoor",
    brand: "Weber",
    canonicalName: "Weber Genesis E-325s 3-Burner Gas Grill",
    queryMatchRe: /\bweber\s+genesis\s+e-?325s\b/i,
    offerIdentityRe: /\bgenesis\s+e-?325s\b/i,
    modelCodes: ["35310001", "E-325S"],
    minNewPriceUsd: 620,
    minRefurbPriceUsd: 450,
    typicalMsrpUsd: 899,
    siblingConflicts: [
      { label: "Weber Spirit II E-310 / Spirit E-325s / Genesis E-335 / S-335 / Q 1200", matchRe: /\b(?:spirit\s+(?:ii\s+)?e-?3\d{2}s?|genesis\s+(?:s-?335|e-?335|e-?435|spx-?435)|weber\s+q\s*1200|original\s+kettle)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:igrill\s*3|thermometer|charcoal\s+chimney|smokefire\s+pellets|griddle\s+tool\s+set)\b/i
  },
  {
    id: "traeger-pro-575",
    categoryId: "lawn-outdoor",
    brand: "Traeger",
    canonicalName: "Traeger Pro 575 Wood Pellet Grill (TFB57GLE)",
    queryMatchRe: /\btraeger\s+pro\s*575\b|\btfb57gle\b/i,
    offerIdentityRe: /\b(?:pro\s*575|tfb57gle)\b/i,
    modelCodes: ["TFB57GLE", "PRO575"],
    minNewPriceUsd: 499,
    minRefurbPriceUsd: 360,
    typicalMsrpUsd: 799.95,
    siblingConflicts: [
      { label: "Traeger Pro 780 / Ironwood / Timberline / Tailgater / Ranger", matchRe: /\b(?:pro\s*780|ironwood|timberline|tailgater|ranger|pro\s*22|pro\s*34)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:flatrock|flat\s+top\s+griddle|wood\s+pellets\s+20\s*lb|bbq\s+sauce|rub\s+pack)\b/i
  },
  {
    id: "yeti-tundra-45",
    categoryId: "lawn-outdoor",
    brand: "YETI",
    canonicalName: "YETI Tundra 45 Hard Cooler",
    queryMatchRe: /\byeti\s+tundra\s+45\b/i,
    offerIdentityRe: /\btundra\s+45\b/i,
    modelCodes: ["YT45W", "TUNDRA45"],
    minNewPriceUsd: 210,
    minRefurbPriceUsd: 150,
    typicalMsrpUsd: 325,
    siblingConflicts: [
      { label: "YETI Tundra 35 / 65 / Haul / Roadie 24 / Hopper Flip", matchRe: /\b(?:tundra\s+(?:35|65|75|105|haul)|roadie\s+(?:24|48|60)|hopper\s+flip)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:rambler\s+\d+\s*oz|tumbler|colster|boomer\s+\d+\s+dog\s+bowl|camino\s+carryall|panga\s+backpack|trailhead\s+chair)\b/i
  },
  {
    id: "jackery-explorer-1000-v2",
    categoryId: "lawn-outdoor",
    brand: "Jackery",
    canonicalName: "Jackery Explorer 1000 v2 Portable Power Station (1070Wh)",
    queryMatchRe: /\bjackery\s+explorer\s+1000\s+v2\b/i,
    queryExcludeRe: /\b(?:solar\s+generator|with\s+solar|bundle|\+)\b/i,
    offerIdentityRe: /\b(?:explorer|solar\s+generator)\s+1000\s+v2\b/i,
    modelCodes: ["JE-1000D", "EXPLORER1000V2"],
    minNewPriceUsd: 350,
    minRefurbPriceUsd: 250,
    typicalMsrpUsd: 799,
    siblingConflicts: [
      { label: "Jackery Explorer 1000 v1 (original) / 1000 Plus / 1000 Pro / 300 Plus / 2000 Plus", matchRe: /\b(?:explorer\s+1000\s+(?:plus|pro)|explorer\s+1000\b(?!\s+v2)|explorer\s+(?:300|500|2000))\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Jackery Explorer 1000 v2 + SolarSaga Panel Solar Generator Bundle",
        queryExcludeRe: /\b(?:solar\s+generator|with\s+solar|solarsaga|bundle|\+)\b/i,
        offerRe: /\b(?:solar\s+generator\s+1000\s+v2|with\s+(?:100w|200w)\s+solar\s+panel|\+\s*solarsaga|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:hard\s+cooler|tundra\s+\d+|lawn\s+mower|gas\s+grill)\b/i
  },
  {
    id: "ecoflow-delta-2",
    categoryId: "lawn-outdoor",
    brand: "EcoFlow",
    canonicalName: "EcoFlow DELTA 2 Portable Power Station (1024Wh)",
    queryMatchRe: /\becoflow\s+delta\s*2\b/i,
    queryExcludeRe: /\b(?:max|pro|extra\s+battery|solar\s+generator|bundle)\b/i,
    offerIdentityRe: /\bdelta\s*2\b(?!\s*max)/i,
    modelCodes: ["ZMR330-US", "DELTA2"],
    minNewPriceUsd: 350,
    minRefurbPriceUsd: 250,
    typicalMsrpUsd: 999,
    siblingConflicts: [
      { label: "EcoFlow DELTA 2 Max / DELTA Pro / DELTA 3 / RIVER 2 Pro", matchRe: /\b(?:delta\s*2\s+max|delta\s+pro|delta\s*3|river\s*2|river\s*3)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "EcoFlow DELTA 2 + Solar Panel / Extra Battery Bundle",
        queryExcludeRe: /\b(?:solar|extra\s+battery|bundle|\+)\b/i,
        offerRe: /\b(?:with\s+(?:220w|400w)\s+solar\s+panel|\+\s*(?:solar|extra\s+battery)|solar\s+generator\s+bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:wave\s*2|portable\s+air\s+conditioner|glacier\s+fridge|blade\s+mower)\b/i
  },
  // -------------------- 12. OFFICE & ERGONOMICS (7) --------------------
  {
    id: "herman-miller-aeron-remastered",
    categoryId: "office-ergonomics",
    brand: "Herman Miller",
    canonicalName: "Herman Miller Aeron Ergonomic Chair (Remastered)",
    queryMatchRe: /\bherman\s+miller\s+aeron(?:\s+remastered)?\b/i,
    queryExcludeRe: /\bclassic\b/i,
    offerIdentityRe: /\baeron\b/i,
    modelCodes: ["AER1B23DW", "AERON"],
    minNewPriceUsd: 950,
    minRefurbPriceUsd: 450,
    typicalMsrpUsd: 1695,
    siblingConflicts: [
      { label: "Herman Miller Aeron Classic (pre-2016)", matchRe: /\baeron\s+classic\b|\bclassic\s+aeron\b/i },
      { label: "Herman Miller Embody / Mirra 2 / Sayl / Cosm / Lino", matchRe: /\b(?:embody|mirra\s*2?|sayl|cosm|lino|verus)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:nelson\b.*\blamp|bubble\s+pendant\s+lamp|eames\s+lounge|noguchi\s+table|standing\s+desk)\b/i
  },
  {
    id: "steelcase-leap-v2",
    categoryId: "office-ergonomics",
    brand: "Steelcase",
    canonicalName: "Steelcase Leap V2 Ergonomic Office Chair",
    queryMatchRe: /\bsteelcase\s+leap(?:\s+v2)?\b/i,
    queryExcludeRe: /\bv1\b/i,
    offerIdentityRe: /\bleap\b/i,
    modelCodes: ["46216179", "LEAPV2"],
    minNewPriceUsd: 780,
    minRefurbPriceUsd: 320,
    typicalMsrpUsd: 1399,
    siblingConflicts: [
      { label: "Steelcase Leap V1 (older generation)", matchRe: /\bleap\s+v1\b/i },
      { label: "Steelcase Gesture / Amia / Series 1 / Series 2 / Think", matchRe: /\b(?:gesture|amia|series\s*1|series\s*2|think\s+chair|karman)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:solo\s+sit-?to-?stand|standing\s+desk|migration\s+se\s+desk)\b/i
  },
  {
    id: "logitech-mx-master-3s",
    categoryId: "office-ergonomics",
    brand: "Logitech",
    canonicalName: "Logitech MX Master 3S Wireless Performance Mouse",
    queryMatchRe: /\b(?:logitech\s+)?mx\s+master\s+3s\b/i,
    offerIdentityRe: /\bmx\s+master\s+3s\b/i,
    modelCodes: ["910-006556", "910-006557", "MXMASTER3S"],
    minNewPriceUsd: 65,
    minRefurbPriceUsd: 42,
    typicalMsrpUsd: 99.99,
    siblingConflicts: [
      { label: "Logitech MX Master 3 (non-S) / MX Master 2S", matchRe: /\b(?:mx\s+master\s+3\b(?!s)|mx\s+master\s+2s)\b/i },
      { label: "Logitech MX Anywhere 3S / MX Vertical / Lift", matchRe: /\b(?:mx\s+anywhere|mx\s+vertical|logitech\s+lift|g\s+pro\s+x\s+superlight)\b/i }
    ],
    bundleRules: [
      {
        kind: "extended_bundle_for_standalone",
        label: "Logitech MX Master 3S + MX Keys S Combo Bundle",
        queryExcludeRe: /\b(?:combo|bundle|with\s+mx\s+keys|\+)\b/i,
        offerRe: /\b(?:mx\s+keys\s+s\s+combo|\+\s*mx\s+keys|keyboard\s+(?:&|and)\s+mouse\s+combo|bundle)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:mx\s+keys\s+s\b(?!.*master)|brio\s+4k|webcam|yeti\s+microphone|litra\s+glow)\b/i
  },
  {
    id: "keychron-q1-max",
    categoryId: "office-ergonomics",
    brand: "Keychron",
    canonicalName: "Keychron Q1 Max QMK/VIA Wireless Custom Mechanical Keyboard (Fully Assembled)",
    queryMatchRe: /\bkeychron\s+q1\s+max\b/i,
    queryExcludeRe: /\bbarebone\b/i,
    offerIdentityRe: /\bq1\s+max\b/i,
    modelCodes: ["Q1M-M1", "Q1MAX"],
    minNewPriceUsd: 155,
    minRefurbPriceUsd: 110,
    typicalMsrpUsd: 219,
    siblingConflicts: [
      { label: "Keychron Q1 Pro / Q1 Wired / Q1 HE / V1 Max / Q2 Max / K2 Pro", matchRe: /\b(?:q1\s+pro|q1\s+he|q1\s+v2|v1\s+max|q2\s+max|q3\s+max|k2\s+pro|k8\s+pro)\b/i }
    ],
    bundleRules: [
      {
        kind: "barebone_for_assembled",
        label: "Barebone Kit (no switches / no keycaps) offered for Fully Assembled Keyboard query",
        queryExcludeRe: /\bbarebone\b/i,
        offerRe: /\b(?:barebone(?:\s+kit|\s+knob)?|no\s+switches|without\s+(?:switches|keycaps))\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:m3\s+mini|wireless\s+mouse|lemokey\s+mouse|palm\s+rest\s+only)\b/i
  },
  {
    id: "flexispot-e7",
    categoryId: "office-ergonomics",
    brand: "FlexiSpot",
    canonicalName: "FlexiSpot E7 Standing Desk (Complete Desk)",
    queryMatchRe: /\bflexispot\s+e7\b/i,
    queryExcludeRe: /\b(?:e7\s+pro|e7\s+plus|frame\s+only)\b/i,
    offerIdentityRe: /\be7\b(?!\s*(?:pro|plus))/i,
    modelCodes: ["E7", "E7B"],
    minNewPriceUsd: 299,
    minRefurbPriceUsd: 210,
    typicalMsrpUsd: 499.99,
    siblingConflicts: [
      { label: "FlexiSpot E7 Pro / E7 Plus / E5 / EN1 / EC1", matchRe: /\b(?:e7\s+pro|e7\s+plus|flexispot\s+(?:e5|en1|ec1|e2|e6))\b/i }
    ],
    bundleRules: [
      {
        kind: "frame_only_for_complete",
        label: "Standing Desk Frame Only (desktop not included) offered for Complete Standing Desk query",
        queryExcludeRe: /\b(?:frame\s+only|legs\s+only)\b/i,
        offerRe: /\b(?:frame\s+only|legs\s+only|desktop\s+not\s+included|no\s+desktop|without\s+desktop)\b/i
      }
    ],
    sameBrandCrossCategoryRe: /\b(?:c7\s+ergonomic|office\s+chair|recliner|desk\s+bike)\b/i
  },
  {
    id: "brother-hl-l2460dw",
    categoryId: "office-ergonomics",
    brand: "Brother",
    canonicalName: "Brother HL-L2460DW Wireless Compact Monochrome Laser Printer",
    queryMatchRe: /\b(?:brother\s+)?hl-?l2460dw\b/i,
    offerIdentityRe: /\bhl-?l2460dw\b/i,
    modelCodes: ["HL-L2460DW", "HLL2460DW"],
    minNewPriceUsd: 105,
    minRefurbPriceUsd: 75,
    typicalMsrpUsd: 159.99,
    siblingConflicts: [
      { label: "Brother HL-L2350DW / HL-L2405W / MFC-L2820DW / HL-L3220CDW", matchRe: /\b(?:hl-?l2350dw|hl-?l2405w|hl-?l2390dw|mfc-?l2820dw|hl-?l3220cdw|dcp-?l2640dw)\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:sewing\s+machine|p-?touch|label\s+maker|embroidery\s+machine)\b/i
  },
  {
    id: "benq-screenbar-halo",
    categoryId: "office-ergonomics",
    brand: "BenQ",
    canonicalName: "BenQ ScreenBar Halo LED Monitor Light Bar",
    queryMatchRe: /\bbenq\s+screenbar\s+halo\b|\bscreenbar\s+halo\b/i,
    offerIdentityRe: /\bscreenbar\s+halo\b/i,
    modelCodes: ["CR20_C", "SCREENBARHALO"],
    minNewPriceUsd: 115,
    minRefurbPriceUsd: 80,
    typicalMsrpUsd: 179,
    siblingConflicts: [
      { label: "BenQ ScreenBar Pro / ScreenBar Plus / ScreenBar Original", matchRe: /\b(?:screenbar\s+pro|screenbar\s+plus|screenbar\s+e-?reading\s+lamp\b(?!.*halo))\b/i }
    ],
    sameBrandCrossCategoryRe: /\b(?:projector|mobiuz\s+monitor|pd2705u|designer\s+monitor|zowie\s+mouse)\b/i
  }
];
const SKU_KNOWLEDGE_GRAPH_STATS = {
  categoryCount: SKU_CATEGORIES.length,
  familyCount: SKU_PRODUCT_FAMILIES.length,
  totalSiblingConflictRules: SKU_PRODUCT_FAMILIES.reduce((acc, f) => acc + f.siblingConflicts.length, 0),
  totalBundleRules: SKU_PRODUCT_FAMILIES.reduce((acc, f) => acc + (f.bundleRules?.length ?? 0), 0)
};
const REFURB_ONLY_DOMAINS = /* @__PURE__ */ new Set([
  "backmarket.com",
  "swappa.com",
  "gazelle.com",
  "decluttr.com",
  "plug.tech",
  "reebelo.com"
]);
const REFURB_ONLY_MERCHANT_RE = /\b(back\s*market|swappa|gazelle|decluttr|plug\.tech|reebelo)\b/i;
const OPEN_BOX_RE = /\b(?:new\s+opn\s+bx|opn\s+bx|open[\s-]?box|openbox|open\s+bx|new\s*\(?\s*other\s*\)?|store\s+display|floor\s+model|customer\s+return|damaged\s+box|box\s+opened|demo\s+unit|unsealed\s+box)\b/i;
const TRUE_CERTIFIED_REFURBISHED_RE = /\b(factory\s+refurbished|manufacturer\s+refurbished|official\s+refurbished|apple\s+certified(?:\s+refurbished)?|geek\s+squad\s+certified|amazon\s+renewed\s+premium|renewed\s+premium|brand\s+outlet\s+certified|ebay\s+certified\s+refurbished|dyson\s+(?:official\s+)?(?:outlet\s+)?refurbished|breville\s+(?:certified\s+)?reman(?:ufactured)?|vitamix\s+certified\s+reconditioned|kitchenaid\s+certified\s+refurbished|sonos\s+certified\s+refurbished|bose\s+factory\s+renewed|dell\s+outlet\s+certified|certified\s+refurbished|certified\s+reconditioned)\b/i;
const SELLER_REFURBISHED_RE = /\b(seller\s+refurbished|third[\s-]?party\s+refurbished|refurbished|renewed|reconditioned|restored|scratch\s*(?:&|and)\s*dent|grade\s+[abc]\s+refurb|ebay\s+refurbished\s*-\s*(?:good|very\s+good|excellent)|walmart\s+restored|professionally\s+restored)\b/i;
const USED_OR_PARTS_RE = /\b(for\s+parts|parts\s+only|not\s+working|broken|defective|as-?is|salvage|untested|cracked\s+screen|won'?t\s+(?:turn\s+on|power\s+on)|pre-?owned|preowned|second[\s-]?hand|heavily\s+used|used\s*[-–—]\s*(?:fair|poor|good|acceptable|like\s+new)|^used\b|\bused\s+condition\b)\b/i;
const BROKEN_OR_PARTS_RE = /\b(for\s+parts|parts\s+only|not\s+working|broken|defective|as-?is\s+for\s+parts|salvage|untested|cracked\s+screen|won'?t\s+(?:turn\s+on|power\s+on)|read\s+description\s+only|shell\s+only|dummy\s+unit)\b/i;
const EMPTY_BOX_OR_PAPER_RE = /\b(empty\s+box|box\s+only|original\s+box\s+only|retail\s+box\s+only|manual\s+only|instruction\s+manual\s+only|user\s+guide\s+only|brochure\s+only|packaging\s+only)\b/i;
const OEM_REPLACEMENT_PART_SKU_RE = /\b(X(?:BCN|BAT|FF|HF|SK|DK)[A-Z0-9]{4,}|X[A-Z]{3,4}\d{3}[A-Z0-9]{2,})\b/i;
const GLOBAL_ACCESSORY_RE = /\b(replacement\s+(?:part|parts|accessory|accessories|filter|filters|battery|batteries|charger|cable|cord|remote|pad|pads|earpad|earpads|cushion|cushions|blade|blades|brush|brushes|roller|hose|wand|lid|basket|carafe|pitcher|bowl|container|case|earbud|airpod|head|nozzle|belt|motor|bin|gasket|seal|strap|band|propellers?|arm\s*pads?|casters?|toner|drum)|spare\s+(?:part|parts)|oem\s+part|compatible\s+with\b|fits\s+for\b|replacement\s+for\b|designed\s+for\b.*\b(?:case|cover|filter|mount|stand|cable|charger|bag|strap|protector)|screen\s+protector|tempered\s+glass|carrying\s+case\s+(?:only|for)|travel\s+case\s+(?:only|for)|hard\s+case\s+(?:only|for)|protective\s+(?:case|cover|pouch|sleeve)\s+(?:only|for)|silicone\s+(?:case|cover|skin)|dust\s+cover|wall\s+mount\s+(?:only|for|bracket)|charging\s+case\s+only|case\s+only|(?:left|right|single)\s+(?:earbud|airpod|pod)\s*(?:only|replacement)?|earbud\s+only|motor\s+base|power\s+base|base\s+only|remote\s+control\s+(?:only|for|replacement)|power\s+cord\s+(?:only|for)|ac\s+adapter\s+(?:only|for)|power\s+adapter\s+(?:only|for)|sizing\s+kit|ring\s+sizer|toner\s+cartridge|drum\s+unit|dust\s+bag(?:s)?|mop\s+pad(?:s)?|skin\s+decal|vinyl\s+skin)\b/i;
const STANDALONE_ATTACHMENT_RE = /\b(?:maker|mixer|vacuum|blender|processor|grinder|roller|slicer|shredder|pasta|gutter)\s+attachment\b/i;
const SUBJECT_BEFORE_FOR_ACCESSORY_RE = /\b(filter|filters|brush|brushes|roller|rollers|hose|wand|battery|batteries|charger|dock|attachment|headband|pouch|pad|pads|cushion|cushions|pint|pints|tub|tubs|lid|lids|blade|blades|cup|cups|basket|baskets|portafilter|tamper|gasket|seal|o-?ring|head|nozzle|mount|bracket|stand|case|cover|sleeve|bag|remote|cable|cord|adapter|strap|watch\s+band|keycaps?|switches?|toner|drum|headrest|armrest|casters?|propellers?|lens\s+hood|cage|carafe|pitcher|bowl|container|liner|liners|pellets|grates?)\b/i;
const GENERIC_PRIMARY_UNIT_RE = /\b(espresso\s+(?:machine|maker)|coffee\s+(?:maker|machine|grinder)|burr\s+grinder|vacuum(?:\s+cleaner)?|robot\s+vacuum|carpet\s+cleaner|ice\s+cream\s+maker|air\s*fryer|stand\s+mixer|blender|pressure\s+cooker|toaster\s+oven|smart\s+oven|headphones?|earbuds?|airpods|smart\s+speaker|oled\s+tv|smart\s+tv|television|monitor|display|macbook|laptop|notebook|ipad|tablet|hammer\s+drill|impact\s+driver|circular\s+saw|orbital\s+sander|smart\s+hub|dream\s+machine|diskstation|nas|thermostat|security\s+camera|video\s+doorbell|hue\s+bridge|mirrorless\s+camera|digital\s+camera|drone|gimbal\s+camera|action\s+camera|massage\s+gun|smartwatch|gps\s+watch|smart\s+ring|dumbbells?|rowing\s+machine|compression\s+system|lawn\s+mower|leaf\s+blower|gas\s+grill|pellet\s+grill|hard\s+cooler|portable\s+(?:battery\s+)?power\s+station|office\s+chair|ergonomic\s+chair|wireless\s+mouse|mechanical\s+keyboard|standing\s+desk|laser\s+printer|monitor\s+light\s+bar)\b/i;
const GENERIC_EXTENDED_BUNDLE_RE = /\b(?:mega\s+bundle|value\s+bundle|starter\s+bundle|deluxe\s+bundle|ultimate\s+bundle|accessory\s+bundle|combo\s+pack|bundle\s+with\s+(?:extra|bonus|\d+)|\+\s*(?:bonus|free\s+gift|floor\s*dok|solar\s+panel|carry\s+case\s+(?:&|and)\s+))\b/i;
const GENERIC_BARE_OR_MISSING_CORE_RE = /\b(?:bare\s+tool|tool\s+only|frame\s+only|legs\s+only|desktop\s+not\s+included|barebone(?:\s+kit)?|no\s+switches|without\s+switches|battery\s+(?:&|and)\s+charger\s+(?:not\s+included|sold\s+separately)|no\s+battery\s+included|single\s+dumbbell|body\s+only\s*\(no\s+lens\))\b/i;
const FAKE_MSRP_TITLE_CLAIM_RE = /\b(?:save\s+\d{2}%\s+off\s+(?:new\s+)?(?:msrp|retail|list)|was\s+\$[\d,]+(?:\.\d{2})?\s+(?:new|msrp|retail)|\d{2}%\s+off\s+(?:new\s+)?(?:msrp|retail|list\s+price))\b/i;
function normalizeDomain(domain) {
  return (domain || "").trim().toLowerCase().replace(/^(www|m|mobile|shop|us|store)\./, "");
}
function extractUrlHost(url) {
  if (!url) return "";
  try {
    return normalizeDomain(new URL(url).hostname);
  } catch {
    return "";
  }
}
function stripUrlQuery(url) {
  return (url || "").split("?")[0] || "";
}
function isRefurbOnlyMarketplace(merchant, merchantDomain, rawProductUrl) {
  const dom = normalizeDomain(merchantDomain);
  const urlHost = extractUrlHost(rawProductUrl);
  if (dom && (REFURB_ONLY_DOMAINS.has(dom) || [...REFURB_ONLY_DOMAINS].some((d) => dom.endsWith(`.${d}`)))) {
    return true;
  }
  if (urlHost && (REFURB_ONLY_DOMAINS.has(urlHost) || [...REFURB_ONLY_DOMAINS].some((d) => urlHost.endsWith(`.${d}`)))) {
    return true;
  }
  return REFURB_ONLY_MERCHANT_RE.test(merchant || "");
}
function normalizeCondition5Tier(offer, family) {
  const reasons = [];
  const title = offer.title || "";
  const merchant = offer.merchant || "";
  const claimed = (offer.claimedCondition || "").trim().toLowerCase();
  const claimedTier = (offer.conditionTier || "").trim().toLowerCase();
  const combined = `${merchant} ${title}`;
  const refurbOnlyMkt = isRefurbOnlyMarketplace(offer.merchant, offer.merchantDomain, offer.rawProductUrl);
  const netPrice = Math.max(0, offer.itemPriceUsd + (offer.shippingUsd || 0) - (offer.couponDiscountUsd || 0));
  const isBrokenOrParts = BROKEN_OR_PARTS_RE.test(title) || claimed === "for_parts" || claimed === "used_or_parts";
  let normalizedCondition = "new";
  let warrantyTier = "manufacturer_full";
  if (isBrokenOrParts) {
    normalizedCondition = "used_or_parts";
    warrantyTier = "none_or_as_is";
    reasons.push("broken_or_parts_only_listing");
  } else if (refurbOnlyMkt) {
    if (USED_OR_PARTS_RE.test(title)) {
      normalizedCondition = "used_or_parts";
      warrantyTier = "none_or_as_is";
    } else {
      normalizedCondition = "seller_refurbished";
      warrantyTier = "seller_limited";
    }
    reasons.push("refurb_only_marketplace_normalized");
  } else if (claimed === "open_box" || claimedTier === "open_box" || OPEN_BOX_RE.test(title)) {
    normalizedCondition = "open_box";
    warrantyTier = "retailer_open_box";
  } else if (USED_OR_PARTS_RE.test(title) || claimed === "used" || claimedTier === "used") {
    normalizedCondition = "used_or_parts";
    warrantyTier = "none_or_as_is";
  } else if (claimed === "certified_refurbished" || claimedTier === "certified_refurbished" || claimed === "refurbished" || offer.isCertifiedRefurbished === true || TRUE_CERTIFIED_REFURBISHED_RE.test(combined) || SELLER_REFURBISHED_RE.test(combined)) {
    const hasExplicitSellerOnly = /\b(seller\s+refurbished|third[\s-]?party\s+refurbished|scratch\s*(?:&|and)\s*dent|grade\s+[bc]\b|walmart\s+restored|ebay\s+refurbished\s*-\s*(?:good|very\s+good|excellent)|professionally\s+restored)\b/i.test(
      combined
    ) || claimedTier === "seller_refurbished";
    const isGenuineCertified = !hasExplicitSellerOnly && (TRUE_CERTIFIED_REFURBISHED_RE.test(combined) || offer.isCertifiedRefurbished === true && !refurbOnlyMkt && !/\b(liquidat|surplus|pawn|resell|deals\s*outlet|warehouse\s*deals)\b/i.test(merchant));
    if (isGenuineCertified) {
      normalizedCondition = "certified_refurbished";
      warrantyTier = "manufacturer_certified";
    } else {
      normalizedCondition = "seller_refurbished";
      warrantyTier = "seller_limited";
    }
  } else {
    normalizedCondition = "new";
    warrantyTier = "manufacturer_full";
  }
  const isMisrepresentedAsNew = (claimed === "new" || claimedTier === "new") && normalizedCondition !== "new";
  if (isMisrepresentedAsNew) {
    reasons.push(`condition_misrepresented:claimed_new_actual_${normalizedCondition}`);
  }
  const claimsCertified = claimed === "certified_refurbished" || claimedTier === "certified_refurbished" || offer.isCertifiedRefurbished === true;
  const isUnverifiedCertifiedClaim = claimsCertified && normalizedCondition !== "certified_refurbished";
  if (isUnverifiedCertifiedClaim) {
    reasons.push(`unverified_certified_refurb_claim:actual_${normalizedCondition}`);
  }
  const hasDiscountClaim = typeof offer.claimedDiscountPct === "number" && offer.claimedDiscountPct > 0 || typeof offer.originalPriceUsd === "number" && offer.originalPriceUsd > netPrice * 1.05 || FAKE_MSRP_TITLE_CLAIM_RE.test(title);
  const isCrossConditionPriceComparison = normalizedCondition !== "new" && hasDiscountClaim;
  if (isCrossConditionPriceComparison) {
    reasons.push(`cross_condition_fake_msrp_discount:${normalizedCondition}_compared_to_new_msrp`);
  }
  let isFakeMsrpDiscount = isCrossConditionPriceComparison;
  if (normalizedCondition === "new" && typeof offer.originalPriceUsd === "number" && offer.originalPriceUsd > netPrice) {
    const has30dProof = typeof offer.historicalAvg30dUsd === "number" && offer.historicalAvg30dUsd > 0 && (offer.historySpanDays ?? 0) >= 30 && offer.originalPriceUsd >= offer.historicalAvg30dUsd * 1.18 && netPrice >= offer.historicalAvg30dUsd * 0.96;
    const hasExtremeMsrpInflation = Boolean(family && family.typicalMsrpUsd > 0) && offer.originalPriceUsd >= (family?.typicalMsrpUsd ?? 0) * 1.32 && netPrice >= (family?.typicalMsrpUsd ?? 0) * 0.92;
    if (has30dProof) {
      isFakeMsrpDiscount = true;
      reasons.push(
        `fake_msrp_30d_verified:claimed_${offer.originalPriceUsd.toFixed(2)}_vs_avg30d_${offer.historicalAvg30dUsd.toFixed(2)}`
      );
    } else if (hasExtremeMsrpInflation) {
      isFakeMsrpDiscount = true;
      reasons.push(
        `fake_msrp_inflated_above_retail:claimed_${offer.originalPriceUsd.toFixed(2)}_vs_msrp_${family.typicalMsrpUsd.toFixed(2)}`
      );
    }
  }
  return {
    normalizedCondition,
    warrantyTier,
    isMisrepresentedAsNew,
    isUnverifiedCertifiedClaim,
    isCrossConditionPriceComparison,
    isFakeMsrpDiscount,
    isBrokenOrParts,
    reasons
  };
}
function lookupProductFamily(query) {
  const q = (query || "").trim();
  if (!q) return null;
  for (const fam of SKU_PRODUCT_FAMILIES) {
    if (fam.queryMatchRe.test(q)) {
      if (fam.queryExcludeRe && fam.queryExcludeRe.test(q)) {
        continue;
      }
      return fam;
    }
  }
  return null;
}
function lookupCategory(query, explicitCategory) {
  if (explicitCategory) {
    const byId = SKU_CATEGORIES.find((c) => c.id === explicitCategory);
    if (byId) return byId;
  }
  const fam = lookupProductFamily(query);
  if (fam) {
    return SKU_CATEGORIES.find((c) => c.id === fam.categoryId) ?? null;
  }
  const q = (query || "").trim();
  if (!q) return null;
  for (const cat of SKU_CATEGORIES) {
    if (cat.queryMatchRe.test(q)) {
      return cat;
    }
  }
  return null;
}
const NON_MODEL_SPEC_RE = /\b(?:202\d|1000w|1200w|1500w|120v|220v|230v|240v|50hz|60hz|usb-?c|2nd|3rd|4th|5th|4k|8k|5k|2k|1080p|1440p|240hz|144hz|120hz|60hz|8qt|6qt|10qt|5qt|3qt|7-in-1|6-in-1|11-in-1|5-in-1|20v|18v|56v|12v|36v|5ah|4ah|2ah|64gb|128gb|256gb|512gb|1tb|2tb|16gb|32gb|8gb|100w|200w|1000wh|1024wh|1070wh|30oz|45qt|65in|55in|27in|34in|13in|14in|11in|46mm|47mm|54mm|765cfm)\b/gi;
function extractModelTokens(text) {
  const cleaned = (text || "").replace(NON_MODEL_SPEC_RE, " ");
  const matches = cleaned.match(
    /\b(X[A-Z]{2,4}\d{2,4}[A-Z0-9]*|BES\d{3}[A-Z]{0,4}|BOV\d{3}[A-Z]{0,4}|NC\d{3}[A-Z0-9]{0,3}|DZ\d{3}[A-Z0-9]{0,2}|SL\d{3}[A-Z0-9]{0,2}|AF\d{3}[A-Z0-9]{0,2}|IZ\d{3}[A-Z0-9]{0,2}|AZ\d{4}|KSM\d{3}[A-Z0-9]{0,4}|ECAM\d{5}[A-Z]{0,2}|ZCG\d{3}[A-Z]{0,3}|DCD\d{3,4}[A-Z0-9]{0,2}|DCF\d{3}[A-Z0-9]{0,2}|XSH\d{2}[A-Z]?|PBL[A-Z]{2}\d{2}[A-Z]?|GEX18V-?\d[A-Z0-9]*|LM\d{4}[A-Z]{0,2}|LB\d{4}|HL-?L\d{4}[A-Z]{1,3}|MFC-?L\d{4}[A-Z]{1,3}|OLED\d{2}[A-Z]\d[A-Z]{0,3}|QN\d{2}[A-Z]\d{2}[A-Z][A-Z0-9]*|AW\d{4}[A-Z]{1,3}|U\d{4}[A-Z]{1,2}|27G[SR]\d{2}[A-Z]{2}|WH-?1000XM[345]|WF-?1000XM[345]|MTJV3|MQD83|MXP\d{2}|DS\d{3,4}\+?|ILCE-?7[A-Z]{0,2}\d[A-Z]?|SM-?X\d{3}|UDM-?PRO(?:-?MAX)?|UDM-?SE|2904-?2[02]|2953-?2[02]|2804-?2[02]|2853-?2[02]|DUO\d{2}|TFB\d{2}[A-Z]{3})\b/gi
  );
  if (!matches) return [];
  const out = /* @__PURE__ */ new Set();
  for (const m of matches) {
    const norm = m.toUpperCase().replace(/[\s-]+/g, "");
    if (norm.length >= 4) out.add(norm);
  }
  return Array.from(out);
}
function normalizeModelStem(code) {
  const upper = code.toUpperCase().replace(/[^A-Z0-9+]/g, "");
  const breville = upper.match(/^((?:BES|BOV|ZCG)\d{3})/);
  if (breville) return breville[1];
  const ninja = upper.match(/^((?:NC|DZ|SL|AF|IZ)\d{3})/);
  if (ninja) return ninja[1];
  const ksm = upper.match(/^(KSM\d{3})/);
  if (ksm) return ksm[1];
  const dewalt = upper.match(/^((?:DCD|DCF)\d{3})/);
  if (dewalt) return dewalt[1];
  const milwaukee = upper.match(/^((?:2904|2953|2804|2853))/);
  if (milwaukee) return milwaukee[1];
  const makita = upper.match(/^(XSH\d{2})/);
  if (makita) return makita[1];
  const ryobi = upper.match(/^(PBL[A-Z]{2}\d{2})/);
  if (ryobi) return ryobi[1];
  const bosch = upper.match(/^(GEX18V\d)/);
  if (bosch) return bosch[1];
  const ego = upper.match(/^((?:LM|LB)\d{4})/);
  if (ego) return ego[1];
  const lgTv = upper.match(/^(OLED\d{2}[A-Z]\d)/);
  if (lgTv) return lgTv[1];
  const samsungTv = upper.match(/^(QN\d{2}[A-Z]\d{2}[A-Z])/);
  if (samsungTv) return samsungTv[1];
  return upper;
}
function isQueryExplicitlyRequestingAccessory(query, category, family) {
  return GLOBAL_ACCESSORY_RE.test(query) || Boolean(category && category.accessoryTrapRe.test(query)) || Boolean(family?.familyAccessoryRe && family.familyAccessoryRe.test(query)) || SUBJECT_BEFORE_FOR_ACCESSORY_RE.test(query) && !GENERIC_PRIMARY_UNIT_RE.test(query) && !(category && category.primaryUnitRe.test(query));
}
function detectAccessoryTrap(query, title, combinedHaystack, category, family) {
  const qLower = query.toLowerCase();
  if (EMPTY_BOX_OR_PAPER_RE.test(title) && !EMPTY_BOX_OR_PAPER_RE.test(query)) {
    return { trapped: true, isReplacementPartSku: false, reason: "empty_box_or_manual_only" };
  }
  const partSku = combinedHaystack.match(OEM_REPLACEMENT_PART_SKU_RE);
  if (partSku && !qLower.includes(partSku[1].toLowerCase())) {
    return {
      trapped: true,
      isReplacementPartSku: true,
      reason: `oem_replacement_part_sku:${partSku[1]}`
    };
  }
  if (isQueryExplicitlyRequestingAccessory(query, category, family)) {
    return { trapped: false, isReplacementPartSku: false };
  }
  if (family?.familyAccessoryRe && family.familyAccessoryRe.test(title)) {
    return { trapped: true, isReplacementPartSku: false, reason: `family_accessory_trap:${family.id}` };
  }
  if (STANDALONE_ATTACHMENT_RE.test(title) && !/\b(?:with|includes?|including)\b[^,;]*\battachment\b/i.test(title)) {
    return { trapped: true, isReplacementPartSku: false, reason: "standalone_attachment_trap" };
  }
  if (category && category.accessoryTrapRe.test(title)) {
    const subjectBeforeFor = title.split(/\b(?:for|fits|compatible\s+with)\b/i)[0] || title;
    const isBeforeFor = subjectBeforeFor.length < title.length && category.accessoryTrapRe.test(subjectBeforeFor);
    const hasPrimaryUnitBeforeWith = (() => {
      const beforeWith = title.split(/\b(?:with|includes?|including)\b/i)[0] || "";
      return beforeWith.length > 0 && beforeWith.length < title.length && !category.accessoryTrapRe.test(beforeWith) && (category.primaryUnitRe.test(beforeWith) || GENERIC_PRIMARY_UNIT_RE.test(beforeWith));
    })();
    if (isBeforeFor || !hasPrimaryUnitBeforeWith) {
      return { trapped: true, isReplacementPartSku: false, reason: `category_accessory_trap:${category.id}` };
    }
  }
  if (GLOBAL_ACCESSORY_RE.test(title)) {
    const onlySmartPlatformCompat = /\bcompatible\s+with\s+(?:apple\s+homekit|homekit|matter|alexa|google\s+home|siri|ios|macos|windows|mac|android|playstation|xbox|pc|pc\s*&\s*mac)\b/i.test(
      title
    ) && !GLOBAL_ACCESSORY_RE.test(
      title.replace(
        /\bcompatible\s+with\s+(?:apple\s+homekit|homekit|matter|alexa|google\s+home|siri|ios|macos|windows|mac|android|playstation|xbox|pc|pc\s*&\s*mac)\b/gi,
        ""
      )
    );
    if (!onlySmartPlatformCompat) {
      return { trapped: true, isReplacementPartSku: false, reason: "global_accessory_trap" };
    }
  }
  const splitParts = title.split(/\b(?:for|fits|compatible\s+with)\b/i);
  if (splitParts.length >= 2) {
    const subject = splitParts[0] || "";
    const subjectHasAccessory = SUBJECT_BEFORE_FOR_ACCESSORY_RE.test(subject);
    const subjectHasPrimaryUnit = GENERIC_PRIMARY_UNIT_RE.test(subject) || Boolean(category && category.primaryUnitRe.test(subject));
    if (subjectHasAccessory && !subjectHasPrimaryUnit) {
      return { trapped: true, isReplacementPartSku: false, reason: "subject_for_model_accessory_trap" };
    }
  }
  if (SUBJECT_BEFORE_FOR_ACCESSORY_RE.test(title)) {
    const isExplicitSiblingModel = Boolean(
      family && family.siblingConflicts.some(
        (rule) => (!rule.allowIfQueryRe || !rule.allowIfQueryRe.test(query)) && rule.matchRe.test(title)
      )
    );
    if (isExplicitSiblingModel) {
      return { trapped: false, isReplacementPartSku: false };
    }
    const hasPrimary = GENERIC_PRIMARY_UNIT_RE.test(title) || Boolean(category && category.primaryUnitRe.test(title)) || /\b\d{1,2}[\s-]?in[\s-]?1\b/i.test(title);
    const hasWithIncludedClause = /\b(?:with|includes?|including)\s+\d*\s*(?:xl\s+)?(?:pints?|tubs?|baskets?|cups?|filters?|brushes|heads?|attachments?|batter(?:y|ies)|charger|remote|controller|case|bowl|monitor|containers?)\b/i.test(
      title
    );
    if (!hasPrimary && !hasWithIncludedClause) {
      return { trapped: true, isReplacementPartSku: false, reason: "standalone_part_without_primary_unit" };
    }
  }
  return { trapped: false, isReplacementPartSku: false };
}
function detectCrossCategoryPollution(query, title, category, family) {
  if (family?.sameBrandCrossCategoryRe && family.sameBrandCrossCategoryRe.test(title)) {
    if (!family.sameBrandCrossCategoryRe.test(query)) {
      return `same_brand_cross_category:${family.id}`;
    }
  }
  if (category?.crossCategoryExclusionRe && category.crossCategoryExclusionRe.test(title)) {
    if (!category.crossCategoryExclusionRe.test(query)) {
      return `category_cross_pollution:${category.id}`;
    }
  }
  if (category) {
    const offerHasQueryPrimary = category.primaryUnitRe.test(title) || Boolean(family && family.offerIdentityRe.test(title));
    if (!offerHasQueryPrimary) {
      for (const otherCat of SKU_CATEGORIES) {
        if (otherCat.id === category.id) continue;
        if (otherCat.primaryUnitRe.test(title) && !otherCat.primaryUnitRe.test(query)) {
          return `different_category_unit:${category.id}_vs_${otherCat.id}`;
        }
      }
    }
  }
  return null;
}
function detectSiblingMismatch(query, title, combinedHaystack, family) {
  if (family) {
    for (const rule of family.siblingConflicts) {
      if (rule.allowIfQueryRe && rule.allowIfQueryRe.test(query)) {
        continue;
      }
      if (rule.matchRe.test(combinedHaystack)) {
        return `sibling_conflict:${rule.label}`;
      }
    }
    const offerKnownBrandMismatch = checkCompetingBrand(family, title);
    if (offerKnownBrandMismatch) {
      return `competing_brand_sibling:${offerKnownBrandMismatch}`;
    }
    if (!family.offerIdentityRe.test(combinedHaystack)) {
      const offerModels2 = extractModelTokens(combinedHaystack).map(normalizeModelStem);
      const familyStems = family.modelCodes.map(normalizeModelStem);
      if (offerModels2.length > 0 && !offerModels2.some((om) => familyStems.includes(om))) {
        return `missing_family_identity:${family.id}_got_${offerModels2.join(",")}`;
      }
    }
  }
  const queryModels = extractModelTokens(query).map(normalizeModelStem);
  const offerModels = extractModelTokens(combinedHaystack).map(normalizeModelStem);
  if (queryModels.length > 0 && offerModels.length > 0) {
    const anyMatch = queryModels.some((qm) => offerModels.includes(qm));
    if (!anyMatch) {
      const isKnownBareToolPair = queryModels.includes("LM2135") && offerModels.includes("LM2130") || queryModels.includes("LB7654") && offerModels.includes("LB7650");
      if (!isKnownBareToolPair) {
        return `model_code_mismatch:${queryModels.join(",")}_vs_${offerModels.join(",")}`;
      }
    }
  }
  const qInOne = (query.match(/\b(\d{1,2})[\s-]?in[\s-]?1\b/gi) || []).map(
    (s) => Number.parseInt(s.match(/\d{1,2}/)?.[0] || "0", 10)
  );
  const tInOne = (title.match(/\b(\d{1,2})[\s-]?in[\s-]?1\b/gi) || []).map(
    (s) => Number.parseInt(s.match(/\d{1,2}/)?.[0] || "0", 10)
  );
  if (qInOne.length > 0 && tInOne.length > 0 && !qInOne.some((n) => tInOne.includes(n))) {
    return `spec_x_in_1_mismatch:${qInOne.join(",")}_vs_${tInOne.join(",")}`;
  }
  if (/\b(?:220v|230v|240v|eu\s+plug|uk\s+plug|international\s+version\s+220v)\b/i.test(title) && !/\b(?:220v|230v|240v|eu|uk)\b/i.test(query)) {
    return "regional_voltage_mismatch:220v_240v";
  }
  const qGen = query.match(/\bgen\s*(\d{1,2})\b/i);
  const tGen = title.match(/\bgen\s*(\d{1,2})\b/i);
  if (qGen && tGen && qGen[1] !== tGen[1]) {
    return `generation_mismatch:gen${qGen[1]}_vs_gen${tGen[1]}`;
  }
  return null;
}
const MAJOR_COMPETING_BRANDS = [
  "Breville",
  "De'Longhi",
  "DeLonghi",
  "Dyson",
  "Shark",
  "Roborock",
  "iRobot",
  "Bissell",
  "Ninja",
  "KitchenAid",
  "Vitamix",
  "Instant Pot",
  "Cuisinart",
  "Sony",
  "Bose",
  "Apple",
  "Sennheiser",
  "Sonos",
  "Shokz",
  "LG",
  "Samsung",
  "Dell",
  "Alienware",
  "Lenovo",
  "DeWalt",
  "Milwaukee",
  "Makita",
  "Ryobi",
  "Bosch",
  "SwitchBot",
  "Ubiquiti",
  "Synology",
  "ecobee",
  "Arlo",
  "Ring",
  "Fujifilm",
  "Canon",
  "Nikon",
  "DJI",
  "GoPro",
  "Insta360",
  "Garmin",
  "Oura",
  "Bowflex",
  "Concept2",
  "Hyperice",
  "Therabody",
  "EGO",
  "Weber",
  "Traeger",
  "YETI",
  "Jackery",
  "EcoFlow",
  "Herman Miller",
  "Steelcase",
  "Logitech",
  "Keychron",
  "FlexiSpot",
  "Brother",
  "BenQ"
];
function checkCompetingBrand(family, title) {
  const allowed = /* @__PURE__ */ new Set([
    family.brand.toLowerCase(),
    ...(family.brandAliases || []).map((a) => a.toLowerCase())
  ]);
  const titleLower = title.toLowerCase();
  for (const ok of allowed) {
    if (titleLower.includes(ok)) return null;
  }
  for (const b of MAJOR_COMPETING_BRANDS) {
    const bLower = b.toLowerCase();
    if (allowed.has(bLower)) continue;
    if (new RegExp(`\\b${bLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(titleLower)) {
      return b;
    }
  }
  return null;
}
function detectBundleMismatch(query, title, titleAndMpn, family) {
  if (family?.bundleRules) {
    for (const rule of family.bundleRules) {
      if (rule.queryRe && !rule.queryRe.test(query)) continue;
      if (rule.queryExcludeRe && rule.queryExcludeRe.test(query)) continue;
      if (rule.offerExcludeRe && rule.offerExcludeRe.test(titleAndMpn)) continue;
      if (rule.offerRe.test(titleAndMpn)) {
        const isBare = rule.kind === "bare_tool_for_kit" || rule.kind === "single_for_pair" || rule.kind === "frame_only_for_complete" || rule.kind === "barebone_for_assembled";
        return {
          mismatch: true,
          isBareToolOrMissingCore: isBare,
          reason: `${rule.kind}:${rule.label}`
        };
      }
    }
  }
  const queryWantsBare = /\b(?:bare\s+tool|tool\s+only|frame\s+only|legs\s+only|barebone|body\s+only|single\s+dumbbell|dcd\d{3}b\b|dcf\d{3}b\b|2904-20\b|2953-20\b|xsh03z\b|pbldd01b\b|gex18v-5n\b|lm2130sp\b|lb7650\b)\b/i.test(
    query
  );
  if (!queryWantsBare && GENERIC_BARE_OR_MISSING_CORE_RE.test(title)) {
    return {
      mismatch: true,
      isBareToolOrMissingCore: true,
      reason: "bare_tool_or_missing_core_component"
    };
  }
  const queryWantsBundle = /\b(?:bundle|combo|kit|set|pack|fly\s+more|creator\s+(?:combo|edition)|complete|absolute|\+|with\s+(?:stand|dok|dock|lens|solar|batter))\b/i.test(
    query
  );
  if (!queryWantsBundle && GENERIC_EXTENDED_BUNDLE_RE.test(title)) {
    return {
      mismatch: true,
      isBareToolOrMissingCore: false,
      reason: "extended_bundle_for_standalone_query"
    };
  }
  return { mismatch: false, isBareToolOrMissingCore: false };
}
function classifyOfferAgainstQuery(query, offer) {
  const q = (query || "").trim();
  const title = (offer.title || "").trim();
  const urlNoQuery = stripUrlQuery(offer.rawProductUrl);
  const titleAndMpn = `${title} ${offer.mpnOrModel || ""}`.trim();
  const combinedHaystack = `${titleAndMpn} ${urlNoQuery}`;
  const family = lookupProductFamily(q);
  const category = lookupCategory(q, offer.category);
  const queryWantsAccessory = isQueryExplicitlyRequestingAccessory(q, category, family);
  const condAnalysis = normalizeCondition5Tier(offer, family);
  const netPrice = Math.max(0, offer.itemPriceUsd + (offer.shippingUsd || 0) - (offer.couponDiscountUsd || 0));
  const minFloor = family && !queryWantsAccessory ? condAnalysis.normalizedCondition === "new" ? family.minNewPriceUsd : family.minRefurbPriceUsd : null;
  const isBelowAuthenticPriceFloor = minFloor !== null && netPrice < minFloor;
  const preBundleCheck = detectBundleMismatch(q, title, titleAndMpn, family);
  const isBareFlag = GENERIC_BARE_OR_MISSING_CORE_RE.test(title) || preBundleCheck.isBareToolOrMissingCore;
  const baseFlags = {
    isFakeMsrpDiscount: condAnalysis.isFakeMsrpDiscount,
    isBareToolOrMissingCore: isBareFlag,
    isBelowAuthenticPriceFloor,
    isCrossConditionPriceComparison: condAnalysis.isCrossConditionPriceComparison,
    isUnverifiedCertifiedClaim: condAnalysis.isUnverifiedCertifiedClaim,
    isReplacementPartSku: false
  };
  const isEmptyOrOemPart = EMPTY_BOX_OR_PAPER_RE.test(title) && !EMPTY_BOX_OR_PAPER_RE.test(q) || Boolean(combinedHaystack.match(OEM_REPLACEMENT_PART_SKU_RE) && !q.toLowerCase().includes((combinedHaystack.match(OEM_REPLACEMENT_PART_SKU_RE)?.[1] || "").toLowerCase()));
  const titleSubjectBeforeFor = title.split(/\b(?:for|fits|compatible\s+with)\b/i)[0] || title;
  const isUnambiguousSubjectAccessory = titleSubjectBeforeFor.length < title.length && (GLOBAL_ACCESSORY_RE.test(titleSubjectBeforeFor) || Boolean(category && category.accessoryTrapRe.test(titleSubjectBeforeFor)));
  const isSubjectAccessoryForModel = isUnambiguousSubjectAccessory || titleSubjectBeforeFor.length < title.length && SUBJECT_BEFORE_FOR_ACCESSORY_RE.test(titleSubjectBeforeFor) && !GENERIC_PRIMARY_UNIT_RE.test(titleSubjectBeforeFor) && !(category && category.primaryUnitRe.test(titleSubjectBeforeFor));
  if (!queryWantsAccessory && !isEmptyOrOemPart && !isSubjectAccessoryForModel && family && family.offerIdentityRe.test(titleAndMpn) && preBundleCheck.mismatch && !condAnalysis.isBrokenOrParts && !condAnalysis.isMisrepresentedAsNew && !condAnalysis.isUnverifiedCertifiedClaim && !condAnalysis.isCrossConditionPriceComparison && !condAnalysis.isFakeMsrpDiscount) {
    return {
      verdict: "bundle_mismatch",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.96,
      reasons: [preBundleCheck.reason || "bundle_mismatch"],
      matchedCategoryId: category?.id,
      matchedFamilyId: family.id,
      detectedFlags: {
        ...baseFlags,
        isBareToolOrMissingCore: preBundleCheck.isBareToolOrMissingCore || baseFlags.isBareToolOrMissingCore
      }
    };
  }
  const accCheck = detectAccessoryTrap(q, title, combinedHaystack, category, family);
  if (accCheck.trapped) {
    const crossFirst = detectCrossCategoryPollution(q, title, category, family);
    if (crossFirst && !accCheck.isReplacementPartSku && !EMPTY_BOX_OR_PAPER_RE.test(title)) {
      return {
        verdict: "cross_category_pollution",
        isBlocked: true,
        normalizedCondition: condAnalysis.normalizedCondition,
        warrantyTier: condAnalysis.warrantyTier,
        confidence: 0.96,
        reasons: [crossFirst, ...condAnalysis.reasons],
        matchedCategoryId: category?.id,
        matchedFamilyId: family?.id,
        detectedFlags: baseFlags
      };
    }
    return {
      verdict: "accessory_trap",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: accCheck.isReplacementPartSku ? 0.99 : 0.96,
      reasons: [accCheck.reason || "accessory_trap", ...condAnalysis.reasons],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: {
        ...baseFlags,
        isReplacementPartSku: accCheck.isReplacementPartSku
      }
    };
  }
  const crossCatReason = detectCrossCategoryPollution(q, title, category, family);
  if (crossCatReason) {
    return {
      verdict: "cross_category_pollution",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.97,
      reasons: [crossCatReason, ...condAnalysis.reasons],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: baseFlags
    };
  }
  const siblingReason = detectSiblingMismatch(q, title, combinedHaystack, family);
  if (siblingReason) {
    return {
      verdict: "sibling_mismatch",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.97,
      reasons: [siblingReason, ...condAnalysis.reasons],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: baseFlags
    };
  }
  if (family && !queryWantsAccessory && !family.offerIdentityRe.test(titleAndMpn)) {
    return {
      verdict: "sibling_mismatch",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.94,
      reasons: [`missing_required_family_identity:${family.id}`],
      matchedCategoryId: category?.id,
      matchedFamilyId: family.id,
      detectedFlags: baseFlags
    };
  }
  const queryExplicitlyWantsNew = offer.queryConditionPreference === "new" || /\b(?:brand\s+new|factory\s+sealed|sealed\s+new)\b/i.test(q);
  const queryExplicitlyWantsCertified = /\bcertified\s+refurbished\b/i.test(q);
  const queryExplicitlyAllowsUsed = /\b(?:used|pre-?owned|for\s+parts|broken)\b/i.test(q);
  const conditionTrapReasons = [...condAnalysis.reasons];
  let isConditionTrap = false;
  if (condAnalysis.isBrokenOrParts && !queryExplicitlyAllowsUsed) {
    isConditionTrap = true;
  }
  if (condAnalysis.isMisrepresentedAsNew) {
    isConditionTrap = true;
  }
  if (condAnalysis.isUnverifiedCertifiedClaim) {
    isConditionTrap = true;
  }
  if (condAnalysis.isCrossConditionPriceComparison || condAnalysis.isFakeMsrpDiscount) {
    isConditionTrap = true;
  }
  if (condAnalysis.normalizedCondition === "used_or_parts" && !queryExplicitlyAllowsUsed) {
    isConditionTrap = true;
    if (!conditionTrapReasons.includes("used_or_parts_not_requested")) {
      conditionTrapReasons.push("used_or_parts_not_requested");
    }
  }
  if (queryExplicitlyWantsNew && condAnalysis.normalizedCondition !== "new") {
    isConditionTrap = true;
    conditionTrapReasons.push(`query_requires_new:got_${condAnalysis.normalizedCondition}`);
  }
  if (queryExplicitlyWantsCertified && condAnalysis.normalizedCondition !== "certified_refurbished") {
    isConditionTrap = true;
    conditionTrapReasons.push(`query_requires_certified_refurb:got_${condAnalysis.normalizedCondition}`);
  }
  if (isConditionTrap) {
    return {
      verdict: "condition_trap",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.97,
      reasons: conditionTrapReasons.length > 0 ? conditionTrapReasons : ["condition_trap"],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: baseFlags
    };
  }
  if (preBundleCheck.mismatch) {
    return {
      verdict: "bundle_mismatch",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.95,
      reasons: [preBundleCheck.reason || "bundle_mismatch"],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: {
        ...baseFlags,
        isBareToolOrMissingCore: preBundleCheck.isBareToolOrMissingCore || baseFlags.isBareToolOrMissingCore
      }
    };
  }
  if (isBelowAuthenticPriceFloor && minFloor !== null) {
    return {
      verdict: "accessory_trap",
      isBlocked: true,
      normalizedCondition: condAnalysis.normalizedCondition,
      warrantyTier: condAnalysis.warrantyTier,
      confidence: 0.94,
      reasons: [`below_authentic_price_floor:${netPrice.toFixed(2)}<${minFloor.toFixed(2)}`],
      matchedCategoryId: category?.id,
      matchedFamilyId: family?.id,
      detectedFlags: baseFlags
    };
  }
  return {
    verdict: "exact_match",
    isBlocked: false,
    normalizedCondition: condAnalysis.normalizedCondition,
    warrantyTier: condAnalysis.warrantyTier,
    confidence: family ? 0.98 : 0.9,
    reasons: [
      family ? `verified_family_match:${family.id}` : "verified_general_match",
      `condition_verified:${condAnalysis.normalizedCondition}`,
      `warranty_tier:${condAnalysis.warrantyTier}`
    ],
    matchedCategoryId: category?.id,
    matchedFamilyId: family?.id,
    detectedFlags: baseFlags
  };
}
function classifyRawOfferAgainstQuery(query, rawOffer, extra) {
  return classifyOfferAgainstQuery(query, {
    title: rawOffer.title,
    merchant: rawOffer.merchant,
    merchantDomain: rawOffer.merchantDomain,
    itemPriceUsd: rawOffer.itemPriceUsd,
    shippingUsd: rawOffer.shippingUsd,
    couponDiscountUsd: rawOffer.couponDiscountUsd,
    originalPriceUsd: rawOffer.originalPriceUsd,
    claimedCondition: rawOffer.condition,
    conditionTier: rawOffer.conditionTier,
    isCertifiedRefurbished: rawOffer.isCertifiedRefurbished,
    mpnOrModel: rawOffer.mpnOrModel,
    rawProductUrl: rawOffer.rawProductUrl,
    category: extra?.category,
    queryConditionPreference: extra?.queryConditionPreference,
    historicalAvg30dUsd: extra?.historicalAvg30dUsd,
    historySpanDays: extra?.historySpanDays
  });
}
export {
  SKU_CATEGORIES,
  SKU_KNOWLEDGE_GRAPH_STATS,
  SKU_PRODUCT_FAMILIES,
  classifyOfferAgainstQuery,
  classifyRawOfferAgainstQuery,
  extractModelTokens,
  lookupCategory,
  lookupProductFamily,
  normalizeCondition5Tier
};
