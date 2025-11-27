import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';

const Contact: React.FC = () => {
  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">Get in Touch</h1>
          <p className="text-slate-400">Have questions about our curriculum? We're here to help.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
             <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800">
                <h3 className="text-xl font-bold text-white mb-6">Contact Information</h3>
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="p-3 bg-indigo-500/10 rounded-lg mr-4">
                      <Mail className="h-6 w-6 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Email</p>
                      <p className="text-white text-lg">support@deltaxcel.ai</p>
                      <p className="text-white text-lg">partnerships@deltaxcel.ai</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="p-3 bg-indigo-500/10 rounded-lg mr-4">
                      <Phone className="h-6 w-6 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Phone</p>
                      <p className="text-white text-lg">+1 (888) 420-5555</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="p-3 bg-indigo-500/10 rounded-lg mr-4">
                      <MapPin className="h-6 w-6 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Headquarters</p>
                      <p className="text-white text-lg">
                        101 Tech Plaza, Suite 400<br />
                        San Francisco, CA 94107
                      </p>
                    </div>
                  </div>
                </div>
             </div>
             
             <div className="bg-indigo-900/20 p-8 rounded-2xl border border-indigo-500/20">
               <h3 className="text-xl font-bold text-indigo-200 mb-2">FAQs</h3>
               <p className="text-indigo-200/70 mb-4">Looking for quick answers? Check our Frequently Asked Questions.</p>
               <button className="text-indigo-400 font-medium hover:text-indigo-300 transition-colors">Visit Help Center &rarr;</button>
             </div>
          </div>

          {/* Contact Form */}
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800">
            <h3 className="text-xl font-bold text-white mb-6">Send us a Message</h3>
            <form className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Full Name</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                <input type="email" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Subject</label>
                <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none">
                  <option>General Inquiry</option>
                  <option>Course Support</option>
                  <option>Enterprise Training</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Message</label>
                <textarea rows={4} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"></textarea>
              </div>
              <button type="submit" className="w-full bg-white text-slate-950 hover:bg-slate-200 font-bold py-3 rounded-lg transition-colors">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
