import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminService, unwrapRecord } from '../services/api.js';
import { AdminNotice, AdminPageHeader, AdminState } from '../components/AdminUI.jsx';
import { RichContent } from '../components/RichContent.jsx';
import { RichTextEditor } from '../components/RichTextEditor.jsx';

const emptyForm = {
  title: '', slug: '', summary: '', description: '', provider: '', providerUrl: '',
  destination: '', eligibleNationalities: '', studyLevel: '', fieldsOfStudy: '',
  eligibility: '', academicRequirements: '', fundingType: '', fundingDetails: '', requiredDocuments: '',
  applicationInstructions: '', deadline: '', officialUrl: '', applicationUrl: '',
  verificationNotes: '', verificationEvidenceUrl: '',
};

const textValue = (value) => Array.isArray(value) ? value.join('\n') : value || '';
function toForm(record = {}) {
  return Object.fromEntries(Object.entries(emptyForm).map(([key]) => {
    let value = record[key];
    if (key === 'eligibleNationalities') value = record.eligibleNationalities || record.nationalityEligibility;
    if (key === 'fieldsOfStudy') value = record.fieldsOfStudy || record.fields;
    if (key === 'fundingDetails') value = record.fundingDetails || record.fundingCoverage;
    if (key === 'officialUrl') value = record.officialUrl || record.sourceUrl;
    if (key === 'deadline' && value) value = String(value).slice(0, 10);
    return [key, textValue(value)];
  }));
}

function FormField({ label, name, value, onChange, required = false, type = 'text', placeholder = '' }) {
  return <label className="admin-form-field">{label}{type === 'textarea' ? <textarea name={name} value={value} onChange={onChange} required={required} rows={4} placeholder={placeholder} /> : <input name={name} type={type} value={value} onChange={onChange} required={required} placeholder={placeholder} />}</label>;
}

export function AdminScholarshipFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState(editing ? 'loading' : 'ready');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeKind, setNoticeKind] = useState('error');
  const [preview, setPreview] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!editing) return;
    let live = true;
    adminService.scholarship(id).then((response) => {
      if (live) { setForm(toForm(unwrapRecord(response))); setState('ready'); }
    }).catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [editing, id, refresh]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    const mode = event.nativeEvent.submitter?.value || 'draft';
    const payload = { ...form, status: mode === 'submit' ? 'submitted' : 'draft' };
    for (const key of ['eligibleNationalities', 'fieldsOfStudy', 'requiredDocuments']) {
      payload[key] = form[key].split('\n').map((line) => line.trim()).filter(Boolean);
    }
    setBusy(true);
    setNotice('');
    try {
      if (editing) await adminService.updateScholarship(id, payload);
      else await adminService.createScholarship(payload);
      setNoticeKind('success');
      setNotice(mode === 'submit' ? 'Scholarship submitted for verification.' : 'Draft saved successfully.');
      window.setTimeout(() => navigate(mode === 'submit' ? '/admin/verification' : '/admin/scholarships'), 600);
    } catch (error) {
      setNoticeKind('error');
      setNotice(error.message || 'We could not save this scholarship. Check the fields and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (state !== 'ready') return <div className="admin-page"><AdminState state={state} onRetry={() => { setState('loading'); setRefresh((n) => n + 1); }} /></div>;
  return <div className="admin-page">
    <AdminPageHeader eyebrow="Scholarship content" title={editing ? 'Edit scholarship' : 'Add scholarship'} description="Add clear, sourced information. Missing details can be left blank until confirmed." action={<Link className="admin-back-link" to="/admin/scholarships">← Back to scholarships</Link>} />
    <AdminNotice notice={notice} kind={noticeKind} />
    <form className="admin-scholarship-form" onSubmit={submit}>
      {preview && <section className="admin-preview"><span className="eyebrow">Preview</span><h2>{form.title || 'Scholarship title'}</h2><p>{form.provider || 'Provider'} · {form.destination || 'Destination not listed'}</p><RichContent html={form.summary || form.description} /><div><b>Study level:</b> {form.studyLevel || 'Not listed'} <b>Funding:</b> {form.fundingDetails || 'Not listed'} <b>Deadline:</b> {form.deadline || 'Not listed'}</div></section>}
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>01</span><div><h2>Basic information</h2><p>Identify the opportunity and provide a concise introduction.</p></div></div><div className="admin-form-grid"><FormField label="Scholarship title" name="title" value={form.title} onChange={handleChange} required /><FormField label="URL slug" name="slug" value={form.slug} onChange={handleChange} placeholder="Leave blank to create one from the title" /><RichTextEditor label="Short summary" value={form.summary} onChange={(value) => setForm((current) => ({ ...current, summary: value }))} /><RichTextEditor label="Full description" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>02</span><div><h2>Provider information</h2><p>Use the provider’s public name and official website.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Provider name" name="provider" value={form.provider} onChange={handleChange} required /><FormField label="Provider website" name="providerUrl" value={form.providerUrl} onChange={handleChange} type="url" /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>03</span><div><h2>Destination and eligibility</h2><p>List known eligibility details. Do not infer missing requirements.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Destination country or region" name="destination" value={form.destination} onChange={handleChange} /><FormField label="Eligible nationalities (one per line)" name="eligibleNationalities" value={form.eligibleNationalities} onChange={handleChange} type="textarea" /><RichTextEditor label="Eligibility details" value={form.eligibility} onChange={(value) => setForm((current) => ({ ...current, eligibility: value }))} /><FormField label="Study level" name="studyLevel" value={form.studyLevel} onChange={handleChange} placeholder="e.g. Undergraduate" /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>04</span><div><h2>Academic requirements</h2><p>Include fields of study and known academic conditions.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Fields of study (one per line)" name="fieldsOfStudy" value={form.fieldsOfStudy} onChange={handleChange} type="textarea" /><FormField label="Academic requirements" name="academicRequirements" value={form.academicRequirements} onChange={handleChange} type="textarea" /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>05</span><div><h2>Funding information</h2><p>Describe the coverage using the provider’s published details.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Funding type" name="fundingType" value={form.fundingType} onChange={handleChange} placeholder="e.g. Full funding, partial funding" /><RichTextEditor label="Funding coverage and details" value={form.fundingDetails} onChange={(value) => setForm((current) => ({ ...current, fundingDetails: value }))} /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>06</span><div><h2>Documents and instructions</h2><p>Record application materials and steps from the official source.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Required documents (one per line)" name="requiredDocuments" value={form.requiredDocuments} onChange={handleChange} type="textarea" /><RichTextEditor label="Application instructions" value={form.applicationInstructions} onChange={(value) => setForm((current) => ({ ...current, applicationInstructions: value }))} /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>07</span><div><h2>Important dates</h2><p>Use the date shown by the opportunity provider.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Application deadline" name="deadline" value={form.deadline} onChange={handleChange} type="date" /></div></section>
      <section className="admin-form-section"><div className="admin-form-section-heading"><span>08</span><div><h2>Official links and verification</h2><p>Keep source links available for reviewers and students.</p></div></div><div className="admin-form-grid admin-form-grid--two"><FormField label="Official scholarship source URL" name="officialUrl" value={form.officialUrl} onChange={handleChange} type="url" /><FormField label="Application URL" name="applicationUrl" value={form.applicationUrl} onChange={handleChange} type="url" /><FormField label="Verification notes" name="verificationNotes" value={form.verificationNotes} onChange={handleChange} type="textarea" /><FormField label="Verification evidence URL" name="verificationEvidenceUrl" value={form.verificationEvidenceUrl} onChange={handleChange} type="url" /></div></section>
      <div className="admin-form-actions"><button className="button button--outline-navy" type="button" onClick={() => setPreview((value) => !value)}>{preview ? 'Hide preview' : 'Preview'}</button><span /><button className="button button--outline-navy" type="submit" name="saveMode" value="draft" disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button className="button button--navy" type="submit" name="saveMode" value="submit" disabled={busy}>{busy ? 'Saving…' : 'Submit for verification'}</button></div>
    </form>
  </div>;
}
