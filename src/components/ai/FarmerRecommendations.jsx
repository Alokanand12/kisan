import { CheckCircle2, Info, Lightbulb } from 'lucide-react';

export default function FarmerRecommendations({ recommendations }) {
  return (
    <article className="demand-intelligence__panel demand-intelligence__recommendations">
      <div className="demand-intelligence__panel-heading">
        <div>
          <span className="demand-intelligence__panel-kicker">PLANNING GUIDANCE</span>
          <h2>Farmer recommendations</h2>
          <p>Rule-based suggestions from this crop and market view</p>
        </div>
        <Lightbulb size={20} aria-hidden="true" />
      </div>
      <div className="demand-intelligence__recommendation-list">
        {recommendations.map((item) => (
          <div className={`demand-intelligence__recommendation demand-intelligence__recommendation--${item.tone}`} key={item.title}>
            <span className="demand-intelligence__recommendation-mark">
              {item.tone === 'positive'
                ? <CheckCircle2 size={17} aria-hidden="true" />
                : <Info size={17} aria-hidden="true" />}
            </span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
