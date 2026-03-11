export const Role = {
  ADMIN: "ADMIN",
  DONOR: "DONOR",
  HOSPITAL: "HOSPITAL",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const UserStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  SUSPENDED: "SUSPENDED",
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export const EntityStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export type EntityStatus = (typeof EntityStatus)[keyof typeof EntityStatus];

export const EligibilityStatus = {
  ELIGIBLE: "ELIGIBLE",
  TEMPORARILY_INELIGIBLE: "TEMPORARILY_INELIGIBLE",
  PERMANENTLY_INELIGIBLE: "PERMANENTLY_INELIGIBLE",
} as const;

export type EligibilityStatus =
  (typeof EligibilityStatus)[keyof typeof EligibilityStatus];

export const BloodGroup = {
  A: "A",
  B: "B",
  AB: "AB",
  O: "O",
} as const;

export type BloodGroup = (typeof BloodGroup)[keyof typeof BloodGroup];

export const RhFactor = {
  POSITIVE: "POSITIVE",
  NEGATIVE: "NEGATIVE",
} as const;

export type RhFactor = (typeof RhFactor)[keyof typeof RhFactor];

export const ComponentType = {
  WHOLE_BLOOD: "WHOLE_BLOOD",
  RED_CELLS: "RED_CELLS",
  PLASMA: "PLASMA",
  PLATELETS: "PLATELETS",
} as const;

export type ComponentType = (typeof ComponentType)[keyof typeof ComponentType];

export const BloodUnitStatus = {
  AVAILABLE: "AVAILABLE",
  RESERVED: "RESERVED",
  ISSUED: "ISSUED",
  EXPIRED: "EXPIRED",
  DISCARDED: "DISCARDED",
} as const;

export type BloodUnitStatus =
  (typeof BloodUnitStatus)[keyof typeof BloodUnitStatus];

export const RequestPriority = {
  NORMAL: "NORMAL",
  HIGH: "HIGH",
  EMERGENCY: "EMERGENCY",
} as const;

export type RequestPriority =
  (typeof RequestPriority)[keyof typeof RequestPriority];

export const RequestStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  FULFILLED: "FULFILLED",
  CANCELLED: "CANCELLED",
} as const;

export type RequestStatus = (typeof RequestStatus)[keyof typeof RequestStatus];

export const AlertPriority = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
} as const;

export type AlertPriority = (typeof AlertPriority)[keyof typeof AlertPriority];

export const AlertStatus = {
  ACTIVE: "ACTIVE",
  RESOLVED: "RESOLVED",
  CANCELLED: "CANCELLED",
} as const;

export type AlertStatus = (typeof AlertStatus)[keyof typeof AlertStatus];
