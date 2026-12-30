/**
 * Every skill appears once, with the place it was used. Do not add one that has no place.
 * A place is a project's file name, or plain text for anything else.
 */
const KEL = 'Kanematsu placement';
const HELPED = 'Kanematsu placement (assisted)';
const USED = 'Kanematsu placement (worked with)';
const HOME = 'my home server';
const SITE = 'this site';

export const skills: { name: string; items: [skill: string, ...places: string[]][] }[] = [
  {
    name: 'Infrastructure and networking',
    items: [
      ['PC and endpoint deployment', KEL],
      ['Microsoft 365 and email setup', KEL],
      ['PC migration and upgrades', KEL],
      ['Cisco Catalyst switches', HELPED],
      ['VLAN configuration', HELPED],
      ['Allied Telesis switches', USED],
      ['Fortinet FortiGate and FortiAnalyzer', USED],
      ['Palo Alto firewall', USED],
      ['Windows Server', USED],
      ['RAID and Dell iDRAC', USED],
      ['Linux (Ubuntu)', HOME],
      ['BitLocker', 'bitlocker-check'],
      ['Cisco Packet Tracer', 'Cisco Networking Academy course'],
    ],
  },
  {
    name: 'Backend development',
    items: [
      ['Python', 'ocr-center', 'deeptraffic', 'eims'],
      ['FastAPI', 'ocr-center', 'eims'],
      ['REST API', 'ocr-center', 'eims'],
      ['PostgreSQL', 'ocr-center', 'eims'],
      ['Redis', 'eims'],
      ['Node.js', 'chat-hand'],
      ['MCP', 'chat-hand', 'ocr-center'],
      ['TypeScript and Next.js', 'eims'],
      ['Astro', SITE],
    ],
  },
  {
    name: 'Automation and delivery',
    items: [
      ['PowerShell', 'bitlocker-check'],
      ['Docker Compose', 'ocr-center', 'eims', HOME],
      ['Ansible', HOME],
      ['GitHub Actions', 'ocr-center', 'deeptraffic', SITE],
      ['pytest', 'ocr-center', 'deeptraffic', 'eims'],
      ['Playwright', 'deeptraffic', SITE],
      ['Prometheus and Grafana', 'eims'],
    ],
  },
  {
    name: 'AI and data systems',
    items: [
      ['PyTorch', 'deeptraffic'],
      ['XGBoost', 'deeptraffic'],
      ['scikit-learn and pandas', 'deeptraffic'],
      ['OCR with OpenThai and Tesseract', 'ocr-center'],
      ['Vector search with pgvector', 'eims'],
      ['ONNX Runtime Web', 'deeptraffic'],
      ['Windows AppContainer sandboxing for AI agents', 'chat-hand'],
    ],
  },
];
