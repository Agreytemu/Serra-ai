/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { HelpCircle, Search, Mail, Send, Award, Sparkles, MessageSquare } from "lucide-react";

export default function HelpView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [ticketSent, setTicketSent] = useState(false);
  const [ticketText, setTicketText] = useState("");
  const [ticketMail, setTicketMail] = useState("");

  const faqs = [
    {
      q: "What is TOTOO AI?",
      a: "TOTOO AI is a state-of-the-art full-stack conversational workspace that wraps standard model tokens with cognitive memory facts caching, vocal playback synthesis, and file upload systems in one beautiful obsidian dashboard."
    },
    {
      q: "How does the AI Memory fact mapping function?",
      a: "By turning on 'Active Cognition Settings', TOTOO tracks statements you make (for example, your developer skill layer) and saves them in local memory facts. These guidelines are then appended automatically to future prompts."
    },
    {
      q: "Are the file uploads fully persistent?",
      a: "In sandbox mode, file uploads translate image data instantly to data base64 arrays. They are passed as content parts straight to the Gemini Vision node to chat about layouts, charts, and scripts."
    },
    {
      q: "Does TOTOO run real synthesis?",
      a: "Yes! TOTOO is fully mapped with server-side text-to-speech APIs running on the standard Google GenAI model. When clicking speak under messages, it vocalizes responses instantly."
    }
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketMail || !ticketText) return;
    setTicketSent(true);
    setTimeout(() => {
      setTicketSent(false);
      setTicketMail("");
      setTicketText("");
    }, 3000);
  };

  return (
    <div id="help-view-center" className="p-6 md:p-8 space-y-8 max-w-4xl mx-auto h-full overflow-y-auto">
      
      <div className="border-b border-sys-border pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-sys-text-high">Help & Support Core</h2>
          <p className="text-xs text-sys-text-muted mt-0.5">Scour FAQ folders or dispatch support tickets directly to the core node</p>
        </div>
        <div className="relative shrink-0 max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sys-text-muted">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input 
            id="faq-search-input"
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search help topics..."
            className="pl-9 pr-4 py-2 bg-sys-surface border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high transition-all"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-start">
        
        {/* Left Column FAQ list */}
        <div className="md:col-span-7 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-sys-text-muted font-mono flex items-center gap-1.5 pb-2 border-b border-sys-border">
            <HelpCircle className="w-4 h-4 text-sys-accent" /> Frequently Answered Topics
          </h3>

          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <p className="text-xs text-sys-text-muted italic py-4">No matching topics located. Enter different filter keywords.</p>
            ) : (
              filteredFaqs.map((faq, idx) => (
                <div key={idx} className="p-4 bg-sys-surface border border-sys-border rounded-xl space-y-2 text-left">
                  <h4 className="text-xs font-bold text-sys-text-high font-display flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sys-accent" />
                    {faq.q}
                  </h4>
                  <p className="text-xs text-sys-text-muted leading-relaxed pl-3 font-medium">
                    {faq.a}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column Ticket Form */}
        <div className="md:col-span-5 bg-sys-surface border border-sys-border rounded-2xl p-6">
          <form onSubmit={handleSendTicket} className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-sys-text-muted font-mono flex items-center gap-1.5 pb-2 border-b border-sys-border">
              <Mail className="w-4 h-4 text-sys-purple" /> Dispatch Node Ticket
            </h3>

            {ticketSent ? (
              <div className="p-4 bg-sys-accent/15 border border-sys-accent/30 text-sys-accent rounded-xl text-xs text-center space-y-2">
                <Sparkles className="w-6 h-6 mx-auto animate-spin" />
                <div className="font-semibold">Ticket Received Successfully!</div>
                <div className="text-[10px] text-sys-text-muted leading-relaxed">Core support operations have logged this feedback. Sandbox evaluation complete.</div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono block">Your Mail Credentials</label>
                  <input 
                    id="ticket-email-input"
                    type="email" 
                    required
                    value={ticketMail}
                    onChange={(e) => setTicketMail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high transition-all font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono block">Issue Description</label>
                  <textarea 
                    id="ticket-text-input"
                    required
                    rows={4}
                    value={ticketText}
                    onChange={(e) => setTicketText(e.target.value)}
                    placeholder="Type details in full regarding visual behaviors or custom TTS sync operations..."
                    className="w-full p-3 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high resize-none transition-all font-sans"
                  />
                </div>

                <button 
                  id="ticket-submit-btn"
                  type="submit"
                  className="w-full py-3 bg-sys-purple hover:brightness-110 text-white font-semibold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Launch Support Ticket
                </button>
              </>
            )}

            <div className="p-3 bg-[#0c0d12] border border-sys-border rounded-xl flex items-center gap-2.5 text-left">
              <MessageSquare className="w-5 h-5 text-sys-accent shrink-0" />
              <p className="text-[9px] text-sys-text-muted leading-relaxed">
                Tickets are simulated as localized client-state activities for interactive sandbox validation. Replies are generated instantly.
              </p>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
