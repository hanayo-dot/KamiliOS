'use client';

import React, { useState } from 'react';
import { useTenant } from '@/context/TenantContext';
import { ROLE_LABELS } from '@/utils/rbac';
import { 
  CAMPAIGN_SMS_TARGETS, 
  sendCampaignBulkSMS, 
  SMSDispatchResult, 
  handleUSSDRequest
} from '@/utils/kenyanGateways';
import { 
  MessageSquare, 
  Send, 
  Smartphone, 
  CheckCircle2, 
  Radio, 
  RefreshCw
} from 'lucide-react';

export default function CommunicationsModule() {
  const { currentTenant, currentUser } = useTenant();
  const roleInfo = ROLE_LABELS[currentUser?.role || 'field_member'];

  // SMS Dispatcher State
  const defaultBrandSender = `${currentTenant.candidateName
    .split(' ')
    .slice(-1)[0]
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 7)}2027`;
  const [selectedTargetId, setSelectedTargetId] = useState('all_ward_leads');
  const [senderId, setSenderId] = useState(defaultBrandSender || 'CAMPAIGN');
  const [messageText, setMessageText] = useState(
    'ATTENTION TEAM: Central rally moved to Uhuru Park Pavilion at 2:00 PM. Please marshal all youth stewards and confirm arrival on USSD *384*27#.'
  );
  const [isSendingSMS, setIsSendingSMS] = useState(false);
  const [smsHistory, setSmsHistory] = useState<SMSDispatchResult[]>([
    {
      messageId: 'ATX_98214',
      senderId: defaultBrandSender || 'CAMPAIGN',
      recipientCount: currentTenant.totalWards || 85,
      segmentsPerRecipient: 1,
      totalCostKES: Number(((currentTenant.totalWards || 85) * 0.8).toFixed(2)),
      status: 'Sent',
      dispatchedAt: '08:15 AM',
      recipientsPreview: `All ${currentTenant.totalWards || 85} Ward Coordinators`,
    },
    {
      messageId: 'ATX_98102',
      senderId: 'CMD_HQ',
      recipientCount: currentTenant.totalSubCounties || 17,
      segmentsPerRecipient: 1,
      totalCostKES: Number(((currentTenant.totalSubCounties || 17) * 0.8).toFixed(2)),
      status: 'Sent',
      dispatchedAt: 'Yesterday',
      recipientsPreview: `${currentTenant.totalSubCounties || 17} Constituency Directors`,
    }
  ]);
  const [smsNotice, setSmsNotice] = useState<string | null>(null);

  // USSD Simulator State
  const [ussdInput, setUssdInput] = useState('*384*27#');
  const [ussdSessionActive, setUssdSessionActive] = useState(false);
  const [ussdScreenText, setUssdScreenText] = useState<string>('Dial *384*27# to initiate field USSD session.');
  const [ussdSessionHistory, setUssdSessionHistory] = useState<string[]>([]);
  const [ussdKeyInput, setUssdKeyInput] = useState('');

  // Calculations for SMS
  const activeTarget = CAMPAIGN_SMS_TARGETS.find(t => t.id === selectedTargetId) || CAMPAIGN_SMS_TARGETS[0];
  const charCount = messageText.length;
  const segments = Math.max(1, Math.ceil(charCount / 160));
  const estimatedCostKES = (activeTarget.recipientCount * segments * 0.80).toFixed(2);

  const handleSendSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    setIsSendingSMS(true);
    try {
      const result = await sendCampaignBulkSMS(
        activeTarget.label,
        activeTarget.recipientCount,
        messageText,
        senderId
      );

      setSmsHistory(prev => [result, ...prev]);
      setSmsNotice(`Bulk SMS broadcast successfully queued to ${result.recipientCount} field personnel via Africa's Talking!`);
      setTimeout(() => setSmsNotice(null), 5000);
    } catch (err) {
      console.error('Failed to send SMS', err);
    } finally {
      setIsSendingSMS(false);
    }
  };

  // USSD Simulator Handlers
  const handleStartUSSD = () => {
    if (ussdInput.trim() !== '*384*27#') {
      setUssdScreenText('Error: Invalid USSD Service Code. Dial *384*27#.');
      return;
    }
    setUssdSessionActive(true);
    setUssdSessionHistory([]);
    setUssdKeyInput('');
    const res = handleUSSDRequest({
      sessionId: `USSD_${Date.now()}`,
      serviceCode: '*384*27#',
      phoneNumber: '+254722000111',
      text: '',
    }, currentTenant.candidateName);
    setUssdScreenText(res.message);
  };

  const handleSendUSSDReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ussdSessionActive || !ussdKeyInput) return;

    const newHistory = [...ussdSessionHistory, ussdKeyInput];
    setUssdSessionHistory(newHistory);
    const fullText = newHistory.join('*');

    const res = handleUSSDRequest({
      sessionId: `USSD_ACTIVE`,
      serviceCode: '*384*27#',
      phoneNumber: '+254722000111',
      text: fullText,
    }, currentTenant.candidateName);

    setUssdScreenText(res.message);
    setUssdKeyInput('');

    if (res.type === 'END') {
      setUssdSessionActive(false);
    }
  };

  const handleResetUSSD = () => {
    setUssdSessionActive(false);
    setUssdSessionHistory([]);
    setUssdKeyInput('');
    setUssdScreenText('Dial *384*27# to initiate field USSD session.');
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-stone-200/90 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">War Room Communications & Field USSD</h2>
            <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.badgeColor}`}>
              {roleInfo.title}
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Alphanumeric bulk SMS dispatch via Africa&apos;s Talking and feature phone (<em>Kabambe</em>) USSD session gateway for <strong className="text-stone-900">{currentTenant.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-semibold">
            <Radio className="w-3.5 h-3.5 text-emerald-600 war-room-pulse" />
            AT Gateway Ready
          </span>
        </div>
      </div>

      {smsNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between animate-scale-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{smsNotice}</span>
          </div>
          <button onClick={() => setSmsNotice(null)} className="text-[11px] font-bold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Alphanumeric Bulk SMS Dispatcher */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-teal-700" />
                  Alphanumeric Bulk SMS Dispatcher
                </h3>
                <p className="text-xs text-stone-500">Broadcast instant battle orders directly to all registered agents</p>
              </div>
              <span className="text-xs font-mono text-stone-500">Rate: KES 0.80 / SMS</span>
            </div>

            <form onSubmit={handleSendSMS} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-700 font-medium mb-1">Target Personnel Cadre</label>
                  <select
                    value={selectedTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl p-2.5 text-stone-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                  >
                    {CAMPAIGN_SMS_TARGETS.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.label} ({t.recipientCount} Recipients)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-stone-700 font-medium mb-1">Branded Sender ID</label>
                  <input
                    type="text"
                    value={senderId}
                    onChange={(e) => setSenderId(e.target.value.toUpperCase().slice(0, 11))}
                    maxLength={11}
                    className="w-full bg-white border border-stone-200 rounded-xl p-2.5 text-stone-900 font-mono uppercase focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                    placeholder="e.g. KAMILI_CMD"
                  />
                  <span className="text-[10px] text-stone-500 mt-0.5 block">Max 11 chars alphanumeric (CA registered)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-stone-700 font-medium">Broadcast Message</label>
                  <span className={`text-[11px] font-mono ${charCount > 160 ? 'text-amber-700 font-semibold' : 'text-stone-500'}`}>
                    {charCount} / 160 chars ({segments} {segments === 1 ? 'segment' : 'segments'})
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full bg-[#f8f9f7] border border-stone-200 rounded-xl p-3 text-stone-900 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 resize-none font-sans leading-relaxed transition-colors"
                />
              </div>

              {/* Cost & Delivery Estimation Card */}
              <div className="p-4 bg-[#f8f9f7] rounded-xl border border-stone-200 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-stone-500">Estimated Gateway Cost:</div>
                  <div className="text-base font-extrabold text-teal-800 font-mono">
                    KES {estimatedCostKES}
                  </div>
                </div>
                <div className="text-right text-[11px] text-stone-500">
                  <div>Recipients: <strong className="text-stone-900">{activeTarget.recipientCount}</strong></div>
                  <div>Carrier Delivery: <strong className="text-teal-700">Safaricom &amp; Airtel</strong></div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSendingSMS || !messageText.trim()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-teal-700/20 btn-tactile"
                >
                  <Send className={`w-4 h-4 ${isSendingSMS ? 'animate-bounce' : ''}`} />
                  <span>{isSendingSMS ? "Broadcasting via Africa's Talking..." : `Dispatch SMS to ${activeTarget.recipientCount} Agents`}</span>
                </button>
              </div>
            </form>
          </div>

          {/* SMS Broadcast History */}
          <div className="bg-white border border-stone-200/90 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">Recent SMS Broadcast Log</h3>
              <span className="text-xs text-stone-500">{smsHistory.length} broadcasts</span>
            </div>

            <div className="divide-y divide-stone-200/70">
              {smsHistory.map((item) => (
                <div key={item.messageId} className="p-4 flex items-center justify-between gap-4 text-xs hover:bg-[#f8f9f7] transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{item.recipientsPreview}</span>
                      <span className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-teal-50 border border-teal-200 text-teal-800 font-semibold">
                        {item.senderId}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      {item.recipientCount} delivered • {item.segmentsPerRecipient} SMS segment • {item.dispatchedAt}
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-teal-800 font-bold">KES {item.totalCostKES.toFixed(2)}</div>
                    <span className="text-[10px] text-emerald-700 uppercase font-semibold">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Feature Phone ("Kabambe") USSD Simulator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-teal-700" />
                  Feature Phone USSD Simulator
                </h3>
                <p className="text-xs text-stone-500">Test how grassroots agents with basic <em>kabambe</em> phones interact with KamiliOS</p>
              </div>
              <button 
                onClick={handleResetUSSD}
                className="text-xs text-stone-500 hover:text-teal-800 flex items-center gap-1 font-medium transition-colors"
                title="Reset USSD session"
              >
                <RefreshCw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Visual Phone Casing (Warm Graphite Hardware Look) */}
            <div className="mx-auto max-w-[280px] bg-stone-800 border-4 border-stone-700 rounded-[36px] p-5 shadow-xl space-y-4">
              {/* Speaker & Earpiece */}
              <div className="w-12 h-1.5 bg-stone-600 rounded-full mx-auto" />

              {/* LCD Screen (Classic Nokia/Kabambe Sage-Green LCD) */}
              <div className="bg-[#dce7d5] border-2 border-[#b7cab0] rounded-xl p-4 min-h-[190px] flex flex-col justify-between font-mono text-[11px] text-[#1c3322] shadow-inner select-none">
                <div className="flex justify-between text-[9px] text-[#2f5238] border-b border-[#b7cab0] pb-1 font-bold">
                  <span>SAFARICOM</span>
                  <span>4/4 G</span>
                </div>

                <div className="py-2 text-left whitespace-pre-line leading-relaxed overflow-y-auto max-h-[140px]">
                  {ussdScreenText}
                </div>

                <div className="text-[9px] text-right text-[#2f5238] border-t border-[#b7cab0] pt-1 font-semibold">
                  {ussdSessionActive ? 'CON (Session Live)' : 'IDLE'}
                </div>
              </div>

              {/* Input & Dial Bar */}
              {!ussdSessionActive ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ussdInput}
                      onChange={(e) => setUssdInput(e.target.value)}
                      className="w-full bg-stone-700 border border-stone-600 rounded-lg p-2 text-center text-xs text-white font-mono tracking-wider focus:outline-none focus:border-teal-400"
                    />
                    <button
                      onClick={handleStartUSSD}
                      className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs btn-tactile"
                    >
                      Call
                    </button>
                  </div>
                  <span className="text-[10px] text-stone-400 text-center block">Dial code: *384*27#</span>
                </div>
              ) : (
                <form onSubmit={handleSendUSSDReply} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Type option (e.g. 1)..."
                      value={ussdKeyInput}
                      onChange={(e) => setUssdKeyInput(e.target.value)}
                      className="w-full bg-stone-700 border border-teal-400 rounded-lg p-2 text-center text-xs text-white font-mono focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs btn-tactile"
                    >
                      Send
                    </button>
                  </div>
                </form>
              )}

              {/* Hardware Keypad Simulation */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (!ussdSessionActive) {
                        setUssdInput(prev => prev + key);
                      } else {
                        setUssdKeyInput(prev => prev + key);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-stone-700 hover:bg-stone-600 border border-stone-600 text-xs font-bold text-stone-100 active:scale-95 transition-all shadow-sm"
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
