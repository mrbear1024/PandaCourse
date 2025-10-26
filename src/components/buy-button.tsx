"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button, type ButtonProps } from "@/components/ui/button";

interface BuyButtonProps extends ButtonProps {
  courseId: string;
  isPurchased?: boolean;
  provider?: "MOCK" | "WECHAT" | "ALIPAY" | "STRIPE";
}

export function BuyButton({
  courseId,
  isPurchased,
  provider = "MOCK",
  children,
  ...props
}: BuyButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleClick = async () => {
    if (isPurchased) {
      router.push(`/course/${courseId}/content`);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/checkout/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ courseId, provider }),
      });

      if (response.status === 401) {
        router.push(`/auth/login?next=/checkout?courseId=${courseId}`);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error?.message ?? "下单失败");
      }

      if (data.paymentIntentUrl) {
        window.location.href = data.paymentIntentUrl;
        return;
      }

      // MOCK 支付直接确认
      const confirmResponse = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId: data.orderId }),
      });
      const confirmData = await confirmResponse.json();

      if (!confirmResponse.ok) {
        throw new Error(confirmData?.error?.message ?? "支付失败");
      }

      router.push(
        `/checkout/success?orderId=${data.orderId}&status=${confirmData.status}`,
      );
    } catch (error) {
      console.error(error);
      alert((error as Error).message ?? "操作失败，请稍后再试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleClick} disabled={isLoading} {...props}>
      {isLoading ? "处理中..." : children ?? "立即购买"}
    </Button>
  );
}
