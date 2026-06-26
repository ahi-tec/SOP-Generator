import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Create departments (fixed IDs so templates can reference them)
  const departments = [
    { id: "dept-prd-001", name: "Sản xuất",  code: "PRD" },
    { id: "dept-qc-001",  name: "Chất lượng", code: "QC"  },
    { id: "dept-mtc-001", name: "Bảo trì",   code: "MTC" },
    { id: "dept-wh-001",  name: "Kho vận",   code: "WH"  },
    { id: "dept-hr-001",  name: "Nhân sự",   code: "HR"  },
    { id: "dept-fin-001", name: "Tài chính", code: "FIN" },
    { id: "dept-adm-001", name: "Hành chính", code: "ADM" },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { code: dept.code },
      update: { name: dept.name },
      create: dept,
    });
  }

  // Look up actual department IDs (may differ from fixed IDs on existing DBs)
  const deptRecords = await prisma.department.findMany({
    where: { code: { in: departments.map((d) => d.code) } },
    select: { id: true, code: true },
  });
  const deptIdByCode = Object.fromEntries(deptRecords.map((d) => [d.code, d.id]));

  console.log("✅ Departments created");

  // Tạo tài khoản admin mặc định
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "Admin@123";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { id: "user-admin-001" },
    update: { passwordHash: adminHash },
    create: {
      id: "user-admin-001",
      name: "Quản trị viên",
      email: "admin@company.com",
      passwordHash: adminHash,
      role: "ADMIN",
      canCreateDocuments: true,
    },
  });

  console.log("✅ Admin account created");
  console.log(`   admin@company.com / ${adminPassword}`);

  // Create SOP templates
  const templates = [
    {
      name: "Mẫu SOP Sản xuất",
      department: "Sản xuất",
      departmentId: deptIdByCode["PRD"],
      documentType: "SOP" as const,
      description: "Mẫu quy trình chuẩn cho hoạt động sản xuất, bao gồm kiểm soát quá trình, an toàn lao động và chất lượng sản phẩm.",
      requiredSections: ["Purpose", "Scope", "Responsibility", "Procedure", "Safety", "Risks", "Records", "Checklist"],
      writingStyle: "Ngắn gọn, dùng câu mệnh lệnh cho vận hành viên. Bao gồm điểm kiểm soát chất lượng.",
      defaultFrequency: "PER_SHIFT" as const,
      approvalFlow: { levels: 2, approvers: ["QC Manager", "Production Manager"] },
    },
    {
      name: "Mẫu SOP Kiểm tra Chất lượng",
      department: "Chất lượng",
      departmentId: deptIdByCode["QC"],
      documentType: "SOP" as const,
      description: "Mẫu quy trình kiểm tra chất lượng đầu vào, trong quá trình và đầu ra sản phẩm.",
      requiredSections: ["Purpose", "Scope", "Responsibility", "Sampling Method", "Inspection Criteria", "Procedure", "NC Handling", "Records"],
      writingStyle: "Kỹ thuật, rõ ràng. Bao gồm tiêu chuẩn chấp nhận, phương pháp đo lường.",
      defaultFrequency: "PER_BATCH" as const,
      approvalFlow: { levels: 2, approvers: ["QC Supervisor", "Quality Manager"] },
    },
    {
      name: "Mẫu Hướng dẫn Bảo trì",
      department: "Bảo trì",
      departmentId: deptIdByCode["MTC"],
      documentType: "WORK_INSTRUCTION" as const,
      description: "Mẫu hướng dẫn công việc bảo trì định kỳ và bảo trì sự cố cho thiết bị máy móc.",
      requiredSections: ["Purpose", "Scope", "Safety Precautions", "Tools Required", "Procedure", "Acceptance Criteria", "Records"],
      writingStyle: "Bước-từng-bước chi tiết, bao gồm cảnh báo an toàn, dụng cụ cần thiết.",
      defaultFrequency: "MONTHLY" as const,
      approvalFlow: { levels: 1, approvers: ["Maintenance Supervisor"] },
    },
    {
      name: "Mẫu Checklist Kho vận",
      department: "Kho vận",
      departmentId: deptIdByCode["WH"],
      documentType: "CHECKLIST" as const,
      description: "Mẫu checklist kiểm tra nhập/xuất kho, kiểm kê định kỳ và an toàn kho.",
      requiredSections: ["Purpose", "Scope", "Checklist Items", "Frequency", "Records"],
      writingStyle: "Dạng checklist đơn giản, ô tích/không tích, phù hợp cho vận hành viên.",
      defaultFrequency: "DAILY" as const,
      approvalFlow: { levels: 1, approvers: ["Warehouse Supervisor"] },
    },
    {
      name: "Mẫu SOP Hành chính",
      department: "Hành chính",
      departmentId: deptIdByCode["ADM"],
      documentType: "SOP" as const,
      description: "Mẫu quy trình chuẩn cho các hoạt động hành chính văn phòng.",
      requiredSections: ["Purpose", "Scope", "Responsibility", "Procedure", "Forms Required", "Records"],
      writingStyle: "Rõ ràng, đầy đủ, phù hợp cho tất cả cấp độ nhân viên.",
      defaultFrequency: "WEEKLY" as const,
      approvalFlow: { levels: 1, approvers: ["Admin Manager"] },
    },
    {
      name: "Mẫu SOP Nhân sự",
      department: "Nhân sự",
      departmentId: deptIdByCode["HR"],
      documentType: "SOP" as const,
      description: "Mẫu quy trình tuyển dụng, onboarding, đánh giá nhân viên và các thủ tục nhân sự.",
      requiredSections: ["Purpose", "Scope", "Responsibility", "Procedure", "Forms Required", "Records"],
      writingStyle: "Chuyên nghiệp, rõ ràng, phù hợp cho cán bộ nhân sự.",
      defaultFrequency: "MONTHLY" as const,
      approvalFlow: { levels: 1, approvers: ["HR Manager"] },
    },
  ];

  for (const tmpl of templates) {
    const existing = await prisma.sopTemplate.findFirst({
      where: { name: tmpl.name },
    });

    if (!existing) {
      await prisma.sopTemplate.create({ data: tmpl });
    } else {
      // Update department fields if they were wrong (e.g. migrating from English codes)
      await prisma.sopTemplate.update({
        where: { id: existing.id },
        data: { department: tmpl.department, departmentId: tmpl.departmentId },
      });
    }
  }

  console.log("✅ Templates created");

  // Create a sample SOP document
  const sampleContent = {
    title: "Quy trình Kiểm tra Chất lượng Đầu vào Nguyên liệu",
    documentCodeSuggestion: "QC-SOP-0001",
    documentType: "SOP",
    department: "Chất lượng",
    targetAudience: "ALL",
    languageMode: "BILINGUAL",
    purpose: {
      vi: "Đảm bảo nguyên liệu đầu vào đáp ứng tiêu chuẩn chất lượng trước khi đưa vào sản xuất.",
      en: "Ensure incoming materials meet quality standards before entering production.",
    },
    scope: {
      vi: "Áp dụng cho tất cả nguyên liệu đầu vào tại phòng ban Chất lượng.",
      en: "Applies to all incoming materials at the Quality department.",
    },
    responsibilities: [
      {
        role: "QC Inspector",
        responsibilityVi: "Thực hiện kiểm tra và ghi nhận kết quả",
        responsibilityEn: "Perform inspection and record results",
      },
    ],
    procedure: [
      {
        stepNo: 1,
        stepTitleVi: "Tiếp nhận mẫu",
        stepTitleEn: "Sample Reception",
        actionVi: "Nhận mẫu từ kho, ghi nhận số lô và ngày nhập",
        actionEn: "Receive sample from warehouse, record lot number and receipt date",
        owner: "QC Inspector",
        input: "Nguyên liệu đầu vào",
        output: "Mẫu đã lấy",
        controlPoint: "Số lượng mẫu đúng theo quy định",
        expectedResult: "Mẫu đã được ghi nhận đầy đủ",
      },
    ],
    risks: [
      {
        riskVi: "Nguyên liệu không đạt tiêu chuẩn được đưa vào sản xuất",
        riskEn: "Non-conforming materials entering production",
        impact: "High",
        controlVi: "Kiểm tra 100% lô hàng mới",
        controlEn: "100% inspection of new batches",
        escalation: "Báo cáo ngay cho QC Manager",
      },
    ],
    records: [
      {
        recordNameVi: "Phiếu kiểm tra đầu vào",
        recordNameEn: "Incoming Inspection Record",
        owner: "QC Inspector",
        retention: "3 năm",
        storageLocation: "Phòng QC",
      },
    ],
    checklist: [
      {
        no: 1,
        checkItemVi: "Kiểm tra nhãn mác và số lô",
        checkItemEn: "Check label and lot number",
        method: "Quan sát",
        acceptanceCriteria: "Nhãn mác đầy đủ, rõ ràng",
        frequency: "PER_BATCH",
        responsible: "QC Inspector",
        evidence: "Phiếu kiểm tra",
      },
    ],
    assumptions: [
      {
        vi: "Giả định nhà cung cấp đã có chứng nhận chất lượng.",
        en: "Assumed supplier has quality certification.",
      },
    ],
    missingInformation: [
      {
        vi: "[CẦN BỔ SUNG] Thông số kỹ thuật cụ thể của nguyên liệu.",
        en: "[REQUIRED] Specific material technical specifications.",
      },
    ],
    revisionHistory: [
      {
        version: "1.0",
        date: new Date().toISOString().split("T")[0],
        descriptionVi: "Bản nháp ban đầu",
        descriptionEn: "Initial draft",
        author: "Hệ thống AI",
      },
    ],
  };

  const sampleDoc = await prisma.sopDocument.upsert({
    where: { id: "sample-doc-001" },
    update: {},
    create: {
      id: "sample-doc-001",
      code: "QC-SOP-0001",
      title: "Quy trình Kiểm tra Chất lượng Đầu vào Nguyên liệu",
      department: "Chất lượng",
      documentType: "SOP",
      targetAudience: "ALL",
      languageMode: "BILINGUAL",
      status: "DRAFT",
      ownerId: "user-admin-001",
      departmentRefId: deptIdByCode["QC"],
    },
  });

  const sampleVersion = await prisma.sopVersion.upsert({
    where: { id: "sample-version-001" },
    update: {},
    create: {
      id: "sample-version-001",
      documentId: sampleDoc.id,
      versionNumber: "1.0",
      contentJson: sampleContent,
      createdById: "user-admin-001",
    },
  });

  await prisma.sopDocument.update({
    where: { id: sampleDoc.id },
    data: { currentVersionId: sampleVersion.id },
  });

  // Add sample checklist items
  await prisma.checklistItem.upsert({
    where: { id: "sample-checklist-001" },
    update: {},
    create: {
      id: "sample-checklist-001",
      documentId: sampleDoc.id,
      versionId: sampleVersion.id,
      no: 1,
      checkItemVi: "Kiểm tra nhãn mác và số lô",
      checkItemEn: "Check label and lot number",
      method: "Quan sát",
      acceptanceCriteria: "Nhãn mác đầy đủ, rõ ràng",
      frequency: "PER_BATCH",
      responsible: "QC Inspector",
      evidence: "Phiếu kiểm tra",
    },
  });

  console.log("✅ Sample document created");
  console.log("\n🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
