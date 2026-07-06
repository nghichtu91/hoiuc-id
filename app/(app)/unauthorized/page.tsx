import { Card, CardContent } from '@/components/ui/card';

export default function Page() {
  return (
    <div className="container h-full flex items-center justify-center py-5">
      <Card className="md:w-[600px]">
        <CardContent className="p-5 md:p-10">
          <h1 className="font-semibold text-3xl mb-5">Chào mừng</h1>
          <div className="text-sm leading-6 mb-4">
            <p>Bạn không có quyền truy cập, vui lòng liên hệ với admin</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
