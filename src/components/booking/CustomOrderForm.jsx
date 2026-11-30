import { useState } from 'react'

const initialForm = {
  full_name: '',
  email: '',
  item_type: '',
  size: '',
  quantity: '1',
  has_design: '',
  needs_design: '',
  design_contact_preference: '',
  design_description: '',
  special_note: '',
}

async function submitCustomOrder(form) {
  const response = await fetch('/api/custom-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...form,
      quantity: Number(form.quantity),
      has_design: form.has_design === 'yes',
      needs_design: form.has_design === 'no' ? form.needs_design === 'yes' : null,
    }),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error || 'We could not submit your request.')
  }

  return result
}

export function CustomOrderForm() {
  const [form, setForm] = useState(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(null)

  const handleChange = (event) => {
    const { name, value } = event.target

    if (name === 'has_design') {
      setForm((current) => ({
        ...current,
        has_design: value,
        needs_design: '',
        design_contact_preference: '',
        design_description: '',
      }))
      return
    }

    if (name === 'design_contact_preference' && value === 'contact') {
      setForm((current) => ({ ...current, design_contact_preference: value, design_description: '' }))
      return
    }

    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const result = await submitCustomOrder(form)
      setSubmitted(Boolean(result.notifications?.email?.sent))
      setForm(initialForm)
    } catch (submitError) {
      setError(submitError.message || 'We could not submit your request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = 'custom-order-input'

  if (submitted !== null) {
    return (
      <div className="custom-order-form custom-order-success" role="status" aria-live="polite">
        <span className="custom-order-form-kicker">Request received</span>
        <h3>Thank you for your idea.</h3>
        <p>
          {submitted
            ? 'Your request has been saved and sent. Kemisha will follow up using your email.'
            : 'Your request has been saved. Email notification could not be sent right now, but your details are safely recorded.'}
        </p>
        <button type="button" className="custom-order-reset" onClick={() => setSubmitted(null)}>
          Send another request
        </button>
      </div>
    )
  }

  return (
    <form className="custom-order-form" onSubmit={handleSubmit}>
      <div className="custom-order-form-heading">
        <span className="custom-order-form-kicker">Tell me what you have in mind</span>
        <h3>Start your custom order</h3>
        <p>Share a few details and Kemisha will get back to you by email.</p>
      </div>

      <div className="custom-order-form-grid">
        <label className="custom-order-field">
          <span>Your name</span>
          <input
            className={inputClass}
            autoComplete="name"
            maxLength={120}
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Your name"
            required
          />
        </label>

        <label className="custom-order-field">
          <span>Email address</span>
          <input
            className={inputClass}
            autoComplete="email"
            maxLength={254}
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="custom-order-field">
          <span>What would you like customized?</span>
          <input
            className={inputClass}
            name="item_type"
            value={form.item_type}
            onChange={handleChange}
            maxLength={120}
            placeholder="e.g. T-shirt, birthday logo, personalized tote"
            required
          />
        </label>

        <label className="custom-order-field">
          <span>Quantity</span>
          <input
            className={inputClass}
            name="quantity"
            type="number"
            min="1"
            max="10000"
            step="1"
            value={form.quantity}
            onChange={handleChange}
            required
          />
        </label>

        <label className="custom-order-field">
          <span>Size(s) <span className="custom-order-optional">(if applicable)</span></span>
          <input
            className={inputClass}
            maxLength={150}
            name="size"
            value={form.size}
            onChange={handleChange}
            placeholder="e.g. Adult M, Youth L"
          />
        </label>

        <label className="custom-order-field custom-order-field-wide">
          <span>Do you already have a design?</span>
          <select
            className={inputClass}
            name="has_design"
            value={form.has_design}
            onChange={handleChange}
            required
          >
            <option value="" disabled>Select yes or no</option>
            <option value="yes">Yes, I have a design</option>
            <option value="no">No, I don&apos;t have one</option>
          </select>
        </label>

        {form.has_design === 'yes' ? (
          <>
            <label className="custom-order-field custom-order-field-wide">
              <span>How would you like to share your design?</span>
              <select
                className={inputClass}
                name="design_contact_preference"
                value={form.design_contact_preference}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Choose one</option>
                <option value="describe">I&apos;ll describe it here</option>
                <option value="contact">Please contact me to discuss it</option>
              </select>
            </label>

            {form.design_contact_preference === 'describe' ? (
              <label className="custom-order-field custom-order-field-wide">
                <span>Describe your design</span>
                <textarea
                  className={`${inputClass} custom-order-textarea`}
                  maxLength={2000}
                  name="design_description"
                  rows="3"
                  value={form.design_description}
                  onChange={handleChange}
                  placeholder="Share colors, wording, style, or other design details"
                  required
                />
              </label>
            ) : null}
          </>
        ) : null}

        {form.has_design === 'no' ? (
          <label className="custom-order-field custom-order-field-wide">
            <span>Would you like Kemisha to create a design for you?</span>
            <select
              className={inputClass}
              name="needs_design"
              value={form.needs_design}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select yes or no</option>
              <option value="yes">Yes, please create one</option>
              <option value="no">No, I have this covered</option>
            </select>
          </label>
        ) : null}

        <label className="custom-order-field custom-order-field-wide">
          <span>Special note <span className="custom-order-optional">(optional)</span></span>
          <textarea
            className={`${inputClass} custom-order-textarea`}
            maxLength={2000}
            name="special_note"
            rows="3"
            value={form.special_note}
            onChange={handleChange}
            placeholder="Colors, wording, occasion, or anything else we should know"
          />
        </label>
      </div>

      {error ? <p className="custom-order-error" role="alert">{error}</p> : null}

      <button type="submit" className="custom-order-submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending request…' : 'Send custom order request'}
      </button>
      <p className="custom-order-privacy">Your email is only used to reply to your request.</p>
    </form>
  )
}
