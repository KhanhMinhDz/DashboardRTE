"use client";
import { XCircle } from "lucide-react";
import React from "react";

export const Modal = ({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) => (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-[100]">
        <div className="bg-white text-gray-900 rounded-2xl shadow-xl max-w-4xl w-full mx-4 flex flex-col max-h-[90vh] animate-fade-in-up">
            <div className="flex-shrink-0 flex justify-between items-center p-6 border-b">
                <h3 className="text-xl font-semibold text-green-900">{title}</h3>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XCircle size={24} /></button>
            </div>
            <div className="flex-grow overflow-y-auto p-6">
                {children}
            </div>
        </div>
    </div>
);

export const Section = ({ title, icon: Icon, children, actions }: { title: string, icon: any, children: React.ReactNode, actions?: React.ReactNode }) => ( <section className="rounded-2xl bg-white/50 border border-green-200 p-5 animate-fade-in-up"> <div className="flex items-center justify-between text-green-900"> <h2 className="flex items-center gap-3 text-lg font-semibold"><Icon size={18} /> {title}</h2> <div className="flex items-center gap-2">{actions}</div> </div> <div className="mt-4 text-green-800">{children}</div> </section> );
