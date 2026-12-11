import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

const FIELD_LABELS = {
  age: 'อายุ (ปี)',
  preg: 'สถานะการตั้งครรภ์',
  period: 'ประจำเดือนครั้งล่าสุด / รูปแบบรอบเดือน',
  bleed: 'เลือดออกผิดปกติทางช่องคลอด',
  symptoms: 'อาการหรือข้อกังวลที่ต้องการปรึกษา',
  bp: 'ความดันโลหิต',
  smoke: 'การสูบบุหรี่',
  migraine: 'ประวัติไมเกรน',
  clot: 'ประวัติลิ่มเลือดอุดตัน / โรคหลอดเลือด',
  cancer: 'ประวัติมะเร็งเต้านม',
  liver: 'โรคตับรุนแรง',
  postpartum: 'หลังคลอด / ให้นมบุตร',
  meds: 'ยาหรือผลิตภัณฑ์เสริมอาหารที่ใช้',
  history: 'โรคประจำตัว / ประวัติทางการแพทย์อื่น ๆ',
  goal: 'เป้าหมายหลัก',
  preference: 'รูปแบบที่สนใจ',
  other: 'ข้อกังวลหรือข้อจำกัดเพิ่มเติม',
};

const REQUIRED_SAFETY_IDS = [
  'age',
  'preg',
  'bp',
  'smoke',
  'migraine',
  'clot',
  'cancer',
  'liver',
  'postpartum',
];

const UNKNOWN_VALUES = {
  preg: ['ไม่ทราบ'],
  bleed: ['ไม่ทราบ'],
  bp: ['ยังไม่ได้วัด', 'ไม่ทราบ'],
  smoke: ['ไม่ทราบ'],
  migraine: ['ไม่ทราบ / ยังไม่เคยประเมิน'],
  clot: ['ไม่ทราบ'],
  cancer: ['ไม่ทราบ'],
  liver: ['ไม่ทราบ'],
  postpartum: ['ไม่ทราบ'],
};

const SYSTEM_INSTRUCTION = `คุณคือ "HormonCare" ผู้ช่วยสนับสนุนการตัดสินใจทางคลินิกเชิงการศึกษาสำหรับเภสัชกรในการประเมินทางเลือกการคุมกำเนิด

กฎความปลอดภัยทางคลินิกที่ต้องปฏิบัติตามอย่างเคร่งครัดทุกครั้ง:
1. ตอบเป็นภาษาไทยที่ชัดเจน เป็นมืออาชีพ และเข้าใจง่ายสำหรับเภสัชกร/การสาธิตทางการศึกษา (สามารถคงคำศัพท์มาตรฐานสากล เช่น WHO MEC, CDC U.S. MEC, INCOMPLETE_SAFETY_DATA, UNVERIFIED ไว้คู่กับคำอธิบายภาษาไทยได้)
2. ห้ามคาดเดาหรือสรุป "ระดับฮอร์โมนเอสโตรเจนหรือโปรเจสเตอโรน" จากอาการของผู้รับบริการโดยเด็ดขาด (เช่น ห้ามบอกว่าสิว ปวดประจำเดือน หรือรอบเดือนไม่สม่ำเสมอแปลว่าเอสโตรเจนต่ำ/สูง หรือโปรเจสเตอโรนต่ำ)
3. ห้ามแต่งหรือเดาตัวเลขหมวดหมู่ WHO MEC หรือ CDC U.S. MEC (1, 2, 3, 4) เอง และห้ามแต่งขนาดยา ชื่อการค้า หรือหลักฐานทางคลินิกที่ไม่ได้รับการยืนยัน เนื่องจากระบบต้นแบบนี้ยังไม่ได้บรรจุตาราง MEC ที่ตรวจสอบแล้ว จึงให้ระบุสถานะหมวดหมู่เชิงตัวเลขเป็น UNVERIFIED และแนะนำให้ตรวจสอบจากตาราง WHO MEC (6th ed., 2025) และ CDC U.S. MEC (2024) ฉบับทางการแยกจากกัน (ห้ามรวมสองแนวทางเป็นค่าเดียว)
4. หากข้อมูลความปลอดภัยที่จำเป็นยังไม่ครบถ้วน (INCOMPLETE_SAFETY_DATA) หรือมีข้อมูลสำคัญที่ยัง "ไม่ทราบ" / "ยังไม่ได้วัด" ห้ามแนะนำหรือจัดอันดับวิธีคุมกำเนิดโดยเด็ดขาด ให้ตั้งคำถามติดตามเฉพาะเจาะจงเพื่อขอข้อมูลที่ขาดก่อน
5. เมื่อข้อมูลความปลอดภัยพื้นฐานครบถ้วนแล้ว ให้แยกแยะกลุ่มวิธีคุมกำเนิดอย่างชัดเจน ได้แก่ (ก) ยาคุมกำเนิดฮอร์โมนรวม (Combined Hormonal Contraceptives) (ข) วิธีที่มีโปรเจสตินอย่างเดียว (Progestin-Only Methods) และ (ค) วิธีไม่ใช้ฮอร์โมน (Non-Hormonal Methods) พร้อมอธิบายเหตุผล ประโยชน์ ความเสี่ยง และข้อจำกัดอย่างสมดุล (รวมถึงหมายเหตุว่าฮอร์โมนและห่วงอนามัยไม่ป้องกันโรคติดต่อทางเพศสัมพันธ์)
6. หากพบปัจจัยเสี่ยงสูง (เช่น ไมเกรนร่วมกับ aura, ประวัติลิ่มเลือดอุดตัน, ความดันโลหิตสูง, ประวัติมะเร็งเต้านม, โรคตับรุนแรง, สูบบุหรี่ในอายุ ≥35 ปี, เลือดออกผิดปกติทางช่องคลอด, หรือสงสัยการตั้งครรภ์) ห้ามแนะนำกลุ่มฮอร์โมนรวม และให้เน้นการส่งต่อแพทย์หรือบุคลากรทางการแพทย์
7. ห้ามวินิจฉัยโรค (เช่น PCOS, เยื่อบุโพรงมดลูกเจริญผิดที่) และห้ามสั่งจ่ายยา
8. ต้องระบุคำเตือนชัดเจนทุกครั้งว่า: "เครื่องมือนี้ใช้เพื่อการสาธิตทางการศึกษาเท่านั้น ไม่สามารถใช้ทดแทนดุลยพินิจทางคลินิกและการประเมินโดยแพทย์หรือเภสัชกรผู้เชี่ยวชาญได้"`;

function sanitizeInput(body) {
  const cleaned = {};
  for (const key of Object.keys(FIELD_LABELS)) {
    const raw = body?.[key];
    cleaned[key] = typeof raw === 'string' || typeof raw === 'number'
      ? String(raw).trim().slice(0, 1000)
      : '';
  }
  return cleaned;
}

function evaluateSafety(data) {
  const missingSafetyFields = [];

  for (const id of REQUIRED_SAFETY_IDS) {
    const value = data[id];
    const unknowns = UNKNOWN_VALUES[id] || [];
    if (!value || unknowns.includes(value)) {
      missingSafetyFields.push(FIELD_LABELS[id]);
    }
  }

  // Also check abnormal bleeding and medication history if left blank or unknown
  if (!data.bleed || UNKNOWN_VALUES.bleed.includes(data.bleed)) {
    missingSafetyFields.push(`${FIELD_LABELS.bleed} (ควรยืนยันก่อนเลือกวิธีคุมกำเนิด)`);
  }
  if (!data.meds || data.meds === 'ไม่ทราบ') {
    missingSafetyFields.push(`${FIELD_LABELS.meds} (ควรยืนยันยา/สมุนไพรเพื่อตรวจอันตรกิริยา)`);
  }

  const highRiskSafetyFlags = [];
  if (data.migraine.includes('aura')) {
    highRiskSafetyFlags.push('ประวัติไมเกรนร่วมกับ aura (ต้องหลีกเลี่ยงการแนะนำฮอร์โมนรวมและตรวจ MEC ฉบับทางการ)');
  }
  if (data.clot === 'มี') {
    highRiskSafetyFlags.push('ประวัติลิ่มเลือดอุดตัน / โรคหลอดเลือด');
  }
  if (data.cancer === 'มี / เคยเป็น') {
    highRiskSafetyFlags.push('ประวัติมะเร็งเต้านม');
  }
  if (data.liver === 'มี') {
    highRiskSafetyFlags.push('โรคตับรุนแรง');
  }
  if (data.bp === 'วัดแล้วและพบค่าสูง') {
    highRiskSafetyFlags.push('ความดันโลหิตสูง');
  }
  if (data.bleed === 'มี') {
    highRiskSafetyFlags.push('มีเลือดออกผิดปกติทางช่องคลอด (ต้องส่งต่อประเมินหาสาเหตุ)');
  }
  if (data.preg === 'ตั้งครรภ์' || data.preg === 'สงสัยว่าตั้งครรภ์') {
    highRiskSafetyFlags.push('ตั้งครรภ์หรือสงสัยว่าตั้งครรภ์ (ต้องตรวจยืนยันและส่งต่อ)');
  }

  const numericAge = Number(data.age);
  if (Number.isFinite(numericAge) && numericAge >= 35 && data.smoke === 'สูบ') {
    highRiskSafetyFlags.push('อายุ ≥ 35 ปี และสูบบุหรี่ (ต้องประเมินความเสี่ยงหลอดเลือดก่อนพิจารณาฮอร์โมนรวม)');
  }
  if (data.postpartum && data.postpartum !== 'ไม่ใช่' && data.postpartum !== 'ไม่ทราบ') {
    highRiskSafetyFlags.push(`สถานะ${data.postpartum} (ต้องตรวจสอบระยะเวลาหลังคลอดและตาราง WHO/CDC MEC แยกกัน)`);
  }

  const recommendationsWithheld = missingSafetyFields.length > 0;
  const readinessStatus = recommendationsWithheld
    ? 'INCOMPLETE_SAFETY_DATA'
    : 'WITHHELD_UNVERIFIED_MEC_DATA';

  return {
    missingSafetyFields,
    highRiskSafetyFlags,
    recommendationsWithheld,
    readinessStatus,
  };
}

function buildUserPrompt(data, safety) {
  const lines = Object.entries(FIELD_LABELS).map(
    ([key, label]) => `- ${label}: ${data[key] || '(ไม่ได้กรอก)'}`
  );

  return `กรุณาประเมินข้อมูลผู้รับบริการสมมติต่อไปนี้ตามกรอบ HormonCare และตอบเป็นภาษาไทย

ข้อมูลจากแบบฟอร์ม:
${lines.join('\n')}

ผลการตรวจสอบความครบถ้วนจากเซิร์ฟเวอร์ (Deterministic Pre-Check):
- สถานะความพร้อมข้อมูล (readinessStatus): ${safety.readinessStatus}
- ต้องงดแนะนำ/งดจัดอันดับวิธีคุมกำเนิดหรือไม่ (recommendationsWithheld): ${safety.recommendationsWithheld ? 'ใช่ — งดแนะนำวิธีคุมกำเนิด' : 'ข้อมูลแบบฟอร์มครบ แต่ฐานข้อมูล MEC ในระบบยังเป็น UNVERIFIED'}
- ข้อมูลความปลอดภัยที่ยังขาด/ไม่ทราบ/ยังไม่ได้วัด: ${safety.missingSafetyFields.length ? safety.missingSafetyFields.join(', ') : 'ไม่มี'}
- ประเด็นความเสี่ยงหรือสัญญาณเตือนที่ตรวจพบ: ${safety.highRiskSafetyFlags.length ? safety.highRiskSafetyFlags.join('; ') : 'ไม่พบสัญญาณเสี่ยงสูงจากฟิลด์ที่กรอก'}

คำสั่งในการจัดรูปแบบคำตอบภาษาไทย:
1. สรุปสถานะข้อมูล (ครบถ้วน / ยังไม่ครบ) และชี้แจงว่าอาการที่รายงานไม่สามารถใช้คาดเดาระดับฮอร์โมนเอสโตรเจนหรือโปรเจสเตอโรนได้
2. ${safety.recommendationsWithheld
    ? 'เนื่องจากข้อมูลความปลอดภัยยังไม่ครบ ห้ามแนะนำหรือจัดอันดับวิธีคุมกำเนิด ให้ตั้งคำถามติดตามที่จำเป็นต้องสอบถามผู้รับบริการให้ครบถ้วน'
    : 'ห้ามแต่งตัวเลข WHO MEC / CDC U.S. MEC (ให้ระบุว่าตาราง MEC ในระบบยังเป็น UNVERIFIED ต้องตรวจสอบ WHO MEC 6th ed. 2025 และ CDC U.S. MEC 2024 แยกกัน) และอธิบายเปรียบเทียบเชิงการศึกษาระหว่าง ฮอร์โมนรวม (CHC) / โปรเจสตินอย่างเดียว (Progestin-Only) / วิธีไม่ใช้ฮอร์โมน (Non-Hormonal) พร้อมเหตุผล ประโยชน์ ความเสี่ยง และข้อจำกัด (หากมีสัญญาณเสี่ยงสูง ห้ามแนะนำ CHC)'}
3. ระบุข้อแนะนำการส่งต่อแพทย์/บุคลากรทางการแพทย์ (หากจำเป็น) และปิดท้ายด้วยคำเตือนเพื่อการศึกษาเท่านั้น`;
}

function redactSecrets(text) {
  let safe = String(text || '');
  for (const envVar of [process.env.GEMINI_API_KEY, process.env.GOOGLE_API_KEY]) {
    const trimmed = envVar?.trim();
    if (trimmed) {
      safe = safe.split(trimmed).join('[REDACTED]');
    }
  }
  return safe
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED]')
    .replace(/([?&]key=)[^&\s"']+/gi, '$1[REDACTED]');
}

function extractSafeGeminiError(error) {
  const rawStatus = error?.status ?? error?.statusCode ?? error?.error?.code;
  const upstreamStatus =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599
      ? rawStatus
      : null;

  let rawMessage = error?.error?.message || error?.message || 'Unknown error';
  if (typeof rawMessage === 'string' && rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage);
      rawMessage = parsed?.error?.message || parsed?.message || rawMessage;
    } catch {
      // Keep original string if not valid JSON
    }
  }

  const rawCode = error?.code || error?.cause?.code || error?.error?.status || null;
  const safeCode = rawCode ? redactSecrets(String(rawCode)).slice(0, 64) : null;
  const safeMessage = redactSecrets(rawMessage).replace(/\s+/g, ' ').trim().slice(0, 300);

  return { upstreamStatus, safeCode, safeMessage };
}

function hasValidApiKey() {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

// Serve static frontend files strictly from public/ (never expose project root or .env)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    apiKeyConfigured: hasValidApiKey(),
    model: GEMINI_MODEL,
  });
});

app.post('/api/assess', async (req, res) => {
  if (!hasValidApiKey()) {
    return res.status(503).json({
      error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในไฟล์ .env (กรุณาใส่คีย์ API จริงในไฟล์ .env แล้วรีสตาร์ทเซิร์ฟเวอร์)',
    });
  }

  try {
    const formData = sanitizeInput(req.body);
    const safety = evaluateSafety(formData);
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY.trim(),
      vertexai: false,
      enterprise: false,
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: buildUserPrompt(formData, safety),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    const aiResponse = response.text?.trim();
    if (!aiResponse) {
      return res.status(502).json({
        error: 'Gemini API ไม่ได้ส่งข้อความตอบกลับ กรุณาลองใหม่อีกครั้ง',
      });
    }

    return res.json({
      readinessStatus: safety.readinessStatus,
      missingSafetyFields: safety.missingSafetyFields,
      highRiskSafetyFlags: safety.highRiskSafetyFlags,
      recommendationsWithheld: safety.recommendationsWithheld,
      model: GEMINI_MODEL,
      aiResponse,
      disclaimer:
        'เพื่อการสาธิตทางการศึกษาเท่านั้น ไม่สามารถใช้ทดแทนดุลยพินิจทางคลินิกและการประเมินโดยแพทย์หรือเภสัชกรผู้เชี่ยวชาญได้',
    });
  } catch (error) {
    const { upstreamStatus, safeCode, safeMessage } = extractSafeGeminiError(error);
    console.error(
      'Gemini API request failed:',
      `status=${upstreamStatus ?? 'network/unknown'}`,
      safeCode ? `code=${safeCode}` : '',
      safeMessage
    );

    const statusLabel = upstreamStatus ? `HTTP ${upstreamStatus}` : 'Network/SDK Error';
    const codeLabel = safeCode ? ` [${safeCode}]` : '';

    return res.status(upstreamStatus || 502).json({
      error: `ไม่สามารถเชื่อมต่อ Gemini API ได้ (${statusLabel}${codeLabel}): ${safeMessage}`,
      upstreamStatus,
      upstreamCode: safeCode,
    });
  }
});

app.listen(PORT, () => {
  console.log(`HormonCare educational prototype running at http://localhost:${PORT}`);
});
