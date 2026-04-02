import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGetTeam, apiRemoveTeamMember, type TeamMember } from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';

const ROLE_LABEL: Record<string, { label: string; color: string }> = {
  admin: { label: 'Admin', color: '#e6b800' },
  buy_side_legal: { label: 'Buy Side — Legal', color: 'var(--glow)' },
  buy_side_tax: { label: 'Buy Side — Tax', color: 'var(--ray)' },
  buy_side_commercial: { label: 'Buy Side — Commercial', color: '#48CAE4' },
  sell_side: { label: 'Sell Side', color: '#4ade80' },
};

export default function TeamPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!project) { navigate('/projects'); return; }
    apiGetTeam(project.id).then(setMembers).finally(() => setLoading(false));
  }, [project?.id]);

  const handleRemove = async (memberId: string) => {
    if (!project) return;
    await apiRemoveTeamMember(project.id, memberId);
    setMembers(m => m.filter(x => x.id !== memberId));
  };

  const buySide = members.filter(m => m.role.startsWith('buy_side'));
  const sellSide = members.filter(m => m.role === 'sell_side');
  const admins = members.filter(m => m.role === 'admin');

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="font-display font-semibold text-[20px] mb-1" style={{ color: 'var(--text-bright)' }}>Team</h2>
      <p className="text-[12px] mb-3" style={{ color: 'var(--text-abyss)' }}>
        {members.length} member{members.length !== 1 ? 's' : ''} on this project
      </p>
      {(project as any)?.buy_invite_code && (
        <div className="glass rounded-xl px-4 py-3 mb-6 flex flex-col sm:flex-row gap-3" style={{ border: '1px solid var(--glass-border)' }}>
          <div className="flex-1">
            <p className="text-[9px] uppercase tracking-wide mb-1" style={{ color: 'var(--text-abyss)' }}>Buy Side Invite Code</p>
            <span className="font-mono text-[14px] font-bold" style={{ color: 'var(--glow)' }}>{(project as any).buy_invite_code}</span>
          </div>
          <div className="flex-1">
            <p className="text-[9px] uppercase tracking-wide mb-1" style={{ color: 'var(--text-abyss)' }}>Sell Side Invite Code</p>
            <span className="font-mono text-[14px] font-bold" style={{ color: '#4ade80' }}>{(project as any).sell_invite_code}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex gap-2 py-8 justify-center">
          <span className="w-[5px] h-[5px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
        </div>
      ) : (
        <div className="space-y-6">
          {[
            { title: 'Admins', list: admins },
            { title: 'Buy Side', list: buySide },
            { title: 'Sell Side', list: sellSide },
          ].map(group => group.list.length > 0 && (
            <div key={group.title}>
              <p className="text-[10px] uppercase tracking-[0.12em] mb-2" style={{ color: 'var(--text-abyss)' }}>{group.title}</p>
              <div className="space-y-1.5">
                {group.list.map(m => {
                  const rl = ROLE_LABEL[m.role] || ROLE_LABEL.buy_side;
                  return (
                    <div key={m.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3 group"
                      style={{ border: '1px solid var(--glass-border)' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                        style={{ background: 'rgba(0,180,216,0.10)', color: 'var(--glow)' }}>
                        {m.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] font-medium" style={{ color: 'var(--text-bright)' }}>{m.name}</span>
                        <p className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>{m.email}</p>
                      </div>
                      <span className="text-[9px] font-bold uppercase rounded-full px-2 py-[2px] shrink-0"
                        style={{ background: `${rl.color}12`, color: rl.color, border: `1px solid ${rl.color}25` }}>
                        {rl.label}
                      </span>
                      {m.role !== 'admin' && (
                        <button onClick={() => handleRemove(m.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity pressable p-1 rounded"
                          style={{ color: '#ff6b6b' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {members.length === 0 && (
            <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>
              No team members yet. Share the invite code to add people.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
