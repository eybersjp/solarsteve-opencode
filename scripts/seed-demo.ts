/**
 * Demo seed script for Solar Steve.
 * Usage: ALLOW_DEMO_SEED=true npx tsx scripts/seed-demo.ts
 * Requires Supabase service role key in environment.
 */

import { createClient } from "@supabase/supabase-js";

const ALLOW_DEMO_SEED = process.env.ALLOW_DEMO_SEED;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (ALLOW_DEMO_SEED !== "true") {
  console.error("Refusing to run: set ALLOW_DEMO_SEED=true to proceed");
  process.exit(1);
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seed() {
  console.log("Starting demo seed...");

  const { data: existingCompany } = await supabase
    .from("companies")
    .select("id")
    .eq("slug", "demo-solar-co")
    .single();

  if (existingCompany) {
    console.log("Demo company already exists, skipping seed (idempotent)");
    return;
  }

  const { data: company, error: companyError } = await supabase
    .from("companies")
    .insert({
      name: "Demo Solar Co",
      slug: "demo-solar-co",
      phone: "+27 11 555 0100",
      email: "info@demosolar.co.za",
      address: "Johannesburg, South Africa",
    })
    .select("id")
    .single();

  if (companyError) {
    console.error("Failed to create company:", companyError);
    process.exit(1);
  }

  const companyId = company.id;
  console.log("Created demo company:", companyId);

  const equipmentData = [
    { brand: "Victron", model: "MultiPlus-II 48/5000", category: "inverter", size_rating: "5kW", cost_price: 25000, selling_price: 35000 },
    { brand: "Victron", model: "MultiPlus-II 48/10000", category: "inverter", size_rating: "10kW", cost_price: 45000, selling_price: 60000 },
    { brand: "Sunsynk", model: "5.5kW Hybrid", category: "inverter", size_rating: "5.5kW", cost_price: 22000, selling_price: 32000 },
    { brand: "Sunsynk", model: "8kW Hybrid", category: "inverter", size_rating: "8kW", cost_price: 35000, selling_price: 48000 },
    { brand: "Pylontech", model: "US2000B", category: "battery", size_rating: "2.4kWh", cost_price: 12000, selling_price: 16000 },
    { brand: "Pylontech", model: "US5000", category: "battery", size_rating: "4.8kWh", cost_price: 22000, selling_price: 29000 },
    { brand: "JA Solar", model: "JAM72S30 540W", category: "solar_panel", size_rating: "540W", cost_price: 2000, selling_price: 2800 },
    { brand: "Canadian Solar", model: "HiKu6 550W", category: "solar_panel", size_rating: "550W", cost_price: 2200, selling_price: 3000 },
  ];

  const { error: equipError } = await supabase.from("equipment").insert(
    equipmentData.map((e) => ({ ...e, company_id: companyId }))
  );

  if (equipError) {
    console.error("Failed to create equipment:", equipError);
  } else {
    console.log("Created demo equipment");
  }

  const customerData = [
    { name: "John van der Merwe", email: "john@example.co.za", phone: "+27 82 555 1001", address: "12 Acacia Avenue, Sandton", customer_type: "residential" },
    { name: "Sarah Mkhize", email: "sarah@example.co.za", phone: "+27 82 555 1002", address: "45 Kingfisher Street, Durban", customer_type: "residential" },
    { name: "Mike Botha", email: "mike@example.co.za", phone: "+27 82 555 1003", address: "78 Main Road, Cape Town", customer_type: "commercial" },
    { name: "Lindiwe Ndlovu", email: "lindiwe@example.co.za", phone: "+27 82 555 1004", address: "23 Protea Street, Pretoria", customer_type: "residential" },
  ];

  const { data: customers, error: custError } = await supabase
    .from("customers")
    .insert(customerData.map((c) => ({ ...c, company_id: companyId })))
    .select("id, name");

  if (custError) {
    console.error("Failed to create customers:", custError);
  } else {
    console.log("Created demo customers");
  }

  const customerIds = customers?.map((c) => c.id) ?? [];

  const leadData = [
    { first_name: "Pieter", last_name: "Kruger", email: "pieter@example.co.za", phone: "+27 82 555 2001", source: "website", status: "new_lead", site_address: "15 Oak Street, Randburg" },
    { first_name: "Thandi", last_name: "Mokoena", email: "thandi@example.co.za", phone: "+27 82 555 2002", source: "referral", status: "qualified", site_address: "88 Sunset Blvd, Midrand" },
    { first_name: "Johan", last_name: "Smit", email: "johan@example.co.za", phone: "+27 82 555 2003", source: "facebook", status: "contacted", site_address: "34 River Road, Centurion" },
  ];

  const { error: leadError } = await supabase
    .from("leads")
    .insert(leadData.map((l) => ({ ...l, company_id: companyId })));

  if (leadError) {
    console.error("Failed to create leads:", leadError);
  } else {
    console.log("Created demo leads");
  }

  const surveyData = customerIds.slice(0, 2).map((cid) => ({
    company_id: companyId,
    customer_id: cid,
    site_address: "12 Acacia Avenue, Sandton",
    roof_type: "tile",
    roof_condition: "good",
    roof_orientation: "north",
    available_roof_space: 50,
    phase_type: "three_phase",
    avg_monthly_usage_kwh: 1200,
    geysers: true,
    pool_pump: false,
    air_conditioners: true,
  }));

  const { error: surveyError } = await supabase
    .from("site_surveys")
    .insert(surveyData);

  if (surveyError) {
    console.error("Failed to create surveys:", surveyError);
  } else {
    console.log("Created demo site surveys");
  }

  const designData = customerIds.slice(0, 2).map((cid) => ({
    company_id: companyId,
    customer_id: cid,
    system_type: "hybrid",
    inverter_brand: "Sunsynk",
    inverter_model: "8kW Hybrid",
    inverter_size_kw: 8,
    num_inverters: 1,
    battery_brand: "Pylontech",
    battery_model: "US5000",
    battery_capacity_kwh: 4.8,
    num_batteries: 2,
    panel_brand: "JA Solar",
    panel_wattage: 540,
    num_panels: 16,
    total_pv_kwp: 8.64,
    est_daily_production: 38,
    est_monthly_production: 1140,
    est_savings: 2850,
  }));

  const { error: designError } = await supabase
    .from("system_designs")
    .insert(designData);

  if (designError) {
    console.error("Failed to create designs:", designError);
  } else {
    console.log("Created demo system designs");
  }

  const { data: quote1, error: q1Err } = await supabase
    .from("quotes")
    .insert({
      company_id: companyId,
      customer_id: customerIds[0],
      quote_number: "DEMO-202606-0001",
      status: "draft",
      equipment_cost: 165000,
      labour_cost: 25000,
      materials_cost: 15000,
      compliance_cost: 5000,
      vat_amount: 25200,
      total_price: 235200,
      notes: "8kW hybrid system with 9.6kWh battery storage",
    })
    .select("id")
    .single();

  if (q1Err) {
    console.error("Failed to create quote:", q1Err);
  } else {
    const items = [
      { quote_id: quote1.id, description: "Sunsynk 8kW Hybrid Inverter", category: "inverter", quantity: 1, unit_price: 48000, total: 48000 },
      { quote_id: quote1.id, description: "Pylontech US5000 Battery (x2)", category: "battery", quantity: 2, unit_price: 29000, total: 58000 },
      { quote_id: quote1.id, description: "JA Solar 540W Panels (x16)", category: "solar_panel", quantity: 16, unit_price: 2800, total: 44800 },
      { quote_id: quote1.id, description: "Mounting Structure", category: "mounting", quantity: 1, unit_price: 12000, total: 12000 },
      { quote_id: quote1.id, description: "DB Board & Protection", category: "protection", quantity: 1, unit_price: 15000, total: 15000 },
    ];
    const { error: itemsErr } = await supabase.from("quote_items").insert(items);
    if (itemsErr) console.error("Failed to create quote items:", itemsErr);
    else console.log("Created demo quotes with items");
  }

  const { data: project, error: projErr } = await supabase
    .from("projects")
    .insert({
      company_id: companyId,
      customer_id: customerIds[1],
      project_number: "DEMO-P-2026-0001",
      title: "Solar Installation - Sarah Mkhize",
      status: "installation_scheduled",
      site_address: "45 Kingfisher Street, Durban",
      notes: "5.5kW hybrid system with 4.8kWh backup",
    })
    .select("id")
    .single();

  if (projErr) {
    console.error("Failed to create project:", projErr);
  } else {
    await supabase.from("project_milestones").insert([
      { company_id: companyId, project_id: project.id, title: "Deposit Received", description: "Customer deposit paid" },
      { company_id: companyId, project_id: project.id, title: "Design Finalised", description: "Final system design approved" },
      { company_id: companyId, project_id: project.id, title: "Installation Scheduled", description: "Installation date confirmed" },
    ]);

    await supabase.from("project_tasks").insert([
      { company_id: companyId, project_id: project.id, title: "Mount inverter and DB board", priority: "high", status: "todo" },
      { company_id: companyId, project_id: project.id, title: "Install solar panels", priority: "high", status: "todo" },
      { company_id: companyId, project_id: project.id, title: "Battery installation", priority: "medium", status: "todo" },
      { company_id: companyId, project_id: project.id, title: "System commissioning", priority: "high", status: "todo" },
    ]);

    console.log("Created demo project, milestones, and tasks");
  }

  await supabase.from("support_tickets").insert([
    {
      company_id: companyId,
      customer_id: customerIds[0],
      ticket_number: "DEMO-TKT-0001",
      subject: "Monitoring not updating",
      description: "The monitoring portal stopped updating yesterday evening.",
      issue_category: "monitoring",
      priority: "medium",
      status: "new",
      source: "email",
    },
    {
      company_id: companyId,
      customer_id: customerIds[1],
      ticket_number: "DEMO-TKT-0002",
      subject: "Inverter beeping intermittently",
      description: "Inverter makes a beeping sound every few hours.",
      issue_category: "inverter_fault",
      priority: "high",
      status: "in_progress",
      source: "phone",
    },
  ]);

  console.log("Created demo support tickets");

  await supabase.from("activity_logs").insert([
    { company_id: companyId, action: "seed_completed", entity_type: "system", details: { note: "Demo data seeded successfully" } },
  ]);

  console.log("Demo seed completed successfully!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
