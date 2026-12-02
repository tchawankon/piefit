'use strict';
/* PieFit skateboarding skill trainer: 5-level beginner-friendly progression tailored for
   Standard Skateboard, Longboard, and Penny 22", with curated TH/EN YouTube tutorials,
   custom video & note support, and casual session logging synced with Activity. */
const Skate = (() => {
  const KEY = 'skate_v1';
  let STATE = { stance: null, board: 'standard', skills: {}, sessions: [] };
  let boardFilter = 'all', vidLang = 'all', skRaf = 0;

  const isTh = () => SET.lang === 'th';
  const L = pair => Array.isArray(pair) ? (isTh() ? pair[1] : pair[0]) : pair;
  const pad = n => String(n).padStart(2, '0');
  const isoOf = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

  function boardSVG(kind, w = 22) {
    const h = Math.round(w * 16 / 36);
    const s = `width="${w}" height="${h}" viewBox="0 0 36 16" aria-hidden="true" style="vertical-align:-3px;flex:none;display:inline-block"`;
    if (kind === 'longboard') {
      return `<svg ${s}><path d="M1 7.5 L35 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="6" y1="8.2" x2="6" y2="11" stroke="currentColor" stroke-width="1.6"/><line x1="30" y1="8.2" x2="30" y2="11" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="30" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
    }
    if (kind === 'penny') {
      return `<svg ${s}><path d="M7 5 L11 7.6 L28 7.6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><line x1="12" y1="8.2" x2="12" y2="11" stroke="currentColor" stroke-width="1.6"/><line x1="25" y1="8.2" x2="25" y2="11" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.7" fill="currentColor"/><circle cx="25" cy="12" r="2.7" fill="currentColor"/></svg>`;
    }
    return `<svg ${s}><path d="M4 4.8 L8 7.6 L28 7.6 L32 4.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><line x1="10" y1="8.2" x2="10" y2="11" stroke="currentColor" stroke-width="1.6"/><line x1="26" y1="8.2" x2="26" y2="11" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="12" r="2.4" fill="currentColor"/><circle cx="26" cy="12" r="2.4" fill="currentColor"/></svg>`;
  }

  const BOARDS = {
    standard: { en: 'Standard Skateboard', th: 'สเก็ตบอร์ดปกติ', shortEn: 'Skate', shortTh: 'สเก็ต' },
    longboard: { en: 'Longboard', th: 'ลองบอร์ด', shortEn: 'Longboard', shortTh: 'ลองบอร์ด' },
    penny: { en: 'Penny 22"', th: 'Penny 22"', shortEn: 'Penny 22"', shortTh: 'Penny 22"' }
  };

  const LEVELS = [
    { lv: 1, ic: '🛡️', en: 'Lv.1 · Board Comfort & Safety', th: 'Lv.1 · คุ้นเคยบอร์ด & ล้มให้ปลอดภัย' },
    { lv: 2, ic: '🚀', en: 'Lv.2 · Pushing & Stopping', th: 'Lv.2 · การไถและการเบรก' },
    { lv: 3, ic: '🔄', en: 'Lv.3 · Turning & Board Control', th: 'Lv.3 · การเลี้ยวและการคุมบอร์ด' },
    { lv: 4, ic: '⚡', en: 'Lv.4 · Footwork & Agility', th: 'Lv.4 · ฟุตเวิร์ก & ความคล่องตัว' },
    { lv: 5, ic: '✨', en: 'Lv.5 · First Flatground Tricks', th: 'Lv.5 · ก้าวแรกสู่ท่าพื้นฐาน' }
  ];

  const MASTERY = [
    { lv: 0, ic: '⚪', en: 'Not started', th: 'ยังไม่เริ่ม' },
    { lv: 1, ic: '🟡', en: 'Stationary / Trying', th: 'เริ่มได้ (อยู่กับที่)' },
    { lv: 2, ic: '🔵', en: 'While rolling', th: 'ทำได้ตอนไถ' },
    { lv: 3, ic: '✅', en: 'Consistent', th: 'คล่องแล้ว' }
  ];

  const SKILLS = [
    // Lv.1 — Board Comfort & Safety
    {
      id: 'stance', lv: 1, pre: [], boards: ['standard', 'longboard'],
      n: ['Find Your Stance & Balance', 'หา Stance และการยืนทรงตัว'],
      d: ['Discover Regular vs Goofy and build relaxed knee-bent balance on flat ground or carpet.',
          'หาว่าถนัดซ้ายนำ (Regular) หรือขวานำ (Goofy) และฝึกยืนย่อเข่าทรงตัวให้นิ่ง'],
      cues: {
        en: ['Do the slide test on a smooth floor: whichever foot naturally goes forward is your front foot.',
             'Place the front foot over or just behind the front bolts, back foot over the back bolts.',
             'Bend both knees slightly, keep shoulders stacked over the board, and look forward.'],
        th: ['ทดสอบยืนไถลบนพื้นลื่นหรือให้คนดันเบาๆ จากด้านหลัง เท้าไหนก้าวรับก่อนคือเท้าหน้า',
             'วางเท้าหน้าบริเวณน็อตหน้า ส่วนเท้าหลังวางแถวน็อตหลังหรือบนหางบอร์ด',
             'ย่อเข่าเล็กน้อยทั้งสองข้าง ไม่ยืนขาตึง ไหล่ขนานกับแผ่นบอร์ด และมองไปข้างหน้า']
      },
      mistakes: {
        en: ['Standing straight-legged (makes the board shoot out easily).',
             'Putting feet too close together in the middle of the deck.'],
        th: ['ยืนขาตึงทื่อ ทำให้บอร์ดลื่นหลุดใต้เท้าได้ง่าย',
             'วางเท้าชิดกันเกินไปตรงกลางบอร์ด ทำให้ทรงตัวลำบาก']
      },
      safe: ['Practice standing on carpet or grass first for 2 minutes, then move to smooth flat concrete.',
             'เริ่มฝึกยืนบนพรมหรือสนามหญ้าสั้นๆ ก่อน 2 นาที แล้วค่อยขยับมาบนพื้นปูนเรียบ'],
      vids: [
        ['n-cWIQ9OFbI', 'How to Balance on a Skateboard | Beginner Tips', 'Skate IQ', 'en'],
        ['vuO0-LJQl-E', '7ท่าพื้นฐาน สเก็ตบอร์ด #skateboard', 'BangOn Vlog', 'th'],
        ['st4aISjOhIg', 'สอนเล่นสเก็ตบอร์ดแบบละเอียด (สำหรับมือใหม่) | EP.42', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to find skateboard stance and balance beginner'
    },
    {
      id: 'step_on_off', lv: 1, pre: [], boards: ['standard', 'longboard'],
      n: ['Stepping On & Off Cleanly', 'ก้าวขึ้น–ลงบอร์ดอย่างมั่นคง'],
      d: ['Build the habit of stepping on over the bolts and stepping off calmly before rolling fast.',
          'ฝึกก้าวขึ้นบอร์ดตรงตำแหน่งน็อตและก้าวลงอย่างนุ่มนวลจนเป็นธรรมชาติ'],
      cues: {
        en: ['Set the board on flat ground and step your front foot onto the front bolts first.',
             'Shift weight over the front foot, bring the back foot onto the tail bolts, then step off back-foot first.',
             'Repeat 10 times slowly until you never have to look straight down at your feet.'],
        th: ['วางบอร์ดบนพื้นเรียบ ก้าวเท้าหน้าลงบนตำแหน่งน็อตหน้าก่อน',
             'ถ่ายน้ำหนักลงเท้าหน้า แล้วยกเท้าหลังขึ้นวางบนน็อตหลัง จากนั้นฝึกก้าวลงด้วยเท้าหลังก่อน',
             'ทำซ้ำช้าๆ 10 รอบจนชินโดยไม่ต้องก้มมองเท้าตลอดเวลา']
      },
      mistakes: {
        en: ['Stepping onto the nose or very edge of the tail before balancing.',
             'Leaning backward away from the board when stepping on.'],
        th: ['เหยียบปลายหัวหรือขอบหางบอร์ดทันทีโดยไม่คุมน้ำหนัก',
             'เอนตัวไปด้านหลังหนีบอร์ดตอนก้าวขึ้น ทำให้บอร์ดพุ่งไปข้างหน้า']
      },
      vids: [
        ['D-Q4aDuX3wY', 'How To Not Look Like A Complete Beginner Skater', 'VLSkate', 'en'],
        ['st4aISjOhIg', 'สอนเล่นสเก็ตบอร์ดแบบละเอียด (สำหรับมือใหม่) | EP.42', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to get on and off a skateboard beginner'
    },
    {
      id: 'fall_safe', lv: 1, pre: [], boards: ['standard', 'longboard', 'penny'],
      n: ['Falling Safely', 'การล้มอย่างปลอดภัย'],
      d: ['Learn how to bend, roll with momentum, and avoid catching yourself with stiff wrists.',
          'ฝึกย่อตัว ม้วนไหลตามแรง และหลีกเลี่ยงการใช้ข้อมือยันพื้นตรงๆ เพื่อลดอาการบาดเจ็บ'],
      cues: {
        en: ['If you lose balance, bend your knees immediately to lower your center of gravity.',
             'Let momentum carry you into a shoulder/side roll instead of sticking straight arms out.',
             'Practice tucking your chin and rolling softly on grass or a mat first.'],
        th: ['เมื่อรู้สึกเสียการทรงตัว ให้รีบย่อเข่าลงต่ำทันทีเพื่อลดความสูงในการกระแทก',
             'ปล่อยตัวกลิ้งไปตามแรงส่งด้วยหัวไหล่และสะโพก แทนการกางแขนตึงยันพื้น',
             'ซ้อมเก็บคางแล้วกลิ้งตัวเบาๆ บนสนามหญ้าหรือเบาะสัก 4-5 รอบให้ร่างกายจำ']
      },
      mistakes: {
        en: ['Locking elbows and catching full body weight on the wrists.',
             'Fighting a fall stiffly upright instead of dropping low.'],
        th: ['เหยียดแขนตึงแล้วเอามือค้ำพื้นเต็มแรง เสี่ยงข้อมือซ้นหรือหัก',
             'เกร็งตัวแข็งทื่อไม่ยอมย่อเข่าลงตามแรง']
      },
      safe: ['Wrist guards and a helmet are cheap insurance—especially while building confidence.',
             'หมวกกันน็อกและการ์ดข้อมือช่วยเพิ่มความมั่นใจได้มาก โดยเฉพาะช่วงฝึกใหม่ๆ หรือเล่นกับลูก'],
      vids: [
        ['QH60krsMNCo', 'Become a professional at falling', 'Skate IQ', 'en'],
        ['vraQIQpQTd4', 'สอนวิธีล้มให้เป็น ล้มยังไงให้เจ็บน้อยที่สุด', 'DukDui ดุกดุ๋ย', 'th']
      ],
      q: 'how to fall safely on a skateboard'
    },

    // Lv.2 — Pushing & Stopping
    {
      id: 'push', lv: 2, pre: ['stance', 'step_on_off'], boards: ['standard', 'longboard'],
      n: ['Pushing Smoothly', 'การไถบอร์ดให้ตรงและนิ่ง'],
      d: ['Keep your weight centered over the front leg so every push glides straight and steady.',
          'ถ่ายน้ำหนักไว้ที่ขาหน้าเป็นหลัก เพื่อให้ไถได้นุ่ม ไหลตรง และไม่เสียหลักเวลาวางเท้าหลัง'],
      cues: {
        en: ['Point your front toes slightly forward near the front bolts and bend your front knee.',
             'Keep 80-90% of your weight over the front foot—do not lean onto the pushing foot.',
             'Brush the ground smoothly with the ball of your back foot, then place it on the back bolts and pivot both feet sideways.'],
        th: ['หมุนปลายเท้าหน้าเฉียงไปข้างหน้าเล็กน้อยเหนือบริเวณน็อตหน้า แล้วย่อเข่าหน้า',
             'ฝากน้ำหนักตัว 80-90% ไว้บนขาหน้า อย่าทิ้งน้ำหนักลงเท้าที่ถีบพื้น',
             'กวาดพื้นเบาๆ ด้วยจมูกเท้าหลัง แล้วยกกลับมาวางที่น็อตหลัง จากนั้นหมุนเท้าทั้งคู่ขวางบอร์ด']
      },
      mistakes: {
        en: ['Pushing mongo (pushing with the front foot)—harder to steer and brake.',
             'Stomping the ground hard with the pushing foot instead of gliding smoothly.'],
        th: ['ใช้เท้าหน้าไถ (Mongo) ทำให้คุมทิศทางและเบรกยากในระยะยาว',
             'กระทืบเท้าหลังลงพื้นแรงเกินไปแทนการกวาดส่งแรงอย่างนุ่มนวล']
      },
      vids: [
        ['FA9YTmI0mIg', 'How to Push on a Skateboard', 'Skate IQ', 'en'],
        ['TiZdHz_cs74', 'ฝึกไถให้คล่อง!! #skate #สเก็ตบอร์ด', 'Jeff Pakorn', 'th'],
        ['st4aISjOhIg', 'สอนเล่นสเก็ตบอร์ดแบบละเอียด (สำหรับมือใหม่) | EP.42', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to push on a skateboard beginner'
    },
    {
      id: 'foot_brake', lv: 2, pre: ['push'], boards: ['standard', 'longboard', 'penny'],
      n: ['Foot Braking', 'เบรกด้วยเท้า'],
      d: ['Slow down or come to a complete stop smoothly by dragging your back sole on the ground.',
          'ชะลอความเร็วและหยุดบอร์ดอย่างนุ่มนวลด้วยการใช้พื้นรองเท้าหลังแตะลากพื้น'],
      cues: {
        en: ['Point the front foot straight forward and sink all your weight onto that bent front leg.',
             'Hover your back foot flat and parallel just above the pavement.',
             'Lightly brush the whole sole onto the ground—never stab the heel or toes first.'],
        th: ['หมุนเท้าหน้าชี้ตรงไปข้างหน้า แล้วย่อเข่าหน้ารับน้ำหนักตัวทั้งหมด',
             'ลดเท้าหลังลงมาลอยขนานใกล้พื้นที่สุดเท่าที่จะทำได้',
             'ค่อยๆ แตะพื้นรองเท้าลงสัมผัสพื้นเบาๆ เต็มฝ่าเท้า อย่าปักส้นหรือปลายเท้ากะทันหัน']
      },
      mistakes: {
        en: ['Dropping the heel abruptly, which jerks you backward off the board.',
             'Forgetting to keep weight over the front foot.'],
        th: ['ปักส้นเท้าลงพื้นแรงเกินไป ทำให้เท้าติดพื้นแล้วตัวหงายหลัง',
             'เผลอถ่ายน้ำหนักไปขาหลังตอนเบรก']
      },
      vids: [
        ['daBCdkj8o9Y', 'How to Foot Brake on a Skateboard | Beginner Guide', 'Boardverse', 'en'],
        ['-gZd2KVkhy4', 'How to Brake on a Skateboard', 'jellonemelone', 'en'],
        ['E231nUMY1s4', 'สอนเบรคสเก็ตบอร์ด สำหรับมือใหม่!! | EP.5', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to foot brake skateboard beginner'
    },
    {
      id: 'run_off', lv: 2, pre: ['push'], boards: ['standard', 'longboard', 'penny'],
      n: ['Emergency Run-off', 'กระโดดลงวิ่งเมื่อฉุกเฉิน'],
      d: ['Step off forward into a light jog when going too fast or hitting rough pavement.',
          'ฝึกก้าวลงวิ่งไปข้างหน้าทันทีเมื่อความเร็วเกินคุมหรือเจอทางขรุขระ'],
      cues: {
        en: ['Practice at slow rolling speed first: step the back foot off forward, then the front foot, and jog 2-3 steps.',
             'Always step off in the direction you are moving—never try to jump sideways or backward.',
             'Look ahead for pebbles, cracks, or slopes so you decide early.'],
        th: ['เริ่มฝึกตอนความเร็วต่ำก่อน: ก้าวเท้าหลังลงพื้นแล้วตามด้วยเท้าหน้า วิ่งซอยเท้าตามแรงส่ง 2-3 ก้าว',
             'ก้าวลงไปในทิศทางเดียวกับที่บอร์ดเคลื่อนที่ อย่าฝืนกระโดดถอยหลังหรือด้านข้าง',
             'มองทางล่วงหน้าเพื่อสังเกตหิน กรวด หรือทางลาด จะได้ตัดสินใจลงได้ทัน']
      },
      mistakes: {
        en: ['Waiting until speed is too fast to jog out comfortably.',
             'Keeping the front foot glued to the board while the back foot hits the ground.'],
        th: ['รอจนเร็วเกินไปกว่าจะวิ่งตามทันค่อยตัดสินใจลง',
             'เอาเท้าหลังลงพื้นแล้วแต่ยังไม่ยอมยกเท้าหน้าตาม ทำให้ขาแยก (ทำท่าฉีกขา)']
      },
      vids: [
        ['CVFyrDoJdKc', 'The RUN OUT 🛹 Bailing technique !', 'Skate Tutors', 'en'],
        ['pc-aUlF4oHA', 'How to Bail & Fall Safely without pads', 'Skatepark Lessons', 'en']
      ],
      q: 'how to bail run off skateboard safely'
    },
    {
      id: 'cruise_long', lv: 2, pre: ['push', 'foot_brake'], boards: ['longboard', 'standard'],
      n: ['Continuous Pushing & Foot Pivot', 'ไถต่อเนื่องและหมุนเท้าคล่อง'],
      d: ['Chain multiple pushes together and transition seamlessly between pushing and cruising stance.',
          'ไถส่งแรงต่อเนื่องหลายครั้งและหมุนสลับเท้าไปมาเป็นท่าไถ–ท่าทรงตัวได้อย่างลื่นไหล'],
      cues: {
        en: ['Use your longboard first to build endurance and smooth single-leg front balance.',
             'Do 2-3 relaxed pushes in a row, then pivot the front foot sideways into riding stance.',
             'Practice pivoting the front foot back forward smoothly before your next push or foot brake.'],
        th: ['ใช้ลองบอร์ดฝึกจะช่วยให้จับจังหวะทรงตัวขาเดียวได้นิ่งและมั่นใจเร็วขึ้น',
             'ลองไถส่งแรง 2-3 ครั้งติดต่อกัน แล้วหมุนเท้าหน้าขวางบอร์ดพร้อมวางเท้าหลัง',
             'ฝึกหมุนเท้าหน้ากลับชี้ตรงไปข้างหน้าอย่างนุ่มนวลก่อนเริ่มไถต่อหรือเบรก']
      },
      mistakes: {
        en: ['Lifting the whole front foot off the deck when pivoting instead of swiveling on the ball/heel.',
             'Rushing pushes with short choppy taps instead of long, calm strokes.'],
        th: ['ยกเท้าหน้าลอยทั้งเท้าเพื่อหมุน ทำให้เสียจังหวะทรงตัวแทนการบิดบนจมูกเท้า',
             'รีบถีบถี่ๆ สั้นๆ แทนการก้าวไถยาวๆ อย่างใจเย็น']
      },
      vids: [
        ['2UYv6oK2VtY', 'Pushing and foot position', 'Skate IQ', 'en'],
        ['elvJPyWYBuY', 'How To Push On A Skateboard For Beginners', 'VLSkate', 'en'],
        ['Dn_FkvmyBmk', 'สอนไถสเก็ตบอร์ด (ลงเนิน ลงพื้นที่ต่างระดับ) | EP.3', 'ถา จอห์นสัน', 'th']
      ],
      q: 'skateboard pushing and foot positioning smooth cruising'
    },

    // Lv.3 — Turning & Board Control
    {
      id: 'carve', lv: 3, pre: ['push'], boards: ['longboard', 'standard', 'penny'],
      n: ['Carving (Leaning Turns)', 'การเลี้ยวด้วยการถ่ายน้ำหนัก'],
      d: ['Make smooth S-turns by shifting your weight onto your toes and heels without lifting any wheels.',
          'เลี้ยวเป็นรูปตัว S อย่างนุ่มนวลโดยการเอียงน้ำหนักลงปลายเท้าและส้นเท้าโดยล้อยังติดพื้นทั้ง 4 ล้อ'],
      cues: {
        en: ['Turn your head and shoulders gently toward where you want to go—the hips and board follow.',
             'Press into your toes for a toeside turn and sit slightly into your heels for a heelside turn.',
             'Adjust truck tightness if turning feels locked up or way too wobbly.'],
        th: ['หันสายตาและหัวไหล่ไปทางที่ต้องการเลี้ยวก่อน สะโพกและบอร์ดจะตามไปเอง',
             'กดน้ำหนักที่ปลายเท้าเพื่อเลี้ยวฝั่งหน้าเท้า และถ่ายน้ำหนักลงส้นเท้าเพื่อเลี้ยวฝั่งส้น',
             'หากเลี้ยวไม่เข้าหรือโคลงเคลงเกินไป ลองปรับความแน่นของน็อตทรัค (Kingpin) ให้พอดีกับน้ำหนักตัว']
      },
      mistakes: {
        en: ['Leaning from the waist only while keeping ankles stiff.',
             'Trucks tightened so hard that the board refuses to turn.'],
        th: ['ก้มพับตัวแต่ข้อเท้าแข็ง ไม่ยอมถ่ายน้ำหนักลงขอบบอร์ด',
             'ขันทรัคแน่นเกินไปจนเลี้ยวไม่ได้']
      },
      vids: [
        ['iBcIUPX-Y08', 'How to Carve: Turn by Leaning | Skateboarding', 'SIKANA English', 'en'],
        ['Dn_FkvmyBmk', 'สอนไถสเก็ตบอร์ด (ลงเนิน ลงพื้นที่ต่างระดับ) | EP.3', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to carve turn on a skateboard beginner'
    },
    {
      id: 'kickturn', lv: 3, pre: ['push', 'carve'], boards: ['standard', 'penny'],
      n: ['Kickturn (FS & BS)', 'ยกหน้าบอร์ดเลี้ยว (Kickturn)'],
      d: ['Lift the front wheels slightly off the ground and pivot the board with your shoulders.',
          'กดหางบอร์ดยก 2 ล้อหน้าขึ้นเล็กน้อยแล้วบิดไหล่หมุนเปลี่ยนทิศทาง'],
      cues: {
        en: ['Place the back foot on the tail pocket and front foot over the front bolts.',
             'Turn your shoulders first, lightly press the tail to lift the nose 2-3 cm, and let the lower body follow.',
             'Practice both Frontside (chest opens forward) and Backside (back turns toward direction).'],
        th: ['วางเท้าหลังบนหางบอร์ด (Tail) และเท้าหน้าตรงน็อตหน้า',
             'บิดหัวไหล่นำไปก่อน กดหางเบาๆ ให้ล้อหน้าลอยพ้นพื้นแค่ 2-3 ซม. แล้วปล่อยให้ช่วงล่างหมุนตาม',
             'ฝึกทั้งหันหน้าเข้า (Frontside) และหันหลังเข้า (Backside) เริ่มจากมุม 45° ก่อน']
      },
      mistakes: {
        en: ['Leaning too far back on the tail so the board shoots out forward (manual slip-out).',
             'Twisting only the legs without leading with the shoulders and eyes.'],
        th: ['ทิ้งน้ำหนักไปด้านหลังมากเกินไปตอนกดหาง ทำให้บอร์ดพุ่งหลุดไปข้างหน้า',
             'บิดแต่ขาโดยไม่หมุนหัวไหล่และสายตาตาม']
      },
      vids: [
        ['asy-h1YNinY', 'LEARN YOUR FIRST SKATEBOARD TRICK! Kickturns', 'Aunty Skates', 'en'],
        ['pj4REoHKnEg', 'How to Frontside Kickturn', 'The Online Skatepark', 'en'],
        ['KdseOsHH-ao', '"10 ทักษะ" สเก็ตบอร์ด..ที่มือใหม่ควรทำได้!! | EP.71', 'ถา จอห์นสัน', 'th']
      ],
      q: 'how to kickturn skateboard beginner'
    },
    {
      id: 'tictac', lv: 3, pre: ['kickturn'], boards: ['standard'],
      n: ['Tic-Tac', 'ทิคแท็ค (โยกหน้าเพิ่มความเร็ว)'],
      d: ['Link alternating left-and-right kickturns to generate forward speed from a standstill.',
          'โยกยกหน้าบอร์ดสลับซ้าย–ขวาต่อเนื่องเพื่อสร้างแรงส่งให้บอร์ดเคลื่อนที่ไปข้างหน้าโดยไม่ต้องลงไถ'],
      cues: {
        en: ['Start with a small 30° kickturn to one side, set the front wheels down, then immediately kickturn back.',
             'Push slightly against the turn with your back leg as you pivot to propel forward.',
             'Keep knees bent and upper body quiet while the hips drive the rhythm.'],
        th: ['เริ่มจากยกหน้าเลี้ยว 30° ไปฝั่งหนึ่ง วางล้อหน้าลง แล้วสลับยกเลี้ยวกลับทันที',
             'ออกแรงดันกับพื้นเบาๆ ผ่านขาหลังจังหวะสลับฝั่งเพื่อส่งตัวไปข้างหน้า',
             'ย่อเข่าไว้ตลอด คุมช่วงบนให้นิ่ง และใช้สะโพกคุมจังหวะซ้าย–ขวา']
      },
      mistakes: {
        en: ['Pausing too long between turns so momentum dies.',
             'Lifting the nose way too high on each pivot.'],
        th: ['หยุดพักระหว่างจังหวะนานเกินไปจนแรงส่งหาย',
             'ยกหัวบอร์ดสูงเกินความจำเป็น ทำให้เสียหลักง่าย']
      },
      vids: [
        ['JjvFgB_Oub8', 'Tic Tac Drill', 'Skate IQ', 'en'],
        ['yWRRq9PTYEs', 'สอนลูกสาว 9 ขวบ เล่นสเก็ตบอร์ต ฝึกท่า tic-tac', 'ekaraj Rojanatanin', 'th'],
        ['cCs3CmRaHqQ', 'Tick Tack ท่าที่ง่ายกว่าOllie #skateboard', 'BangOn Vlog', 'th']
      ],
      q: 'how to tic tac skateboard beginner'
    },
    {
      id: 'penny_ready', lv: 3, pre: ['cruise_long', 'carve', 'foot_brake'], boards: ['penny'],
      n: ['Mini Cruiser Mastery (Penny 22")', 'ปลดล็อกการขี่ Penny 22"'],
      d: ['Adapt your stance, foot angles, and braking to the narrow 22-inch plastic deck.',
          'ปรับการวางเท้า การเลี้ยว และการเบรกให้เข้ากับบอร์ดขนาดเล็กและแคบของ Penny 22"'],
      cues: {
        en: ['Angle both feet slightly forward (around 30-45°) so toes and heels fit comfortably on the narrow deck.',
             'Focus your front foot strictly over the front bolts—avoid stepping onto the kicktail while pushing.',
             'Smooth, soft wheels roll well over rough sidewalks, so trust your foot brake early on slopes.'],
        th: ['วางเท้าทั้งสองข้างเฉียงไปข้างหน้าเล็กน้อย (ประมาณ 30-45°) เพื่อให้ปลายเท้าและส้นเท้าไม่ล้นขอบบอร์ดแคบๆ',
             'จำตำแหน่งน็อตหน้าให้แม่น อย่าถอยเท้าไปเหยียบหางบอร์ดโดยไม่รู้ตัวเพราะบอร์ดสั้น',
             'ล้อ Penny นิ่มและไหลเร็วบนทางขรุขระ ให้ฝึกชะลอด้วย Foot Brake ล่วงหน้าเสมอ']
      },
      mistakes: {
        en: ['Standing with feet completely perpendicular like a wide skateboard—causes heel/toe drag.',
             'Placing the back foot too far back on the steep kicktail while cruising.'],
        th: ['วางเท้าขวาง 90° เหมือนบอร์ดปกติ ทำให้ปลายเท้าหรือส้นเท้าล้นและเสียสมดุล',
             'วางเท้าหลังเลยไปบนส่วนหางที่เชิดขึ้นขณะไถปกติ ทำให้หน้าบอร์ดยกกะทันหัน']
      },
      vids: [
        ['Orvzs86K--o', 'Complete BEGINNER Learns how to ride the Penny Board!', 'Penny Board Tyler', 'en'],
        ['GZWijAhE7h4', 'How to NOT Look Like a Penny Board Beginner', 'Penny Board Tyler', 'en'],
        ['_BAjGVrGZgk', 'มือใหม่หัดเล่น "เพนนีบอร์ด" penny board', 'NaBruce Lee', 'th'],
        ['AJTNu0rXZC0', 'Penny Skateboard Thai Beginner Skills', 'Vattui Recreation', 'th']
      ],
      q: 'how to ride a penny board 22 inch beginner tips'
    },

    // Lv.4 — Footwork & Agility
    {
      id: 'fakie', lv: 4, pre: ['kickturn'], boards: ['standard', 'longboard'],
      n: ['Riding Fakie', 'ไถถอยหลัง (Fakie)'],
      d: ['Get comfortable rolling backward in your normal stance—vital for reverts, ramps, and 180s.',
          'ฝึกยืนทรงตัวในท่าปกติแต่ให้บอร์ดวิ่งถอยหลัง ช่วยให้คุมบอร์ดเวลาหมุนตัวและลงทางลาดได้'],
      cues: {
        en: ['Push gently up a mild bank or turn around via a 180° body/board swap on flat ground.',
             'Look over your back shoulder in the direction you are rolling.',
             'Keep your weight slightly toward the rolling direction so you do not get left behind.'],
        th: ['เริ่มจากไถขึ้นเนินเล็กๆ แล้วปล่อยให้ไหลถอยหลัง หรือไถช้าๆ แล้วฝึกหันมองไปทางหางบอร์ด',
             'หันศีรษะมองข้ามไหล่หลังไปในทิศทางที่บอร์ดกำลังวิ่ง',
             'โน้มน้ำหนักตัวไปตามทิศทางที่บอร์ดไหลเล็กน้อย เพื่อไม่ให้ตัวหงายหลัง']
      },
      mistakes: {
        en: ['Staring straight down at your feet instead of looking behind your shoulder.',
             'Leaning toward the nose while rolling tail-first.'],
        th: ['ก้มมองพื้นแทนการหันมองข้ามไหล่ไปข้างหลัง',
             'เอนตัวไปทางด้านหน้าบอร์ดขณะที่บอร์ดวิ่งถอยหลัง']
      },
      vids: [
        ['0onlNi8FKzQ', 'How to Ride a Skateboard Fakie', 'Never Stop Improving', 'en'],
        ['ny5cwdSVB3o', 'Quick and easy explanation on how to ride fakie', 'GRANTIHERO', 'en']
      ],
      q: 'how to ride fakie skateboard beginner'
    },
    {
      id: 'manual', lv: 4, pre: ['kickturn', 'tictac'], boards: ['standard'],
      n: ['Manual (2-Wheel Balance)', 'แมนนวล (ยกหน้าบอร์ดค้าง)'],
      d: ['Balance on the back two wheels while rolling without letting the tail scrape the ground.',
          'ทรงตัวด้วย 2 ล้อหลังขณะไถโดยไม่ให้หางบอร์ดครูดพื้น'],
      cues: {
        en: ['Place the ball of your back foot on the pocket/start of the tail—not the very tip.',
             'Front foot sits just behind the front bolts; shift hips slightly back until the front wheels float.',
             'Use small knee-and-hip adjustments (like a seesaw) and aim for sidewalk cracks or painted lines.'],
        th: ['วางจมูกเท้าหลังตรงแอ่งโค้งก่อนถึงปลายหาง (Pocket) ไม่ต้องวางสุดปลาย',
             'เท้าหน้าวางหลังน็อตหน้าเล็กน้อย ถ่ายสะโพกไปข้างหลังเบาๆ จนล้อหน้าลอย',
             'ใช้เข่าและสะโพกปรับสมดุลเหมือนไม้กระดก ตั้งเป้าฝึกจากระยะ 1 ช่องปูนแล้วค่อยเพิ่ม']
      },
      mistakes: {
        en: ['Putting the back foot on the very edge of the tail—instant tail scrape.',
             'Standing straight up instead of keeping hips low and knees active.'],
        th: ['วางเท้าหลังสุดปลายหาง ทำให้หางแตะพื้นทันทีที่ยกหน้า',
             'ยืนตัวตรงเกินไป ทำให้แก้สมดุลเมื่อหน้าตกหรือหงายไม่ทัน']
      },
      vids: [
        ['hzPvPMZs6hE', 'The Key to Manuals on a Skateboard', 'Skate IQ', 'en'],
        ['biHf4BXm4G0', 'The Best Way to Practice Manuals', 'Skate IQ', 'en'],
        ['fPIgbnP-rp8', 'HOW TO MANUAL สอนวิธียก2ล้อSkateboard', 'DukDui ดุกดุ๋ย', 'th']
      ],
      q: 'how to manual skateboard beginner'
    },
    {
      id: 'hippie_jump', lv: 4, pre: ['cruise_long'], boards: ['standard', 'longboard'],
      n: ['Hippie Jump', 'ฮิปปี้จัมพ์ (กระโดดบนบอร์ดขณะไถ)'],
      d: ['Jump straight up off a rolling board and land cleanly back over the bolts—the real secret before Ollies.',
          'กระโดดตัวลอยขึ้นจากบอร์ดที่กำลังไถแล้วลงมาบนน็อตทั้งสองชุด ท่าลับสำคัญก่อนฝึก Ollie'],
      cues: {
        en: ['Start on smooth flat ground at a slow roll with feet centered over the front and back bolts.',
             'Jump equally off both feet straight upward—do not push the board forward or backward.',
             'Bend your knees as you land back onto the bolts to absorb the impact smoothly.'],
        th: ['ไถช้าๆ บนพื้นเรียบ วางเท้าทั้งสองข้างไว้บนน็อตหน้าและน็อตหลังให้มั่นคง',
             'กระโดดด้วยแรงทั้งสองขาเท่าๆ กันตรงขึ้นด้านบน อย่าถีบบอร์ดหนีไปข้างหน้าหรือหลัง',
             'ย่อเข่าลงทันทีเมื่อเท้าแตะกลับลงบนน็อตเพื่อซับแรงกระแทกให้นุ่มนวล']
      },
      mistakes: {
        en: ['Jumping backward or stopping your forward momentum while the board keeps rolling.',
             'Landing with locked legs or feet close together in the center.'],
        th: ['กระโดดถอยหลังหรือหยุดตัวอยู่กับที่ ปล่อยให้บอร์ดวิ่งหนีไปข้างหน้า',
             'ลงพื้นด้วยขาตึงหรือเท้าชิดกันตรงกลางบอร์ด']
      },
      vids: [
        ['VAiqr_vzQK0', 'Turning Hippy Jumps Into Ollies', 'Skate IQ', 'en'],
        ['ZffkK42VYTQ', 'Easy steps to learn hippie jumps', 'FLOW SK8 ACADEMY', 'en'],
        ['aH_tWA6K96Q', 'Highlights Hippie jump คลิปสอน ท่านี้ง่ายมาก EP.54', 'WinrockeR ChanneL WKC', 'th']
      ],
      q: 'how to hippie jump skateboard beginner'
    },
    {
      id: 'revert', lv: 4, pre: ['kickturn', 'fakie'], boards: ['standard'],
      n: ['Revert 180°', 'รีเวิร์ต (หมุนตัวและบอร์ด 180° บนพื้น)'],
      d: ['Slide the back (or front) wheels 180° across smooth concrete to switch direction smoothly.',
          'ปัดล้อบนพื้นปูนเรียบหมุนตัวพร้อมบอร์ด 180° เพื่อเปลี่ยนทิศทางโดยไม่ยกล้อ'],
      cues: {
        en: ['Bend your knees and wind your shoulders slightly in the opposite direction first.',
             'Unwind your shoulders, unweight the back wheels just a touch, and slide the tail around 180°.',
             'Start on very smooth concrete and try small 90° pivots before full 180° reverts.'],
        th: ['ย่อเข่าและบิดหัวไหล่เตรียมไว้ฝั่งตรงข้ามเล็กน้อยก่อนหมุน',
             'เหวี่ยงไหล่ไปทางที่จะหมุน พร้อมลดน้ำหนักที่ล้อหลังเล็กน้อยให้ล้อสไลด์หมุนครบรอบ 180°',
             'เริ่มฝึกบนพื้นปูนขัดมันที่ลื่นหน่อย และลองหมุนแค่ 90° ก่อนขยับเป็น 180°']
      },
      mistakes: {
        en: ['Keeping all weight pressed straight down on the back wheels so they grip instead of sliding.',
             'Trying on rough asphalt first where wheels catch easily.'],
        th: ['กดน้ำหนักลงล้อหลังเต็มที่ ทำให้ล้อไม่ยอมสไลด์',
             'ไปฝึกบนถนนยางมะตอยหยาบที่ล้อเกาะหนึบเกินไป']
      },
      vids: [
        ['3OFWu34Zxrc', 'How to do Frontside and Backside Reverts', 'Never Stop Improving', 'en'],
        ['4QC36bxCOiU', 'How to FS REVERT On A Skateboard', 'Drayfair', 'en']
      ],
      q: 'how to revert on a skateboard beginner'
    },
    {
      id: 'curb_drop', lv: 4, pre: ['manual', 'cruise_long'], boards: ['standard', 'penny'],
      n: ['Rolling Off a Curb', 'ไถลงขอบฟุตบาท'],
      d: ['Roll cleanly off a low curb or step by doing a tiny timing lift just as the front wheels clear the edge.',
          'ไถลงขอบทางเท้าเตี้ยๆ อย่างนุ่มนวลด้วยการกดหางยกหน้าบอร์ดเล็กน้อยจังหวะล้อหน้าพ้นขอบ'],
      cues: {
        en: ['Approach perpendicular to a very low curb at moderate rolling speed—too slow makes the nose dip.',
             'Just as the front wheels roll off the edge, give a tiny manual lift so all 4 wheels land together.',
             'Keep knees bent and relaxed on landing to absorb the drop.'],
        th: ['ไถเข้าหาขอบฟุตบาทเตี้ยๆ เป็นแนวตรงด้วยความเร็วพอประมาณ (ช้าเกินไปหัวบอร์ดจะทิ่ม)',
             'จังหวะล้อหน้ากำลังจะพ้นขอบ ให้ยกหน้าขึ้นเบาๆ เหมือนแมนนวลสั้นๆ เพื่อให้ทั้ง 4 ล้อลงพร้อมกัน',
             'ย่อเข่ารับแรงกระแทกตอนล้อแตะพื้นด้านล่าง']
      },
      mistakes: {
        en: ['Rolling off too slowly so the nose drops straight down before the back wheels clear.',
             'Leaning too far back and looping out on landing.'],
        th: ['ไถช้าเกินไปจนหัวบอร์ดทิ่มพื้นก่อนที่ล้อหลังจะพ้นขอบ',
             'เอนตัวไปข้างหลังมากเกินไปจนบอร์ดพุ่งตอนลงพื้น']
      },
      safe: ['Start on a tiny 3-5 cm step or speed bump edge before trying a full sidewalk curb.',
             'เริ่มจากขั้นบันไดหรือขอบต่างระดับเตี้ยๆ สูง 3-5 ซม. ก่อนขึ้นฟุตบาทจริง'],
      vids: [
        ['aOMEM8_a5IE', 'How to Ride off Curbs and Ledges Without Falling', 'Never Stop Improving', 'en'],
        ['rLSdt-cuCUI', '10 Things Every Beginner Should Know', 'VLSkate', 'en'],
        ['dDuPb4rfSaU', 'สอนไถสเก็ตลงฟุตบาท | EP.2', 'DukDui ดุกดุ๋ย', 'th']
      ],
      q: 'how to ride off a curb skateboard beginner'
    },

    // Lv.5 — First Flatground Tricks
    {
      id: 'caveman', lv: 5, pre: ['hippie_jump'], boards: ['standard', 'penny'],
      n: ['Caveman', 'เคฟแมน (กระโดดขึ้นบอร์ดจากมือ)'],
      d: ['Hold the nose in one hand, jump up, place the board under your feet in mid-air, and land on the bolts.',
          'ถือหัวบอร์ดไว้ในมือ กระโดดตัวขึ้นแล้วสอดบอร์ดเข้าใต้เท้ากลางอากาศพร้อมลงจอดบนน็อต'],
      cues: {
        en: ['Grip the nose with your front hand (thumb on top, fingers underneath).',
             'Practice stepping onto grass first, then try a small hop while swinging the board level under your feet.',
             'Aim both feet for the front and back bolts and bend knees on touchdown.'],
        th: ['จับบริเวณหัวบอร์ดด้วยมือหน้า (นิ้วโป้งอยู่บน นิ้วที่เหลือรองใต้แผ่น)',
             'เริ่มฝึกบนหญ้าก่อน แล้วค่อยลองกระโดดเตี้ยๆ พร้อมเหวี่ยงบอร์ดให้ขนานพื้นเข้าใต้เท้า',
             'เล็งให้เท้าทั้งคู่ลงตรงน็อตหน้าและน็อตหลัง แล้วย่อเข่ารับแรง']
      },
      mistakes: {
        en: ['Dropping the tail vertically instead of leveling the board flat under your feet.',
             'Holding onto the board too long instead of letting go before landing.'],
        th: ['ปล่อยให้หางบอร์ดชี้ลงพื้นแทนการปรับแผ่นให้ขนานพื้นก่อนลงเหยียบ',
             'จับบอร์ดค้างไว้นานเกินไปจนตัวเสียสมดุลตอนลงพื้น']
      },
      vids: [
        ['cRV7_i6sfNA', 'How to do a Caveman on a Skateboard', 'Never Stop Improving', 'en'],
        ['8Ods3xPDGIk', 'How ANYONE Can Caveman (Ultra Easy Tricks)', 'Webz', 'en']
      ],
      q: 'how to caveman on a skateboard beginner'
    },
    {
      id: 'shuvit', lv: 5, pre: ['hippie_jump', 'revert'], boards: ['standard'],
      n: ['Shuvit (No Pop)', 'ชัฟอิท (หมุนบอร์ด 180° ไม่ต้องป๊อป)'],
      d: ['Scoop the tail behind you so the board spins 180° under your feet while you jump slightly forward.',
          'กวาดหางบอร์ดไปด้านหลังให้แผ่นหมุน 180° ใต้เท้าขณะกระโดดตามเบาๆ'],
      cues: {
        en: ['Front foot just behind the front bolts (flat and light); back foot toes curled slightly on the edge of the tail.',
             'Jump upward like a tiny hippie jump while your back foot scoops straight back behind your heel.',
             'Catch the spinning board with your front foot first and stay relaxed over the bolts.'],
        th: ['วางเท้าหน้าหลังน็อตหน้าเบาๆ ส่วนปลายเท้าหลังเกี่ยวขอบหางบอร์ดด้านหน้าเท้าเล็กน้อย',
             'กระโดดตัวขึ้นเบาๆ คล้าย Hippie Jump พร้อมใช้เท้าหลังกวาดหางตรงไปด้านหลัง',
             'ใช้เท้าหน้าคอยรับบอร์ดที่หมุนกลับมาครบ 180° ก่อนแล้วค่อยลงพร้อมกันทั้งสองเท้า']
      },
      mistakes: {
        en: ['Kicking the back foot downward like an Ollie instead of scooping backward.',
             'Jumping straight up while the board drifts forward—hop slightly toward your toes.'],
        th: ['กดส้นเท้าหลังลงพื้นแรงเกินไปแทนการกวาดไปด้านหลัง',
             'กระโดดอยู่ที่เดิมแต่บอร์ดลอยไปข้างหน้า ให้ลองกระโดดตามไปทางฝั่งปลายเท้าเล็กน้อย']
      },
      vids: [
        ['vy9sTgjhel4', 'Quick and Easy Shuvit Tutorial', 'Skate IQ', 'en'],
        ['wvesObx7sMI', 'Shuvit Tips For Beginners | How to Land Your First Shuvit', 'Skate IQ', 'en'],
        ['B7hievRpswA', 'สอน Shuvit กับ Pop Shuvit (แบบละเอียด)', 'Aek Indy', 'th']
      ],
      q: 'how to shuvit skateboard beginner'
    },
    {
      id: 'ollie', lv: 5, pre: ['hippie_jump', 'manual'], boards: ['standard'],
      n: ['Ollie', 'ออลลี่ (Ollie)'],
      d: ['Jump off the board while snapping the tail down and sliding the front foot up to level the board in mid-air.',
          'กระโดดพร้อมตบหางบอร์ดลงพื้นและไถลข้างเท้าหน้าขึ้นเพื่อยกบอร์ดลอยขึ้นกลางอากาศ'],
      cues: {
        en: ['Think "jump first, snap the tail with your ankle as your weight rises"—do not stomp the tail while standing heavy.',
             'Ball of back foot centered on the tip of the tail; front foot near the middle of the board.',
             'Lift your back knee high right after popping and push the front foot gently forward to level the deck.'],
        th: ['นึกภาพว่า "กระโดดขึ้นก่อน แล้วสะบัดข้อเท้าหลังตบหางลงตอนตัวกำลังลอย" อย่าเหยียบหางค้างไว้',
             'วางจมูกเท้าหลังตรงกลางปลายหาง และวางเท้าหน้ากลางแผ่นบอร์ด',
             'รีบยกเข่าหลังขึ้นสูงหลังตบหาง พร้อมดันข้างเท้าหน้าไปข้างหน้าเบาๆ เพื่อปรับบอร์ดให้ขนานพื้นกลางอากาศ']
      },
      mistakes: {
        en: ['Pinning the tail to the ground with your back foot (kills the bounce).',
             'Practicing only stationary on cracks when a slow roll actually helps alignment.'],
        th: ['เหยียบหางแช่ติดพื้นด้วยเท้าหลัง ทำให้บอร์ดไม่เด้งขึ้น',
             'ฝึกอยู่กับที่นานเกินไป พอไถจริงแล้วกะจังหวะไม่ถูก (ลองฝึกตอนไถช้าๆ ตั้งแต่เนิ่นๆ)']
      },
      vids: [
        ['U_8TZ4UZh68', 'Ollie Progression for Quick Results', 'Skate IQ', 'en'],
        ['lF8XVzSNeOg', '3 Step Process for Easy Ollies', 'Skate IQ', 'en'],
        ['RkDuqjEfHpI', 'สอน Ollie สเก็ตบอร์ด!! ฉบับมือใหม่ทำตามได้..ง่ายมาก!! | EP.67', 'ถา จอห์นสัน', 'th'],
        ['UxWTFe0q5Gs', 'สอนสเก็ตบอร์ด: ทำ 3 ข้อนี้ Ollie ดีขึ้น', 'Boy The Skate', 'th']
      ],
      q: 'how to ollie skateboard beginner'
    },
    {
      id: 'pop_shuvit', lv: 5, pre: ['shuvit', 'ollie'], boards: ['standard'],
      n: ['Pop Shuvit', 'ป๊อปชัฟอิท (Pop Shuvit)'],
      d: ['Combine a crisp tail pop with a backward scoop so the board pops into the air and rotates 180°.',
          'ตบหางป๊อปลงพื้นร่วมกับกวาดไปด้านหลัง ให้บอร์ดเด้งลอยขึ้นกลางอากาศแล้วหมุน 180°'],
      cues: {
        en: ['Pop downward AND backward in one diagonal ankle motion.',
             'Keep your front foot slightly lifted as a guide over the spinning nose so the board does not flip.',
             'Catch high with the front foot and land knees bent over the bolts.'],
        th: ['สะบัดข้อเท้าหลังตบลงพื้นเฉียงไปด้านหลังในจังหวะเดียว',
             'ยกเท้าหน้าลอยรอเหนือบอร์ดเล็กน้อยเพื่อบังคับไม่ให้แผ่นพลิกคว่ำ',
             'รับบอร์ดด้วยเท้าหน้ากลางอากาศแล้วค่อยวางเท้าหลังลงพร้อมกัน']
      },
      mistakes: {
        en: ['Scooping purely sideways with zero downward pop, or flicking the front foot causing a varial flip.',
             'Not committing both feet back onto the deck.'],
        th: ['กวาดด้านข้างอย่างเดียวไม่ตบลง หรือเผลอสะกิดเท้าหน้าจนบอร์ดหมุนคว่ำ',
             'ไม่กล้าเอาเท้าหลังกลับขึ้นไปเหยียบบอร์ด']
      },
      vids: [
        ['5eg396WxS64', 'How to Master Pop Shuvits', 'Skate IQ', 'en'],
        ['uT8IQP-vRhM', 'You can land your first pop shuvit!', 'Skate IQ', 'en'],
        ['B7hievRpswA', 'สอน Shuvit กับ Pop Shuvit (แบบละเอียด)', 'Aek Indy', 'th']
      ],
      q: 'how to pop shuvit skateboard beginner'
    }
  ];

  const byId = id => SKILLS.find(s => s.id === id);

  /* ---------- storage & backup ---------- */
  function cleanSkill(v) {
    if (!isObj(v)) return null;
    const lvl = [0, 1, 2, 3].includes(v.lvl) ? v.lvl : 0;
    const note = typeof v.note === 'string' ? v.note.slice(0, 400) : '';
    const vids = Array.isArray(v.vids)
      ? v.vids.filter(x => isObj(x) && typeof x.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(x.id))
          .map(x => ({ id: x.id, title: typeof x.title === 'string' ? x.title.slice(0, 80) : '' }))
      : [];
    const out = { lvl, note, vids };
    if (typeof v.updated === 'number') out.updated = v.updated;
    return out;
  }

  function cleanSession(s) {
    if (!isObj(s) || typeof s.t !== 'number' || !(s.min > 0)) return null;
    return {
      id: typeof s.id === 'string' ? s.id : newId(),
      t: s.t,
      min: Math.min(300, Math.round(s.min)),
      board: BOARDS[s.board] ? s.board : 'standard',
      lvl: [0, 1, 2].includes(s.lvl) ? s.lvl : 0,
      skills: Array.isArray(s.skills) ? s.skills.filter(id => !!byId(id)) : [],
      note: typeof s.note === 'string' ? s.note.trim().slice(0, 200) : '',
      actId: typeof s.actId === 'string' ? s.actId : null
    };
  }

  function cleanState(raw) {
    const d = isObj(raw) ? raw : {};
    const skills = {};
    if (isObj(d.skills)) {
      Object.entries(d.skills).forEach(([id, v]) => {
        if (!byId(id)) return;
        const c = cleanSkill(v);
        if (c && (c.lvl > 0 || c.note || c.vids.length)) skills[id] = c;
      });
    }
    return {
      stance: d.stance === 'regular' || d.stance === 'goofy' ? d.stance : null,
      board: BOARDS[d.board] ? d.board : 'standard',
      skills,
      sessions: Array.isArray(d.sessions) ? d.sessions.map(cleanSession).filter(Boolean).slice(-120) : []
    };
  }

  function load() { STATE = cleanState(store.get(KEY, null)); }
  function save() { store.set(KEY, STATE); }

  function exportState() { return { skate: STATE }; }
  function importState(d) {
    if (!isObj(d.skate)) return;
    STATE = cleanState(d.skate);
    save();
  }
  function clear() {
    STATE = { stance: null, board: 'standard', skills: {}, sessions: [] };
    save();
  }

  /* ---------- progression logic ---------- */
  const skillLvl = id => (STATE.skills[id] && STATE.skills[id].lvl) || 0;
  const skillRec = id => STATE.skills[id] || { lvl: 0, note: '', vids: [] };
  const isUnlocked = sk => sk.pre.every(p => skillLvl(p) >= 2);
  const missingPre = sk => sk.pre.filter(p => skillLvl(p) < 2);

  function setSkillData(id, patch) {
    const cur = Object.assign({ lvl: 0, note: '', vids: [] }, STATE.skills[id] || {});
    const next = Object.assign(cur, patch, { updated: Date.now() });
    if (next.lvl === 0 && !next.note && !next.vids.length) delete STATE.skills[id];
    else STATE.skills[id] = next;
    save();
  }

  function filteredSkills(board) {
    const b = board === undefined ? boardFilter : board;
    return b === 'all' ? SKILLS : SKILLS.filter(s => s.boards.includes(b));
  }

  function focusSkills(limit = 3) {
    const pool = filteredSkills();
    const inProg = pool.filter(s => isUnlocked(s) && (skillLvl(s.id) === 1 || skillLvl(s.id) === 2));
    const nextNew = pool.filter(s => isUnlocked(s) && skillLvl(s.id) === 0);
    return [...inProg, ...nextNew].slice(0, limit);
  }

  function stats() {
    const done = SKILLS.filter(s => skillLvl(s.id) === 3).length;
    const rolling = SKILLS.filter(s => skillLvl(s.id) >= 2).length;
    let curLv = 1;
    for (const l of LEVELS) {
      const inLv = SKILLS.filter(s => s.lv === l.lv);
      if (inLv.some(s => skillLvl(s.id) < 2)) { curLv = l.lv; break; }
      curLv = l.lv;
    }
    return { done, rolling, total: SKILLS.length, curLv };
  }

  function extractYtId(input) {
    const s = String(input || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function ytSearchUrl(sk) {
    const q = sk.q + (isTh() ? ' สอน' : '');
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  }

  function boardBadges(sk) {
    return sk.boards.map(b => `<span class="tag" style="display:inline-flex;align-items:center;gap:5px">${boardSVG(b, 20)}<span>${esc(L([BOARDS[b].en, BOARDS[b].th]))}</span></span>`).join(' ');
  }

  /* ---------- stick-figure + skateboard SVG animations ---------- */
  const SK_ANIMS = {
    stance: {
      roll: 0,
      frames: [
        { h:[100,20], s:[100,36], e:[84,48], w:[72,56], e2:[116,48], w2:[128,56], p:[100,72], k:[112,96], f:[116,121], k2:[86,96], f2:[82,121], b:[100,123,0,0] },
        { h:[101,30], s:[100,45], e:[82,56], w:[68,54], e2:[118,56], w2:[132,54], p:[99,78], k:[114,98], f:[116,121], k2:[84,98], f2:[82,121], b:[100,123,0,0] }
      ]
    },
    step_on_off: {
      roll: 0,
      frames: [
        { h:[72,22], s:[72,38], e:[64,56], w:[60,72], e2:[82,56], w2:[88,70], p:[72,74], k:[74,102], f:[76,133], k2:[64,102], f2:[62,133], b:[106,123,0,0] },
        { h:[94,24], s:[92,40], e:[80,52], w:[72,64], e2:[108,52], w2:[120,62], p:[88,76], k:[110,98], f:[118,121], k2:[74,104], f2:[72,133], b:[106,123,0,0] },
        { h:[106,28], s:[106,44], e:[90,54], w:[78,56], e2:[122,54], w2:[134,56], p:[105,78], k:[118,98], f:[120,121], k2:[92,98], f2:[90,121], b:[106,123,0,0] }
      ]
    },
    fall_safe: {
      roll: 0.4,
      frames: [
        { h:[96,24], s:[98,40], e:[82,42], w:[68,36], e2:[114,42], w2:[128,34], p:[102,74], k:[114,98], f:[116,121], k2:[88,98], f2:[84,121], b:[104,123,0,0] },
        { h:[82,52], s:[88,66], e:[76,74], w:[72,86], e2:[102,72], w2:[114,82], p:[96,94], k:[110,110], f:[116,133], k2:[84,110], f2:[78,133], b:[124,123,0,0] },
        { h:[62,92], s:[76,98], e:[82,88], w:[70,84], e2:[90,104], w2:[96,114], p:[98,118], k:[116,112], f:[126,128], k2:[94,122], f2:[82,132], b:[146,123,0,0] }
      ]
    },
    push: {
      roll: 1,
      frames: [
        { h:[110,28], s:[106,44], e:[92,56], w:[82,66], e2:[120,54], w2:[130,48], p:[102,78], k:[114,98], f:[114,121], k2:[84,104], f2:[72,133], b:[100,123,0,0] },
        { h:[112,26], s:[108,42], e:[96,52], w:[88,60], e2:[122,52], w2:[134,54], p:[104,76], k:[116,96], f:[116,121], k2:[78,100], f2:[58,128], b:[100,123,0,0] },
        { h:[102,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[100,78], k:[114,98], f:[116,121], k2:[86,98], f2:[84,121], b:[100,123,0,0] }
      ]
    },
    foot_brake: {
      roll: 0.7,
      frames: [
        { h:[102,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[100,78], k:[114,98], f:[116,121], k2:[86,98], f2:[84,121], b:[100,123,0,0] },
        { h:[108,28], s:[104,44], e:[90,54], w:[80,60], e2:[118,54], w2:[128,52], p:[102,78], k:[116,98], f:[116,121], k2:[84,104], f2:[78,129], b:[100,123,0,0] },
        { h:[110,30], s:[106,46], e:[92,56], w:[80,60], e2:[120,54], w2:[132,50], p:[104,80], k:[116,98], f:[116,121], k2:[82,106], f2:[74,133], b:[100,123,0,0] }
      ]
    },
    run_off: {
      roll: 0.8,
      frames: [
        { h:[100,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[98,78], k:[112,98], f:[114,121], k2:[84,98], f2:[82,121], b:[98,123,0,0] },
        { h:[112,24], s:[108,40], e:[94,50], w:[82,56], e2:[122,48], w2:[134,46], p:[104,74], k:[120,98], f:[130,126], k2:[92,102], f2:[90,121], b:[88,123,0,0] },
        { h:[126,22], s:[120,38], e:[106,48], w:[96,54], e2:[134,48], w2:[144,44], p:[116,74], k:[130,100], f:[138,133], k2:[102,102], f2:[94,130], b:[70,123,0,0] }
      ]
    },
    cruise_long: {
      roll: 1.2,
      board: 'longboard',
      frames: [
        { h:[110,26], s:[106,42], e:[92,54], w:[82,62], e2:[120,52], w2:[132,48], p:[102,76], k:[118,96], f:[120,121], k2:[80,102], f2:[64,132], b:[100,123,0,0] },
        { h:[102,26], s:[100,42], e:[84,52], w:[74,56], e2:[116,52], w2:[128,54], p:[100,76], k:[118,96], f:[122,121], k2:[82,96], f2:[78,121], b:[100,123,0,0] }
      ]
    },
    carve: {
      roll: 1,
      board: 'longboard',
      frames: [
        { h:[94,30], s:[94,46], e:[78,56], w:[66,54], e2:[110,56], w2:[122,58], p:[98,80], k:[114,98], f:[120,121], k2:[82,98], f2:[78,121], b:[100,123,-3,0] },
        { h:[100,26], s:[100,42], e:[84,52], w:[72,54], e2:[116,52], w2:[128,54], p:[100,76], k:[116,96], f:[120,121], k2:[84,96], f2:[80,121], b:[100,123,0,0] },
        { h:[108,30], s:[106,46], e:[90,56], w:[78,58], e2:[122,54], w2:[134,50], p:[102,80], k:[118,98], f:[120,121], k2:[84,98], f2:[80,121], b:[100,123,3,0] }
      ]
    },
    kickturn: {
      roll: 0,
      frames: [
        { h:[100,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[100,78], k:[114,98], f:[116,121], k2:[84,98], f2:[80,121], b:[100,123,0,0] },
        { h:[96,28], s:[94,44], e:[76,50], w:[66,44], e2:[112,50], w2:[126,46], p:[94,78], k:[112,92], f:[116,113], k2:[80,98], f2:[78,125], b:[100,119,-18,0] },
        { h:[100,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[100,78], k:[114,98], f:[116,121], k2:[84,98], f2:[80,121], b:[100,123,0,0] }
      ]
    },
    tictac: {
      roll: 0.6,
      frames: [
        { h:[98,28], s:[96,44], e:[78,50], w:[68,46], e2:[114,50], w2:[128,46], p:[96,78], k:[114,92], f:[116,114], k2:[82,98], f2:[78,124], b:[100,120,-15,0] },
        { h:[100,30], s:[100,46], e:[84,54], w:[72,54], e2:[116,54], w2:[128,54], p:[100,80], k:[114,98], f:[116,121], k2:[84,98], f2:[80,121], b:[100,123,0,0] },
        { h:[102,28], s:[100,44], e:[82,48], w:[72,42], e2:[118,52], w2:[130,50], p:[98,78], k:[116,91], f:[118,113], k2:[82,98], f2:[78,125], b:[100,119,-17,0] }
      ]
    },
    penny_ready: {
      roll: 1,
      board: 'penny',
      frames: [
        { h:[104,26], s:[102,42], e:[86,52], w:[74,56], e2:[118,52], w2:[130,54], p:[100,76], k:[112,96], f:[112,121], k2:[88,96], f2:[86,121], b:[100,123,0,0] },
        { h:[106,30], s:[104,46], e:[88,56], w:[76,58], e2:[120,56], w2:[132,56], p:[101,80], k:[113,98], f:[113,121], k2:[88,98], f2:[86,121], b:[100,123,0,0] }
      ]
    },
    fakie: {
      roll: -1,
      frames: [
        { h:[96,28], s:[98,44], e:[82,54], w:[70,54], e2:[114,54], w2:[126,56], p:[100,78], k:[114,98], f:[116,121], k2:[84,98], f2:[82,121], b:[100,123,0,0], look: -1 },
        { h:[94,30], s:[96,46], e:[80,54], w:[68,52], e2:[112,56], w2:[124,58], p:[99,80], k:[114,98], f:[116,121], k2:[84,98], f2:[82,121], b:[100,123,0,0], look: -1 }
      ]
    },
    manual: {
      roll: 1,
      frames: [
        { h:[102,28], s:[100,44], e:[84,54], w:[72,56], e2:[116,54], w2:[128,56], p:[100,78], k:[114,98], f:[116,121], k2:[84,98], f2:[80,121], b:[100,123,0,0] },
        { h:[90,30], s:[90,46], e:[72,50], w:[60,44], e2:[108,52], w2:[122,48], p:[90,78], k:[110,92], f:[116,113], k2:[78,98], f2:[78,124], b:[100,119,-15,0] },
        { h:[91,29], s:[91,45], e:[74,50], w:[62,46], e2:[108,50], w2:[120,46], p:[91,78], k:[111,92], f:[116,114], k2:[79,98], f2:[78,124], b:[100,119,-14,0] }
      ]
    },
    hippie_jump: {
      roll: 1,
      frames: [
        { h:[100,36], s:[100,52], e:[82,62], w:[72,64], e2:[118,62], w2:[128,64], p:[98,86], k:[114,102], f:[116,121], k2:[84,102], f2:[82,121], b:[100,123,0,0] },
        { h:[100,12], s:[100,28], e:[80,32], w:[68,26], e2:[120,32], w2:[132,26], p:[100,60], k:[114,78], f:[116,96], k2:[86,78], f2:[82,96], b:[100,123,0,0] },
        { h:[100,34], s:[100,50], e:[82,60], w:[72,62], e2:[118,60], w2:[128,62], p:[98,84], k:[114,100], f:[116,121], k2:[84,100], f2:[82,121], b:[100,123,0,0] }
      ]
    },
    revert: {
      roll: 0.8,
      frames: [
        { h:[100,32], s:[100,48], e:[82,54], w:[70,50], e2:[118,58], w2:[130,58], p:[100,82], k:[114,100], f:[116,121], k2:[84,100], f2:[82,121], b:[100,123,0,0] },
        { h:[100,28], s:[100,44], e:[86,48], w:[78,44], e2:[114,48], w2:[122,44], p:[100,78], k:[106,98], f:[106,121], k2:[94,98], f2:[94,121], b:[100,123,0,90] },
        { h:[100,30], s:[100,46], e:[84,56], w:[72,56], e2:[116,56], w2:[128,56], p:[100,80], k:[114,98], f:[116,121], k2:[84,98], f2:[82,121], b:[100,123,0,180] }
      ]
    },
    curb_drop: {
      roll: 1,
      curb: true,
      frames: [
        { h:[66,10], s:[66,26], e:[50,36], w:[38,38], e2:[82,36], w2:[94,38], p:[66,58], k:[80,78], f:[82,99], k2:[50,78], f2:[48,99], b:[66,101,0,0] },
        { h:[96,12], s:[96,28], e:[78,34], w:[66,30], e2:[114,34], w2:[126,30], p:[96,60], k:[114,76], f:[120,94], k2:[84,82], f2:[84,102], b:[102,99,-12,0] },
        { h:[136,34], s:[136,50], e:[118,60], w:[106,62], e2:[154,60], w2:[166,62], p:[134,84], k:[150,102], f:[152,121], k2:[120,102], f2:[118,121], b:[136,123,0,0] }
      ]
    },
    caveman: {
      roll: 0,
      frames: [
        { h:[96,26], s:[96,42], e:[84,56], w:[78,72], e2:[112,54], w2:[126,64], p:[96,76], k:[106,104], f:[108,133], k2:[86,104], f2:[84,133], b:[126,90,-18,0] },
        { h:[100,14], s:[100,30], e:[82,38], w:[72,44], e2:[118,38], w2:[126,56], p:[100,62], k:[114,78], f:[116,96], k2:[86,78], f2:[84,96], b:[100,100,0,0] },
        { h:[100,34], s:[100,50], e:[82,58], w:[72,60], e2:[118,58], w2:[128,60], p:[100,84], k:[114,100], f:[116,121], k2:[84,100], f2:[82,121], b:[100,123,0,0] }
      ]
    },
    shuvit: {
      roll: 0.4,
      frames: [
        { h:[100,36], s:[100,52], e:[82,60], w:[72,62], e2:[118,60], w2:[128,62], p:[98,86], k:[114,102], f:[116,121], k2:[84,102], f2:[82,121], b:[100,123,0,0] },
        { h:[100,14], s:[100,30], e:[80,34], w:[68,28], e2:[120,34], w2:[132,28], p:[100,62], k:[114,78], f:[116,94], k2:[84,80], f2:[80,98], b:[100,115,0,90] },
        { h:[100,32], s:[100,48], e:[82,56], w:[72,58], e2:[118,56], w2:[128,58], p:[100,82], k:[114,100], f:[116,121], k2:[84,100], f2:[82,121], b:[100,123,0,180] }
      ]
    },
    ollie: {
      roll: 0.8,
      frames: [
        { h:[100,36], s:[100,52], e:[82,60], w:[72,62], e2:[118,60], w2:[128,62], p:[98,86], k:[112,102], f:[112,121], k2:[82,102], f2:[80,121], b:[100,123,0,0] },
        { h:[100,18], s:[100,34], e:[80,40], w:[68,34], e2:[120,40], w2:[132,34], p:[98,66], k:[116,82], f:[114,106], k2:[80,94], f2:[78,125], b:[100,113,-26,0] },
        { h:[102,12], s:[102,28], e:[82,34], w:[70,28], e2:[122,34], w2:[134,28], p:[102,58], k:[118,74], f:[118,93], k2:[86,74], f2:[84,93], b:[102,96,0,0] },
        { h:[102,34], s:[102,50], e:[84,58], w:[72,60], e2:[120,58], w2:[132,60], p:[100,84], k:[116,100], f:[118,121], k2:[84,100], f2:[82,121], b:[102,123,0,0] }
      ]
    },
    pop_shuvit: {
      roll: 0.8,
      frames: [
        { h:[100,36], s:[100,52], e:[82,60], w:[72,62], e2:[118,60], w2:[128,62], p:[98,86], k:[112,102], f:[112,121], k2:[82,102], f2:[80,121], b:[100,123,0,0] },
        { h:[100,16], s:[100,32], e:[80,38], w:[68,32], e2:[120,38], w2:[132,32], p:[98,64], k:[114,78], f:[114,96], k2:[82,88], f2:[78,116], b:[100,110,-16,75] },
        { h:[102,12], s:[102,28], e:[82,34], w:[70,28], e2:[122,34], w2:[134,28], p:[102,58], k:[116,74], f:[116,92], k2:[86,74], f2:[84,92], b:[102,98,0,180] },
        { h:[102,34], s:[102,50], e:[84,58], w:[72,60], e2:[120,58], w2:[132,60], p:[100,84], k:[116,100], f:[118,121], k2:[84,100], f2:[82,121], b:[102,123,0,180] }
      ]
    }
  };

  function skateFigHTML() {
    return `<div class="figwrap" style="margin-bottom:10px">
      <svg class="fig" id="sk_fig" viewBox="0 0 200 150" role="img" aria-label="${isTh() ? 'ภาพเคลื่อนไหวแสดงท่า' : 'Skill animation'}"></svg>
      <div class="figctl">
        <button class="chip mini" id="sk_figp" aria-label="${isTh() ? 'หยุดชั่วคราว' : 'pause'}">⏸</button>
        <input type="range" min="0" max="100" value="0" id="sk_figr" aria-label="${isTh() ? 'เลื่อนดูจังหวะ' : 'scrub'}">
      </div>
    </div>`;
  }

  function runSkateAnim(svg, sk) {
    if (!svg) return;
    cancelAnimationFrame(skRaf);
    const anim = SK_ANIMS[sk.id];
    if (!anim) return;
    const NS = 'http://www.w3.org/2000/svg';
    const sv = (tag, at, p) => {
      const el = document.createElementNS(NS, tag);
      for (const k in at) el.setAttribute(k, at[k]);
      if (p) p.appendChild(el);
      return el;
    };
    const lerp = (a, b, f) => a + (b - a) * f;
    const lerp2 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    const pts = (...ps) => ps.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const set = (el, at) => { for (const k in at) el.setAttribute(k, at[k]); };
    const footTip = (k, f, dir = 1) => {
      const dx = f[0] - k[0], dy = f[1] - k[1], len = Math.hypot(dx, dy) || 1;
      const nx = dx / len, ny = dy / len;
      return [f[0] + dir * Math.abs(ny) * 6 + nx * 1.5, f[1] + Math.abs(nx) * 2];
    };

    svg.innerHTML = '';
    const K = anim.frames, n = K.length;
    const bType = anim.board || (sk.boards.length === 1 ? sk.boards[0] : 'standard');

    // Ground & curb
    if (anim.curb) {
      sv('polyline', { points: '0,112 108,112 108,134 200,134', fill: 'none', class: 'ground' }, svg);
    } else {
      sv('line', { x1: 0, y1: 134, x2: 200, y2: 134, class: 'ground' }, svg);
    }
    const ticks = sv('line', {
      x1: -24, y1: 141, x2: 224, y2: 141,
      stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '8 14', 'stroke-linecap': 'round'
    }, svg);

    // Faint ghost of start pose
    const A = K[0], gh = sv('g', { opacity: '0.18' }, svg);
    sv('polyline', { points: pts(A.p, A.k, A.f), class: 'ghost' }, gh);
    sv('polyline', { points: pts(A.s, A.e, A.w), class: 'ghost' }, gh);
    sv('line', { x1: A.s[0], y1: A.s[1], x2: A.p[0], y2: A.p[1], class: 'ghost' }, gh);

    // Skateboard group (drawn around local [0, 0] = deck center)
    const bg = sv('g', {}, svg);
    const half = bType === 'longboard' ? 34 : bType === 'penny' ? 21 : 27;
    const wPos = bType === 'longboard' ? 24 : bType === 'penny' ? 12 : 16;
    const wR = bType === 'longboard' ? 4.4 : bType === 'penny' ? 4.2 : 3.6;
    const deckPath = bType === 'longboard'
      ? `M ${-half} 0 L ${half} 0`
      : bType === 'penny'
        ? `M ${-half - 4} -4 L ${-half + 3} 0 L ${half} 0`
        : `M ${-half - 5} -4.5 L ${-half + 2} 0 L ${half - 2} 0 L ${half + 5} -4.5`;
    const deck = sv('path', { d: deckPath, stroke: 'var(--accent)', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, bg);
    const trk1 = sv('line', { x1: -wPos, y1: 1, x2: -wPos, y2: 6, stroke: 'var(--bar)', 'stroke-width': 2.5 }, bg);
    const trk2 = sv('line', { x1: wPos, y1: 1, x2: wPos, y2: 6, stroke: 'var(--bar)', 'stroke-width': 2.5 }, bg);
    const wh1 = sv('circle', { cx: -wPos, cy: 11 - wR, r: wR, fill: 'var(--fig)' }, bg);
    const wh2 = sv('circle', { cx: wPos, cy: 11 - wR, r: wR, fill: 'var(--fig)' }, bg);

    // Skater figure layers (far -> torso -> near -> head)
    const farLeg = sv('polyline', { class: 'farlimb', 'stroke-width': 6.5 }, svg);
    const farFoot = sv('line', { class: 'farlimb', 'stroke-width': 5.5 }, svg);
    const farArm = sv('polyline', { class: 'farlimb', 'stroke-width': 5 }, svg);
    const farHand = sv('circle', { class: 'farfill', r: 3 }, svg);
    const torso = sv('line', { class: 'torso' }, svg);
    const neck = sv('line', { class: 'limb', 'stroke-width': 5 }, svg);
    const leg = sv('polyline', { class: 'limb', 'stroke-width': 7 }, svg);
    const foot = sv('line', { class: 'limb', 'stroke-width': 6 }, svg);
    const arm = sv('polyline', { class: 'limb', 'stroke-width': 5.8 }, svg);
    const hand = sv('circle', { class: 'fill', r: 3.5 }, svg);
    const head = sv('circle', { class: 'head', r: 8.5 }, svg);
    const nose = sv('polygon', { class: 'fill' }, svg);
    const label = sv('text', { class: 'phase', x: 8, y: 15, 'font-size': 10.5 }, svg);

    const ctlP = document.getElementById('sk_figp');
    const ctlR = document.getElementById('sk_figr');
    const MV = 1450, HOLD_END = 1400, BACK = 1100, HOLD_A = 650;
    const fwd = (n - 1) * MV, back = (n - 1) * BACK, CYC = HOLD_A + fwd + HOLD_END + back;
    const sm = f => f * f * (3 - 2 * f);
    const posAt = ms => {
      const c = ms % CYC;
      if (c < HOLD_A) return 0;
      if (c < HOLD_A + fwd) { const q = (c - HOLD_A) / MV; return Math.floor(q) + sm(q % 1); }
      if (c < HOLD_A + fwd + HOLD_END) return n - 1;
      const q = (c - HOLD_A - fwd - HOLD_END) / BACK;
      return (n - 1) - (Math.floor(q) + sm(q % 1));
    };

    let playing = true, manual = 0, t0 = performance.now();
    if (ctlP) ctlP.onclick = () => { playing = !playing; ctlP.textContent = playing ? '⏸' : '▶'; if (playing) t0 = performance.now(); };
    if (ctlR) {
      ctlR.max = (n - 1) * 100;
      ctlR.oninput = () => { playing = false; if (ctlP) ctlP.textContent = '▶'; manual = ctlR.value / 100; };
    }

    function frame(now) {
      if (!svg.isConnected) return;
      const ms = Math.max(0, now - t0), pos = playing ? posAt(ms) : manual;
      if (playing && ctlR) ctlR.value = Math.round(pos * 100);
      const i = Math.min(n - 2, Math.floor(pos)), f = pos - i;
      const P0 = K[i], P1 = K[i + 1], P = {};
      ['h', 's', 'e', 'w', 'e2', 'w2', 'p', 'k', 'f', 'k2', 'f2'].forEach(k => {
        P[k] = lerp2(P0[k], P1[k], f);
      });
      const B = [0, 1, 2, 3].map(idx => lerp(P0.b[idx], P1.b[idx], f));
      const spinScale = Math.cos(B[3] * Math.PI / 180);
      const sx = Math.abs(spinScale) < 0.14 ? (spinScale < 0 ? -0.14 : 0.14) : spinScale;

      bg.setAttribute('transform', `translate(${B[0].toFixed(1)},${B[1].toFixed(1)}) rotate(${B[2].toFixed(1)}) scale(${sx.toFixed(3)},1)`);
      deck.setAttribute('stroke-width', (3.5 / Math.sqrt(Math.abs(sx))).toFixed(2));
      set(trk1, { opacity: Math.abs(sx) < 0.25 ? 0.5 : 1 });
      set(trk2, { opacity: Math.abs(sx) < 0.25 ? 0.5 : 1 });
      set(wh1, { rx: wR }); set(wh2, { rx: wR });

      if (anim.roll) {
        const shift = ((ms * anim.roll * 0.045) % 22 + 22) % 22;
        ticks.setAttribute('stroke-dashoffset', (anim.roll > 0 ? shift : -shift).toFixed(1));
      } else {
        ticks.setAttribute('opacity', '0.35');
      }

      set(farLeg, { points: pts(P.p, P.k2, P.f2) });
      const ff = footTip(P.k2, P.f2, 1);
      set(farFoot, { x1: P.f2[0], y1: P.f2[1], x2: ff[0], y2: ff[1] });
      set(farArm, { points: pts(P.s, P.e2, P.w2) });
      set(farHand, { cx: P.w2[0], cy: P.w2[1] });
      set(torso, { x1: P.s[0], y1: P.s[1], x2: P.p[0], y2: P.p[1] });
      set(neck, { x1: P.s[0], y1: P.s[1], x2: P.h[0], y2: P.h[1] });
      set(leg, { points: pts(P.p, P.k, P.f) });
      const nf = footTip(P.k, P.f, 1);
      set(foot, { x1: P.f[0], y1: P.f[1], x2: nf[0], y2: nf[1] });
      set(arm, { points: pts(P.s, P.e, P.w) });
      set(hand, { cx: P.w[0], cy: P.w[1] });
      set(head, { cx: P.h[0], cy: P.h[1] });
      const lookDir = (P0.look || P1.look || 1) >= 0 ? 1 : -1;
      set(nose, { points: pts([P.h[0] + lookDir * 7, P.h[1] - 2], [P.h[0] + lookDir * 11, P.h[1]], [P.h[0] + lookDir * 7, P.h[1] + 2]) });

      label.textContent = pos < 0.03 ? t('an_start') : pos > n - 1.03 ? t('an_hold') : t('an_move');
      skRaf = requestAnimationFrame(frame);
    }
    skRaf = requestAnimationFrame(frame);
  }

  function statusIcon(sk) {
    const lv = skillLvl(sk.id);
    if (lv > 0) return MASTERY[lv].ic;
    return isUnlocked(sk) ? '⚪' : '🔒';
  }

  /* ---------- Home shortcut card ---------- */
  function homeCardHTML() {
    const th = isTh(), st = stats(), foc = focusSkills(1)[0];
    const todayIso = isoOf(Date.now());
    const todaySess = STATE.sessions.filter(s => isoOf(s.t) === todayIso);
    const sub = todaySess.length
      ? (th ? `วันนี้เล่นแล้ว ${todaySess.reduce((a, x) => a + x.min, 0)} นาที · ` : `Skated ${todaySess.reduce((a, x) => a + x.min, 0)}m today · `)
      : (foc ? (th ? `ลองฝึก: ${L(foc.n)}` : `Next focus: ${L(foc.n)}`) : (th ? 'ทำครบทุกท่าแล้ว!' : 'All skills mastered!'));
    return `<div class="card"><div class="row" style="flex-wrap:wrap;gap:8px">
      <div class="grow" style="min-width:160px"><b>🛹 ${th ? 'สเก็ตบอร์ด' : 'Skateboarding'} · Lv.${st.curLv}</b> <small>(${st.done}/${st.total})</small><br>
        <small>${esc(sub)}</small></div>
      <div class="row" style="gap:6px">
        <button class="chip" id="sk_home_log" style="min-height:40px">➕ ${th ? 'บันทึก' : 'Log'}</button>
        <button class="chip p" id="sk_home_open" style="min-height:40px">${th ? 'แผนฝึก' : 'Skills'} ›</button>
      </div></div></div>`;
  }

  function bindHome(root) {
    const o = root.querySelector('#sk_home_open');
    const l = root.querySelector('#sk_home_log');
    if (o) o.onclick = () => go('skate');
    if (l) l.onclick = () => openLogSheet();
  }

  /* ---------- main Skate view ---------- */
  function homeView() {
    cancelAnimationFrame(skRaf);
    const th = isTh(), st = stats(), pct = Math.round(st.done / st.total * 100);
    const foc = focusSkills(3), list = filteredSkills();
    const stanceNote = STATE.stance === 'regular'
      ? (th ? 'เท้าซ้ายนำหน้า (Regular)' : 'Left foot front (Regular)')
      : STATE.stance === 'goofy'
        ? (th ? 'เท้าขวานำหน้า (Goofy)' : 'Right foot front (Goofy)')
        : (th ? 'ลองนึกว่าถ้าวิ่งไถลบนพื้นลื่น เท้าไหนก้าวไปข้างหน้าก่อน = เท้านั้นอยู่หน้าบอร์ด' : 'Imagine sliding on a smooth floor: whichever foot leads naturally is your front foot.');

    const recent = [...STATE.sessions].sort((a, b) => b.t - a.t).slice(0, 10);
    const fmtDate = ts => new Date(ts).toLocaleDateString(th ? 'th-TH' : undefined, { weekday: 'short', day: 'numeric', month: 'short' });

    app.innerHTML = `<div class="top"><div class="grow"><h1>🛹 ${th ? 'สเก็ตบอร์ด' : 'Skateboarding'}</h1>
      <p class="sub">${th ? 'วางพื้นฐานให้แน่น ไถคล่อง เลี้ยวได้ ก่อนขึ้นท่ากระโดด' : 'Solid fundamentals first: balance, pushing, braking, turning, then tricks'}</p></div></div>

      <div class="card">
        <div class="row"><b class="grow">${th ? `ความคืบหน้า (Lv.${st.curLv})` : `Skill Progress (Lv.${st.curLv})`}</b><b>${st.done}/${st.total} (${pct}%)</b></div>
        <div class="track big"><div class="fill ${pct === 100 ? 'ok' : ''}" style="width:${pct}%"></div></div>
        <small>${th ? `ทำได้ตอนไถแล้ว ${st.rolling}/${st.total} ท่า · คล่องแล้ว ${st.done}/${st.total} ท่า` : `${st.rolling}/${st.total} rolling · ${st.done}/${st.total} consistent`}</small>
      </div>

      <div class="card">
        <div class="lbl-sm">${th ? 'Stance ที่ถนัด' : 'Your Stance'}</div>
        <div class="seg" style="margin:6px 0">
          <button class="${STATE.stance === 'regular' ? 'on' : ''}" data-stance="regular">${th ? 'Regular (ซ้ายนำ)' : 'Regular (Left front)'}</button>
          <button class="${STATE.stance === 'goofy' ? 'on' : ''}" data-stance="goofy">${th ? 'Goofy (ขวานำ)' : 'Goofy (Right front)'}</button>
        </div>
        <small>${stanceNote}</small>
        <div class="lbl-sm" style="margin-top:12px">${th ? 'กรองตามบอร์ดที่มี' : 'Filter by Board'}</div>
        <div class="chips" style="margin-top:4px">
          <button class="chip ${boardFilter === 'all' ? 'on' : ''}" data-bf="all" style="min-height:40px">${th ? 'ทั้งหมด' : 'All'}</button>
          ${Object.entries(BOARDS).map(([k, b]) => `<button class="chip ${boardFilter === k ? 'on' : ''}" data-bf="${k}" style="min-height:40px;display:inline-flex;align-items:center;gap:6px">${boardSVG(k, 22)}<span>${L([b.en, b.th])}</span></button>`).join('')}
        </div>
      </div>

      <div class="row wrap" style="margin-bottom:10px;gap:8px">
        <button class="btn small grow" id="sk_log" style="min-width:150px">➕ ${th ? 'บันทึกการเล่นวันนี้' : 'Log skate session'}</button>
        <button class="btn ghost small" id="sk_warm" style="width:auto;padding:10px 14px">🔥 ${th ? 'วอร์มอัปขา' : 'Leg warm-up'}</button>
        <button class="btn ghost small" id="sk_cool" style="width:auto;padding:10px 14px">🧊 ${th ? 'คูลดาวน์ขา' : 'Cool-down'}</button>
      </div>

      ${foc.length ? `<div class="card hl"><b>🎯 ${th ? 'แนะนำลองฝึกวันนี้' : 'Suggested Focus Today'}</b>
        <small style="display:block;margin-bottom:6px">${th ? 'เล่นชิลๆ เน้นคุ้นเคยบอร์ด ไม่ต้องรีบจับเวลา' : 'Keep it relaxed—focus on comfort and control'}</small>
        ${foc.map(sk => {
          const lv = skillLvl(sk.id);
          return `<div class="setrow sess" data-sk="${sk.id}" style="min-height:44px">
            <span>${statusIcon(sk)}</span>
            <div class="grow"><b>${esc(L(sk.n))}</b><br><small>${MASTERY[lv].ic} ${L([MASTERY[lv].en, MASTERY[lv].th])} · Lv.${sk.lv}</small></div>
            <span class="go">›</span></div>`;
        }).join('')}</div>` : ''}

      ${LEVELS.map(group => {
        const items = list.filter(s => s.lv === group.lv);
        if (!items.length) return '';
        const lvDone = items.filter(s => skillLvl(s.id) === 3).length;
        return `<div class="card">
          <div class="row" style="margin-bottom:4px"><b class="grow">${group.ic} ${L([group.en, group.th])}</b><small>${lvDone}/${items.length}</small></div>
          ${items.map(sk => {
            const lv = skillLvl(sk.id), unlocked = isUnlocked(sk), locked = !unlocked && lv === 0;
            const rec = skillRec(sk.id), vCount = sk.vids.length + rec.vids.length;
            return `<div class="row step ${locked ? 'locked' : ''} sess" data-sk="${sk.id}" style="min-height:48px;padding:6px 0;border-top:1px solid var(--line);margin-top:6px">
              <span>${statusIcon(sk)}</span>
              <div class="grow"><b>${esc(L(sk.n))}</b><br>
                <small>${locked
                  ? (th ? 'ต้องไถได้ก่อน: ' : 'Needs rolling: ') + missingPre(sk).map(p => L(byId(p).n)).join(', ')
                  : `${MASTERY[lv].ic} ${L([MASTERY[lv].en, MASTERY[lv].th])} · 📺 ${vCount}`}</small>
                <div class="chips" style="margin-top:4px">${sk.boards.map(b => `<span class="tag" style="display:inline-flex;align-items:center;gap:4px">${boardSVG(b, 18)}<span>${esc(L([BOARDS[b].shortEn, BOARDS[b].shortTh]))}</span></span>`).join('')}</div>
              </div>
              <span class="go">›</span>
            </div>`;
          }).join('')}
        </div>`;
      }).join('')}

      <h2>📝 ${th ? 'ประวัติการเล่นล่าสุด' : 'Recent Skate Sessions'}</h2>
      ${recent.length ? recent.map(s => {
        const b = BOARDS[s.board] || BOARDS.standard;
        return `<div class="card"><div class="row" style="flex-wrap:wrap;gap:8px">
          <div class="grow" style="min-width:160px">
            <b><span style="display:inline-flex;align-items:center;gap:6px">${boardSVG(s.board, 20)}<span>${esc(L([b.en, b.th]))} · ${s.min} ${th ? 'นาที' : 'min'}</span></span></b><br>
            <small>${fmtDate(s.t)} · ${Activity.LVL[s.lvl].ic} ${th ? Activity.LVL[s.lvl].th : Activity.LVL[s.lvl].en}</small>
            ${s.skills.length ? `<div class="chips" style="margin-top:4px">${s.skills.map(id => byId(id)).filter(Boolean).map(sk => `<span class="tag">${esc(L(sk.n))}</span>`).join('')}</div>` : ''}
            ${s.note ? `<small style="display:block;margin-top:6px">📝 ${esc(s.note)}</small>` : ''}
          </div>
          <button class="chip" data-skdel="${s.id}" style="min-width:40px;min-height:40px" aria-label="${th ? 'ลบ' : 'Delete'}">✕</button>
        </div></div>`;
      }).join('') : `<div class="card"><small>${th ? 'ยังไม่มีบันทึกการเล่นสเก็ต กด "บันทึกการเล่นวันนี้" ด้านบนเมื่อออกไปเล่นได้เลย' : 'No skate sessions logged yet. Tap "Log skate session" above after a casual ride!'}</small></div>`}`;

    app.querySelectorAll('[data-stance]').forEach(el => {
      el.onclick = () => {
        STATE.stance = el.dataset.stance;
        save(); render();
      };
    });
    app.querySelectorAll('[data-bf]').forEach(el => {
      el.onclick = () => {
        boardFilter = el.dataset.bf;
        if (boardFilter !== 'all') { STATE.board = boardFilter; save(); }
        render();
      };
    });
    app.querySelector('#sk_log').onclick = () => openLogSheet();
    app.querySelector('#sk_warm').onclick = () => go('yoga', { name: 'ysess', id: 'pre_lower' });
    app.querySelector('#sk_cool').onclick = () => go('yoga', { name: 'ysess', id: 'post_lower' });
    app.querySelectorAll('[data-sk]').forEach(el => {
      el.onclick = () => go('skate', { name: 'sk_detail', id: el.dataset.sk });
    });
    app.querySelectorAll('[data-skdel]').forEach(el => {
      el.onclick = () => {
        const sid = el.dataset.skdel;
        confirmSheet(th ? 'ลบบันทึกการเล่นนี้?' : 'Delete this skate session?', () => {
          STATE.sessions = STATE.sessions.filter(x => x.id !== sid);
          save(); toast(th ? 'ลบแล้ว' : 'Deleted'); render();
        }, { danger: true });
      };
    });
  }

  /* ---------- Skill Detail view ---------- */
  function detailView() {
    cancelAnimationFrame(skRaf);
    const th = isTh(), sk = byId(view.id);
    if (!sk) { go('skate'); return; }
    const rec = skillRec(sk.id), curLv = rec.lvl, miss = missingPre(sk);
    const vidsAll = [
      ...sk.vids.map(v => ({ id: v[0], title: v[1], ch: v[2], lang: v[3], custom: false })),
      ...rec.vids.map((v, idx) => ({ id: v.id, title: v.title || (th ? 'คลิปที่บันทึกไว้' : 'Saved clip'), ch: th ? 'คลิปของคุณ' : 'Your clip', lang: 'custom', custom: true, idx }))
    ];
    const shownVids = vidsAll.filter(v => vidLang === 'all' || v.lang === 'custom' || v.lang === vidLang);

    app.innerHTML = `<button class="chip" id="sk_back" style="min-height:40px">← ${t('back')}</button>
      <h1>${statusIcon(sk)} ${esc(L(sk.n))}</h1>
      <p class="sub">${esc(L(sk.d))}</p>
      <div class="chips" style="margin:0 0 12px">
        <span class="tag">Lv.${sk.lv}</span>
        ${boardBadges(sk)}
      </div>

      ${SK_ANIMS[sk.id] ? skateFigHTML() : ''}

      ${miss.length && curLv === 0 ? `<div class="card warn"><b>🔒 ${th ? 'แนะนำให้ทำท่าพื้นฐานนี้ก่อน' : 'Recommended first'}</b><br>
        <div class="chips" style="margin-top:6px">${miss.map(pid => `<button class="chip" data-jump="${pid}" style="min-height:36px">${esc(L(byId(pid).n))} ›</button>`).join('')}</div>
        <small style="display:block;margin-top:6px">${th ? '(ถ้าทำได้อยู่แล้ว สามารถกดเลือกระดับความชำนาญด้านล่างได้ทันที)' : '(If you can already do this, you can still set your mastery below.)'}</small></div>` : ''}

      <div class="card">
        <b>${th ? 'ระดับความชำนาญของท่านี้' : 'Mastery Level'}</b>
        <div class="grid2" style="margin-top:8px">
          ${MASTERY.map(m => `<button class="chip ${curLv === m.lv ? 'on' : ''}" data-mlv="${m.lv}" style="min-height:44px;text-align:left;padding:8px 12px;white-space:normal">${m.ic} ${L([m.en, m.th])}</button>`).join('')}
        </div>
      </div>

      ${sk.safe ? `<div class="card warn"><b>🦺 ${th ? 'คำแนะนำความปลอดภัย' : 'Safety tip'}</b><br><small>${esc(L(sk.safe))}</small></div>` : ''}

      <details class="card how" open>
        <summary>🎯 ${th ? 'ขั้นตอนการฝึก (ทีละสเต็ป)' : 'Step-by-step Cues'}</summary>
        <ul class="cues">${(th ? sk.cues.th : sk.cues.en).map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </details>

      <details class="card how">
        <summary>⚠️ ${th ? 'จุดที่มือใหม่มักพลาด' : 'Common Mistakes'}</summary>
        <ul class="cues">${(th ? sk.mistakes.th : sk.mistakes.en).map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </details>

      <div class="card">
        <div class="row wrap" style="margin-bottom:6px">
          <b class="grow">📺 ${th ? 'วิดีโอสอนท่านี้' : 'Tutorial Videos'}</b>
          <div class="row" style="gap:4px">
            <button class="chip ${vidLang === 'all' ? 'on' : ''}" data-vl="all" style="min-height:36px">${th ? 'ทั้งหมด' : 'All'}</button>
            <button class="chip ${vidLang === 'th' ? 'on' : ''}" data-vl="th" style="min-height:36px">🇹🇭 ไทย</button>
            <button class="chip ${vidLang === 'en' ? 'on' : ''}" data-vl="en" style="min-height:36px">🇬🇧 EN</button>
          </div>
        </div>
        ${shownVids.length ? shownVids.map(v => `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
          <div class="row wrap" style="gap:6px">
            <span class="tag">${v.lang === 'th' ? '🇹🇭 TH' : v.lang === 'en' ? '🇬🇧 EN' : '⭐ ' + (th ? 'ของคุณ' : 'Yours')}</span>
            <small class="grow">${esc(v.ch)}</small>
            ${v.custom ? `<button class="chip" data-vdel="${v.idx}" style="min-width:36px;min-height:36px" aria-label="${th ? 'ลบคลิป' : 'Remove video'}">✕</button>` : ''}
          </div>
          <div class="ytbox" data-yt="${esc(v.id)}"><button class="ytplay" aria-label="${t('yt_play')}"><span class="ytbtn">▶</span><span class="ytlbl">${t('yt_play')}</span></button></div>
          <small class="ytcap">${esc(v.title)}</small>
        </div>`).join('') : `<small style="display:block;margin-top:8px">${th ? 'ยังไม่มีคลิปในภาษานี้ กดปุ่ม "ทั้งหมด" หรือเพิ่มคลิปเองด้านล่างได้เลย' : 'No clips in this language filter. Switch to All or add your own below.'}</small>`}
        <div class="row wrap" style="margin-top:12px;gap:8px">
          <button class="btn ghost small grow" id="sk_addvid" style="min-width:140px">➕ ${th ? 'เพิ่มคลิป YouTube เอง' : 'Add YouTube clip'}</button>
          <a class="btn ghost small grow" href="${ytSearchUrl(sk)}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;min-width:140px">🔍 ${th ? 'ค้นหาคลิปเพิ่ม' : 'Search YouTube'}</a>
        </div>
      </div>

      <div class="card">
        <b>📝 ${th ? 'โน้ตการฝึกของฉัน' : 'My Practice Note'}</b>
        <textarea class="inp" id="sk_note" rows="3" style="margin-top:8px" placeholder="${th ? 'จดทริคที่จับทางได้ เช่น วันนี้ปัญหาอยู่ที่เท้าหน้า...' : 'Jot down cues that clicked for you...'}">${esc(rec.note)}</textarea>
        <button class="btn small" id="sk_savenote">${th ? 'บันทึกโน้ต' : 'Save note'}</button>
      </div>`;

    app.querySelector('#sk_back').onclick = () => go('skate');
    app.querySelectorAll('[data-jump]').forEach(el => {
      el.onclick = () => go('skate', { name: 'sk_detail', id: el.dataset.jump });
    });
    app.querySelectorAll('[data-mlv]').forEach(el => {
      el.onclick = () => {
        const newLv = +el.dataset.mlv;
        const wasUnlocked = new Set(SKILLS.filter(isUnlocked).map(s => s.id));
        setSkillData(sk.id, { lvl: newLv });
        const newly = SKILLS.filter(s => !wasUnlocked.has(s.id) && isUnlocked(s));
        if (newly.length) toast((th ? 'ปลดล็อกท่าใหม่: ' : 'Unlocked: ') + newly.map(s => L(s.n)).join(', '));
        else toast(th ? 'อัปเดตระดับแล้ว' : 'Mastery updated');
        render();
      };
    });
    app.querySelectorAll('[data-vl]').forEach(el => {
      el.onclick = () => { vidLang = el.dataset.vl; render(); };
    });
    app.querySelectorAll('[data-vdel]').forEach(el => {
      el.onclick = () => {
        const idx = +el.dataset.vdel;
        const nextVids = rec.vids.filter((_, i) => i !== idx);
        setSkillData(sk.id, { vids: nextVids });
        toast(th ? 'ลบคลิปแล้ว' : 'Video removed');
        render();
      };
    });
    app.querySelector('#sk_addvid').onclick = () => openAddVideoSheet(sk);
    app.querySelector('#sk_savenote').onclick = () => {
      const txt = app.querySelector('#sk_note').value.trim().slice(0, 400);
      setSkillData(sk.id, { note: txt });
      toast(th ? 'บันทึกโน้ตแล้ว' : 'Note saved');
    };
    runSkateAnim(app.querySelector('#sk_fig'), sk);
  }

  function openAddVideoSheet(sk) {
    const th = isTh();
    const m = sheetModal(`<b>➕ ${th ? 'เพิ่มคลิป YouTube สำหรับท่านี้' : 'Add YouTube Tutorial'}</b>
      <p class="sub" style="margin:6px 0 10px">${esc(L(sk.n))}</p>
      <label class="lbl-sm">${th ? 'ลิงก์ YouTube หรือ Video ID' : 'YouTube URL or Video ID'}</label>
      <input class="inp" id="skv_url" placeholder="https://youtu.be/... or 11-char ID">
      <label class="lbl-sm">${th ? 'ชื่อคลิป (ไม่บังคับ)' : 'Title (optional)'}</label>
      <input class="inp" id="skv_title" maxlength="80" placeholder="${th ? 'เช่น คลิปสอนวางเท้าละเอียด' : 'e.g. Clear foot placement guide'}">
      <div class="row" style="gap:8px;margin-top:6px">
        <button class="btn ghost" id="skv_cancel">${th ? 'ยกเลิก' : 'Cancel'}</button>
        <button class="btn" id="skv_save">${th ? 'เพิ่มคลิป' : 'Add clip'}</button>
      </div>`);
    m.querySelector('#skv_cancel').onclick = () => m.remove();
    m.querySelector('#skv_save').onclick = () => {
      const vid = extractYtId(m.querySelector('#skv_url').value);
      if (!vid) return toast(th ? 'ไม่พบ YouTube Video ID ที่ถูกต้อง' : 'Invalid YouTube link or ID');
      const rec = skillRec(sk.id);
      if (rec.vids.some(v => v.id === vid) || sk.vids.some(v => v[0] === vid)) {
        return toast(th ? 'มีคลิปนี้อยู่แล้ว' : 'This video is already in the list');
      }
      const title = m.querySelector('#skv_title').value.trim().slice(0, 80);
      setSkillData(sk.id, { vids: [...rec.vids, { id: vid, title }] });
      m.remove(); toast(th ? 'เพิ่มคลิปแล้ว' : 'Video added'); render();
    };
  }

  /* ---------- Casual Session Log sheet ---------- */
  function openLogSheet() {
    const th = isTh();
    const d = {
      board: STATE.board || 'standard',
      min: 30,
      lvl: 0,
      skills: new Set(focusSkills(2).map(s => s.id)),
      syncAct: true
    };
    const skillChips = SKILLS.filter(s => isUnlocked(s) || skillLvl(s.id) > 0);
    const m = sheetModal(`<div class="row"><b class="grow">🛹 ${th ? 'บันทึกการเล่นสเก็ตบอร์ด' : 'Log Skate Session'}</b>
        <button class="chip" id="skl_x" style="min-width:40px;min-height:40px">✕</button></div>
      <div class="lbl-sm" style="margin-top:8px">${th ? 'บอร์ดที่เล่น' : 'Board used'}</div>
      <div class="chips" style="margin-top:4px">${Object.entries(BOARDS).map(([k, b]) =>
        `<button class="chip ${d.board === k ? 'on' : ''}" data-sb="${k}" style="min-height:40px;display:inline-flex;align-items:center;gap:6px">${boardSVG(k, 22)}<span>${L([b.en, b.th])}</span></button>`).join('')}</div>

      <div class="lbl-sm" style="margin-top:12px">${th ? 'ระยะเวลาโดยประมาณ (นาที)' : 'Approx. duration (min)'}</div>
      <div class="chips" style="margin-top:4px">${[15, 30, 45, 60, 90].map(n =>
        `<button class="chip ${d.min === n ? 'on' : ''}" data-sm="${n}" style="min-height:40px">${n} ${th ? 'นาที' : 'm'}</button>`).join('')}</div>

      <div class="lbl-sm" style="margin-top:12px">${th ? 'ความเหนื่อย' : 'Intensity'}</div>
      <div class="seg" style="margin:6px 0">${Activity.LVL.map((x, i) =>
        `<button class="${d.lvl === i ? 'on' : ''}" data-sl="${i}">${x.ic} ${th ? x.th : x.en}</button>`).join('')}</div>

      <div class="lbl-sm" style="margin-top:10px">${th ? 'ท่าที่ลองฝึกวันนี้ (เลือกได้หลายท่า)' : 'Skills practiced (optional)'}</div>
      <div class="chips" style="margin-top:4px;max-height:130px;overflow:auto">${skillChips.map(sk =>
        `<button class="chip ${d.skills.has(sk.id) ? 'on' : ''}" data-ss="${sk.id}" style="min-height:36px">${esc(L(sk.n))}</button>`).join('')}</div>

      <input class="inp" id="skl_note" maxlength="200" style="margin-top:12px" placeholder="${th ? 'โน้ตสั้นๆ เช่น เล่นกับลูก ไถลื่นขึ้นเยอะ' : 'Quick note (e.g. rode with kid, felt smoother)'}">
      <label class="row" style="margin:4px 0 12px"><input type="checkbox" id="skl_sync" checked><small>${th ? 'นับเข้ากิจกรรมอื่น & แคลอรีวันนี้ (Activity / Habits)' : 'Count toward daily Activity, calories & Habits'}</small></label>
      <button class="btn" id="skl_save">${th ? 'บันทึก' : 'Save session'}</button>`);

    const refresh = () => {
      m.querySelectorAll('[data-sb]').forEach(b => b.classList.toggle('on', b.dataset.sb === d.board));
      m.querySelectorAll('[data-sm]').forEach(b => b.classList.toggle('on', +b.dataset.sm === d.min));
      m.querySelectorAll('[data-sl]').forEach(b => b.classList.toggle('on', +b.dataset.sl === d.lvl));
      m.querySelectorAll('[data-ss]').forEach(b => b.classList.toggle('on', d.skills.has(b.dataset.ss)));
    };
    m.querySelector('#skl_x').onclick = () => m.remove();
    m.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { d.board = b.dataset.sb; refresh(); });
    m.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { d.min = +b.dataset.sm; refresh(); });
    m.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { d.lvl = +b.dataset.sl; refresh(); });
    m.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => {
      const k = b.dataset.ss;
      if (d.skills.has(k)) d.skills.delete(k); else d.skills.add(k);
      refresh();
    });
    m.querySelector('#skl_save').onclick = () => {
      const note = m.querySelector('#skl_note').value.trim().slice(0, 200);
      const sync = m.querySelector('#skl_sync').checked;
      const now = Date.now();
      const bInfo = BOARDS[d.board];
      let actId = null;
      if (sync) {
        actId = Activity.addEntry({
          type: 'skate',
          min: d.min,
          lvl: d.lvl,
          name: L([bInfo.en, bInfo.th]),
          note,
          t: now
        });
      }
      STATE.board = d.board;
      STATE.sessions.push({
        id: newId(),
        t: now,
        min: d.min,
        board: d.board,
        lvl: d.lvl,
        skills: [...d.skills],
        note,
        actId
      });
      STATE.sessions = STATE.sessions.slice(-120);
      save(); m.remove();
      toast(th ? 'บันทึกการเล่นสเก็ตแล้ว 🛹' : 'Skate session logged 🛹');
      render();
    };
  }

  return {
    load, save, homeView, detailView, homeCardHTML, bindHome, openLogSheet,
    exportState, importState, clear,
    get state() { return STATE; }
  };
})();
