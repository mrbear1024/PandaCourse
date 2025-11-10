"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatCNY } from "@/lib/format";

type Provider = "ALIPAY";
// | "MOCK"
// | "WECHAT"
// | "STRIPE";

const providerOptions: Array<{
  value: Provider;
  label: string;
  description: string;
  note?: string;
}> = [
  // {
  //   value: "MOCK",
  //   label: "模拟支付（测试）",
  //   description: "系统立即确认并发放课程，适用于测试流程。",
  //   note: "推荐在开发环境或演示场景使用。",
  // },
  // {
  //   value: "WECHAT",
  //   label: "微信支付（二维码示例）",
  //   description: "生成示例二维码链接，点击“已完成支付”即可走完流程。",
  //   note: "当前展示为演示二维码，不会触发真实扣款。",
  // },
  {
    value: "ALIPAY",
    label: "支付宝支付",
        description: "跳转到支付宝支付页面，并可手动确认支付完成。",
        note: "系统将新开页面跳转至支付宝，请完成支付后返回此页确认。",
  },
  // {
  //   value: "STRIPE",
  //   label: "Stripe Checkout（国际信用卡）",
  //   description: "跳转到 Stripe Checkout 示例页，模拟海外信用卡支付。",
  //   note: "当前使用模拟地址，接入真实支付需替换凭据与实现。",
  // },
];

const providerLabelMap: Record<Provider, string> = {
  // MOCK: "模拟支付",
  // WECHAT: "微信支付",
  ALIPAY: "支付宝支付",
  // STRIPE: "Stripe",
};

type CourseSummary = {
  id: string;
  name: string;
  slug: string;
  priceInCents: number;
  isFree: boolean;
};

type PendingOrderState = {
  orderId: string;
  provider: Provider;
  redirectUrl?: string | null;
};

interface CheckoutPaymentFormProps {
  course: CourseSummary;
  databaseAvailable: boolean;
}

export function CheckoutPaymentForm({
  course,
  databaseAvailable,
}: CheckoutPaymentFormProps) {
  const router = useRouter();
  const [selectedProvider, setSelectedProvider] = useState<Provider>("ALIPAY");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrderState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isRedirecting, startRedirectTransition] = useTransition();

  const isDisabled = useMemo(() => {
    if (!databaseAvailable) return true;
    if (course.isFree) return true;
    return false;
  }, [databaseAvailable, course.isFree]);

  const handleSubmit = async () => {
    if (isDisabled) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);
    setPendingOrder(null);
    try {
      const response = await fetch("/api/checkout/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseId: course.id,
          provider: selectedProvider,
          idempotencyKey:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message ?? "创建订单失败");
      }

      // if (selectedProvider === "STRIPE") {
      //   if (data.paymentIntentUrl) {
      //     startRedirectTransition(() => {
      //       window.location.href = data.paymentIntentUrl as string;
      //     });
      //     return;
      //   }
      //   if (data.redirectUrl) {
      //     startRedirectTransition(() => {
      //       window.location.href = data.redirectUrl as string;
      //     });
      //     return;
      //   }
      // }

      if (selectedProvider === "ALIPAY" /* || selectedProvider === "WECHAT" */) {
        if (data.paymentIntentUrl ?? data.redirectUrl) {
          const url = data.paymentIntentUrl ?? data.redirectUrl;
          window.open(url, "_blank", "noopener,noreferrer");
          setPendingOrder({
            orderId: data.orderId,
            provider: selectedProvider,
            redirectUrl: url,
          });
          setInfoMessage(
            // selectedProvider === "WECHAT"
            //   ? "已打开微信支付页面，请完成支付后返回此页确认。"
            //   :
            "支付宝支付页面已在新标签页打开，请在完成支付后点击下方按钮确认。",
          );
          return;
        }
        throw new Error("支付链接生成失败，请稍后再试。");
      }

      // // Default to MOCK 或未知 provider → 直接确认支付
      // await confirmPayment(data.orderId);
    } catch (error) {
      setErrorMessage((error as Error).message ?? "支付发起失败，请稍后再试。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmPayment = async (
    orderId: string,
    payload?: Record<string, unknown>,
  ) => {
    setIsConfirming(true);
    setErrorMessage(null);
    setInfoMessage(null);
    try {
      const response = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          providerResult: payload,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message ?? "确认支付失败");
      }

      if (data.status === "PAID") {
        router.push(`/checkout/success?orderId=${orderId}&status=PAID`);
        router.refresh();
        return;
      }

      setInfoMessage("订单正在确认中，请稍后在成功页查看最新状态。");
      router.push(`/checkout/success?orderId=${orderId}&status=${data.status}`);
    } catch (error) {
      setErrorMessage((error as Error).message ?? "确认支付失败，请稍后再试。");
    } finally {
      setIsConfirming(false);
    }
  };

  const renderPendingOrder = () => {
    if (!pendingOrder) return null;

    return (
      <div className="space-y-3 rounded-xl border border-primary/40 bg-primary/5 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">
              等待支付确认（{providerLabelMap[pendingOrder.provider]}）
            </p>
            <p className="text-xs text-muted-foreground">订单号：{pendingOrder.orderId}</p>
          </div>
          <Badge variant="secondary">待确认</Badge>
        </div>
        {/* {pendingOrder.provider === "WECHAT" && pendingOrder.redirectUrl ? (
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              已跳转至微信支付页面，如未自动打开可{" "}
              <a
                href={pendingOrder.redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                手动点击此处重新打开
              </a>
              。
            </p>
            <p className="text-xs text-muted-foreground">
              （本示例使用微信 H5 支付链接，完成支付后请返回此页进行确认）
            </p>
          </div>
        ) : null} */}
        {pendingOrder.provider === "ALIPAY" && pendingOrder.redirectUrl ? (
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              支付宝支付链接：
              <a
                href={pendingOrder.redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                点击打开
              </a>
            </p>
            <p className="text-xs text-muted-foreground">
              如未自动打开页面，请点击上方链接重新访问并完成支付。
            </p>
          </div>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          disabled={isConfirming}
          onClick={() =>
            confirmPayment(pendingOrder.orderId, {
              tradeNo: pendingOrder.redirectUrl ?? `mock-trade-${pendingOrder.orderId}`,
            })
          }
        >
          {isConfirming ? "确认中..." : "我已完成支付，确认"}
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-6 shadow-lg">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">支付方式</h2>
        <p className="text-sm text-muted-foreground">
          当前课程金额：{course.isFree ? "免费" : formatCNY(course.priceInCents)}
        </p>
      </div>

      {course.isFree ? (
        <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground">
          此课程免费，无需支付即可学习。
        </div>
      ) : null}

      {!databaseAvailable ? (
        <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
          当前站点运行在演示模式，尚未连接数据库，支付功能不可用。
        </div>
      ) : null}

      <div className="space-y-2">
        {providerOptions.map((option) => {
          const isActive = option.value === selectedProvider;
          return (
            <button
              key={option.value}
              type="button"
              className={cn(
                "w-full rounded-xl border px-4 py-3 text-left transition hover:border-primary/60",
                isActive
                  ? "border-primary bg-primary/10"
                  : "border-border/60 bg-background/80",
              )}
              onClick={() => setSelectedProvider(option.value)}
              disabled={isSubmitting || isDisabled}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                  {option.note ? (
                    <p className="text-xs text-muted-foreground/80">{option.note}</p>
                  ) : null}
                </div>
                {isActive ? (
                  <Badge variant="secondary" className="mt-1">
                    已选择
                  </Badge>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      <Button
        type="button"
        className="w-full"
        onClick={handleSubmit}
        disabled={isSubmitting || isDisabled || isRedirecting}
      >
        {isSubmitting ? "创建订单..." : isRedirecting ? "跳转中..." : "提交订单"}
      </Button>

      {errorMessage ? (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}
      {infoMessage ? (
        <div className="rounded-md bg-primary/10 p-3 text-sm text-primary">
          {infoMessage}
        </div>
      ) : null}

      {renderPendingOrder()}
    </div>
  );
}
