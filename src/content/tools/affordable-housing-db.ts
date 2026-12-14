// Affordable Housing DB Explorer: the schema, the relationships, the
// normalization walk-through and the preset questions.
//
// The SQL itself (schema and made-up seed data) lives beside this file in
// affordable-housing-db.sql. Column lists here are checked against that
// DDL in the test, so the diagram cannot drift from the database.

export type Column = {
  name: string;
  type: string;
  pk?: boolean;
  /** The table this foreign key points at. */
  fk?: string;
  nullable?: boolean;
};

export type TableName =
  | "HousingStaff"
  | "HousingProgram"
  | "Client"
  | "Household"
  | "Property"
  | "Unit"
  | "EligibilityRule"
  | "HouseholdMembership"
  | "Application"
  | "Lease"
  | "Recertification"
  | "IncomeRecord"
  | "RentPayment";

export const columns: Record<TableName, Column[]> = {
  HousingStaff: [
      { name: "StaffID", type: "INT", pk: true },
      { name: "FirstName", type: "VARCHAR(50)" },
      { name: "LastName", type: "VARCHAR(50)" },
      { name: "Role", type: "VARCHAR(30)" },
      { name: "Email", type: "VARCHAR(100)" },
      { name: "Phone", type: "VARCHAR(15)", nullable: true },
      { name: "HireDate", type: "DATE" },
    ],
  HousingProgram: [
      { name: "ProgramID", type: "INT", pk: true },
      { name: "ProgramName", type: "VARCHAR(100)" },
      { name: "FundingSource", type: "VARCHAR(100)" },
      { name: "RecertFrequencyMonths", type: "SMALLINT" },
      { name: "Description", type: "VARCHAR(500)", nullable: true },
    ],
  Client: [
      { name: "ClientID", type: "INT", pk: true },
      { name: "FirstName", type: "VARCHAR(50)" },
      { name: "LastName", type: "VARCHAR(50)" },
      { name: "DateOfBirth", type: "DATE" },
      { name: "Phone", type: "VARCHAR(15)", nullable: true },
      { name: "Email", type: "VARCHAR(100)", nullable: true },
      { name: "MailingAddress", type: "VARCHAR(200)", nullable: true },
    ],
  Household: [
      { name: "HouseholdID", type: "INT", pk: true },
      { name: "CreatedDate", type: "DATE" },
      { name: "Status", type: "VARCHAR(20)" },
    ],
  Property: [
      { name: "PropertyID", type: "INT", pk: true },
      { name: "PropertyName", type: "VARCHAR(100)" },
      { name: "StreetAddress", type: "VARCHAR(150)" },
      { name: "Borough", type: "VARCHAR(20)" },
      { name: "YearBuilt", type: "SMALLINT", nullable: true },
      { name: "ManagerStaffID", type: "INT", fk: "HousingStaff" },
    ],
  Unit: [
      { name: "UnitID", type: "INT", pk: true },
      { name: "PropertyID", type: "INT", fk: "Property" },
      { name: "ProgramID", type: "INT", fk: "HousingProgram" },
      { name: "UnitNumber", type: "VARCHAR(10)" },
      { name: "Bedrooms", type: "SMALLINT" },
      { name: "Bathrooms", type: "DECIMAL(3,1)" },
      { name: "SquareFeet", type: "INT", nullable: true },
      { name: "MonthlyRent", type: "DECIMAL(10,2)" },
      { name: "Status", type: "VARCHAR(20)" },
    ],
  EligibilityRule: [
      { name: "RuleID", type: "INT", pk: true },
      { name: "ProgramID", type: "INT", fk: "HousingProgram" },
      { name: "HouseholdSize", type: "SMALLINT" },
      { name: "AMIPercent", type: "DECIMAL(5,2)" },
      { name: "MinIncome", type: "DECIMAL(10,2)", nullable: true },
      { name: "MaxIncome", type: "DECIMAL(10,2)" },
      { name: "EffectiveDate", type: "DATE" },
    ],
  HouseholdMembership: [
      { name: "MembershipID", type: "INT", pk: true },
      { name: "HouseholdID", type: "INT", fk: "Household" },
      { name: "ClientID", type: "INT", fk: "Client" },
      { name: "RelationshipToHead", type: "VARCHAR(30)" },
      { name: "StartDate", type: "DATE" },
      { name: "EndDate", type: "DATE", nullable: true },
    ],
  Application: [
      { name: "ApplicationID", type: "INT", pk: true },
      { name: "HouseholdID", type: "INT", fk: "Household" },
      { name: "ProgramID", type: "INT", fk: "HousingProgram" },
      { name: "PreferredPropertyID", type: "INT", fk: "Property", nullable: true },
      { name: "ReviewedByStaffID", type: "INT", fk: "HousingStaff", nullable: true },
      { name: "RuleID", type: "INT", fk: "EligibilityRule", nullable: true },
      { name: "ApplicationDate", type: "DATE" },
      { name: "Status", type: "VARCHAR(20)" },
    ],
  Lease: [
      { name: "LeaseID", type: "INT", pk: true },
      { name: "ApplicationID", type: "INT", fk: "Application" },
      { name: "UnitID", type: "INT", fk: "Unit" },
      { name: "PrimaryClientID", type: "INT", fk: "Client" },
      { name: "StartDate", type: "DATE" },
      { name: "EndDate", type: "DATE" },
      { name: "MonthlyRent", type: "DECIMAL(10,2)" },
      { name: "SecurityDeposit", type: "DECIMAL(10,2)", nullable: true },
      { name: "Status", type: "VARCHAR(20)" },
    ],
  Recertification: [
      { name: "RecertID", type: "INT", pk: true },
      { name: "LeaseID", type: "INT", fk: "Lease" },
      { name: "ConductedByStaffID", type: "INT", fk: "HousingStaff" },
      { name: "RuleID", type: "INT", fk: "EligibilityRule" },
      { name: "DueDate", type: "DATE" },
      { name: "CompletedDate", type: "DATE", nullable: true },
      { name: "Outcome", type: "VARCHAR(20)", nullable: true },
      { name: "NewMonthlyRent", type: "DECIMAL(10,2)", nullable: true },
    ],
  IncomeRecord: [
      { name: "IncomeID", type: "INT", pk: true },
      { name: "ClientID", type: "INT", fk: "Client" },
      { name: "VerifiedByStaffID", type: "INT", fk: "HousingStaff", nullable: true },
      { name: "RecertID", type: "INT", fk: "Recertification", nullable: true },
      { name: "IncomeSource", type: "VARCHAR(50)" },
      { name: "AnnualAmount", type: "DECIMAL(10,2)" },
      { name: "EffectiveStartDate", type: "DATE" },
      { name: "EffectiveEndDate", type: "DATE", nullable: true },
      { name: "VerifiedDate", type: "DATE", nullable: true },
    ],
  RentPayment: [
      { name: "PaymentID", type: "INT", pk: true },
      { name: "LeaseID", type: "INT", fk: "Lease" },
      { name: "PaymentDate", type: "DATE" },
      { name: "AmountPaid", type: "DECIMAL(10,2)" },
      { name: "PeriodCovered", type: "DATE" },
      { name: "PaymentMethod", type: "VARCHAR(20)" },
    ],
};

/** Where each class box sits on the diagram, and what it is for. */
export const tables: Record<TableName, { x: number; y: number; about: string }> = {
  Property: { x: 20, y: 40, about: "A building the agency manages." },
  HousingProgram: { x: 300, y: 40, about: "A funding program with its own income limits and recertification cycle." },
  EligibilityRule: { x: 580, y: 40, about: "An income limit for one program and one household size, from a given date." },
  IncomeRecord: { x: 1140, y: 40, about: "One source of income for one person, and who verified it." },
  Unit: { x: 300, y: 340, about: "An apartment in a property, set aside under one program." },
  Application: { x: 580, y: 340, about: "A household applying to a program." },
  HousingStaff: { x: 860, y: 340, about: "Agency staff: managers, eligibility specialists, compliance." },
  Client: { x: 1140, y: 340, about: "A person: tenant, applicant or household member." },
  Lease: { x: 580, y: 640, about: "An approved application turned into a tenancy in one unit." },
  Recertification: { x: 860, y: 640, about: "The periodic income check that keeps a lease eligible." },
  HouseholdMembership: { x: 1140, y: 640, about: "Who belongs to which household, and when." },
  RentPayment: { x: 580, y: 930, about: "A payment against a lease for one month." },
  Household: { x: 860, y: 930, about: "The group of people who apply and live together." },
};

export const DIAGRAM = { width: 1340, height: 1080, boxWidth: 180 } as const;

export type Relationship = {
  /** The "one" side: the table the foreign key points at. */
  parent: TableName;
  /** The "many" side: the table holding the foreign key. */
  child: TableName;
  fk: string;
  parentMultiplicity: "1" | "0..1";
  childMultiplicity: "0..*" | "1..*";
  verb: string;
  /** The relationship in one plain sentence. */
  sentence: string;
};

export const relationships: Relationship[] = [
  { parent: "HousingStaff", child: "Property", fk: "ManagerStaffID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "manages", sentence: "A staff member manages any number of properties; every property has exactly one manager." },
  { parent: "Property", child: "Unit", fk: "PropertyID", parentMultiplicity: "1", childMultiplicity: "1..*", verb: "contains", sentence: "A property contains one or more units; every unit is in one property." },
  { parent: "HousingProgram", child: "Unit", fk: "ProgramID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "sets aside", sentence: "A program sets aside any number of units; every unit belongs to one program." },
  { parent: "HousingProgram", child: "EligibilityRule", fk: "ProgramID", parentMultiplicity: "1", childMultiplicity: "1..*", verb: "defines", sentence: "A program defines one or more eligibility rules; every rule belongs to one program." },
  { parent: "Household", child: "HouseholdMembership", fk: "HouseholdID", parentMultiplicity: "1", childMultiplicity: "1..*", verb: "includes", sentence: "A household includes one or more memberships; every membership is in one household." },
  { parent: "Client", child: "HouseholdMembership", fk: "ClientID", parentMultiplicity: "1", childMultiplicity: "1..*", verb: "belongs via", sentence: "A client belongs to households through one or more memberships; every membership is for one client." },
  { parent: "Household", child: "Application", fk: "HouseholdID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "submits", sentence: "A household submits any number of applications; every application comes from one household." },
  { parent: "HousingProgram", child: "Application", fk: "ProgramID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "receives", sentence: "A program receives any number of applications; every application is to one program." },
  { parent: "Property", child: "Application", fk: "PreferredPropertyID", parentMultiplicity: "0..1", childMultiplicity: "0..*", verb: "preferred on", sentence: "An application may name one preferred property; a property can be preferred on any number of applications." },
  { parent: "HousingStaff", child: "Application", fk: "ReviewedByStaffID", parentMultiplicity: "0..1", childMultiplicity: "0..*", verb: "reviews", sentence: "A staff member reviews any number of applications; an application has at most one reviewer." },
  { parent: "EligibilityRule", child: "Application", fk: "RuleID", parentMultiplicity: "0..1", childMultiplicity: "0..*", verb: "decides", sentence: "A rule decides any number of applications; an application is decided by at most one rule." },
  { parent: "Application", child: "Lease", fk: "ApplicationID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "results in", sentence: "An application results in any number of leases; every lease comes from one application." },
  { parent: "Unit", child: "Lease", fk: "UnitID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "leased through", sentence: "A unit is leased through any number of leases over time; every lease is for one unit." },
  { parent: "Client", child: "Lease", fk: "PrimaryClientID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "signs as primary", sentence: "A client signs any number of leases as the primary tenant; every lease has one primary tenant." },
  { parent: "Lease", child: "Recertification", fk: "LeaseID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "undergoes", sentence: "A lease undergoes any number of recertifications; every recertification is for one lease." },
  { parent: "HousingStaff", child: "Recertification", fk: "ConductedByStaffID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "conducts", sentence: "A staff member conducts any number of recertifications; every recertification has one staff member." },
  { parent: "EligibilityRule", child: "Recertification", fk: "RuleID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "applied in", sentence: "A rule is applied in any number of recertifications; every recertification applies one rule." },
  { parent: "Client", child: "IncomeRecord", fk: "ClientID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "earns", sentence: "A client earns any number of income records; every income record belongs to one client." },
  { parent: "HousingStaff", child: "IncomeRecord", fk: "VerifiedByStaffID", parentMultiplicity: "0..1", childMultiplicity: "0..*", verb: "verifies", sentence: "A staff member verifies any number of income records; an income record has at most one verifier." },
  { parent: "Recertification", child: "IncomeRecord", fk: "RecertID", parentMultiplicity: "0..1", childMultiplicity: "0..*", verb: "uses", sentence: "A recertification uses any number of income records; an income record is used in at most one recertification." },
  { parent: "Lease", child: "RentPayment", fk: "LeaseID", parentMultiplicity: "1", childMultiplicity: "0..*", verb: "collects", sentence: "A lease collects any number of rent payments; every payment is for one lease." },
];

export const designDecision = {
  title: "The decision that reshaped the design",
  before: "Recertification ↔ IncomeRecord was many-to-many: one recertification reviews many income records, and we first assumed one income record could be reused across many recertifications.",
  after: "We made it one-to-many. Each income record is used in at most one recertification, so IncomeRecord carries RecertID as a foreign key and no bridge table is needed.",
  why: "Income gets re-verified every cycle, so an old record shouldn't be reused anyway. Writing the relationship as a sentence made that obvious, and one decision removed a table, a join and a class of duplicate data.",
};

export const mysqlNotes = [
  "Keys are declared inside CREATE TABLE. SQLite can't add constraints with ALTER TABLE, which is how the class assignment declared them.",
  "No CREATE DATABASE or USE: sql.js opens one in-memory database.",
  "Dates are stored as ISO-8601 text, so date filters use date('2026-12-01', '+60 days') instead of MySQL's DATE_ADD.",
  "Foreign keys are only enforced after PRAGMA foreign_keys = ON.",
];

/** "Today" for every preset, so results don't drift as time passes. */
export const AS_OF = "2026-12-01";

export type Preset = {
  id: string;
  question: string;
  /** What the query shows off, in a few words. */
  shows: string;
  /** Which CIS 9340 takeaway (1-3) this demonstrates. */
  takeaway: 1 | 2 | 3;
  sql: string;
  /** Rows the seed data returns. Checked in the test. */
  expectedRows: number;
};

export const presets: Preset[] = [
  {
    id: "vacant-units",
    question: "Which units are vacant right now?",
    shows: "A three-table join",
    takeaway: 3,
    expectedRows: 8,
    sql: `SELECT p.PropertyName, p.Borough, u.UnitNumber, u.Bedrooms,
       u.MonthlyRent, hp.ProgramName
FROM Unit u
JOIN Property p        ON p.PropertyID = u.PropertyID
JOIN HousingProgram hp ON hp.ProgramID = u.ProgramID
WHERE u.Status = 'Vacant'
ORDER BY p.Borough, u.MonthlyRent;`,
  },
  {
    id: "unpaid-december",
    question: "Who hasn't paid December rent?",
    shows: "A correlated subquery",
    takeaway: 3,
    expectedRows: 9,
    sql: `SELECT c.FirstName || ' ' || c.LastName AS Tenant,
       p.PropertyName, u.UnitNumber, l.MonthlyRent,
       COALESCE((SELECT SUM(rp.AmountPaid) FROM RentPayment rp
                 WHERE rp.LeaseID = l.LeaseID
                   AND rp.PeriodCovered = '2026-12-01'), 0) AS PaidForDecember
FROM Lease l
JOIN Client c   ON c.ClientID = l.PrimaryClientID
JOIN Unit u     ON u.UnitID = l.UnitID
JOIN Property p ON p.PropertyID = u.PropertyID
WHERE l.Status = 'Active'
  AND COALESCE((SELECT SUM(rp.AmountPaid) FROM RentPayment rp
                WHERE rp.LeaseID = l.LeaseID
                  AND rp.PeriodCovered = '2026-12-01'), 0) < l.MonthlyRent
ORDER BY p.PropertyName, u.UnitNumber;`,
  },
  {
    id: "recerts-due",
    question: "Whose recertification is due in the next 60 days?",
    shows: "Six tables joined, with date math",
    takeaway: 1,
    expectedRows: 4,
    sql: `SELECT c.FirstName || ' ' || c.LastName AS Tenant,
       p.PropertyName, r.DueDate,
       s.FirstName || ' ' || s.LastName AS AssignedTo
FROM Recertification r
JOIN Lease l        ON l.LeaseID = r.LeaseID
JOIN Client c       ON c.ClientID = l.PrimaryClientID
JOIN Unit u         ON u.UnitID = l.UnitID
JOIN Property p     ON p.PropertyID = u.PropertyID
JOIN HousingStaff s ON s.StaffID = r.ConductedByStaffID
WHERE r.CompletedDate IS NULL
  AND r.DueDate BETWEEN '2026-12-01' AND date('2026-12-01', '+60 days')
ORDER BY r.DueDate;`,
  },
  {
    id: "rent-by-borough",
    question: "Average rent and vacancies by borough",
    shows: "GROUP BY with AVG and a conditional SUM",
    takeaway: 3,
    expectedRows: 5,
    sql: `SELECT p.Borough,
       COUNT(*)                   AS Units,
       ROUND(AVG(u.MonthlyRent), 2) AS AvgRent,
       SUM(u.Status = 'Vacant')   AS Vacant
FROM Unit u
JOIN Property p ON p.PropertyID = u.PropertyID
GROUP BY p.Borough
ORDER BY AvgRent DESC;`,
  },
  {
    id: "programs-with-vacancies",
    question: "Which programs have two or more empty units?",
    shows: "GROUP BY … HAVING",
    takeaway: 3,
    expectedRows: 3,
    sql: `SELECT hp.ProgramName,
       COUNT(*)                 AS Units,
       SUM(u.Status = 'Vacant') AS Vacant
FROM HousingProgram hp
JOIN Unit u ON u.ProgramID = hp.ProgramID
GROUP BY hp.ProgramID
HAVING SUM(u.Status = 'Vacant') >= 2
ORDER BY Vacant DESC;`,
  },
  {
    id: "applicants-qualify",
    question: "Do the pending applicants qualify?",
    shows: "Common table expressions and a subquery against the eligibility rules",
    takeaway: 1,
    expectedRows: 5,
    sql: `WITH members AS (            -- current household size
  SELECT HouseholdID, COUNT(*) AS Size
  FROM HouseholdMembership
  WHERE EndDate IS NULL
  GROUP BY HouseholdID
), income AS (                 -- current household income
  SELECT hm.HouseholdID, SUM(ir.AnnualAmount) AS Income
  FROM HouseholdMembership hm
  JOIN IncomeRecord ir ON ir.ClientID = hm.ClientID
                      AND ir.EffectiveEndDate IS NULL
  WHERE hm.EndDate IS NULL
  GROUP BY hm.HouseholdID
)
SELECT a.ApplicationID, hp.ProgramName, m.Size AS HouseholdSize,
       i.Income, er.MinIncome, er.MaxIncome,
       CASE
         WHEN i.Income > er.MaxIncome                 THEN 'Over the limit'
         WHEN i.Income < COALESCE(er.MinIncome, 0)    THEN 'Under the minimum'
         ELSE 'Qualifies'
       END AS Result
FROM Application a
JOIN HousingProgram hp ON hp.ProgramID = a.ProgramID
JOIN members m         ON m.HouseholdID = a.HouseholdID
LEFT JOIN income i     ON i.HouseholdID = a.HouseholdID
JOIN EligibilityRule er
  ON er.ProgramID = a.ProgramID
 AND er.HouseholdSize = m.Size
 AND er.EffectiveDate = (SELECT MAX(e2.EffectiveDate)   -- the rule in force
                         FROM EligibilityRule e2
                         WHERE e2.ProgramID = er.ProgramID
                           AND e2.HouseholdSize = er.HouseholdSize)
WHERE a.Status IN ('Submitted', 'Under Review')
ORDER BY a.ApplicationID;`,
  },
  {
    id: "staff-workload",
    question: "How is the work spread across staff?",
    shows: "Scalar subqueries, one per measure",
    takeaway: 3,
    expectedRows: 10,
    sql: `SELECT s.FirstName || ' ' || s.LastName AS Staff, s.Role,
       (SELECT COUNT(*) FROM Application a
        WHERE a.ReviewedByStaffID = s.StaffID)  AS ApplicationsReviewed,
       (SELECT COUNT(*) FROM Recertification r
        WHERE r.ConductedByStaffID = s.StaffID) AS Recertifications,
       (SELECT COUNT(*) FROM IncomeRecord i
        WHERE i.VerifiedByStaffID = s.StaffID)  AS IncomeVerified
FROM HousingStaff s
ORDER BY ApplicationsReviewed + Recertifications DESC, Staff;`,
  },
];

export const integrityDemo = {
  label: "Try to add a lease for a unit that doesn't exist",
  sql: `INSERT INTO Lease (LeaseID, ApplicationID, UnitID, PrimaryClientID,
                   StartDate, EndDate, MonthlyRent, SecurityDeposit, Status)
VALUES (999, 1, 999, 1, '2027-01-01', '2027-12-31', 1500, 1500, 'Active');`,
  explanation:
    "There is no unit 999, so the foreign key on Lease.UnitID rejects the row before bad data gets in. The database protects its own integrity; no application code had to check.",
};

// ---------------------------------------------------------------------------
// Normalization walk-through
// ---------------------------------------------------------------------------

export type SampleTable = {
  name: string;
  columns: string[];
  rows: (string | number | null)[][];
  /** Cells to call out, as "row:column" indexes. */
  highlight?: string[];
  note?: string;
};

export type NormalStep = {
  id: "unf" | "1nf" | "2nf" | "3nf" | "bcnf";
  label: string;
  rule: string;
  /** Functional dependencies in play at this step. */
  fds: string[];
  tables: SampleTable[];
  change: string;
  /** One of the two lessons from the project, when this step carries it. */
  lesson?: string;
};

export const normalization: NormalStep[] = [
  {
    id: "unf",
    label: "Unnormalized",
    rule: "Where a first draft starts: repeating groups and facts that depend on other facts.",
    fds: ["RecertID → LeaseID, DueDate, Outcome, {income sources…}", "PropertyID → PropertyName, ZipCode", "ZipCode → Borough"],
    tables: [
      {
        name: "Recertification (draft)",
        columns: ["RecertID", "LeaseID", "DueDate", "Outcome", "IncomeSources"],
        rows: [
          [12, 4, "2026-03-01", "Recertified", "Wages $38,400; SSI $9,600"],
          [13, 5, "2026-04-01", "Over Income", "Wages $61,000; Wages $22,500; Child support $4,800"],
        ],
        highlight: ["0:4", "1:4"],
        note: "One cell holds a list. You can't total income, filter by source, or record who verified each one.",
      },
      {
        name: "Property (draft)",
        columns: ["PropertyID", "PropertyName", "ZipCode", "Borough"],
        rows: [
          [1, "Juniper Row Gardens", "11373", "Queens"],
          [6, "Juniper Row Annex", "11373", "Queens"],
          [2, "Ferrous Lane Terrace", "11217", "Brooklyn"],
        ],
        highlight: ["0:3", "1:3"],
        note: "Borough is decided by ZipCode, not by the property, so the same fact is stored once per building.",
      },
    ],
    change: "Nothing yet. This is the shape the problems are easiest to see in.",
  },
  {
    id: "1nf",
    label: "1NF",
    rule: "Every value is atomic, there are no repeating groups, and every table has a primary key.",
    fds: ["RecertID → LeaseID, DueDate, Outcome", "IncomeID → ClientID, IncomeSource, AnnualAmount, RecertID"],
    tables: [
      {
        name: "Recertification",
        columns: ["RecertID", "LeaseID", "DueDate", "Outcome"],
        rows: [
          [12, 4, "2026-03-01", "Recertified"],
          [13, 5, "2026-04-01", "Over Income"],
        ],
      },
      {
        name: "IncomeRecord",
        columns: ["IncomeID", "RecertID", "IncomeSource", "AnnualAmount"],
        rows: [
          [41, 12, "Wages", 38400],
          [42, 12, "SSI", 9600],
          [43, 13, "Wages", 61000],
          [44, 13, "Wages", 22500],
          [45, 13, "Child support", 4800],
        ],
        highlight: ["0:1", "1:1", "2:1", "3:1", "4:1"],
        note: "The list becomes rows. RecertID is a foreign key, which only works because we made the relationship one-to-many.",
      },
    ],
    change: "Split the income list into its own table. In our ERD this was the Recertification–IncomeRecord change from many-to-many to one-to-many.",
    lesson: "Design first: the relationship decision in the ERD is what made a clean 1NF possible without a bridge table.",
  },
  {
    id: "2nf",
    label: "2NF",
    rule: "In 1NF, and every non-key attribute depends on the whole primary key, not part of it.",
    fds: ["Every table's key is a single column: StaffID, PropertyID, UnitID, RecertID, IncomeID…"],
    tables: [
      {
        name: "Why there is nothing to fix",
        columns: ["Table", "Primary key", "Columns in key"],
        rows: [
          ["Unit", "UnitID", 1],
          ["Recertification", "RecertID", 1],
          ["IncomeRecord", "IncomeID", 1],
          ["HouseholdMembership", "MembershipID", 1],
        ],
      },
    ],
    change: "None. A partial dependency needs a composite key to depend on part of. All 13 tables have single-column keys, so all 13 are in 2NF.",
  },
  {
    id: "3nf",
    label: "3NF",
    rule: "In 2NF, and no non-key attribute depends on another non-key attribute (no transitive dependencies).",
    fds: ["PropertyID → ZipCode", "ZipCode → Borough  (transitive)", "after: PropertyID → PropertyName, StreetAddress, Borough"],
    tables: [
      {
        name: "Property (before): an update anomaly",
        columns: ["PropertyID", "PropertyName", "ZipCode", "Borough"],
        rows: [
          [1, "Juniper Row Gardens", "11373", "Queens"],
          [6, "Juniper Row Annex", "11373", "Queens"],
          [7, "Juniper Row North", "11373", "Brooklyn"],
        ],
        highlight: ["2:3"],
        note: "Same ZIP, different borough. Nothing stops this, and every report by borough is now wrong.",
      },
      {
        name: "Property (after)",
        columns: ["PropertyID", "PropertyName", "StreetAddress", "Borough"],
        rows: [
          [1, "Juniper Row Gardens", "12 Juniper Row", "Queens"],
          [2, "Ferrous Lane Terrace", "40 Ferrous Lane", "Brooklyn"],
        ],
      },
    ],
    change: "We removed ZipCode and kept Borough, the only one of the two the business questions used. The other option was a ZipCode table; we didn't need ZIP-level data, so we dropped it.",
    lesson: "ZipCode → Borough was a real hidden transitive dependency in our schema. It looked harmless until we wrote out the functional dependencies.",
  },
  {
    id: "bcnf",
    label: "BCNF",
    rule: "Every determinant is a candidate key.",
    fds: ["UnitID → PropertyID, UnitNumber, Bedrooms, MonthlyRent, …", "{PropertyID, UnitNumber} → UnitID, Bedrooms, MonthlyRent, …"],
    tables: [
      {
        name: "Unit",
        columns: ["UnitID", "PropertyID", "UnitNumber", "Bedrooms", "MonthlyRent"],
        rows: [
          [1, 1, "1A", 1, 1450],
          [2, 1, "1B", 2, 1720],
          [7, 2, "1A", 0, 1250],
        ],
        highlight: ["0:1", "0:2", "1:1", "1:2", "2:1", "2:2"],
        note: "Unit 1A appears in two properties, but {PropertyID, UnitNumber} is unique. It's a second candidate key, enforced with a UNIQUE constraint.",
      },
    ],
    change: "None. Unit has two determinants, and both are candidate keys, so it is already in BCNF. Every other table's only determinant is its primary key.",
    lesson: "An alternate candidate key is not a reason to split a table. Check each determinant against the keys instead of declaring a table \"in BCNF\".",
  },
];
