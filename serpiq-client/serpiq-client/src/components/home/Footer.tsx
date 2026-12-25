/* eslint-disable @typescript-eslint/no-explicit-any */
import { homefooterLinks } from "../../assets/assets";
import { SiX, SiInstagram, SiFacebook, SiTwitch } from "@icons-pack/react-simple-icons";

export default function Footer() {
    return (
        <footer className="border-t border-border py-12 bg-card text-foreground">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-6 gap-12 mb-12">
                    <div className="col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
                                <rect width="24" height="24" rx="6" className="fill-primary" />
                                <path d="M6.5 16.5v-3.5M12 16.5V9.5M17.5 16.5v-10" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" />
                                <circle cx="17.5" cy="6.5" r="1.25" fill="var(--background)" />
                            </svg>
                            <span className="text-xl font-semibold tracking-tight">Serp<span className="text-primary">IQ</span></span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-6 w-5/6">Optimize your website for search engines with AI-powered insights and real-time tracking.</p>
                        <div className="flex items-center gap-4">
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <SiX size={20} />
                            </a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <SiInstagram size={20} />
                            </a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <SiFacebook size={20} />
                            </a>
                            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                                <SiTwitch size={20} />
                            </a>
                        </div>
                    </div>

                    {homefooterLinks.map((section: any) => (
                        <div key={section.title}>
                            <h3 className="mb-4">{section.title}</h3>
                            <ul className="space-y-1">
                                {section.links.map((link: any) => (
                                    <li key={link}>
                                        <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} SerpIQ. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <span className="text-xs text-muted-foreground">Status: All Systems Operational</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
