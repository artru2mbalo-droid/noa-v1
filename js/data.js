/**
 * Narong Online Academy V7.1 — Official Frameworks, Course Catalog & Question Banks
 */
window.NOA_DATA = (function () {
  const SUBJECT_CATEGORIES = [
    'Business & Management',
    'Logistics & Supply Chain',
    'Air Freight & Aviation Logistics',
    'AI & Digital Skills',
    'Marketing & Digital Marketing',
    'Finance & Accounting',
    'Law & Compliance',
    'Language & Communication',
    'Creative & Design',
    'Entrepreneurship',
    'Data & Analytics',
    'Productivity & Automation',
    'Other Professional Skills'
  ];

  const LEVEL_FRAMEWORKS = {
    Beginner: 'Explain from basics, use simple examples, avoid heavy jargon, define key terms, guide step by step.',
    Intermediate: 'Use frameworks, applied examples, basic analysis, and work-related cases.',
    Advanced: 'Use case analysis, decision logic, implementation steps, risks, limits, and trade-offs.',
    Executive: 'Focus on strategy, KPI, risk, business impact, decision-making, roadmap, and measurable outcomes.'
  };

  const SHEET_COLUMNS_18 = [
    'Certificate ID',
    'Completion Date',
    'Learner Full Name',
    'Email',
    'Course Title',
    'Subject Category',
    'Duration',
    'Test Question Count',
    'Score',
    'Percentage',
    'Result',
    'Instructor',
    'Academy',
    'Certificate Status',
    'Name Confirmed',
    'Certificate Image URL',
    'QR Verification URL',
    'Remark',
    'Phone'
  ];

  const PROHIBITED_CERT_WORDS = [
    'PREVIEW',
    'DRAFT',
    'SAMPLE',
    'PENDING CONFIRMATION',
    'To be confirmed',
    'Mockup preview only',
    'Official Signature Block',
    '[Learner Full Name]',
    '[Course Title]'
  ];

  const COURSES = [
    {
      courseCode: 'AFM6H',
      title: 'Air Freight Management Fundamentals',
      category: 'Air Freight & Aviation Logistics',
      level: 'Intermediate',
      duration: '6 Hours',
      goal: 'เข้าใจกระบวนการขนส่งสินค้าทางอากาศ เอกสารหลัก การคำนวณ Chargeable Weight และความเสี่ยงหน้างาน',
      objectives: [
        'อธิบายขั้นตอนการขนส่งสินค้าทางอากาศตั้งแต่ Shipper ถึง Consignee ได้ถูกต้อง',
        'คำนวณ Chargeable Weight ระหว่าง Actual Weight และ Volumetric Weight ได้',
        'แยกความแตกต่างระหว่าง MAWB และ HAWB รวมถึง Incoterms ที่พบบ่อยได้',
        'ประเมินความเสี่ยงด้านความปลอดภัย (DG / Lithium Battery) และเลือกแนวทางแก้ไขได้'
      ],
      modules: [
        {
          title: 'Module 1: ภาพรวม Air Freight และเอกสารหลัก',
          content: 'การขนส่งทางอากาศเหมาะกับสินค้ามูลค่าสูง เน่าเสียง่าย หรือเร่งด่วน ผู้เล่นหลักประกอบด้วย Shipper, Freight Forwarder, Airline/Carrier, Ground Handler และ Consignee เอกสารหัวใจสำคัญคือ Air Waybill (AWB) โดย <strong>MAWB (Master AWB)</strong> ออกโดยสายการบินให้ Forwarder ส่วน <strong>HAWB (House AWB)</strong> ออกโดย Forwarder ให้ลูกค้าแต่ละราย',
          example: 'กรณีศึกษา: สินค้าชิ้นส่วนอิเล็กทรอนิกส์ 3 เจ้าถูก Forwarder รวมส่งเที่ยวบินเดียวกัน จะมี MAWB 1 ฉบับ แต่มี HAWB 3 ฉบับ',
          activity: 'ลองแยกเอกสารในทีมของคุณ: หากลูกค้าต้องการใบรับสินค้าของบริษัทตัวเองโดยไม่เห็นต้นทุนสายการบิน ควรส่ง MAWB หรือ HAWB?'
        },
        {
          title: 'Module 2: การคำนวณ Chargeable Weight & Pricing',
          content: 'สายการบินคิดค่าระวางจาก <strong>Chargeable Weight</strong> ซึ่งคือค่าที่สูงกว่าระหว่าง <em>Gross (Actual) Weight</em> กับ <em>Volumetric (Dimensional) Weight</em> โดยสูตรมาตรฐาน IATA สำหรับขนส่งทางอากาศคือ <code>กว้าง × ยาว × สูง (ซม.) ÷ 6,000</code> (หรือในบางสัญญาใช้ 5,000)',
          example: 'กล่องหนัก 10 กก. ขนาด 50 × 40 × 60 ซม. = 120,000 ÷ 6,000 = <strong>20 กก. (Volumetric)</strong> ดังนั้น Chargeable Weight = <strong>20 กก.</strong>',
          activity: 'คำนวณเร็ว: กล่อง 8 กก. ขนาด 40 × 40 × 30 ซม. (÷ 6,000) จะถูกคิดค่าระวางที่กี่กิโลกรัม?'
        },
        {
          title: 'Module 3: Incoterms, Dangerous Goods & Risk Control',
          content: 'การเลือก Incoterms (เช่น <code>EXW</code>, <code>FCA</code>, <code>CIF</code>, <code>DDP</code>) กำหนดว่าใครรับผิดชอบค่าระวาง ความเสี่ยง และพิธีการศุลกากร สำหรับสินค้าทางอากาศควรระวังสินค้าอันตราย (DG) เช่น แบตเตอรี่ลิเธียม สารเคมี และของเหลวไวไฟ ซึ่งต้องมีเอกสาร SDS/MSDS และการติดฉลากตาม IATA DGR เสมอ',
          example: 'ความเสี่ยงหน้างาน: หากไม่แจ้งแบตเตอรี่ลิเธียมก่อนส่งเข้าคลัง (Undeclared DG) สินค้าจะถูกกัก ถูกปรับ และกระทบเวลาส่งมอบลูกค้าทันที',
          activity: 'ตรวจสอบรายการเช็กลิสต์ก่อนรับ Booking: มีการยืนยัน HS Code, ขนาดกล่อง, น้ำหนัก และสถานะ DG แล้วหรือยัง?'
        }
      ],
      summary: 'Air Freight ต้องบริหาร 3 แกนหลักให้แม่นยำ: เอกสาร (MAWB/HAWB), ต้นทุนน้ำหนัก (Chargeable Weight = max(Actual, Volumetric)) และความเสี่ยงด้านความปลอดภัย/ข้อกำหนด (DG & Incoterms)',
      outcomes: [
        'ออกใบเสนอราคาและตรวจความถูกต้องของน้ำหนักคิดเงินได้แม่นยำขึ้น',
        'ลดข้อผิดพลาดด้านเอกสาร AWB และการกักสินค้าอันตรายที่สนามบิน'
      ],
      questions: [
        { id: 'afm1', topic: 'เอกสาร AWB', q: 'เอกสารใดที่สายการบินออกให้ Freight Forwarder สำหรับการส่งสินค้าแบบรวม (Consolidation)?', options: ['MAWB (Master Air Waybill)', 'HAWB (House Air Waybill)', 'Packing List', 'Delivery Order'], answer: 0, exp: 'MAWB ออกโดยสายการบินให้ Forwarder ส่วน HAWB ออกโดย Forwarder ให้ลูกค้าแต่ละราย' },
        { id: 'afm2', topic: 'Chargeable Weight', q: 'สูตรมาตรฐาน IATA สำหรับคำนวณ Volumetric Weight ทางอากาศ (หน่วยเซนติเมตร) คือข้อใด?', options: ['(กว้าง×ยาว×สูง) ÷ 1,000', '(กว้าง×ยาว×สูง) ÷ 3,000', '(กว้าง×ยาว×สูง) ÷ 6,000', '(กว้าง×ยาว×สูง) ÷ 10,000'], answer: 2, exp: 'สูตรมาตรฐานทางอากาศของ IATA ใช้ตัวหาร 6,000 (cm³ ต่อ 1 kg)' },
        { id: 'afm3', topic: 'Chargeable Weight', q: 'กล่องหนัก 10 กก. ขนาด 50×40×60 ซม. ใช้ตัวหาร 6,000 ค่า Chargeable Weight คือกี่กิโลกรัม?', options: ['10 กก.', '15 กก.', '20 กก.', '24 กก.'], answer: 2, exp: 'Volumetric = 120,000 ÷ 6,000 = 20 กก. เทียบกับ Actual 10 กก. ค่าสูงสุดคือ 20 กก.' },
        { id: 'afm4', topic: 'Chargeable Weight', q: 'กล่องหนัก 18 กก. ขนาด 30×30×40 ซม. (÷ 6,000) ควรคิดค่าระวางที่กี่กิโลกรัม?', options: ['6 กก.', '12 กก.', '18 กก.', '24 กก.'], answer: 2, exp: 'Volumetric = 36,000 ÷ 6,000 = 6 กก. แต่ Actual หนัก 18 กก. จึงใช้ 18 กก.' },
        { id: 'afm5', topic: 'เอกสาร AWB', q: 'หากมี Shipper 3 รายส่งรวมกันในเที่ยวบินเดียว จะมี MAWB และ HAWB อย่างละกี่ฉบับ?', options: ['MAWB 3 / HAWB 1', 'MAWB 1 / HAWB 3', 'MAWB 3 / HAWB 3', 'MAWB 1 / HAWB 1'], answer: 1, exp: 'รวมส่งหนึ่งล็อตใช้ MAWB 1 ฉบับ และแยก HAWB ให้ลูกค้า 3 ราย' },
        { id: 'afm6', topic: 'ความเสี่ยง DG', q: 'การไม่แจ้งว่ามีแบตเตอรี่ลิเธียมในสินค้า (Undeclared DG) ก่อให้เกิดผลเสียหลักข้อใด?', options: ['ได้ส่วนลดค่าระวางเพิ่ม', 'สินค้าถูกกัก ถูกปรับ และเสี่ยงอันตรายต่อเที่ยวบิน', 'ลดขั้นตอนศุลกากรลง', 'ไม่ต้องใช้ HAWB'], answer: 1, exp: 'Undeclared DG ผิดกฎ IATA DGR ทำให้สินค้าถูกกัก ปรับ และเสี่ยงต่อความปลอดภัย' },
        { id: 'afm7', topic: 'Incoterms', q: 'Incoterms เป็นข้อตกลงที่ใช้กำหนดเรื่องใดเป็นหลัก?', options: ['รูปแบบกล่องกระดาษเท่านั้น', 'ความรับผิดชอบด้านค่าใช้จ่าย ความเสี่ยง และพิธีการระหว่างผู้ซื้อ-ผู้ขาย', 'ชื่อสายการบินบังคับ', 'อัตราภาษีมูลค่าเพิ่มในประเทศ'], answer: 1, exp: 'Incoterms กำหนดจุดส่งมอบ ภาระค่าใช้จ่าย และความเสี่ยงระหว่างผู้ซื้อและผู้ขาย' },
        { id: 'afm8', topic: 'ความเสี่ยง DG', q: 'เอกสารใดจำเป็นสำหรับตรวจสอบคุณสมบัติสินค้าเคมีหรือแบตเตอรี่ก่อนรับ Booking?', options: ['SDS / MSDS', 'นามบัตรผู้ขาย', 'ใบเสร็จค่าทางด่วน', 'โบรชัวร์สินค้า'], answer: 0, exp: 'Safety Data Sheet (SDS/MSDS) ใช้ประเมินประเภทความอันตรายและการบรรจุหีบห่อ' },
        { id: 'afm9', topic: 'ภาพรวม Air Freight', q: 'สินค้าประเภทใดเหมาะสมที่สุดสำหรับการขนส่งทางอากาศ?', options: ['ทรายก่อสร้างปริมาณมากราคาต่ำ', 'สินค้าเร่งด่วน มูลค่าสูง หรืออายุการเก็บรักษาสั้น', 'หินคลุกขนาดใหญ่', 'ไม้ซุงน้ำหนักมากไม่เร่งด่วน'], answer: 1, exp: 'Air Freight มีต้นทุนต่อหน่วยสูงกว่าเรือ จึงเหมาะกับสินค้ามูลค่าสูงหรือเร่งด่วน' },
        { id: 'afm10', topic: 'การตัดสินใจหน้างาน', q: 'หากกล่องสินค้ามีขนาดใหญ่มากแต่น้ำหนักเบา ทีมควรแนะนำลูกค้าอย่างไรเพื่อลดต้นทุนค่าระวาง?', options: ['เพิ่มน้ำหนักหินเข้าไปในกล่อง', 'ปรับขนาดบรรจุภัณฑ์ (Re-pack) เพื่อลด Volumetric Weight', 'ไม่ต้องระบุขนาดกล่องตอนจอง', 'แยกเป็นหลาย MAWB โดยไม่จำเป็น'], answer: 1, exp: 'การลดช่องว่างในกล่องช่วยลด Volumetric Weight และค่าระวางได้โดยตรง' },
        { id: 'afm11', topic: 'ภาพรวม Air Freight', q: 'หน่วยงานใดดูแลการรับฝากสินค้า จัดเรียง ULD และส่งขึ้นเครื่องที่สนามบิน?', options: ['Ground Handler / Cargo Terminal Operator', 'ธนาคารพาณิชย์', 'บริษัทประกันภัยรถยนต์', 'ฝ่ายประชาสัมพันธ์'], answer: 0, exp: 'Ground Handler ดูแลการปฏิบัติการคลังสินค้าและลานจอดที่สนามบิน' },
        { id: 'afm12', topic: 'เอกสาร AWB', q: 'หากลูกค้าไม่ต้องการให้ Consignee เห็นราคาต้นทุนสายการบิน ควรส่งเอกสารใดให้ลูกค้าใช้เป็นหลัก?', options: ['HAWB', 'ใบแจ้งหนี้สายการบิน', 'สำเนาต้นทุนทั้งหมด', 'สัญญาเช่าเครื่องบิน'], answer: 0, exp: 'HAWB แสดงข้อตกลงระหว่าง Forwarder กับลูกค้าโดยแยกจากต้นทุน MAWB' },
        { id: 'afm13', topic: 'Chargeable Weight', q: 'กล่องขนาด 60×50×40 ซม. ใช้ตัวหาร 6,000 มี Volumetric Weight กี่กิโลกรัม?', options: ['12 กก.', '16 กก.', '20 กก.', '25 กก.'], answer: 2, exp: '120,000 ÷ 6,000 = 20 กก.' },
        { id: 'afm14', topic: 'การตัดสินใจหน้างาน', q: 'เมื่อใดควรใช้เงื่อนไข FCA แทน EXW สำหรับการส่งออกทางอากาศ?', options: ['เมื่อต้องการให้ผู้ขายช่วยดูแลการส่งมอบและพิธีการส่งออกเบื้องต้น', 'เมื่อผู้ซื้ออยากเข้าไปขนเองในโรงงานผู้ขายทั้งหมด', 'เมื่อไม่มีสินค้าส่งจริง', 'เมื่อใช้ได้เฉพาะทางเรือ'], answer: 0, exp: 'FCA ช่วยลดความยุ่งยากด้านพิธีการส่งออกให้ผู้ซื้อเมื่อเทียบกับ EXW' },
        { id: 'afm15', topic: 'ความเสี่ยง DG', q: 'ข้อกำหนดสากลหลักสำหรับขนส่งสินค้าอันตรายทางอากาศคือข้อใด?', options: ['IATA DGR', 'ISO 9001 เท่านั้น', 'PDPA', 'GAAP'], answer: 0, exp: 'IATA Dangerous Goods Regulations (DGR) เป็นมาตรฐานสากลสำหรับ DG ทางอากาศ' },
        { id: 'afm16', topic: 'เอกสาร AWB', q: 'ข้อมูลใดควรตรวจสอบให้ตรงกันระหว่าง Commercial Invoice, Packing List และ AWB?', options: ['ชื่อสินค้า จำนวนหีบห่อ น้ำหนัก และชื่อผู้ส่ง/ผู้รับ', 'สีเสื้อพนักงานคลัง', 'ยี่ห้อรถบรรทุกเท่านั้น', 'เวลาพักเที่ยง'], answer: 0, exp: 'ความสอดคล้องของเอกสารช่วยลดปัญหาถูกกักตรวจที่ด่านศุลกากร' },
        { id: 'afm17', topic: 'การตัดสินใจหน้างาน', q: 'หากพบข้อมูล Booking ขัดแย้งระหว่างน้ำหนักจริงกับขนาดกล่อง ควรทำอย่างไรก่อนตัดรอบ (Cut-off)?', options: ['ปล่อยผ่านไปก่อนแล้วค่อยแก้หลังเครื่องขึ้น', 'ยืนยันขนาดและน้ำหนักที่ชั่งจริงกับคลัง/ลูกค้าทันที', 'เดาตัวเลขที่ใกล้เคียง', 'ยกเลิกเที่ยวบินทันทีโดยไม่แจ้ง'], answer: 1, exp: 'การตรวจสอบน้ำหนัก-ขนาดจริงก่อน Cut-off ป้องกันการ Offload และค่าปรับ' },
        { id: 'afm18', topic: 'Incoterms', q: 'DDP หมายถึงภาระหน้าที่ใดโดยสรุป?', options: ['ผู้ขายรับผิดชอบสูงสุดจนส่งถึงสถานที่ผู้ซื้อรวมภาษีนำเข้า', 'ผู้ซื้อรับผิดชอบตั้งแต่หน้าโรงงานผู้ขาย', 'ไม่มีการส่งสินค้า', 'ใช้ได้เฉพาะของสด'], answer: 0, exp: 'Delivered Duty Paid (DDP) ผู้ขายรับภาระค่าใช้จ่ายและความเสี่ยงมากที่สุด' },
        { id: 'afm19', topic: 'ภาพรวม Air Freight', q: 'เหตุใดสินค้าควบคุมอุณหภูมิ (Cold Chain) จึงต้องตรวจ Transit Time และจุดต่อเครื่องอย่างละเอียด?', options: ['เพื่อป้องกันสินค้าเสื่อมคุณภาพหากรอต่อเครื่องนานเกินไป', 'เพื่อให้กล่องหนักขึ้น', 'เพื่อไม่ต้องใช้ AWB', 'เพื่อหลีกเลี่ยงการติดป้ายสินค้า'], answer: 0, exp: 'จุดต่อเครื่องและความล่าช้ากระทบความสมบูรณ์ของสินค้ากลุ่ม Pharma และของสด' },
        { id: 'afm20', topic: 'การตัดสินใจหน้างาน', q: 'ก่อนยืนยันรับงานขนส่งทางอากาศ Cheklist ใดสำคัญที่สุด?', options: ['HS Code, ขนาด/น้ำหนักจริง, สถานะ DG และ Incoterms', 'โลโก้ร้านกาแฟใกล้คลัง', 'ยอดติดตามโซเชียล', 'สีปากกาที่ใช้เซ็น'], answer: 0, exp: 'ทั้ง 4 ข้อมูลเป็นฐานในการประเมินต้นทุน กฎหมาย และความปลอดภัย' }
      ]
    },
    {
      courseCode: 'AIL30H',
      title: 'AI for Logistics & Supply Chain',
      category: 'AI & Digital Skills',
      level: 'Intermediate',
      duration: '30 Hours',
      goal: 'ประยุกต์ใช้ AI เพื่อพยากรณ์ความต้องการ วางแผนเส้นทาง วิเคราะห์เอกสารโลจิสติกส์ และลดต้นทุนพร้อมคุมความเสี่ยงข้อมูล',
      objectives: [
        'ระบุ Use Case ของ AI ที่สร้าง ROI ได้จริงในงานคลังสินค้า ขนส่ง และบริการลูกค้า',
        'ออกแบบ Workflow ที่ให้มนุษย์ตรวจสอบ (Human-in-the-Loop) สำหรับงานสำคัญได้',
        'ประเมินความเสี่ยงด้านข้อมูลรั่วไหล (PDPA/NDA) และคุณภาพข้อมูล (Data Quality) ได้',
        'กำหนด KPI วัดผลก่อนและหลังนำ AI มาใช้งานในองค์กรได้'
      ],
      modules: [
        {
          title: 'Module 1: AI Use Cases ที่มีคุณค่าใน Supply Chain',
          content: 'AI ไม่ได้เหมาะกับทุกปัญหา งานที่คุ้มค่าที่สุดมีลักษณะข้อมูลเยอะและเกิดซ้ำ เช่น <strong>Demand Forecasting</strong>, <strong>Route Optimization</strong>, <strong>Document Extraction (Invoice/BL/AWB)</strong> และ <strong>Customer Support Copilot</strong>',
          example: 'กรณีศึกษา: บริษัทขนส่งใช้ AI ดึงข้อมูลจาก Commercial Invoice เพื่อลดเวลาคีย์ข้อมูลลง 60% โดยให้เจ้าหน้าที่ตรวจยืนยันตัวเลขสำคัญก่อนส่งศุลกากร',
          activity: 'เลือก 1 งานในทีมคุณที่ใช้เวลาซ้ำๆ เกิน 5 ชั่วโมง/สัปดาห์ แล้วระบุว่า AI ช่วยลดขั้นตอนใดได้บ้าง?'
        },
        {
          title: 'Module 2: Data Readiness & Prompt Design',
          content: 'หลักการสำคัญคือ <em>Garbage In, Garbage Out</em> ก่อนเริ่มโครงการ AI ต้องตรวจความครบถ้วน ความสม่ำเสมอ และสิทธิ์การใช้ข้อมูล การเขียน Prompt สำหรับงานปฏิบัติการควรระบุ <strong>Role + Context + Input + Output Format + Guardrail</strong>',
          example: 'แทนที่จะสั่งว่า "สรุปอีเมลลูกค้า" ให้สั่งว่า "สรุปเป็นตาราง: เลข Shipment, ปัญหาที่พบ, ความเร่งด่วน, และคำตอบร่างภาษาไทยสุภาพ โดยห้ามแต่งเลข Tracking ขึ้นเอง"',
          activity: 'ลองเพิ่มข้อห้าม (Guardrail) 1 ข้อเพื่อป้องกัน AI ตอบข้อมูลผิดพลาดในงานโลจิสติกส์ของคุณ'
        },
        {
          title: 'Module 3: Governance, Security & Human-in-the-Loop',
          content: 'ห้ามนำข้อมูลความลับทางการค้า (ราคาต้นทุน สัญญาลูกค้า หรือข้อมูลส่วนบุคคล PDPA) ใส่ในเครื่องมือ AI สาธารณะที่ไม่มีข้อตกลงความเป็นส่วนตัว สำหรับการตัดสินใจที่มีผลต่อเงินหรือกฎหมาย ต้องมี <strong>Human-in-the-Loop (HITL)</strong> เสมอ',
          example: 'AI สามารถร่างคำตอบแจ้งล่าช้าหรือสรุปเอกสารได้ แต่การอนุมัติเคลมค่าเสียหายและการยื่นใบขนศุลกากรต้องผ่านคนตรวจสอบและลงนาม',
          activity: 'ระบุ 1 จุดในทีมที่ควรให้คนเป็นผู้อนุมัติสุดท้าย (Approval Gate) ก่อนส่งออกให้ลูกค้า'
        }
      ],
      summary: 'ความสำเร็จของ AI ในโลจิสติกส์ขึ้นอยู่กับ 3 เสาหลัก: เลือก Use Case ที่คุ้มค่า, คุณภาพข้อมูลพร้อมใช้งาน และมี Governance + Human-in-the-Loop ป้องกันความเสี่ยง',
      outcomes: [
        'จัดทำ Roadmap ทดลองใช้ AI (Pilot) ที่มี KPI ชัดเจนได้',
        'ลดความเสี่ยงข้อมูลรั่วไหลและความผิดพลาดจากการพึ่งพา AI เกินควร'
      ],
      questions: [
        { id: 'ail1', topic: 'Use Cases', q: 'งานลักษณะใดเหมาะแก่การนำ AI มาช่วยมากที่สุดในระยะเริ่มต้น?', options: ['งานที่เกิดครั้งเดียวในรอบ 10 ปี', 'งานที่ทำซ้ำๆ มีข้อมูลจำนวนมากและวัดผลได้ชัด', 'งานที่ไม่มีข้อมูลบันทึกเลย', 'งานตัดสินใจเชิงนโยบายทั้งหมดโดยไม่ให้คนตรวจ'], answer: 1, exp: 'งานซ้ำที่มีข้อมูลชัดเจนให้ ROI เร็วและตรวจสอบผลได้ง่าย' },
        { id: 'ail2', topic: 'Governance', q: 'แนวคิด Human-in-the-Loop (HITL) หมายถึงอะไร?', options: ['ปลดพนักงานออกทั้งหมด', 'ให้มนุษย์ตรวจสอบและอนุมัติในจุดตัดสินใจสำคัญที่ AI ช่วยประมวลผล', 'ปิดระบบคอมพิวเตอร์ทุกวัน', 'ให้ AI ตรวจงาน AI อย่างเดียว'], answer: 1, exp: 'HITL ลดความเสี่ยงจากความผิดพลาด (Hallucination) ของ AI ในงานที่มีผลกระทบสูง' },
        { id: 'ail3', topic: 'Data Quality', q: 'หลักการ Garbage In, Garbage Out สอนเรื่องใด?', options: ['ยิ่งข้อมูลผิดมาก AI ยิ่งฉลาด', 'ถ้าข้อมูลตั้งต้นไม่สะอาด ผลลัพธ์จาก AI ก็จะไม่น่าเชื่อถือ', 'ไม่ต้องเก็บข้อมูลเก่า', 'AI แก้ปัญหาข้อมูลผิดได้เอง 100%'], answer: 1, exp: 'คุณภาพข้อมูลเป็นรากฐานสำคัญของผลลัพธ์ที่แม่นยำ' },
        { id: 'ail4', topic: 'Security', q: 'ข้อใดเป็นความเสี่ยงสำคัญเมื่อพนักงานนำข้อมูลลูกค้าไปใส่ใน AI สาธารณะ?', options: ['ข้อมูลอาจรั่วไหลหรือละเมิด PDPA/NDA', 'อินเทอร์เน็ตเร็วเกินไป', 'ขนาดจอเล็กลง', 'ประหยัดไฟเกินไป'], answer: 0, exp: 'ข้อมูลส่วนบุคคลและความลับบริษัทต้องไม่ถูกป้อนเข้าสู่ระบบสาธารณะโดยไม่ได้รับอนุญาต' },
        { id: 'ail5', topic: 'Prompt Design', q: 'การเขียน Prompt ที่ดีสำหรับงานธุรกิจควรกำหนดองค์ประกอบใดเพิ่มจากคำถามทั่วไป?', options: ['Role, Context, รูปแบบ Output และ Guardrail ข้อห้าม', 'เขียนให้สั้นที่สุดคำเดียว', 'ใช้คำศัพท์กำกวม', 'ไม่ต้องระบุบริบท'], answer: 0, exp: 'โครงสร้าง Prompt ชัดเจนช่วยให้ได้ผลลัพธ์ตรงงานและลดการเดาคำตอบ' },
        { id: 'ail6', topic: 'Use Cases', q: 'การใช้ AI อ่านข้อมูลจาก Invoice/AWB เพื่อลดเวลาคีย์ข้อมูลเรียกว่าอะไร?', options: ['Document Extraction / OCR + LLM', 'Route Balancing', 'Pallet Wrapping', 'Cross-Docking'], answer: 0, exp: 'Document Extraction ช่วยดึงฟิลด์สำคัญจากเอกสารอัตโนมัติ' },
        { id: 'ail7', topic: 'KPI', q: 'KPI ใดเหมาะสำหรับวัดผลโครงการ AI ช่วยคีย์เอกสาร?', options: ['จำนวนกาแฟที่ดื่ม', 'เวลาประมวลผลต่อใบ และอัตราความถูกต้องหลังตรวจ', 'สีของหน้าจอ', 'จำนวนไฟล์ที่ไม่เคยเปิด'], answer: 1, exp: 'ควรวัดทั้งประสิทธิภาพ (เวลา/ต้นทุน) และคุณภาพ (Accuracy/Error rate)' },
        { id: 'ail8', topic: 'Governance', q: 'ขั้นตอนใดในงานโลจิสติกส์ไม่ควรปล่อยให้ AI อนุมัติอัตโนมัติ 100%?', options: ['การสรุปหัวข้ออีเมลภายใน', 'การอนุมัติจ่ายค่าเคลมมูลค่าสูงหรือยื่นใบขนศุลกากร', 'การแปลศัพท์ทั่วไป', 'การจัดหมวดหมู่โน้ต'], answer: 1, exp: 'งานการเงินและกฎหมายต้องมีการตรวจอนุมัติจากผู้มีอำนาจ' },
        { id: 'ail9', topic: 'Use Cases', q: 'Demand Forecasting ด้วย AI ช่วยคลังสินค้าในด้านใด?', options: ['ลดปัญหาของขาด (Stockout) และของค้างสต็อก (Overstock)', 'เพิ่มขนาดอาคารอัตโนมัติ', 'ไม่ต้องนับสต็อกตลอดไป', 'ยกเลิกการขนส่ง'], answer: 0, exp: 'การพยากรณ์แม่นยำขึ้นช่วยให้วางแผนสต็อกสมดุลและลดต้นทุนจม' },
        { id: 'ail10', topic: 'Security', q: 'วิธีลดความเสี่ยงข้อมูลส่วนบุคคลก่อนส่งเข้า AI คือข้อใด?', options: ['ทำ Data Masking / ลบชื่อ-เบอร์โทรที่ระบุตัวตนออกก่อน', 'ส่งรหัสผ่านแนบไปด้วย', 'โพสต์ลงกลุ่มสาธารณะ', 'ไม่แจ้งฝ่าย IT'], answer: 0, exp: 'การปิดบังข้อมูลส่วนบุคคล (Anonymization/Masking) ช่วยปกป้อง PDPA' },
        { id: 'ail11', topic: 'Use Cases', q: 'Route Optimization ช่วยธุรกิจขนส่งอย่างไร?', options: ['ลดระยะทางวิ่งเปล่า ค่าน้ำมัน และเวลาจัดส่ง', 'เพิ่มจำนวนรถโดยไม่จำเป็น', 'ทำให้คนขับสับสน', 'ลดจำนวนลูกค้า'], answer: 0, exp: 'การคำนวณเส้นทางที่เหมาะสมลดต้นทุนเชื้อเพลิงและเพิ่ม On-time Delivery' },
        { id: 'ail12', topic: 'Prompt Design', q: 'เหตุใดต้องสั่ง Guardrail เช่น "ห้ามแต่งเลข Tracking ขึ้นเอง"?', options: ['ป้องกัน AI สร้างข้อมูลเท็จ (Hallucination)', 'ทำให้คำตอบยาวขึ้น', 'ทำให้ใช้ไม่ได้กับภาษาไทย', 'เพื่อให้ระบบช้าลง'], answer: 0, exp: 'Guardrail ช่วยจำกัดพฤติกรรม AI ให้ยึดเฉพาะข้อมูลจริงที่ให้มา' },
        { id: 'ail13', topic: 'Strategy', q: 'แนวทางการเริ่มโครงการ AI ในองค์กรที่เสี่ยงต่ำที่สุดคือข้อใด?', options: ['เปลี่ยนทั้งบริษัทในวันเดียว', 'เริ่ม Pilot เล็กๆ ที่มีข้อมูลพร้อมและวัดผลชัดเจนก่อนขยาย', 'ซื้อซอฟต์แวร์แพงที่สุดโดยไม่ศึกษางาน', 'ห้ามคนในทีมทดลอง'], answer: 1, exp: 'การทำ Pilot ช่วยพิสูจน์ ROI และปรับปรุงกระบวนการก่อนลงทุนใหญ่' },
        { id: 'ail14', topic: 'Data Quality', q: 'ตัวอย่างข้อมูลไม่สม่ำเสมอที่ทำให้ AI วิเคราะห์ผิดคือข้อใด?', options: ['รูปแบบวันที่ปนกันระหว่าง DD/MM กับ MM/DD โดยไม่ระบุ', 'ใช้มาตรฐาน ISO เดียวกันทั้งหมด', 'มีรหัส SKU ไม่ซ้ำกัน', 'อัปเดตฐานข้อมูลสม่ำเสมอ'], answer: 0, exp: 'รูปแบบวันที่ไม่ตรงกันทำให้การพยากรณ์และรายงานผิดพลาดได้ง่าย' },
        { id: 'ail15', topic: 'Governance', q: 'ใครควรเป็นเจ้าของกฎการใช้งาน AI (AI Policy) ในองค์กร?', options: ['ความร่วมมือระหว่างผู้บริหาร ฝ่าย IT/Security กฎหมาย และเจ้าของงาน', 'พนักงานใหม่คนเดียว', 'ลูกค้าภายนอก', 'ไม่มีใครต้องดูแล'], answer: 0, exp: 'AI Governance ต้องบูรณาการมุมธุรกิจ เทคนิค และกฎหมาย' },
        { id: 'ail16', topic: 'KPI', q: 'ข้อใดเป็นตัวชี้วัดคุณภาพการบริการลูกค้าที่ AI Copilot ช่วยได้?', options: ['First Response Time และคะแนนความพึงพอใจ (CSAT)', 'จำนวนหน้าเอกสารที่พิมพ์', 'ขนาดโลโก้', 'ความเร็วพัดลมคอม'], answer: 0, exp: 'AI Copilot ช่วยตอบคำถามเร็วขึ้นและสม่ำเสมอขึ้น' },
        { id: 'ail17', topic: 'Use Cases', q: 'AI สามารถตรวจจับความผิดปกติ (Anomaly Detection) ในงานขนส่งเพื่ออะไร?', options: ['แจ้งเตือนความล่าช้าหรือต้นทุนที่พุ่งผิดปกติก่อนลุกลาม', 'ลบรายงานทิ้ง', 'ปิดระบบ GPS', 'ซ่อนปัญหาจากผู้บริหาร'], answer: 0, exp: 'การตรวจจับความผิดปกติช่วยให้ทีมเข้าแทรกแซงแก้ไขได้ทันเวลา' },
        { id: 'ail18', topic: 'Data Quality', q: 'การมี Single Source of Truth หมายถึงอะไร?', options: ['มีฐานข้อมูลกลางชุดเดียวที่ทุกคนอ้างอิงตรงกัน', 'เก็บไฟล์แยกกัน 20 เวอร์ชันในไลน์', 'ใช้ความจำแทนการบันทึก', 'ห้ามแก้ไขข้อมูลผิด'], answer: 0, exp: 'ฐานข้อมูลกลางช่วยลดความขัดแย้งของข้อมูลข้ามแผนก' },
        { id: 'ail19', topic: 'Security', q: 'หาก AI ให้คำตอบที่ดูน่าเชื่อถือแต่ไม่มีแหล่งอ้างอิง ควรทำอย่างไร?', options: ['เชื่อทันทีและส่งให้ลูกค้า', 'ตรวจสอบกับข้อมูลต้นทางจริงก่อนนำไปใช้', 'ลบระบบข้อมูลจริงทิ้ง', 'แชร์ต่อทันที'], answer: 1, exp: 'ต้องตรวจสอบข้อเท็จจริงจากแหล่งข้อมูลจริง (Verify) เสมอ' },
        { id: 'ail20', topic: 'Strategy', q: 'ปัจจัยใดสำคัญที่สุดต่อการนำ AI ไปใช้สำเร็จระยะยาว?', options: ['ความเข้าใจกระบวนการทำงานจริงและการยอมรับของผู้ใช้งาน', 'การเลือกคำศัพท์เทคนิคที่ยากที่สุด', 'การไม่ฝึกอบรมทีม', 'การใช้สีเว็บไซต์สวยๆ'], answer: 0, exp: 'เทคโนโลยีต้องแก้ปัญหาจริงและมีทีมที่พร้อมใช้งานอย่างถูกต้อง' }
      ]
    },
    {
      courseCode: 'BIZ6H',
      title: 'Practical Business Management',
      category: 'Business & Management',
      level: 'Beginner',
      duration: '6 Hours',
      goal: 'เข้าใจหลักบริหารจัดการธุรกิจยุคใหม่ การตั้งเป้าหมาย KPI การวางแผนงาน และการตัดสินใจจากข้อมูลจริง',
      objectives: [
        'อธิบายกรอบงานการจัดการ P-O-L-C (Plan, Organize, Lead, Control) ได้',
        'กำหนดเป้าหมายที่วัดผลได้ด้วยหลัก SMART และเชื่อมโยงกับ KPI ได้',
        'จัดลำดับความสำคัญของงานด้วย Eisenhower Matrix ได้',
        'วิเคราะห์ทางเลือกก่อนตัดสินใจโดยพิจารณาทั้งผลประโยชน์และความเสี่ยงได้'
      ],
      modules: [
        {
          title: 'Module 1: หลักการบริหาร P-O-L-C',
          content: 'การบริหารงานที่มีประสิทธิภาพประกอบด้วย 4 ขั้นตอน: <strong>Planning</strong> (วางแผนเป้าหมาย), <strong>Organizing</strong> (จัดคนและทรัพยากร), <strong>Leading</strong> (สื่อสารและนำทีม), และ <strong>Controlling</strong> (ติดตาม KPI และปรับปรุง)',
          example: 'ทีมขายตั้งเป้าเพิ่มยอด 15% (Plan) แบ่งเขตดูแลลูกค้า (Organize) โค้ชทีมรายสัปดาห์ (Lead) และตรวจยอดเทียบเป้าทุกสิ้นเดือน (Control)',
          activity: 'ในงานปัจจุบันของคุณ ขั้นตอนใดใน P-O-L-C ที่ยังขาดหรือควรเสริมมากที่สุด?'
        },
        {
          title: 'Module 2: เป้าหมาย SMART & การจัดลำดับงาน',
          content: 'เป้าหมายที่ดีควรเป็น <strong>SMART</strong> (Specific, Measurable, Achievable, Relevant, Time-bound) และใช้ <strong>Eisenhower Matrix</strong> แยกงานตามความสำคัญและความเร่งด่วน เพื่อไม่ให้ทีมติดอยู่กับงานด่วนที่ไม่สร้างคุณค่าระยะยาว',
          example: 'เปลี่ยนจาก "อยากบริการดีขึ้น" เป็น "ลดเวลาตอบแชทลูกค้าจาก 45 นาที เหลือไม่เกิน 15 นาที ภายใน 60 วัน"',
          activity: 'ลองแปลงเป้าหมายกว้างๆ ของคุณ 1 ข้อให้กลายเป็นเป้าหมายแบบ SMART'
        },
        {
          title: 'Module 3: การตัดสินใจและบริหารความเสี่ยง',
          content: 'ผู้จัดการควรตัดสินใจจากข้อมูล (Data-driven) ไม่ใช่ความรู้สึกเพียงอย่างเดียว โดยเปรียบเทียบ <strong>Impact vs. Cost vs. Risk</strong> และเตรียมแผนสำรอง (Plan B) สำหรับความเสี่ยงที่มีผลกระทบสูง',
          example: 'ก่อนปรับขึ้นราคาสินค้า ควรวิเคราะห์ทั้งอัตรากำไรต่อหน่วย ความเสี่ยงเสียฐานลูกค้า และการสื่อสารคุณค่าใหม่',
          activity: 'หากมีปัญหาใหญ่เกิดขึ้นซ้ำในทีม คุณจะใช้ข้อมูลอะไรมาหาสาเหตุที่แท้จริง (Root Cause)?'
        }
      ],
      summary: 'การบริหารที่ดีเริ่มจากแผนที่วัดผลได้ จัดทรัพยากรชัดเจน นำทีมด้วยความโปร่งใส และใช้ KPI ควบคุมปรับปรุงอย่างต่อเนื่อง',
      outcomes: [
        'ตั้งเป้าหมายทีมและ KPI ที่ชัดเจนวัดผลได้จริง',
        'จัดลำดับความสำคัญและตัดสินใจอย่างเป็นระบบมากขึ้น'
      ],
      questions: [
        { id: 'biz1', topic: 'P-O-L-C', q: 'ตัวอักษร C ในกรอบ P-O-L-C หมายถึงขั้นตอนใด?', options: ['Controlling (ติดตามและควบคุมผล)', 'Copying', 'Canceling', 'Complaining'], answer: 0, exp: 'P-O-L-C = Planning, Organizing, Leading, Controlling' },
        { id: 'biz2', topic: 'SMART', q: 'เป้าหมายข้อใดเป็นแบบ SMART มากที่สุด?', options: ['อยากขายดีขึ้นมาก', 'เพิ่มยอดขาย 10% ภายในไตรมาสที่ 2', 'ทำงานให้หนักขึ้น', 'บริการลูกค้าให้ดี'], answer: 1, exp: 'ระบุตัวเลขชัดเจน (10%) และกรอบเวลา (ไตรมาสที่ 2)' },
        { id: 'biz3', topic: 'การจัดลำดับงาน', q: 'งานที่ "สำคัญแต่ไม่เร่งด่วน" ใน Eisenhower Matrix ควรจัดการอย่างไร?', options: ['วางแผนและจองเวลาทำอย่างจริงจัง', 'ทิ้งไปเลย', 'ปล่อยให้กลายเป็นงานไฟไหม้', 'โยนให้ทุกคนทำ'], answer: 0, exp: 'งานสำคัญแต่ไม่เร่งด่วนคือการวางแผนและพัฒนาที่สร้างคุณค่าระยะยาว' },
        { id: 'biz4', topic: 'การตัดสินใจ', q: 'ข้อใดสะท้อนการตัดสินใจแบบ Data-Driven?', options: ['ตัดสินใจจากข่าวลือ', 'เปรียบเทียบข้อมูลต้นทุน รายได้ และความเสี่ยงก่อนเลือกทางออก', 'เลือกตามความชอบส่วนตัวเท่านั้น', 'สุ่มเลือก'], answer: 1, exp: 'การตัดสินใจจากข้อมูลลดอคติและความผิดพลาด' },
        { id: 'biz5', topic: 'P-O-L-C', q: 'การจัดแบ่งหน้าที่และทรัพยากรให้เหมาะกับงานคือขั้นตอนใด?', options: ['Organizing', 'Controlling', 'Advertising', 'Discounting'], answer: 0, exp: 'Organizing คือการจัดโครงสร้าง หน้าที่ และทรัพยากร' },
        { id: 'biz6', topic: 'SMART', q: 'ตัวอักษร T ใน SMART หมายถึงอะไร?', options: ['Time-bound (มีกรอบเวลาชัดเจน)', 'Temporary', 'Technical', 'Talkative'], answer: 0, exp: 'Time-bound ช่วยกำหนดเดดไลน์และติดตามความคืบหน้าได้' },
        { id: 'biz7', topic: 'KPI', q: 'KPI ที่ดีควรมีลักษณะใด?', options: ['วัดผลได้จริงและเชื่อมโยงกับเป้าหมายหลัก', 'ไม่มีตัวเลขกำกับ', 'เปลี่ยนความหมายทุกวัน', 'ไม่สามารถเก็บข้อมูลได้'], answer: 0, exp: 'KPI ต้อง Measurable และสะท้อนผลลัพธ์ทางธุรกิจจริง' },
        { id: 'biz8', topic: 'ความเสี่ยง', q: 'เหตุใดผู้จัดการควรมีแผนสำรอง (Plan B) สำหรับงานสำคัญ?', options: ['เพื่อลดผลกระทบหากเกิดเหตุการณ์ไม่คาดคิด', 'เพื่อไม่ต้องวางแผนหลัก', 'เพื่อให้เอกสารหนาขึ้น', 'เพื่อชะลอการทำงาน'], answer: 0, exp: 'แผนสำรองช่วยให้ธุรกิจปรับตัวและดำเนินงานต่อได้เมื่อเกิดความเสี่ยง' },
        { id: 'biz9', topic: 'การนำทีม', q: 'วิธีใดช่วยสร้างความรับผิดชอบ (Accountability) ในทีมได้ดีที่สุด?', options: ['ระบุผู้รับผิดชอบ เป้าหมาย และกำหนดเวลาชัดเจน', 'สั่งแบบกว้างๆ ไม่บอกชื่อคนทำ', 'รอให้พลาดแล้วค่อยตำหนิ', 'เก็บข้อมูลไว้คนเดียว'], answer: 0, exp: 'ความชัดเจนเรื่อง Owner และ Deadline ลดช่องว่างในการทำงาน' },
        { id: 'biz10', topic: 'การตัดสินใจ', q: 'ก่อนแก้ปัญหาที่เกิดซ้ำในองค์กร ควรทำสิ่งใดเป็นอันดับแรก?', options: ['หาสาเหตุที่แท้จริง (Root Cause Analysis)', 'โทษพนักงานทันที', 'ซ่อนปัญหา', 'เพิ่มงบโดยไม่ตรวจสาเหตุ'], answer: 0, exp: 'การแก้ที่ Root Cause ป้องกันไม่ให้ปัญหาเดิมกลับมาเกิดซ้ำ' }
      ]
    }
  ];

  const CATEGORY_CODE_MAP = {
    'Business & Management': 'BIZ',
    'Logistics & Supply Chain': 'LOG',
    'Air Freight & Aviation Logistics': 'AFM',
    'AI & Digital Skills': 'AID',
    'Marketing & Digital Marketing': 'MKT',
    'Finance & Accounting': 'FIN',
    'Law & Compliance': 'LAW',
    'Language & Communication': 'ENG',
    'Creative & Design': 'DES',
    'Entrepreneurship': 'ENT',
    'Data & Analytics': 'DAT',
    'Productivity & Automation': 'PRO',
    'Other Professional Skills': 'GEN'
  };

  const CATEGORY_ACADEMIC_TITLES = {
    'Business & Management': 'Strategic Business Management and Governance',
    'Logistics & Supply Chain': 'Integrated Logistics and Supply Chain Management',
    'Air Freight & Aviation Logistics': 'Air Freight Operations and Aviation Logistics Management',
    'AI & Digital Skills': 'Applied Artificial Intelligence and Digital Transformation',
    'Marketing & Digital Marketing': 'Strategic Digital Marketing and Brand Management',
    'Finance & Accounting': 'Corporate Financial Management and Strategic Accounting',
    'Law & Compliance': 'Corporate Law, Governance, and Regulatory Compliance',
    'Language & Communication': 'Executive Business Communication and Language Proficiency',
    'Creative & Design': 'Strategic Design Thinking and Creative Innovation',
    'Entrepreneurship': 'Entrepreneurial Strategy and New Venture Development',
    'Data & Analytics': 'Enterprise Data Analytics and Decision Intelligence',
    'Productivity & Automation': 'Operational Productivity and Intelligent Workflow Automation',
    'Other Professional Skills': 'Advanced Professional Competencies and Applied Strategy'
  };

  // Ordered longest/most-specific phrases first for accurate academic English mapping
  const ACADEMIC_PHRASE_MAP = [
    ['ดิจิตอลการตลาดออนไลน์', 'Strategic Digital and Online Marketing'],
    ['ดิจิทัลการตลาดออนไลน์', 'Strategic Digital and Online Marketing'],
    ['การตลาดดิจิทัลออนไลน์', 'Strategic Digital and Online Marketing'],
    ['การตลาดออนไลน์', 'Strategic Online and Digital Marketing'],
    ['การตลาดดิจิทัล', 'Strategic Digital Marketing Management'],
    ['การขนส่งสินค้าทางอากาศ', 'Air Freight and Aviation Logistics Management'],
    ['การขนส่งทางอากาศ', 'Air Freight and Aviation Logistics Management'],
    ['การจัดการโลจิสติกส์และซัพพลายเชน', 'Logistics and Supply Chain Management'],
    ['การจัดการโลจิสติกส์', 'Strategic Logistics Management'],
    ['โลจิสติกส์', 'Logistics and Supply Chain Management'],
    ['ซัพพลายเชน', 'Supply Chain Strategy and Operations'],
    ['การจัดการคลังสินค้า', 'Warehouse and Inventory Operations Management'],
    ['คลังสินค้า', 'Warehouse Operations and Inventory Control'],
    ['พิธีการศุลกากร', 'Customs Clearance and International Trade Compliance'],
    ['ศุลกากร', 'International Trade and Customs Compliance'],
    ['ปัญญาประดิษฐ์สำหรับธุรกิจ', 'Applied Artificial Intelligence for Business Strategy'],
    ['ปัญญาประดิษฐ์', 'Applied Artificial Intelligence Strategy'],
    ['การวิเคราะห์ข้อมูล', 'Enterprise Data Analytics and Decision Science'],
    ['วิเคราะห์ข้อมูล', 'Data Analytics and Strategic Insights'],
    ['การบริหารธุรกิจ', 'Strategic Business Administration and Management'],
    ['บริหารธุรกิจ', 'Strategic Business Management'],
    ['การบริหารโครงการ', 'Strategic Project Management'],
    ['บริหารโครงการ', 'Project Management Principles and Execution'],
    ['ภาวะผู้นำและบริหารทีม', 'Executive Leadership and High-Performance Teams'],
    ['ภาวะผู้นำ', 'Executive Leadership and Organizational Strategy'],
    ['การบริหารทรัพยากรบุคคล', 'Strategic Human Resource Management'],
    ['ทรัพยากรบุคคล', 'Human Capital and Organizational Management'],
    ['การเงินและบัญชี', 'Corporate Finance and Strategic Accounting'],
    ['ความรู้ทางการเงิน', 'Financial Literacy and Capital Management'],
    ['การเงิน', 'Corporate Financial Management'],
    ['การบัญชี', 'Financial Accounting and Reporting Standards'],
    ['บัญชี', 'Strategic Accounting and Financial Control'],
    ['กฎหมายธุรกิจ', 'Corporate Law and Regulatory Compliance'],
    ['กฎหมาย', 'Legal Frameworks and Regulatory Compliance'],
    ['ภาษาอังกฤษเพื่อธุรกิจ', 'Business English and Executive Communication'],
    ['ภาษาอังกฤษ', 'Professional English Communication'],
    ['การสื่อสาร', 'Strategic Organizational Communication'],
    ['การขายและการเจรจาต่อรอง', 'Strategic Sales and Executive Negotiation'],
    ['การเจรจาต่อรอง', 'Executive Negotiation and Conflict Resolution'],
    ['การตลาด', 'Strategic Marketing Management'],
    ['บริการลูกค้า', 'Customer Experience and Service Excellence'],
    ['ผู้ประกอบการ', 'Entrepreneurship and Venture Strategy'],
    ['การออกแบบ', 'Design Thinking and Creative Strategy'],
    ['ระบบอัตโนมัติ', 'Intelligent Workflow Automation'],
    ['การจัดการความเสี่ยง', 'Enterprise Risk Management and Governance'],
    ['ความเสี่ยง', 'Risk Assessment and Strategic Mitigation']
  ];

  function toTitleCaseAcademic(str) {
    const minor = new Set(['and', 'of', 'in', 'for', 'to', 'the', 'a', 'an', 'on', 'with', 'at', 'by']);
    return String(str || '')
      .trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .map((w, i) => {
        if (!w) return '';
        if (/^[A-Z]{2,5}$/.test(w)) return w; // preserve acronyms like AI, KPI, ERP
        const lower = w.toLowerCase();
        if (i > 0 && minor.has(lower)) return lower;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      })
      .join(' ');
  }

  function hasThaiChars(text) {
    return /[\u0E00-\u0E7F]/.test(String(text || ''));
  }

  function toAcademicEnglishTitle(rawTitle, category) {
    const clean = String(rawTitle || '').trim();
    if (!clean) {
      return CATEGORY_ACADEMIC_TITLES[category] || 'Applied Professional Studies';
    }

    // Pure English/Latin title: polish to crisp Academic Title Case
    if (!hasThaiChars(clean)) {
      return toTitleCaseAcademic(clean);
    }

    // Match longest Thai phrase in dictionary
    const normalized = clean.replace(/\s+/g, '');
    for (const [thaiPhrase, englishTitle] of ACADEMIC_PHRASE_MAP) {
      if (normalized.includes(thaiPhrase.replace(/\s+/g, ''))) {
        return englishTitle;
      }
    }

    // Guaranteed academic English fallback (zero Thai characters on certificate)
    return CATEGORY_ACADEMIC_TITLES[category] || 'Advanced Professional Competencies and Applied Strategy';
  }

  async function translateToAcademicEnglishAsync(rawTitle, category, level) {
    const clean = String(rawTitle || '').trim();
    const fallback = toAcademicEnglishTitle(clean, category);
    if (!clean || !hasThaiChars(clean)) return fallback;

    if (!window.NOA_AI || !window.NOA_AI.hasConfiguredProvider()) return fallback;

    try {
      const prompt = [
        'Translate the following Thai course title into a single prestigious, high-level academic English course title suitable for an executive Certificate of Completion.',
        'Rules:',
        '- Output ONLY the English title in Title Case (3 to 8 words).',
        '- No Thai characters, no quotes, no periods, no explanations.',
        `Academic Level: ${level || 'Intermediate'}`,
        `Subject Category: ${category || 'Business & Management'}`,
        `Thai Course Title: ${clean}`
      ].join('\n');

      const rawReply = await window.NOA_AI.generateText(prompt);
      const text = String(rawReply || '')
        .replace(/["'`\r\n]/g, '')
        .trim();
      if (text && !hasThaiChars(text) && /^[A-Za-z0-9\s,&:\-–()]+$/.test(text)) {
        return toTitleCaseAcademic(text);
      }
    } catch (_) {}
    return fallback;
  }

  function generateCourseCode(subject, duration, category) {
    const latin = (subject || '').replace(/[^A-Za-z]/g, '').toUpperCase();
    const prefix = latin.length >= 3
      ? latin.slice(0, 4)
      : (CATEGORY_CODE_MAP[category] || 'NOA');
    const numMatch = String(duration || '6').match(/\d+/);
    const hrs = numMatch ? numMatch[0] : '6';
    return `${prefix}${hrs}H`;
  }

  function buildCustomCourse({ subject, category, level, duration, goal }) {
    const title = subject.trim();
    const certificateTitleEn = toAcademicEnglishTitle(title, category);
    const courseCode = generateCourseCode(title, duration, category);
    const levelDesc = LEVEL_FRAMEWORKS[level] || LEVEL_FRAMEWORKS.Intermediate;
    return {
      courseCode,
      title,
      certificateTitleEn,
      category: category || 'Other Professional Skills',
      level: level || 'Intermediate',
      duration: duration || '4 Hours',
      goal: goal || `เข้าใจและประยุกต์ใช้ความรู้เรื่อง ${title} ในงานจริง`,
      objectives: [
        `อธิบายแนวคิดและองค์ประกอบหลักของ ${title} ในระดับ ${level} ได้`,
        `นำกรอบแนวคิดไปประยุกต์ใช้กับกรณีศึกษาหรืองานจริงได้`,
        `ประเมินข้อจำกัด ความเสี่ยง และแนวทางตัดสินใจที่เหมาะสมได้`
      ],
      modules: [
        {
          title: `Module 1: หลักการพื้นฐานและภาพรวมของ ${title}`,
          content: `แนวทางการเรียนรู้ระดับ <strong>${level}</strong>: ${levelDesc}<br/>ในโมดูลนี้เราจะปูโครงสร้างหลัก นิยามสำคัญ และความเชื่อมโยงของ <strong>${title}</strong> กับเป้าหมาย: <em>${goal || 'การนำไปใช้จริงในงาน'}</em>`,
          example: `ตัวอย่างประยุกต์: การกำหนดขอบเขตงานและมาตรฐานก่อนลงมือปฏิบัติจริงด้าน ${title}`,
          activity: `จดสรุป 1 ปัญหาหน้างานของคุณที่อยากใช้ความรู้เรื่อง ${title} มาแก้ไข`
        },
        {
          title: `Module 2: กรอบการทำงานและการประยุกต์ใช้ ${title}`,
          content: `ขั้นตอนนี้เน้นการแปลงทฤษฎีเป็นการปฏิบัติ โดยแบ่งออกเป็น 3 ขั้นตอนหลัก: 1) เตรียมข้อมูลและทรัพยากร 2) ดำเนินงานตามขั้นตอนมาตรฐาน 3) ตรวจสอบผลลัพธ์และปรับปรุง`,
          example: `กรณีศึกษา: การจัดทำเช็กลิสต์และตัวชี้วัด (KPI) เพื่อควบคุมคุณภาพงาน ${title}`,
          activity: `ลองเขียนขั้นตอนปฏิบัติ 3 ขั้นแรกที่คุณสามารถนำไปเริ่มใช้ได้ภายในสัปดาห์นี้`
        },
        {
          title: `Module 3: ความเสี่ยง ข้อจำกัด และการตัดสินใจ`,
          content: `การทำงานจริงมักมีข้อจำกัดด้านเวลา งบประมาณ และข้อมูล ผู้เรียนควรประเมิน <strong>Trade-offs</strong> และจัดเตรียมแผนรองรับความเสี่ยงก่อนตัดสินใจ`,
          example: `การลดความเสี่ยง: มีจุดตรวจสอบ (Review Gate) และกำหนดผู้รับผิดชอบชัดเจน`,
          activity: `ระบุความเสี่ยงสำคัญที่สุด 1 ข้อในหัวข้อ ${title} และวิธีป้องกัน`
        }
      ],
      summary: `คอร์ส ${title} (${courseCode}) ครอบคลุมตั้งแต่ฐานแนวคิด กระบวนการประยุกต์ใช้ ไปจนถึงการคุมความเสี่ยงและการตัดสินใจระดับ ${level}`,
      outcomes: [
        `เข้าใจโครงสร้างหลักและคำศัพท์สำคัญของ ${title}`,
        `สามารถวางแผนประยุกต์ใช้และประเมินความเสี่ยงในงานจริงได้`
      ],
      questions: [
        { id: 'c1', topic: 'กรอบแนวคิด', q: `เป้าหมายหลักของการเรียนรู้เรื่อง "${title}" ในระดับ ${level} คือข้อใด?`, options: ['จำชื่อบทเรียนโดยไม่เข้าใจบริบท', 'เข้าใจหลักการและนำไปประยุกต์ใช้แก้ปัญหาได้จริง', 'ข้ามขั้นตอนตรวจสอบความเสี่ยง', 'หลีกเลี่ยงการวัดผลลัพธ์'], answer: 1, exp: 'หลักการของ Narong Online Academy มุ่งเน้นการเรียนรู้เชิงปฏิบัติ (Practical Learning)' },
        { id: 'c2', topic: 'การวางแผน', q: 'ขั้นตอนใดควรทำก่อนเริ่มลงมือปฏิบัติจริง?', options: ['กำหนดเป้าหมาย ขอบเขต และเตรียมข้อมูลให้พร้อม', 'เดาผลลัพธ์แล้วทำทันที', 'ไม่ต้องสื่อสารกับทีม', 'ข้ามการตั้งเกณฑ์ความสำเร็จ'], answer: 0, exp: 'การกำหนดเป้าหมายและขอบเขตชัดเจนช่วยลดข้อผิดพลาดในการดำเนินงาน' },
        { id: 'c3', topic: 'การประยุกต์ใช้', q: 'ตัวช่วยใดทำให้สามารถควบคุมคุณภาพงานได้สม่ำเสมอมากขึ้น?', options: ['ไม่มีเอกสารหรือมาตรฐานใดๆ', 'เช็กลิสต์และตัวชี้วัด (KPI) ที่ชัดเจน', 'การทำตามความเคยชินที่เปลี่ยนทุกวัน', 'การไม่ตรวจสอบงาน'], answer: 1, exp: 'เช็กลิสต์และ KPI ช่วยให้ติดตามและปรับปรุงผลลัพธ์ได้แม่นยำ' },
        { id: 'c4', topic: 'ความเสี่ยง', q: 'เมื่อต้องตัดสินใจภายใต้ข้อจำกัดด้านเวลาและงบประมาณ ควรพิจารณาอะไร?', options: ['Trade-offs ระหว่างผลลัพธ์ ต้นทุน และความเสี่ยง', 'ความเร็วเพียงอย่างเดียวโดยไม่สนความถูกต้อง', 'ความรู้สึกชั่วคราว', 'หลีกเลี่ยงการบันทึกเหตุผล'], answer: 0, exp: 'การวิเคราะห์ Trade-offs ช่วยให้ตัดสินใจได้อย่างสมดุลและอธิบายได้' },
        { id: 'c5', topic: 'การควบคุมคุณภาพ', q: 'Review Gate ในกระบวนการทำงานมีประโยชน์อย่างไร?', options: ['ช่วยดักจับข้อผิดพลาดก่อนส่งมอบงานจริง', 'ทำให้งานซ้ำซ้อนโดยไม่มีประโยชน์', 'ยกเลิกการติดตามผล', 'ซ่อนปัญหาจากผู้เกี่ยวข้อง'], answer: 0, exp: 'จุดตรวจสอบช่วยลดต้นทุนความเสียหายจากการแก้ไขงานภายหลัง' },
        { id: 'c6', topic: 'การติดตามผล', q: 'KPI ที่เหมาะสมควรมีลักษณะอย่างไร?', options: ['วัดผลได้จริงและเชื่อมโยงกับเป้าหมายการเรียนรู้/ธุรกิจ', 'ไม่มีกรอบเวลา', 'ไม่ชัดเจนและตีความได้หลายแบบ', 'ไม่สามารถเก็บข้อมูลได้'], answer: 0, exp: 'KPI ที่ดีต้องชัดเจนและวัดผลได้จริง' },
        { id: 'c7', topic: 'การตัดสินใจ', q: 'หากพบว่าผลลัพธ์จริงต่ำกว่าเป้าหมายที่วางไว้ ควรทำอย่างไร?', options: ['วิเคราะห์สาเหตุที่แท้จริง (Root Cause) และปรับปรุงแผน', 'หยุดทำงานทั้งหมดทันที', 'แก้ไขตัวเลขรายงานให้ดูดี', 'ปล่อยผ่านไป'], answer: 0, exp: 'การวิเคราะห์สาเหตุจริงนำไปสู่การแก้ไขที่ยั่งยืน' },
        { id: 'c8', topic: 'การสื่อสาร', q: 'สิ่งใดช่วยลดความสับสนเมื่อทำงานร่วมกันในทีม?', options: ['ระบุผู้รับผิดชอบและกำหนดเวลาชัดเจน', 'สั่งงานแบบคลุมเครือ', 'ไม่บันทึกข้อตกลง', 'แจ้งเฉพาะคนบางส่วน'], answer: 0, exp: 'ความชัดเจนเรื่องบทบาทและเวลาช่วยให้ทีมทำงานประสานกันได้' },
        { id: 'c9', topic: 'การพัฒนาต่อเนื่อง', q: 'หลังจบงานหรือโปรเจกต์ ควรทำสิ่งใดเพื่อยกระดับครั้งต่อไป?', options: ['สรุปบทเรียนที่ได้ (Lessons Learned) เพื่อปรับปรุงรอบถัดไป', 'ลืมรายละเอียดทั้งหมดทันที', 'หลีกเลี่ยงการรับฟัง Feedback', 'ไม่เก็บเอกสารอ้างอิง'], answer: 0, exp: 'การทบทวนบทเรียนทำให้องค์ความรู้ต่อยอดได้ต่อเนื่อง' },
        { id: 'c10', topic: 'จริยธรรมข้อมูล', q: 'ในการเก็บข้อมูลหรืออ้างอิงหลักฐานสำหรับการตัดสินใจ ควรยึดหลักใด?', options: ['ตรวจสอบข้อเท็จจริงและปกป้องข้อมูลส่วนตัวที่จำเป็น', 'สร้างข้อมูลสมมติแทนหลักฐานจริง', 'เปิดเผยข้อมูลลับทั้งหมด', 'ไม่ตรวจสอบแหล่งที่มา'], answer: 0, exp: 'ความถูกต้องของหลักฐานและการคุ้มครองข้อมูลเป็นหลักสำคัญของ V7.1' }
      ]
    };
  }

  return {
    SUBJECT_CATEGORIES,
    LEVEL_FRAMEWORKS,
    SHEET_COLUMNS_18,
    PROHIBITED_CERT_WORDS,
    COURSES,
    generateCourseCode,
    toAcademicEnglishTitle,
    translateToAcademicEnglishAsync,
    buildCustomCourse
  };
})();
