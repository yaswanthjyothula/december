import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  loadPlatformState,
  savePlatformState,
  resetPlatformState,
} from '../services/mockDataService';
import {
  fetchUsersApi,
  createUserApi,
  updateUserApi,
  deleteUserApi,
  fetchDeliveryRequestsApi,
  createDeliveryRequestApi,
  updateDeliveryRequestApi,
  fetchAuditLogsApi,
  resetSystemApi,
  getShipments,
} from '../api';
import {
  compareShipmentDocuments,
  suggestHsClassification,
  screenEntitiesAgainstDemoWatchlist,
  buildDemoDeclarationXml,
  extractMockDocumentPayload,
} from '../services/complianceService';
import { DEFAULT_DEPARTMENT_PERMISSIONS } from '../config/permissions';
import { ROLES, DEPARTMENTS } from '../config/roles';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [state, setState] = useState(() => loadPlatformState());

  const commit = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      savePlatformState(next);
      return next;
    });
  }, []);

  const refreshFromBackend = useCallback(async () => {
    try {
      const [uRes, reqRes, shpRes, logRes] = await Promise.allSettled([
        fetchUsersApi(),
        fetchDeliveryRequestsApi(),
        getShipments(),
        fetchAuditLogsApi(100),
      ]);

      commit((prev) => {
        const next = structuredClone(prev);
        if (uRes.status === 'fulfilled' && Array.isArray(uRes.value) && uRes.value.length > 0) {
          next.users = uRes.value;
        }
        if (reqRes.status === 'fulfilled' && Array.isArray(reqRes.value)) {
          next.deliveryRequests = reqRes.value;
        }
        if (shpRes.status === 'fulfilled' && Array.isArray(shpRes.value)) {
          // Merge backend shipments with any local rich metadata
          const backendList = shpRes.value.map((s) => ({
            id: s.shipment_id,
            shipment_id: s.shipment_id,
            shipper: s.shipper_name || 'Shipper',
            consignee: s.consignee_name || 'Consignee',
            productDescription: s.product_description || 'Cargo Order',
            status: s.status,
            riskScore: s.overall_risk_score,
            overall_risk_score: s.overall_risk_score,
            createdAt: s.created_at,
            approvalStatus: s.approval_status,
            has_xml: s.has_xml,
            totalValue: 5000,
          }));
          next.shipments = backendList;
        }
        if (logRes.status === 'fulfilled' && Array.isArray(logRes.value)) {
          next.auditLogs = logRes.value;
        }
        return next;
      });
    } catch (err) {
      console.warn('Real-time database sync warning:', err);
    }
  }, [commit]);

  // Initial and periodic real-time sync with database
  useEffect(() => {
    refreshFromBackend();
    const interval = setInterval(refreshFromBackend, 4000);
    return () => clearInterval(interval);
  }, [refreshFromBackend]);

  const appendAudit = (draft, { actor, role, category, entityId, action, description }) => {
    draft.auditLogs = [
      {
        id: `aud_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        actor: actor || 'System',
        role: role || 'SYSTEM',
        category: category || 'GENERAL',
        entityId: entityId || 'PLATFORM',
        action,
        description,
      },
      ...draft.auditLogs,
    ];
  };

  // --- STAFF & USER MANAGEMENT ---
  const createStaffMember = async ({ name, email, employeeId, department, jobTitle, permissions, password }, actor) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!name?.trim() || !normalizedEmail || !employeeId?.trim()) {
      throw new Error('Name, email, and employee ID are required.');
    }
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const payload = {
      name: name.trim(),
      email: normalizedEmail,
      employeeId: employeeId.trim().toUpperCase(),
      password: password || 'Staff123!',
      role: ROLES.STAFF,
      department: department || DEPARTMENTS.CUSTOMS,
      jobTitle: jobTitle?.trim() || 'Trade Operations Specialist',
      phone: '+1 (312) 555-0150',
      company: 'TradeGuard Operations',
      active: true,
      permissions:
        Array.isArray(permissions) && permissions.length > 0
          ? [...permissions]
          : [...(DEFAULT_DEPARTMENT_PERMISSIONS[department] || [])],
    };

    let newStaff;
    try {
      newStaff = await createUserApi(payload);
    } catch {
      newStaff = { ...payload, id: `usr_staff_${Date.now().toString(36)}`, createdAt: new Date().toISOString() };
    }

    commit((prev) => {
      const next = structuredClone(prev);
      const exists = next.users.some((u) => u.id === newStaff.id);
      if (!exists) next.users.unshift(newStaff);
      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: ROLES.ADMIN,
        category: 'STAFF',
        entityId: newStaff.employeeId,
        action: 'STAFF_ACCOUNT_CREATED',
        description: `Created staff account for ${newStaff.name} (${newStaff.department}) with ${newStaff.permissions.length} permissions.`,
      });
      return next;
    });

    refreshFromBackend();
    return newStaff;
  };

  const createCustomerAccount = async ({ name, email, password, company, phone, address }, actor) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!name?.trim() || !normalizedEmail || !password) {
      throw new Error('Name, email, and password are required.');
    }
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const payload = {
      name: name.trim(),
      email: normalizedEmail,
      password: password || '12345',
      role: ROLES.CUSTOMER,
      department: null,
      jobTitle: 'Customer Account',
      phone: (phone || '').trim(),
      company: (company || '').trim() || 'Independent Shipper',
      address: (address || '').trim(),
      active: true,
      permissions: [],
    };

    let newCust;
    try {
      newCust = await createUserApi(payload);
    } catch {
      newCust = { ...payload, id: `usr_cust_${Date.now().toString(36)}`, createdAt: new Date().toISOString() };
    }

    commit((prev) => {
      const next = structuredClone(prev);
      const exists = next.users.some((u) => u.id === newCust.id);
      if (!exists) next.users.unshift(newCust);
      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: ROLES.ADMIN,
        category: 'CUSTOMER',
        entityId: newCust.id,
        action: 'CUSTOMER_ACCOUNT_CREATED',
        description: `Created customer account for ${newCust.name} (${newCust.email}).`,
      });
      return next;
    });

    refreshFromBackend();
    return newCust;
  };

  const updateStaffMember = async (userId, updates, actor) => {
    try {
      await updateUserApi(userId, updates);
    } catch (e) {
      console.warn('Backend user update fallback:', e);
    }

    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.users.findIndex((u) => u.id === userId);
      if (idx === -1) return prev;
      const target = next.users[idx];
      const prevPerms = JSON.stringify(target.permissions || []);
      const prevDept = target.department;

      next.users[idx] = {
        ...target,
        ...updates,
      };

      const changedPerms = JSON.stringify(next.users[idx].permissions || []) !== prevPerms;
      const changedDept = next.users[idx].department !== prevDept;

      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: ROLES.ADMIN,
        category: 'PERMISSION',
        entityId: next.users[idx].employeeId || userId,
        action: changedPerms || changedDept ? 'STAFF_PERMISSIONS_UPDATED' : 'STAFF_PROFILE_UPDATED',
        description: `Updated ${next.users[idx].name}: department=${next.users[idx].department}, active=${next.users[idx].active}, permissions=${(next.users[idx].permissions || []).length}.`,
      });
      return next;
    });

    refreshFromBackend();
  };

  const deleteUser = async (userId, actor) => {
    try {
      await deleteUserApi(userId);
    } catch (e) {
      console.warn('Backend user delete fallback:', e);
    }

    commit((prev) => {
      const next = structuredClone(prev);
      const target = next.users.find((u) => u.id === userId);
      next.users = next.users.filter((u) => u.id !== userId);
      if (target) {
        appendAudit(next, {
          actor: actor?.name || 'Admin',
          role: ROLES.ADMIN,
          category: 'USER',
          entityId: userId,
          action: 'USER_DELETED',
          description: `Deleted user ${target.name} (${target.email}).`,
        });
      }
      return next;
    });

    refreshFromBackend();
  };

  const updateUserProfile = (userId, updates) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.users.findIndex((u) => u.id === userId);
      if (idx === -1) return prev;
      // Enforce staff cannot self-modify role, department, or permissions
      const { role: _r, department: _d, permissions: _p, active: _a, ...safeUpdates } = updates;
      next.users[idx] = { ...next.users[idx], ...safeUpdates };
      appendAudit(next, {
        actor: next.users[idx].name,
        role: next.users[idx].role,
        category: 'USER',
        entityId: userId,
        action: 'PROFILE_UPDATED',
        description: `${next.users[idx].name} updated personal contact details.`,
      });
      return next;
    });
  };

  // --- DELIVERY REQUESTS ---
  const submitDeliveryRequest = async (payload, customer) => {
    const reqRef = `TG-REQ-2026-${Math.floor(500 + Math.random() * 499)}`;
    const newReq = {
      id: reqRef,
      customerId: customer?.id || 'usr_guest',
      customerName: payload.fullName,
      customerEmail: payload.email,
      customerPhone: payload.phone,
      company: customer?.company || payload.company || 'Direct Customer',
      pickup: payload.pickup,
      recipient: payload.recipient,
      packageInfo: payload.packageInfo,
      supportingDocs: payload.supportingDocs || [],
      status: 'Request Submitted',
      assignedDepartment: null,
      assignedStaffId: null,
      notes: 'Submitted via delivery request portal. Pending administrative review.',
    };

    let savedReq;
    try {
      savedReq = await createDeliveryRequestApi(newReq);
    } catch {
      savedReq = { ...newReq, submittedAt: new Date().toISOString() };
    }

    commit((prev) => {
      const next = structuredClone(prev);
      next.deliveryRequests.unshift(savedReq);
      appendAudit(next, {
        actor: payload.fullName,
        role: customer?.role || ROLES.CUSTOMER,
        category: 'REQUEST',
        entityId: savedReq.id,
        action: 'DELIVERY_REQUEST_SUBMITTED',
        description: `Submitted delivery request ${savedReq.id} (${payload.pickup.city}, ${payload.pickup.country} -> ${payload.recipient.city}, ${payload.recipient.country}).`,
      });
      return next;
    });

    refreshFromBackend();
    return savedReq;
  };

  const updateDeliveryRequest = (requestId, updates, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.deliveryRequests.findIndex((r) => r.id === requestId);
      if (idx === -1) return prev;
      next.deliveryRequests[idx] = { ...next.deliveryRequests[idx], ...updates };
      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: actor?.role || ROLES.ADMIN,
        category: 'REQUEST',
        entityId: requestId,
        action: 'DELIVERY_REQUEST_UPDATED',
        description: `Updated request ${requestId} status to ${next.deliveryRequests[idx].status}.`,
      });
      return next;
    });
  };

  const convertRequestToShipment = (requestId, { customsStaffId, logisticsStaffId }, actor) => {
    const req = state.deliveryRequests.find((r) => r.id === requestId);
    if (!req) throw new Error('Delivery request not found.');
    if (req.linkedShipmentId) return state.shipments.find((s) => s.id === req.linkedShipmentId);

    const shpId = `TG-SHP-2026-${Math.floor(100 + Math.random() * 899)}`;
    const hsSuggestion = suggestHsClassification(req.packageInfo.description);
    const sanctions = screenEntitiesAgainstDemoWatchlist({
      shipper: req.customerName,
      consignee: req.recipient.name,
    });

    const newShipment = {
      id: shpId,
      requestId: req.id,
      customerId: req.customerId,
      customerName: req.customerName,
      shipper: req.company || req.customerName,
      consignee: req.recipient.name,
      origin: `${req.pickup.city}, ${req.pickup.country}`,
      destination: `${req.recipient.city}, ${req.recipient.country}`,
      productDescription: req.packageInfo.description,
      quantity: Number(req.packageInfo.quantity) || 1,
      unit: 'PCS',
      currency: 'USD',
      totalValue: Math.max(1200, (Number(req.packageInfo.weightKg) || 100) * 24),
      incoterm: 'FOB',
      vessel: 'PENDING CARRIER BOOKING',
      trackingStatus: 'Approved',
      complianceStatus: 'PENDING_DOCUMENTS',
      assignedCustomsId: customsStaffId || 'usr_customs',
      assignedLogisticsId: logisticsStaffId || 'usr_logistics',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      documents: {
        invoice: null,
        packingList: null,
        billOfLading: null,
      },
      discrepancies: [],
      hsClassification: hsSuggestion,
      sanctionsScreening: sanctions,
      complianceNotes: [],
      milestones: [
        {
          status: 'Request Submitted',
          timestamp: req.submittedAt,
          location: 'Customer Portal',
          note: `Request ${req.id} submitted.`,
        },
        {
          status: 'Approved',
          timestamp: new Date().toISOString(),
          location: 'TradeGuard Operations',
          note: `Approved and converted to shipment ${shpId}.`,
        },
      ],
      declarationDemoXml: null,
    };

    commit((prev) => {
      const next = structuredClone(prev);
      const rIdx = next.deliveryRequests.findIndex((r) => r.id === requestId);
      if (rIdx !== -1) {
        next.deliveryRequests[rIdx].status = 'Approved';
        next.deliveryRequests[rIdx].linkedShipmentId = shpId;
        next.deliveryRequests[rIdx].assignedStaffId = customsStaffId || logisticsStaffId || null;
      }
      next.shipments.unshift(newShipment);
      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: actor?.role || ROLES.ADMIN,
        category: 'SHIPMENT',
        entityId: shpId,
        action: 'REQUEST_CONVERTED_TO_SHIPMENT',
        description: `Approved delivery request ${req.id} and created shipment ${shpId} assigned to Customs & Logistics.`,
      });
      return next;
    });

    return newShipment;
  };

  // --- SHIPMENTS & COMPLIANCE ---
  const createOrUpdateShipment = (shipmentPayload, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.shipments.findIndex((s) => s.id === shipmentPayload.id);
      if (idx === -1) {
        next.shipments.unshift({
          ...shipmentPayload,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        appendAudit(next, {
          actor: actor?.name || 'Admin',
          role: actor?.role || ROLES.ADMIN,
          category: 'SHIPMENT',
          entityId: shipmentPayload.id,
          action: 'SHIPMENT_CREATED',
          description: `Created shipment ${shipmentPayload.id} (${shipmentPayload.origin} -> ${shipmentPayload.destination}).`,
        });
      } else {
        next.shipments[idx] = {
          ...next.shipments[idx],
          ...shipmentPayload,
          updatedAt: new Date().toISOString(),
        };
        appendAudit(next, {
          actor: actor?.name || 'Admin',
          role: actor?.role || ROLES.ADMIN,
          category: 'SHIPMENT',
          entityId: shipmentPayload.id,
          action: 'SHIPMENT_UPDATED',
          description: `Updated shipment ${shipmentPayload.id} details / staff assignment.`,
        });
      }
      return next;
    });
  };

  const uploadAndExtractShipmentDoc = (shipmentId, docType, fileName, customExtracted, actor) => {
    const target = state.shipments.find((s) => s.id === shipmentId);
    if (!target) throw new Error('Shipment not found.');

    const docRecord = customExtracted
      ? {
          fileName,
          docNumber: `${docType.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
          uploadedAt: new Date().toISOString(),
          pageCount: 1,
          extracted: customExtracted,
        }
      : extractMockDocumentPayload({ fileName, docType, shipment: target });

    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.shipments.findIndex((s) => s.id === shipmentId);
      if (idx === -1) return prev;
      const shp = next.shipments[idx];
      shp.documents = { ...shp.documents, [docType]: docRecord };
      shp.discrepancies = compareShipmentDocuments(shp.documents);
      shp.hsClassification = suggestHsClassification(
        shp.documents.invoice?.extracted?.productDescription || shp.productDescription
      );
      shp.sanctionsScreening = screenEntitiesAgainstDemoWatchlist({
        shipper: shp.documents.invoice?.extracted?.shipper || shp.shipper,
        consignee: shp.documents.invoice?.extracted?.consignee || shp.consignee,
      });
      shp.complianceStatus =
        shp.discrepancies.length > 0 ? 'DISCREPANCY_FLAGGED' : 'READY_FOR_REVIEW';
      shp.updatedAt = new Date().toISOString();

      appendAudit(next, {
        actor: actor?.name || 'Compliance User',
        role: actor?.role || ROLES.STAFF,
        category: 'DOCUMENT',
        entityId: shipmentId,
        action: 'DOCUMENT_EXTRACTED_AND_COMPARED',
        description: `Uploaded ${docType} (${fileName}) for ${shipmentId}. Deterministic auditor found ${shp.discrepancies.length} discrepancy(ies).`,
      });
      return next;
    });
  };

  const submitComplianceDecision = (
    shipmentId,
    { decision, approvedHsCode, reconciledGrossWeightKg, sanctionsDecision, note },
    actor
  ) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.shipments.findIndex((s) => s.id === shipmentId);
      if (idx === -1) return prev;
      const shp = next.shipments[idx];

      if (approvedHsCode) {
        shp.hsClassification.approvedCode = approvedHsCode;
        shp.hsClassification.reviewStatus = decision === 'APPROVED' ? 'Approved' : 'Reviewed';
      }

      if (sanctionsDecision && shp.sanctionsScreening?.parties) {
        shp.sanctionsScreening.parties = shp.sanctionsScreening.parties.map((p) => ({
          ...p,
          decision: p.riskLevel === 'Low' ? 'Cleared' : sanctionsDecision,
        }));
        if (sanctionsDecision === 'Cleared after Manual Review') {
          shp.sanctionsScreening.status = 'CLEARED';
        }
      }

      if (note?.trim()) {
        shp.complianceNotes.push({
          id: `cn_${Date.now().toString(36)}`,
          author: `${actor?.name || 'Reviewer'} (${actor?.department || actor?.role || 'Staff'})`,
          timestamp: new Date().toISOString(),
          note: note.trim(),
        });
      }

      if (decision === 'APPROVED') {
        shp.complianceStatus = 'APPROVED';
        shp.discrepancies = (shp.discrepancies || []).map((d) => ({ ...d, resolved: true }));
        shp.declarationDemoXml = buildDemoDeclarationXml(shp, approvedHsCode, reconciledGrossWeightKg);
      } else if (decision === 'REJECTED') {
        shp.complianceStatus = 'REJECTED';
        shp.declarationDemoXml = null;
      } else {
        shp.complianceStatus = 'CLARIFICATION_REQUESTED';
      }

      shp.updatedAt = new Date().toISOString();

      appendAudit(next, {
        actor: actor?.name || 'Compliance Officer',
        role: actor?.role || ROLES.STAFF,
        category: 'COMPLIANCE',
        entityId: shipmentId,
        action: `COMPLIANCE_${decision}`,
        description: `Compliance decision '${decision}' recorded for ${shipmentId} (HS: ${approvedHsCode || shp.hsClassification?.suggestedCode || 'N/A'}).`,
      });
      return next;
    });
  };

  const addLogisticsUpdate = (shipmentId, { status, location, note, vessel }, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.shipments.findIndex((s) => s.id === shipmentId);
      if (idx === -1) return prev;
      const shp = next.shipments[idx];

      if (status) {
        shp.trackingStatus = status;
        shp.milestones.push({
          status,
          timestamp: new Date().toISOString(),
          location: location?.trim() || 'Operations Hub',
          note: note?.trim() || `Status updated to ${status}.`,
        });
      }
      if (vessel?.trim()) {
        shp.vessel = vessel.trim();
      }
      shp.updatedAt = new Date().toISOString();

      appendAudit(next, {
        actor: actor?.name || 'Logistics Staff',
        role: actor?.role || ROLES.STAFF,
        category: 'LOGISTICS',
        entityId: shipmentId,
        action: 'SHIPMENT_MILESTONE_RECORDED',
        description: `Shipment ${shipmentId} updated to '${status || shp.trackingStatus}' at ${location || 'Operations Hub'}.`,
      });
      return next;
    });
  };

  // --- INVOICES & BILLING ---
  const createOrUpdateInvoice = (invoiceData, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.invoices.findIndex((i) => i.id === invoiceData.id);
      if (idx === -1) {
        const newInv = {
          id: `INV-TG-2026-${Math.floor(200 + Math.random() * 799)}`,
          ...invoiceData,
          issuedAt: invoiceData.status === 'Issued' ? new Date().toISOString() : null,
          paidAt: invoiceData.status === 'Paid' ? new Date().toISOString() : null,
        };
        next.invoices.unshift(newInv);
        appendAudit(next, {
          actor: actor?.name || 'Billing',
          role: actor?.role || ROLES.STAFF,
          category: 'BILLING',
          entityId: newInv.id,
          action: 'INVOICE_CREATED',
          description: `Prepared invoice ${newInv.id} ($${Number(newInv.amount).toFixed(2)} ${newInv.currency}) with status ${newInv.status}.`,
        });
      } else {
        const existing = next.invoices[idx];
        const merged = { ...existing, ...invoiceData };
        if (invoiceData.status === 'Issued' && !existing.issuedAt) {
          merged.issuedAt = new Date().toISOString();
        }
        if (invoiceData.status === 'Paid' && !existing.paidAt) {
          merged.paidAt = new Date().toISOString();
          merged.paymentMethod = merged.paymentMethod || 'Wire / Bank Transfer';
        }
        next.invoices[idx] = merged;
        appendAudit(next, {
          actor: actor?.name || 'Billing',
          role: actor?.role || ROLES.STAFF,
          category: 'BILLING',
          entityId: merged.id,
          action: `INVOICE_${merged.status.toUpperCase()}`,
          description: `Updated invoice ${merged.id} status to ${merged.status}.`,
        });
      }
      return next;
    });
  };

  const submitInvoiceRequest = ({ shipmentId, type, message }, customer) => {
    const req = {
      id: `INVR-2026-${Math.floor(10 + Math.random() * 89)}`,
      customerId: customer.id,
      customerName: customer.name,
      shipmentId,
      type: type || 'Invoice Request',
      message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      response: null,
    };

    commit((prev) => {
      const next = structuredClone(prev);
      next.invoiceRequests.unshift(req);
      appendAudit(next, {
        actor: customer.name,
        role: ROLES.CUSTOMER,
        category: 'BILLING',
        entityId: req.id,
        action: 'CUSTOMER_INVOICE_REQUEST',
        description: `${customer.name} submitted ${req.type} for shipment ${shipmentId}.`,
      });
      return next;
    });
  };

  const resolveInvoiceRequest = (requestId, { status, response }, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      const idx = next.invoiceRequests.findIndex((r) => r.id === requestId);
      if (idx === -1) return prev;
      next.invoiceRequests[idx] = {
        ...next.invoiceRequests[idx],
        status: status || 'Resolved',
        response,
      };
      appendAudit(next, {
        actor: actor?.name || 'Billing Staff',
        role: actor?.role || ROLES.STAFF,
        category: 'BILLING',
        entityId: requestId,
        action: 'INVOICE_REQUEST_RESPONDED',
        description: `Responded to invoice inquiry ${requestId}.`,
      });
      return next;
    });
  };

  // --- SUPPORT TICKETS ---
  const submitSupportTicket = ({ subject, shipmentId, message }, customer) => {
    const ticket = {
      id: `SUP-2026-${Math.floor(20 + Math.random() * 79)}`,
      customerId: customer.id,
      customerName: customer.name,
      subject,
      shipmentId: shipmentId || null,
      message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      reply: null,
    };

    commit((prev) => {
      const next = structuredClone(prev);
      next.supportTickets.unshift(ticket);
      appendAudit(next, {
        actor: customer.name,
        role: ROLES.CUSTOMER,
        category: 'SUPPORT',
        entityId: ticket.id,
        action: 'SUPPORT_TICKET_CREATED',
        description: `Customer submitted support inquiry: ${subject}.`,
      });
      return next;
    });
    return ticket;
  };

  const updateSettings = (nextSettings, actor) => {
    commit((prev) => {
      const next = structuredClone(prev);
      next.settings = { ...next.settings, ...nextSettings };
      appendAudit(next, {
        actor: actor?.name || 'Admin',
        role: ROLES.ADMIN,
        category: 'SETTINGS',
        entityId: 'SYSTEM',
        action: 'SETTINGS_UPDATED',
        description: 'Updated TradeGuard platform thresholds and settings.',
      });
      return next;
    });
  };

  const resetAllDemoData = async () => {
    try {
      await resetSystemApi();
    } catch (e) {
      console.warn('Backend reset fallback:', e);
    }
    const fresh = resetPlatformState();
    setState(fresh);
    refreshFromBackend();
  };

  return (
    <AppDataContext.Provider
      value={{
        state,
        createStaffMember,
        createCustomerAccount,
        updateStaffMember,
        deleteUser,
        updateUserProfile,
        submitDeliveryRequest,
        updateDeliveryRequest,
        convertRequestToShipment,
        createOrUpdateShipment,
        uploadAndExtractShipmentDoc,
        submitComplianceDecision,
        addLogisticsUpdate,
        createOrUpdateInvoice,
        submitInvoiceRequest,
        resolveInvoiceRequest,
        submitSupportTicket,
        updateSettings,
        resetAllDemoData,
        refreshFromBackend,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
