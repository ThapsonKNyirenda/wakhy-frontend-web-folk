// ==========================================
// Enums
// ==========================================

export type UserRole = "ADMIN" | "MANAGER" | "WORKER";
export type EmploymentStatus = "ACTIVE" | "SUSPENDED" | "TERMINATED";
export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
export type Gender = "MALE" | "FEMALE" | "OTHER";
export type PayrollComponentType = "ADDITION" | "DEDUCTION";
export type PayrollValueType = "FIXED" | "PERCENTAGE";
export type MaterialCategory =
  | "FABRIC"
  | "BUTTON"
  | "ZIP"
  | "LINING"
  | "THREAD"
  | "PADDING"
  | "ACCESSORY"
  | "OTHER";
export type UnitOfMeasure =
  | "METER"
  | "PIECE"
  | "PAIR"
  | "ROLL"
  | "YARD"
  | "SET";
export type ComparisonOperator =
  | "GREATER_THAN"
  | "GREATER_THAN_OR_EQUAL"
  | "LESS_THAN"
  | "LESS_THAN_OR_EQUAL"
  | "EQUAL"
  | "BETWEEN";
export type MaterialSource = "COMPANY_PROVIDED" | "CUSTOMER_PROVIDED";
export type OrderStatus =
  | "DRAFT"
  | "MEASURED"
  | "ESTIMATED"
  | "APPROVED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DELIVERED"
  | "CANCELLED";

// ==========================================
// User DTOs
// ==========================================

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface UserRegistration {
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email?: string;
  password: string;
  role: UserRole;
}

export interface UpdateUser {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email?: string;
  role?: UserRole | null;
}

export interface ChangePassword {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPassword {
  newPassword: string;
}

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  role: UserRole;
  dateCreated: string;
  isAccountLocked: boolean;
  isAccountExpired: boolean;
  isCredentialsExpired: boolean;
}

export interface UserStatistics {
  totalUsers: number;
  adminCount: number;
  managerCount: number;
  workerCount: number;
}

// ==========================================
// Employee DTOs
// ==========================================

export interface CreateEmployee {
  employeeNumber?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  nationalId?: string;
  jobId?: string;
  salaryBandId?: string;
  userId?: string;
  employmentDate?: string;
  isPayeApplicable?: boolean;
  isPensionApplicable?: boolean;
  notes?: string;
}

export interface UpdateEmployee {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  nationalId?: string;
  jobId?: string;
  salaryBandId?: string;
  userId?: string;
  employmentStatus?: EmploymentStatus;
  employmentDate?: string;
  terminationDate?: string;
  isPayeApplicable?: boolean;
  isPensionApplicable?: boolean;
  notes?: string;
}

export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  address: string;
  nationalId: string;
  jobId: string;
  jobTitle: string;
  salaryBandId: string;
  salaryBandCode: string;
  salaryBandName: string;
  salaryAmount: number;
  userId: string;
  username: string;
  hasSystemAccess: boolean;
  employmentStatus: EmploymentStatus;
  employmentDate: string;
  terminationDate: string;
  isPayeApplicable: boolean;
  isPensionApplicable: boolean;
  notes: string;
  dateCreated: string;
  createdByName: string;
}

export interface EmployeeStatistics {
  totalEmployees: number;
  activeCount: number;
  suspendedCount: number;
  terminatedCount: number;
}

// ==========================================
// Customer DTOs
// ==========================================

export interface CreateCustomer {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  city?: string;
  company?: string;
  notes?: string;
}

export interface UpdateCustomer {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  city?: string;
  company?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  address: string;
  city: string;
  company: string;
  notes: string;
  dateCreated: string;
  createdByName: string;
}

// ==========================================
// Job DTOs
// ==========================================

export interface CreateJob {
  title: string;
  description?: string;
}

export interface UpdateJob {
  title?: string;
  description?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
}

// ==========================================
// Salary Band DTOs
// ==========================================

export interface CreateSalaryBand {
  code: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
}

export interface UpdateSalaryBand {
  code?: string;
  name?: string;
  description?: string;
  amount?: number;
  currency?: string;
}

export interface SalaryBand {
  id: string;
  code: string;
  name: string;
  description: string;
  amount: number;
  currency: string;
  isActive: boolean;
  dateCreated: string;
  createdByName: string;
}

// ==========================================
// Payroll DTOs
// ==========================================

export interface CreatePayrollRule {
  code: string;
  name: string;
  description?: string;
  componentType: PayrollComponentType;
  valueType: PayrollValueType;
  value: number;
  isActive?: boolean;
}

export interface UpdatePayrollRule {
  code?: string;
  name?: string;
  description?: string;
  componentType?: PayrollComponentType;
  valueType?: PayrollValueType;
  value?: number;
  isActive?: boolean;
}

export interface PayrollRule {
  id: string;
  code: string;
  name: string;
  description: string;
  componentType: PayrollComponentType;
  valueType: PayrollValueType;
  value: number;
  isActive: boolean;
  dateCreated: string;
  createdByName: string;
}

export interface CreateEmployeeAdjustment {
  employeeId: string;
  name: string;
  description?: string;
  componentType: PayrollComponentType;
  valueType: PayrollValueType;
  value: number;
  isActive?: boolean;
}

export interface UpdateEmployeeAdjustment {
  employeeId?: string;
  name?: string;
  description?: string;
  componentType?: PayrollComponentType;
  valueType?: PayrollValueType;
  value?: number;
  isActive?: boolean;
}

export interface EmployeeAdjustment {
  id: string;
  employeeId: string;
  employeeName: string;
  name: string;
  description: string;
  componentType: PayrollComponentType;
  valueType: PayrollValueType;
  value: number;
  isActive: boolean;
  dateCreated: string;
  createdByName: string;
}

export interface PayrollPreviewItem {
  source: string;
  componentType: PayrollComponentType;
  amount: number;
}

export interface PayrollPreview {
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  salaryBandName: string;
  currency: string;
  grossSalary: number;
  totalAdditions: number;
  totalDeductions: number;
  netPay: number;
  additions: PayrollPreviewItem[];
  deductions: PayrollPreviewItem[];
}

// ==========================================
// Audit DTOs
// ==========================================

export interface FieldChange {
  field: string;
  oldValue: string;
  newValue: string;
}

export interface AuditLog {
  id: string;
  entityName: string;
  entityId: string;
  action: AuditAction;
  performedBy: string;
  performedByName: string;
  timestamp: string;
  fieldChanges: FieldChange[];
  summary: string;
  ipAddress: string;
  userAgent: string;
}

export interface AuditStatistics {
  totalCount: number;
  createCount: number;
  updateCount: number;
  deleteCount: number;
  restoreCount: number;
}

// ==========================================
// Material Items DTOs
// ==========================================

export interface CreateMaterialItem {
  name: string;
  category: MaterialCategory;
  unitOfMeasure: UnitOfMeasure;
  unitPrice: number;
  description?: string;
}

export interface UpdateMaterialItem {
  name?: string;
  category?: MaterialCategory;
  unitOfMeasure?: UnitOfMeasure;
  unitPrice?: number;
  description?: string;
  isActive?: boolean;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: MaterialCategory;
  unitOfMeasure: UnitOfMeasure;
  unitPrice: number;
  description: string;
  isActive: boolean;
  dateCreated: string;
}

// ==========================================
// Material Adjustment Rules DTOs
// ==========================================

export interface CreateAdjustmentRule {
  suitTypeComponentId: string;
  materialItemId: string;
  measurementKey: string;
  operator: ComparisonOperator;
  thresholdValue: number;
  thresholdUpperValue?: number;
  quantityAdjustment: number;
  priority?: number;
  description?: string;
}

export type UpdateAdjustmentRule = CreateAdjustmentRule;

export interface AdjustmentRule {
  id: string;
  suitTypeComponentId: string;
  componentName: string;
  materialItemId: string;
  materialName: string;
  measurementKey: string;
  operator: ComparisonOperator;
  thresholdValue: number;
  thresholdUpperValue?: number;
  quantityAdjustment: number;
  priority: number;
  description: string;
  isActive: boolean;
}

// ==========================================
// Suit Types DTOs
// ==========================================

export interface CreateSuitType {
  name: string;
  description?: string;
}

export interface UpdateSuitType {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateSuitTypeComponent {
  suitTypeId: string;
  componentName: string;
  description?: string;
  sortOrder?: number;
}

export interface CreateComponentMaterialTemplate {
  suitTypeComponentId: string;
  materialItemId: string;
  defaultQuantity: number;
  notes?: string;
}

export interface SuitTypeMaterialTemplate {
  id: string;
  materialItemId: string;
  materialName: string;
  materialCategory: string;
  unitOfMeasure: string;
  defaultQuantity: number;
  unitPrice: number;
  notes: string;
}

export interface SuitTypeComponent {
  id: string;
  componentName: string;
  description: string;
  sortOrder: number;
  materialTemplates: SuitTypeMaterialTemplate[];
}

export interface SuitType {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  components: SuitTypeComponent[];
  dateCreated: string;
}

// ==========================================
// Suit Orders DTOs
// ==========================================

export interface CreateSuitOrder {
  customerId: string;
  suitTypeId: string;
  assignedEmployeeId?: string;
  deadline?: string;
  notes?: string;
}

export interface SubmitMeasurements {
  suitOrderId: string;
  componentMeasurements: {
    componentName: string;
    measurements: {
      measurementKey: string;
      measurementValue: number;
      unit: string;
      notes?: string;
    }[];
  }[];
}

export interface AdjustMaterialLine {
  materialLineId: string;
  actualQuantity?: number;
  actualUnitPrice?: number;
  materialSource?: MaterialSource;
  notes?: string;
}

export interface SuitOrderMaterialLine {
  id: string;
  materialItemId: string;
  materialName: string;
  materialCategory: string;
  unitOfMeasure: string;
  estimatedQuantity: number;
  estimatedUnitPrice: number;
  estimatedTotal: number;
  actualQuantity?: number;
  actualUnitPrice?: number;
  actualTotal?: number;
  effectiveQuantity: number;
  effectiveUnitPrice: number;
  effectiveTotal: number;
  isAdjusted: boolean;
  materialSource: MaterialSource;
  costToCompany: number;
  notes: string;
}

export interface SuitOrderComponent {
  id: string;
  componentName: string;
  subtotal: number;
  sortOrder: number;
  notes: string;
  materials: SuitOrderMaterialLine[];
}

export interface SuitOrderMeasurementEntry {
  id: string;
  measurementKey: string;
  measurementValue: number;
  unit: string;
  notes: string;
}

export interface SuitOrderMeasurementGroup {
  componentName: string;
  entries: SuitOrderMeasurementEntry[];
}

export interface SuitOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  suitTypeId: string;
  suitTypeName: string;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  status: OrderStatus;
  estimatedCost: number;
  finalCost: number;
  amountPaid: number;
  balanceDue: number;
  deadline?: string;
  completionDate?: string;
  deliveryDate?: string;
  notes: string;
  components: SuitOrderComponent[];
  measurements: SuitOrderMeasurementGroup[];
  dateCreated: string;
  createdByName: string;
}

export interface SuitOrderStatistics {
  draftCount: number;
  measuredCount: number;
  estimatedCount: number;
  approvedCount: number;
  assignedCount: number;
  inProgressCount: number;
  completedCount: number;
  deliveredCount: number;
  cancelledCount: number;
}

// ==========================================
// Dashboard Analytics DTOs
// ==========================================

export type DashboardAnalyticsSection =
  | "OVERVIEW"
  | "USERS"
  | "EMPLOYEES"
  | "ORDERS"
  | "AUDIT"
  | "RECENT_AUDIT_EVENTS";

export interface DashboardOverviewMetrics {
  totalUsers: number;
  totalEmployees: number;
  totalCustomers: number;
  totalJobs: number;
  totalSalaryBands: number;
  totalMaterialItems: number;
  totalAdjustmentRules: number;
  totalSuitTypes: number;
  totalSuitOrders: number;
  totalAuditEvents: number;
  accountCoveragePercent: number;
  workforceStabilityPercent: number;
  policyAlerts: number;
}

export interface DashboardUserDistribution {
  totalUsers: number;
  adminCount: number;
  managerCount: number;
  workerCount: number;
}

export interface DashboardEmployeeDistribution {
  totalEmployees: number;
  activeCount: number;
  onLeaveCount: number;
  suspendedCount: number;
  terminatedCount: number;
  activeWorkforceCount: number;
}

export interface DashboardOrderPipeline {
  totalOrders: number;
  draftCount: number;
  measuredCount: number;
  estimatedCount: number;
  approvedCount: number;
  assignedCount: number;
  inProgressCount: number;
  completedCount: number;
  deliveredCount: number;
  cancelledCount: number;
  openOrders: number;
  closedOrders: number;
}

export interface DashboardAuditActions {
  totalEvents: number;
  createCount: number;
  updateCount: number;
  deleteCount: number;
  restoreCount: number;
}

export interface DashboardRecentAuditEvent {
  id: string;
  action: AuditAction;
  entityName: string;
  summary: string;
  performedByName: string;
  timestamp: string;
}

export interface DashboardAnalyticsResponse {
  generatedAt: string;
  includedSections: DashboardAnalyticsSection[];
  overview?: DashboardOverviewMetrics;
  users?: DashboardUserDistribution;
  employees?: DashboardEmployeeDistribution;
  orders?: DashboardOrderPipeline;
  audit?: DashboardAuditActions;
  recentAuditEvents?: DashboardRecentAuditEvent[];
}

// ==========================================
// Pagination
// ==========================================

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
