/**
 * Florida seawall repair & replacement permit-rules summary for homeowners.
 * Facts only from F.S. 403.813(1), Fla. Admin. Code R. 62-330.051(12),
 * FDEP ERP fee/process pages, and FDEP South District public materials.
 * Do not invent numbers, fees, or rules.
 */
module.exports = {
  title: 'Florida Seawall Repair & Replacement Permit Rules (F.S. 403.813 & FDEP 62-330.051)',
  h1: 'Florida seawall repair & replacement permit rules',
  description:
    'Homeowner-focused summary of Florida seawall and riprap ERP exemptions under F.S. 403.813 and Fla. Admin. Code R. 62-330.051(12), plus FDEP fee paths. Not legal advice. Last checked January 2027.',
  path: '/fl/seawall-permit-rules/',
  lastChecked: 'January 2027',
  sources: {
    statute: {
      label: 'Florida Statutes § 403.813 (2025)',
      url: 'https://www.flsenate.gov/Laws/Statutes/2025/403.813',
      mirrorUrl: 'https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0400-0499/0403/Sections/0403.813.html'
    },
    rule: {
      label: 'Fla. Admin. Code R. 62-330.051',
      url: 'https://www.flrules.org/gateway/ruleNo.asp?id=62-330.051',
      mirrorUrl: 'https://regulations.justia.com/states/florida/62/62/chapter-62-330/section-62-330-051/'
    },
    riprapGp: {
      label: 'Fla. Admin. Code R. 62-330.431 (riprap general permit)',
      url: 'https://regulations.justia.com/states/florida/62/62/chapter-62-330/section-62-330-431/'
    },
    erpFeesPresentation: {
      label: 'FDEP South District ERP Link-Up presentation (Aug. 16, 2023)',
      url: 'https://floridadep.gov/sites/default/files/ERPLinkupsPresentation20230816.pdf'
    },
    submittingErp: {
      label: 'FDEP Submitting an ERP',
      url: 'https://floridadep.gov/water/submerged-lands-environmental-resources-coordination/content/submitting-erp'
    },
    feeSchedules: {
      label: 'FDEP 62-330, F.A.C. Fee Schedules page',
      url: 'https://floridadep.gov/water/submerged-lands-environmental-resources-coordination/documents/62-330-fac-fee-schedules'
    },
    livingShorelineGuide: {
      label: "A Homeowner’s Guide to the Living Shoreline Permit Exemption, Part 1 (FDEP / Florida Sea Grant)",
      url: 'https://floridadep.gov/sites/default/files/A%20Homeowners%20Guide%20to%20the%20Living%20Shoreline%20Permit%20Exemption%20Part%201_0.pdf'
    },
    depPortal: {
      label: 'DEP Business Portal',
      url: 'https://www.fldepportal.com/go/'
    },
    mapDirect: {
      label: 'FDEP Map Direct',
      url: 'https://ca.dep.state.fl.us/mapdirect/?focus=erp'
    },
    vinylVerification: {
      label: 'FDEP South District exemption verification letter (File No. 36-0312076-003)',
      url: 'https://prodenv.dep.state.fl.us/DepStaging/api/dms/23.282906.1'
    },
    dbprUrl: 'https://www.myfloridalicense.com/portalsearches/VerifyLicensee?mode=0'
  },
  paths: [
    {
      label: 'Exempt restoration / repair',
      when: 'Existing seawall or riprap restored at previous location, upland of it, or ≤18 in. waterward (F.S. 403.813(1)(e); rule 62-330.051(12)(b))',
      fee: 'Self-Certification free*; Exemption Verification $100'
    },
    {
      label: 'Exempt in artificial waterways',
      when: 'Private seawalls or riprap in artificially created waterways / existing residential canals, with limited backfill (F.S. 403.813(1)(i); rule 62-330.051(12)(a))',
      fee: 'Self-Certification free*; Exemption Verification $100'
    },
    {
      label: 'Exempt between existing walls',
      when: 'Private seawall or riprap ≤150 ft between and adjoining existing ends on a uniform line (F.S. 403.813(1)(o); rule 62-330.051(12)(c))',
      fee: 'Self-Certification free*; Exemption Verification $100'
    },
    {
      label: 'General Permit (example: riprap)',
      when: 'Activities that qualify for a noticed general permit (e.g. riprap under rule 62-330.431 when its conditions are met)',
      fee: '$250 (FDEP ERP fee summary)'
    },
    {
      label: 'Individual ERP',
      when: 'Work that does not qualify for an exemption or general permit',
      fee: '$420 for project ≤1 acre or ≤10 slips; $100 online discount via Business Portal'
    },
    {
      label: 'Local building permit',
      when: 'City/county building or marine permits — separate from the ERP exemption',
      fee: 'Set by the local government (not an FDEP ERP fee)'
    }
  ],
  faq: [
    {
      q: 'When is restoring or replacing a seawall exempt from an ERP?',
      a: 'Under F.S. 403.813(1)(e), restoration of seawalls at their previous locations or upland of, or within 18 inches waterward of, their previous locations does not require a permit under the listed state environmental statutes. Fla. Admin. Code R. 62-330.051(12)(b) implements that exemption for seawalls or riprap and adds conditions, including damage within the last year from a discrete event or only minimal backfilling (not land reclamation as the primary purpose), the 18-inch waterward measurement from face to face (or riprap slope to slope), and obtaining any applicable Chapter 161 coastal permits. Confirm with FDEP and your city or county.'
    },
    {
      q: 'Does the statute say I can install a vinyl wall in front of the old one?',
      a: 'F.S. 403.813(1)(e) does not name wall materials. It exempts restoration at the previous location, upland of it, or within 18 inches waterward. Rule 62-330.051(12)(b) measures that 18 inches from the waterward face of the existing seawall to the face of the restored seawall. A published FDEP South District verification letter (File No. 36-0312076-003) verified installing a vinyl seawall no more than 18 inches waterward of an existing wall as exempt under those citations. That letter is an agency decision for that project—not a statute text change. Confirm your own design with FDEP.'
    },
    {
      q: 'What about a new seawall in a canal or between neighbors’ walls?',
      a: 'F.S. 403.813(1)(i) and rule 62-330.051(12)(a) address seawalls (and riprap) in artificially created waterways and legally existing residential canal systems when the work will not violate water-quality standards, impede navigation, or affect flood control, with only the backfill needed to level land behind the wall. Vertical seawalls in estuaries or lagoons are limited unless the canal shoreline already has vertical seawalls in whole or part. Separately, F.S. 403.813(1)(o) and rule 62-330.051(12)(c) address private seawalls or riprap of 150 feet or less that sit between and adjoin existing seawalls or riprap at both ends on a continuous, uniform construction line.'
    },
    {
      q: 'Are living shorelines treated differently from seawalls?',
      a: 'Rule 62-330.051(12)(e) exempts restoration of an eroding shoreline with native wetland vegetative enhancement plantings when listed limits are met (including shoreline length of 500 linear feet or less and plantings extending no farther than 10 feet waterward of approximate MHWL/OHWL, with additional breakwater conditions if used). FDEP’s living-shoreline homeowner guide describes requesting Verification of Exemption through the DEP Business Portal and states a $100 processing fee for that request. Projects on state-owned submerged lands still need proprietary authorization as the rule’s opening text provides.'
    },
    {
      q: 'What does FDEP charge for exemption verification versus permits?',
      a: 'Per FDEP’s August 16, 2023 South District ERP presentation and the Submitting an ERP page: online Self-Certification of exemption is free (presentation notes it is not available in aquatic preserves); Verification of ERP exemption is $100; a General Permit is $250; an Individual ERP for a project of 1 acre or less or 10 boat slips or less is $420, with a $100 fee reduction when submitted online through the DEP Business Portal. See also FDEP’s posted 62-330 fee-schedules document page.'
    },
    {
      q: 'If the work is ERP-exempt, do I still need other approvals?',
      a: 'Yes. F.S. 403.813(1) states that the exemptions do not relieve an applicant from permission to use or occupy lands owned by the Board of Trustees of the Internal Improvement Trust Fund or a water management district, or from complying with other requirements of county and municipal governments. Rule 62-330.051 likewise notes that activities in, on, or over state-owned submerged lands remain subject to separate authorization under Chapters 253 and 258, F.S., as applicable. Local building permits are still typically required.'
    }
  ]
};
