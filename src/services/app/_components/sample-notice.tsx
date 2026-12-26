import Link from "next/link";
import { Button } from "@/lib/components/ui/button";

/** 견본 상점에서 로그인·가입·결제 결과 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="shop-auth">
      <h1 className="shop-page-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        로그인 없이 둘러볼 수 있습니다. 장바구니와 견본 주문은 이 브라우저에만
        저장하며, 실제 주문 접수와 결제는 없습니다.
      </p>
      <Button asChild>
        <Link href="/products">상품 둘러보기</Link>
      </Button>
    </main>
  );
}
