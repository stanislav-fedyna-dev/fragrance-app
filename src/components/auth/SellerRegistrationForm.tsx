"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { DocumentUpload } from "~/components/auth/DocumentUpload";
import {
  sellerRegistrationSchema,
  type SellerRegistrationInput,
} from "~/lib/validators/seller";
import { api } from "~/trpc/react";

type Step = 1 | 2 | 3 | 4;

const TOTAL_STEPS = 4;

function StepIndicator({ current, total }: { current: Step; total: number }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-3">
      {Array.from({ length: total }, (_, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < current;
        const isActive = stepNum === current;
        return (
          <div
            key={i}
            className={`h-2 w-2 rounded-full transition-colors ${
              isCompleted
                ? "bg-[#2D8B5A]"
                : isActive
                  ? "bg-sage"
                  : "bg-lichen/40"
            }`}
            aria-label={`Крок ${stepNum} з ${total}`}
          />
        );
      })}
      <span className="ml-2 text-xs text-lichen">
        Крок {current} з {total}
      </span>
    </div>
  );
}

export function SellerRegistrationForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [documentUrls, setDocumentUrls] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm<SellerRegistrationInput>({
    resolver: zodResolver(sellerRegistrationSchema),
    defaultValues: {
      email: "",
      phone: "",
      sellerType: undefined as unknown as "fop" | "individual",
    },
    mode: "onBlur",
  });

  const sellerType = watch("sellerType");

  const registerMutation = api.seller.register.useMutation({
    onSuccess: () => {
      setIsSuccess(true);
    },
  });

  const nextStep = async () => {
    let fieldsToValidate: string[] = [];

    switch (step) {
      case 1:
        fieldsToValidate = ["email", "phone"];
        break;
      case 2:
        fieldsToValidate = ["sellerType"];
        break;
      case 3:
        if (sellerType === "fop") {
          fieldsToValidate = ["companyName", "edrpou"];
        } else {
          fieldsToValidate = ["fullName", "idNumber"];
        }
        break;
    }

    const valid = await trigger(fieldsToValidate as (keyof SellerRegistrationInput)[]);
    if (valid && step < 4) {
      setStep((step + 1) as Step);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
    }
  };

  const onSubmit = (data: SellerRegistrationInput) => {
    if (documentUrls.length === 0) return;
    registerMutation.mutate({
      registration: data,
      documentUrls,
    });
  };

  // Success screen (AC #6)
  if (isSuccess) {
    return (
      <div className="mx-auto w-full max-w-[480px] px-4 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-[#2D8B5A]" />
          <h1 className="font-display text-[22px] font-bold text-deep-forest">
            Заявка на верифікацію
          </h1>
          <p className="mt-2 text-sm text-lichen">
            Розглянемо протягом 24-48 годин
          </p>
          <Button
            className="mt-6 h-12 w-full rounded-[14px] bg-sage text-base font-medium text-cream hover:bg-sage/90"
            onClick={() => router.push("/seller/dashboard")}
          >
            Перейти до кабінету
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[480px] px-4">
      <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 text-center">
          <h1 className="font-display text-2xl font-bold text-deep-forest">
            Реєстрація продавця
          </h1>
          <p className="mt-1 text-sm text-lichen">
            Заповніть дані для створення акаунту продавця
          </p>
        </div>

        <StepIndicator current={step} total={TOTAL_STEPS} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Step 1: Email + Phone */}
          {step === 1 && (
            <>
              <div>
                <label
                  htmlFor="seller-email"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  Email
                </label>
                <Input
                  id="seller-email"
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-phone"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  Телефон
                </label>
                <Input
                  id="seller-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+380XXXXXXXXX"
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!errors.phone}
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Step 2: Seller type selection */}
          {step === 2 && (
            <Controller
              control={control}
              name="sellerType"
              render={({ field }) => (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-deep-forest">
                    Тип продавця
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => field.onChange("fop")}
                      className={`rounded-xl border-2 p-4 text-center transition-all ${
                        field.value === "fop"
                          ? "border-sage bg-sage/5"
                          : "border-[#C4B99A]/50 hover:border-sage/50"
                      }`}
                    >
                      <span className="block text-lg font-semibold text-deep-forest">
                        ФОП
                      </span>
                      <span className="mt-1 block text-xs text-lichen">
                        Фізична особа-підприємець
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => field.onChange("individual")}
                      className={`rounded-xl border-2 p-4 text-center transition-all ${
                        field.value === "individual"
                          ? "border-sage bg-sage/5"
                          : "border-[#C4B99A]/50 hover:border-sage/50"
                      }`}
                    >
                      <span className="block text-lg font-semibold text-deep-forest">
                        Фіз. особа
                      </span>
                      <span className="mt-1 block text-xs text-lichen">
                        Фізична особа
                      </span>
                    </button>
                  </div>
                  {errors.sellerType && (
                    <p className="text-sm text-error" role="alert">
                      {errors.sellerType.message}
                    </p>
                  )}
                </div>
              )}
            />
          )}

          {/* Step 3: Type-specific details */}
          {step === 3 && sellerType === "fop" && (
            <>
              <div>
                <label
                  htmlFor="seller-company"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  Назва компанії
                </label>
                <Input
                  id="seller-company"
                  placeholder="ФОП Іванов І.І."
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!(errors as Record<string, { message?: string }>).companyName}
                  {...register("companyName" as keyof SellerRegistrationInput)}
                />
                {(errors as Record<string, { message?: string }>).companyName && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {(errors as Record<string, { message?: string }>).companyName?.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-edrpou"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  ЄДРПОУ
                </label>
                <Input
                  id="seller-edrpou"
                  placeholder="12345678"
                  maxLength={8}
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!(errors as Record<string, { message?: string }>).edrpou}
                  {...register("edrpou" as keyof SellerRegistrationInput)}
                />
                {(errors as Record<string, { message?: string }>).edrpou && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {(errors as Record<string, { message?: string }>).edrpou?.message}
                  </p>
                )}
              </div>
            </>
          )}

          {step === 3 && sellerType === "individual" && (
            <>
              <div>
                <label
                  htmlFor="seller-fullname"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  Повне ім&apos;я (ПІБ)
                </label>
                <Input
                  id="seller-fullname"
                  placeholder="Іванов Іван Іванович"
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!(errors as Record<string, { message?: string }>).fullName}
                  {...register("fullName" as keyof SellerRegistrationInput)}
                />
                {(errors as Record<string, { message?: string }>).fullName && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {(errors as Record<string, { message?: string }>).fullName?.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-idnumber"
                  className="mb-1.5 block text-sm font-medium text-deep-forest"
                >
                  Номер документа
                </label>
                <Input
                  id="seller-idnumber"
                  placeholder="123456789"
                  className="h-11 rounded-[10px] border-[#C4B99A]"
                  aria-invalid={!!(errors as Record<string, { message?: string }>).idNumber}
                  {...register("idNumber" as keyof SellerRegistrationInput)}
                />
                {(errors as Record<string, { message?: string }>).idNumber && (
                  <p className="mt-1 text-sm text-error" role="alert">
                    {(errors as Record<string, { message?: string }>).idNumber?.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Step 4: Document upload + Submit */}
          {step === 4 && (
            <>
              <div>
                <p className="mb-2 text-sm font-medium text-deep-forest">
                  Документи для верифікації
                </p>
                <p className="mb-3 text-xs text-lichen">
                  {sellerType === "fop"
                    ? "Завантажте свідоцтво ФОП або виписку з ЄДР"
                    : "Завантажте фото паспорта або ID-картки"}
                </p>
                <DocumentUpload
                  onFilesChange={setDocumentUrls}
                  maxFiles={5}
                  error={
                    documentUrls.length === 0 && registerMutation.isError
                      ? "Завантажте хоча б один документ"
                      : undefined
                  }
                />
              </div>
            </>
          )}

          {/* Server error */}
          {registerMutation.isError && (
            <p className="text-sm text-error" role="alert">
              {registerMutation.error.message}
            </p>
          )}

          {/* Navigation buttons */}
          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="h-12 flex-1 rounded-[14px] border-[#C4B99A] text-base"
              >
                Назад
              </Button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                onClick={nextStep}
                className="h-12 flex-1 rounded-[14px] bg-sage text-base font-medium text-cream hover:bg-sage/90"
              >
                Далі
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={
                  registerMutation.isPending || documentUrls.length === 0
                }
                className="h-12 flex-1 rounded-[14px] bg-sage text-base font-medium text-cream hover:bg-sage/90"
              >
                {registerMutation.isPending
                  ? "Відправка..."
                  : "Подати заявку"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
