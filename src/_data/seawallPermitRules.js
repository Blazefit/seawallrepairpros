/**
 * Florida seawall repair & replacement permit rules summary.
 * Facts only from F.S. 403.813(1), Fla. Admin. Code R. 62-330.051(12),
 * 62-330.431 and 62-4.050(4)(h), and FDEP public ERP materials.
 * Inline citations use the form [sourceKey|link text].
 */
const sources = {
  statute: { label: 'Florida Statutes § 403.813 (2026)', url: 'https://www.flsenate.gov/Laws/Statutes/2026/403.813' },
  statuteAlt: { label: 'Florida Statutes § 403.813 on Online Sunshine', url: 'https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0400-0499/0403/Sections/0403.813.html' },
  rule: { label: 'Fla. Admin. Code R. 62-330.051, Exempt Activities', url: 'https://www.flrules.org/gateway/ruleNo.asp?id=62-330.051' },
  riprap: { label: 'Fla. Admin. Code R. 62-330.431, General Permit for Installation of Riprap', url: 'https://www.flrules.org/gateway/ruleNo.asp?id=62-330.431' },
  fees: { label: 'Fla. Admin. Code R. 62-4.050, FDEP processing fees', url: 'https://www.flrules.org/gateway/ruleNo.asp?id=62-4.050' },
  feeSheet: { label: 'FDEP 62-330, F.A.C. fee schedules fact sheet', url: 'https://floridadep.gov/sites/default/files/62-330_FeeSchedules.pdf' },
  erp: { label: 'FDEP South District ERP presentation (Aug. 16, 2023)', url: 'https://floridadep.gov/sites/default/files/ERPLinkupsPresentation20230816.pdf' },
  submit: { label: 'FDEP: Submitting an ERP', url: 'https://floridadep.gov/water/submerged-lands-environmental-resources-coordination/content/submitting-erp' },
  living: { label: 'A Homeowner’s Guide to the Living Shoreline Permit Exemption, Part 1 (Florida Sea Grant, hosted by FDEP)', url: 'https://floridadep.gov/sites/default/files/A%20Homeowners%20Guide%20to%20the%20Living%20Shoreline%20Permit%20Exemption%20Part%201_0.pdf' },
  portal: { label: 'DEP Business Portal', url: 'https://www.fldepportal.com/DepPortal/go/home' }
};

const cite = /\[(\w+)\|([^\]]+)\]/g;
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = s => escape(s).replace(cite, (_, key, text) => `<a href="${escape(sources[key].url)}" target="_blank" rel="noopener">${text}</a>`);
const plain = s => s.replace(cite, '$2');

const paths = [
  ['Exempt repair / restoration',
    'Restoring a seawall or riprap at its previous location, upland of it, or within 18 inches waterward, when the conditions are met ([statute|F.S. 403.813(1)(e)]; [rule|rule 62-330.051(12)(b)]). Other exemptions cover canals, infill walls, caps and piles, and living shorelines (see below).',
    '$100 for an exemption determination ([fees|rule 62-4.050(4)(h)2.a.]). $0 for activities that qualify for electronic self-certification ([fees|rule 62-4.050(4)(h)1.b.]).'],
  ['General permit',
    'Activities determined to have minimal direct and secondary impacts ([erp|FDEP ERP presentation]). One example is riprap installed under [riprap|rule 62-330.431].',
    '$250 ([fees|rule 62-4.050(4)(h)3.])'],
  ['Individual ERP',
    'All other activities that do not qualify for an exemption or general permit, assessed case by case ([erp|FDEP ERP presentation]).',
    '$420 for a new application in the smallest category ([fees|rule 62-4.050(4)(h)4.a.(I)]). Larger projects cost more.'],
  ['Local permit',
    'A state exemption does not excuse compliance with local pollution control programs or other county and municipal requirements ([statute|F.S. 403.813(1)]). Ask your city or county whether a building permit applies.',
    'Varies by jurisdiction. Ask your city or county.']
].map(([label, when, fee]) => ({ label, when: html(when), fee: html(fee) }));

const sections = [
  { id: 'restore', title: 'Restoring an existing seawall: the 18-inch limit', body: [
    '[statute|F.S. 403.813(1)(e)] exempts “the restoration of seawalls at their previous locations or upland of, or within 18 inches waterward of, their previous locations.” The same paragraph says this is not an exception from the permitting requirements of chapter 161.',
    '[rule|Rule 62-330.051(12)(b)] applies that exemption to a seawall or riprap where all three of these are met:'
  ], list: [
    'The seawall or riprap was damaged or destroyed within the last year by a discrete event, such as a storm, flood, accident, or fire, or the work involves only minimal backfilling to level the land directly associated with it and land reclamation is not the primary purpose ([rule|62-330.051(12)(b)1.]).',
    'Restoration is no more than 18 inches waterward of the previous location, measured from the waterward face of the existing seawall to the face of the restored seawall, or from waterward slope to waterward slope for riprap ([rule|62-330.051(12)(b)2.]).',
    'Applicable permits under chapter 161, F.S., are obtained ([rule|62-330.051(12)(b)3.]).'
  ], after: ['The rule points to section 3.2.4 of Volume I (the Applicant’s Handbook) for the factors used to decide whether work qualifies ([rule|62-330.051(12)(b)1.]).'] },
  { id: 'caps', title: 'Seawall caps and piles', body: [
    '[rule|Rule 62-330.051(12)(d)] exempts installation of batter piles, king piles, or a seawall cap used exclusively to stabilize and repair seawalls, provided they do not impede navigation.'
  ] },
  { id: 'artificial', title: 'Artificial waterways and residential canals', body: [
    '[statute|F.S. 403.813(1)(i)] covers construction of seawalls in artificially created waterways when the work will not violate existing water quality standards, impede navigation, or affect flood control. It does not apply to vertical seawalls in estuaries or lagoons unless the work is within an existing manmade canal where the shoreline is currently occupied in whole or part by vertical seawalls.',
    '[rule|Rule 62-330.051(12)(a)] covers construction, replacement, and repair of seawalls or riprap in those waterways and within residential canal systems legally in existence under chapter 403 or Part IV of chapter 373, F.S. It includes only the backfilling needed to level the land behind the seawall or riprap.'
  ] },
  { id: 'between', title: 'New walls between existing seawalls', body: [
    '[statute|F.S. 403.813(1)(o)] exempts construction of a private seawall in wetlands or other surface waters when it is between and adjoins existing seawalls at both ends, follows a continuous and uniform construction line with them, is not more than 150 feet long, and does not violate existing water quality standards, impede navigation, or affect flood control. In estuaries and lagoons, vertical seawalls are limited to the circumstances in s. 373.414(5)(b)1.-4. Chapter 161 permitting requirements still apply.',
    '[rule|Rule 62-330.051(12)(c)] extends this to riprap, subject to the same length and orientation limits as a seawall.'
  ] },
  { id: 'living', title: 'Living shorelines', body: [
    '[rule|Rule 62-330.051(12)(e)] exempts restoration of an eroding shoreline with native wetland vegetative enhancement plantings. Its conditions include:'
  ], list: [
    'The shoreline is 500 linear feet or less ([rule|62-330.051(12)(e)1.]).',
    'Plants are native wetland plants appropriate for the site, from commercially grown stock ([rule|62-330.051(12)(e)2.]).',
    'Plantings extend no farther than 10 feet waterward of the approximate mean high water line or ordinary high water line ([rule|62-330.051(12)(e)3.]).',
    'Fill is limited to what the plantings need, except that a breakwater may be installed with the planting if permanent wave attenuation is required, subject to further limits on placement, materials, and openings ([rule|62-330.051(12)(e)6.]).'
  ], after: ['Read the full list in [rule|rule 62-330.051(12)(e)] before you start. A [living|Florida Sea Grant guide hosted by FDEP] walks through requesting verification of this exemption.'] },
  { id: 'permits', title: 'General permits and individual ERPs', body: [
    'FDEP describes general permits as covering activities determined to have minimal direct and secondary impacts. Activities that do not qualify for an exemption or a general permit need an individual permit, reviewed case by case ([erp|FDEP ERP presentation]).',
    'For riprap, [riprap|rule 62-330.431(1)(a)] grants a general permit at the toe of an existing vertical seawall if the slope is no steeper than two horizontal to one vertical and the horizontal distance from the toe is no more than 10 feet. [riprap|Rule 62-330.431(1)(b)] covers up to 100 linear feet at an individual private single-family property under its own conditions. Both are subject to the limits in [riprap|rule 62-330.431(2)], including no more than 100 square feet of wetland fill.',
    'The $420 individual permit fee applies to a new application with a total project area under 10 acres, less than 1 acre of works in, on, or over wetlands and other surface waters, and fewer than 10 new boat slips ([fees|rule 62-4.050(4)(h)4.a.(I)]). Filing electronically reduces that fee by $100 ([fees|rule 62-4.050(4)(h)8.a.]). These are FDEP’s fees; most water management districts and delegated local governments have their own ([feeSheet|FDEP fee schedules fact sheet]).'
  ] },
  { id: 'other', title: 'Submerged lands and local permits', body: [
    'Exempt activities located in, on, or over state-owned submerged lands are subject to a separate authorization under chapters 253 and 258, F.S., as applicable ([rule|rule 62-330.051]). FDEP calls these sovereign submerged lands and lists forms of authorization that include consent by rule and a letter of consent ([erp|FDEP ERP presentation]).',
    '[statute|F.S. 403.813(1)] also says its exemptions do not relieve an applicant from applicable local pollution control programs or other requirements of county and municipal governments. Check with your city or county building department before work starts. The same subsection says a local government may not require a person claiming one of its exceptions to provide further department verification.'
  ] }
].map(s => ({ ...s, body: s.body.map(html), list: (s.list || []).map(html), after: (s.after || []).map(html) }));

const faq = [
  ['Do I need a state permit to replace a seawall in Florida?',
    'Not always. [statute|F.S. 403.813(1)(e)] exempts restoration of seawalls at their previous locations or upland of, or within 18 inches waterward of, their previous locations. [rule|Rule 62-330.051(12)(b)] adds conditions on the damage or backfilling involved and requires any applicable chapter 161 permits.'],
  ['How is the 18-inch limit measured?',
    'Under [rule|rule 62-330.051(12)(b)2.], it is measured from the waterward face of the existing seawall to the face of the restored seawall. For riprap, it is measured from the waterward slope of the existing riprap to the waterward slope of the restored riprap.'],
  ['Is replacing a seawall cap exempt?',
    '[rule|Rule 62-330.051(12)(d)] exempts installation of a seawall cap, batter piles, or king piles used exclusively to stabilize and repair seawalls, provided they do not impede navigation.'],
  ['Can I build a new seawall without a state permit?',
    'Only in limited cases. [statute|F.S. 403.813(1)(i)] covers seawalls in artificially created waterways, and [statute|F.S. 403.813(1)(o)] covers private seawalls of up to 150 feet that adjoin existing seawalls at both ends on a uniform line. Both have further conditions, including limits on vertical seawalls in estuaries and lagoons.'],
  ['What does FDEP charge?',
    'Under [fees|rule 62-4.050(4)(h)], an exemption determination under rule 62-330.051 is $100, a general permit determination is $250, and a new individual permit application in the smallest category is $420. Electronic self-certification is $0 for activities that qualify.'],
  ['Does a state exemption cover my local permit?',
    'No. [statute|F.S. 403.813(1)] says its exemptions do not relieve an applicant from other requirements of county and municipal governments. Work on state-owned submerged lands may also need a separate authorization ([rule|rule 62-330.051]).']
].map(([q, a]) => ({ q, a: plain(a), html: html(a) }));

module.exports = {
  title: 'Florida Seawall Repair & Replacement Permit Rules (F.S. 403.813)',
  h1: 'Florida seawall repair & replacement permit rules',
  description: 'When Florida seawall repair or replacement is exempt under F.S. 403.813 and rule 62-330.051(12), plus general permit and ERP paths and FDEP fees.',
  path: '/fl/seawall-permit-rules/',
  lastChecked: 'January 2027',
  sources,
  sourceList: Object.values(sources),
  paths,
  sections,
  faq
};
