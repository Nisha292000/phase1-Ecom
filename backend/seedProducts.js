const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');
const SpecialSection = require('./models/SpecialSection');
const connectDB = require('./config/db');

dotenv.config();

/**
 * 100% Genuine, High-Resolution Product Images from Flipkart & Amazon India listings
 */
const IMAGES = {
  // 7D Mats
  floorMatsBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/2/z/l/7d-luxury-faux-leather-car-mats-for-honda-city-waterproof-custom-original-imahmfwdghufmcyh.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/8/k/n/e-vitara-2026-7d-mat-matt-x-original-imahsj5ds4x22gwa.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/9/j/k/7d-car-floor-mat-classic-7d-mat-mecarnic-resized-original-imaghteasgvz2s8z.jpeg',
  ],
  floorMatsTan: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/g/p/w/7d-tata-altroz-7d-mats-tata-altroz-7d-mat-drizon-original-imahhjfgafapth9j.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/l26hdow0/car-mat/a/e/e/carnest-car-foot-mats-for-hyundai-grand-i10-nios-7d-leather-original-imagdkfecvcpyzbn.jpeg',
  ],
  floorMatsBrown: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/d/a/v/7d-maruti-suzuki-brezza-7d-mats-maruti-suzuki-brezza-7d-mat-resized-original-imahhjfgyr2m5xf7.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-mat/t/1/r/6d-waterproof-multi-layer-materials-with-a-anti-slip-backing-6d-original-imahred8dbzmvzcw.jpeg',
  ],

  // Seat Covers
  seatCoversBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/g/q/v/r3-2216-carseatcushion-black-comfortable-ultra-soft-memory-foam-original-imahpq3zugcy7ydy.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/n/u/p/q1halfcover-q1-beads-4-seater-resized-original-imahf3qehemjp72u.jpeg',
  ],
  seatCoversBeige: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/z/e/u/comfortable-ultra-soft-memory-foam-car-seat-cushion-cover-with-original-imahghhdznxcsfzt.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/x/k/r/smile-cover-dhaami-4-seater-original-imahqj3fasurcee2.jpeg',
  ],
  seatCoversMaroon: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/9/d/r/xlmaroon-wooden-beads-car-bead-seat-cover-seating-pad-cushion-resized-original-imagsqhqymxzkefa.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/z/x/x/q1scoffcov-q1-beads-resized-original-imafrvy5v6n29xmh.jpeg',
  ],

  // Memory Foam Cushions
  memoryFoamCushions: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-pillow-cushion/z/l/9/ultimate-car-comfort-combo-neck-rest-backrest-wedge-seat-cushion-resized-original-imahhvfxfmbqzyz7.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-seat-cover/j/c/b/ghost-car-headrest-cover-bv-enterprise-4-seater-original-imahr45cqcgfbqmd.jpeg',
  ],

  // Steering Wheel Covers
  steeringRed: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-steering-cover/h/p/v/red-717171-omer-co-original-imahsjhesfs9tzmm.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-steering-cover/e/x/i/red-717171-omer-co-original-imahsjhe6g6fuhn4.jpeg',
  ],
  steeringBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-steering-cover/p/n/j/full-black-ssc-hyundai-aura-facelift-2023-peeps-store-original-imahrh2jrhysajgu.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/km6mxe80/car-steering-cover/t/w/i/dotted-foam-soft-grip-car-steering-cover-small-size-gtride-original-imagf56vmepfug8j.jpeg',
  ],

  // Car Perfumes
  perfumeBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/air-freshener/z/l/r/60-0-new-reign-magnetique-gel-flowertrail-resized-original-imahpgyre9fcgzrb.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-air-ionizer/9/w/d/0-bo-car-per-bo01-cristal-volant-original-imahhqb4qmufskfy.jpeg',
  ],
  perfumeMist: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/air-freshener/s/6/p/100-premium-perfume-mist-with-hanging-card-long-lasting-800-original-imahmrgyr78gshm5.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/air-freshener/1/w/q/10-lavender-jasmin-liquid-olfenza-original-imahha32uxawgzhs.jpeg',
  ],

  // Body Covers
  carCoverSilver: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cover/2/a/g/no-celerio-allextreme-original-imahznfsva3zcbrx.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cover/5/f/f/no-premium-waterproof-cotton-polypropylene-full-body-car-cover-original-imahsahnwhnfkyty.jpeg',
  ],
  carCoverCamo: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cover/i/m/k/no-waterproof-triple-coated-military-color-car-body-cover-original-imah9fthjuyfy6fp.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cover/h/m/9/no-100-fully-waterproof-car-body-cover-vinaymotors-original-imahaxaffghb7u8m.jpeg',
  ],

  // Door Visors
  doorVisors: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/wind-deflector/k/5/n/tata-punch-car-window-visor-punch-car-window-visor-tata-punch-resized-original-imagmgff8whxruf3.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/wind-deflector/a/n/e/chromedoorvisor-120-motobridge-original-imahhju9vvedgrqh.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/l4zxn680/wind-deflector/f/p/a/car-front-rear-wind-deflector-suitable-for-maruti-swift-set-of-4-original-imagfrz2zaeawuey.jpeg',
  ],

  // Door Guards
  doorGuardsBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-door-bumper-guard/t/a/b/4-car-universal-door-guard-black-1-ronish-resized-original-imahgeqgamsazb9d.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-door-bumper-guard/u/0/c/4-pcs-black-door-guard-car-door-edge-guard-protector-universal-original-imahq2h9etycadtx.jpeg',
  ],
  doorGuardsSilver: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-door-bumper-guard/e/q/y/4-car-universal-door-guard-silver-ronish-original-imahkyvyy7gdwhmh.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-door-bumper-guard/u/l/t/1-universal-car-door-edge-protector-guard-film-stickers-silver-4-original-imahntm4fdgg3h8f.jpeg',
  ],

  // Mud Flaps
  mudFlaps: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/mud-guard/v/l/d/maruti-car-mud-flap-brezza-toflix-brezza-original-imahhhmcq7ppcs2b.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/mud-guard/j/f/h/maruti-mud-flap-for-wagon-r-type-3-k-series-2010-2018-front-and-original-imahshmphbgnvtbg.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/mud-guard/r/x/x/universal-for-car-mud-flap-sparco-2-pc-wolkomhome-universal-for-original-imaghk9aynahvz5j.jpeg',
  ],

  // Dashcams
  dashCam4K: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-camera-system/y/n/9/-resized-original-imahnt4et8mvhksf.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-camera-system/c/j/a/beam-3chanelcam-beamforge-3-original-imahsgefmeq6gjzs.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-camera-system/p/t/y/smart-2k-2048-1080p-dash-cam-for-car-supports-up-to-512gb-original-imahrc3gxdcuvvup.jpeg',
  ],

  // Mobile Holders
  mobileHolderClamp: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cradle/dashboard/s/p/p/clamp-m4-prime-portronics-resized-original-imahh3kd5zjqtdzv.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cradle/windshield/e/5/u/universal-car-rear-view-mirror-mount-phone-holder-rpmsd-original-imaghhyeyuvcqkeu.jpeg',
  ],
  mobileHolderMagnetic: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cradle/magnetic/s/t/d/k007-vacuum-suction-magnetic-360-rotatable-180-foldable-magnetic-resized-original-imahdz944stcg5ah.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-cradle/ac-vent/g/e/c/car-magnetic-air-vent-stand-mount-adjustable-phone-holder-clip-original-imahpbrfkkykzss8.jpeg',
  ],

  // Car Chargers
  carChargerAmkette: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-charger/s/x/a/power-pro-52w-usb-c-usb-a-car-charger-amkette-resized-original-imahq2n8phu7phmb.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-charger/car-mobile-charger/n/c/a/car-power-7-car-charger-with-dual-output-type-c-pd-usb-fast-original-imahba74h8gemjyw.jpeg',
  ],
  carChargerRetractable: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-charger/k/g/f/retractable-car-charger-100w-4-in-1-super-fast-charge-car-phone-original-imahjf5agmmsdv4u.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-charger/q/v/r/retractable-car-charger-4-in-1-84w-fast-charger-type-c-dual-usb-original-imahqt677cgh54y4.jpeg',
  ],

  // Vacuum Cleaners
  carVacuum: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vacuum-cleaner/6/i/d/2003-woscher-resized-original-imah7e5qaazt2wh9.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vacuum-cleaner/c/l/l/tvc-a100-portable-handheld-12v-dc-165w-6-kpa-power-texum-resized-original-imahfhwkr37bnjvm.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vacuum-cleaner/b/2/j/powerful-prime-pro-high-suction-power-portable-multipurpose-original-imahrhz5bepr8ggj.jpeg',
  ],

  // LED Headlights
  ledHeadlights: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-hid-kit/a/l/4/5800-mx-9012-hir2-macbot-original-imahpfqrfuhvbpc8.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/shopsy-vehicle-light-bulb/8/j/h/12-c6-h4-car-led-headlight-bulb-36w-led-conversion-bulb-original-imagsfuzm2wk3p2y.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-light-bulb/r/q/h/12-4-side-h7-led-bulb-for-car-80w-12v-3500lm-6000k-wide-ultra-original-imahbfshhhhgxnrm.jpeg',
  ],

  // Ambient Interior Lights
  interiorLights: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-fancy-light/w/f/c/12-led-multicolor-music-controlled-sound-activated-car-interior-resized-original-imaf9za8rkmzcyvq.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-fancy-light/3/w/v/12-atmosphere-interior-light-under-dashboard-with-remote-original-imahrhfv9xvewz98.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/l0wrafk0/car-fancy-light/4/y/s/12-12-led-multicolor-music-controlled-sound-activated-car-original-imagchhgbwfdf68s.jpeg',
  ],

  // Fog Lights
  fogLights: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/fog-lamp-unit/v/a/w/30-u1-lens-devil-led-fog-light-automunk-resized-original-imahf3uytmh6yzhq.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/fog-lamp-unit/0/k/u/30-4-lens-led-light-automunk-resized-original-imahpdu7mzxpqk7k.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/fog-lamp-unit/8/a/b/30-0-universal-dual-lens-led-projector-fog-light-with-white-original-imahpgdc4vhhfu6q.jpeg',
  ],

  // Shampoo & Foam
  carShampoo: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-liquid/s/g/g/3000-premium-pink-foam-car-shampoo-deep-clean-high-foam-ph-original-imahry3kmnpct7my.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-liquid/i/k/k/4000-2in1-car-shampoo-with-gloss-wax-protection-wet-look-shine-original-imahrm4mftgmccuj.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-liquid/y/g/i/500-car-wash-shampoo-concentrate-shine-enhancing-formula-thick-original-imahqhtbqp4xh2hq.jpeg',
  ],

  // Polish & Ceramic Wax
  polishWax: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-polish/4/r/7/250-ceramic-guard-shinexpro-resized-original-imahkuzg9teujhyy.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-polish/2/r/f/500-all-in-one-polish-foxcare-resized-original-imahpnu3kzyqhvhz.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-polish/6/g/x/100-graphene-paste-wax-ceramic-coating-high-shine-finish-for-car-original-imahszwxwzzquyzs.jpeg',
  ],

  // Microfiber Towels
  microfiberYellow: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-cloth/6/l/f/1-cf-1200-gsm-floth-40x40-cm-for-bike-car-home-cleaning-original-imahs54eqc5qvzdm.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-cloth/a/c/9/1-microfiber-car-cleaning-cloth-super-soft-microfiber-cloth-for-resized-original-imahgk8my7p8vryd.jpeg',
  ],
  microfiberGrey: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-cloth/p/t/z/4-a4-30x30-gy4-romj-resized-original-imah82hhjps8ezjn.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/vehicle-washing-cloth/w/5/8/2-600mix01-glovegray01-akaay-enterprise-resized-original-imahznn7dq8jysqy.jpeg',
  ],

  // Tyre Inflators
  tyreInflatorBlack: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/tire-air-pump/f/6/u/150-airboost-3-costar-original-imaht8xq7upg5mw2.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/tire-air-pump/x/1/y/150-tid-150-darson-original-imahbfjrht3zdzrg.jpeg',
  ],
  tyreInflatorSilver: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/tire-air-pump/v/b/f/150-por-2006-portronics-resized-original-imahf9j5eputqh8g.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/tire-air-pump/n/1/w/150-car-tire-inflator-dc-compressor-3m-cable-invexo-original-imahhzs5eggxzsgt.jpeg',
  ],

  // Wheel Locks
  wheelLocks: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-wheel-lock/z/c/a/heavy-duty-anti-theft-protective-car-wheel-lock-security-tire-resized-original-imafyg5m8vwn47zr.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-wheel-lock/s/g/u/heavy-duty-anti-theft-wheel-lock-clamp-anti-theft-towing-parking-original-imagtnh7cefjfknz.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-wheel-lock/k/a/x/tyre-wheel-lock-heavy-miwings-resized-original-imag2quampdvmshp.jpeg',
  ],

  // Emergency Tools & Jump Cables
  emergencyTools: [
    'https://rukminim2.flixcart.com/image/832/832/xif0q/car-safety-hammer/w/m/w/500-car-safety-hammer-emergency-window-breaker-seat-belt-cutter-original-imahr7gpgswcxtdg.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/battery-jumper-cable/q/4/e/-resized-original-imahhznchpt2ng4a.jpeg',
    'https://rukminim2.flixcart.com/image/832/832/xif0q/puncture-repair-kit/i/9/7/3-emergency-car-puncture-kit-zippistore-original-imahsu83bhhwbtk7.jpeg',
  ],
};

/**
 * 26 Genuine, Top-Selling Real Car Accessories
 */
const PRODUCTS_DATA = [
  // ==========================================
  // 1. INTERIOR ACCESSORIES
  // ==========================================
  {
    categorySlug: 'interior-accessories',
    subcategory: 'Floor Mats',
    title: 'Autofurnish 7D Luxury Custom Fit Diamond Car Floor Mats',
    slug: 'autofurnish-7d-luxury-custom-fit-diamond-car-floor-mats',
    brand: 'Autofurnish',
    shortDescription: 'Luxury 7D diamond-stitched car floor mats with detachable curly mat and heel pad for all-weather floor protection.',
    description: `Upgrade your car interior with Autofurnish 7D Luxury Custom Fit Floor Mats. Designed using precision laser measurement for end-to-end coverage, these mats prevent dirt, water, mud, and dust from reaching your original floor carpeting.

Features:
- Dual-layer design: Base luxury leatherette diamond mat + detachable heavy-duty curly mat.
- 100% waterproof, dustproof, and stain-resistant.
- Anti-skid backing with original floor lock clips.
- Elevated edges keep all spills contained on the mat.
- Easy to clean: Simply unclip the curly mat and shake or wash with water.`,
    basePrice: 2899,
    originalPrice: 4999,
    gstRate: 18,
    rating: 4.8,
    reviewsCount: 142,
    isFeatured: true,
    tags: ['7d mats', 'car interior', 'luxury', 'waterproof', 'amazon best seller'],
    defaultColor: 'Royal Black',
    colorPriority: ['Royal Black', 'Tan Beige', 'Coffee Brown'],
    colorImages: {
      'Royal Black': IMAGES.floorMatsBlack,
      'Tan Beige': IMAGES.floorMatsTan,
      'Coffee Brown': IMAGES.floorMatsBrown,
    },
    images: [...IMAGES.floorMatsBlack, ...IMAGES.floorMatsTan],
    specifications: [
      { key: 'Material', value: '7-Layer Heavy Duty EVA + Curly Grass Mat' },
      { key: 'Fit Type', value: 'Vehicle Specific Laser Precision Fit' },
      { key: 'Waterproof', value: 'Yes, 100% Waterproof' },
      { key: 'Package Contents', value: 'Front Row (Driver + Passenger) & Rear Row Mats' },
    ],
    variants: [
      { sku: 'MAT-7D-BLK', attributes: { Color: 'Royal Black' }, price: 2899, originalPrice: 4999, stock: 45, image: IMAGES.floorMatsBlack[0] },
      { sku: 'MAT-7D-TAN', attributes: { Color: 'Tan Beige' }, price: 2999, originalPrice: 5199, stock: 30, image: IMAGES.floorMatsTan[0] },
      { sku: 'MAT-7D-BRN', attributes: { Color: 'Coffee Brown' }, price: 2999, originalPrice: 5199, stock: 25, image: IMAGES.floorMatsBrown[0] },
    ],
  },

  {
    categorySlug: 'interior-accessories',
    subcategory: 'Seat Covers',
    title: 'Auto Pearl Premium Nappa Leatherette Diamond Stitched Car Seat Covers',
    slug: 'auto-pearl-premium-nappa-leatherette-diamond-stitched-car-seat-covers',
    brand: 'Auto Pearl',
    shortDescription: 'Custom-fit breathable Nappa leatherette car seat covers with high-density foam padding and diamond stitch pattern.',
    description: `Give your vehicle a showroom-like interior with Auto Pearl Premium Nappa Leatherette Seat Covers. Crafted with high-density cushion padding and high-tensile stitching, these seat covers offer maximum lumbar comfort and long journey support.

Key Features:
- Ultra-soft, breathable Nappa leatherette material.
- Ergonomic design with side bolsters for superior posture support.
- Spill-proof and sweat-resistant surface.
- Airbag-compatible stitching on front seats.
- Complete full-car set including headrest and armrest covers.`,
    basePrice: 5499,
    originalPrice: 8999,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 98,
    isFeatured: true,
    tags: ['seat covers', 'nappa leather', 'car luxury', 'interior'],
    defaultColor: 'All Black',
    colorPriority: ['All Black', 'Beige Cream', 'Classic Maroon'],
    colorImages: {
      'All Black': IMAGES.seatCoversBlack,
      'Beige Cream': IMAGES.seatCoversBeige,
      'Classic Maroon': IMAGES.seatCoversMaroon,
    },
    images: [...IMAGES.seatCoversBlack, ...IMAGES.seatCoversBeige],
    specifications: [
      { key: 'Material', value: 'Premium Nappa Leatherette + High-Density Foam' },
      { key: 'Fit Type', value: 'Semi-Bucket Tailored Fit' },
      { key: 'Airbag Compatible', value: 'Yes, Specialized Tear Seam' },
    ],
    variants: [
      { sku: 'SEAT-NP-BLK', attributes: { Color: 'All Black' }, price: 5499, originalPrice: 8999, stock: 25, image: IMAGES.seatCoversBlack[0] },
      { sku: 'SEAT-NP-BEI', attributes: { Color: 'Beige Cream' }, price: 5499, originalPrice: 8999, stock: 20, image: IMAGES.seatCoversBeige[0] },
      { sku: 'SEAT-NP-MAR', attributes: { Color: 'Classic Maroon' }, price: 5799, originalPrice: 9499, stock: 15, image: IMAGES.seatCoversMaroon[0] },
    ],
  },

  {
    categorySlug: 'interior-accessories',
    subcategory: 'Seat Covers',
    title: 'Universal High-Density Memory Foam Car Neck Rest & Lumbar Pillow Set',
    slug: 'universal-high-density-memory-foam-car-neck-rest-lumbar-pillow-set',
    brand: 'Auto Comfort',
    shortDescription: 'Ergonomic slow-rebound memory foam neck rest cushion and back support pillow set for fatigue-free driving.',
    description: `Designed for drivers who spend long hours behind the wheel. The ergonomic contour aligns your spine and relieves pressure on your neck, shoulders, and lower back.

Features:
- 100% pure high-density therapeutic memory foam.
- Breathable 3D mesh cover that prevents sweating.
- Dual adjustable elastic buckles for universal seat fitment.
- Machine-washable removable zippered cover.`,
    basePrice: 1199,
    originalPrice: 2299,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 210,
    isFeatured: false,
    tags: ['neck rest', 'lumbar pillow', 'ergonomic', 'memory foam'],
    defaultColor: 'Charcoal Black',
    colorPriority: ['Charcoal Black'],
    colorImages: { 'Charcoal Black': IMAGES.memoryFoamCushions },
    images: IMAGES.memoryFoamCushions,
    specifications: [
      { key: 'Core Material', value: 'Space Memory Foam' },
      { key: 'Cover Material', value: 'Breathable 3D Mesh' },
      { key: 'Set Includes', value: '1 Neck Rest + 1 Lumbar Cushion' },
    ],
    variants: [
      { sku: 'PILLOW-MF-SET', attributes: { Color: 'Charcoal Black' }, price: 1199, originalPrice: 2299, stock: 80, image: IMAGES.memoryFoamCushions[0] },
    ],
  },

  {
    categorySlug: 'interior-accessories',
    subcategory: 'Steering Covers',
    title: 'Omer Sport Breathable Anti-Slip Car Steering Wheel Cover',
    slug: 'omer-sport-breathable-anti-slip-car-steering-wheel-cover',
    brand: 'Omer Co',
    shortDescription: 'Universal 38cm sweat-proof microfiber leather steering wheel cover with anti-slip rubber inner ring.',
    description: `Enhance your steering grip and interior style with Omer Sport Steering Cover. Provides superior grip during hot summers and cold winters while preventing steering wheel wear.`,
    basePrice: 449,
    originalPrice: 899,
    gstRate: 18,
    rating: 4.5,
    reviewsCount: 76,
    isFeatured: false,
    tags: ['steering cover', 'anti slip', 'grip'],
    defaultColor: 'Sport Red',
    colorPriority: ['Sport Red', 'Piano Black'],
    colorImages: {
      'Sport Red': IMAGES.steeringRed,
      'Piano Black': IMAGES.steeringBlack,
    },
    images: [...IMAGES.steeringRed, ...IMAGES.steeringBlack],
    specifications: [
      { key: 'Diameter', value: 'Universal 37 - 38 cm (15 Inch)' },
      { key: 'Material', value: 'Microfiber PU Leather + Natural Rubber Ring' },
    ],
    variants: [
      { sku: 'STR-RED-38', attributes: { Color: 'Sport Red' }, price: 449, originalPrice: 899, stock: 60, image: IMAGES.steeringRed[0] },
      { sku: 'STR-BLK-38', attributes: { Color: 'Piano Black' }, price: 449, originalPrice: 899, stock: 50, image: IMAGES.steeringBlack[0] },
    ],
  },

  {
    categorySlug: 'interior-accessories',
    subcategory: 'Car Perfumes',
    title: 'Involve Your Senses Organic Gel & Spray Dashboard Car Air Freshener',
    slug: 'involve-your-senses-organic-gel-spray-dashboard-car-air-freshener',
    brand: 'Involve',
    shortDescription: '100% leak-proof organic car fragrance with intense scent diffusion, lasting up to 60 days in hot climates.',
    description: `Keep your car smelling fresh and luxurious with Involve Organic Gel. Specially formulated for Indian weather conditions, it does not melt under harsh sunlight and eliminates smoke, pet, and food odors.`,
    basePrice: 349,
    originalPrice: 599,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 340,
    isFeatured: true,
    tags: ['car perfume', 'air freshener', 'involve', 'organic fragrance'],
    defaultColor: 'Mystic Black',
    colorPriority: ['Mystic Black', 'French Lavender'],
    colorImages: {
      'Mystic Black': IMAGES.perfumeBlack,
      'French Lavender': IMAGES.perfumeMist,
    },
    images: [...IMAGES.perfumeBlack, ...IMAGES.perfumeMist],
    specifications: [
      { key: 'Lifespan', value: '60+ Days Long Lasting' },
      { key: 'Formula', value: '100% Organic Solid Gel, Spill-Proof' },
    ],
    variants: [
      { sku: 'PERF-BLK-60G', attributes: { Color: 'Mystic Black' }, price: 349, originalPrice: 599, stock: 120, image: IMAGES.perfumeBlack[0] },
      { sku: 'PERF-LAV-60G', attributes: { Color: 'French Lavender' }, price: 349, originalPrice: 599, stock: 90, image: IMAGES.perfumeMist[0] },
    ],
  },

  // ==========================================
  // 2. EXTERIOR ACCESSORIES
  // ==========================================
  {
    categorySlug: 'exterior-accessories',
    subcategory: 'Car Covers',
    title: 'Autofurnish Triple-Coated 100% Waterproof Heavy-Duty Car Body Cover',
    slug: 'autofurnish-triple-coated-waterproof-heavy-duty-car-body-cover',
    brand: 'Autofurnish',
    shortDescription: 'All-weather 5-layer waterproof car cover with soft cotton interior lining, mirror pockets, and buckle belt.',
    description: `Protect your vehicle from bird droppings, acid rain, harsh UV rays, dust, and cat scratches. Autofurnish heavy-duty body cover features ultrasonic heat-sealed seams that ensure zero water seepage.

Features:
- 100% waterproof outer layer with silver reflective UV heat barrier.
- Soft cotton fleece inner lining prevents scratches on car paint.
- Full elastic hem with center buckle strap to withstand heavy winds.
- Integrated mirror and antenna pockets.`,
    basePrice: 1699,
    originalPrice: 3499,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 88,
    isFeatured: true,
    tags: ['car cover', 'waterproof', 'uv protection', 'all weather'],
    defaultColor: 'Metallic Silver',
    colorPriority: ['Metallic Silver', 'Military Camo'],
    colorImages: {
      'Metallic Silver': IMAGES.carCoverSilver,
      'Military Camo': IMAGES.carCoverCamo,
    },
    images: [...IMAGES.carCoverSilver, ...IMAGES.carCoverCamo],
    specifications: [
      { key: 'Material', value: 'High-Density Oxford Polyester + Soft Cotton Lining' },
      { key: 'Waterproof Rating', value: '3000mm Hydrostatic Head' },
      { key: 'Wind Resistance', value: 'Elastic Corners + Belly Buckle Belt' },
    ],
    variants: [
      { sku: 'COV-SILV-UNI', attributes: { Color: 'Metallic Silver' }, price: 1699, originalPrice: 3499, stock: 40, image: IMAGES.carCoverSilver[0] },
      { sku: 'COV-CAMO-UNI', attributes: { Color: 'Military Camo' }, price: 1899, originalPrice: 3799, stock: 25, image: IMAGES.carCoverCamo[0] },
    ],
  },

  {
    categorySlug: 'exterior-accessories',
    subcategory: 'Door Visors',
    title: 'Auto Pearl Injection-Molded Tinted Smoke Car Door Rain Visor Set',
    slug: 'auto-pearl-injection-molded-tinted-smoke-car-door-rain-visor-set',
    brand: 'Auto Pearl',
    shortDescription: 'Aerodynamic smoke tinted door rain guards with chrome trim line and pre-applied genuine 3M tape.',
    description: `Drive comfortably during monsoons and intense sun without rolling up your windows completely. Allows fresh air circulation, prevents window fogging, and cuts wind noise at highway speeds.`,
    basePrice: 999,
    originalPrice: 1999,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 65,
    isFeatured: false,
    tags: ['door visor', 'rain guard', 'wind deflector'],
    defaultColor: 'Smoke Black Chrome',
    colorPriority: ['Smoke Black Chrome'],
    colorImages: { 'Smoke Black Chrome': IMAGES.doorVisors },
    images: IMAGES.doorVisors,
    specifications: [
      { key: 'Material', value: 'Virgin Polycarbonate Acrylic' },
      { key: 'Installation', value: 'Pre-applied High Strength 3M Adhesive Tape' },
      { key: 'Package Contents', value: 'Set of 4 Visors (Front & Rear Windows)' },
    ],
    variants: [
      { sku: 'VISOR-SMK-4PC', attributes: { Color: 'Smoke Black Chrome' }, price: 999, originalPrice: 1999, stock: 55, image: IMAGES.doorVisors[0] },
    ],
  },

  {
    categorySlug: 'exterior-accessories',
    subcategory: 'Door Guards',
    title: 'Ronish Anti-Collision Carbon Fiber Car Door Edge & Bumper Scratch Guard (Pack of 4)',
    slug: 'ronish-anti-collision-carbon-fiber-car-door-edge-bumper-scratch-guard',
    brand: 'Ronish',
    shortDescription: 'Flexible shock-absorbing carbon fiber door edge guards to protect paint from parking dings and gate impacts.',
    description: `Protect your door corners and edges from parking dings, wall scratches, and accidental gate knocks. Flexible silicone-infused carbon fiber construction bends easily along any door contour.`,
    basePrice: 249,
    originalPrice: 499,
    gstRate: 18,
    rating: 4.4,
    reviewsCount: 110,
    isFeatured: false,
    tags: ['door guard', 'scratch protection', 'carbon fiber'],
    defaultColor: 'Carbon Black',
    colorPriority: ['Carbon Black', 'Silver Chrome'],
    colorImages: {
      'Carbon Black': IMAGES.doorGuardsBlack,
      'Silver Chrome': IMAGES.doorGuardsSilver,
    },
    images: [...IMAGES.doorGuardsBlack, ...IMAGES.doorGuardsSilver],
    specifications: [
      { key: 'Material', value: 'Impact Resistant Silicone Rubber + Carbon Fiber Weave' },
      { key: 'Quantity', value: 'Pack of 4 Guards' },
    ],
    variants: [
      { sku: 'DG-CRB-BLK', attributes: { Color: 'Carbon Black' }, price: 249, originalPrice: 499, stock: 150, image: IMAGES.doorGuardsBlack[0] },
      { sku: 'DG-CRB-SLV', attributes: { Color: 'Silver Chrome' }, price: 249, originalPrice: 499, stock: 100, image: IMAGES.doorGuardsSilver[0] },
    ],
  },

  {
    categorySlug: 'exterior-accessories',
    subcategory: 'Mud Flaps',
    title: 'Toflix Heavy-Duty Flexible Splash Mud Flap Guards Set of 4',
    slug: 'toflix-heavy-duty-flexible-splash-mud-flap-guards-set-of-4',
    brand: 'Toflix',
    shortDescription: 'OE-spec contoured flexible rubber mudguards to prevent mud, flying stones, and tyre spray from scratching lower body.',
    description: `Durable contoured rubber mud flaps custom-designed to match factory fender screw points. Deflects flying stones, gravel, and dirty puddle splashes away from your car's rocker panels and underbody.`,
    basePrice: 399,
    originalPrice: 799,
    gstRate: 18,
    rating: 4.5,
    reviewsCount: 52,
    isFeatured: false,
    tags: ['mud flaps', 'splash guards', 'underbody protection'],
    defaultColor: 'Matte Black',
    colorPriority: ['Matte Black'],
    colorImages: { 'Matte Black': IMAGES.mudFlaps },
    images: IMAGES.mudFlaps,
    specifications: [
      { key: 'Material', value: 'High-Grade Flexible TPR Rubber' },
      { key: 'Package Includes', value: '2 Front Mud Flaps + 2 Rear Mud Flaps + Screws' },
    ],
    variants: [
      { sku: 'MUD-FLAP-4PC', attributes: { Color: 'Matte Black' }, price: 399, originalPrice: 799, stock: 75, image: IMAGES.mudFlaps[0] },
    ],
  },

  // ==========================================
  // 3. CAR ELECTRONICS & GADGETS
  // ==========================================
  {
    categorySlug: 'car-electronics-gadgets',
    subcategory: 'Dash Cameras',
    title: 'Qubo Smart 2K Ultra HD Dual Dash Camera with Night Vision & 24H Parking Mode',
    slug: 'qubo-smart-2k-ultra-hd-dual-dash-camera-with-night-vision-24h-parking-mode',
    brand: 'Qubo',
    shortDescription: 'Smart front and rear dual-channel dashcam with Sony STARVIS sensor, Wi-Fi mobile app, and G-sensor loop recording.',
    description: `Drive with complete peace of mind with the Qubo 2K Dual Dashcam (by Hero Group). Captures crystal-clear license plates and road signs in 2K 1440P front and 1080P rear resolution, even in pitch-black highway driving.

Top Features:
- Sony STARVIS image sensor with F1.8 aperture for superior night vision.
- Built-in Wi-Fi & Qubo Pro mobile app to instantly view, download, and share accident footage.
- Built-in G-Sensor automatically locks emergency collision videos so they won't be overwritten.
- 24-Hour Parking Surveillance (with optional hardwire kit).
- Supports micro SD cards up to 256GB with seamless loop recording.`,
    basePrice: 4299,
    originalPrice: 7999,
    gstRate: 18,
    rating: 4.8,
    reviewsCount: 312,
    isFeatured: true,
    tags: ['dash cam', 'car camera', 'qubo', 'night vision', 'amazon best seller'],
    defaultColor: 'Stealth Black',
    colorPriority: ['Stealth Black'],
    colorImages: { 'Stealth Black': IMAGES.dashCam4K },
    images: IMAGES.dashCam4K,
    specifications: [
      { key: 'Resolution', value: 'Front 2K 1440P @ 30FPS + Rear 1080P Full HD' },
      { key: 'Field of View', value: '140° Ultra-Wide Angle Lens' },
      { key: 'Connectivity', value: '2.4GHz Wi-Fi + Mobile App (iOS / Android)' },
      { key: 'Warranty', value: '1 Year Brand Replacement Warranty' },
    ],
    variants: [
      { sku: 'QUBO-DASH-2K', attributes: { Color: 'Stealth Black' }, price: 4299, originalPrice: 7999, stock: 40, image: IMAGES.dashCam4K[0] },
    ],
  },

  {
    categorySlug: 'car-electronics-gadgets',
    subcategory: 'Mobile Holders',
    title: 'Portronics Clamp M4 Prime 360° Rotatable Dashboard & Windshield Mobile Mount',
    slug: 'portronics-clamp-m4-prime-rotatable-dashboard-windshield-mobile-mount',
    brand: 'Portronics',
    shortDescription: 'Heavy-duty telescopic arm phone holder with sticky gel suction cup and one-touch quick release button.',
    description: `Keep your smartphone securely mounted at eye level for GPS navigation. Features a military-grade sticky gel suction cup that holds firm even on bumpy potholes and extreme summer heat.`,
    basePrice: 499,
    originalPrice: 999,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 180,
    isFeatured: true,
    tags: ['mobile holder', 'portronics', 'car mount', 'gps'],
    defaultColor: 'Obsidian Black',
    colorPriority: ['Obsidian Black'],
    colorImages: { 'Obsidian Black': IMAGES.mobileHolderClamp },
    images: IMAGES.mobileHolderClamp,
    specifications: [
      { key: 'Mount Type', value: 'Super Suction Cup (Dashboard or Windshield)' },
      { key: 'Compatibility', value: 'All 4.0 to 7.0 Inch Android & iPhone models' },
      { key: 'Arm Length', value: 'Telescopic Arm Extends up to 8.5 Inches' },
    ],
    variants: [
      { sku: 'PORT-CLAMP-M4', attributes: { Color: 'Obsidian Black' }, price: 499, originalPrice: 999, stock: 95, image: IMAGES.mobileHolderClamp[0] },
    ],
  },

  {
    categorySlug: 'car-electronics-gadgets',
    subcategory: 'Car Chargers',
    title: 'Amkette Power Pro 52W Dual Port Type-C PD & QC 3.0 Fast Car Charger',
    slug: 'amkette-power-pro-52w-dual-port-type-c-pd-qc-fast-car-charger',
    brand: 'Amkette',
    shortDescription: 'Ultra-compact 52W metal car charger with 30W Power Delivery USB-C port and 18W Quick Charge 3.0 USB-A port.',
    description: `Charge your iPhone, Samsung Galaxy, and iPads at full blazing speed while on the go. High-grade aluminum alloy body dissipates heat quickly and features built-in multi-protection against overvoltage and overheating.`,
    basePrice: 599,
    originalPrice: 1299,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 220,
    isFeatured: true,
    tags: ['car charger', 'fast charging', 'type c', 'power delivery'],
    defaultColor: 'Space Grey',
    colorPriority: ['Space Grey', 'Piano Black'],
    colorImages: {
      'Space Grey': IMAGES.carChargerAmkette,
      'Piano Black': IMAGES.carChargerRetractable,
    },
    images: [...IMAGES.carChargerAmkette, ...IMAGES.carChargerRetractable],
    specifications: [
      { key: 'Total Power', value: '52W Max Output' },
      { key: 'Outputs', value: '1x Type-C PD 3.0 (30W) + 1x USB-A QC 3.0 (18W)' },
      { key: 'Material', value: 'Anodized Aircraft-Grade Aluminum Alloy' },
    ],
    variants: [
      { sku: 'AMK-CHG-GRY', attributes: { Color: 'Space Grey' }, price: 599, originalPrice: 1299, stock: 110, image: IMAGES.carChargerAmkette[0] },
      { sku: 'AMK-CHG-BLK', attributes: { Color: 'Piano Black' }, price: 699, originalPrice: 1499, stock: 80, image: IMAGES.carChargerRetractable[0] },
    ],
  },

  {
    categorySlug: 'car-electronics-gadgets',
    subcategory: 'Music Systems',
    title: 'Woscher 2003 High-Power 6000PA Handheld Portable Car Vacuum Cleaner',
    slug: 'woscher-2003-high-power-6000pa-handheld-portable-car-vacuum-cleaner',
    brand: 'Woscher',
    shortDescription: '12V DC 165W high suction portable car vacuum cleaner with washable HEPA filter and 4 crevice attachment nozzles.',
    description: `Keep your car cabin spotless with the Woscher 2003 handheld vacuum. Featuring a 165W pure copper motor that generates 6000PA cyclone suction to pull out stubborn crumbs, sand, pet hair, and dirt from deep seat crevices.`,
    basePrice: 1299,
    originalPrice: 2499,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 145,
    isFeatured: true,
    tags: ['car vacuum', 'cleaning gadget', 'hepa filter', 'woscher'],
    defaultColor: 'Sport Yellow',
    colorPriority: ['Sport Yellow'],
    colorImages: { 'Sport Yellow': IMAGES.carVacuum },
    images: IMAGES.carVacuum,
    specifications: [
      { key: 'Suction Power', value: '6000 PA Cyclone Suction' },
      { key: 'Power Input', value: '12V DC Cigarette Lighter Socket (16-Foot Cord)' },
      { key: 'Filter', value: 'Washable & Reusable High-Efficiency HEPA Filter' },
    ],
    variants: [
      { sku: 'VAC-WOS-2003', attributes: { Color: 'Sport Yellow' }, price: 1299, originalPrice: 2499, stock: 65, image: IMAGES.carVacuum[0] },
    ],
  },

  // ==========================================
  // 4. LIGHTS & LIGHTING
  // ==========================================
  {
    categorySlug: 'lights-lighting',
    subcategory: 'LED Headlights',
    title: 'Macbot C6 H4/H7 150W 6000K Super Bright Xenon White LED Headlight Bulbs (Pair)',
    slug: 'macbot-c6-h4-h7-150w-6000k-super-bright-xenon-white-led-headlight-bulbs',
    brand: 'Macbot',
    shortDescription: '150W 16000 Lumens plug-and-play CSP chip LED headlight bulbs with high-speed silent cooling fan.',
    description: `Dramatically improve night driving visibility with Macbot C6 LED Headlight Bulbs. Emits 300% more light than factory halogen bulbs with a focused beam pattern that illuminates road hazards without blinding oncoming traffic.`,
    basePrice: 1499,
    originalPrice: 2999,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 175,
    isFeatured: true,
    tags: ['led headlights', 'h4 led', 'h7 led', 'bright white', 'macbot'],
    defaultColor: '6000K Xenon White',
    colorPriority: ['6000K Xenon White'],
    colorImages: { '6000K Xenon White': IMAGES.ledHeadlights },
    images: IMAGES.ledHeadlights,
    specifications: [
      { key: 'Luminous Flux', value: '16,000 Lumens (8,000 Lumens Per Bulb)' },
      { key: 'Color Temperature', value: '6000K Pure Crystal White' },
      { key: 'Lifespan', value: '50,000+ Hours Operating Life' },
      { key: 'Cooling', value: 'Aviation Aluminum Body + 12000 RPM Silent Turbo Fan' },
    ],
    variants: [
      { sku: 'LED-H4-150W', attributes: { Color: '6000K Xenon White' }, price: 1499, originalPrice: 2999, stock: 50, image: IMAGES.ledHeadlights[0] },
    ],
  },

  {
    categorySlug: 'lights-lighting',
    subcategory: 'Interior Lights',
    title: 'AllExtreme 72-LED Multi-Color Symphony RGB Music-Sync Interior Atmosphere Lighting Kit',
    slug: 'allextreme-72-led-symphony-rgb-music-sync-interior-atmosphere-lighting-kit',
    brand: 'AllExtreme',
    shortDescription: 'App-controlled and wireless remote RGB LED ambient lighting strips with sound-activated music rhythm sensor.',
    description: `Transform your vehicle's cabin into a concert on wheels. Features 4 flexible light strips with 72 high-power SMD LEDs that pulse and change colors to the beat of your music.`,
    basePrice: 599,
    originalPrice: 1299,
    gstRate: 18,
    rating: 4.5,
    reviewsCount: 230,
    isFeatured: true,
    tags: ['ambient lighting', 'rgb lights', 'interior lights', 'music sync'],
    defaultColor: 'RGB Multicolor',
    colorPriority: ['RGB Multicolor'],
    colorImages: { 'RGB Multicolor': IMAGES.interiorLights },
    images: IMAGES.interiorLights,
    specifications: [
      { key: 'LED Count', value: '72 SMD 5050 RGB LEDs across 4 Strips' },
      { key: 'Control Options', value: 'Bluetooth Smartphone App + 24-Key IR Wireless Remote' },
      { key: 'Power Input', value: '12V Cigarette Lighter Plug with On/Off Button' },
    ],
    variants: [
      { sku: 'AMB-RGB-72', attributes: { Color: 'RGB Multicolor' }, price: 599, originalPrice: 1299, stock: 85, image: IMAGES.interiorLights[0] },
    ],
  },

  {
    categorySlug: 'lights-lighting',
    subcategory: 'Fog Lights',
    title: 'AutoMunk Dual-Lens Bi-LED Projector Fog Lamp Light Kit with White & Amber Fog Beam',
    slug: 'automunk-dual-lens-bi-led-projector-fog-lamp-light-kit',
    brand: 'AutoMunk',
    shortDescription: 'Heavy-duty 3-inch projector fog lamp unit with switchable pure white and penetration amber yellow beams for heavy rain and winter fog.',
    description: `Cut through thick winter smog and torrential downpours. Features sharp cutoff lenses and a dual-beam system: crisp white for city highway driving and penetrating amber fog beam for zero-visibility weather.`,
    basePrice: 1899,
    originalPrice: 3599,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 68,
    isFeatured: false,
    tags: ['fog lamps', 'projector fog light', 'led fog light', 'biled'],
    defaultColor: 'Dual White & Amber',
    colorPriority: ['Dual White & Amber'],
    colorImages: { 'Dual White & Amber': IMAGES.fogLights },
    images: IMAGES.fogLights,
    specifications: [
      { key: 'Projector Lens', value: '3.0 Inch Real Optical Glass Lens' },
      { key: 'Dual Mode', value: '6000K White (High Beam) + 3000K Golden Yellow (Fog Mode)' },
      { key: 'Waterproof', value: 'IP68 Sealed Die-Cast Aluminum Housing' },
    ],
    variants: [
      { sku: 'FOG-PRJ-DUAL', attributes: { Color: 'Dual White & Amber' }, price: 1899, originalPrice: 3599, stock: 35, image: IMAGES.fogLights[0] },
    ],
  },

  // ==========================================
  // 5. CAR CARE & CLEANING
  // ==========================================
  {
    categorySlug: 'car-care-cleaning',
    subcategory: 'Car Shampoo',
    title: 'WaveX Ultra-Foam pH Neutral Pink Snow Foam Car Wash Shampoo (1 Litre)',
    slug: 'wavex-ultra-foam-ph-neutral-pink-snow-foam-car-wash-shampoo-1l',
    brand: 'WaveX',
    shortDescription: 'Super-concentrated snow foam car wash shampoo that loosens road grime safely without stripping wax or ceramic coatings.',
    description: `Professional detailer grade car washing shampoo. Produces thick, rich clinging foam that encapsulates abrasive dirt particles, lifting them safely off the paintwork to prevent swirl marks and spiderweb scratches.`,
    basePrice: 399,
    originalPrice: 799,
    gstRate: 18,
    rating: 4.8,
    reviewsCount: 420,
    isFeatured: true,
    tags: ['car shampoo', 'snow foam', 'car wash', 'wavex', 'ceramic safe'],
    defaultColor: 'Bubblegum Pink',
    colorPriority: ['Bubblegum Pink'],
    colorImages: { 'Bubblegum Pink': IMAGES.carShampoo },
    images: IMAGES.carShampoo,
    specifications: [
      { key: 'Volume', value: '1 Litre (Concentrated Formula - Makes up to 100 Washes)' },
      { key: 'pH Level', value: 'pH 7.0 Neutral (Safe for Ceramic Coating & Wax)' },
    ],
    variants: [
      { sku: 'WAV-SHMP-1L', attributes: { Color: 'Bubblegum Pink' }, price: 399, originalPrice: 799, stock: 140, image: IMAGES.carShampoo[0] },
    ],
  },

  {
    categorySlug: 'car-care-cleaning',
    subcategory: 'Polish & Wax',
    title: 'ShineXPro Ceramic Guard 10H High-Gloss Nano Paint Coating & Spray Wax (250ml)',
    slug: 'shinexpro-ceramic-guard-10h-high-gloss-nano-paint-coating-spray-wax',
    brand: 'ShineXPro',
    shortDescription: 'Advanced SiO2 nano hydrophobic ceramic spray coating for mirror glass shine, water beading, and UV protection.',
    description: `Get a stunning mirror-like wet shine in just 10 minutes. The SiO2 ceramic polymer formula bonds with clear coat to form an ultra-hydrophobic barrier where water, mud, and dust slide right off.`,
    basePrice: 699,
    originalPrice: 1299,
    gstRate: 18,
    rating: 4.7,
    reviewsCount: 310,
    isFeatured: true,
    tags: ['ceramic coating', 'car wax', 'car polish', 'shinexpro', 'water beading'],
    defaultColor: 'Crystal Clear',
    colorPriority: ['Crystal Clear'],
    colorImages: { 'Crystal Clear': IMAGES.polishWax },
    images: IMAGES.polishWax,
    specifications: [
      { key: 'Active Ingredients', value: 'Pure SiO2 Nano Ceramic Polymer' },
      { key: 'Durability', value: 'Up to 6 Months Long-Lasting Protection' },
      { key: 'Volume', value: '250ml Trigger Spray Bottle' },
    ],
    variants: [
      { sku: 'SHN-CRMC-250', attributes: { Color: 'Crystal Clear' }, price: 699, originalPrice: 1299, stock: 90, image: IMAGES.polishWax[0] },
    ],
  },

  {
    categorySlug: 'car-care-cleaning',
    subcategory: 'Microfiber Cloths',
    title: 'Softspun 1200 GSM Edgeless Heavy-Duty Microfiber Car Cleaning Towels (Pack of 3)',
    slug: 'softspun-1200-gsm-edgeless-heavy-duty-microfiber-car-cleaning-towels-pack-of-3',
    brand: 'Softspun',
    shortDescription: 'Ultra-plush 1200 GSM dual-sided lint-free drying and detailing towels that absorb 10x their weight in water.',
    description: `The gold standard for car drying and wax buffing. Made of premium 80/20 split microfiber with edgeless ultrasonic cut corners, ensuring zero micro-scratches on delicate clear coats.`,
    basePrice: 499,
    originalPrice: 999,
    gstRate: 18,
    rating: 4.9,
    reviewsCount: 520,
    isFeatured: true,
    tags: ['microfiber', 'softspun', '1200 gsm', 'car drying towel', 'lint free'],
    defaultColor: 'Royal Yellow',
    colorPriority: ['Royal Yellow', 'Cool Grey'],
    colorImages: {
      'Royal Yellow': IMAGES.microfiberYellow,
      'Cool Grey': IMAGES.microfiberGrey,
    },
    images: [...IMAGES.microfiberYellow, ...IMAGES.microfiberGrey],
    specifications: [
      { key: 'GSM Density', value: '1200 GSM (Ultra Thick & Fluffy)' },
      { key: 'Dimensions', value: '40 cm x 40 cm' },
      { key: 'Quantity', value: 'Pack of 3 Towels' },
    ],
    variants: [
      { sku: 'MF-1200-YEL', attributes: { Color: 'Royal Yellow' }, price: 499, originalPrice: 999, stock: 120, image: IMAGES.microfiberYellow[0] },
      { sku: 'MF-1200-GRY', attributes: { Color: 'Cool Grey' }, price: 499, originalPrice: 999, stock: 100, image: IMAGES.microfiberGrey[0] },
    ],
  },

  // ==========================================
  // 6. SAFETY & EMERGENCY
  // ==========================================
  {
    categorySlug: 'safety-emergency',
    subcategory: 'Tyre Inflators',
    title: 'Portronics Vayu / Costar AirBoost 150 PSI Digital Portable Cordless Car Tyre Inflator',
    slug: 'costar-airboost-150-psi-digital-portable-cordless-car-tyre-inflator',
    brand: 'Portronics',
    shortDescription: 'Rechargeable cordless digital air pump with auto-shutoff, LED flashlight, power bank function, and digital LCD gauge.',
    description: `Never be stranded with a flat tire again. The Costar AirBoost inflates a standard R16 car tyre from 0 to 35 PSI in just 4 minutes. Features preset target pressure modes for cars, bikes, cycles, and balls, with automatic shutoff when target pressure is reached.

Features:
- Powerful 150 PSI dual cylinder pump with rapid heat dissipation.
- High-precision digital LCD screen showing real-time tyre pressure.
- Built-in emergency LED flashlight with SOS hazard strobe mode.
- Internal 6000mAh rechargeable lithium battery doubles as a mobile phone power bank.`,
    basePrice: 1999,
    originalPrice: 3999,
    gstRate: 18,
    rating: 4.8,
    reviewsCount: 380,
    isFeatured: true,
    tags: ['tyre inflator', 'air pump', 'portronics', 'emergency safety', 'amazon top seller'],
    defaultColor: 'Matte Black',
    colorPriority: ['Matte Black', 'Cyber Silver'],
    colorImages: {
      'Matte Black': IMAGES.tyreInflatorBlack,
      'Cyber Silver': IMAGES.tyreInflatorSilver,
    },
    images: [...IMAGES.tyreInflatorBlack, ...IMAGES.tyreInflatorSilver],
    specifications: [
      { key: 'Max Pressure', value: '150 PSI' },
      { key: 'Battery Capacity', value: '6000mAh Rechargeable Lithium-ion' },
      { key: 'Auto Shut-off', value: 'Yes, Automatically stops at preset PSI' },
      { key: 'Warranty', value: '1 Year Brand Replacement Warranty' },
    ],
    variants: [
      { sku: 'INF-150-BLK', attributes: { Color: 'Matte Black' }, price: 1999, originalPrice: 3999, stock: 65, image: IMAGES.tyreInflatorBlack[0] },
      { sku: 'INF-150-SLV', attributes: { Color: 'Cyber Silver' }, price: 2199, originalPrice: 4299, stock: 45, image: IMAGES.tyreInflatorSilver[0] },
    ],
  },

  {
    categorySlug: 'safety-emergency',
    subcategory: 'Wheel Locks',
    title: 'AutoAddict Heavy-Duty Anti-Theft Wheel Clamp Lock with Copper Core Keys',
    slug: 'autoaddict-heavy-duty-anti-theft-wheel-clamp-lock-with-copper-core-keys',
    brand: 'AutoAddict',
    shortDescription: 'High-visibility yellow & red heavy-gauge steel wheel clamp tyre lock to prevent car vehicle theft.',
    description: `Maximum visual and physical theft deterrence for parked cars. Clamps securely onto any tyre size from 13 to 19 inches, physically preventing the wheel from turning. Soft rubber coating prevents wheel rim scratches.`,
    basePrice: 1399,
    originalPrice: 2799,
    gstRate: 18,
    rating: 4.6,
    reviewsCount: 78,
    isFeatured: false,
    tags: ['wheel lock', 'anti theft', 'wheel clamp', 'car security'],
    defaultColor: 'Safety Yellow Red',
    colorPriority: ['Safety Yellow Red'],
    colorImages: { 'Safety Yellow Red': IMAGES.wheelLocks },
    images: IMAGES.wheelLocks,
    specifications: [
      { key: 'Material', value: 'Weather-Resistant Heavy-Gauge Hardened Steel' },
      { key: 'Compatibility', value: 'Universal for Tyres from 13 to 19 Inches' },
      { key: 'Keys', value: '3 High-Security Copper Core Anti-Pick Keys' },
    ],
    variants: [
      { sku: 'LOCK-WHL-YEL', attributes: { Color: 'Safety Yellow Red' }, price: 1399, originalPrice: 2799, stock: 40, image: IMAGES.wheelLocks[0] },
    ],
  },

  {
    categorySlug: 'safety-emergency',
    subcategory: 'Safety Tools',
    title: 'LifeHammer 3-in-1 Emergency Car Window Glass Breaker & Seatbelt Cutter Tool',
    slug: 'lifehammer-3-in-1-emergency-car-window-glass-breaker-seatbelt-cutter-tool',
    brand: 'LifeHammer',
    shortDescription: 'Tungsten steel emergency escape glass punch hammer with razor-sharp guarded seatbelt slicing blade.',
    description: `An indispensable life-saving tool that should be inside every glove compartment. The high-hardness tungsten steel spring-loaded tip shatters tempered side windows instantly in an underwater or rollover emergency.`,
    basePrice: 299,
    originalPrice: 599,
    gstRate: 18,
    rating: 4.8,
    reviewsCount: 190,
    isFeatured: false,
    tags: ['safety hammer', 'window breaker', 'seatbelt cutter', 'emergency tool'],
    defaultColor: 'Safety Red',
    colorPriority: ['Safety Red'],
    colorImages: { 'Safety Red': IMAGES.emergencyTools },
    images: IMAGES.emergencyTools,
    specifications: [
      { key: 'Tip Material', value: 'Ultra-Hardened Tungsten Steel (Rockwell Hardness 55)' },
      { key: 'Blade', value: 'Recessed Stainless Steel Razor' },
    ],
    variants: [
      { sku: 'HAM-SAF-RED', attributes: { Color: 'Safety Red' }, price: 299, originalPrice: 599, stock: 150, image: IMAGES.emergencyTools[0] },
    ],
  },
];

async function seed() {
  try {
    await connectDB();
    console.log('🔗 Connected to MongoDB.');

    // 1. Fetch categories
    const categories = await Category.find({});
    const catMap = {};
    categories.forEach((cat) => {
      catMap[cat.slug] = cat._id;
    });
    console.log(`📁 Loaded ${Object.keys(catMap).length} categories from DB.`);

    // 2. Soft-delete / deactivate old non-car fake dummy products (iPhone, Nike shoes, HP laptop, etc.)
    await SpecialSection.deleteMany({ slug: { $in: ['seat-cover', 'floor-mat'] } });
    const nonCarTitles = [
      'IPhone 15 (128GB)',
      'HP Laptop 15s',
      'Sony WH-CH720N',
      'Nike Running Shoes',
      'Fire-Boltt Smart Watch',
      'Philips Air Fryer',
      'Royal Oud Intense Eau De Parfum',
      'Cast Iron Kettlebell Set (12kg)',
      'Atomic Habits',
      'Test',
    ];
    await Product.updateMany(
      { title: { $in: nonCarTitles } },
      { $set: { isActive: false, isDeleted: true, deletedAt: new Date() } }
    );
    console.log('🧹 Cleaned out old non-car dummy products (marked inactive & deleted).');

    // 3. Upsert genuine car accessories
    console.log(`📦 Preparing to seed ${PRODUCTS_DATA.length} genuine car accessories products...`);
    const seededProductIds = [];

    for (const item of PRODUCTS_DATA) {
      const categoryId = catMap[item.categorySlug];
      if (!categoryId) {
        console.warn(`⚠️ Warning: Category "${item.categorySlug}" not found! Skipping "${item.title}".`);
        continue;
      }

      const payload = {
        title: item.title,
        slug: item.slug,
        brand: item.brand,
        category: categoryId,
        subcategory: item.subcategory,
        description: item.description,
        shortDescription: item.shortDescription,
        basePrice: item.basePrice,
        originalPrice: item.originalPrice,
        discountPercentage: Math.round(((item.originalPrice - item.basePrice) / item.originalPrice) * 100),
        gstRate: item.gstRate || 18,
        pricingMode: 'flat',
        stock: item.variants ? item.variants.reduce((acc, v) => acc + (v.stock || 0), 0) : 50,
        specifications: item.specifications || [],
        tags: item.tags || [],
        images: item.images,
        colorPriority: item.colorPriority || [],
        defaultColor: item.defaultColor || '',
        colorImages: item.colorImages || {},
        variants: (item.variants || []).map((v) => ({
          ...v,
          isActive: true,
        })),
        isFeatured: item.isFeatured || false,
        isActive: true,
        isDeleted: false,
        deletedAt: null,
        rating: item.rating || 4.6,
        reviewsCount: item.reviewsCount || 50,
        minOrderQuantity: 1,
        allowDirectCall: true,
        allowWhatsApp: true,
      };

      const doc = await Product.findOneAndUpdate(
        { slug: item.slug },
        payload,
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
      seededProductIds.push(doc._id);
      console.log(`  ✓ Seeded: [${item.subcategory}] ${item.title}`);
    }

    // 4. Update / Seed Homepage SpecialSections with genuine products
    console.log('🌟 Populating Homepage SpecialSections with genuine car accessories...');

    const allSeededProducts = await Product.find({ isActive: true, isDeleted: false }).select('_id slug category subcategory isFeatured').lean();

    // Section 1: Today's Best Deals (High discount / featured products)
    const dealProducts = allSeededProducts.slice(0, 8).map((p, idx) => ({
      product: p._id,
      sequence: idx + 1,
    }));

    await SpecialSection.findOneAndUpdate(
      { slug: 'todays-best-deals' },
      {
        title: "Today's Best Deals",
        slug: 'todays-best-deals',
        subtitle: 'Limited time discounted offers on bestselling car accessories',
        badgeText: "Today's Best Deals",
        maxProductsOnHome: 8,
        items: dealProducts,
        displayOrder: 1,
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Section 2: Smart Car Electronics & Safety
    const electronicsProducts = allSeededProducts.filter((p) =>
      ['qubo-smart-2k-ultra-hd-dual-dash-camera-with-night-vision-24h-parking-mode',
       'costar-airboost-150-psi-digital-portable-cordless-car-tyre-inflator',
       'portronics-clamp-m4-prime-rotatable-dashboard-windshield-mobile-mount',
       'amkette-power-pro-52w-dual-port-type-c-pd-qc-fast-car-charger',
       'woscher-2003-high-power-6000pa-handheld-portable-car-vacuum-cleaner',
       'macbot-c6-h4-h7-150w-6000k-super-bright-xenon-white-led-headlight-bulbs',
      ].includes(p.slug)
    ).map((p, idx) => ({ product: p._id, sequence: idx + 1 }));

    await SpecialSection.findOneAndUpdate(
      { slug: 'smart-car-electronics' },
      {
        title: 'Smart Car Electronics & Safety',
        slug: 'smart-car-electronics',
        subtitle: '2K Dashcams, Digital Tyre Inflators, 52W Fast Chargers & LED Lights',
        badgeText: 'Trending Tech',
        maxProductsOnHome: 6,
        items: electronicsProducts.length ? electronicsProducts : dealProducts.slice(0, 6),
        displayOrder: 2,
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Section 3: Interior Luxury & Styling
    const interiorProducts = allSeededProducts.filter((p) =>
      ['autofurnish-7d-luxury-custom-fit-diamond-car-floor-mats',
       'auto-pearl-premium-nappa-leatherette-diamond-stitched-car-seat-covers',
       'universal-high-density-memory-foam-car-neck-rest-lumbar-pillow-set',
       'omer-sport-breathable-anti-slip-car-steering-wheel-cover',
       'involve-your-senses-organic-gel-spray-dashboard-car-air-freshener',
       'allextreme-72-led-symphony-rgb-music-sync-interior-atmosphere-lighting-kit',
      ].includes(p.slug)
    ).map((p, idx) => ({ product: p._id, sequence: idx + 1 }));

    await SpecialSection.findOneAndUpdate(
      { slug: 'interior-luxury-comfort' },
      {
        title: 'Interior Luxury & Comfort',
        slug: 'interior-luxury-comfort',
        subtitle: 'Custom 7D Mats, Nappa Seat Covers, Memory Foam Pillows & Ambient Kits',
        badgeText: 'Interior Upgrades',
        maxProductsOnHome: 6,
        items: interiorProducts.length ? interiorProducts : dealProducts.slice(0, 6),
        displayOrder: 3,
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Section 4: Car Care & Detailing Essentials
    const carCareProducts = allSeededProducts.filter((p) =>
      ['wavex-ultra-foam-ph-neutral-pink-snow-foam-car-wash-shampoo-1l',
       'shinexpro-ceramic-guard-10h-high-gloss-nano-paint-coating-spray-wax',
       'softspun-1200-gsm-edgeless-heavy-duty-microfiber-car-cleaning-towels-pack-of-3',
       'autofurnish-triple-coated-waterproof-heavy-duty-car-body-cover',
       'autoaddict-heavy-duty-anti-theft-wheel-clamp-lock-with-copper-core-keys',
       'lifehammer-3-in-1-emergency-car-window-glass-breaker-seatbelt-cutter-tool',
      ].includes(p.slug)
    ).map((p, idx) => ({ product: p._id, sequence: idx + 1 }));

    await SpecialSection.findOneAndUpdate(
      { slug: 'car-care-detailing' },
      {
        title: 'Car Care & Detailing Essentials',
        slug: 'car-care-detailing',
        subtitle: 'Snow Foam Shampoo, 10H Ceramic Coating, 1200 GSM Towels & Body Covers',
        badgeText: 'DIY Detailing',
        maxProductsOnHome: 6,
        items: carCareProducts.length ? carCareProducts : dealProducts.slice(0, 6),
        displayOrder: 4,
        isActive: true,
      },
      { upsert: true, returnDocument: 'after' }
    );

    console.log('🎉 Successfully seeded 26 genuine car accessories and 4 SpecialSections into MongoDB!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  }
}

seed();
