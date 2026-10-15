/**
 * fix_missing_tables.js
 * ---------------------------------------------------------------
 * Safe script: creates ONLY the missing tables (no DROP),
 * then re-runs all seed data using ON DUPLICATE KEY UPDATE.
 * Run with: node fix_missing_tables.js
 * ---------------------------------------------------------------
 */
const mysql = require("mysql2/promise");
const fs = require("fs");
const crypto = require("crypto");

// Load .env
if (fs.existsSync("./.env")) {
  const content = fs.readFileSync("./.env", "utf8");
  content.split("\n").forEach((line) => {
    const parts = line.split("=");
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join("=").trim();
      if (key && !key.startsWith("#")) process.env[key] = val;
    }
  });
}

const SCRYPT_KEYLEN = 64;
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "edubari_website",
    multipleStatements: false,
  });

  console.log("✅ Connected to MySQL:", process.env.DB_HOST);

  // ── 1. CREATE MISSING TABLES (IF NOT EXISTS) ──────────────────────────────

  const createStatements = [
    // blog_posts — extended with category, read_time, tags, author fields
    `CREATE TABLE IF NOT EXISTS \`blog_posts\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`title\` VARCHAR(255) NOT NULL,
      \`slug\` VARCHAR(255) NOT NULL UNIQUE,
      \`content\` LONGTEXT NOT NULL,
      \`excerpt\` TEXT DEFAULT NULL,
      \`cover_image\` TEXT DEFAULT NULL,
      \`category\` VARCHAR(100) DEFAULT NULL,
      \`author_name\` VARCHAR(100) DEFAULT 'Admin',
      \`read_time\` VARCHAR(50) DEFAULT NULL,
      \`tags\` JSON DEFAULT NULL,
      \`active\` BOOLEAN DEFAULT TRUE,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`contact_messages\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`name\` VARCHAR(255) NOT NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`phone\` VARCHAR(50) DEFAULT NULL,
      \`subject\` VARCHAR(255) DEFAULT NULL,
      \`message\` TEXT NOT NULL,
      \`read\` BOOLEAN DEFAULT FALSE,
      \`response\` TEXT DEFAULT NULL,
      \`replied_at\` DATETIME DEFAULT NULL,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`banners\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`title\` VARCHAR(255) DEFAULT NULL,
      \`subtitle\` TEXT DEFAULT NULL,
      \`image\` TEXT NOT NULL,
      \`alt\` VARCHAR(255) DEFAULT NULL,
      \`order_index\` INT DEFAULT 1,
      \`active\` BOOLEAN DEFAULT TRUE,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`ai_packages\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`name\` VARCHAR(255) NOT NULL,
      \`credits\` INT NOT NULL,
      \`price\` DECIMAL(10, 2) NOT NULL,
      \`validity_days\` INT DEFAULT 30,
      \`is_active\` BOOLEAN DEFAULT TRUE,
      \`highlight\` BOOLEAN DEFAULT FALSE,
      \`currency\` VARCHAR(10) DEFAULT 'BDT',
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`ai_purchase_requests\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`domain\` VARCHAR(255) NOT NULL,
      \`package_id\` VARCHAR(36) DEFAULT NULL,
      \`package_name\` VARCHAR(255) DEFAULT NULL,
      \`user_name\` VARCHAR(255) DEFAULT NULL,
      \`user_phone\` VARCHAR(50) DEFAULT NULL,
      \`credits\` INT NOT NULL,
      \`price\` DECIMAL(10, 2) NOT NULL,
      \`currency\` VARCHAR(10) DEFAULT 'BDT',
      \`payment_method\` VARCHAR(50) DEFAULT NULL,
      \`transaction_id\` VARCHAR(100) DEFAULT NULL UNIQUE,
      \`status\` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`processed_at\` DATETIME DEFAULT NULL,
      FOREIGN KEY (\`package_id\`) REFERENCES \`ai_packages\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`domain_ai_credits\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`domain\` VARCHAR(255) NOT NULL UNIQUE,
      \`remaining_credits\` INT NOT NULL DEFAULT 0,
      \`total_credits_purchased\` INT NOT NULL DEFAULT 0,
      \`expires_at\` DATETIME DEFAULT NULL,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_domain_credits\` (\`domain\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`domain_ai_transactions\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`domain\` VARCHAR(255) NOT NULL,
      \`teacher_id\` VARCHAR(36) NOT NULL,
      \`teacher_name\` VARCHAR(255) DEFAULT NULL,
      \`type\` ENUM('purchase', 'usage', 'expiry', 'refund') NOT NULL,
      \`feature\` ENUM('presentation', 'question_maker', 'batch_cover', 'billing') NOT NULL,
      \`amount\` INT NOT NULL,
      \`description\` TEXT DEFAULT NULL,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_domain_transactions\` (\`domain\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`team_members\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`name\` VARCHAR(255) NOT NULL,
      \`description\` TEXT DEFAULT NULL,
      \`image_url\` TEXT DEFAULT NULL,
      \`order_index\` INT DEFAULT 1,
      \`active\` BOOLEAN DEFAULT TRUE,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`feature_videos\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`feature_title\` VARCHAR(255) NOT NULL UNIQUE,
      \`video_url\` TEXT DEFAULT NULL,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`collected_leads\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`email\` VARCHAR(255) NOT NULL UNIQUE,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`work_proofs\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`title\` VARCHAR(255) NOT NULL,
      \`description\` TEXT DEFAULT NULL,
      \`image_url\` TEXT DEFAULT NULL,
      \`client_name\` VARCHAR(255) DEFAULT NULL,
      \`project_url\` TEXT DEFAULT NULL,
      \`order_index\` INT DEFAULT 1,
      \`active\` BOOLEAN DEFAULT TRUE,
      \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`subscription_requests\` (
      \`id\` VARCHAR(36) NOT NULL PRIMARY KEY,
      \`institution_name\` VARCHAR(255) NOT NULL,
      \`full_name\` VARCHAR(255) NOT NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`phone\` VARCHAR(50) DEFAULT NULL,
      \`preferred_domain\` VARCHAR(255) NOT NULL,
      \`address\` TEXT DEFAULT NULL,
      \`payment_method\` VARCHAR(50) DEFAULT NULL,
      \`transaction_id\` VARCHAR(100) DEFAULT NULL UNIQUE,
      \`selected_plan_id\` VARCHAR(36) DEFAULT NULL,
      \`selected_plan_name\` VARCHAR(255) DEFAULT NULL,
      \`selected_plan_duration\` INT DEFAULT NULL,
      \`selected_plan_price\` DECIMAL(10, 2) DEFAULT NULL,
      \`verified\` BOOLEAN DEFAULT FALSE,
      \`submitted_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`selected_plan_id\`) REFERENCES \`plans\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  console.log("\n📦 Creating missing tables...");
  for (const sql of createStatements) {
    const tableName = sql.match(/CREATE TABLE IF NOT EXISTS `(\w+)`/)?.[1] || "?";
    await conn.query(sql);
    console.log(`  ✅ Table ready: ${tableName}`);
  }

  // ── 2. SEED ADMIN USER (scrypt hash) ──────────────────────────────────────
  console.log("\n👤 Seeding Admin user...");
  const adminEmail = "botbari@edubari.bd";
  const adminPass  = "Edu@@@@1234";
  const adminHash  = hashPassword(adminPass);
  const adminId    = "3dfd52ed-c3e8-4973-997f-906169626880";

  await conn.query(
    `INSERT INTO \`users\` (\`id\`, \`name\`, \`email\`, \`password\`, \`role\`)
     VALUES (?, 'Edubari Admin', ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE \`name\` = VALUES(\`name\`), \`password\` = VALUES(\`password\`), \`role\` = 'admin'`,
    [adminId, adminEmail, adminHash]
  );
  console.log(`  ✅ Admin ready  →  Email: ${adminEmail}  |  Pass: ${adminPass}`);

  // ── 3. SEED AI PACKAGES ────────────────────────────────────────────────────
  console.log("\n🤖 Seeding AI Packages...");
  const aiPacks = [
    ["b0000000-0000-0000-0000-000000000001", "Starter Pack",  5,  99.00, 30, true, false, "BDT"],
    ["b0000000-0000-0000-0000-000000000002", "Pro Pack",     10, 179.00, 30, true, true,  "BDT"],
    ["b0000000-0000-0000-0000-000000000003", "Power Pack",   20, 299.00, 30, true, false, "BDT"],
  ];
  for (const ap of aiPacks) {
    await conn.query(
      `INSERT INTO \`ai_packages\` (\`id\`, \`name\`, \`credits\`, \`price\`, \`validity_days\`, \`is_active\`, \`highlight\`, \`currency\`)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE \`name\` = VALUES(\`name\`), \`price\` = VALUES(\`price\`)`,
      ap
    );
  }
  console.log("  ✅ AI Packages seeded");

  // ── 4. SEED BLOG POSTS ────────────────────────────────────────────────────
  console.log("\n📝 Seeding Blog Posts...");
  const posts = [
    {
      id: "b1000000-0000-0000-0000-000000000001",
      title: "স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম: ডিজিটাল বাংলাদেশের শিক্ষাপ্রতিষ্ঠান",
      slug: "smart-school-management-system-future-of-education",
      category: "EdTech",
      cover_image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80",
      excerpt: "কীভাবে স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম এডুবাড়ি ব্যবহার করে আপনার স্কুলের ভর্তি, ফি কালেকশন, এটেন্ডেন্স ও রেজাল্ট অটোমেট করবেন।",
      content: "## ডিজিটাল যুগের শিক্ষাপ্রতিষ্ঠান এবং এডুবাড়ি\n\nএকবিংশ শতাব্দীতে শিক্ষা প্রতিষ্ঠান পরিচালনায় ম্যানুয়াল কাগজ-কলমের হিসাব এবং রেজিস্টার খাতা ব্যবহারের দিন শেষ।",
      author_name: "এডুবাড়ি টিম", read_time: "4 min read",
      tags: JSON.stringify(["EdTech", "School", "Management"]),
    },
    {
      id: "b1000000-0000-0000-0000-000000000002",
      title: "ডিজিটাল বায়োমেট্রিক এটেন্ডেন্স ও তাতক্ষণিক অভিভাবক এসএমএস",
      slug: "automated-biometric-digital-attendance-system",
      category: "Attendance",
      cover_image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      excerpt: "বায়োমেট্রিক এবং আরএফআইডি কার্ডের মাধ্যমে শিক্ষার্থীদের নিখুঁত উপস্থিতি নিশ্চিত করুন।",
      content: "## শিক্ষার্থীদের উপস্থিতি নিশ্চিতে ডিজিটাল প্রযুক্তির ভূমিকা\n\nপ্রতিনিয়ত শিক্ষার্থীরা যথাসময়ে ক্লাসে পৌঁছাল কিনা তা নিশ্চিত করা অভিভাবক এবং স্কুল কর্তৃপক্ষ উভয়ের জন্যই একটি বড় দুশ্চিন্তার বিষয়।",
      author_name: "সাইফ আহমেদ", read_time: "5 min read",
      tags: JSON.stringify(["Attendance", "Biometric", "SMS Alert"]),
    },
    {
      id: "b1000000-0000-0000-0000-000000000003",
      title: "অনলাইন ফি কালেকশন ও অটোমেটেড একাউন্টিং সফটওয়্যার",
      slug: "online-fee-collection-automated-financial-management",
      category: "Fee",
      cover_image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
      excerpt: "স্কুল ও ক্যাডেট কলেজের বেতন, পরীক্ষার ফি ও বকেয়া আদায়ে ডিজিটাল গেটওয়ে ইন্টিগ্রেশন।",
      content: "## নগদ টাকার ঝামেলা ছাড়াই ডিজিটাল ফি আদায়\n\nটিউশন ফি সংগ্রহে লম্বা লাইন ধরা কিংবা ক্যাশ টাকা হারিয়ে যাওয়ার ঝুঁকি এখন অতীত।",
      author_name: "তানভীর হোসেন", read_time: "6 min read",
      tags: JSON.stringify(["Fee", "Online Payment", "Accounting"]),
    },
  ];

  for (const post of posts) {
    await conn.query(
      `INSERT INTO \`blog_posts\` (\`id\`, \`title\`, \`slug\`, \`category\`, \`cover_image\`, \`excerpt\`, \`content\`, \`author_name\`, \`read_time\`, \`tags\`, \`active\`)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE \`title\` = VALUES(\`title\`), \`content\` = VALUES(\`content\`)`,
      [post.id, post.title, post.slug, post.category, post.cover_image, post.excerpt, post.content, post.author_name, post.read_time, post.tags]
    );
  }
  console.log("  ✅ Blog posts seeded");

  // ── 5. VERIFY ─────────────────────────────────────────────────────────────
  const [tables] = await conn.query("SHOW TABLES");
  const names = tables.map((t) => Object.values(t)[0]);
  console.log(`\n📊 Total tables in DB: ${names.length}`);
  console.log("   Tables:", names.join(", "));

  await conn.end();
  console.log("\n🎉 ALL DONE! Database is fully ready.");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🔐 Admin Login:");
  console.log("     Email   : botbari@edubari.bd");
  console.log("     Password: Edu@@@@1234");
  console.log("     URL     : /admin/login");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

run().catch((err) => {
  console.error("❌ Error:", err.message || err);
  process.exit(1);
});
