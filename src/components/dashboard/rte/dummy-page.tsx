"use client";
import { Section } from "./ui-elements";

export const DummyPage = ({ title, icon: Icon }: { title: string, icon: any }) => <Section title={title} icon={Icon}><div className="text-center p-8">Nội dung cho trang "{title}".</div></Section>;
