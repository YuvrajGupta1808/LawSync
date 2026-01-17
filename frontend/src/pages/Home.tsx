import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle,
  FileText,
  Globe,
  Mail,
  Phone,
  Scale,
  Shield,
  TrendingUp,
  Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#f5f1ed]">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left Content */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                className="max-w-xl"
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-[#c4a57b]/20 mb-8"
                >
                  <Scale className="w-4 h-4 text-[#8b6f47]" />
                  <span className="text-sm font-medium text-[#8b6f47]">AI-Powered Legal Intelligence</span>
                </motion.div>

                <h1 className="font-serif text-5xl lg:text-6xl font-bold text-[#2c2c2c] mb-6 leading-[1.1]">
                  Legal Expertise<br />
                  Work with <span className="italic text-[#8b6f47]">Integrity</span><br />
                  and Beneficial<br />
                  Results
                </h1>
                
                <p className="text-base text-[#6b6b6b] mb-8 leading-relaxed max-w-md">
                  Transform your legal research with intelligent AI agents that discover, analyze, and deliver precise insights. Our platform combines cutting-edge technology with legal expertise.
                </p>

                <div className="flex flex-wrap gap-4 mb-16">
                  <Button 
                    size="lg" 
                    className="bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-full px-8 h-12 text-base shadow-sm"
                    onClick={() => navigate("/scout")}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="rounded-full px-8 h-12 text-base border-2 border-[#2c2c2c] text-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-white"
                  >
                    Book Consultation
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-8 pt-8 border-t border-[#d4c4b0]">
                  {[
                    { value: "1,000+", label: "Trusted Clients Served" },
                    { value: "$50M+", label: "Recovered in Legal Cases" },
                    { value: "98%", label: "Client Satisfaction Rate" }
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                    >
                      <div className="font-serif text-3xl lg:text-4xl font-bold text-[#2c2c2c] mb-2">
                        {stat.value}
                      </div>
                      <div className="text-xs text-[#6b6b6b] leading-tight">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Right Image */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="relative lg:ml-auto max-w-md"
              >
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#e8dfd5] to-[#d4c4b0] shadow-2xl p-6 lg:p-8">
                  {/* Decorative background elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#8b6f47]/5 rounded-full blur-3xl"></div>
                  <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#c4a57b]/10 rounded-full blur-3xl"></div>
                  
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-xl ring-1 ring-black/5">
                    <img 
                      src="/home.png" 
                      alt="Legal AI Platform - Justice scales representing legal expertise" 
                      className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                    />
                    {/* Image overlay gradient for depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none"></div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Practice Areas Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="font-serif text-4xl lg:text-5xl font-bold text-[#2c2c2c] mb-4">
                Our Legal <span className="italic text-[#8b6f47]">Practice Areas</span>
              </h2>
              <p className="text-base text-[#6b6b6b] max-w-2xl mx-auto">
                Comprehensive AI-powered legal research across multiple practice areas
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Globe,
                  title: "Browsing Agent",
                  description: "AI-powered browser automation for forms, research, and data extraction",
                  path: "/browsing"
                },
                {
                  icon: FileText,
                  title: "Personal Injury",
                  description: "AI-powered case analysis and precedent research for personal injury claims"
                },
                {
                  icon: Briefcase,
                  title: "Business Legality",
                  description: "Strategic legal counsel for your business with intelligent document review"
                },
                {
                  icon: Users,
                  title: "Family Disputes",
                  description: "Compassionate guidance through family law matters with AI insights"
                },
                {
                  icon: Shield,
                  title: "Real Estate Advocacy",
                  description: "Excellence in navigating real estate transactions and disputes"
                }
              ].map((area, index) => (
                <motion.div
                  key={area.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="bg-[#faf8f6] border border-[#e8dfd5] rounded-2xl p-8 hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => area.path && navigate(area.path)}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#e8dfd5] flex items-center justify-center mb-6 group-hover:bg-[#8b6f47]/5 transition-colors">
                    <area.icon className="w-8 h-8 text-[#8b6f47]" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#2c2c2c] mb-3">
                    {area.title}
                  </h3>
                  <p className="text-sm text-[#6b6b6b] leading-relaxed">
                    {area.description}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-center mt-12"
            >
              <Button variant="outline" className="rounded-full border-2 border-[#2c2c2c] text-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-white px-8">
                See More Legal Services
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="py-20 bg-[#f5f1ed]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="font-serif text-4xl lg:text-5xl font-bold text-[#2c2c2c] mb-6 leading-tight">
                  The Leading <span className="italic text-[#8b6f47]">Legal Expertise</span>
                </h2>
                <p className="text-base text-[#6b6b6b] mb-10 leading-relaxed">
                  At LawSync.io, we combine traditional legal excellence with cutting-edge AI technology to provide unparalleled legal research and analysis.
                </p>

                <div className="space-y-6">
                  {[
                    {
                      title: "Work Integrity",
                      description: "We uphold the highest standards of ethical practice and professional integrity in every case"
                    },
                    {
                      title: "Client-Centric Service",
                      description: "Your success is our priority. We provide personalized attention and strategic guidance"
                    },
                    {
                      title: "Community Involvement",
                      description: "We believe in giving back to the community and making legal services accessible"
                    }
                  ].map((item, index) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#8b6f47]/10 flex items-center justify-center mt-1">
                        <CheckCircle className="w-4 h-4 text-[#8b6f47]" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-[#2c2c2c] mb-2 text-base">{item.title}</h4>
                        <p className="text-sm text-[#6b6b6b] leading-relaxed">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <Button 
                  className="bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-full mt-10 px-8"
                  onClick={() => navigate("/scout")}
                >
                  Start Your Research
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <div className="aspect-square rounded-3xl bg-gradient-to-br from-[#d4c4b0] to-[#c4a57b] flex items-center justify-center shadow-xl">
                  <TrendingUp className="w-40 h-40 text-white/30" />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-serif text-4xl lg:text-5xl font-bold text-[#2c2c2c] mb-6">
                Ready to Transform Your Legal Research?
              </h2>
              <p className="text-base text-[#6b6b6b] mb-10 max-w-2xl mx-auto">
                Join thousands of legal professionals who trust LawSync.io for intelligent legal research
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button 
                  size="lg" 
                  className="bg-[#8b6f47] hover:bg-[#7a5f3a] text-white rounded-full px-8 h-12"
                  onClick={() => navigate("/scout")}
                >
                  Get Started Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="rounded-full px-8 h-12 border-2 border-[#2c2c2c] text-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-white"
                  onClick={() => navigate("/deep")}
                >
                  Try Deep Research
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-[#e8dfd5] bg-[#faf8f6]">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <Scale className="w-6 h-6 text-[#8b6f47]" />
                  <span className="font-serif text-xl font-semibold text-[#2c2c2c]">LawSync.io</span>
                </div>
                <p className="text-sm text-[#6b6b6b] mb-4 max-w-md">
                  AI-powered legal intelligence platform transforming how legal professionals conduct research and analysis.
                </p>
                <div className="flex gap-3">
                  <Button size="sm" variant="outline" className="gap-2 border-[#d4c4b0] text-[#6b6b6b] hover:bg-[#8b6f47] hover:text-white hover:border-[#8b6f47]">
                    <Phone className="w-4 h-4" />
                    Contact
                  </Button>
                  <Button size="sm" variant="outline" className="gap-2 border-[#d4c4b0] text-[#6b6b6b] hover:bg-[#8b6f47] hover:text-white hover:border-[#8b6f47]">
                    <Mail className="w-4 h-4" />
                    Email
                  </Button>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-[#2c2c2c] mb-3">Services</h4>
                <ul className="space-y-2 text-sm text-[#6b6b6b]">
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors" onClick={() => navigate("/browsing")}>Browsing Agent</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors" onClick={() => navigate("/scout")}>Scout Agent</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors" onClick={() => navigate("/deep")}>Deep Research</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors">Case Analysis</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-[#2c2c2c] mb-3">Company</h4>
                <ul className="space-y-2 text-sm text-[#6b6b6b]">
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors">About Us</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors">Careers</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors">Privacy Policy</li>
                  <li className="hover:text-[#8b6f47] cursor-pointer transition-colors">Terms of Service</li>
                </ul>
              </div>
            </div>
            
            <div className="pt-8 border-t border-[#e8dfd5] text-center">
              <p className="text-sm text-[#6b6b6b]">
                © 2026 LawSync.io - AI Legal Intelligence Platform
              </p>
              <p className="text-xs text-[#6b6b6b] mt-2">
                Powered by Yutori API
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Home;
