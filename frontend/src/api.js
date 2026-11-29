import axios from 'axios';

const API_BASE_URL = import.meta.env.DEV
  ? '/api'
  : (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const getHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getShipments = async () => {
  const response = await api.get('/shipments');
  return response.data;
};

export const getShipmentDetails = async (shipmentId) => {
  const response = await api.get(`/shipments/${shipmentId}`);
  return response.data;
};

export const getAuditTrail = async (shipmentId) => {
  const response = await api.get(`/audit/${shipmentId}`);
  return response.data;
};

export const uploadDocuments = async (formData) => {
  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const extractDocuments = async (shipmentId) => {
  const formData = new FormData();
  formData.append('shipment_id', shipmentId);
  const response = await api.post('/extract', formData);
  return response.data;
};

export const runWorkflow = async (shipmentId) => {
  const formData = new FormData();
  formData.append('shipment_id', shipmentId);
  const response = await api.post('/workflow/run', formData);
  return response.data;
};

export const resumeWorkflow = async ({ shipmentId, decision, reviewerName, notes, selectedHsCode, overrideGrossWeightKg }) => {
  const formData = new FormData();
  formData.append('shipment_id', shipmentId);
  formData.append('decision', decision);
  formData.append('reviewer_name', reviewerName);
  if (notes) formData.append('notes', notes);
  if (selectedHsCode) formData.append('selected_hs_code', selectedHsCode);
  if (overrideGrossWeightKg !== undefined && overrideGrossWeightKg !== null) {
    formData.append('override_gross_weight_kg', overrideGrossWeightKg);
  }
  const response = await api.post('/workflow/resume', formData);
  return response.data;
};

export const submitApproval = async (shipmentId, decisionData) => {
  const response = await api.post(`/approve?shipment_id=${shipmentId}`, decisionData);
  return response.data;
};

export const generateXML = async (shipmentId, reviewerName = 'Licensed Customs Broker') => {
  const formData = new FormData();
  formData.append('shipment_id', shipmentId);
  formData.append('reviewer_name', reviewerName);
  const response = await api.post('/generate-xml', formData);
  return response.data;
};

export const getDownloadXMLUrl = (shipmentId) => {
  return `${API_BASE_URL}/shipments/${shipmentId}/xml`;
};

export const getDocumentUrl = (shipmentId, docType) => {
  return `${API_BASE_URL}/shipments/${shipmentId}/document/${docType}`;
};

export const getSamplePDFUrl = (docType) => {
  return `${API_BASE_URL}/demo/sample-pdf/${docType}`;
};

export const deleteShipment = async (shipmentId) => {
  const response = await api.delete(`/shipments/${shipmentId}`);
  return response.data;
};

export const loadDemoPreset = async (presetName) => {
  const formData = new FormData();
  formData.append('preset', presetName);
  const response = await api.post('/demo/load-preset', formData);
  return response.data;
};

export default api;
