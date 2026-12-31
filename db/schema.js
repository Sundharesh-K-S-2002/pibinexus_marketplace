import { pgTable, uuid, text, timestamp, integer, boolean, jsonb, primaryKey, pgEnum } from "drizzle-orm/pg-core";

// --- ENUMS ---
export const marketplaceRoleEnum = pgEnum('marketplace_role', ['buyer', 'seller', 'fund_investor', 'fund_raiser']);
export const accountTypeEnum = pgEnum('account_type', ['individual', 'company']);
export const accountStatusEnum = pgEnum('account_status', ['pending_verification', 'active', 'rejected', 'suspended']);
export const companyMemberRoleEnum = pgEnum('company_member_role', ['owner', 'member', 'advisor']);
export const listingStatusEnum = pgEnum('listing_status', ['draft', 'active', 'archived']);

// --- CORE IDENTITY & ORGANIZATIONS (Zero-NULL, Zero Duplication) ---

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: marketplaceRoleEnum('role').notNull(),
  accountType: accountTypeEnum('account_type').default('individual').notNull(),
  status: accountStatusEnum('status').default('active').notNull(),
  phoneNumber: text('phone_number'),
  twoFaEnabled: boolean('two_fa_enabled').default(false).notNull(),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Shared base table for ALL company accounts (buyer, fund_investor, seller, fund_raiser)
export const companies = pgTable('companies', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  companyType: text('company_type'),
  description: text('description'),
  logoUrl: text('logo_url'),
  bannerUrl: text('banner_url'),
  websiteUrl: text('website_url'),
  linkedinUrl: text('linkedin_url'),
  operationType: text('operation_type'),
  country: text('country'),
  stateRegion: text('state_region'),
  city: text('city'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Junction table: users <-> companies (individuals have no row)
export const companyMembers = pgTable('company_members', {
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }).notNull(),
  memberRole: companyMemberRoleEnum('member_role').default('owner').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.companyId] })
}));

// --- ROLE PROFILES & INVESTMENT MANDATES ---

// Investment Mandate / Matching Criteria for ALL buyers & fund investors (individual & company)
// Zero-NULL separation: individual bio/location live in `individual_buyer_profiles`;
// company description/location live in `companies`.
export const investmentMandates = pgTable('investment_mandates', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  buyerRole: text('buyer_role'),
  // Core deployable capital fields (common to individual & company)
  capitalAvailable: text('capital_available'),
  fundingSource: text('funding_source'),
  targetGeography: text('target_geography'),
  // Deal matching / recommendation criteria
  targetIndustries: jsonb('target_industries').default([]).notNull(),
  revenueRange: text('revenue_range'),
  ebitdaRange: text('ebitda_range'),
  equityRange: text('equity_range'),
  ownershipStakeSought: jsonb('ownership_stake_sought').default([]).notNull(),
  businessTraitsWanted: text('business_traits_wanted'),
  managementPreference: jsonb('management_preference').default([]).notNull(),
  financingMethods: jsonb('financing_methods').default([]).notNull(),
  timelineToCloseDays: integer('timeline_to_close_days'),
  dealBreakers: text('deal_breakers'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Individual-only buyer & fund_investor details (company accounts have NO row here -> Zero-NULL)
export const individualBuyerProfiles = pgTable('individual_buyer_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  bio: text('bio'),
  location: text('location'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Company-only buyer & fund_investor details (individuals have NO row here -> Zero-NULL)
export const buyerInvestorCompanyProfiles = pgTable('buyer_investor_company_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }).notNull(),
  secId: text('sec_id'),
  aumStatementUrl: text('aum_statement_url'),
  secRegistrationUrl: text('sec_registration_url'),
  foundedYear: text('founded_year'),
  teamSize: text('team_size'),
  keyPartners: jsonb('key_partners').default([]).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const sellerProfiles = pgTable('seller_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  licenseNumber: text('license_number'),
  proofOfAuthorityUrl: text('proof_of_authority_url'),
  additionalDocumentUrl: text('additional_document_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- MARKETPLACE LISTINGS, TEASERS & MESSAGING ---

export const dmsProjects = pgTable('dms_projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerUserId: uuid('owner_user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(),
  projectType: text('project_type'),
  description: text('description'),
  status: listingStatusEnum('status').default('draft').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Junction table: listings <-> companies (only when listing belongs to a company)
export const projectCompanies = pgTable('project_companies', {
  projectId: uuid('project_id').references(() => dmsProjects.id, { onDelete: 'cascade' }).notNull(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.companyId] })
}));

export const dmsTeasers = pgTable('dms_teasers', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').references(() => dmsProjects.id, { onDelete: 'cascade' }).notNull().unique(),
  businessModel: text('business_model'),
  industry: text('industry'),
  subIndustry: text('sub_industry'),
  yearFounded: text('year_founded'),
  employees: text('employees'),
  legalStructure: text('legal_structure'),
  headquarters: text('headquarters'),
  operationsLocation: jsonb('operations_location').default([]).notNull(),
  totalCustomerCount: integer('total_customer_count'),
  topCustomerPercentRevenue: text('top_customer_percent_revenue'),
  revenue: text('revenue'),
  revenueBand: text('revenue_band'),
  ebitdaBand: text('ebitda_band'),
  profitabilityEbitdaPercent: text('profitability_ebitda_percent'),
  grossMarginPercent: text('gross_margin_percent'),
  netProfit: text('net_profit'),
  recurringRevenuePercent: text('recurring_revenue_percent'),
  growthRatePercent: text('growth_rate_percent'),
  debtOnBusiness: text('debt_on_business'),
  workingCapital: text('working_capital'),
  addBacks: text('add_backs'),
  investmentMandate: text('investment_mandate'),
  businessSummary: text('business_summary'),
  keyHighlights: text('key_highlights'),
  askingPrice: text('asking_price'),
  valuationExpectation: text('valuation_expectation'),
  preferredBuyerTypes: jsonb('preferred_buyer_types').default([]).notNull(),
  reasonForSale: text('reason_for_sale'),
  profitAndLossUrl: text('profit_and_loss_url'),
  balanceSheetUrl: text('balance_sheet_url'),
  status: listingStatusEnum('status').default('draft').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const dmsInboxMessages = pgTable('dms_inbox_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  senderId: uuid('sender_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  recipientId: uuid('recipient_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  text: text('text').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- AUTH, OTP & AUDIT LOGS ---

export const emailOtps = pgTable('email_otps', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull(),
  otp: text('otp').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  verified: boolean('verified').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const authActivityLogs = pgTable('auth_activity_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  email: text('email').notNull(),
  eventType: text('event_type').notNull(),
  status: text('status').notNull(),
  failureReason: text('failure_reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- PLATFORM ADMIN ---

export const businessownersUsers = pgTable('businessowners_users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').default('business_owner').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
