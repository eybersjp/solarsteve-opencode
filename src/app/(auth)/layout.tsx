export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col items-center justify-center p-12">
        <div className="max-w-md text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-yellow-500 mb-6 mx-auto">
            <svg
              className="h-10 w-10 text-slate-900"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Solar Steve</h1>
          <p className="text-lg text-slate-300 mb-8">
            Solar Business CRM & Project Management Platform
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-yellow-500 font-semibold">CRM</div>
              <div className="text-sm text-slate-400">
                Manage leads & customers
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-yellow-500 font-semibold">Projects</div>
              <div className="text-sm text-slate-400">
                Track installations
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-yellow-500 font-semibold">Quotes</div>
              <div className="text-sm text-slate-400">
                Build professional proposals
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <div className="text-yellow-500 font-semibold">Support</div>
              <div className="text-sm text-slate-400">
                After-sales service
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
