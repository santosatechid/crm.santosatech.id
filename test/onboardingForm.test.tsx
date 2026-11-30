import { beforeEach, describe, expect, it, mock } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replace = mock((_path: string) => {});
const refresh = mock(() => {});
const mutateAsync = mock(async (_input: unknown) => ({}));
const success = mock((_message: string) => {});
const error = mock((_message: string) => {});

mock.module("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
  useSearchParams: () => new URLSearchParams(),
}));

mock.module("@/hooks/clients/useClients", () => ({
  useCreateClient: () => ({ mutateAsync, isPending: false }),
}));

mock.module("sonner", () => ({ toast: { success, error } }));

mock.module("@/types", () => ({
  getErrorMessage: (cause: unknown) => String(cause),
}));

// mock.module must run before the component reads its imports, so the import is
// deliberately deferred instead of hoisted (module-loading boundary).
const { OnboardingForm } = await import("@/components/onboarding/OnboardingForm");

const setup = () =>
  render(<OnboardingForm defaultName="Andi Pratama" defaultEmail="andi@kantor.id" />);

describe("OnboardingForm", () => {
  beforeEach(() => {
    replace.mockClear();
    refresh.mockClear();
    mutateAsync.mockClear();
    success.mockClear();
    error.mockClear();
  });

  it("prefills the workspace name and email from the account", () => {
    setup();
    expect((screen.getByLabelText("Nama workspace") as HTMLInputElement).value).toBe(
      "Andi Pratama's Workspace",
    );
    expect((screen.getByLabelText("Email kantor") as HTMLInputElement).value).toBe(
      "andi@kantor.id",
    );
  });

  it("blocks submit and explains when the workspace name is too short", async () => {
    const user = userEvent.setup();
    setup();

    const name = screen.getByLabelText("Nama workspace");
    await user.clear(name);
    await user.type(name, "A");
    await user.click(screen.getByRole("button", { name: /buat workspace/i }));

    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Nama workspace minimal 2 karakter.",
    );
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("rejects a malformed email", async () => {
    const user = userEvent.setup();
    setup();

    const email = screen.getByLabelText("Email kantor");
    await user.clear(email);
    await user.type(email, "bukan-email");
    await user.click(screen.getByRole("button", { name: /buat workspace/i }));

    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Format email belum benar.",
    );
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("submits trimmed values and moves to the dashboard", async () => {
    const user = userEvent.setup();
    setup();

    const phone = screen.getByLabelText("Telepon");
    await user.type(phone, " 08123456789 ");
    await user.click(screen.getByRole("button", { name: /buat workspace/i }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledTimes(1));
    expect(mutateAsync).toHaveBeenCalledWith({
      name: "Andi Pratama's Workspace",
      email: "andi@kantor.id",
      phone: "08123456789",
      address: undefined,
    });
    expect(success).toHaveBeenCalledWith("Workspace berhasil dibuat.");
    expect(replace).toHaveBeenCalledWith("/dashboard");
    expect(refresh).toHaveBeenCalled();
  });
});
