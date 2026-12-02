import { principal } from './schoolContent.js'

function FacultyCard({ name, role, subject, contact, lang }) {
  return (
    <li className="faculty-card">
      <h4>{name[lang]}</h4>
      {role && <p>{role[lang]}</p>}
      {(subject || contact) && (
        <dl>
          {subject && (
            <>
              <dt>{lang ? 'विषय' : 'Subject'}</dt>
              <dd>{subject[lang]}</dd>
            </>
          )}
          {contact && (
            <>
              <dt>{lang ? 'सम्पर्क नम्बर' : 'Contact number'}</dt>
              <dd className="faculty-number" dir="ltr">{contact}</dd>
            </>
          )}
        </dl>
      )}
    </li>
  )
}

export default function FacultyDirectory({ lang }) {
  return (
    <>
      <section className="faculty-group" aria-labelledby="faculty-staff-title">
        <h3 id="faculty-staff-title">{lang ? 'विद्यालयका कर्मचारी' : 'School staff'}</h3>
        <ul className="faculty-grid" role="list">
          <FacultyCard lang={lang} name={principal.name} role={principal.role} />
        </ul>
      </section>
      <section className="faculty-group" aria-labelledby="faculty-samples-title">
        <h3 id="faculty-samples-title">{lang ? 'शिक्षक विवरणका नमुना' : 'Sample teacher listings'}</h3>
        <p>
          {lang
            ? 'यी नमुना विवरण हुन्। शिक्षकहरूको हालको विवरणका लागि विद्यालय कार्यालयमा सम्पर्क गर्नुहोस्।'
            : 'These are sample entries. Contact the school office for current teacher details.'}
        </p>
        <ul className="faculty-grid" role="list">
          <FacultyCard
            lang={lang}
            name={['Teacher 01', 'शिक्षक ०१']}
            subject={['English', 'अङ्ग्रेजी']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 02', 'शिक्षक ०२']}
            subject={['Nepali', 'नेपाली']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 03', 'शिक्षक ०३']}
            subject={['Mathematics', 'गणित']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 04', 'शिक्षक ०४']}
            subject={['Science', 'विज्ञान']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 05', 'शिक्षक ०५']}
            subject={['Social Studies', 'सामाजिक अध्ययन']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 06', 'शिक्षक ०६']}
            subject={['Computer Science', 'कम्प्युटर विज्ञान']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 07', 'शिक्षक ०७']}
            subject={['Health Education', 'स्वास्थ्य शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 08', 'शिक्षक ०८']}
            subject={['Physical Education', 'शारीरिक शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 09', 'शिक्षक ०९']}
            subject={['Accountancy', 'लेखाशास्त्र']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 10', 'शिक्षक १०']}
            subject={['Economics', 'अर्थशास्त्र']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 11', 'शिक्षक ११']}
            subject={['Business Studies', 'व्यवसाय अध्ययन']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 12', 'शिक्षक १२']}
            subject={['Education', 'शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 13', 'शिक्षक १३']}
            subject={['Optional Mathematics', 'ऐच्छिक गणित']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 14', 'शिक्षक १४']}
            subject={['English', 'अङ्ग्रेजी']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 15', 'शिक्षक १५']}
            subject={['Nepali', 'नेपाली']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 16', 'शिक्षक १६']}
            subject={['Mathematics', 'गणित']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 17', 'शिक्षक १७']}
            subject={['Science', 'विज्ञान']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 18', 'शिक्षक १८']}
            subject={['Social Studies', 'सामाजिक अध्ययन']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 19', 'शिक्षक १९']}
            subject={['Computer Science', 'कम्प्युटर विज्ञान']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 20', 'शिक्षक २०']}
            subject={['Health Education', 'स्वास्थ्य शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 21', 'शिक्षक २१']}
            subject={['Physical Education', 'शारीरिक शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 22', 'शिक्षक २२']}
            subject={['Accountancy', 'लेखाशास्त्र']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 23', 'शिक्षक २३']}
            subject={['Economics', 'अर्थशास्त्र']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 24', 'शिक्षक २४']}
            subject={['Business Studies', 'व्यवसाय अध्ययन']}
            contact="+977 98XX XXX XXX"
          />
          <FacultyCard
            lang={lang}
            name={['Teacher 25', 'शिक्षक २५']}
            subject={['Education', 'शिक्षा']}
            contact="+977 98XX XXX XXX"
          />
        </ul>
      </section>
    </>
  )
}
