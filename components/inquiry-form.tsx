"use client"

import { useState } from "react"
import { Send, CheckCircle } from "lucide-react"

// ============================================
// CONFIGURATION - PRE-CONFIGURED FOR YOUR FORM
// ============================================

const GOOGLE_FORM_CONFIG = {
  FORM_ID: "1FAIpQLSdZq9YMgPYDIhIiiTJbxv26r4zrNxnDj72wex499iULYabHmw",

  ENTRY_IDS: {
    fullName: "entry.710058583",
    email: "entry.659291970",
    phone: "entry.761531754",
    company: "entry.1774586327",
    service: "entry.1717864051",
    projectDescription: "entry.1802494834",
    timeline: "entry.318481112",
    budget: "entry.5773429",
    previousExperience: "entry.1435739555",
    successDefinition: "entry.1210427412",
    referralSource: "entry.272160780",
    additionalNotes: "entry.468509657",
  },
}

// ============================================
// FORM COMPONENT
// ============================================

const InquiryForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    projectDescription: "",
    timeline: "",
    budget: "",
    previousExperience: "",
    successDefinition: "",
    referralSource: "",
    additionalNotes: "",
  })

  const [submitted, setSubmitted] = useState(false)
  const [leadScore, setLeadScore] = useState(0)
  const [leadCategory, setLeadCategory] = useState(null)
  const [loading, setLoading] = useState(false)

  const calculateLeadScore = (data) => {
    let score = 0

    // Budget scoring
    if (data.budget.includes("1,000,000+")) score += 5
    else if (data.budget.includes("500,000 - 1,000,000")) score += 4
    else if (data.budget.includes("250,000 - 500,000")) score += 3
    else if (data.budget.includes("100,000 - 250,000")) score += 2
    else if (data.budget.includes("Under")) score += 1

    // Timeline scoring
    if (data.timeline.includes("ASAP")) score += 4
    else if (data.timeline.includes("2-4 weeks")) score += 3
    else if (data.timeline.includes("1-2 months")) score += 2
    else if (data.timeline.includes("2-3 months")) score += 1

    // Experience scoring
    if (data.previousExperience.includes("multiple times")) score += 3
    else if (data.previousExperience.includes("once or twice")) score += 2
    else if (data.previousExperience.includes("professional")) score += 3
    else if (data.previousExperience.includes("first time")) score += 1

    // Service scoring
    if (data.service.includes("Multiple")) score += 3

    // Success definition scoring
    if (data.successDefinition && data.successDefinition.length > 50) score += 2

    // Referral scoring
    if (
      data.referralSource.includes("Referral") ||
      data.referralSource.includes("previous client") ||
      data.referralSource.includes("Community")
    ) {
      score += 3
    }

    return score
  }

  const getLeadCategory = (score) => {
    if (score >= 15) return { category: "HOT", color: "text-red-600", action: "Callback within 4 hours" }
    if (score >= 8) return { category: "WARM", color: "text-orange-500", action: "Response within 24 hours" }
    return { category: "COLD", color: "text-blue-500", action: "Nurture sequence" }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Calculate lead score for display
      const score = calculateLeadScore(formData)
      const category = getLeadCategory(score)

      setLeadScore(score)
      setLeadCategory(category)

      // Build Google Form submission URL
      const formUrl = `https://docs.google.com/forms/d/e/${GOOGLE_FORM_CONFIG.FORM_ID}/formResponse`

      // Create form data for Google Forms
      const googleFormData = new FormData()

      // Map our form fields to Google Form entry IDs
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.fullName, formData.fullName)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.email, formData.email)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.phone, formData.phone)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.company, formData.company)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.service, formData.service)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.projectDescription, formData.projectDescription)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.timeline, formData.timeline)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.budget, formData.budget)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.previousExperience, formData.previousExperience)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.successDefinition, formData.successDefinition)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.referralSource, formData.referralSource)
      googleFormData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.additionalNotes, formData.additionalNotes)

      // Submit to Google Form
      await fetch(formUrl, {
        method: "POST",
        body: googleFormData,
        mode: "no-cors", // Important: Google Forms requires no-cors
      })

      console.log("Form submitted successfully to Google Forms")
      setSubmitted(true)
    } catch (error) {
      console.error("Submission error:", error)
      // With no-cors, we can't read the response, so we assume success
      setSubmitted(true)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Thank You!</h2>
          <p className="text-xl text-gray-700 mb-6">We've received your inquiry and will be in touch shortly.</p>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="text-sm text-gray-600 mb-2">Your Lead Score</div>
            <div className={`text-4xl font-bold ${leadCategory.color} mb-2`}>
              {leadScore} points - {leadCategory.category} LEAD
            </div>
            <div className="text-gray-700">{leadCategory.action}</div>
          </div>

          <div className="space-y-4 text-left bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900">What happens next?</h3>
            <ul className="space-y-2 text-gray-700">
              {leadScore >= 15 && (
                <>
                  <li>✓ Our senior team member will call you within 4 hours</li>
                  <li>✓ We'll discuss your project vision and requirements</li>
                  <li>✓ You'll receive a tailored proposal within 48 hours</li>
                </>
              )}
              {leadScore >= 8 && leadScore < 15 && (
                <>
                  <li>✓ Our team will review your project details</li>
                  <li>✓ You'll receive a response within 24 hours</li>
                  <li>✓ We'll schedule a discovery call to understand your needs</li>
                </>
              )}
              {leadScore < 8 && (
                <>
                  <li>✓ We'll send you relevant case studies and resources</li>
                  <li>✓ You'll receive helpful information about your project type</li>
                  <li>✓ Our team will reach out within 2-3 business days</li>
                </>
              )}
            </ul>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 text-blue-600 hover:text-blue-700 font-medium"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Phoenix Production House</h1>
          <p className="text-xl text-gray-300">Let's bring your vision to life. Tell us about your project.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 space-y-8">
          {/* Contact Information */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">Let's Connect</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
                  placeholder="Hassan Ahmed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
                  placeholder="hassan@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
                  placeholder="+92 300 1234567"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Company/Organization</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition"
                  placeholder="Your company name"
                />
              </div>
            </div>
          </div>

          {/* Project Details */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">
              Tell Us About Your Project
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">What service do you need? *</label>
                <select
                  name="service"
                  required
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white"
                >
                  <option value="">Select a service...</option>
                  <option value="Video Production (Corporate/Commercial)">
                    Video Production (Corporate/Commercial)
                  </option>
                  <option value="Video Production (Event Coverage)">Video Production (Event Coverage)</option>
                  <option value="Photography (Product/Corporate/Event)">Photography (Product/Corporate/Event)</option>
                  <option value="Event Coverage (Live Production)">Event Coverage (Live Production)</option>
                  <option value="Post-Production & Editing">Post-Production & Editing</option>
                  <option value="Multiple Services">Multiple Services</option>
                  <option value="Not Sure Yet - Need Consultation">Not Sure Yet - Need Consultation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Brief project description *</label>
                <p className="text-sm text-gray-500 mb-2">
                  What's keeping you up at night? Help us understand what you're creating and why.
                </p>
                <textarea
                  name="projectDescription"
                  required
                  value={formData.projectDescription}
                  onChange={handleChange}
                  maxLength={500}
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition resize-none"
                  placeholder="Example: We're launching a new product line and need a 2-minute brand video that tells our sustainability story..."
                />
                <div className="text-right text-sm text-gray-400 mt-1">{formData.projectDescription.length}/500</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  When do you need this delivered? *
                </label>
                <select
                  name="timeline"
                  required
                  value={formData.timeline}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white"
                >
                  <option value="">Select timeline...</option>
                  <option value="ASAP (within 2 weeks)">ASAP (within 2 weeks)</option>
                  <option value="2-4 weeks">2-4 weeks</option>
                  <option value="1-2 months">1-2 months</option>
                  <option value="2-3 months">2-3 months</option>
                  <option value="3+ months / Flexible">3+ months / Flexible</option>
                  <option value="Just exploring for now">Just exploring for now</option>
                </select>
              </div>
            </div>
          </div>

          {/* Budget & Experience */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">Project Scope</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  What's your estimated budget range? *
                </label>
                <select
                  name="budget"
                  required
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white"
                >
                  <option value="">Select budget range...</option>
                  <option value="Under PKR 100,000">Under PKR 100,000</option>
                  <option value="PKR 100,000 - 250,000">PKR 100,000 - 250,000</option>
                  <option value="PKR 250,000 - 500,000">PKR 250,000 - 500,000</option>
                  <option value="PKR 500,000 - 1,000,000">PKR 500,000 - 1,000,000</option>
                  <option value="PKR 1,000,000+">PKR 1,000,000+</option>
                  <option value="Need help determining budget">Need help determining budget</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Have you worked with production houses before? *
                </label>
                <div className="space-y-3">
                  {[
                    { value: "Yes, multiple times", label: "Yes, multiple times" },
                    { value: "Yes, once or twice", label: "Yes, once or twice" },
                    { value: "No, this is our first time", label: "No, this is our first time" },
                    { value: "I am a professional in this field", label: "I am a professional in this field" },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="previousExperience"
                        value={option.value}
                        required
                        checked={formData.previousExperience === option.value}
                        onChange={handleChange}
                        className="w-5 h-5 text-blue-600"
                      />
                      <span className="text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Success & Discovery */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-gray-200">
              Success & Discovery
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  What does success look like for this project?
                </label>
                <p className="text-sm text-gray-500 mb-2">
                  Example: Drive registrations for our event / Showcase our new product line / Document our company
                  culture
                </p>
                <textarea
                  name="successDefinition"
                  value={formData.successDefinition}
                  onChange={handleChange}
                  maxLength={300}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition resize-none"
                  placeholder="Tell us what winning looks like..."
                />
                <div className="text-right text-sm text-gray-400 mt-1">{formData.successDefinition.length}/300</div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  How did you hear about Phoenix Production House? *
                </label>
                <select
                  name="referralSource"
                  required
                  value={formData.referralSource}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white"
                >
                  <option value="">Select source...</option>
                  <option value="Google Search">Google Search</option>
                  <option value="Social Media (Instagram/LinkedIn/Facebook)">
                    Social Media (Instagram/LinkedIn/Facebook)
                  </option>
                  <option value="Referral from someone">Referral from someone</option>
                  <option value="I'm a previous client">I'm a previous client</option>
                  <option value="NIC Karachi / Product Soch / GDG event">NIC Karachi / Product Soch / GDG event</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Anything else we should know?</label>
                <textarea
                  name="additionalNotes"
                  value={formData.additionalNotes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition resize-none"
                  placeholder="Any additional details, questions, or special requirements..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 px-8 rounded-lg hover:from-blue-700 hover:to-blue-800 transition transform hover:scale-[1.02] shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{loading ? "Submitting..." : "Start Our Conversation"}</span>
              {!loading && <Send className="w-5 h-5" />}
            </button>
          </div>
        </form>

        <div className="text-center mt-8 text-gray-400 text-sm">
          <p>Phoenix Production House • Karachi, Pakistan</p>
          <p className="mt-2">We typically respond within 24 hours</p>
        </div>
      </div>
    </div>
  )
}

export default InquiryForm
