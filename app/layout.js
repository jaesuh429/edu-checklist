import "./globals.css";

export const metadata = {
  title: "클로드 교육 사전 준비 체크리스트",
  description: "교육 신청자 참석 여부 및 사전 준비사항 관리 체크리스트",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
