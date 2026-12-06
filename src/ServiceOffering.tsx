import { Services } from './components'
import { offerings } from './offerings'

export default function ServiceOffering({uk,reduced,onPick}:{uk:boolean;reduced:boolean;onPick:(goal:string)=>void}) {
  const copy = offerings[uk ? 'uk' : 'en']
  return <section id="services" tabIndex={-1} className="shell block-pad offering">
    <div className="split grid">
      <div data-reveal>
        <p className="eyebrow">{uk ? 'Послуги UCAN' : 'UCAN services'}</p>
        <h2>{uk ? 'Що ми створюємо' : 'What we build'}</h2>
        <p className="offering-intro">{copy.intro}</p>
      </div>
      <Services items={copy.items} reduced={reduced} />
    </div>
    <div id="packages" tabIndex={-1} className="launch-packages" aria-labelledby="packages-title">
      <h3 id="packages-title">{copy.packageTitle}</h3>
      <ul className="package-list">
        {copy.packages.map(({name,title,body,goal}) => <li key={name}>
          <article className="package">
            <p className="package-name">{name}</p>
            <h4>{title}</h4>
            <p className="package-description">{body}</p>
            <a href="#contacts" aria-label={`${copy.action}: ${name}`} onClick={() => onPick(goal)}>{copy.action}</a>
          </article>
        </li>)}
      </ul>
      <p className="offering-terms">{copy.terms}</p>
    </div>
  </section>
}
