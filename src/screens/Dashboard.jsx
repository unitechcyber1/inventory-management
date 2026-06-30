import {
  Layers, BadgeCheck, Clock, MessageSquare, Send, Timer,
  Inbox, Zap, BellRing, Activity, MessageCircle, UserRoundSearch, ChevronRight,
} from 'lucide-react';
import { useApp } from '../store/AppContext.jsx';
import { DB } from '../data/db.js';
import { timeAgo } from '../utils/helpers.js';
import KpiRing from '../components/ui/KpiRing.jsx';

function Kpi({ label, value, sub, icon: Icon, unit, ringPct, onClick }) {
  return (
    <div className={`kpi card${onClick ? ' clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && <Icon />}
      </div>
      <div className="kpi-val tnum">
        {value}
        {unit && <span className="kpi-unit">{unit}</span>}
      </div>
      <div className="kpi-sub" dangerouslySetInnerHTML={{ __html: sub }} />
      {ringPct != null && <KpiRing pct={ringPct} />}
    </div>
  );
}

export default function Dashboard() {
  const { kpis, listings, inbox, activity, go } = useApp();

  const lowConf = inbox.filter(m => m.conf < 80).length;
  const expiring = listings.filter(l => l.fresh.state !== 'fresh').length;
  const expiredN = listings.filter(l => l.fresh.state === 'expired').length;

  return (
    <>
      <div className="page-head">
        <div className="row">
          <div>
            <h1>Good morning, Rohit 👋</h1>
            <p>Here's the state of your inventory across {DB.cities.length - 1} cities — live as of just now.</p>
          </div>
          <div className="spacer" />
          <button className="btn" onClick={() => go('inbox')}><Inbox /> Review queue</button>
          <button className="btn primary" onClick={() => go('match')}><Zap /> New Smart Match</button>
        </div>
      </div>

      <div className="kpi-grid">
        <Kpi label="Total active listings" value={kpis.active.toLocaleString('en-IN')} sub='<span class="up">▲ 38</span> added this week' icon={Layers} />
        <Kpi label="Fresh inventory" value={kpis.freshPct} unit="%" sub="verified in last 5 days" icon={BadgeCheck} ringPct={kpis.freshPct} />
        <Kpi label="Stale — needs re-verify" value={kpis.stale} sub="click to re-verify in bulk →" icon={Clock} onClick={() => go('freshness')} />
        <Kpi label="Enquiries today" value={kpis.enquiries} sub="12 still open" icon={MessageSquare} />
        <Kpi label="Proposals sent today" value={kpis.proposals} sub='<span class="up">▲ 6</span> vs yesterday' icon={Send} />
        <Kpi label="Avg. enquiry → proposal" value={kpis.avgTime} sub={`<span class="up">▼ ${Math.abs(kpis.avgTrend)}%</span> faster this week`} icon={Timer} />
      </div>

      <div className="dash-cols">
        <div className="card panel">
          <div className="panel-head">
            <h3><BellRing /> Needs your attention</h3>
            <span className="count-pill amber">{lowConf + expiring}</span>
          </div>
          <div className="attn-list">
            <div className="attn-item" onClick={() => go('inbox')}>
              <div className="tag-source wa"><MessageCircle /></div>
              <div className="attn-body">
                <div className="attn-t">{inbox.length} operator messages in review queue</div>
                <div className="attn-s">{lowConf} need manual review · {inbox.length - lowConf} auto-approved & ready</div>
              </div>
              <ChevronRight className="chev" />
            </div>
            <div className="attn-item" onClick={() => go('freshness')}>
              <div className="tag-source" style={{ background: 'var(--stale-soft)', color: 'var(--stale)' }}><Clock /></div>
              <div className="attn-body">
                <div className="attn-t">{expiring} listings going stale</div>
                <div className="attn-s">{expiredN} already expired · send re-verification</div>
              </div>
              <ChevronRight className="chev" />
            </div>
            <div className="attn-item" onClick={() => go('match')}>
              <div className="tag-source" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}><UserRoundSearch /></div>
              <div className="attn-body">
                <div className="attn-t">Zluri enquiry — 30 seats, BKC Mumbai</div>
                <div className="attn-s">Waiting 14m · run Smart Match to respond</div>
              </div>
              <ChevronRight className="chev" />
            </div>
          </div>
        </div>

        <div className="card panel">
          <div className="panel-head">
            <h3><Activity /> Recent activity</h3>
            <span className="count-pill">Live</span>
          </div>
          <div className="feed">
            {activity.map((a, i) => (
              <div key={i} className="feed-row">
                <span className={`feed-dot ${a.kind}`} />
                <div className="feed-body">
                  <div className="feed-t"><b>{a.who}</b> {a.text}</div>
                  <div className="feed-s">{a.sub}</div>
                </div>
                <span className="feed-time tnum">{timeAgo(a.mins)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
