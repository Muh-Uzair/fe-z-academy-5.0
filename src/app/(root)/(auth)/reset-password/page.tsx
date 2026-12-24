import ResetPassword from "@/features/auth-and-user-management/ResetPassword";

type ResetPasswordPageProps = {
  searchParams: Promise<{ email?: string; otp?: string }>;
};

const ResetPasswordPage = async ({ searchParams }: ResetPasswordPageProps) => {
  const { email = "", otp = "" } = await searchParams;

  return <ResetPassword email={email} otp={otp} />;
};

export default ResetPasswordPage;
