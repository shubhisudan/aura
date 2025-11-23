# 🔊 Aura — Your Context-Grounded AI Copilot for Enterprise Finance

Aura is an **autonomous voice-based financial operations assistant** built for enterprise-level finance teams.  
It enables CFOs, controllers, accountants and analysts to **interact with ERP and financial systems conversationally through voice**, while ensuring **security, compliance and real-time financial risk protection**.

Aura is not just a chatbot or a voice UI. It combines **conversational AI, retrieval-augmented generation (RAG), financial knowledge graphs, and autonomous anomaly safeguards** to transform finance from a reactive process into a **proactive, audit-ready, intelligence layer** for the enterprise.

---

##  The Problem
Finance teams spend a significant portion of their time manually:
- Reconciling siloed ERP and BI systems  
- Preparing compliance and audit reports  
- Managing global approval and transaction flows  

This leads to:
- Slow month-end close cycles  
- Duplicate and fraudulent payments  
- Compliance risk  
- Delayed decision-making  

---

##  The Solution — Aura
Aura allows finance users to **speak naturally to ERP systems** and receive **context-grounded, explainable insights**.

**Example**
> “Aura, show me Q3 IT spending variance for APAC and explain the top contributors.”

Aura responds with a breakdown, highlights root causes, and provides visual dashboards when needed.

Unlike traditional assistants, Aura can **intervene autonomously**:
- Detects duplicate invoices or abnormal transactions  
- Suspends risky payments instantly  
- Notifies responsible stakeholders  

---

##  Technology Stack
| Layer | Tools |
|------|-------|
| Frontend | React Web App + Native Browser STT |
| Voice Processing | Whisper On-Device ASR (local STT — raw audio never leaves device) |
| Backend | Node.js Microservices |
| Databases | Neo4j Knowledge Graph, Firestore (auth + settings) |
| AI Layer | Gemini 2.5 Flash API + Custom LLM (tuned on GAAP / IFRS / SEC) |
| Integrations | SAP • Oracle NetSuite • QuickBooks • Salesforce • Snowflake |
| Security | AES-256 • TLS 1.3 • RBAC • Biometric Voice Authentication |

---

##  System Architecture Overview
Aura operates on a **secure, multi-tier architecture**:

1. **On-Device Speech Layer**  
   Voice Activity Detection + Whisper STT keep raw audio on device.

2. **Encrypted Cloud Processing**  
   Only encrypted text is transmitted; sensitive numbers undergo differential privacy redaction.

3. **RAG + Knowledge Graph Reasoning**  
   Combines ERP records with contextual enterprise relationships.

4. **LLM Intent + Compliance Reasoning**  
   Generates answers with explainable metadata (data source lineage).

5. **Action & Synthesis Layer**  
   Executes reports, reconciliations and transactions when authorized.

6. **Immutable Audit Trail**  
   Logs every request, every response and every executed action.

---

##  Data Model & Storage
Aura **does not duplicate financial data**.  
ERP systems remain the **source of truth**.

| Storage | Contents |
|--------|----------|
| Firestore | User identity, roles, MFA, voiceprint authentication |
| Neo4j Knowledge Graph | Vendors ↔ Ledgers ↔ Projects ↔ Departments ↔ Regions |
| ERP Systems | Financial data, accessed via secure federated APIs |

This approach:
- Reduces data governance overhead  
- Preserves compliance  
- Supports real-time organizational context  

---

##  AI / ML / Automation Capabilities
- **Fine-tuned LLM** for accounting and finance terminology  
- **RAG grounding** eliminates hallucination by sourcing ERP truth  
- **Real-time anomaly detection** for invoices and vendor risk  
- **Autonomous Financial Guardrails** halt suspicious payments automatically  
- **Predictive forecasting** for cash-flow and variance management  

Aura accelerates operations while simultaneously **protecting the financial bottom line**.

---

##  Security & Compliance
Security is built into every layer:

- Biometric voice authentication  
- On-device STT for audio privacy  
- AES-256 + TLS 1.3 encryption  
- Role-based and context-based access control  
- Dual authorization for high-value payments  
- Immutable audit logs  

Designed to support compliance standards:
**SOX • GAAP • IFRS • GDPR • FINRA • RBI**

---

##  Scalability & Performance
- Horizontally scalable microservices  
- Hybrid deployment (Cloud / On-Prem / Sovereign Cloud)  
- Resilient to ERP downtime via **KG caching + async execution queue**  
- Speech runs locally → **low latency & low cloud compute cost**  
- Handles **50–200 concurrent finance users per organization**  

---

🎬 **Demo Video:** https://docs.google.com/videos/d/15ToQ12c7nhZC2Y7jOmsk-8AfWFt0XWZEQ3aqMvve57g/play  

---

## 👩‍💻 Contributors
- **Sanya Kapoor** — IGDTUW  
- **Shubhi Sudan** — IGDTUW  
- **Arshi Gupta** — IGDTUW  
- **Natasha Sethi** — IGDTUW  

---





Aura is not a chatbot —  
it is **a voice-driven operating system for autonomous financial operations**.
