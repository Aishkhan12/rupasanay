"use client";

import RegistrationForm from "@/components/RegistrationForm";
import { createAccountConfig } from "@/config/formConfigs";

export default function RegisterPage() {
  return <RegistrationForm config={createAccountConfig} />;
}
