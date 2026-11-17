export default function DeviceFormSection({ title, description, children }) {
  return <section className="infra-editor-section">
    <div className="infra-editor-section-heading"><h5>{title}</h5>{description && <p>{description}</p>}</div>
    <div className="infra-editor-section-body">{children}</div>
  </section>;
}
