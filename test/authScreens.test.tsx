import { beforeEach, describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const push = mock((_path: string) => {});
const replace = mock((_path: string) => {});
const refresh = mock(() => {});
const signInEmailOtp = mock(async (_input: unknown) => ({
  data: { user: { name: "Andi" } },
  error: null,
}));
const updateUser = mock(async (_input: unknown) => ({ error: null }));
const signInSocial = mock(async (_input: unknown, _options?: unknown) => ({}));
const success = mock((_message: string) => {});
const error = mock((_message: string) => {});
const fetchMock = mock(async (_input: unknown, _init?: unknown) => {
  return new Response(JSON.stringify({ success: true, channel: "email" }), { status: 200 });
});

mock.module("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh }),
  useSearchParams: () => new URLSearchParams("email=andi@kantor.id&channel=email"),
}));

mock.module("sonner", () => ({ toast: { success, error } }));

mock.module("@/services/auth/authClients", () => ({
  authClient: { signIn: { emailOtp: signInEmailOtp }, updateUser },
  signIn: { social: signInSocial },
}));

globalThis.fetch = fetchMock as unknown as typeof fetch;

// mock.module must run before the screens load their imports (module-loading boundary).
const { default: AuthPage } = await import("@/app/(public)/auth/page");
const { VerifyForm } = await import("@/components/entry/VerifyForm");

const fillOtp = (code: string) => {
  for (const [index, digit] of code.split("").entries()) {
    fireEvent.change(screen.getByLabelText(`Digit ${index + 1}`), { target: { value: digit } });
  }
};

describe("auth screens", () => {
  beforeEach(() => {
    push.mockClear();
    replace.mockClear();
    refresh.mockClear();
    signInEmailOtp.mockClear();
    updateUser.mockClear();
    signInSocial.mockClear();
    success.mockClear();
    error.mockClear();
    fetchMock.mockClear();
    signInEmailOtp.mockImplementation(async () => ({
      data: { user: { name: "Andi" } },
      error: null,
    }));
  });

  it("shows one entry card for signing in or signing up", () => {
    render(<AuthPage />);
    expect(screen.getByRole("heading", { name: "Masuk atau buat akun" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /lanjutkan dengan google/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Email" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "WhatsApp" })).toBeTruthy();
  });

  it("asks for an email before requesting a code", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    await user.click(screen.getByRole("button", { name: /kirim kode/i }));
    expect(error).toHaveBeenCalledWith("Isi email Anda dulu.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("requests the code and moves to verification", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    await user.type(screen.getByLabelText("Email"), "andi@kantor.id");
    await user.click(screen.getByRole("button", { name: /kirim kode/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1] && (fetchMock.mock.calls[0][1] as RequestInit).body))).toEqual({
      email: "andi@kantor.id",
      channel: "email",
      phone: undefined,
    });
    expect(push).toHaveBeenCalledWith(
      "/auth/verify?email=andi%40kantor.id&channel=email",
    );
  });

  it("blocks WhatsApp without a phone number", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    await user.type(screen.getByLabelText("Email"), "andi@kantor.id");
    await user.click(screen.getByRole("button", { name: "WhatsApp" }));
    await user.click(screen.getByRole("button", { name: /kirim kode/i }));

    expect(error).toHaveBeenCalledWith("Isi nomor WhatsApp yang terdaftar di akun Anda.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("verifies a 6-digit code and lands on the resolver", async () => {
    const user = userEvent.setup();
    render(<VerifyForm />);

    expect(screen.getByRole("heading", { name: "Masukkan kode verifikasi" })).toBeTruthy();
    fillOtp("481920");
    await user.click(screen.getByRole("button", { name: /verifikasi & masuk/i }));

    await waitFor(() =>
      expect(signInEmailOtp).toHaveBeenCalledWith({ email: "andi@kantor.id", otp: "481920" }),
    );
    expect(replace).toHaveBeenCalledWith("/auth/finish");
    expect(refresh).toHaveBeenCalled();
  });

  it("asks a brand-new account for its name, then saves it", async () => {
    const user = userEvent.setup();
    signInEmailOtp.mockImplementation(async () => ({
      data: { user: { name: "" } },
      error: null,
    }));
    render(<VerifyForm />);

    fillOtp("481920");
    await user.click(screen.getByRole("button", { name: /verifikasi & masuk/i }));

    expect(await screen.findByRole("heading", { name: "Lengkapi akun Anda" })).toBeTruthy();
    await user.type(screen.getByLabelText("Nama lengkap"), "Andi Wijaya");
    await user.click(screen.getByRole("button", { name: /simpan dan lanjut/i }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ name: "Andi Wijaya" }));
    expect(replace).toHaveBeenCalledWith("/auth/finish");
  });

  it("rejects a short code before calling the API", async () => {
    const user = userEvent.setup();
    render(<VerifyForm />);

    fillOtp("12");
    await user.click(screen.getByRole("button", { name: /verifikasi & masuk/i }));

    expect(error).toHaveBeenCalledWith("Masukkan 6 digit kode.");
    expect(signInEmailOtp).not.toHaveBeenCalled();
  });
});
