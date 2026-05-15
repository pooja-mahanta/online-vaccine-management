import React from "react";
import AnimatedPage from "../components/AnimatedPage";

export default function TermsAndConditions() {
  return (
    <AnimatedPage title="Terms & Conditions">
      <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 text-gray-200 leading-relaxed">
        <h2 className="text-2xl font-bold mb-4 text-white">1. Data Privacy</h2>
        <p className="mb-6">
          Your medical records and vaccine appointments are stored securely and encrypted.
        </p>
        
        <h2 className="text-2xl font-bold mb-4 text-white">2. Appointment Policy</h2>
        <p className="mb-6">
          Please arrive 15 minutes before your scheduled vaccine appointment.
        </p>

        <button 
          onClick={() => window.history.back()}
          className="mt-4 px-6 py-2 bg-purple-600 rounded-xl text-white hover:bg-purple-500"
        >
          Go Back
        </button>
      </div>
    </AnimatedPage>
  );
}