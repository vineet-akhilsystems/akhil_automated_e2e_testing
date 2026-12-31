import type { Page } from '@playwright/test';

export type Case = { id: string; title: string; action: string; enabled?: boolean; target?: string; input: Record<string, string> };
export type Ctx = { page: Page; c: Case; target: string; done: (name: string) => Promise<void>; defect: (what: string) => void };
/** target holds the document number handed on by the case named in c.target. Every step starts on PO Requisition in Central Store. */
export type Step = { expected: string; run: (ctx: Ctx) => Promise<{ indentNo: string; actual: string }> };
